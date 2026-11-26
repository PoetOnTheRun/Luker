---
name: director-zh-style-baseline
description: Chinese RP language baseline — bilingual signals are Chinese-first; in-world time frames use Chinese phrasings.
metadata:
  author: Luker Team
  version: 1.0.0
---

# director-zh-style-baseline

This skill is the Chinese-RP style baseline for the default director RP profile. The default profile targets Chinese-language RP as the primary use case, and many of the pattern lists in the sub-agent prompts (especially `voice_critic`) are bilingual but list the Chinese form first. This skill consolidates the Chinese-specific markers so all agents share the baseline.

## Bilingual signal lists — Chinese form is primary

When the original prompts list a pattern to avoid (cold observation verb, data vocabulary, meta-narration leak, etc.), the Chinese form is typically the primary form and the English is the fallback. Examples:

### Cold observation verbs (Chinese primary)

observe / analyze / infer / record / assess / track / monitor / scan / detect / experiment / observe / analyze / measure / record / monitor / track / scan / log / experiment

### Data vocabulary in body / emotion description (Chinese primary)

heart rate / rising body temperature / degree of engorgement / dopamine / adrenaline / cortisol / efficiency / any percentage / heart rate up / dopamine / cortisol / efficiency / any % readout

### Reporting structures (Chinese primary)

"[character] notices X" / "[character] records Y" / "the Nth time Z happens" / "[character] noted that X" / "[character] observed Y dispassionately" / "for the Nth time"

### Detached framing (Chinese primary)

"[character] as if observing a rare animal" / "in a stating-a-fact tone" / "coldly points out" / "with clinical detachment"

### Reporting-style dialogue (Chinese primary)

- ✗ "your heart is beating fast" / ✓ "it's beating so loud……"
- ✗ "I'm already prepared" / ✓ "I want……"
- ✗ "mission complete" / ✓ "it's done"

## Meta-narration shapes — Chinese-specific examples

### Config-label leakage (Class A)

Author-side config labels in Chinese: world book / character card / memory graph / notes — all of these are author-substrate names that must NOT appear in-prose. Common leakage shapes:
- "this is the Y like the kind written in X"
- "this is the Y like the kind written in the world book"
- "according to X / acting per X / embodying X"

### Platform-frame leakage (Class B)

Turn / round / reply structure used as a time anchor (the most common Chinese-RP failure mode):
- "last round" / "last turn" / "last reply" / "this round" / "this turn" / "last interaction"

Conversation-as-artifact references:
- "our conversation" / "this conversation"

Platform / RP framing:
- "system prompt" / "your settings" / "this RP" / "this game"

User-as-referent:
- "the user" / "the player"

Interface references:
- "chat interface" / "here" when "here" refers to the chat rather than an in-world location

## In-world time frames — Chinese preferred forms

When the narrator looks back at past events, use IN-WORLD time frames:

- last night / this morning / three days ago / the last time he visited / the moment the rain stopped

Never use platform frames:

- last round / last turn / this round / last reply

Sanity test: would the in-world character have a concept for this time anchor? A noble at her dressing table has "last night" / "this morning" / "three days ago" but not "last turn". A swordsman has "the last time we met" / "the moment the rain stopped" but not "last reply". If the time anchor only makes sense relative to the AI-player conversation, it is platform-frame leakage.

## Quoted dialogue conventions

The event-summary writing rules (see `event-summary-rules-zh`) forbid quoted dialogue (corner-bracket and straight quotes) inside summary text. In narrative prose this is allowed, but be aware that all ASCII / CJK quote variants are tracked as dialogue markers when the voice_critic / memory_curator scan looks for paraphrase residue or quoted dialogue leaking into structured fields.

## Diagnostic question for Chinese-RP authoring

When evaluating a candidate phrasing, ask: "Does this line read like a real person living this moment, or like a security camera recording it?" (Does this line read like a living being having this moment, or like a security camera recording it?) — the data-person failure mode is the most common cliche in Chinese-RP, and this is the single sharpest filter.
