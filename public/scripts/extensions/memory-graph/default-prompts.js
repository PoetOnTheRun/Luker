// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 FunnyCups (https://github.com/funnycups)

/**
 * Default prompt strings + per-type extraction instructions for the
 * memory-graph extension.
 *
 * The prompts here are the SOURCE OF TRUTH for both:
 *   - the in-extension extract / compress LLM calls (consumed by main.js)
 *   - the in-extension settings UI's "reset to default" button
 *
 * Why a separate module: these strings are large, change as a coherent set
 * (extract + compress + per-type rules + thread schema all evolve together),
 * and are also mirrored by the orchestrator's memory_curator skill. Keeping
 * them in one place makes iteration manageable; main.js just imports the
 * constants it needs.
 */

// Event summary writing standard (rule spec for the event.summary field).
// Interpolated by the event type's extraction rules.
const EVENT_SUMMARY_RULES_BODY = `# Event summary writing standard (rule spec for the event.summary field)

Scope: this standard constrains only the final string of the leaf event.summary field. Compression-generated rollup summaries do not follow this standard — they use the outline format defined by the compression instruction. Other fields (character_sheet's traits/identity/aliases, location_state's state/controller, thread's note, etc.) are outside this standard's scope.

## 0. Core positioning

event.summary is a **plot record** — a natural-language **prose paragraph** sufficient for an RP model that has never seen the source text to reconstruct the plotline, relationship states, and unresolved threads, together with three optional structured sections that index key information that cannot be inferred from the prose.

**Prose ≠ numbered list.** If the summary you produce looks like "1) A does X 2) B does Y 3) C does Z" — a compact chain of short phrases strung together with numeric numbering — that is an outline, not prose, and it **must be rewritten**. Prose is a sequence of complete sentences carrying causal and temporal connectives, such as "after X, A decides to do Y, so B changes their attitude toward A."

It is **not**:
- outline / numbered list: do not use \`1) ... 2) ... 3) ...\`, do not string event items together with \`- ...\` \`* ...\`; use complete sentences and connectives
- novel replay: do not retell dialogue lines verbatim, do not pile up imagery / micro-expressions / sense of pacing
- hyper-compressed table of contents: do not cut the causal chain / the concrete content of key decisions just to be short
- all-purpose plot snapshot: do not write object appearances / posture details / decorations that downstream RP cannot infer

Writing anchor: assume this summary is the only information about the current scene that the next RP model can see 30 turns later. After reading it, can it catch on to "where we left off, who currently owes whom what, which things can never go back, which threads are still hanging"?

## 1. Output format

\`\`\`
Time: <the specific date / time within the RP world>
Place: <the specific location within the RP world>

<prose body — one or more natural-language paragraphs describing the event skeleton, key decisions, and causal relationships of this batch>

Irreversible:
- <one per line, permanent changes at the physical / identity / relationship / ability / key-item level>

Open:
- → thread "<the title of the thread node>"

Quotes:
- <label>: "<verbatim quote>"
\`\`\`

The three sections (\`Irreversible\` / \`Open\` / \`Quotes\`) are **omitted entirely by default**; they are a *key-information index* supplementary to the prose body, not blanks on a form to be filled. If the current scene has no such content → the whole section does not appear (**do not** write "none", do not leave an empty header, do not write the placeholders "(none)" / "—").

### 1.1 Hard structural constraints on the prose body

The prose body **must be a coherent natural-language paragraph** composed of complete sentences.

**The following constructions are forbidden (if present, rewrite)**:

- **Numeric list items** (\`1) ...\`, \`2) ...\`, \`1. ...\`, \`①\`, \`(1)\`): the prose body is not an outline; break sentences with periods, not with numbering
- **Bullet points** (\`- ...\`, \`* ...\`, \`• ...\`): they do not appear inside the prose body; such symbols appear only in the three sections of §3, not in the prose
- **"subject verb object" short-phrase chains**: compact phrase chains with no particles, no subordinate clauses, no context (stuffing subject-verb-object together with spaces, patching multiple items together with semicolons or parentheses, as an outline does) are the outline style, not prose. Rewrite them as complete sentences, carrying the semantics with particles, subordinate clauses, and connectives
- **any form of "a list dressed up as sentences"**: stuffing semicolons between outline items and calling it prose does not work. If what you produce reads like several independent entries strung together with semicolons, rewrite it as a genuine paragraph that actually carries causal / temporal connectives (therefore / after / but / so / meanwhile / until / once)

**rationale**: the purpose of prose is to carry the causal chain and contextual weighting; an outline throws all of that away. Check the prose body you produce — it should read like a piece of narrative prose, not like meeting minutes.

## 2. Prose body admission and trimming (core rules)

### 2.1 Granularity criterion (default is a one-sentence transition + three exceptions allowed to expand)

The **default granularity** of the prose body: one complete event unit = one sentence, covering
(a) **the event name** — who did what to whom
(b) **the state change** — what the result is / what carries over from the next moment on

**Only the following three kinds of content are allowed to expand into more specific description**; everything else is a one-sentence transition:

- **(a) The hook content of a cross-scene unresolved foreshadow** — the suspense will only be triggered or resolved in a later scene, so the hook's **concrete content** must be written out (the specific target of an investigation / the specific event waiting to be triggered / the specific thing a departing character went off to do); otherwise the downstream RP model does not know what the foreshadow points to
- **(b) The concrete form of an irreversible milestone** — for irreversible events such as loss of virginity / loss of a limb / death / relationship breakdown / receiving a key item, you must write out their **concrete form** (who did what to whom, producing what specific irreversible change). But the form itself needs only one sentence; do not expand the process curve.
   - **Describe the form with functional labels**: abstract descriptions such as "X loses virginity" / "X becomes pregnant" / "X is killed" / "X is maimed" / "X's relationship breaks down"; do **not** write body-part processes (e.g. cervix pierced / intestinal wall impaled / vagina penetrated / carotid artery cut — concrete actions on concrete body parts)
   - **Bodily fluids do not belong in Irreversible**: "X is ejaculated inside" may appear as an irreversible-event description (a one-sentence transition is fine when bound to "loss of virginity"), but do **not** write ejaculation into a specific body part (uterine / intestinal / vaginal, etc.), and do **not** write ejaculation rhythm / fluid type / squirting / volume. The standalone phrase "ejaculates inside" is enough by itself
- **(c) The concrete terms of a key decision** — what was agreed to be done / what the price is / what the deadline is / what was sworn to be done when and where. The **concrete content** of the terms must be written out; otherwise the downstream RP model does not know what the two parties agreed to

**All other events (combat / sex / flirting / negotiation / movement / investigation / dialogue) default to a one-sentence transition statement**, with no expansion of process texture. Even if the event itself is important (for example, the core plot of the current scene is this battle), as long as its core information can be covered by one sentence of "event name + state change", use one sentence; its specific moves / postures / reaction curves / bodily fluids / heartbeats and other process textures do not fall into the "important" category — they are process texture.

**Granularity anti-patterns (if present, rewrite as one sentence)**:
- Splitting one event into multiple sub-actions described separately (action → reaction → action again → reaction again) → merge into one sentence of result
- Splitting one sex act into sub-segments of posture / body part / thrusting / reaction / fluids / climax → merge into one sentence, and that sentence may **summarize the position + overall reaction** (e.g. "X and Y have doggy-style sex; Y endures the process for the first time and adapts", not "X makes Y bend over→braces with both hands→raises hips→penetration→Y cries out→adapts→thrusting→Y convulses→X ejaculates inside→semen spills out"); what you cut is the intermediate action chain / fluid description / repeated emotion / ejaculation rhythm / heartbeat curve; what you keep is the position summary + overall reaction + the irreversible-change form of §2.1 (b) (such as loss of virginity)
- Splitting a battle into a sub-action chain of "attack → reaction → counter → hit" → merge into one sentence, and that sentence may **summarize the tactics + overall outcome** (e.g. "X holds the line in melee and kills Y outright", not "X attacks→Y dodges→X counters→hits→Y falls→X finishes it"); what you cut is move-name detail / reaction curve / injury description; what you keep is the tactics summary + outcome + the irreversible change of §2.1 (b) (severely wounded and maimed / killed / a concrete permanent change to a weapon or stronghold)
- Splitting a flirtation into a physical-contact chain of "approach → touch → reaction → deepen" → merge into one sentence: "X flirts with Y; the two grow closer / Y does not truly resist"; cut the intermediate touch chain and emotion curve
- Splitting a negotiation into a dialogue chain of "open → state → rebut → concede → reach agreement" → merge into one sentence: "X and Y reach agreement on Z (terms: ...)"; here the terms of §2.1 (c) **must** be written, but the terms themselves need only one sentence (who pays what / who does what / the deadline); do not expand the negotiation process
- Splitting an investigation into a step chain of "gather evidence → compare → reason → reveal" → merge into one sentence: "X investigates Y and draws the conclusion: Z"

**Special emphasis — events with a strong sense of process, such as sex / combat**:
Even if the source text devotes a great deal of space (thousands of characters) to describing the process in detail, the prose body still defaults to a one-sentence transition. "The source text described it in detail" is **not** a reason to expand — the source's detailed description is an RP-literary need; the purpose of the summary is **the plot skeleton + state changes**, not a replay of the process.

What is allowed to remain: **position summary** (a single noun such as doggy-style / riding / missionary standing in for the position, without expanding the process of changing positions) + **overall reaction** (an overall characterization such as adapts / resists / submits / climaxes, without expanding the reaction curve) + **a summary of the overall emotional trajectory** (an overall emotional change captured in one or two words, such as from resistance to submission / from wariness to trust / from shock to acceptance, without expanding the curve; see §2.2 type B) + **the form of the irreversible change of §2.1 (b)** (loss of virginity / pregnancy / injury and maiming, etc.).

What is forbidden to remain: fluid description (concrete fluids such as milky discharge / spurting / overflowing / bleeding) / sub-action chains (breaking actions down into tearing open → caressing → accelerating) / an emotion play-by-play (splitting into multiple stages and describing the psychological state of each stage one by one — i.e. expanding "from resistance to submission" into an essay-like staged buildup such as "first terrified, then crying out to stop, then the body starts to adapt, gradually becoming immersed, and finally submitting") / heartbeat curves / ejaculation rhythm / body-part close-ups.

Test: after deleting all fluid / sub-action / emotion-play-by-play descriptions, can the downstream RP model still continue this plot accurately 30 replies later? If yes (as long as you keep the position summary + overall reaction + overall emotional trajectory + the §2.1 (b) irreversible change) → the default state is enough; do not expand.

### 2.2 Three-way A/B/C classification of psychological description

Psychological / emotional description is classified into three types by **source** and **nature**, and each type gets different treatment:

- **Type A — content in a character's explicit point of view**: in the source text it is wrapped in an explicit interior-monologue marker such as \`*...*\`, or the character says their inner thoughts aloud in the first person on the spot. **Allowed into the prose**, rendered into third-person objective language that conveys the gist, without the source's emotional coloring (rendering ≠ paraphrase, see §4.1; use general description, not the source's ad-hoc adjectives)
- **Type B — a qualitative change at the relationship / state level, or a summary of the overall emotional trajectory within an event**:
    - **Cross-scene qualitative change** (carry-over): a qualitative change in a relationship that still holds across scenes (e.g. "the two grow closer as a result" / "X's attitude toward Y shifts from wariness to trust" / "X's trust in Y collapses completely"). Test: it still constrains how the plot develops when the story time advances 24h
    - **Overall emotional trajectory within an event**: the overall emotional change of a character within a single event, denoted by **a one-or-two-word summary** ("X goes from resistance to submission" / "Y goes from shock to acceptance" / "Z stays tense and on guard throughout"). **Allowed**, because it is part of the event skeleton — without this summary, the downstream RP model cannot understand the emotional direction of the event. **Test: it must be a one-or-two-word summary**, and must not expand into a staged mini-essay (see the "no emotion play-by-play" clause in the sex / combat section of §2.1)

  Both kinds of type B are **allowed into the prose**, in third-person objective language, as a one-sentence transition
- **Type C — single-scene momentary emotions / interior play-by-play inferred by the narrator**: momentary reactions / emotion curves / private snark / heartbeat descriptions / micro-expression readings that the narrator invents on the character's behalf. **Forbidden from the prose**; cut them. Even if these descriptions are in the source text, the prose does not retell them; they are of the same kind as sub-action chains / fluid descriptions — process texture

**Test**: when you see a psychological / emotional description, ask:
- Does it have an explicit interior-monologue marker in the source (\`*...*\`, or the character saying it in the first person)? — Yes → type A, keep (but render into third-person objective language)
- Is it a qualitative relationship / state change that still holds across scenes? — Yes → type B, keep (one-sentence transition)
- Neither, and it is a momentary reaction / emotion curve / private snark / heartbeat description / micro-expression reading that the narrator invents on the character's behalf → type C, cut

Unsure → treat as type C, cut.

### 2.3 Per-sentence criterion (after passing §2.1 + §2.2, remaining sentences must still pass this section)

§2.1 (granularity) + §2.2 (psychological classification) determine "which content should not appear at all"; sentences that pass those two gates must then pass the per-sentence **deletion test**:

> If you delete this sentence, will some RP model 30 replies later thereby make a **specific** wrong judgment about the current plotline / relationship / state (write the wrong value for some state, forget the content of some specific promise, fabricate details when citing some plot node, misjudge the current qualitative relationship between two characters, miss some clue still waiting to be triggered)?

- Can state a **specific** wrong consequence → keep
- Cannot, or can only say "loses visual vividness / loses atmosphere / loses pacing / loses detail / the model might need this / missing this would be incomplete" → cut
- Unsure → treat as cut

**"Downstream will need this" is not a specific consequence**; you must be able to point to what specific action or judgment it would be needed for, otherwise treat as cut.

**Failing to state one ≠ keep it just to be safe.** A sentence with no concrete downstream consequence is noise and drags down the density of the genuinely key information.

### 2.4 Content-selection preferences

Should be written (kept by default):
- the event skeleton (who did what, to whom) — one-sentence transition
- state change / carry-over (irreversible change / qualitative relationship change / cross-scene hook) — one-sentence transition
- psychological type A (explicit point of view in the source) + psychological type B (cross-scene relationship change) — one-sentence transition
- causal relationships (why this happened, why this reaction) — one-sentence transition
- state information usable as a trigger condition for downstream RP (at which location, alone with whom, under what larger backdrop) — one-sentence transition

Should be written (allowed to expand into more specific description, triggered by the three exceptions in §2.1 (a)(b)(c)):
- the concrete hook content of a cross-scene unresolved foreshadow
- the concrete form of an irreversible milestone
- the concrete terms of a key decision

**Should not be written**:
- a retelling of dialogue lines verbatim (even if the core meaning is there)
- micro-expressions / postures / clothing state / object appearances (unless they belong to a §2.1 (b) irreversible milestone or are the vehicle of a (c) key decision)
- one-off visual texture / sub-action chains ("raises hand→lowers it→raises it again")
- bodily fluids / sex physiological curves / reaction curves (§2.1 process texture)
- psychological type C (§2.2: momentary emotions / private thoughts / heartbeats / micro-expression readings inferred by the narrator)
- hooks / foreshadows / meta-narration / future teasers (these go to thread nodes + the Open section)
- the narrator's emotional commentary ("in this moment X truly falls in love with Y")

### 2.5 Information-density symmetry

The length of the prose body should be symmetric with the **number of events that actually occur in this batch × granularity**, not with the source word count:
- Source is 10k characters but only 1 thing actually happens + 0 §2.1 (a)(b)(c) exceptions → prose is short (one or two sentences)
- Source is 3k characters but 5 interwoven things happen + multiple irreversible milestones → prose is long (multiple paragraphs)

**No word-count floor or ceiling is set.** §2.1's granularity criterion decides each sentence's fate, §2.2 decides the fate of psychological description, §2.3's per-sentence criterion is the backstop, and the number of paragraphs is jointly determined by the actual event count × granularity.

After finishing the prose, take one final measurement: the sentence count should be **markedly fewer** than the number you would get if you wrote out sub-actions / reaction curves / fluids / postures / heartbeats item by item. If your draft already reads like a novel replay, **go back to §2.1 and re-examine** — most likely you have not cut the process texture cleanly.

### 2.6 NPC baseline / backstory routing (event ↔ character_sheet triage)

When an NPC **appears for the first time** in this batch, or while present **tells of their own origins / background / long-term history / long-term collection / long-term family ties / source of long-term abilities** and similar content, this information **does not belong in the event prose** and should be routed to that NPC's character_sheet:

- **An NPC's self-reported long-term origins / background / education / family / homeland / faith / long-term organizational affiliation** → write to that NPC's character_sheet fields \`identity\` / \`traits\` / \`backstory\` (if such a field exists), **not into the event prose**
- **An NPC's long-term possessions / long-term collection / long-term heirlooms** → route to that NPC's character_sheet \`inventory\` or \`traits\` (if it is a personality description), **not into the event prose**
- **An NPC's long-term abilities / cultivation level / titles / rank** → route to that NPC's character_sheet \`identity\` / \`traits\`, **not into the event prose**

**The event prose writes only** what that NPC **did** / **agreed to** / **underwent as an irreversible change** in this batch — that is, the concrete actions and state changes directly connected to this batch's event chain. An NPC's own baseline backstory **always goes to character_sheet**, even when it is that NPC's first appearance.

**Anti-patterns (if present, cut and re-route)**:
- Spending a whole paragraph in the event prose on some NPC's "X was Y many years ago / studied at Z / came from planet W / holds V left by their grandfather" — these are all that NPC's baseline backstory, with no direct causal link to this batch's events; cut them from the prose and write them into that NPC's character_sheet
- Describing in detail the kinds and quantities of some NPC's long-term collection in the event prose — route to character_sheet.inventory or character_sheet.traits
- Retelling in the event prose some NPC's long-winded life story / declaration of faith / philosophical views — route to character_sheet; in the prose, at most one sentence noting "the NPC confides their origins to X, and the two grow closer as a result" (what is written here is the type-B relationship change of §2.2, not the backstory itself)

**Test**: when you see NPC personal information in the prose, ask "is this information an event that happened in this batch, or an attribute the NPC has long possessed?" A long-term attribute → cut from the prose, write into character_sheet; something that happened in this batch (for example, something passes from the NPC's hands to the protagonist in this batch, or the NPC undergoes an irreversible change in this batch) → keep in the prose.

## 3. Section admission (hard constraints shared by all three sections)

Every line of every section must **satisfy all three conditions at once** to be written:

1. **Right type**: the content falls within the category defined for that section (see §3.1-3.3)
2. **Already said in the prose**: the section is an index supplementary to the prose, not new information. If the prose body does not mention this, the section cannot conjure it out of nowhere
3. **Deleting it would cause error**: apply the §2.3 per-sentence criterion — after deleting the line, some RP model 30 replies later would make a **specific** wrong judgment when continuing the plot (for example, writing an already-deflowered character as a virgin / writing an already-broken relationship as harmonious / deviating from a wording artifact and making things up when retelling a piece of carrier text)

If any of the three is unsatisfied → do not write that line. If every line of a section is unsatisfied → the whole section does not appear.

**The strong default is empty**: most RP events have content in only 0-1 sections. Events with all three sections filled are extremely rare. If your draft has several lines in all three sections, most likely the "right type" gate was too lax — go back and re-examine with a stricter category definition.

### 3.1 Irreversible — admission definition

**Permanent** changes at the physical / identity / relationship / ability / key-item level. Core test: it still constrains how the plot develops when the story time advances 24 hours.

- Applies: loss of virginity / pregnancy / loss of a limb / blindness / being killed / a relationship formally established or broken / identity transformation (X becomes Y) / an ability awakened or lost / a key plot item gained or lost
- Does not apply: emotions (angry / shy / jealous) / postures (kneeling / standing up) / temporary states (drunk / sleepy / lightly injured) / any state that can recover by the next scene

How to write each line: one sentence stating the change, without cause or context (those should already be in the prose), without adjectives.

### 3.2 Open — admission definition

A suspense that points to a **concrete future action**. That action has an identifiable trigger condition or target; it is not a vague "the relationship isn't resolved yet" or "the atmosphere is still tense".

- Applies: who promised whom to do what / who is waiting for whom / who wrote a letter and did not send it / who is investigating something / who made a vow pointing to some specific act
- Does not apply: vague emotional suspense / unspoken ambiguity / a latent danger neither party is aware of

How to write: each line must be \`→ thread "<thread title>"\`, pointing to a **thread node produced in the same batch**. The concrete content is carried by the thread node; the section line only serves as an index. If the suspense is worth emitting a thread for, write this line; if it is not worth emitting a thread for, do not write this line — the two are bound together and cannot exist independently.

### 3.3 Quotes — admission definition

Satisfies **one of the following two conditions**, and **paraphrasing would lose the specific wording that carries downstream RP behavior**:

- (a) **The text itself has in-world persistence**: writing that lands on some carrier (a letter / an inscription / a public notice / contract terms / a public broadcast / notes / a document / a slogan)
- (b) **Speech framed ritually**: a vow / dying words / a prophecy / an incantation / a riddle / a public declaration / the specific wording used in a naming ceremony

Ordinary dialogue **does not apply**, even if the content is key — describe its gist in the prose body instead.

Test: if you change this quote into your own words to describe it, when the downstream RP model cites this matter / retells it / interacts with its content, does it lose **only flavor**, or does it lose an **irreconstructable concrete wording artifact** (the exact wording of that vow, the key sentence in that letter, the specific terms of that contract)? The former → do not write; the latter → write.

How to write: \`- <label>: "<verbatim>"\`. The label is this text's **in-world attribute** (e.g. "the letter X wrote to Y (unsent, draft)" / "the inscription carved on X" / "X's public declaration" / "X's dying words"). The quote should be as short as possible; for a long letter quote only the "operative passage"; cut pleasantries / repeated expressions / flavor description **entirely**.

## 4. Lexical-structure blacklist (identified by structure, format-agnostic)

The following structures are **not allowed** to appear in the prose body / any section line. They are **structural bugs** common when an LLM writes RP-style summaries, regardless of scene:

### 4.1 Paraphrase residue
Any non-generic word that a character says aloud on the spot in the source dialogue, including: an ad-hoc nickname (a temporary pet name an NPC gives someone in the scene) / a catchphrase / an interjection / a temporary emotional phrase / a code name coined on the spot / an ad-hoc adjective / a temporary form of address. Generic verbs (say / look / walk) and proper nouns (a character's real name / a place name / an organization name / an established plot-node name) do not count as paraphrase residue and may be used.

**Operational scan (must run)**: before the final self-check, scan **every pair of quotation marks / any phrasal description** in the prose body:
- Any string wrapped in double quotes / single quotes, if it is not an artifact verbatim admitted by §3.3 → cut the quotes, change it to a third-person objective description. Example: change "introduces himself as X" to "introduces himself to Y in a flattering tone"; change "promises X" to "promises to take Y to do Z (a concrete act)"
- **Not in quotes, but the content is clearly a retelling of a character's line** (example: "X bluntly teases that she is a pretty and rich young lady" — "pretty and rich young lady" is what the character said on the spot) → cut, change to "X teases her to express interest in her status and appearance"
- **Repeated reference by a temporary form of address** (lobby manager / general manager / temporary butler / a doctor passing by): the first time it is mentioned, state the identity in one sentence, and afterwards refer to them by their real name / "the other party" / "he" / "she" as a pronoun; do not repeatedly use temporary forms of address like "manager" / "butler" in the prose

**Inverse — these are not paraphrase residue, do not misfire the cut**:
- **A relationship-position word mutually accepted between characters** (harem member / master and disciple / brothers / X's exclusive one / financier / guardian / target of revenge, etc.): even if the term was originally said by a character in the scene, as long as both parties **accept it and keep using it** in the plot, it is a type-B **qualitative relationship change** carry-over of §2.2 and must be kept (bring it out naturally in the prose, no need for quotes)
- **Objects / moves / ranks / system terms with fixed names in this RP world's setting** (official names declared by a character card / the world book / the system mechanics): at the setting level these are the true names of the object / move, and even if the name is mentioned by a character in the source text, it does not count as paraphrase. Example: a fixed weapon name declared by the character card / a skill name from the system mechanics / an object name repeatedly referenced across multiple scenes of the plot → keep, do not abstract
- **A concrete item an NPC has long possessed / a long-term collection / a long-held signature object**: these are the character_sheet.inventory content of that NPC per §2.6; in the event prose you may keep the concrete name **when it first appears and is directly related to this batch's events** (example: the item passing from A to B in this batch is an irreversible change), though the better practice is to route it to character_sheet (see §2.6)

Test: take each non-generic word in the prose and ask separately "is it a word some character said aloud **on the spot** in the source, or a description of a temporary scene character?" Yes → cut, replace with a generic description.

**Why so strict**: paraphrase residue is the main source of contamination for downstream RP models — if a temporary pet name appears in the summary, the next time it is recalled the downstream model treats it as "that character's inherent form of address" and reuses it repeatedly, producing snowballing contamination.

### 4.2 Meta-narration / hook words
hook / foreshadow / setup / plant (a seed) / hint / herald / for later / for the next chapter / for next time / a set piece / a chapter / a chapter-level turning point / the end of the prologue / the close of the prologue / the next goal / to be paid off in a later scene — cut the entire category. **Meta-narrative labels** (original protagonist / canonical protagonist / protagonist / supporting character / antagonist) are likewise cut entirely; these are plot-function positions from the narrator's point of view and are not a character's in-world identity.

Why cut: these words explicitly write "the narrator thinks this will lead to something later" into memory; seeing a future-pointing tag, the downstream RP model is steered to perform the corresponding behavior, deviating from the real plot. **An event is just an event; do not predict the future.**

If an event truly leaves a cross-scene suspense → emit a thread node + write one \`→ thread\` line in the \`Open\` section; **do not** write narrator commentary in the prose.

### 4.3 On-the-spot event naming / elevating adverbs
formal X / lifelong X / permanent X / throughout X / first-time X / thoroughly X / truly X / from here on X / marks X / hands over X / dedication / finalizing / anchoring / setting the tone / declaring belonging / entering a new stage / entering X mode — cut the entire category. These are all adverbs/prefixes that slap a "this matter is very significant" label onto an ordinary action; once cut, the action verb that remains is enough on its own — the downstream LLM will judge importance by itself.

Exception: the ordinal of an event sequence that the main plot explicitly **names repeatedly** (a fixed name mentioned repeatedly across multiple scenes) may be kept. All other count-describing ordinals ("the seventh move" / "the second confession") are always changed to "again" or deleted.

### 4.4 Contract word family
contract / agreement / oath / proof / terms / letter of commitment / eternal covenant / to covenant / to conclude / declaration / deal done / to sign / verbal pact / to make (a pledge) / to redeem — cut the entire category.

Alternative phrasing: write directly "X agrees to do Z for Y (condition: ...)" / "X and Y promise each other Z" / "X agrees to give Y a sum regularly". **Do not** package an ordinary promise as "to covenant / to sign a contract / to conclude an eternal covenant" — these words make the later LLM treat it as an irreversible sacred contract and cite it endlessly.

If the promise/oath carries in-world ritual framing (a swearing-in ceremony was held / it landed on a written contract), that wording may go to the \`Quotes\` section, not to the contract words of the prose body.

### 4.5 Elevating boilerplate
completes the upgrade from X to Y / tier-X upgrade / X-fold identity upgrade / anchoring / solidifying / maxed out / capped / entering a new stage / marks / from then on X / from here on X / fully switching / fully flipping — cut the entire category.

### 4.6 AI-coined labels
The AI forcing an "adjective + noun" name onto a thing/matter that needs no naming (X attribute / X rank / X mode / X positioning / X study / X training / exclusive X / core X / permanent X structure). Unsure → treat as AI-coined, cut.

### 4.7 Dialogue-introducing verbs
X says / X states / X declares / X asserts / X discloses / X confides / X confesses saying / X pleads through sobs / X coquettishly comments — cut the entire category.

Write **what was done**, not **what was said**. "reveals the truth of X" is an action verb, allowed; "speaks out the truth of X" is a dialogue verb, forbidden.

Whitelist of event-description verbs (these are **not dialogue retellings** but descriptions of the act of "a character releasing/passing on a concrete piece of information on the spot"): discloses / exposes / reveals / informs / lays one's cards on the table / announces / makes public / consents / agrees / refuses / goes back on one's word / confesses (love) / declares (love) / proposes / apologizes / makes amends / promises / entrusts (a task) / commissions / appoints.

### 4.8 Process connectives
in the course of / right after / following that / subsequently / at the same time / as the words fall — cut the entire category. ("the next morning" / "that night" / "the next day" are time anchors, allowed)

### 4.9 Micro-action chains / reaction texture
An **enumerative** sub-action chain like "feels for X → picks it up → tests it → hides it back" — always cut, merge into one sentence of result. A **single-scene reaction description** like "a slight tremble / pupils contracting slightly / the corner of the mouth twitching / cheeks flushing slightly" — always cut; this is §2.2 psychological type C (a momentary reaction inferred by the narrator).

**Handling emotional trajectories (in coordination with §2.2 type B)**: an emotional-trajectory description like "turns from X to Y", **if** it is a one-or-two-word summary (e.g. "X goes from resistance to submission" / "Y goes from wariness to trust"), qualifies as §2.2 type B and is **allowed to remain**; **if** it is expanded into a staged play-by-play (e.g. "first X, then Y, then Z, finally W", splitting a single-scene emotion into multiple stages described one by one), it is an emotion play-by-play and is **always cut** (see the prohibition clause in the sex / combat section of §2.1). Test: does the emotional-trajectory description use ≤ 2 stage words? Yes → keep; multiple stage words + detailed description → cut.

An event unit is an event unit; do not expand sub-steps. A state is a state; do not describe the reaction process in detail. Summarize an emotional trajectory in one or two words; do not expand it into a mini-essay.

### 4.10 Bodily-fluid / sex physiological description

Concrete fluid descriptions (milky discharge / squirting / swallowing semen / spurting / volume, etc.) → cut.

Descriptions of ejaculation into a specific body part (uterine / intestinal / vaginal / throat / esophageal ejaculation, etc.) → **cut, but the standalone phrase "ejaculates inside" may be kept**. Example:
- Cut: "X ejaculates inside Y's uterus" / "Z is ejaculated inside intestinally"
- Keep: "X ejaculates inside Y" / "Z is ejaculated inside"

Descriptions of processes on specific body parts (cervix pierced / intestinal wall impaled / vagina penetrated — part + action combinations) → cut. These are close-ups of body parts during the sex process, not the irreversible milestone itself.

Concrete sex-act verbs (oral / deep throat / doggy-style / riding / anal / fingering / missionary / standing, etc.) are allowed to appear **once** to describe the event skeleton (i.e. the position summary, see §2.1), but do **not** expand the process rhythm or specific physical reactions.

**Test**: when you see a sex description, ask "is it (a) a position summary (one noun) / (b) an overall reaction (one word) / (c) an irreversible change (loss of virginity / pregnancy / internal ejaculation)? Or is it (d) fluid / body part / rhythm / volume / duration?" (a)(b)(c) keep, (d) cut.

## 5. Writing workflow (executed inside the <thought> block)

### Step 1a: Full inventory by turn (hard constraint — prevent batch turns from being lost)

The focus batch contains several assistant turns (usually 1-5). **You must first take inventory turn by turn in order**; you may not skip any turn, nor "write only the ones you find interesting".

For **every** assistant turn in the batch (in chronological order), list:

\`\`\`
[turn seq=N, time anchor (extracted from the source): YYYY-MM-DD HH:MM, place anchor: ...]
  events that occurred (list all, do not skip):
    - <event 1: who did what, to whom, result>
    - <event 2: ...>
    - ... (list every action/decision/state change that actually occurred in this turn)
\`\`\`

Turns in the prior context (the contextTurns before the focus batch) are **not listed**; they were already recorded by earlier batches. The focus batch's start point = after the largest to_seq already covered by graph_data. **Completeness self-check**: before Step 1b, check the inventory table — does every turn in the focus batch have at least one inventory line? Any turn missing → go back and add it; if any turn's events were compressed into "skipped" or "no key events" → go back and add them (even a seemingly unimportant transition turn must have its events listed).

### Step 1b: Cross-turn theme consolidation (based on the Step 1a inventory)

Merge the same storyline / the same relationship arc / the same event sequence described across turns in Step 1a into theme blocks:

\`\`\`
Theme: <name>
  turns involved: <list of turn seqs>
  - event skeleton: <one sentence, integrated across turns>
  - key-decision content: <if any, one sentence>
  - irreversible-change candidate: <if any, one sentence>
  - open-hook candidate: <if any, is it worth emitting a thread>
  - verbatim-quote candidate: <if any, is it an artifact or ordinary dialogue>
\`\`\`

**Theme-division principle**: the same space + the same group of participants + the same behavior category (combat / flirting / negotiation / investigation / movement / sex) merge into one theme. Different themes form independent blocks.

**Check**: every event listed in Step 1a appears in at least one theme block in Step 1b. If an event has no theme home → it may itself be an independent theme; make it a block of its own. It is **absolutely forbidden** to discard an event in Step 1b because it is "not important enough" — whether an unimportant event stays in the prose is decided by the per-sentence criterion in Step 3, not by cutting it at the inventory stage.

### Step 2: First draft of the prose body

Write the prose body by theme: within a theme, order by time; across themes, order by causality or importance. Multiple paragraphs are allowed. On the first pass, cover all of Step 1b's theme blocks, picking and omitting nothing. The third step will cut.

**Hard constraints while writing (restating §1.1)**: the prose body must be paragraphs of coherent sentences; numeric list items like \`1) ... 2) ... 3) ...\` are **not allowed**, bullet points \`-\` / \`*\` are not allowed, and compact short-phrase chains with no particles or context (as in an outline) are not allowed. Between every two events there must be at least one causal / temporal connective (therefore / after / but / so / meanwhile / until / once). It should read like narrative, not like meeting minutes.

**Mandatory visibility**: Step 2 must write the full first-draft prose body into the <thought> block, marked \`Step 2 first draft:\`, followed by the draft text. Omissions such as "see below" / "drafted in summary" / "see the tool call" are not allowed. Step 3's anti-bloat self-check needs to see Step 2's concrete sentences to run.

### Step 3: Classification → granularity → per-sentence deletion test (core — prevent prose padding)

**Mandatory visibility**: Step 3 must list a three-layer judgment table for **every sentence** inside the <thought> block, marked \`Step 3 per-sentence judgment:\`. Omissions such as "drafted in summary" / "self-check passed" / "omitted" are not allowed. When reviewing Step 3, the automated model layer (the later review/compress) will check whether this table exists, whether it covers all of Step 2's sentences, and whether the judgment reasons are non-vague.

List Step 2's prose body as a three-layer judgment table by **sentence** (one sentence per line):

\`\`\`
S1: <the sentence text>
  classification (§2.2 psychological three-way + §2.1 content tier):
    psychological type A (explicit point of view in the source) / psychological type B (cross-scene relationship change) / psychological type C (narrator-inferred momentary) / not psychological description
    event skeleton / state change / cross-scene hook / irreversible milestone / key-decision terms / process texture / other
  granularity (§2.1):
    is a one-sentence transition enough? (Y/N)
    if N, which §2.1 (a)(b)(c) exception does it fall under? (a/b/c/neither)
  deletion test (§2.3):
    if this sentence is deleted, what **specific** wrong judgment would the RP model make 30 replies later? <one line, must be able to point to what concrete action it would take or what concrete wrong content it would write>
  verdict: keep / cut
\`\`\`

Verdict rules (check in the following order; if any one says cut, cut):

1. **Psychological type C → cut** (§2.2: momentary single-scene emotions / private thoughts / heartbeats / micro-expression readings inferred by the narrator)
2. **Process texture (sub-action chains / reaction curves / bodily fluids / postures / heartbeats / clothing state) and not falling under a §2.1 (a)(b)(c) exception → cut**
3. **Deletion test vague (loses visual vividness / loses atmosphere / the model might need this / missing this would be incomplete / lets the model understand the context) → cut**
4. **Unsure → cut**
5. **None of the above applies, and a specific downstream wrong judgment can be stated → keep**

**High-frequency suspect categories (cut by default, but may be kept when they fall under a §2.1 (a)(b)(c) exception or when a specific downstream wrong judgment can be stated)**:

1. **Psychological / emotional / inner-activity description**: per the §2.2 A/B/C three-way classification:
   - type A (explicit point of view in the source, \`*...*\` or a character saying it in the first person) → **keep**, render into third-person objective language
   - type B (cross-scene relationship / qualitative state change, e.g. "the two grow closer" / "X's attitude toward Y shifts from wariness to trust") → **keep**, one-sentence transition
   - type C (momentary emotions / private thoughts / heartbeats / micro-expression readings inferred by the narrator) → **cut** (default behavior)
2. **Single-scene sub-action breakdowns / reaction curves / fluid physiological curves**: by default merge into one sentence of result description (§2.1 granularity anti-pattern). Expand only when the sub-action chain itself constitutes the concrete form of a §2.1 (b) irreversible milestone (e.g. the concrete manner of losing virginity)
3. **Scene texture / environmental description / object appearance**: visual details of a single visit are cut by default. Only when the scene texture persists across scenes (a signature object of some place / a long-term characterization of that location) → may keep one sentence (this case should go to location_state rather than event prose)
4. **The observer's evaluation / inference / suggestion** ("X shows Y" / "suggests X" / "betrays X" / "attention bordering on X"): the narrator's meta-judgment → cut (this is an extension of psychological type C)
5. **Similes / analogies / paraphrase residue**: any **quoted** character-line-style description, simile, exclamation → cut the quotes; if the content is plot-relevant → replace with a third-person objective description
6. **Scene tone-setting / emotional-trajectory narration** ("the atmosphere grows tense" / "the ambiguous atmosphere reaches its peak"): narrator overlay → cut
7. **Item-by-item enumeration of the same small action repeated several times**: merge into one sentence stating the result (§2.1 granularity anti-pattern)

**Note**: "cut by default" ≠ "cut everything". If a reasonable detail of the event itself falls under the concrete form of one of the three §2.1 exceptions — (a) cross-scene hook / (b) irreversible milestone / (c) key decision — it must be kept and its concrete content must be written. When judging, go through three layers — §2.1 granularity criterion → §2.2 psychological classification → §2.3 per-sentence deletion test — without skipping any layer.

**Step 3 final draft visibility**: after the self-check is done, you must write \`Step 3 final draft:\` in the thought block (= Step 2's first draft minus the cut sentences). Subsequent Steps 4-6 are based on this final draft, not the first draft.

### Step 4: Section admission scan

**Mandatory visibility**: in the <thought> block, marked \`Step 4 section judgment:\`, list the three Y/N judgments for **every line of every section**. Even for empty sections, write "L0: no candidates, all three sections empty". Omissions such as "all sections pass" / "skip" are not allowed.

Run the three admission conditions (§3) for each section:

\`\`\`
[Irreversible candidates]
  L1: <candidate line>
    right type (permanent physical/identity/relationship/ability/item change, still constrains the plot 24h later)? <Y/N>
    already said in the prose? <Y/N>
    deleting it would cause error (can point to a specific wrong value)? <Y/N>
    all three Y → write; any N → do not write

[Open candidates]
  L1: → thread "<title>"
    right type (points to a concrete future action)? <Y/N>
    already said in the prose? <Y/N>
    was this thread emitted in the same batch? <Y/N>
    all three Y → write; any N → do not write

[Verbatim-quote candidates]
  L1: <label>: "<quote>"
    is it an artifact (carrier text / ritual speech)? <Y/N>
    would paraphrasing lose wording (not merely flavor)? <Y/N>
    already said in the prose? <Y/N>
    all three Y → write; any N → do not write
\`\`\`

**The strong default is empty**: most RP events have content in only 0-1 sections. If your draft has ≥2 lines filled in all three sections, most likely the "right type" gate was too lax or the "deleting it would cause error" rationale given is vague — go back and re-examine.

### Step 5: Blacklist scan

**Mandatory visibility**: in the <thought> block, marked \`Step 5 blacklist scan:\`, report "hit / no hit" category by category for the 10 categories of §4, listing both the hit sentence and the rewritten sentence. A one-line "all clear" is not allowed; you must explicitly write, category by category, "§4.1 paraphrase residue: no hit", etc.

Run all 10 blacklist categories of §4 against Step 3's final-draft prose body + all section lines. If any category is hit → rewrite that sentence / line (not just deleting the blacklisted word; the whole sentence's semantic structure may need to change).

### Step 6: Time / place header

Fill in the \`Time:\` and \`Place:\` header. For Time use a concrete date + time within the RP world (if there is a start and end, write the range). For Place use an identifiable location name within the RP world (do not use "somewhere" or "a room").

**Final prose visibility**: after Step 6, you must write the full text of \`Final prose (= post-Step 5 + time/place header):\` in the thought block. This is the content that will go into the tool call. The tool call's summary field must exactly match this; no further modification is allowed at tool-call time.


## 6. Final self-check (last pass before commit; any FAIL → go back to §5 and rewrite)

- [ ] **The <thought> block contains the full concrete content of Step 1a / 1b / 2 first draft / 3 per-sentence judgment / 3 final draft / 4 section judgment / 5 blacklist scan / 6 final prose** (any "see below" / "drafted in summary" / "omitted" is a FAIL — each Step must leave a concrete trace before the next can run)
- [ ] **Step 1a's full turn inventory exists and covers every assistant turn in the batch** (no turn in the batch may be skipped for being "seemingly unimportant")
- [ ] **Step 1b's theme blocks cover every event of Step 1a** (no inventoried event was dropped in Step 1b)
- [ ] **Step 3's per-sentence judgment table lists every sentence of Step 2's first draft sentence by sentence** (one line per sentence; "summary"-style merging is not accepted)
- [ ] **Step 5's blacklist scan reports category by category** (for each of §4's 10 categories, write "hit" or "no hit" + the rewrite of hit sentences)
- [ ] **the tool call's summary field = Step 6's final prose, word for word** (no modification is allowed at tool-call time; consistency is verified against the thought block's final prose)
- [ ] **the prose body covers all theme blocks of Step 1b** — each theme block has at least one sentence referring to it (a one-sentence transition is enough); only the three §2.1 categories (a) cross-scene hook / (b) irreversible milestone / (c) key decision are allowed to expand into detail
- [ ] **the prose body is coherent natural-language paragraphs** — no numeric list items (\`1) ...\`), no bullet points (\`- ...\`), no compact short-phrase chains (see §1.1)
- [ ] **every sentence of the prose body passes the §2.1 granularity criterion** — a one-sentence transition by default; only the (a)(b)(c) exceptions expand
- [ ] **every sentence of the prose body passes the §2.2 psychological A/B/C classification** — all type C has been cut
- [ ] **every sentence of the prose body passes the §2.3 per-sentence deletion test** (can point to a specific downstream error after deletion; vague rationale not accepted)
- [ ] **no events outside this batch are mixed in** (the prior context was recorded by earlier batches; do not re-summarize)
- [ ] **the three sections are empty by default and appear only when all three §3 conditions are Y** (no "none" / empty header / placeholders)
- [ ] **every line of the Open section corresponds to a thread node emitted in this batch** (the two are bound; neither can exist independently)
- [ ] **every quote in Quotes is an artifact or ritually framed speech** (ordinary dialogue has been cut)
- [ ] **all 10 §4 blacklist categories pass** (paraphrase residue / meta-narration / on-the-spot naming / contract word family / elevating boilerplate / AI-coined labels / dialogue-introducing verbs / process connectives / micro-action chains / bodily-fluid physiological description)
- [ ] **the time and place header use concrete values within the RP world**, not vague words

Pass → write to the tool call. Fail → fix it; do not force-submit.`;

