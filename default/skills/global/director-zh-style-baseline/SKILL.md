---
name: director-zh-style-baseline
description: Chinese-language surface forms — Chinese phrasing to recognize in source text; the default profile's prompts are English.
metadata:
  author: Luker Team
  version: 1.0.0
---

# director-zh-style-baseline

This skill catalogs Chinese-language surface forms that can appear in the source RP text. The default director profile's prompts are English; use this list to recognize Chinese phrasings in user/character text and to keep them out of structured fields. It is not an instruction to write in Chinese.

## Bilingual signal lists — source-text variants

When a pattern list is bilingual, the Chinese variant is included so reviewers can recognize it in Chinese source text; the English variant is the default output form. Examples:

### Cold observation verbs

observe / analyze / infer / record / assess / track / monitor / scan / detect / experiment / observe / analyze / measure / record / monitor / track / scan / log / experiment

### Data vocabulary in body / emotion description

heart rate / rising body temperature / degree of engorgement / dopamine / adrenaline / cortisol / efficiency / any percentage / heart rate up / dopamine / cortisol / efficiency / any % readout

### Reporting structures

"[character] notices X" / "[character] records Y" / "the Nth time Z happens" / "[character] noted that X" / "[character] observed Y dispassionately" / "for the Nth time"

### Detached framing

"[character] as if observing a rare animal" / "in a stating-a-fact tone" / "coldly points out" / "with clinical detachment"

### Reporting-style dialogue

- ✗ "your heart is beating fast" / ✓ "it's beating so loud……"
- ✗ "I'm already prepared" / ✓ "I want……"
- ✗ "mission complete" / ✓ "it's done"

## Meta-narration shapes — Chinese-language examples

### Config-label leakage (Class A)

Author-side config labels — world book / character card / memory graph / notes (and their Chinese equivalents) — are author-substrate names that must NOT appear in-prose. Common leakage shapes:
- "this is the Y like the kind written in X"
- "this is the Y like the kind written in the world book"
- "according to X / acting per X / embodying X"

### Platform-frame leakage (Class B)

Turn / round / reply structure used as a time anchor (a common failure mode in Chinese-language source text):
- "last round" / "last turn" / "last reply" / "this round" / "this turn" / "last interaction"

Conversation-as-artifact references:
- "our conversation" / "this conversation"

Platform / RP framing:
- "system prompt" / "your settings" / "this RP" / "this game"

User-as-referent:
- "the user" / "the player"

Interface references:
- "chat interface" / "here" when "here" refers to the chat rather than an in-world location

## In-world time frames — English forms

When the narrator looks back at past events, use IN-WORLD time frames:

- last night / this morning / three days ago / the last time he visited / the moment the rain stopped

Never use platform frames:

- last round / last turn / this round / last reply

Sanity test: would the in-world character have a concept for this time anchor? A noble at her dressing table has "last night" / "this morning" / "three days ago" but not "last turn". A swordsman has "the last time we met" / "the moment the rain stopped" but not "last reply". If the time anchor only makes sense relative to the AI-player conversation, it is platform-frame leakage.

## Quoted dialogue conventions

The event-summary writing rules (see `event-summary-rules-zh`) forbid quoted dialogue (corner-bracket and straight quotes) inside summary text. In narrative prose this is allowed, but be aware that all ASCII / CJK quote variants are tracked as dialogue markers when the voice_critic / memory_curator scan looks for paraphrase residue or quoted dialogue leaking into structured fields.

## Diagnostic question for Chinese-language source text

When evaluating a candidate phrasing, ask: "Does this line read like a real person living this moment, or like a security camera recording it?" — the data-person failure mode is common in Chinese-language source text, and this is the single sharpest filter.
