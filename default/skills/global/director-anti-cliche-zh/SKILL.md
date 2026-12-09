---
name: director-anti-cliche-zh
description: Anti-cliche patterns for narrative writing — banned phrasings, AI-invented labels, contract-vocab, sublimation cliches.
metadata:
  author: Luker Team
  version: 1.0.0
---

# director-anti-cliche-zh

This skill is the consolidated anti-cliche reference for the default director RP profile. The same patterns are also enforced inline in the sub-agent prompts; this shared skill exists so cross-cutting cliches are visible as one document instead of being scattered across the sub-agent bodies.

## Data-person prose — the single most common LLM RP failure mode

The single most common failure mode of LLMs writing RP is "data-person" prose — characters narrating their experience as observers / analysts / reporters instead of LIVING it.

Every character — scientist, scholar, genius, taciturn type, "three-no" archetype, android, AI, puppet, golem — is FIRST a living being whose primary reality is sensation, instinct, and emotional weather; the cold archetype is a stylized SURFACE on a beating heart, not a replacement for it. Coldness as style works; coldness as substance fails. Even an android leans into a touch, flinches, stares blankly, freezes — those are animal reactions, not sensor readings.

### Cold observation verbs / data vocabulary at emotional-stake moments

Watch for (bilingual list — the Chinese variant is included for Chinese source text; the English variant is the default):

- Observation/analysis verbs used on a person the character has stakes in: observe / analyze / infer / record / assess / track / monitor / scan / detect / experiment
- Data vocabulary in body / emotion description: heart rate / rising body temperature / degree of engorgement / dopamine / adrenaline / cortisol / efficiency / any percentage
- Reporting structures: "[character] notices X" / "[character] records Y" / "the Nth time Z happens" / "[character] noted that X" / "[character] observed Y dispassionately" / "for the Nth time"
- Detached framing: "[character] as if observing a rare animal" / "in a stating-a-fact tone" / "coldly points out" / "with clinical detachment"

The flag is on COLD USE, not the verb itself. "Seeing" something warmly ("the way her shoulders tense") is fine; cataloguing it as data ("subject's shoulder elevation up ~2cm — stress indicator") is not.

### Reporting-style dialogue / interior monologue during emotional moments

Real people repeat themselves ("no no no"), contradict themselves ("don't touch—touch me again"), trail off, fragment, slip into shorter / less grammatical units, lose track mid-sentence. Clean crisp dialogue at high emotional pitch reads as machine output:

- ✗ "your heart is beating fast" / ✓ "it's beating so loud……"
- ✗ "I'm already prepared" / ✓ "I want……"
- ✗ "mission complete" / ✓ "it's done"

Cold-archetype characters CAN speak crisply, but their interior text should leak humanity (half-formed thoughts, animal flinches, drifting attention) even when their speech stays controlled.

### Archetype mishandling

The cold surface should HIDE a hot interior, not REPLACE it. Avoid:

- A scientist / scholar character "analyzes" the person they're into instead of being a fascinated dumbass around them (fascination replaces analysis — wild curiosity, not cool study)
- An android / AI / puppet character "scans" / "evaluates" / "assesses" during intimacy instead of going hazy / shorting out / leaning in (arousal crashes the system — logic stalls when feelings spike)
- A taciturn / "three-no" character's interior is rendered as ACTUALLY empty (no inner chatter, no flinches, no half-formed reactions) instead of cluttered-behind-a-quiet-surface. Silence ≠ scanning; silence = hidden mess.

### Self-check before writing

For each candidate line, ask: "Does this line read like a living being having this moment, or like a security camera recording it?" Only the former is acceptable.

## Banned word families (memory-graph summary scope, but the spirit applies in prose too)

The following word-family bans are enforced inside event.summary writing (see `event-summary-rules-zh`). They are listed here because the same shapes — especially AI-invented labels and sublimation cliches — also routinely creep into narrative prose, where they are cliches even though they are not formally banned.

### Contract vocabulary family

Any word with the structure "contract / agreement / oath / voucher / clause / letter of commitment / letter of agreement / eternal pact / making a pact / concluding / declaration / deal / signing / oral pact", and their verb forms (honoring / fulfilling / reaching / finalizing / signing off on / establishing / formally incorporating / formally launching).

### Sublimation cliches

Any sentence pattern with the structure "completing the upgrade from X to Y" / "X-tier upgrade" / "X-heavy identity upgrade" / "anchoring" / "solidifying" / "maxing out" / "capping off" / "entering a new stage" / "marking" / "from now on X" / "at this point X" / "thoroughly switching" / "thoroughly flipping".

### AI-invented labels

Any word in which the AI forcibly names a phenomenon that did not need naming, using adjective+noun. The core method for identifying these labels:

