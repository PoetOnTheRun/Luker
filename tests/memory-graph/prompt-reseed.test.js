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

    test('repairs an instruction that cites the retired writing standard without carrying it', () => {
        // An instruction someone already hand-translated: no CJK left, but it
        // still points at a standard the extraction prompt no longer contains.
        const stale = [{
            id: 'event',
            extractionInstructions: 'Event decision: MANDATORY — exactly one event node per batch.\n'
                + 'The complete turn inventory in EVENT_SUMMARY_RULES_BODY §5 Step 1a is a hard constraint.\n'
                + 'See the event summary writing standard for the exact layout.',
        }];
        expect(reseedNodeTypeSchemaPrompts({ nodeTypeSchema: stale })).toBe(true);
        expect(stale[0].extractionInstructions).toBe(builtin('event').extractionInstructions);
        // The refreshed text inlines the standard, so the rule stops matching.
        expect(reseedNodeTypeSchemaPrompts({ nodeTypeSchema: stale })).toBe(false);
    });

    test('leaves a self-contained instruction alone when it carries the standard it cites', () => {
        const selfContained = [{
            id: 'event',
            compression: {
                summarizeInstruction: 'You compress N child event nodes into one rollup.\n'
                    + '# Event summary writing standard (rule spec for the event.summary field)\n'
                    + 'Rollups use the outline format; EVENT_SUMMARY_RULES_BODY at the end covers leaves.',
            },
        }];
        expect(reseedNodeTypeSchemaPrompts({ nodeTypeSchema: selfContained })).toBe(false);
        expect(selfContained[0].compression.summarizeInstruction).toContain('at the end covers leaves');
    });

    test('is a no-op once the schema is English', () => {
        expect(reseedNodeTypeSchemaPrompts({ nodeTypeSchema: structuredClone(defaultNodeTypeSchema) })).toBe(false);
    });

    test('ignores a missing or non-array schema', () => {
        expect(reseedNodeTypeSchemaPrompts({})).toBe(false);
        expect(reseedNodeTypeSchemaPrompts({ nodeTypeSchema: 'x' })).toBe(false);
    });
});