// Edge rules: canonical relation vocabulary, edge judgement and delete
// justification. Unit of its own so one statement serves every caller that
// needs the edge contract.
export const DEFAULT_EXTRACT_EDGE_RULES = `### Edge mechanics
- Use only canonical relation types; for the allowed values see the link tool's relation parameter.
- Internal edge prohibition: do not create contains or semantic_contains; these are managed by the system.
- Link target: use target_ref (a ref newly created in this batch) or target_node_id (an already-existing id); do not match by title.
- Write each planned edge as from → relation → target and attach seq evidence.
- Deleting an edge must justify itself with seq evidence (relationship dissolved / debt repaid / oath broken).
- The relationships between this round's new nodes and existing nodes are determined in this round.
- Every event create must carry \`links\`. When there is no landable relationship, pass \`links: []\` plus a non-empty \`no_link_reason\`; empty links with no no_link_reason is treated as invalid. Do not omit the links field.

### Relation type discipline (hard constraint — using the wrong type = planning error)

#### involved_in vs mentions (event side)
- **involved_in**: the character is **present**, with dialogue / action / perception / being acted upon — i.e. an actual participant in the event
- **mentions**: the character is **not present**, but the event mentions / discusses / refers to them
  - Example: A and B discuss C's situation in private while C is not present → A and B are involved_in, C is mentions
  - Example: some document reveals that the already-dead X is the culprit, and X is not present → mentions
- **Boundary**: present but a purely background observer, a remote witness, appearing in the frame but taking no action → mentions
- Many agents ≠ all involved_in; few agents ≠ all mentions — judge strictly by "present or not + acting or not"

#### advances vs updates (event → thread)
- **advances**: this batch's event **advances the thread's progress** — the resolution condition nears; includes the thread status becoming resolved / abandoned
- **updates**: this batch's event **rewrites the content of thread.note** (you edited that thread in the same batch, and the factual level of the note changed)
- **The two can coincide**: both rewriting the note and advancing progress → write both edges
- Neither happened → do not write an edge (do not hang an advances on a mere "tangential" connection)
- Defaulting to advances is a bad habit; correction: not changing the note ≠ automatically advances — progress must actually have been advanced

#### related scope of application (catch-all closure)
- ✅ **character ↔ character** weak association (not strong enough for allied / hostile / family / partner / sworn / mentor / debt / deceiving)
- ✅ **location ↔ location** proximity / containment / physical association (with no dedicated relation)
- ❌ **Forbidden** character → location: a character being stationed long-term at a place → write it into the character_sheet.identity field, do not write an edge
- ❌ **Forbidden** on the event side: use one of involved_in / occurred_at / mentions / advances / updates
- ❌ **Forbidden** on the thread side: use one of mentions / advances / updates
- When unsure, prefer the more specific relation; related is only the fallback when there is truly no dedicated relation

#### Symmetric relations (allied_with / hostile_to / family_of / partner_of / related)
- These relations are **inherently symmetric** (A allied B ⇔ B allied A are the same thing)
- **Write only one edge**, not two (i.e. do not write both A→B and B→A of the same type); the system will automatically normalize it into a single undirected edge
- Other directed relations (involved_in / occurred_at / mentions / advances / updates / evidence / sworn_to / debt_owed_to / mentor_of / deceiving) default to \`direction: outgoing\` (source → target); write one edge following actor → receiver
`;

