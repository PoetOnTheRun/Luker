import { promises as fs } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createSkillRepository } from './repository.js';
import { parseSkillFrontmatter } from './frontmatter-parser.js';
import { LEGACY_BUNDLED_SKILL_HASHES } from './bundled-legacy-hashes.js';

const RESEED_MARKER = '.bundled-reseed.json';
const GLOBAL_SCOPE = Object.freeze({ kind: 'global' });

/**
 * Bundled-skill mirror logic.
 *
 * Luker ships a set of default global skills under default/skills/global/.
 * On fresh install we copy them into the user's data root; users can also
 * trigger a re-import explicitly (which overwrites same-named skills).
 */

/**
 * On fresh install (user skills/global/ missing or empty), populate from
 * defaultRoot/skills/global/. Does nothing if the user dir already has skills.
 *
 * Always returns `{ populated, installed, replaced, alreadyInstalled }` so
 * callers don't need to branch on the result shape.
 *
 * @param {object} opts
 * @param {string} opts.defaultRoot - root containing skills/global/.
 * @param {string} opts.userRoot - user data root.
 * @returns {Promise<{populated:boolean, installed:number, replaced:number, alreadyInstalled:number}>}
 */
export async function ensureFreshInstallPopulate({ defaultRoot, userRoot }) {
    const userGlobal = join(userRoot, 'skills/global');
    const isDir = await fs.stat(userGlobal).then(s => s.isDirectory()).catch(() => false);
    if (isDir) {
        const items = await fs.readdir(userGlobal);
        if (items.length > 0) return { populated: false, installed: 0, replaced: 0, alreadyInstalled: 0 };
    }
    const repository = createSkillRepository(userRoot);
    const result = await importBundledSkills({ defaultRoot, repository });
    return { populated: true, ...result };
}

/**
 * Read a bundled skill directory into the install payload shape.
 *
 * @param {string} defaultRoot - root containing skills/global/.
 * @param {string} name - skill directory name.
 * @returns {Promise<Array<object>|null>} payload files, or null when absent.
 */
async function collectBundledSkillPayload(defaultRoot, name) {
    const skillDir = join(defaultRoot, 'skills/global', name);
    const stat = await fs.stat(skillDir).catch(() => null);
    if (!stat || !stat.isDirectory()) return null;
    return await collectFilesAsPayload(skillDir);
}

/**
 * Explicit "Import bundled" button backend.
 * Overwrites all same-named global skills with bundled versions; adds new ones.
 * Reports `alreadyInstalled` separately so the UI can distinguish "nothing
 * happened because user clicked twice" (alreadyInstalled > 0, installed +
 * replaced == 0) from "nothing happened because bundle is empty" (all zero).
 *
 * @param {object} opts
 * @param {string} opts.defaultRoot - root containing skills/global/.
 * @param {object} opts.repository - SkillRepository instance.
 * @returns {Promise<{installed:number, replaced:number, alreadyInstalled:number}>}
 */
export async function importBundledSkills({ defaultRoot, repository }) {
    const defaultGlobal = join(defaultRoot, 'skills/global');
    const items = (await fs.readdir(defaultGlobal).catch(() => [])).sort();
    let installed = 0;
    let replaced = 0;
    let alreadyInstalled = 0;
    for (const name of items) {
        const files = await collectBundledSkillPayload(defaultRoot, name);
        if (!files) continue;
        const result = await repository.install({
            scope: GLOBAL_SCOPE,
            payload: { files },
            conflictStrategy: 'replace',
        });
        if (result.action === 'replaced') replaced++;
        else if (result.action === 'installed') installed++;
        else if (result.action === 'already_installed') alreadyInstalled++;
    }
    return { installed, replaced, alreadyInstalled };
}

/**
 * One-time, version-gated refresh of stock bundled skills that still match a
 * known pre-translation bundle hash.
 *
 * `ensureFreshInstallPopulate` only mirrors the bundled tree into an empty
 * user skills directory, so translating `default/skills/global/` never reaches
 * an install that already populated it. This replaces a skill only when its
 * installed hash is in the legacy manifest; current bundled text and
 * user-edited skills (hashes outside the manifest) are left untouched. The
 * marker file makes the pass idempotent, so a user who later edits an
 * installed skill in the source language is not clobbered on the next start.
 *
 * @param {object} [opts]
 * @param {string} [opts.defaultRoot] - root containing skills/global/.
 * @param {string} [opts.userRoot] - user data root.
 * @param {{inspect: Function, install: Function}} [opts.repository] - SkillRepository instance (created if omitted).
 * @param {{version:number, skills:Record<string, readonly string[]>}} [opts.legacy]
 *        Manifest of known legacy bundle hashes; defaults to the shipped one.
 * @returns {Promise<{reseeded:string[], skippedCustomized:Array<{name:string, reason:string}>,
 *   skippedMissing:string[], alreadyCurrent:number, version:number, skipped:boolean}>}
 */
