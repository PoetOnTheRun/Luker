import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import { installBrowserModuleContext } from '../util/browser-module-context.js';

let browserEnv;
let reseedNodeTypeSchemaPrompts;
let defaultNodeTypeSchema;

beforeAll(async () => {
    browserEnv = installBrowserModuleContext({
        constants: {
            promptRoles: { SYSTEM: 0, USER: 1, ASSISTANT: 2 },
            wiPosition: { before: 0, after: 1, ANTop: 2, ANBottom: 3, EMTop: 4, EMBottom: 5, atDepth: 6 },
        },
        worldInfoEntry: { template: { position: 0, depth: 4, role: 0 } },
    });
    ({ defaultNodeTypeSchema } = await import('../../public/scripts/extensions/memory-graph/defaults.js'));
    ({ reseedNodeTypeSchemaPrompts } = await import('../../public/scripts/extensions/memory-graph/prompt-reseed.js'));
});

afterAll(() => {
    browserEnv?.restore();
});

const builtin = (id) => defaultNodeTypeSchema.find(type => type.id === id);

describe('reseedNodeTypeSchemaPrompts', () => {
    test('refreshes CJK hints/instructions on built-in types, keeps custom fields', () => {
        const stale = [
            {
                id: 'character_sheet',
                extractHint: '稳定角色事实',
                extractionInstructions: '抽取稳定角色事实',
                columnHints: { title: '标准角色名', traits: '长期性格', custom_column: '用户自定义中文列' },
            },
            { id: 'thread', extractionInstructions: '长线剧情', columnHints: { status: '状态说明' } },
            { id: 'user_type', extractionInstructions: '用户自定义类型中文说明' },
        ];
        expect(reseedNodeTypeSchemaPrompts({ nodeTypeSchema: stale })).toBe(true);
        expect(stale[0].extractHint).toBe(builtin('character_sheet').extractHint);
        expect(stale[0].extractionInstructions).toBe(builtin('character_sheet').extractionInstructions);
        expect(stale[0].columnHints.title).toBe(builtin('character_sheet').columnHints.title);
        expect(stale[0].columnHints.traits).toBe(builtin('character_sheet').columnHints.traits);
        // No matching default -> untouched.
        expect(stale[0].columnHints.custom_column).toBe('用户自定义中文列');
        expect(stale[1].extractionInstructions).toBe(builtin('thread').extractionInstructions);
        expect(stale[1].columnHints.status).toBe(builtin('thread').columnHints.status);
        // Not a built-in type -> untouched.
        expect(stale[2].extractionInstructions).toBe('用户自定义类型中文说明');
    });

    test('is a no-op once the schema is English', () => {
        expect(reseedNodeTypeSchemaPrompts({ nodeTypeSchema: structuredClone(defaultNodeTypeSchema) })).toBe(false);
    });

    test('ignores a missing or non-array schema', () => {
        expect(reseedNodeTypeSchemaPrompts({})).toBe(false);
        expect(reseedNodeTypeSchemaPrompts({ nodeTypeSchema: 'x' })).toBe(false);
    });
});