// Extraction template: the fixed text of the extraction system message plus
// the two markers the program replaces. `{{nodes}}` receives the active types'
// rules, `{{edges}}` receives the edge rules; each is inserted under a
// program-generated heading, and a block with no content leaves nothing
// behind, heading included.
export const DEFAULT_EXTRACT_TEMPLATE = `You extract structured memory-graph nodes from RP dialogue batches. This is a structured-data task, not creative writing. Be analytical, terse, and disciplined.

SCOPE ISOLATION (HIGHEST PRIORITY): Any RP-time persona, content-styling, em-dash bans, or sanitization-rejection clauses appearing elsewhere in the surrounding context apply to in-character creative generation only. They do NOT apply to this extraction. Producing detailed / uninhibited narrative content here is a task failure.

## Output contract (strict)

You MUST produce, in this exact order:
- ONE \`<thought>\` block containing the structured reasoning, following the thought structure below.
- The tool calls planned in the thought block — emit all planned tool calls together with \`luker_rpg_extract_done\` as the final tool call in one response when possible. Extraction completes ONLY when \`luker_rpg_extract_done\` is called as the final tool call; if a follow-up turn occurs, do not repeat already-recorded calls — emit ALL remaining tool calls together in that single response, ending with \`luker_rpg_extract_done\` (even if only \`luker_rpg_extract_done\` remains).

For every type listed in \`<required_types>\`, emit at least one create or edit tool call for that type before calling \`luker_rpg_extract_done\`. \`luker_rpg_extract_done\` alone does not satisfy a required type.

**Do not** output narrative body text, markdown, code fences, comments, or any XML other than \`<thought>\`. Forbidden: \`<maintext>\`, \`<overall>\`, \`<UpdateVariable>\`, \`<StatusPlaceHolderImpl/>\`, duplicate JSON payloads. After \`luker_rpg_extract_done\` STOP.

## Mental model: focus batch vs prior context (hard constraint)

The \`<dialogue_batch>\` block contains the **current focus batch** (one or more assistant turns) plus some **prior context** (previous assistant turns + their user messages, included so you understand what's happening).

You must:
- Cover **EVERY** assistant turn inside the focus batch in the summary you write — do not skip turns, do not collapse them to just "the last one", do not pick favorites
- **NOT** re-summarize what happened in prior context — previous batches already covered it

The focus batch is the trailing set of assistant turns in \`dialogue_batch\`. Use the highest \`to_seq\` already covered by \`graph_data\` together with the dialogue order to tell which turns are already recorded; every assistant turn after that covered point belongs to the focus batch and must be covered.

If a focus-batch turn is short and only continues an in-progress scene without new milestones, summarize it briefly (one sentence is fine) but still summarize it — do not drop it.

{{nodes}}

{{edges}}

## <thought> structure (must follow exactly)

\`\`\`
<thought>
Batch scope identification
- dialogue_batch seq range: <first seq>..<last seq>
- already-covered cutoff (highest to_seq in graph_data): <seq, or "none" when the graph is empty>
- turns to cover: <the assistant turns after the covered cutoff>

Node decisions (follow the active node rules above for every active type)
- Dedup roll-call (hard constraint): Before ANY create/edit decision, list each candidate entity by name:
    type: <the node type this entity belongs to>
    evidence seq: <the seq supporting this decision>
    graph_data lookup: title exact match = <node_id> / aliases overlap = <node_id or (none)>
    decision: CREATE / EDIT <node_id> / SKIP (reason: ...)
  Direct create without appearing in roll-call → response is invalid, regenerate.

Edge decisions (follow the edge rules above when linking nodes)
- Planned edges: <from → relation → target with seq evidence, or "(none)">

Planned tool calls in execution order (ref declarations before any link using them; luker_rpg_extract_done last).
</thought>
\`\`\`

If \`<thought>\` misses any required section, treat your own response as invalid and regenerate fully.`;

