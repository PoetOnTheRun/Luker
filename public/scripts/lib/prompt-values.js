// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 FunnyCups

/** Validate an editable stored prompt without changing its content. */
export function requireStoredPrompt(value, emptyMessage) {
    if (typeof value !== 'string' || !value.trim()) {
        throw new Error(emptyMessage);
    }
    return value;
}

/** Initialize legacy blank values in a caller-owned settings scope. */
export function initializePromptDefaults(settings, defaults, { sparse = false } = {}) {
    if (settings.promptDefaultsInitialized === true) return false;
    for (const [key, value] of Object.entries(defaults)) {
        if (sparse && !Object.hasOwn(settings, key)) continue;
        if (!String(settings[key] ?? '').trim()) settings[key] = value;
    }
    settings.promptDefaultsInitialized = true;
    return true;
}

/** Matches any CJK ideograph/kana/full-width run, i.e. text that is not English. */
const RESIDUAL_CJK_RE = /[\u2e80-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/;

/** True when a stored value still carries CJK text (a shipped default not yet refreshed). */
export function hasResidualCjk(value) {
    return RESIDUAL_CJK_RE.test(String(value ?? ''));
}

/**
 * One-time re-seed of stored prompts that are still the legacy Chinese
 * defaults.
 *
 * `initializePromptDefaults` only fills *blank* values once; a non-blank value
 * seeded from an older build is preserved forever, so translating the shipped
 * defaults to English does not reach an existing install. This refreshes those
 * values:
 *
 *   - a value that still contains CJK and differs from the current default is
 *     replaced with the current default;
 *   - a value with no CJK is left untouched (already English, shipped or
 *     user-edited);
 *   - blank values are left to `initializePromptDefaults`.
 *
 * It runs at most once per `version`, so a value the user later retypes in
 * Chinese is not clobbered on the next load.
 *
 * @param {object} settings caller-owned settings scope
 * @param {Record<string, string>} defaults key -> current default text
 * @param {{ version?: number, versionKey?: string }} [opts]
 * @returns {boolean} whether any value changed
 */
export function reseedCjkPromptDefaults(settings, defaults, { version = 1, versionKey = 'promptReseedVersion' } = {}) {
    if (!settings || typeof settings !== 'object') return false;
    if (Number(settings[versionKey] || 0) >= version) return false;
    let changed = false;
    for (const [key, next] of Object.entries(defaults || {})) {
        if (typeof next !== 'string' || !next.trim()) continue;
        const current = settings[key];
        if (typeof current !== 'string' || !current.trim()) continue;
        if (current === next || !hasResidualCjk(current)) continue;
        settings[key] = next;
        changed = true;
    }
    settings[versionKey] = version;
    return changed;
}
