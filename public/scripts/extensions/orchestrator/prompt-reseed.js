// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 FunnyCups

/**
 * One-time re-seed of stored orchestration prompt text that is still the legacy
 * Chinese default.
 *
 * Factory presets are copied into `extension_settings.orchestrator.presetLibraries`
 * the first time a mode is opened, so translating the shipped defaults
 * (defaults.js / director-default-prompt.js / loop-default-prompt.js) does not
 * reach an existing install. This walks each factory-preset entry (matched to
 * the freshly built factory preset by collection key and, inside arrays, by
 * `id`), and replaces only the strings that still carry CJK.
 *
 * User presets, user-added agents/columns, and text the user already rewrote in
 * English are left untouched. Runs at most once, so a value later retyped in
 * Chinese is not clobbered on the next load.
 */

import { hasResidualCjk } from '../../lib/prompt-values.js';
import { createFactoryPresetForMode, ORCH_EXECUTION_MODES } from './defaults.js';

const RESEED_VERSION = 1;
const VERSION_KEY = 'presetReseedVersion';

/** Recursively replace CJK-bearing strings in `target` with `source` at the same path. */
function replaceCjkStrings(target, source, state) {
    if (Array.isArray(target)) {
        const sourceById = new Map(
            (Array.isArray(source) ? source : [])
                .filter((item) => item && typeof item === 'object' && item.id !== undefined)
                .map((item) => [String(item.id), item]),
        );
        for (const item of target) {
            if (!item || typeof item !== 'object') continue;
            replaceCjkStrings(item, item.id !== undefined ? sourceById.get(String(item.id)) : undefined, state);
        }
        return;
    }
    if (!target || typeof target !== 'object') return;
    for (const key of Object.keys(target)) {
        const value = target[key];
        const sourceValue = source && typeof source === 'object' ? source[key] : undefined;
        if (typeof value === 'string') {
            if (value !== sourceValue && hasResidualCjk(value)
                && typeof sourceValue === 'string' && sourceValue.trim()) {
                target[key] = sourceValue;
                state.changed = true;
            }
        } else if (value && typeof value === 'object') {
            replaceCjkStrings(value, sourceValue, state);
        }
    }
}

/**
 * Re-seed factory-preset prompt text that is still Chinese.
 *
 * @param {{ presetLibraries?: object }} settings orchestrator settings scope
 * @returns {boolean} whether anything changed
 */
export function reseedFactoryPresetPrompts(settings) {
    if (!settings || typeof settings !== 'object') return false;
    if (Number(settings[VERSION_KEY] || 0) >= RESEED_VERSION) return false;
    const state = { changed: false };
    const libraries = settings.presetLibraries;
    if (libraries && typeof libraries === 'object') {
        for (const mode of ORCH_EXECUTION_MODES) {
            const library = libraries[mode];
            if (!library || typeof library !== 'object') continue;
            const fresh = createFactoryPresetForMode(mode);
            const freshById = new Map(
                (Array.isArray(fresh) ? fresh : [fresh])
                    .map((entry) => [String(entry.id || 'default'), entry]),
            );
            for (const [id, entry] of Object.entries(library)) {
                const freshEntry = freshById.get(id);
                if (freshEntry) replaceCjkStrings(entry, freshEntry, state);
            }
        }
    }
    settings[VERSION_KEY] = RESEED_VERSION;
    return state.changed;
}