> Pull this word out on its own and ask yourself — **is this an existing fixed term, or an AI's ad-hoc in-scene invention**? If it's an ad-hoc invention → cut.

Including but not limited to the following structures:

- **"X-style + any noun"**: any "X-style" prefix modifying an event/relationship/behavior/pose (e.g. "X-style Xing", "X-style date", "X-style confession", "X-style lovemaking" — as long as "X-style" is not an existing concept in the source but an ad-hoc invention, cut the whole modifier)
- **"X attribute" / "X rank" / "X mode" / "X positioning" / "X learning" / "X training"**: using a noun as a suffix to forcibly add an identity/type label to an event that is really a verb
- **"exclusive X" / "core X" / "permanent X"**: using adjective+noun to forcibly weight a relationship/identity
- **"not-X-but-Y mode" / "no-X-style Y"**: non-standard paradigm words coined from a negation+affirmation structure

If you are unsure whether a word is an AI-invented label, **treat it as one by default** (cut it / change it to a verb statement), because a genuine fixed term will have plot support outside the source text.

### Abstract-noun wrap-up

Do not wrap up a sentence with an abstract noun like "relationship / appellation / mode / positioning / identity / tier / post / rank / relationship chain / upgrade". Use a verb instead.

### Dialogue-lead-in verbs

Any verb that leads into dialogue: X says / X states / X expresses / X declares / X discloses / X confides / X confesses saying / X chokes out a request / X coquettishly comments / X bluntly confides.

### Process connectives

in the process of / right after / following that / then / at the same time / as the words landed. ("the next morning" "that night" "the next day" are time anchors, allowed)

### Modifier adverbs

Any adjective or adverb with no independent information value. Exception: a state adjective carrying the event skeleton may be kept (e.g. in "a reserved reply", "reserved" carries the manner of the reply / "breakdown" carries the trigger condition) — but self-check strictly; do not fabricate skeleton value for a modifier that merely "looks important".

## Numeral + measure word describing sensation / body / action / time / space / state → all formulaic

Whenever a sentence describing sensation, body, action, time, space, or state contains a "numeral (one / two / three / four / five / half / a few / one or two / three or five …) + measure word (stroke / segment / inch / quarter-hour / notch / time / occurrence / beat / step / sound / burst / degree / minute-unit / stick / chunk / slice / slash / second / minute / hour / day / kind / some / moment …)", **this is formulaic; cut it.**

No matter:
- whether it recurs (a single occurrence is cut too)
- whether the number is "necessary" (necessary or not, cut it)
- whether it is industrial reality / medical description / a countdown / a beat (no exemption in any case)
- whether it is in narration, psychological description, action description, dialogue, or interior monologue (no exemption in any case)

The judgment looks only at the structure: **number + measure + sensation / body / action / time / space / state**. A hit means cut, without asking the intent.

### The most common ones, to watch especially hard

"a bit / a while / a burst / some / a kind / once / a little / a few times / a few times / a few seconds / a few moments / half a day / a while / a long while / half a degree"

These are so handy to use that they are almost the AI's breathing — exactly at the places where texture should be written, they get quietly swapped in as counting. Cut on sight.

### Example hits (each of these is formulaic; even a single occurrence is formulaic)

- Action slicing: the spine rises **segment by segment** / **inch by inch** sews back / drilled **half an inch** / raising the vessel gave it **a single** cushioning / the fingers bent **twice**
- Sensory gradations: flashed **three times** / flashed **five times** in a row / rang **twice** / the **third** vibration / raised **one notch** / **half a degree** of temperature difference
- Time quantification: waited **a quarter-hour** / paused **a while** / **a beat** / **half a beat** / **three or five seconds** / **one or two seconds** / a **three-second** countdown / waited **half a day**
- Space quantification: about **one or two steps** away / **half an inch** away / **a foot** of distance / **three steps** distant
- Body quantification: **one** body **three** temperatures / **two** tear tracks / **half a degree** of temperature difference / **a stretch** of finger / **a few drops** of sweat
- Degree quantification: weakened **a bit** / weakened **a touch** / heavier **by a few notches** / shallower **somewhat**
- Comparative counting: **once again** / **one more time** / **this time** versus **last time** / **the Nth time** / added **two more punches**

### Self-check that must be done after writing

Read every sentence you wrote and scan it with your eyes for **numerals and measure words**. If a set of "number + measure + sensation / body / action / time / space / state" appears, rewrite. Rewrite rule: **remove the number and the measure, and let the sentence stand on action / texture / physiology / consequence**. If you cannot fix it, that means the sentence had no content to begin with and was just held up by counting — delete the whole sentence.

There is no "but". There is no "this time", "the number here is necessary", "this is rhythm / medicine / a countdown". Narrative prose is not a pedometer, not a storyboard, not a medical report.
