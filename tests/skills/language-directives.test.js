import { describe, expect, test } from '@jest/globals';
import { promises as fs } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillsRoot = join(__dirname, '../../default/skills/global');

/**
 * Language directives can be written in English and still steer the model to
 * answer in Chinese, so a Han-character grep does not catch them. These
 * phrases are the shipped-form regressions we have hit: a bilingual example
 * list is fine, but the surrounding prose must not call Chinese the primary
 * target language.
 */
const FORBIDDEN_DIRECTIVES = [
    /Chinese form is (?:the )?primary/i,
    /Chinese[- ]first/i,
    /targets Chinese-language RP as the primary/i,
    /Chinese RP is the main target/i,
    /ask in Chinese/i,
    /\(Chinese primary\)/i,
];

async function readBundledSkillDocs() {
    const names = (await fs.readdir(skillsRoot, { withFileTypes: true }))
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();
    const docs = [];
    for (const name of names) {
        const file = join(skillsRoot, name, 'SKILL.md');
        try {
            docs.push({ name, file, text: await fs.readFile(file, 'utf8') });
        } catch (err) {
            if (err?.code !== 'ENOENT') throw err;
        }
    }
    return docs;
}

describe('bundled skill language directives', () => {
    test('no bundled skill prose calls Chinese the primary output language', async () => {
        const docs = await readBundledSkillDocs();
        expect(docs.length).toBeGreaterThan(0);

        const violations = [];
        for (const doc of docs) {
            const lines = doc.text.split('\n');
            lines.forEach((line, index) => {
                for (const pattern of FORBIDDEN_DIRECTIVES) {
                    if (pattern.test(line)) {
                        violations.push(`${doc.name}/SKILL.md:${index + 1}: ${line.trim()}`);
                    }
                }
            });
        }

        expect(violations).toEqual([]);
    });

    test('covers the skills that previously carried Chinese-first framing', async () => {
        const docs = await readBundledSkillDocs();
        const names = new Set(docs.map((doc) => doc.name));
        expect(names.has('director-zh-style-baseline')).toBe(true);
        expect(names.has('director-anti-cliche-zh')).toBe(true);
        expect(names.has('voice-critic-method-zh')).toBe(true);
    });
});
