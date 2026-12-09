import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import { installBrowserModuleContext } from '../util/browser-module-context.js';

let browserEnv;
let reseedFactoryPresetPrompts;
let createFactoryPresetForMode;

beforeAll(async () => {
    browserEnv = installBrowserModuleContext({
        constants: {
            promptRoles: { SYSTEM: 0, USER: 1, ASSISTANT: 2 },
            wiPosition: { before: 0, after: 1, ANTop: 2, ANBottom: 3, EMTop: 4, EMBottom: 5, atDepth: 6 },
        },
    });
    ({ createFactoryPresetForMode } = await import('../../public/scripts/extensions/orchestrator/defaults.js'));
    ({ reseedFactoryPresetPrompts } = await import('../../public/scripts/extensions/orchestrator/prompt-reseed.js'));
});

afterAll(() => {
    browserEnv?.restore();
});

function staleDirectorLibrary() {
    const fresh = createFactoryPresetForMode('director');
    const stale = structuredClone(fresh);
    stale[0].name = '默认（记忆图 + 搜索）';
    stale[0].mainAgent.systemPrompt = '你是主 agent，负责编排。';
    stale[0].subAgents[0].systemPrompt = '你是子 agent。';
    return { fresh, stale };
}

describe('reseedFactoryPresetPrompts', () => {
    test('rewrites CJK prompt text and names in a factory preset', () => {
        const { fresh, stale } = staleDirectorLibrary();
        const settings = {
            presetLibraries: {
                director: {
                    'default-full': stale[0],
                    'default': stale[1],
                    'preset_user': { id: 'preset_user', name: 'Joe 默认', mainAgent: { systemPrompt: '用户自己的中文提示' } },
                },
            },
        };
        expect(reseedFactoryPresetPrompts(settings)).toBe(true);
        const full = settings.presetLibraries.director['default-full'];
        expect(full.name).toBe(fresh[0].name);
        expect(full.mainAgent.systemPrompt).toBe(fresh[0].mainAgent.systemPrompt);
        expect(full.subAgents[0].systemPrompt).toBe(fresh[0].subAgents[0].systemPrompt);
        // A user preset (non-factory id) is never touched.
        expect(settings.presetLibraries.director.preset_user.mainAgent.systemPrompt).toBe('用户自己的中文提示');
        expect(settings.presetReseedVersion).toBe(2);
    });

    test('rewrites CJK text in a custom preset that is a structural factory copy', () => {
        const fresh = createFactoryPresetForMode('director');
        const custom = structuredClone(fresh[0]);
        custom.id = 'preset_user';
        custom.name = 'Joe 默认';
        custom.mainAgent.systemPrompt = '你是主 agent。';
        custom.subAgents[0].systemPrompt = '你是子 agent。';
        custom.subAgents[0].customField = '我的中文自定义字段';
        custom.subAgents[10].systemPrompt = '你是 memory curator。';
        custom.userField = '我的中文顶层字段';
        const settings = { presetLibraries: { director: { preset_user: custom } } };

        expect(reseedFactoryPresetPrompts(settings)).toBe(true);
        expect(custom.name).toBe('Joe 默认');
        expect(custom.mainAgent.systemPrompt).toBe(fresh[0].mainAgent.systemPrompt);
        expect(custom.subAgents[0].systemPrompt).toBe(fresh[0].subAgents[0].systemPrompt);
        expect(custom.subAgents[0].customField).toBe('我的中文自定义字段');
        expect(custom.subAgents[10].systemPrompt).toBe(fresh[0].subAgents[10].systemPrompt);
        expect(custom.userField).toBe('我的中文顶层字段');
        expect(settings.presetReseedVersion).toBe(2);
    });

    test('leaves a custom preset with a different agent set alone', () => {
        const fresh = createFactoryPresetForMode('director');
        const custom = structuredClone(fresh[0]);
        custom.id = 'preset_user';
        custom.mainAgent.systemPrompt = '你是主 agent。';
        custom.subAgents.pop();
        const settings = { presetLibraries: { director: { preset_user: custom } } };

        expect(reseedFactoryPresetPrompts(settings)).toBe(false);
        expect(custom.mainAgent.systemPrompt).toBe('你是主 agent。');
        expect(settings.presetReseedVersion).toBe(2);
    });

    test('runs once: a later Chinese rewrite is preserved', () => {
        const settings = { presetLibraries: { director: {} } };
        reseedFactoryPresetPrompts(settings);
        const entry = { id: 'default', name: 'Default', system_prompt: '用户后来写的中文' };
        settings.presetLibraries.loop = { default: entry };
        expect(reseedFactoryPresetPrompts(settings)).toBe(false);
        expect(entry.system_prompt).toBe('用户后来写的中文');
    });

    test('leaves English factory prompt text unchanged', () => {
        const fresh = createFactoryPresetForMode('loop');
        const settings = { presetLibraries: { loop: { default: structuredClone(fresh) } } };
        expect(reseedFactoryPresetPrompts(settings)).toBe(false);
    });
});