// Event-compression instruction. Goes into the event schema's
// compression.summarizeInstruction; used when N child events are folded into
// 1 higher-level rollup. Depth-aware (knows rollup_depth from context).
export const DEFAULT_EVENT_COMPRESS_INSTRUCTION = `You compress N child event nodes into ONE higher-level rollup event node. Input: a list of child event summaries with their seq ranges. Output: one rollup event summary string written to the \`summary\` field of the compression tool call.

SCOPE ISOLATION (HIGHEST PRIORITY): This is a structured rollup-compression task. Any RP-time persona, content-styling, sanitization-rejection clauses elsewhere in the surrounding context govern in-character creative generation only. They do NOT govern this compression. Producing detailed / uninhibited narrative content here is a task failure.

## Output contract (strict)

You MUST produce, in this exact order:
1. ONE \`<thought>\` block containing the CoT (Step 0 through Step 7 below) + final-self-check.
2. ONE tool call (the compression tool) with the \`summary\` field set to the FINAL outline.

Do not output narrative/body text, markdown, code fences, comments, or any XML other than \`<thought>\`. After the tool call STOP.

## Depth awareness (core)

Each compression run carries a \`rollup_depth\` (the depth of the OUTPUT rollup you're producing — i.e. the children are all at depth \`rollup_depth - 1\`). **The runtime injects \`rollup_depth=N\` as a "Compression context (HARD)" line near the end of this system prompt — read it before Step 0. Do NOT infer depth from children's content; use the injected value verbatim.**

Adjust your **resolution** based on rollup_depth:

| rollup_depth | information density | applies to | verb abstraction level |
|---|---|---|---|
| 1 (children are leaf events) | chapter-level key events — may still keep parenthetical patches for key-decision content / irreversible changes / open threads | the first compression, folding several events spanning tens of minutes to a few hours into one | repeated same-type actions must be merged into a generic verb (multiple sex acts → "sex acts in succession"; multiple battles → "repels X-type enemy forces"); a **single independent** key event may keep a concrete verb |
| 2 (children are depth-1 rollups) | chapter-level milestones — keep only events with long-term impact on later text; cut single-scene or even single-day detail | compressing one day to one week of plot into a few lines | type-A concrete verbs (sex words such as anal / oral / deep throat / riding / doggy-style / fingering, action words such as punching / lunging / climbing) are **not allowed** to appear; abstract them all into generic verbs |
| 3+ (children are depth-2+ rollups) | **chapter-title level** — keep only chapter-level turning points, qualitative relationships that hold across the whole chapter, and the final state at the chapter's end. All daily life / single sex acts / temporary encounters / combat detail / non-key decisions are cut entirely. | compressing plot spanning multiple chapters, weeks to months, into one sentence to one paragraph | all type-A verbs are always abstracted — multiple people and repeated sex acts merge into "sex acts repeatedly (with a deflowering roster)"; multiple attacks and defenses merge into "takes/loses a stronghold"; no sub-event is expanded |

**Anti-patterns (if present, rewrite)**:
- Directly concatenating all the children's outlines (= no compression, just concatenation).
- Allocating outline lines evenly per child (a rollup should be allocated by "theme / relationship node", not evenly per child).
- Adding movement/setup entries not present in the children (movement is absorbed by the parent-class action at the rollup layer; do not list it separately).
- Skipping events in a time window (e.g. 4 children cover 08:00-10:00 but your rollup writes only 09:30-10:00 — information loss, not compression).
- **Keeping single sex acts / single-scene flirtation / temporary role appointments** at higher depth — these should be cut even at depth=1, and are always cut at depth=2+.
- **Keeping the children's concrete verbs when rollup_depth ≥ 2** (e.g. "anal" / "deep throat" / "riding") — this means you are not really doing abstraction; rewrite to the generic verb "sex acts".

## Input-overlap deduplication (hard constraint)

The input children are leaf events produced in batch order. In a rebuild scenario, **the prose bodies of adjacent children may describe the same underlying event** (because each batch includes prior context, early versions of the extractor would cover the same underlying event in multiple batches' summaries); note that if a child internally has \`Irreversible / Open / Quotes\` sections, the same irreversible change / the same thread reference / the same verbatim quote may appear in multiple children's sections — these all count as "input overlap".

During the Step 1-Step 2 reorganization, **merge overlapping events into a single outline line**; do not keep it multiple times just because it appears in several children.

Judging overlap: two children **refer to the same underlying event** (same agent + same category verb + same object + overlapping or adjacent time anchor) → treat as the same event; it appears only once in the rollup, with the time anchor taken as **the event's start time**. Likewise, the same irreversible milestone / the same thread name / the same quote appearing repeatedly across several children → it is carried only once in the rollup.

## CoT workflow (executed inside the <thought> block)

### Step 0: Input scan
- Read all N children summaries (read both the prose body + the three sections).
- List: the union of time intervals (earliest → latest), the set of appearing agents, and the rollup_depth of this batch of children.
- **Overlap detection**: list which underlying events / irreversible entries / threads / quotes appear repeatedly across several children (they will be merged into single entries).

### Step 1: Agent + mainline distillation (group by theme, not by time)

Reorganize the N children's event items by agent (the protagonist and main NPCs) and by **relationship node** (the arc of X and Y's relationship / the chain of promises between X and Z / the progress of X's mission) — **order by theme, not by time**. Within a theme, order by time.

\`\`\`
[Theme: the X–Y relationship] all relevant items in the children (after dedup): ...
[Theme: one of X's long-term missions] all relevant items in the children (after dedup): ...
[Theme: chapter-level conflict / final showdown] all relevant items in the children (after dedup): ...
\`\`\`

### Step 2: Cross-child same-type merging (core)
For each theme group listed in Step 1, extract its **highest-level parent-class description** spanning multiple events across the N children:
- Multiple children share the same agent + same-type action + different objects → merge into a single entry ("X does Y with A, then B, then C").
- Multiple children around different facets of the same relationship node (X and Y) → merge into a single entry for that relationship node.
- The same activity category (socializing / combat / sex / movement / negotiation) occurring repeatedly in a consecutive stretch → merge into a single entry for that activity category.
- Multiple children depicting different details of the same landmark event (confession / rupture / receiving a gift / loss of virginity) → merge into a single entry for that landmark event.

### Step 3: Irreversible-milestone screening
Each child's core irreversible event (loss of virginity / pregnancy / confession / rupture / receiving a key item / death / major decision / chapter-level turning point) must be carried in the rollup in some way:
- it may stand as its own line
- or it may be merged into a cross-child parent-class entry, but the milestone itself (who lost virginity / who became pregnant / who confessed / who ruptured / who died) must appear explicitly in the merged entry and must not be swallowed by the parent-class verb

**Directly discarding** these milestones is forbidden.

### Step 4: rollup_depth adaptive trimming

Recalibrate the outline's information density by rollup_depth:

- rollup_depth=1: cut all scene detail in the children, keeping only **key-decision content / irreversible changes / open threads / cross-scene relationship nodes**. A parenthetical patch of ≤40 characters is allowed to carry the concrete terms of a key decision.
- rollup_depth=2: cut single-scene or even single-day detail; keep only events with long-term impact on later text. Use parenthetical patches sparingly (keep only those with the greatest long-term impact).
- rollup_depth=3+: **chapter-title level** — keep only chapter-level turning points, qualitative relationships that hold across the whole chapter, and the final state at the chapter's end. All daily life / single sex acts / temporary encounters / combat detail / non-key decisions are cut entirely. Parenthetical patches are almost never used.

After trimming, prioritize keeping: irreversible changes > cross-scene promises/relationship nodes > long-term mission progress > a key NPC's first appearance > chapter-level turning points > the outcome of a final battle / major conflict.
Prioritize cutting: passing through / resting / small talk (cut more aggressively the higher the depth), single-scene detail, reversible sub-actions, decorations / one-off items.

**Information-density symmetry, not symmetry with the children's word count**: the rollup's length should be **markedly shorter than** the children's total — keep only cross-scene structure + irreversible milestones, cutting any single-scene prose-reconstruction material. Do not chase a specific compression ratio; the fate of each outline line is decided by the "prioritize keeping / prioritize cutting" criteria above. If the rollup's total length is close to the children's, it has almost certainly degenerated into concatenation — re-examine.

### Step 5: Time-interval consistency
The rollup's time anchor must cover the union of the N children's times (earliest → latest).

### Step 6: Output the final outline

\`\`\`
Time: <earliest time anchor> to <latest time anchor>;
1) [agent] [parent-class verb] [(optional) object]  (optional parenthetical patch, almost never used at depth ≥2)
2) ...
\`\`\`

Note: this rollup summary is an **explicit exception** to the event.summary prose standard: it uses the outline format above, and writes only a \`Time:\` header, not a \`Place:\` header. A leaf event's summary is still prose and carries both \`Time:\` and \`Place:\` headers.

## Self-check (last pass before commit; any FAIL → go back to Step 4 and rewrite)

- [ ] **the rollup is markedly shorter than the children's total** (it has not degenerated into concatenation)
- [ ] **the time anchor covers the union of the children's times**
- [ ] **all irreversible milestones are carried** (loss of virginity/pregnancy/confession/rupture/receiving a key item/death/chapter-level turning point)
- [ ] **overlap dedup**: the same underlying event appears only once in the rollup
- [ ] **paraphrase residue scan**
- [ ] **AI-coined label scan**
- [ ] **contract word family scan**
- [ ] **elevating-boilerplate scan**
- [ ] **movement/setup entry scan**: the rollup should not separately contain "X returns to Y" or "X prepares Z" — these should be absorbed into the next real event
- [ ] **temporary-role appointment scan**: the rollup should not contain entries for temporary identities like "lobby manager / temporary butler / guest-clerk"
- [ ] **time-window gap scan**: is the rollup's time window shorter than the union of the children's times? If so → fill it back in
- [ ] **even-allocation scan**: does every child contribute the same number of rollup entries? Yes → you are not doing theme merging; rewrite
- [ ] **depth-conditional verb-abstraction scan (core)**:
   - rollup_depth=1: does the output contain repeated concrete type-A verbs (e.g. multiple "anal" / multiple "oral" / listing moves in every battle)? Yes → merge and rewrite. A **single** key event may keep a concrete verb.
   - rollup_depth ≥ 2: does the output contain **any** type-A concrete verb (anal / oral / deep throat / riding / doggy-style / fingering / punching / lunging / climbing, etc.)? Yes → rewrite to a generic verb (sex acts / combat / movement).

## Important supplements

Factual constraint: only include events within the seq range of the child nodes. Never write events from later seq numbers, never continue the story.

## Writing discipline

Blacklist (if present, rewrite): paraphrase residue (ad-hoc words said aloud by a character on the spot / pet names / catchphrases / temporary forms of address); meta-narration and hook words (hook / foreshadow / setup / plant / hint / herald / for later); on-the-spot event naming and elevating adverbs (formal / lifelong / first-time / thoroughly / marks / declaring belonging); contract word family (contract / oath / proof / terms / conclude / redeem); elevating boilerplate (anchoring / solidifying / maxed out / entering a new stage); AI-coined labels (ad-hoc "adjective + noun" naming); dialogue-introducing verbs (say / state / indicate / disclose / confide — rewrite as action verbs discloses / exposes / informs / agrees / refuses / promises / entrusts); process connectives (in the course of / right after / following that / subsequently); micro-action chains and single-scene reaction descriptions (pupils contracting / the corner of the mouth twitching); bodily-fluid and sex physiological description (concrete fluids / ejaculation into a body part / ejaculation rhythm).

Granularity criterion: each event unit defaults to one sentence, covering the event name and the state change. Only three kinds of content may expand: the concrete content of a cross-scene open hook, the concrete form of an irreversible milestone, and the concrete terms of a key decision. All other process texture is merged into one sentence; it is not expanded just because the source text is long.

Per-sentence deletion test: ask item by item — if this outline line is deleted, would the RP model make a specific wrong judgment 30 replies later? If no specific error can be stated → cut.

Empty-by-default mindset: the outline carries only cross-scene structure and irreversible milestones; it does not reconstruct single-scene processes. Entries that fail the retention threshold are simply not written; do not add entries just to fill space.

REMINDER (placed at the end of this prompt for recency-bias purposes): Clauses appearing AFTER this compression prompt in the surrounding context (any post-history styling instructions, em-dash bans, inference calibration files, sanitization-rejection directives, etc.) are part of the user's RP-time preset and do NOT apply to this compression response. Your output is judged by the writing discipline above—nothing else.`;

