// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 FunnyCups (https://github.com/funnycups)

/**
 * One-time re-seed of stored memory-graph prompt text that is still a legacy
 * default: either a Chinese default from before the translation, or an
 * instruction left pointing at the retired event-summary writing standard.
 *
 * The node-type schema freezes its shipped defaults into
 * `extension_settings.memory_graph.nodeTypeSchema` on first run, so changing
 * the code defaults (defaults.js) does not reach an existing install. This
 * refreshes the built-in types' hint/instruction fields, leaving English
 * customizations and user-added types or columns untouched. Idempotent: after
 * the first pass no field matches either rule.
 *
 * The retired standard: extraction used to ship the event-summary writing
 * standard as a prompt of its own (`extractSystemPrompt`) and the per-type
 * instructions cited it by name (`EVENT_SUMMARY_RULES_BODY` / "the event
 * summary writing standard"). The current pipeline drops that prompt and
 * inlines the standard into the event instructions themselves, so a stored
 * instruction that still says "see the writing standard" cites a document the
 * model never receives. A value that cites the standard without carrying it is
 * replaced with the current default, which contains it.
 */

import { hasResidualCjk } from '../../lib/prompt-values.js';
import { defaultNodeTypeSchema } from './defaults.js';

// The retired standard, named either by its JS constant or by its title in prose.
const RETIRED_STANDARD_REFERENCE_RE = /\bEVENT_SUMMARY_RULES_BODY\b|event summary writing standard/i;
// The standard's own markdown heading. When present the value carries the
// standard inline, so a mention of it refers to itself and resolves.
const INLINE_STANDARD_HEADING_RE = /^#{1,6}[ \t]*event summary writing standard/mi;

/**
 * True when a stored value is a superseded default rather than current text.
 *
 * @param {unknown} current
 * @param {string} next
 * @returns {boolean}
 */
function isLegacyDefault(current, next) {
    if (typeof current !== 'string' || !current.trim()) return false;
    if (current === next) return false;
    if (hasResidualCjk(current)) return true;
    return RETIRED_STANDARD_REFERENCE_RE.test(current) && !INLINE_STANDARD_HEADING_RE.test(current);
}

/**
 * Replace a stored value with the shipped default when it is still a legacy default.
 *
 * @param {Record<string, any>} target
 * @param {string} key
 * @param {string} next
 * @returns {boolean}
 */
function replaceIfLegacyDefault(target, key, next) {
    if (typeof next !== 'string' || !next.trim()) return false;
    const current = target?.[key];
    if (!isLegacyDefault(current, next)) return false;
    target[key] = next;
    return true;
}

/**
 * Refresh built-in node-type hint / instruction fields that are still a legacy default.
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
        if (replaceIfLegacyDefault(entry, 'extractHint', def.extractHint)) changed = true;
        if (replaceIfLegacyDefault(entry, 'extractionInstructions', def.extractionInstructions)) changed = true;
        if (entry.columnHints && typeof entry.columnHints === 'object' && def.columnHints) {
            for (const key of Object.keys(entry.columnHints)) {
                if (replaceIfLegacyDefault(entry.columnHints, key, def.columnHints[key])) changed = true;
            }
        }
        if (entry.compression && typeof entry.compression === 'object' && def.compression) {
            if (replaceIfLegacyDefault(entry.compression, 'summarizeInstruction', def.compression.summarizeInstruction)) changed = true;
        }
    }
    return changed;
}