export async function reseedLegacyBundledSkills(opts = {}) {
    const {
        defaultRoot,
        userRoot,
        repository,
        legacy = /** @type {any} */ (LEGACY_BUNDLED_SKILL_HASHES),
    } = opts;
    const version = Number(legacy?.version || 0);
    const none = { reseeded: [], skippedCustomized: [], skippedMissing: [], alreadyCurrent: 0, version, skipped: true };
    if (!defaultRoot || !userRoot || version <= 0) return none;

    const markerPath = join(userRoot, 'skills', RESEED_MARKER);
    try {
        const marker = JSON.parse(await fs.readFile(markerPath, 'utf8'));
        if (Number(marker?.version || 0) >= version) return none;
    } catch (e) {
        const err = /** @type {NodeJS.ErrnoException} */ (e);
        if (err?.code !== 'ENOENT' && !(err instanceof SyntaxError)) throw err;
        // Missing or malformed marker: run the pass.
    }

    const repo = repository || createSkillRepository(userRoot);
    const manifest = await buildBundledManifest({ defaultRoot });
    const reseeded = [];
    const skippedCustomized = [];
    const skippedMissing = [];
    let alreadyCurrent = 0;

    for (const bundled of manifest) {
        const legacyHashes = new Set(legacy?.skills?.[bundled.name] || []);
        if (legacyHashes.size === 0) continue;
        const installed = await repo.inspect(bundled.name, GLOBAL_SCOPE);
        if (installed.status === 'missing') {
            skippedMissing.push(bundled.name);
            continue;
        }
        if (installed.status !== 'valid' || !installed.entry) {
            skippedCustomized.push({ name: bundled.name, reason: 'corrupt' });
            continue;
        }
        if (installed.entry.installedHash === bundled.installedHash) {
            alreadyCurrent++;
            continue;
        }
        if (!legacyHashes.has(installed.entry.installedHash)) {
            skippedCustomized.push({ name: bundled.name, reason: 'not_a_legacy_default' });
            continue;
        }
        const files = await collectBundledSkillPayload(defaultRoot, bundled.name);
        if (!files) {
            skippedMissing.push(bundled.name);
            continue;
        }
        const result = await repo.install({
            scope: GLOBAL_SCOPE,
            payload: { files },
            conflictStrategy: 'replace',
        });
        if (result.action === 'installed' || result.action === 'replaced') reseeded.push(bundled.name);
        else alreadyCurrent++;
    }

    await fs.mkdir(join(userRoot, 'skills'), { recursive: true });
    await fs.writeFile(markerPath, `${JSON.stringify({ version, updatedAt: new Date().toISOString() })}\n`);
    return { reseeded, skippedCustomized, skippedMissing, alreadyCurrent, version, skipped: false };
}

async function collectFilesAsPayload(rootDir) {
    const out = [];
    async function recurse(rel) {
        const abs = rel ? join(rootDir, rel) : rootDir;
        const entries = await fs.readdir(abs, { withFileTypes: true });
        for (const e of entries) {
            const relPath = rel ? `${rel}/${e.name}` : e.name;
            if (e.isDirectory()) {
                await recurse(relPath);
            } else if (e.isFile()) {
                const buf = await fs.readFile(join(abs, e.name));
                const isText = !buf.includes(0);
                out.push(isText
                    ? { path: relPath, encoding: 'utf8', content: buf.toString('utf8') }
                    : { path: relPath, encoding: 'base64', content: buf.toString('base64') });
            }
        }
    }
    await recurse('');
    return out;
}

/**
 * Build a manifest describing every skill under `defaultRoot/skills/global/`.
 *
 * Each entry's `installedHash` is computed using the same algorithm as
 * `repository.install` (sha256 over sorted `<path>\0<sha256(buffer)>\0`) so
 * the client can compare it directly against the `installedHash` field on a
 * skill returned by `context.skills.list({scope:'global'})`:
 *   - hashes match    → installed_match (bundled version already on disk)
 *   - hashes differ   → installed_differ (local copy was edited or older)
 *   - no installed    → not_installed
 *
 * Returns `[]` (not an error) when the directory is missing — the user-facing
 * Browse bundled tab should render an empty state rather than a 5xx toast.
 *
 * Each entry also surfaces `description` (parsed from SKILL.md frontmatter,
 * empty string when missing) and `fileCount` + `totalBytes` so the bundled-
 * browser row can render a meta line matching the installed-skill rows.
 *
 * @param {object} opts
 * @param {string} opts.defaultRoot - root containing skills/global/.
 * @returns {Promise<Array<{name:string, installedHash:string, fileCount:number, totalBytes:number, description:string}>>}
 */
export async function buildBundledManifest({ defaultRoot }) {
    const defaultGlobal = join(defaultRoot, 'skills/global');
    const items = (await fs.readdir(defaultGlobal).catch(() => [])).sort();
    const out = [];
    for (const name of items) {
        const skillDir = join(defaultGlobal, name);
        const stat = await fs.stat(skillDir).catch(() => null);
        if (!stat || !stat.isDirectory()) continue;
        const files = await walkSkillFiles(skillDir);
        if (files.length === 0) continue;
        // Description is best-effort: a malformed SKILL.md should not crash the
        // whole manifest. We surface "" and let the manager UI explain.
        let description = '';
        const skillMd = files.find(f => f.relPath === 'SKILL.md');
        if (skillMd) {
            try {
                const text = await fs.readFile(join(skillDir, 'SKILL.md'), 'utf8');
                description = String(parseSkillFrontmatter(text).description || '');
            } catch {
                description = '';
            }
        }
        out.push({
            name,
            installedHash: hashFiles(files),
            fileCount: files.length,
            totalBytes: files.reduce((sum, f) => sum + f.sizeBytes, 0),
            description,
        });
    }
    return out;
}

async function walkSkillFiles(skillDir) {
    const out = [];
    async function recurse(rel) {
        const abs = rel ? join(skillDir, rel) : skillDir;
        const entries = await fs.readdir(abs, { withFileTypes: true });
        for (const e of entries) {
            const relPath = rel ? `${rel}/${e.name}` : e.name;
            if (e.isDirectory()) await recurse(relPath);
            else if (e.isFile()) {
                const buf = await fs.readFile(join(abs, e.name));
                out.push({
                    relPath,
                    sizeBytes: buf.length,
                    sha256: createHash('sha256').update(buf).digest('hex'),
                });
            }
        }
    }
    await recurse('');
    out.sort((a, b) => a.relPath.localeCompare(b.relPath));
    return out;
}

import { hashFiles } from './file-hash.js';