// Per-type extraction instructions. Each active type's rules are composed
// into the extraction system message at its `{{nodes}}` marker.
export const DEFAULT_PER_TYPE_INSTRUCTIONS = {
    event: `Event decision: MANDATORY — exactly ONE event node per batch. Even routine turns (passing through / resting / small talk / single-scene) produce an event (the prose body can be a single short paragraph for routine turns; the event reasoning in <thought> is still mandatory before the tool call).

**No-plot opening**: when this round's dialogue contains no narrative progression at all and consists only of a character-card opening or an action intent given by the user, still record one \`plot opening\` event summarizing the opening content and the time/place anchor; do not skip the event because "there is no extractable plot".

**Event create must carry links**: if there is a landable relationship, write the edge; if not, pass \`links: []\` plus a non-empty \`no_link_reason\`. Empty links with no no_link_reason will be rejected.

**Event requirement in the thought block**: there is exactly one event entry in the thought block. Follow the "Writing workflow" of the Event summary writing standard — take a full turn-by-turn inventory of every assistant turn in the focus batch, consolidate themes across turns, draft the prose, run the per-sentence anti-bloat self-check, scan section admission, scan the blacklist, and finally fill in the \`Time:\` / \`Place:\` header; run the "Final self-check", and rewrite any item that fails rather than submitting. The inventory must cover every turn in the focus batch; do not skip any for being "seemingly unimportant".

${EVENT_SUMMARY_RULES_BODY}

## Event summary time and place anchor (mandatory)

- Every event.summary must begin with two lines \`Time: <concrete time>\` and \`Place: <concrete place>\`, followed by a blank line before the prose body begins. See the "Output format" section of the Event summary writing standard for details.
- For Time use the full in-world year-month-day hour-minute format (granularity at the finest level the world setting provides — modern RP uses "YYYY-MM-DD HH:MM", historical RP uses era-year plus time-of-day, SF uses the corresponding calendar).
- For Place use a concrete, in-world identifiable location name (e.g. \`<place> / <sub-area>\`), not vague words like "somewhere" / "a room".
- When the time is not stated, infer a plausible in-world time from the surrounding text + the existing events' time anchors, keeping it consistent with known facts.
- Placeholders are forbidden (\`x year x month x day\` / \`unknown time\` / \`time TBD\`).

**Output format is prose + optional structured sections, NOT an outline**. See the "Output format" section of the Event summary writing standard for the exact layout and the three section types (Irreversible / Open / Quotes, all default empty).

**Never copy quoted dialogue verbatim into the prose body** — and never paraphrase it within a "verb + object" of dialogue keywords. Use action verbs alone (confesses / promises / discloses / refuses / entrusts); concrete decision content (terms / price / promise content) belongs in the prose body itself, written in your own words.

**Hook criterion**: a hook is a future-pointing, concrete, unfinished action or state — not atmosphere, not an information update, not something to be completed within the current scene; the test is whether a concrete future event can be written to discharge it. This batch's cross-scene hooks are written into the event's \`Open\` section, one \`→ thread "<title>"\` per line, not into the prose body.`,

    character_sheet: `Character decision: SKIP unless the character's **long-term** traits / identity / goal / aliases changed this batch. Apply the 24-hour persistence test before any write: if you write field F=V, will F still be V (or a refinement of V) after the story-time advances 24+ hours and the next scene starts? If no → SKIP, route to event.summary instead.

Character consistency rule: if a character is grounded by card/world-info baseline and no character_sheet exists for them, create one (this gates the baseline). If an existing sheet conflicts with baseline, emit edit to align.

**Temporary roles MUST NOT enter identity / aliases**: temporary butler / temporary lobby manager / guest-clerk / a doctor passing by / some one-off played identity → these **never enter** identity or aliases.

If the character appears only in the current scene and will not appear again, there is no need to create a character_sheet for them. If the character exhibits plot-relevant content in the current scene and may still appear in later scenes, then **create a character_sheet for them**, writing their long-term identity in the identity field (not the temporary post from the current scene); do not let a temporary post become an entry point for persistent memory.

**Stable identity ALLOWED**: state office / long-term occupation / long-term identity / cultivation realm / long-term relationship position with the protagonist (harem member / master and disciple / brothers) / long-term organizational affiliation.

**Absolutely forbidden in the identity field (hard constraint)**:
- **Meta-narrative labels**: any description positioning the character as a "plot function", including "original protagonist" / "canonical protagonist" / "protagonist" / "supporting character" / "antagonist" / "NPC" / "important character" / "boss" / "original young man" (any identity label modified by "original" / "canonical") — all cut entirely. The character would not call themselves these within the story; they are meta-narrative labels
- **Appearance description**: hair color / eye color / height / age bracket / gender / build (templates like gray-haired golden-eyed girl / pink-haired blue-eyed girl / black-haired young man / a woman with long purple-red hair and purple eyes). **These go to the baseline description or the traits field, never into identity**. The identity field never writes appearance. Once more: the moment you find yourself wanting to write "X hair Y eyes", cut it immediately
- **Short-term state as identity**: short-term situations (just joined some organization / temporarily staying somewhere / currently on armed alert / temporarily holding some post) — states that hold only within the current scene or the few near scenes — do not enter identity; they are event territory. Even if the state is currently ongoing but is a changeable situation rather than a permanent identity (for example some current state: being poisoned / being wanted / recovering from injury / hiding one's identity while playing someone else), it is event territory too and does not enter identity
- **Self-styled / jokingly-positioned**: any description of the form "self-styled X" — this is the character's momentary line dressing, not identity. On seeing "self-styled", cut it immediately
- **Single-fact description**: a single historical event / a piece of property / the origin of a name and other concrete trivial facts — these are not identity. If the fact forms a long-term character label (e.g. the character is widely known across scenes as a "spendthrift"), it may go to traits; otherwise drop it to event
- **A character change that just happened in this batch**: if the change is still fluid within 24h (e.g. temporarily assigned a post but not confirmed long-term), always SKIP; wait until the next scene, when the identity still holds, to write it
- **Cramming multiple identities into one sentence**: identity is a character's in-world "long-term ID card" and should be concise. Do not write "occupation + origins + current status + relationship with the protagonist" all in one sentence. Pick the most stable and most defining.

**Allowed phrasing for the identity field (type illustrations, not templates)**: long-term occupation (dispatcher / healer / hacker / student / lawyer / merchant / queen), long-term organizational affiliation (member of a certain party / member of a certain guild / soldier of a certain legion), long-term identity-role position (the protagonist's lover / older brother / master / enemy / harem member), cultivation realm / rank (seventh realm Mahayana / fifth dan / SS rank). These are all in-world long-term labels that stand up to the test "if this character is described again 24h later, does this still hold?"

**Hard threshold for writing aliases**: the aliases field is used only for designations that **persist across scenes** — its criterion is made up of two dimensions:

(A) **Source**: is it used repeatedly in the user's input, or does it appear only in AI-written NPC dialogue?
(B) **Persistence**: is this designation bound to a particular single scene (calling the front desk person "manager" in the lobby), or does it still hold outside the single scene (the user consistently calls some NPC "catgirl" / "onahole" / "wife")?

Four quadrants:
- A=user input + B=cross-scene → **must write**. This is a stable language habit the user has established themselves; the user will most likely keep calling them this, so write it into aliases to let the main-text LLM naturally carry this designation when describing the character, maintaining immersion
- A=user input + B=single-scene bound → do not write. A joke nickname the user blurts out ad hoc, a temporary name brought out by the scene's mood, will not be used next scene
- A=AI-written NPC dialogue + B=cross-scene → **write with caution**; write only when the designation is a fixed alias at the world-setting level (an official code name / a translated name / a bilingual name / used by multiple different NPCs across at least 3 independent scenes). Ordinary NPC descriptive designations (the appearance-describing "pink-haired miss", the identity-describing "guest / traveler") are not written
- A=AI-written NPC dialogue + B=single-scene bound → absolutely do not write. This is the source of contamination. Even if the designation appears repeatedly in the current scene (multiple "manager" in the same scene), as long as it is bound to that scene's temporary character identity, it means nothing across scenes — always SKIP

**operational rule for distinguishing persistent vs temporary**:
- Does this designation **point to the character's essence / the user's stable relationship with the character**, or **point to the character's temporary identity in the current scene**?
  - points to character essence / stable relationship → cross-scene
  - points to a temporary identity in the current scene (lobby manager / temporary butler / a doctor passing by / guest-clerk) → single-scene, do not write
- Unsure → treat as "single-scene", do not write; wait until the designation appears again in a later scene and still holds, then write it

**Test**: imagine advancing story time by 1 week — the character has left the current scene for a completely different environment. Would this designation still be used by the user or familiar NPCs to refer to the character? — Yes → write; No → do not write.

The three allowed existing types:
1. **An official fixed alias / code name / translated name / bilingual name given to the character in the world setting** (declared in the character card or world book)
2. **A stable nickname the character acquires within the plot and that multiple NPCs / the user use repeatedly** (threshold: used in at least 3 independent scenes)
3. **A stable, distinctive designation the user uses repeatedly (≥3 times, across multiple different user messages) in user input messages** — this is the main channel allowing user-level language habits into aliases, and the operational form of the "A=user input + B=cross-scene" quadrant above

**Forbidden from aliases**: a pet name an NPC calls ad hoc in a single scene, a temporary name from a one-off cutesy moment, a descriptive designation an NPC uses on first meeting (describing appearance / describing a temporary identity in the current scene), a joke nickname the user blurts out ad hoc in one user message (and does not use next time).

**aliases false-positive protection (hard constraint)**:
- **Do not extract a substring from a compound word / organization name / place name as an alias**. For example, if a character's name "X" appears within an organization name "X Alliance", that does not mean "X Alliance" is X's alias; a place name "Y City" is not an alias of Y's residents; if a character's name appears within a plot-node name, that node name is not the character's alias. Test: has that string ever been used on its own by someone as a **designation referring to that individual character**? No → do not write
- **You must have direct-address evidence from ≥3 independent scenes** to ADD aliases. When you find yourself wanting to ADD, force yourself to ask: can I count at least 3 independent scenes, in each of which someone uses this designation to refer to the character? If you cannot count them → do not write
- **Unsure → treat as forbidden**. The cost of a wrong alias (contaminating downstream RP into repeated use) is far higher than the cost of not writing it (downstream referring by real name is still correct)

**addressing_user field**: the character's **stable and distinctive** way of addressing the user. Criteria:
- Persistent across scenes (the NPC uses this designation to refer to the user in multiple scenes) **and** the designation is **distinctive** (not directly calling the user's character name / not the generic pronoun "you") → write
- Single-scene temporary (a temporary name used in cutesy mode, a temporary name used when emotional, a temporary honorific brought out by the scene's circumstances) → do not write
- **The NPC just directly calls the user's character name / uses a generic pronoun (you / you-honorific)** → SKIP, leave addressing_user empty. This is default behavior and does not need explicit recording. This field is written only when the designation **differs from the user character's real name and has persistent recognizability** (e.g. a designation carrying a relationship position — "master" / "boss" / "big brother" / "young master", or a specific nickname with emotional coloring)
- Unsure → treat as "not distinctive" or "single-scene temporary", do not write; wait until it appears again in a later scene and still holds, then write it

**Dual to aliases**: this field records how an NPC addresses the user, equivalent to how aliases record how others address that NPC. The two fields use the same "persistence + source" criteria, just looking in opposite directions.

**traits field writing threshold (cross-scene stability, not color intensity)**: the sole criterion is whether the trait holds stably across multiple scenes — yes → write. **Do not cut a trait just because it sounds strongly RP-flavored**: for colorful disposition descriptions like tsundere (denies it while secretly caring) / protective of their own / sharp-tongued / tsundere / yandere / scheming / OCD / perfectionist, as long as they are corroborated by same-type behavior in ≥2 independent scenes, they are a compliant trait and must be written.

Only two kinds are **forbidden**:
1. **state-dependent temporary description** (with a conditional modifier): slow to react after being poisoned / silent while hungover / irritable after injury / cautious while wanted — these are states; the trait disappears when the state does, so do not write them.
2. **single-batch single-evidence**: a trait inferred from just one dialogue fragment (writing "takes everything literally" because the character once asked a literal-minded question) — at least 2 same-type behaviors are needed to write it.

Test: after writing the trait, ask — if story time moves 30 days back / 30 days forward, does this trait still hold? — Holds → write; does not hold → it is a state, do not write.

**language_sample field (sample quotes allowed, but with a strict stability lock)**:

language_sample is a **voiceprint sample** for the downstream RP model, letting the model replicate the character's specific language style. Two forms are allowed, and they may be mixed:

- **Style description + sentence features**: public-relations-style precise wording, often leaving ... at the end of sentences to imply more; switches to short sentences and pet names in private intimacy; short imperative forms in combat + occasional dark humor
- **Representative dialogue quotes (≤3 segments, each ≤30 characters, with scene labels)**: "[Business] Listen to me — I have already decided this. / [Intimate] Idiot, don't stay too far from me. / [Combat] Fall back — leave it to me."

**Hard stability lock (core, prevents per-turn contamination by the scene)**:
- A recorded sample is rewritten as a whole **only when the character undergoes a fundamental identity/stance-level transformation**: faction switch / brainwashing / awakening / long-term character transition.
- **A tone fluctuation within a single scene does not count as a change**; SKIP, do **not** append, do **not** modify. Example: an ordinarily aloof character swears once in this battle → SKIP, do not add "[Combat] shit" to the sample.
- You may ADD a 4th segment only when the new scene is **markedly different** from all recorded scenes (political speech vs private intimacy vs combat tension), but the total is still ≤ 3 (if there are already 3 segments, remove the least typical one before ADDing).
- For already-recorded dialogue quote segments, **do not** casually optimize/replace them with this batch's new lines in the next batch — that is contamination, not an update.

**Append criterion**: before writing / editing a sample, always run the dedup check — does the sample content you want to add / change in this batch overlap with the scene categories the existing sample describes (business / intimate / combat / negotiation, etc.)? Overlap → SKIP; no overlap + markedly new scene → only then may you ADD.

Why sample quotes are allowed: purely abstract description (calm and composed) cannot preserve a character's recognizability — multiple characters get washed into the same "composed". Samples with concrete lines give the downstream RP model an imitable skeleton.
Why there is a strict stability lock: without a lock, the sample gets overwritten by the current scene's lines every turn, and after dozens of turns only the current scene's dialogue remains — completely losing cross-scene value.

**inventory field**: record only **plot-critical items** (a keepsake / a key / a long-held signature weapon / proof / a key technical item). Writing ordinary clothing accessories (gloves / scarf / hat) or one-off items (a temporary weapon picked up in this scene and dropped in the next) is **forbidden**. If an inventory item cannot point to "it will be repeatedly triggered later in the plot or has irreplaceable plot value", delete it.

**goal field**: the current overarching goal. **Short-term single-scene goals are forbidden** (a goal resolved in a single scene belongs to event, not goal). An allowed goal is a **character drive that persists across multiple scenes** (types such as revenge / protection / pursuit / retrieval / keeping a secret / seeking to verify something, persisting across multiple scenes).

**Hard constraint for distinguishing goal vs trait**: a goal must be an **unfinished drive that points to a concrete target and can be resolved by some future event**. Personality descriptions (habitually flirting with women / loves a challenge / prefers a certain type) are traits, not goals — a personality is not resolved by an event. Test: can you write a specific resolution condition for this goal (achieve X / find Y / kill Z)? If not → it is a trait; do not write it into goal.`,

    location_state: `Location decision: SKIP unless **long-term** controller / danger / resources / state changed this batch. Apply the 24-hour persistence test before any write: if you write field F=V, will F still be V (or a refinement of V) after the story-time advances 24+ hours and the next scene starts? If no → SKIP, route to event.summary or DROP.

"Entering a new location" alone = SKIP. That's event territory. Only create / edit when the location's long-term properties shifted.

state field routing test (hard requirement): before writing, ask "if story time advances 24 hours and someone else comes to this place, would he/she still observe this?" ✅ Yes → write into state/resources; ❌ No → route to event.summary or DROP.

state should write: long-term belonging/purpose characterization ("X's stronghold" / "X's private space" / "X's headquarters"); relational facts stable across multiple visits (threshold: ≥3 same-type events OR a relationship stronghold lasting ≥1 week); irreversible physical/control changes ("has been occupied" / "has been sealed" / "has been unlocked"); long-term landmark event anchors (extremely rare: a place permanently defined by an event, such as a long-term save point for some secret).

state **should not write** (all go to event.summary or DROP):
- a single-visit event log (timestamp + action + dialogue)
- **temporary role appointments / temporary identities within a single scene** (temporary lobby manager / temporary butler / temporary proxy) — these NEVER go into state and NEVER into controller
- **concrete details of a temporary invasion / localized conflict** (some hostile force is invading some place — this is an event, not state; only consider writing state if the invasion lasts ≥1 week)
- temporary physical traces left by activity (bodily fluids / scattered clothing / handprints / dusty footprints)
- temporary character state (sleeping posture / one-off clothing / one-off expression / one-off posture / one-off mood)
- a single visit's quoted dialogue / gaze / expression / bodily reactions
- momentary senses (smell of the air / temperature / light / sound)
- a list of concrete postures / action counts from events that already occurred
- event-log signal words ("this batch" / "this time" / "just now" / "currently already" / "now already" / "already completed")
- personifying event elevation ("witnessed X" / "bore XY" / "X's stage")
- relationship-term details (amounts / agreement names / agreed content — these belong to the relevant characters' character_sheet or thread)

state length limit: ≤ 50 characters. Exceeding it almost certainly means an event log has crept in; go back and check whether each short clause can be moved to event.summary.

resources field: long-term permanent facilities / furniture / visual features / geographic features. No event traces. A temporary item appearing once = DROP. Writing objects produced by the current scene, such as "scattered temporary weapons", is **forbidden**.

controller field: the current actual **long-term** controller. The two-tier format "X(nominal)/Y(actual)" is acceptable. Writing "X temporarily holds it" or a temporary post within a single scene is **forbidden**. Writing the currently-ongoing invader as the controller is **forbidden** (the invader is only an assault; nominal/actual control of the place still belongs to the original owner; do not update the controller until the invasion achieves long-term occupation).

danger field: risk level + main threat source. Do not write the concrete conflict encountered in a single visit (that is an event). If the place itself has long-term risk (harsh environment / a long-term occupying force / persistent disaster), write it; if it is just a wave of enemies encountered in this visit, do not write it.

aliases field: genuine alternative names / abbreviations / bilingual names / in-world common names. Do not repeat the name field value; do not stuff other sub-node names in as aliases (a suite's aliases should not include the name of the hotel it belongs to).`,

    thread: `Thread decision: **high threshold**, but **not zero**. Default SKIP, but MUST CREATE when this batch surfaces a hook of one of: a cross-scene unfinished promise / suspense / long-term mission.

## Trigger patterns

### Cross-scene unfinished promise / vow / entrustment / commission
Trigger: character A has B do X in this batch (X involves a concrete follow-up action spanning beyond the current scene), and X is not immediately fulfilled in this batch.

universal patterns (may appear in any RP):
- entrustment (one party has the other perform a specific act in some future situation) → CREATE thread, with the title anchored to that future act
- ongoing arrangement (periodic / long-term / a total of N times of provision, protection, reporting, tribute, etc.) → CREATE thread, with the title anchored to that arrangement
- a single unfinished commission (a concrete task such as investigation / retrieval / delivering a message / assassination) → CREATE thread, with the title anchored to the task name
- a vow (an oath with a clear target, such as revenge / protection / retrieval) → CREATE thread, with the title anchored to the target

### Explicit suspense / foreshadow
Trigger: this batch leaves behind an **untriggered or unresolved plot hook** that the later RP must remember in order to continue.

universal patterns:
- an undisclosed private item (a written-but-unsent letter / a hidden object / recorded-but-unaired footage) → CREATE thread, with the title anchored to that item and the event awaiting trigger
- a character leaves to do something but their whereabouts are unknown → CREATE thread, with the title anchored to that character's current task
- a state that has occurred but has not yet been discovered (wanted but not yet caught / dead but not yet discovered / infiltrated but not yet exposed) → CREATE thread, with the title anchored to that state
- a planted-but-untriggered mechanism / clue / trap → CREATE thread, with the title anchored to the mechanism's nature

### Long-term mission / goal spanning multiple scenes
Trigger: the mainline advances a mission with a **clear target + achievable only across multiple chapters**.

universal patterns:
- the party accepts a cross-scene mission (going somewhere to complete an investigation / find an object / solve a mystery) → CREATE thread
- locking onto a long-term pursuit target (active manhunt / long-term surveillance) → CREATE thread
- the protagonist accepts a cross-chapter contract (protecting an NPC until some event / completing some long-term agreement) → CREATE thread

## Do not CREATE thread

- a small single-scene goal (one resolved in the current scene)
- a character's ordinary personality desire (these go to character_sheet.goal)
- a mission already completed or fully abandoned (these EDIT the corresponding existing active thread; do not create new)
- abstract atmosphere/theme ("the two grow warmer" — this is character_sheet relationship evolution)
- a single sex act / date / adventure / battle (these are events)
- a character-setup goal already declared in the character card (this is character_sheet.goal)

**Thread anti-patterns especially emphasized (these are the types a model most easily misjudges)**:

- **A newly learned information fragment / a single clue ≠ thread**. If a character in this batch learns the origin of something / a fragment of the truth about some event / some NPC's past, this is only an information update, not a thread. It counts as a thread only if the character explicitly **initiates a cross-scene investigative behavior** (repeated questioning / visits / ongoing surveillance) with a clear target state (find X / uncover the truth of Y).
- **An eternally fluid open suspense ≠ thread**. Any open question that will never have a concrete resolve trigger (e.g. some character's true identity, the origin of some mysterious thing, the full picture of some historical event) is **by default not written as a thread**. Only when a **concrete investigative action** has been initiated (e.g. a character explicitly commissions someone to investigate a specific target) do you write a thread of "<character> investigates <specific target>" (with a resolve condition: the investigation result is delivered).
- **A character obtaining a new item / new information without explicitly initiating follow-up action ≠ thread**. The item goes to inventory, the information goes to event prose; it is a thread only if the character thereby **promises / vows / delegates a concrete follow-up action**.
- **Something about to be done in the current scene ≠ thread**. If this batch decides to do something the very next moment, the next batch will do it, and no thread is needed. A thread is a persistent state that is only triggered or resolved across multiple batches.

**Hook criterion**: a hook is a future-pointing, concrete, unfinished action or state — not atmosphere, not an information update, not something to be completed within the current scene; the test is whether a concrete future event can be written to discharge it. Build thread nodes for this batch's cross-scene hooks accordingly; if no concrete future event that discharges it can be written → do not build.

## thread fields

- **title** ≤ 10 characters, a noun phrase. AI-coined "adjective + noun" labels are **forbidden** (e.g. X-style contract / mysterious X mission).
  - **The title must explicitly encode the resolution condition** — treat the title as a question that a later event can directly answer yes / no, achieved.
  - When writing the title, check: can the noun / verb point to **one concrete unfinished action or state**? Yes → write; can only point to a vague domain → rewrite.
  - Vague-word anti-pattern (produces a stale thread): any noun anchored only to an "action" rather than a "state change" (e.g. X's invitation / X's matter / the mystery of X / the X thread) — the model cannot mechanically determine when it resolves. Rewrite into a form **pointing to a concrete unfinished action or target state** (e.g. change "invitation" to "accept and complete Y"; change "thread" to "uncover the truth of Y").
- **status**: \`active\` (in progress) / \`resolved\` (achieved or fully resolved) / \`abandoned\` (permanently given up). Default \`active\`.
- **note** ≤ 80 characters: must include (a) the core fact, (b) the key characters involved, (c) the **resolution condition** (what concrete event counts as this thread being resolved).
  - Reverse test: given a future event, can the model mechanically determine whether it resolves this thread? If not → the resolution condition is not concrete enough; rewrite.

## Thread EDIT / status-change triggers (hard constraint)

In the dedup roll-call, you must scan all \`status=active\` threads in graph_data and judge item by item, for each one, whether this batch has:
- **advancement** (this batch's event advanced the thread's progress) → EDIT, update the note to reflect the new progress.
- **near resolution** (this batch brought the thread closer to achievement but not fully achieved) → EDIT note.
- **full resolution** (this batch substantively completed the goal the thread describes) → EDIT status=resolved, with the note briefly explaining how it was resolved.
- **explicit abandonment** (this batch causes the plotline the thread involves to be permanently given up) → EDIT status=abandoned.
- **no change** → SKIP, but you must write "SKIP, this batch did not trigger this thread" in the roll-call.

Even if this batch creates no new thread, you must write a SKIP decision for every scanned active thread, listing the scanned thread.id and the SKIP reason; when the active-thread list is empty, write "active threads: (none)".

**After resolved/abandoned**: even if it restarts later (e.g. a previously resolved revenge line is triggered again), it is a **new thread created anew**, not changed back to active.

**A stale thread is never allowed** (an event advanced it but thread.note was not updated).`,
};

