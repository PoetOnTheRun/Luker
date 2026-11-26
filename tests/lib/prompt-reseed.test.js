import { describe, expect, test } from '@jest/globals';
import { hasResidualCjk, reseedCjkPromptDefaults } from '../../public/scripts/lib/prompt-values.js';

describe('hasResidualCjk', () => {
    test('detects Han, kana and full-width punctuation', () => {
        expect(hasResidualCjk('观察')).toBe(true);
        expect(hasResidualCjk('テキスト')).toBe(true);
        expect(hasResidualCjk('（全角）')).toBe(true);
    });

    test('treats plain English and empty values as non-CJK', () => {
        expect(hasResidualCjk('Describe the scene.')).toBe(false);
        expect(hasResidualCjk('')).toBe(false);
        expect(hasResidualCjk(null)).toBe(false);
        expect(hasResidualCjk(undefined)).toBe(false);
    });
});

describe('reseedCjkPromptDefaults', () => {
    test('replaces a stored Chinese default with the current default', () => {
        const settings = { extractSystemPrompt: '你是提取器。', keep: '用户自己写的中文' };
        expect(reseedCjkPromptDefaults(settings, {
            extractSystemPrompt: 'You are the extractor.',
            keep: 'You are other.',
        })).toBe(true);
        expect(settings.extractSystemPrompt).toBe('You are the extractor.');
        expect(settings.keep).toBe('You are other.');
        expect(settings.promptReseedVersion).toBe(1);
    });

    test('leaves English (shipped or user-edited) and blank values untouched', () => {
        const settings = { custom: 'My own English prompt.', blank: '' };
        expect(reseedCjkPromptDefaults(settings, { custom: 'New default.', blank: 'New default. 1' })).toBe(false);
        expect(settings.custom).toBe('My own English prompt.');
        expect(settings.blank).toBe('');
        expect(settings.promptReseedVersion).toBe(1);
    });

    test('runs once, so a value later retyped in Chinese is not clobbered', () => {
        const settings = { p: '中文' };
        reseedCjkPromptDefaults(settings, { p: 'English' });
        settings.p = '用户又改回中文';
        expect(reseedCjkPromptDefaults(settings, { p: 'English' })).toBe(false);
        expect(settings.p).toBe('用户又改回中文');
    });

    test('ignores a non-object settings scope', () => {
        expect(reseedCjkPromptDefaults(null, { p: 'English' })).toBe(false);
        expect(reseedCjkPromptDefaults(undefined, { p: 'English' })).toBe(false);
    });
});
