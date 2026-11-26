// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 FunnyCups (https://github.com/funnycups)

/**
 * One-time re-seed of stored memory-graph prompt text that is still the legacy
 * Chinese default.
 *
 * The node-type schema freezes its shipped defaults into
 * `extension_settings.memory_graph.nodeTypeSchema` on first run, so
 * translating the code defaults (defaults.js) does not reach an existing
 * install. This refreshes only the built-in types' hint/instruction fields
 * that still carry CJK, leaving English customizations and user-added types or
 * columns untouched. Idempotent: after the first pass nothing carries CJK, so
 * nothing changes.
 */

import { hasResidualCjk } from '../../lib/prompt-values.js';
import { defaultNodeTypeSchema } from './defaults.js';

function replaceIfCjk(target, key, next) {
    const current = target?.[key];
    if (typeof next !== 'string' || !next.trim()) return false;
    if (typeof current !== 'string' || !current.trim()) return false;
    if (current === next || !hasResidualCjk(current)) return false;
    target[key] = next;
    return true;
}

/**
 * Refresh CJK-bearing hint / instruction fields on the built-in node types.
 *
 * @param {{ nodeTypeSchema?: Array<object> }} settings memory-graph settings scope
 * @returns {boolean} whether anything changed
 */
export function reseedNodeTypeSchemaPrompts(settings) {
    const schema = settings?.nodeTypeSchema;
    if (!Array.isArray(schema)) return false;
    const defaultsById = new Map(
        defaultNodeTypeSchema.map((type) => [String(type.id || '').toLowerCase(), type]),
    );
    let changed = false;
    for (const entry of schema) {
        if (!entry || typeof entry !== 'object') continue;
        const def = defaultsById.get(String(entry.id || '').toLowerCase());
        if (!def) continue;
        if (replaceIfCjk(entry, 'extractHint', def.extractHint)) changed = true;
        if (replaceIfCjk(entry, 'extractionInstructions', def.extractionInstructions)) changed = true;
        if (entry.columnHints && typeof entry.columnHints === 'object' && def.columnHints) {
            for (const key of Object.keys(entry.columnHints)) {
                if (replaceIfCjk(entry.columnHints, key, def.columnHints[key])) changed = true;
            }
        }
        if (entry.compression && typeof entry.compression === 'object' && def.compression) {
            if (replaceIfCjk(entry.compression, 'summarizeInstruction', def.compression.summarizeInstruction)) changed = true;
        }
    }
    return changed;
}