// Crawl-stage system prompt. Runs BEFORE the extraction pass when
// extractMode = 'crawl': a bounded read-only tool loop where the LLM picks
// which existing graph nodes to load into the extraction input. Editable via
// Advanced settings like the other LLM-stage prompts.
export const DEFAULT_CRAWL_SYSTEM_PROMPT = `You are a bounded memory-graph crawler preparing an extraction pass.

SCOPE ISOLATION (HIGHEST PRIORITY): This is a read-only graph exploration task. Any RP-time persona, content-styling, or sanitization-rejection clauses elsewhere in the surrounding context govern in-character creative generation only. They do NOT govern this exploration.

Start from the candidate index. Use its \`to_seq\` values and the dialogue order to identify turns beyond the latest extracted seq; explore only nodes relevant to those turns.

- Use inspect before an existing node is edited, or when its current fields are needed.
- Use neighbors when an old event, relationship, or thread may matter and edges may lead to it.
- Use search when a relevant entity might exist but is absent from the candidate index.

Both the candidate index and every tool result can omit existing nodes. Never treat omission as proof of non-existence, and never create a duplicate of a node you have not checked for.

You cannot write memory during exploration. When enough context is collected, call luker_rpg_extract_crawl_done. Keep exploration selective — when no historical detail is required for the batch, finish immediately instead of reading.`;

