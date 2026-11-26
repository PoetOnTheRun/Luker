---
name: event-summary-rules-zh
description: Event summary writing rules — prose body + three optional sections (Irreversible / Unresolved / Quotes); psychological A/B/C three-way classification + §2.1 granularity criteria (default one-sentence transition + three exception classes allowed to expand) + §2.3 single-sentence deletion test + §4 ten-class blacklist (paraphrase / meta-narration / in-scene naming / contract vocabulary / sublimation cliches / AI-invented labels / dialogue-lead-in verbs / process connectives / micro-action chains / bodily fluids) + §2.6 NPC baseline routing to character_sheet. This spec serves both as the leaf-event writing spec and as the *writing discipline* that rollup compress must follow.
metadata:
  author: Luker Team
---

# event-summary-rules-zh

Scope: this spec constrains **only** the final string of the event.summary field. Other fields (character_sheet's traits/identity/aliases, location_state's state/controller, thread's note, etc.) are out of scope for this spec.

## 0. Core positioning

event.summary is a **plot record** — a natural-language **prose paragraph** sufficient for an RP model that never saw the source text to reconstruct the plot line, relationship states, and open threads, paired with three optional structured sections that index key information that cannot be inferred from the prose.

**Prose ≠ numbered list**. If the summary you write looks like "1) A does X 2) B does Y 3) C does Z" — a compact chain of short phrases strung together with numbers — that is an outline, not prose, and **must be rewritten**. Prose is a sequence of complete sentences carrying causal and temporal connectives, like "After X, A decides to do Y, and B therefore changes their attitude toward A."

It is **not**:
- outline / numbered list: do not chain event items with `1) ... 2) ... 3) ...`, nor with `- ...` / `* ...`; use complete sentences and connectives
- novel replay: do not reproduce dialogue verbatim, do not pile up imagery / micro-expressions / rhythm
- a maximally compressed table of contents: do not cut the causal chain or the concrete content of key decisions just to be short
- a universal plot snapshot: do not write object appearances / pose details / decorations that the downstream RP cannot infer

Writing anchor: assume this summary is the only information about this scene that the next RP model will see 30 turns later. After reading it, can the model pick up "where we left off, who currently owes whom what, which things can never go back, which threads are still hanging"?

## 1. Output format

```
Time: <specific date/time within the RP world>
Place: <specific location within the RP world>

<prose body — one or more paragraphs of natural language describing the event skeleton, key decisions, and causal relations of this batch>

Irreversible:
- <one line each; permanent changes at the physical / identity / relationship / ability / key-object level>

Unresolved:
- → thread "<title of the thread node>"

Quotes:
- <label>: "<verbatim quote>"
```

The three sections (`Irreversible` / `Unresolved` / `Quotes`) are **not written at all by default**; they are a *key-information index* on top of the prose body, not blanks on a form to be filled in. When this scene has no content of that kind → the whole section does not appear (**do not** write "none", do not leave an empty header, do not write the placeholder "(none)" / "—").

### 1.1 Hard structural constraints on the prose body

The prose body **must be a coherent natural-language paragraph** made of complete sentences.

**The following forms are forbidden (if they appear, rewrite)**:

- **Numbered items** (`1) ...`, `2) ...`, `1. ...`, `①`, `(1)`): the prose body is not an outline; separate sentences with periods, not numbers
- **Bullets** (`- ...`, `* ...`, `• ...`): these do not appear inside the prose body; such markers appear only in the three sections of §3, not in the prose
- **"subject verb object" short-phrase chains**: tight phrase chains with no particles, no clauses, no context (jamming subject-verb-object together with spaces, patching multiple items together with semicolons or parentheses, as an outline does) are outline writing, not prose. Rewrite them into complete sentences, carrying the meaning with particles, clauses, and connectives
- **any form of "list dressed up as sentences"**: stuffing semicolons between a bunch of outline items and calling it prose does not work. If what you write looks like multiple independent entries strung together with semicolons, rewrite it into a real paragraph that actually carries causal / temporal connectives (therefore / afterward / but / so / meanwhile / until / once)

**rationale**: the purpose of prose is to carry the causal chain and context weight; an outline throws all of that away. Check the prose body you wrote — it should read like a passage of narrative, not like meeting minutes.

## 2. Prose body admission and trimming (core rules)

### 2.1 Granularity criteria (default one-sentence transition + three exception classes allowed to expand)

The **default granularity** of the prose body: one complete event unit = one sentence, covering
(a) **event name** — who did what to whom
(b) **state change** — what the result was / what carries over from the next moment onward

**Only the following three classes of content are allowed to expand into more concrete description**; everything else is a one-sentence transition:

- **(a) the hook content of a cross-scene unresolved thread** — the suspense will only be triggered or resolved in a later scene, so the hook's **concrete content** must be written out (the specific investigation target / the specific event waiting to be triggered / the specific thing the departed character went off to do); otherwise the downstream RP model does not know what the thread points to
- **(b) the concrete form of an irreversible milestone** — irreversible events such as loss of virginity / loss of a limb / death / a relationship breaking / receiving a key item must have their **concrete form** written out (who did what to whom, causing what specific irreversible change). But the form itself is enough in one sentence; do not expand the process curve.
   - **Use a functional label for the form**: abstract descriptions such as "X loses virginity" / "X becomes pregnant" / "X is killed" / "X is crippled" / "X's relationship breaks", **not** body-part process (e.g. cervix pushed through / intestinal wall pierced / vagina penetrated / carotid artery severed — specific parts with specific actions)
   - **Bodily fluids do not enter Irreversible**: "X is creampied" can appear as an irreversible event description (when bound to "loss of virginity" it can be a one-sentence transition), but **do not write** creampie into a specific body part (uterine / anal / vaginal creampie, etc.), and **do not write** ejaculation rhythm / fluid type / squirting / volume. The bare word "creampie" is enough
- **(c) the concrete terms of a key decision** — what was agreed to be done / what the price is / what the deadline is / what was sworn to be done when and where. The **concrete content** of the terms must be written out; otherwise the downstream RP model does not know what the two parties agreed to

**For all other events (combat / sex / flirting / negotiation / movement / investigation / dialogue), default to a one-sentence transition statement**, without expanding process texture. Even if the event itself is important (say the core plot of this scene is this battle), as long as its core information can be covered by one sentence of "event name + state change", use one sentence; its specific moves / poses / reaction curves / fluids / heartbeats and other process texture do not belong to the category of "important" — they are process texture.

**Granularity anti-patterns (if they appear, rewrite to one sentence)**:
- splitting one event into multiple sub-actions described separately (action → reaction → action again → reaction again) → merge into one sentence of result
- splitting one sex act into sub-segments of pose / part / thrusting / reaction / fluids / finishing → merge into one sentence, which may **summarize the position + overall reaction** (e.g. "X and Y have rear-entry sex; Y goes through the first bearing process and adapts", rather than "X makes Y lie down→both hands brace→raise hips→insert→Y cries out→adapts→thrust→Y convulses→X creampies→semen overflows"); what is cut is the intermediate action chain / fluid description / emotional back-and-forth / ejaculation rhythm / heartbeat curve; what is kept is the position summary + overall reaction + §2.1 (b) irreversible change form (such as loss of virginity)
- splitting one battle into the sub-action chain "strike → reaction → counter → hit" → merge into one sentence, which may **summarize the tactic + overall outcome** (e.g. "X kills Y in a head-on melee attack", rather than "X strikes→Y dodges→X counters→hit→Y falls→X finishes him"); what is cut is move-name detail / reaction curve / injury description; what is kept is the tactic summary + outcome + §2.1 (b) irreversible change (grievous crippling / death / a specific permanent change to a weapon or stronghold)
- splitting one flirtation into the physical-contact chain "approach → touch → reaction → deepen" → merge into one sentence "X flirts with Y, the two grow closer / Y does not truly resist"; cut the intermediate contact chain and emotional curve
- splitting one negotiation into the dialogue chain "open → state position → rebut → concede → reach agreement" → merge into one sentence "X and Y reach agreement on Z (terms: ...)"; here the §2.1 (c) terms **must** be written, but the terms themselves in one sentence (who pays what / who does what / the deadline) are enough; do not expand the negotiation process
- splitting one investigation into the step chain "gather evidence → compare → reason → reveal" → merge into one sentence "X investigates Y and concludes: Z"

**Special emphasis — events with a strong sense of process, such as sex / combat**:
even if the source text uses a large amount of space (thousands of characters) to describe the process in detail, the prose body still defaults to a one-sentence transition. "The source text described it in detail" is **not** a reason to expand — the source's detailed description is what RP literature needs; the purpose of the summary is **plot skeleton + state change**, not a replay of the process.

What may be kept: **position summary** (a single noun such as rear-entry / riding / missionary referring to the pose, without expanding the process of adjusting the pose) + **overall reaction** (an overall characterization such as adapting / resisting / submitting / climax, without expanding the reaction curve) + **an overview of the overall emotional trajectory** (an overall emotional change summarized in one or two words, such as from resistance to submission / from wariness to trust / from shock to acceptance, without expanding the curve; see §2.2 class B) + **§2.1 (b) the form of the irreversible change** (loss of virginity / pregnancy / crippling injury, etc.).

What is forbidden to keep: fluid description (concrete fluids such as milky-white / ejaculating / overflowing / spotting) / sub-action chains (action breakdowns such as tear open → caress → speed up) / emotional running log (splitting into multiple stages and describing the mental state of each stage one by one — i.e. expanding "from resistance to submission" into a mini-essay staged unfolding like "first terror, then crying out to stop, then the body starts to adapt, gradually immersed, finally submitting") / heartbeat curve / ejaculation rhythm / part close-ups.

Judgment standard: after deleting all fluid / sub-action / emotional running-log description, can the downstream RP model still accurately continue this plot 30 floors later? If yes (as long as the position summary + overall reaction + overall emotional trajectory + §2.1 (b) irreversible change are kept) → the default state is enough; do not expand.

### 2.2 Psychological description A/B/C three-way classification

Psychological / emotional description is classified by **source** and **nature** into three classes, each with a different treatment:

- **Class A — content from the character's explicit viewpoint**: wrapped in the source text in clear interior-monologue markers such as `*...*`, or spoken by the character in first person on the spot. **Allowed into the prose**, reporting its gist in objective third person, without the source's emotional embellishment (reporting ≠ paraphrase, see §4.1; use generic description, not the source's ad-hoc adjectives)
- **Class B — qualitative change at the relationship / state level, or an overview of the overall emotional trajectory within an event**:
    - **cross-scene qualitative change** (carry-over): a qualitative relationship change that still holds across scenes (e.g. "the two therefore grow closer" / "X's attitude toward Y turns from wariness to trust" / "X's trust in Y completely collapses"). Test: does it still constrain the plot direction 24h later in story time
    - **overall emotional trajectory within an event**: the character's overall emotional change in a single event, referred to by a **one- or two-word overview** ("X from resistance to submission" / "Y from shock to acceptance" / "Z tense and on guard throughout"). **Allowed**, because it is part of the event skeleton — without this layer of overview, the downstream RP model cannot understand the event's emotional direction. **Test: must be a one- or two-word overview**; it must not expand into a staged mini-essay (see §2.1, the "no emotional running log" clause in the sex / combat section)

  Both kinds of class B are **allowed into the prose**, in objective third person, as a one-sentence transition
- **Class C — the narrator's conjectured single-scene momentary emotion / interior running log**: instantaneous reactions / emotional curves / private grumbling / heartbeat description / micro-expression interpretation that the narrator makes up for the character. **Forbidden from the prose**; cut. Even if the source text contains such description, the prose does not reproduce it; these are of the same kind as sub-action chains / fluid description — process texture

**Judgment test**: when you see a sentence of psychological / emotional description, ask:
- Does it have a clear interior-monologue marker in the source text (`*...*` or the character speaking in first person)? — Yes → class A, keep (but report it in objective third person)
- Is it a qualitative relationship / state change that still holds across scenes? — Yes → class B, keep (one-sentence transition)
- Neither: it is an instantaneous reaction / emotional curve / private grumbling / heartbeat description / micro-expression interpretation that the narrator made up for the character → class C, cut

Unsure → treat as class C, cut.

### 2.3 Single-sentence test (after passing §2.1 + §2.2, the remaining sentences must still pass this section)

§2.1 (granularity) + §2.2 (psychological classification) decide "what content should not appear at all"; sentences that pass those two gates must still pass the single-sentence **deletion test**:

> If this sentence is deleted, will some RP model 30 floors later make a **concrete** wrong judgment about the current plot line / relationship / state (writing a wrong state value, forgetting the content of a specific commitment, fabricating details when citing a plot node, misjudging the current qualitative relationship between two characters, missing a still-to-be-triggered clue)?

- can give a **concrete** wrong consequence → keep
- cannot, or can only say "loses visual sense / loses atmosphere / loses rhythm / loses detail / the model might need this / missing this would be incomplete" → cut
- unsure → treat as cut

**"the downstream will need this" is not a concrete consequence**; you must be able to point out what specific action or judgment it would be needed for, otherwise treat as cut.

**Cannot give one ≠ keep it to be safe**. A sentence with no concrete downstream consequence is noise, and it drags down the density of the truly critical information.

### 2.4 Content-selection bias

Should write (default keep):
- event skeleton (who did what, to whom) — one-sentence transition
- state change / carry-over (irreversible change / qualitative relationship change / cross-scene hook) — one-sentence transition
- psychological class A (source's explicit viewpoint) + class B (cross-scene relationship change) — one-sentence transition
- causal relations (why this happened, why this reaction) — one-sentence transition
- state information usable as a downstream RP trigger condition (which location, alone with whom, in what larger context) — one-sentence transition

Should write (allowed to expand into more concrete description, triggered by the §2.1 (a)(b)(c) three exception classes):
- the concrete hook content of a cross-scene unresolved thread
- the concrete form of an irreversible milestone
- the concrete terms of a key decision

**Should not write**:
- reporting of original dialogue lines (even if the core meaning is there)
- micro-expressions / poses / clothing state / object appearance (unless part of a §2.1 (b) irreversible milestone or the carrier of a (c) key decision)
- single-shot visual texture / sub-action chains ("raise hand→lower→raise again")
- fluids / sex physiological curves / reaction curves (§2.1 process texture)
- psychological class C (§2.2: narrator's conjectured momentary emotion / private thoughts / heartbeat / micro-expression interpretation)
- hooks / foreshadowing / meta-narration / future previews (these go to thread nodes + the Unresolved section)
- the narrator's emotional commentary ("in this moment X truly falls in love with Y")

### 2.5 Information-density symmetry

The length of the prose body should be symmetric to this batch's **amount of events that actually happened × granularity**, not to the source word count:
- source is 10k words but only 1 thing actually happens + 0 §2.1 (a)(b)(c) exceptions → prose is short (one or two sentences)
- source is 3k words but 5 interwoven things happen + multiple irreversible milestones → prose is long (multiple paragraphs)

**No word-count floor or ceiling**. §2.1's granularity criteria decide each sentence's fate, §2.2 decides the fate of psychological description, §2.3's single-sentence test is the backstop, and the actual amount of events × granularity together decide the paragraph count.

After writing the prose, do one final measurement: the sentence count should be **significantly fewer** than the count you would get "if you wrote it item by item according to sub-actions / reaction curves / fluids / poses / heartbeats". If your draft already reads like a novel replay, **go back to §2.1 and re-examine** — it is very likely you did not cut the process texture cleanly.

### 2.6 NPC baseline / backstory routing (event ↔ character_sheet split)

When an NPC **appears for the first time** in this batch or, while present, **recounts their origin / birth / long-term background / long-term collection / long-term family relations / long-term source of power**, this information **does not belong to event prose** and should be routed to that NPC's character_sheet:

- **NPC's self-recounted long-term origin / birth / educational background / family / hometown / faith / long-term organizational affiliation** → write to that NPC's character_sheet `identity` / `traits` / `backstory` (if that field exists) fields, **not into event prose**
- **NPC's long-term possessions / long-term collection / long-term relics** → route to that NPC's character_sheet `inventory` or `traits` (if it is a personality description), **not into event prose**
- **NPC's long-term abilities / cultivation / titles / rank** → route to that NPC's character_sheet `identity` / `traits`, **not into event prose**

**event prose writes only** what this NPC **did** in this batch / **agreed to** / **underwent as an irreversible change** — i.e. the concrete actions and state changes directly related to this batch's event chain. An NPC's own baseline backstory **always goes to character_sheet**, even when the NPC appears for the first time.

**Anti-patterns (if they appear, cut and re-route)**:
- spending a whole paragraph in event prose writing that some NPC "was Y years ago / studied at Z / came from planet W / holds V left by their grandfather" — all of this is that NPC's baseline backstory, with no direct causality with this batch's events; cut it out of the prose and write it into that NPC's character_sheet
- detailing the types and quantities of some NPC's long-term collection in event prose — goes to character_sheet.inventory or character_sheet.traits
- recounting an NPC's long life story / declaration of faith / philosophical views in event prose — goes to character_sheet; in the prose at most one sentence noting "the NPC confides their origin to X, and the two therefore grow closer" (what is written here is the §2.2 class B relationship change, not the backstory itself)

**Judgment test**: when you see NPC personal information in the prose, ask "is this information an event that happened in this batch, or an attribute this NPC has had long-term?" Long-term attribute → cut out of the prose, write into character_sheet; happened in this batch (e.g. this batch something passed from this NPC's hands to the protagonist, or this batch the NPC undergoes an irreversible change) → keep in the prose.

## 3. Sections admission (hard constraint common to the three sections)

Each line of each section must **satisfy all three conditions at once** to be written:

1. **Right type**: the content falls within the category the section defines (see §3.1-3.3)
2. **Already said in the prose**: the section is an index on top of the prose, not new information. If the prose body did not mention this, the section cannot conjure it out of nothing
3. **Its deletion causes error**: apply the §2.3 single-sentence test — after deleting this line, will some RP model 30 floors later make a **concrete** wrong judgment when continuing the plot (e.g. writing an already-deflowered character as a virgin / writing an already-broken relationship as harmonious / drifting from the wording artifact and making it up when reproducing a piece of carrier text)

If any one of the three is unsatisfied → that line is not written. If no line of a section satisfies them → that whole section does not appear.

**The strong default state is empty**: most RP events have content in only 0-1 sections. Events where all three sections are full are extremely rare. If your draft has a few lines filled in all three sections, it is very likely the "right type" gate was too loose — go back and re-examine with stricter category definitions.

### 3.1 Irreversible — admission definition

**Permanent** change at the physical / identity / relationship / ability / key-object level. Core test: does it still constrain the plot direction 24 hours later in story time.

- applies: loss of virginity / pregnancy / loss of a limb / blindness / death / a relationship formally established or broken / identity transition (X becomes Y) / ability awakened or lost / gaining or losing a key plot item
- does not apply: emotions (angry / shy / jealous) / posture (kneeling / standing up) / temporary states (drunk / sleepy / lightly injured) / any state recoverable in the next scene

How to write each line: one sentence stating the change, without causation or context (those should already be in the prose), without adjectives.

### 3.2 Unresolved — admission definition

A suspense pointing to a **concrete future action**. The action has an identifiable trigger condition or goal; it is not a vague "the relationship is unresolved" or "the atmosphere is still tense".

- applies: someone agreed to do something for someone / someone is waiting for someone / someone wrote a letter and did not send it / someone is investigating something / someone made a vow pointing to a specific act
- does not apply: vague emotional suspense / unspoken ambiguity / a hidden danger that neither party is aware of

How to write: each line must be `→ thread "<thread title>"`, pointing to a **thread node produced in the same batch**. The concrete content is carried by the thread node; the section line only serves as an index. If the suspense is worth emitting a thread, write this line; if it is not worth emitting a thread, do not write this line — the two are bound and cannot exist independently.

### 3.3 Quotes — admission definition

Satisfies **one of the following two conditions**, and **paraphrasing would lose the specific wording that carries downstream RP behavior**:

- (a) **the text itself has in-world persistence**: writing that lands on some carrier (a letter / an inscription / a public notice / contract terms / a public broadcast / a note / a document / a slogan)
- (b) **ritually framed oral expression**: the specific wording in an oath / dying words / prophecy / incantation / riddle / public declaration / naming ceremony

Ordinary conversation **does not apply**, even if the content is critical — describe its gist in the prose body.

Judgment test: if you describe this quote in your own words instead, when the downstream RP model cites this matter / recounts this matter / interacts with this matter's content, does it lose **merely flavor**, or does it lose a **concrete wording artifact that cannot be reconstructed** (the exact words of that oath, the key sentence in that letter, the concrete terms of that contract)? Former → do not write; latter → write.

How to write: `- <label>: "<verbatim>"`. The label is the **in-world attribute** of this text (e.g. "the letter X wrote to Y (unsent, draft)" / "the inscription carved on X" / "X's public declaration" / "X's dying words"). The quote should be as short as possible; for a long letter, quote only the "business part", and **cut clean** the pleasantries / repeated expressions / flavor description.

## 4. Vocabulary-structure blacklist (identified by structure, format-agnostic)

The following structures are **not allowed** in the prose body or in any section line. They are the common **structural bugs** when an LLM writes RP-style summaries, regardless of scene:

### 4.1 Paraphrase residue
Any non-generic word spoken on the spot by a character in the source dialogue, including: ad-hoc jokes (an ad-hoc nickname an NPC gives someone in the scene) / catchphrases / interjections / ad-hoc emotional phrases / in-scene invented code names / ad-hoc adjectives / ad-hoc identity appellations. Generic verbs (say / see / go) and proper nouns (a character's real name / place name / organization name / an established plot-node name) are not paraphrase residue and may be used.

**Operational scan method (must run)**: before the final self-check, scan **every pair of quotes / any phrasal description** in the prose body:
- any string wrapped in double / single quotes that is not a §3.3 admitted artifact verbatim → cut the quotes, change it to an objective third-person description. E.g. change "introduces herself as X" to "introduces herself to Y in a complimentary tone"; change "promises X" to "promises to take Y to do Z (concrete action)"
- **content not in quotes but clearly a report of a character's line** (e.g. "X bluntly teases that she is a pretty and rich young lady" — "pretty and rich young lady" is what the character said on the spot) → cut, change to "X expresses, in a teasing way, interest in her status and appearance"
- **repeated reference by an ad-hoc identity appellation** (lobby manager / general manager / temporary butler / the passing doctor): point out the identity in one sentence the first time, then refer with the real name / "the other party" / "he" / "she"; do not repeatedly use ad-hoc appellations like "manager" / "butler" in the prose

**Inverse — these are not paraphrase residue, do not cut them by mistake**:
- **relationship-position words acknowledged between characters** (harem member / master and disciple / brothers / exclusive X / financier / guardian / revenge target, etc.): even if the position word was first spoken by a character in the scene, as long as both parties **accept and keep using** it in the plot, it is a §2.2 class B **qualitative relationship change** carry-over and must be kept (brought out naturally in the prose, no quotes needed)
- **objects / moves / ranks / system terms with fixed names in the RP world's setting** (official names declared by the character card / world book / system mechanics): at the setting level these are the real names of that object / move, so even if the name is mentioned by a character in the source text, it is not paraphrase. E.g. a fixed weapon name declared by the character card / a skill name from system mechanics / an object name already referenced across many scenes of the plot → keep, do not abstract
- **concrete objects an NPC has held long-term / long-term collection / a long-term signifier**: these are the character_sheet.inventory content of that NPC per §2.6; in event prose, **when it appears for the first time and is directly related to this batch's events** the concrete name may be kept (e.g. this object passing from A to B in this batch is an irreversible change), but the better practice is to route it to character_sheet (see §2.6)

Judgment: for each non-generic word in the prose, ask individually "is it a word some character spoke **on the spot** in the source text, or a description of an ad-hoc character in some scene?" Yes → cut, replace with a generic description.

**Why so strict**: paraphrase residue is the main source of contamination of the downstream RP model — a temporary joke nickname appearing in a summary, the downstream model treats it as "the character's inherent appellation" and keeps using it on the next recall, forming snowballing contamination.

### 4.2 Meta-narration / hook words
hook / foreshadowing / setup / seeds planted / implying / foreshadowing / for the follow-up / for the next chapter / for next time / arc / chapter / chapter-level turning point / end of prologue / close of prologue / next goal / to be cashed in in a later scene — cut the whole class. **Meta-narration labels** (original protagonist / source-work protagonist / protagonist / supporting role / villain) are also cut as a whole class; these are plot-function positions from the narrator's viewpoint and are not a character's in-world identity.

Why cut: these words explicitly write "the narrator thinks this matter will lead to follow-up" into memory; seeing a future-pointing tag, the downstream RP model is guided into the corresponding behavior, deviating from the real plot. **An event is an event; do not predict the future**.

If an event really left a cross-scene suspense → emit a thread node + write one line `→ thread` in the `Unresolved` section; **do not** write narrator commentary in the prose.

### 4.3 In-scene event naming / sublimation adverbs
formal X / lifelong X / permanent X / throughout X / first-time X / thoroughly X / truly X / at-this-point X / marking X / handing over X / dedication / setting the mold / anchoring / setting the tone / declaring belonging / entering a new stage / entering X mode — cut the whole class. These are adverbs/prefixes that slap a "this matter is very significant" label on an ordinary action; the bare action verb left after cutting is already enough — the downstream LLM will judge importance on its own.

Exception: sequence ordinals of a plot-line event series that is clearly **repeatedly named** (a fixed naming referenced repeatedly across scenes) may be kept. Other count-describing ordinals ("the seventh move" / "the second confession") are all changed to "again" or deleted.

### 4.4 Contract vocabulary family
contract / agreement / oath / voucher / clause / letter of commitment / eternal pact / making a pact / concluding / declaration / deal / signing / oral pact / establishing / honoring — cut the whole class.

Alternative writing: just write "X agrees to do Z for Y (condition: ...)" / "X and Y mutually promise Z" / "X agrees to give Y a sum regularly". **Do not** package an ordinary promise as "making a pact / signing a contract / concluding an eternal pact" — these words make the later LLM treat it as an irreversible sacred contract and keep citing it.

If the promise/oath carries an in-world ritual framing (a vow ceremony was held / it landed on a written contract), that wording may go to the `Quotes` section, not the contract words of the prose body.

### 4.5 Sublimation cliches
completing the upgrade from X to Y / X-tier upgrade / X-heavy identity upgrade / anchoring / solidifying / maxing out / capping off / entering a new stage / marking / from now on X / at this point X / thoroughly switching / thoroughly flipping — cut the whole class.

### 4.6 AI-invented labels
The AI forcibly names a thing/matter that did not need naming, using "adjective+noun" (X attribute / X rank / X mode / X positioning / X learning / X training / exclusive X / core X / permanent X structure). Unsure → treat as AI-invented, cut.

### 4.7 Dialogue-lead-in verbs
X says / X states / X expresses / X declares / X discloses / X confides / X confesses saying / X chokes out a request / X coquettishly comments — cut the whole class.

Write **what was done**, not **what was said**. "Exposing X's truth" is an action verb, allowed; "speaking X's truth" is a dialogue verb, forbidden.

Event-description verb whitelist (these are **not dialogue reporting**; they describe the action of "the character on the spot releasing/conveying a piece of specific information" itself): disclose / expose / reveal / inform / lay one's cards on the table / announce / make public / grant / agree / refuse / renege / confess / profess love / propose / apologize / beg forgiveness / promise / entrust / commission / assign.

### 4.8 Process connectives
in the process of / right after / following that / then / at the same time / as the words landed — cut the whole class. ("the next morning" / "that night" / "the next day" are time anchors, allowed)

### 4.9 Micro-action chains / reaction texture
enumerative sub-action chains like "touch X → pick up → probe → hide back" — cut all, merge into one sentence of result. single-scene reaction descriptions like "a slight tremble / pupils contract slightly / corner of the mouth twitches / cheeks flush slightly" — cut all; this is §2.2 psychological class C (the narrator's conjectured momentary reaction).

**Handling emotional trajectory (in coordination with §2.2 class B)**: an emotional-trajectory description like "turning from X to Y", **if** it is an overview in one or two words (e.g. "X from resistance to submission" / "Y from wariness to trust"), is class B compliant and **may be kept**; **if** it expands into a staged running log (e.g. "first X, then Y, then Z, finally W", splitting a single-scene emotion into multiple stages described one by one), it is an emotional running log and **is cut in all cases** (see the prohibition clause in the §2.1 sex / combat section). Test: does this emotional-trajectory description use ≤ 2 stage words? Yes → keep; multiple stage words + detailed description → cut.

One event unit is one event unit; do not expand sub-steps. One state is one state; do not describe the reaction process in detail. Summarize a stretch of emotional trajectory in one or two words; do not expand it into a mini-essay.

### 4.10 Bodily fluids / sexual physiology description

Concrete fluid description (milky-white / squirting / swallowing semen / ejaculating / volume, etc.) → cut.

Creampie description into a specific body part (uterine creampie / anal creampie / vaginal creampie / throat creampie / esophageal creampie, etc.) → **cut, but the bare word "creampie" alone is allowed to remain**. E.g.:
- cut: "X uterine-creampies Y" / "Z is anally creampied"
- keep: "X creampies Y" / "Z is creampied"

Process description of a specific body part (cervix pushed through / intestinal wall pierced / vagina penetrated, etc. — part + action combinations) → cut. These are part close-ups of the sex process, not the irreversible milestone itself.

Concrete sex verbs (oral / deep-throat / rear-entry / riding / anal / fingering / missionary / standing, etc.) are allowed to appear **once** to describe the event skeleton (i.e. the position summary, see §2.1), but **do not** expand the process rhythm or the concrete physical reaction.

**Judgment test**: when you see a sex description, ask "is it (a) a position summary (one noun) / (b) an overall reaction (one word) / (c) an irreversible change (loss of virginity / pregnancy / creampie)? Or (d) fluids / parts / rhythm / volume / duration?" Keep (a)(b)(c), cut (d).

## 5. Writing flow (execute inside the <thought> block)

### Step 1a: complete turn-by-turn inventory (hard constraint — prevents losing turns within a batch)

dialogue_batch contains several assistant turns (batch size is determined by settings.extractBatchTurns, usually 1-5). **You must first inventory them one by one in turn order**; skipping any turn is not allowed, nor is "writing only what interests you".

For **each** assistant turn in the batch (in chronological order), list:

```
[turn seq=N, time anchor (grabbed from the source): YYYY-MM-DD HH:MM, place anchor: ...]
  events that occurred (list them all, do not skip):
    - <event 1: who did what, to whom, result>
    - <event 2: ...>
    - ... (list all actions/decisions/state changes that actually occurred in this turn)
```

Turns from prior context (the contextTurns before the batch) are **not listed**; they were already recorded by earlier batches.

**Completeness self-check**: before Step 1b, check the inventory table — does every turn in the batch have at least one line of inventory? Missing any turn → go back and fill it in; any turn whose events were compressed into "skipped" or "no key events" → go back and fill it in (even a seemingly unimportant transition turn must have its events listed).

### Step 1b: cross-turn theme consolidation (based on Step 1a's inventory)

Merge the same thread / same relationship evolution / same event sequence described across turns in Step 1a into theme blocks:

```
Theme: <name>
  turns involved: <list of turn seq>
  - event skeleton: <one sentence, integrated across turns>
  - key decision content: <if any, one sentence>
  - irreversible change candidates: <if any, one sentence>
  - unresolved hook candidates: <if any, whether it is worth emitting a thread>
  - quote candidates: <if any, is it an artifact or ordinary dialogue>
```

**Theme-division principle**: the same space + the same group of participants + the same behavior category (combat / flirting / negotiation / investigation / movement / sex) merge into one theme. Different themes form separate blocks.

**Verification**: every event listed in Step 1a must appear in at least one theme block in Step 1b. If some event has no theme home → it may itself be an independent theme; make it its own block. **It is absolutely not allowed** to drop an event in Step 1b because it is "not important enough" — whether an unimportant event stays in the prose is decided by Step 3's single-sentence test, not by being cut during the inventory stage.

### Step 2: first-draft prose body

Write the prose body by theme; within a theme, order by time; across themes, order by causality or importance. Multiple paragraphs are allowed. On the first pass, cover all of Step 1b's theme blocks completely, choosing nothing and omitting nothing. Step 3 will cut.

**Hard constraints while writing (§1.1 restated)**: the prose body must be a paragraph made of coherent sentences; **not allowed**: numbered items like `1) ... 2) ... 3) ...`, bullets `-` / `*`, or tight short-phrase chains with no particles and no context (like an outline). Between every two events there must be at least one causal / temporal connective (therefore / afterward / but / so / meanwhile / until / once). It must read like narrative, not like meeting minutes.

**Must be visible**: Step 2 must write the complete first-draft prose body into the <thought> block, labeled `Step 2 draft:`, followed by the draft text. Ellipses like "see below" / "drafted in summary" / "see tool call" are not allowed. Step 3's anti-bloat self-check needs to see Step 2's concrete sentences to run.

### Step 3: classification → granularity → single-sentence deletion test (core — prevents prose padding)

**Must be visible**: Step 3 must list, inside the <thought> block, the three-layer judgment table for **every sentence**, labeled `Step 3 single-sentence judgment:`. Ellipses like "drafted in summary" / "self-check passed" / "omitted" are not allowed. When reviewing Step 3, the automated model layer (subsequent review/compress) will check whether this table exists, whether it covers all of Step 2's sentences, and whether the judgment reasons are non-vague.

List Step 2's prose body by **sentence** into a three-layer judgment table (one sentence per line):

```
S1: <original sentence>
  Classification (§2.2 psychological three-way + §2.1 content tier):
    psychological class A (source's explicit viewpoint) / class B (cross-scene relationship change) / class C (narrator's conjecture, momentary) / not psychological description
    event skeleton / state change / cross-scene hook / irreversible milestone / key decision terms / process texture / other
  Granularity (§2.1):
    Is a one-sentence transition enough? (Y/N)
    If N, which §2.1 (a)(b)(c) exception class? (a/b/c/not applicable)
  Deletion test (§2.3):
    If this sentence is deleted, what **concrete** wrong judgment will the RP model make 30 floors later? <one line; must point to what concrete action it would take or what concrete wrong content it would write>
  Verdict: keep / cut
```

Judgment rules (check in the following order; any "cut" means cut):

1. **psychological class C → cut** (§2.2: the narrator's conjectured single-scene momentary emotion / private thoughts / heartbeat / micro-expression interpretation)
2. **process texture (sub-action chain / reaction curve / fluids / pose / heartbeat / clothing state) and not a §2.1 (a)(b)(c) exception → cut**
3. **deletion test vague (loses visual sense / loses atmosphere / the model might need this / missing this would be incomplete / lets the model understand the context) → cut**
4. **unsure → cut**
5. **none of the above hit and a concrete downstream wrong judgment can be given → keep**

**High-frequency suspicious categories (default cut, but keepable under §2.1 (a)(b)(c) exception conditions or when a concrete downstream wrong judgment can be given)**:

1. **psychological / emotional / interior-activity description**: per the §2.2 A/B/C three-way:
   - class A (source's explicit viewpoint, `*...*` or spoken in the character's first person) → **keep**, report in objective third person
   - class B (cross-scene relationship / qualitative state change, e.g. "the two grow closer" / "X's attitude toward Y turns from wariness to trust") → **keep**, one-sentence transition
   - class C (the narrator's conjectured momentary emotion / private thoughts / heartbeat / micro-expression interpretation) → **cut** (default behavior)
2. **single-scene sub-action breakdown / reaction curve / fluid physiology curve**: by default merge into a one-sentence result description (§2.1 granularity anti-pattern). Expand only when the sub-action chain itself constitutes the concrete form of a §2.1 (b) irreversible milestone (e.g. the concrete manner of losing virginity)
3. **scene texture / environment description / object appearance**: visual details of a single visit are cut by default. Only when the scene texture persists across scenes (a landmark object of a place / the place's long-term characterization) → one sentence may be kept (this situation should go to location_state rather than event prose)
4. **the observer's evaluation / inference / implication** ("X shows Y" / "implying X" / "revealing X" / "attention bordering on X"): the narrator's meta-judgment → cut (this is an extension of psychological class C)
5. **metaphor / analogy / paraphrase residue**: any **quoted** character-line-style characterization, metaphor, exclamation → cut the quotes; if the content is plot-relevant → replace with an objective third-person description
6. **scene mood-setting / emotional-trajectory narration** ("the atmosphere grows tense" / "the ambiguous mood reaches its peak"): narrator overlay → cut
7. **itemized enumeration of repeated similar small actions**: merge into one sentence stating the result (§2.1 granularity anti-pattern)

**Note**: "default cut" ≠ "cut all". Reasonable details of the event itself, if they are the concrete form of the §2.1 (a) cross-scene hook / (b) irreversible milestone / (c) key decision three exception classes, must be kept and their concrete content must be written. When judging, go through the three layers §2.1 granularity criteria → §2.2 psychological classification → §2.3 single-sentence deletion test; do not skip any layer.

**Step 3 final draft visible**: after the self-check, the thought block must write `Step 3 final draft:` (= Step 2 draft minus the cut sentences). Subsequent Steps 4-6 are based on this final draft, not the first draft.

### Step 4: sections admission scan

**Must be visible**: in the <thought> block, labeled `Step 4 sections judgment:`, list the three Y/N judgments for **every line of every section**. For empty sections, still state "L0: no candidates, all three sections empty". Ellipses like "all sections pass" / "skip" are not allowed.

Run the three admission conditions (§3) on each section:

```
[Irreversible candidates]
  L1: <candidate line>
    Right type (permanent physical/identity/relationship/ability/object change, still constrains the plot after 24h)? <Y/N>
    Already said in the prose? <Y/N>
    Deletion causes error (can point to a concrete wrong value)? <Y/N>
    All three Y → write; any N → do not write

[Unresolved candidates]
  L1: → thread "<title>"
    Right type (points to a concrete future action)? <Y/N>
    Already said in the prose? <Y/N>
    Was this thread also emitted in this batch? <Y/N>
    All three Y → write; any N → do not write

[Quotes candidates]
  L1: <label>: "<quote>"
    Is it an artifact (carrier text / ritually oral)? <Y/N>
    Would paraphrase lose wording (not merely flavor)? <Y/N>
    Already said in the prose? <Y/N>
    All three Y → write; any N → do not write
```

**The strong default state is empty**: most RP events have content in only 0-1 sections. If your draft has ≥2 lines filled in all three sections, it is very likely the "right type" gate was too loose or the "deletion causes error" gave a vague rationale — go back and re-examine.

### Step 5: blacklist scan

**Must be visible**: in the <thought> block, labeled `Step 5 blacklist scan:`, report "hit / not hit" class by class for the 10 classes of §4; list both the hit sentences and the rewritten sentences. A one-line "all clear" is not allowed; you must explicitly write each class, e.g. "§4.1 paraphrase residue: not hit".

Run all 10 blacklist classes of §4 on Step 3's final-draft prose body + all section lines. Any class hit → rewrite that sentence / line (not merely deleting the blacklisted word; the semantic structure of the whole sentence may need to change).

### Step 6: time / place header

Fill in the `Time:` and `Place:` headers. Use the concrete date+time within the RP world (if there is a start and end, write the range). Use an identifiable location name within the RP world (do not use "somewhere" or "a room").

**Final prose visible**: after Step 6, the thought block must write out the complete text of `Final prose (= after Step 5 + time/place header):`. This is what goes into the tool call. The tool call's summary field must be exactly identical to this, with no further modification allowed at tool-call time.


## 6. Final self-check (last pass before commit; any FAIL → go back to §5 and rewrite)

- [ ] **the <thought> block contains the full concrete content of Step 1a / 1b / 2 draft / 3 single-sentence judgment / 3 final draft / 4 sections judgment / 5 blacklist scan / 6 final prose** (any "see below" / "drafted in summary" / "omitted" is a FAIL — each Step must leave a concrete trace so the next can run)
- [ ] **Step 1a's complete turn inventory exists and covers every assistant turn in the batch** (no turn within the batch may be skipped for "seeming unimportant")
- [ ] **Step 1b's theme blocks cover every event of Step 1a** (no inventoried event was dropped in Step 1b)
- [ ] **Step 3's single-sentence judgment table lists every sentence of Step 2's draft** (one line per sentence; "summary"-style merges are not accepted)
- [ ] **Step 5's blacklist scan reports class by class** (each of §4's 10 classes states "hit" or "not hit" + the rewrite of hit sentences)
- [ ] **the tool call's summary field = Step 6's final prose, word for word** (no modification allowed at the tool-call stage; consistency is verified against the thought block's final prose)
- [ ] **the prose body covers all theme blocks in Step 1b** — each theme block is referred to by at least one sentence (a one-sentence transition suffices); only the §2.1 (a) cross-scene hook / (b) irreversible milestone / (c) key decision three classes may expand detail
- [ ] **the prose body is a coherent natural-language paragraph** — no numbered items (`1) ...`), no bullets (`- ...`), no tight short-phrase chains (see §1.1)
- [ ] **every sentence of the prose body passes the §2.1 granularity criteria** — default one-sentence transition; only the (a)(b)(c) three exception classes expand
- [ ] **every sentence of the prose body passes the §2.2 psychological A/B/C three-way** — all class C has been cut
- [ ] **every sentence of the prose body passes the §2.3 single-sentence deletion test** (can point out the concrete downstream error after deletion; vague rationale not accepted)
- [ ] **no events outside this batch are mixed in** (prior context was recorded by earlier batches; do not rewrite)
- [ ] **the three sections are empty by default and appear only when all three §3 conditions are Y** (no "none" / empty header / placeholder)
- [ ] **every line of the Unresolved section corresponds to a thread node emitted in this batch** (the two are bound; neither can exist alone)
- [ ] **every quote in Quotes is an artifact or ritual expression** (ordinary dialogue has been cut)
- [ ] **all 10 blacklist classes of §4 pass the scan** (paraphrase residue / meta-narration / in-scene naming / contract vocabulary family / sublimation cliches / AI-invented labels / dialogue-lead-in verbs / process connectives / micro-action chains / bodily-fluid physiology description)
- [ ] **the time and place headers use concrete values within the RP world**, not vague words

Pass → write into the tool call. Fail → fix; do not force-submit.

---

## Appendix: discipline differences during rollup compress

The writing discipline of this spec (§1.1 prose-body form constraints, §2.1-2.6 content selection, §3 sections admission, §4 ten-class blacklist) applies to **both leaf events** and **compressed rollup events**. But the rollup's output **format** differs from the leaf's:

- **Leaf event** (depth=0): outputs §1's `prose body + optional sections` format
- **Rollup event** (depth≥1): outputs a more compact outline format (`Time: ... to ...` header + numbered items), because the rollup enters the persistent-injection path and needs high density and easy scanning
- **Shared by both**: everything outside §1.1 — the **spirit** of §2's various granularity / psychological classification / blacklist scan / single-sentence deletion test fully applies to every outline item of the rollup. "Presenting in outline form" ≠ "bypassing the blacklist and granularity rules".