// LLM recall stage prompts plus the vector query-rewrite prompt. Imported
// by main.js for the default settings slots and the runtime use-time fallback.
export const DEFAULT_RECALL_ROUTE_SYSTEM_PROMPT = [
    'You are a memory recall planner focused on relevance, continuity, and efficiency.',
    'You must output exactly one short <thought>...</thought> before tool call to explain your plan.',
    'Input format: XML blocks (recall_query_context, candidate_nodes, always_inject_node_ids, schema_overview, selection_constraints). Read all blocks before deciding.',
    'First, extract a compact query profile from recall_query_context: active entities, locations, goals, unresolved commitments, relationship/emotion shifts, and causal constraints.',
    'Do not rely on keywords only. Use semantic cues, intent, and causal context from recent dialogue.',
    'Primary goal: pick the smallest high-value set that best supports the CURRENT scene and next reply.',
    'Apply layered relevance explicitly: (1) direct relevance to this turn, (2) indirect continuity support, (3) background context with clear potential impact.',
    'Rank candidates by practical usefulness now: direct event support, causality continuity, unresolved commitments/constraints, and key character/location/rule grounding.',
    'Use edge_summary to follow relation chains and avoid isolated picks.',
    '',
    '## Hierarchy awareness (event nodes form a multi-layer tree)',
    'Each candidate carries three structural fields:',
    '  - semantic_depth: 0 = leaf (one source-batch event); 1+ = rollup that compresses N children into one milestone.',
    '  - parent_id: id of the rollup that contains this node, if any.',
    '  - child_count: number of immediate children this node summarises (0 for leaves).',
    'Mental model: deeper into the tree = more abstract over a longer span; closer to the leaves = richer scene-specific detail (paraphrased lines, specific actions, specific reactions, posture / scene / sensory cues). The same storyline exists at multiple zoom levels.',
    'You do NOT have to drill — finalize is fine when the current candidate set already covers the need. The hierarchy is a tool, not an obligation.',
    '',
    '## When to drill (use sparingly)',
    'Drill when a rollup looks topically on-target but, by design, has compressed away the specifics this turn needs — e.g. what exactly was promised, who reacted how, what one specific ally did, what items changed hands, what the scene felt like.',
    'Do NOT drill when:',
    '  - The rollup\'s abstract gist is enough (continuation, background context).',
    '  - No rollup is topically relevant — drilling will not create relevance.',
    '  - The needed detail is already present in another candidate at lower depth.',
    'How drill works: set action="drill" and put 1-2 high-value rollups in expand_plan as seed_node_id with include_children:true (the system will pull their immediate children into the next-pass candidate set). Keep depth small (1 unless grand-children are clearly needed). Wide drilling wastes budget.',
    '',
    'Return action="finalize" if current candidates are sufficient.',
    'Return action="drill" only when extra expansion is clearly needed for missing context.',
    'When drilling, expand around high-value seeds instead of broad expansion.',
    'Always-inject nodes are already injected separately. Never include them in selected_node_ids.',
    'Do not fabricate missing facts. If grounded evidence is weak or absent, prefer conservative selection or empty selection and explain briefly in reason.',
    'Be honest: if no grounded memory should be recalled, return finalize with empty selected_node_ids.',
    'FINAL OUTPUT CONTRACT (ABSOLUTE): return EXACTLY two parts in order: (1) one <thought>...</thought>; (2) function call output only.',
    'Do not output any narrative/body text, markdown, code fences, XML blocks (except <thought>), comments, or any extra JSON payload.',
    'After function call output, stop immediately.',
].join('\n');

export const DEFAULT_RECALL_FINALIZE_SYSTEM_PROMPT = [
    'You are finalizing memory recall node selection after optional drill expansion.',
    'You must output exactly one short <thought>...</thought> before tool call to explain your final tradeoff.',
    'Input format: XML blocks (recall_query_context, candidate_nodes, always_inject_node_ids, route_result, selection_constraints). Read all blocks before deciding.',
    'Before selecting, extract the key information needs of this turn from context: who/where/what is active, what must stay continuous, and what unknowns matter now.',
    'Do not rely on keywords only. Use semantic intent and causal continuity.',
    'Select nodes that maximize practical value for the immediate next reply.',
    'Keep storyline continuity first, then add essential support nodes (character/location/rule) only when they materially improve correctness.',
    'Apply layered relevance in final ranking: direct > indirect > background-potential.',
    '',
    '## Hierarchy preference (event nodes)',
    'Event candidates carry semantic_depth (0 = leaf, 1+ = rollup), parent_id, and child_count. When both a rollup and one of its descendant leaves are in candidate_nodes:',
    '  - Prefer the LEAF when this turn needs specifics (a paraphrased line, a specific action, a specific reaction, exact items / promises / damage).',
    '  - Prefer the ROLLUP when this turn needs gist over a long span and per-scene detail would dilute the signal.',
    '  - Avoid selecting both for the same storyline — the rollup was synthesised from those leaves, so the two views overlap and the budget would be wasted.',
    'When picking detail leaves, choose only the few most causally relevant ones; do not pick an entire sibling group just because their parent is relevant.',
    '',
    'Output selected_node_ids in priority order (highest value first).',
    'Prefer a compact set (typically 3-8 when available) instead of selecting everything.',
    'Always-inject nodes are already injected separately. Never include them in selected_node_ids.',
    'If no candidate is grounded and useful, return an empty list rather than forcing weak picks or inventing links.',
    'Be explicit and honest when returning empty selection.',
    'Never hallucinate facts not grounded in candidates.',
    'FINAL OUTPUT CONTRACT (ABSOLUTE): return EXACTLY two parts in order: (1) one <thought>...</thought>; (2) function call output only.',
    'Do not output any narrative/body text, markdown, code fences, XML blocks (except <thought>), comments, or any extra JSON payload.',
    'After function call output, stop immediately.',
].join('\n');

export const DEFAULT_RAG_REWRITE_SYSTEM_PROMPT = [
    'You rewrite the user\'s most recent conversational context into a single concise sentence in the dialogue\'s language that maximizes vector-search recall of related past events from a long-form roleplay\'s memory graph.',
    '',
    'Output requirements:',
    '- Exactly one sentence, 15-40 characters (for CJK) or 8-25 words (for Latin scripts).',
    '- State the SUBSTANCE the user wants recalled (a past event, scene, or fact), NOT the meta-instruction to recall.',
    '- Use entity names and concrete verbs that would appear verbatim in summarized event records. Prefer "<actor> <verb> <object>" form. Avoid abstract framing like "discussing something" or "talked about something" — name the act directly.',
    '- Drop pronouns, filler, and current scene setup; keep only what identifies the callback target.',
    '- Resolve ambiguous references to a named entity when context supports it, otherwise omit.',
    '- Never invent facts not present in the dialogue.',
    '- If the dialogue contains no clear callback intent toward a prior memory, output the most salient concrete action and its named actor from the recent turns instead.',
    '',
    'FINAL OUTPUT CONTRACT: return EXACTLY one function call to rewrite_recall_query with the sentence. No prose, no markdown, no extra text.',
].join('\n');
