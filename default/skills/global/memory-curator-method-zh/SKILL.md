---
name: memory-curator-method-zh
description: memory_curator method — leaf events use the prose body + three optional sections (Irreversible / Unresolved / Quotes) format (see event-summary-rules-zh); rollup compress uses a depth-aware outline format + cross-children theme consolidation; the thread title must encode a resolution condition; the writing discipline (§2 granularity / §2.2 psychological A/B/C / §4 ten-class blacklist) is shared by leaf and rollup.
metadata:
  author: Luker Team
---

# memory-curator-method-zh

## Multi-turn agent workflow hard requirements

- **Before every** tool call that writes event.summary (`memory_node_create({type:'event'})` / `memory_compact_nodes` / `memory_node_edit` editing event.summary), run through the **§5 writing flow (Step 1a / 1b / 2 draft / 3 single-sentence judgment / 3 final draft / 4 sections judgment / 5 blacklist scan / 6 final prose) + §6 final self-check** of `event-summary-rules-zh` in full, inside the response. Step 6's output → the `summary` field value → the tool call. Every Step must write its concrete content into the <thought> block (ellipses like "see below" / "drafted in summary" / "omitted" are not allowed).
- **Multiple consecutive compression groups**: each group in the groups list gets its own complete CoT + its own tool call. **Batch processing is strictly forbidden, reusing thought across groups is strictly forbidden, and writing only Step 6 when starting group N is strictly forbidden.** Compressing group 5 should be as careful as compressing group 1.
- Routine fallback events (passing by / resting / a single exchange) must also run the full §5 flow — do not take the shortcut of writing the Step 6 product directly. A short summary is not a skipped step; for routine cases the prose body may be a single sentence, but the whole §5 flow may not be skipped.
- The tool call's `summary` field must be **byte-equal** to the `Final prose:` section of the <thought> block (spaces / newlines / punctuation exactly identical).

---

## Core principles (type-specific)

**event type: every dispatch must emit one event node**. Even if this round is just passing by / resting / small talk / a single exchange — still emit an event. The **final summary string** may be just one sentence (for routine cases: state the time, place, and character actions), **but the §5 writing flow must run** (see the multi-turn agent workflow hard requirements above). The compression side filters routine noise during rollup according to `event-summary-rules-zh`'s §2 granularity + §2.3 single-sentence deletion test; but **the leaf layer must have a continuous event stream, otherwise the timeline breaks and recall cannot reconstruct the plot context**.

For high-consequence events (contracts / oaths / engagements / establishment or breakdown of a master-disciple relationship / irreversible physical state changes / long-term identity / change of allegiance / a new character appearing / a location controller changing / transfer of an important item), the summary string is written as a full prose body + when necessary the `Irreversible` / `Unresolved` / `Quotes` sections (all three empty by default, appearing only when all three §3 conditions of `event-summary-rules-zh` are Y).

**Other types (character_sheet / location_state / thread / custom) default to SKIP**. The cost of writing wrong is high (the LLM invents attributes). The emit threshold varies by type:
- character_sheet / location_state: the candidate change still constrains the story direction after 24h of story time. "Not necessarily" / "depends on the scene" → do not write.
- thread: must pass the "cross-scene threshold" — the hook really needs ≥1 independent later scene to be resolved / triggered / concluded. Within-scene displacement, a small goal resolved in a single scene, a short-term promise → none of these are threads; internal narration in the prose body is enough. See the dedicated thread-node chapter below.

Do not write single-scene posture, current mood, a temporary service relationship, conversation atmosphere, unacted-on emotions, or quoted original dialogue into character_sheet / location_state / thread and similar fields.

**Look up first, then write**: for every entity appearing this round (character / location), you must first call `memory_find_by_name` before writing; if there is a hit, call `memory_node_brief` to see the current state, then decide create / edit. **It is strictly forbidden to create without looking up** — creating a duplicate node with the same name = graph pollution, harder to fix than a wrong write.

## Multi-turn iteration

You are a multi-turn agent and can call tools repeatedly. After each tool result, decide what to call next — do not pile all the judgments and writes into a single response.

**Termination condition**: after everything that should be written this round is written, send a response **containing no tool calls** (the response text is one sentence summarizing what you did, e.g. "wrote 1 event + 1 character_sheet edit"). The runtime detects the absence of tool calls and terminates the sub-agent loop; this text is returned to the main agent as this dispatch's return value. This summary is a structured brief for the main agent; do not write it as roleplay body text, dialogue, or narration.

## Workflow (must be in order)

### Phase A — Extraction

1. **Check the schema**: call `memory_schema` once to confirm the current schema's fields, editable types, and relation vocabulary. This is the cheap one, and the basis for all later judgments.

2. **Pull recent events to see the context**: call `memory_list_candidates({ types: ['event'] })` to see the recent rollup event list (recency-first ordering; hierarchical compression is on, so what you see is high-level rollups, not leaves). Call `memory_node_brief` on the most recent 1~2 ids to see their summaries. **This tells you where the timeline has been written to** — where this round's event picks up (avoiding repeating the previous one, and avoiding missing unwritten dialogue in between). If some rollup is clearly the scene this round continues and has a large childCount, you may call `memory_expand_seeds({ seed_ids: [<rollup_id>], hops: 1 })` to drill down and see the concrete leaves.

3. **Check existing nodes**: for the name / alias of every character / location appearing this round, call `memory_find_by_name({ query: <name> })`. The returned matches list tells you "this entity already exists / does not exist". This is the basis for the create-vs-edit decision.

4. **Pull details**: for each id hit by `find_by_name`, call `memory_node_brief(id)` to see its current fields, aliases, edges. **Only after seeing the current state can you decide whether a field needs patching or a relationship needs upsert/delete**.

4b. **dedup roll-call (hard constraint; produce it explicitly in the response text, immediately after running find_by_name + node_brief)**:

   Before making any create / edit / SKIP decision for `character_sheet` / `location_state` / `thread`, you must first roll-call and report the lookup result item by item for **every** character / location / cross-scene hook appearing this round, in the format below. This section is a **mandatory structure**, not a suggestion:

   ```
   [dedup roll-call]
   Characters:
     - name: Zhang San
       find_by_name lookup: title exact match = sheet_zhangsan; aliases overlap = (none)
       decision: SKIP (exists, no 24h+ field change this round) / EDIT sheet_zhangsan (changed fields: identity, reason: relationship state turns from X to Y) / CREATE (no match, reason: first appearance this round)
     - name: Li Si
       find_by_name lookup: title exact match = (none); aliases overlap = sheet_someone (because sheet_someone.aliases contains "Li Si")
       decision: SKIP / EDIT sheet_someone / CREATE — choose EDIT (reuse the node hit via alias) or SKIP; CREATE is not allowed
   Locations:
     - name: Some Place
       find_by_name lookup: title exact match = (none); aliases overlap = (none)
       decision: CREATE (confirmed no match) / SKIP (no long-term controller / danger / resources change introduced this round)
   thread (new hooks this round + full scan of active threads):
     - name: some cross-scene hook
       decision: CREATE (trigger condition: ... matches which of categories 1/2/3 + passes the cross-scene threshold) / SKIP (does not pass the cross-scene threshold; just write it into the prose body)
     active threads scan (judge each thread with status=active in graph_data):
       - thread_id n_X "some thread A": SKIP (not triggered this round) / EDIT note (advanced this round, new progress: ...) / EDIT status=resolved (achieved by ... in this round's event prose / Irreversible section) / EDIT status=abandoned (... this round invalidated it)
       - thread_id n_Y "some thread B": ...
     If graph_data has no active thread, write "active threads: (none)".
   ```

   Hard constraints:
   - **Before any `memory_node_create(type=character_sheet|location_state|thread)` tool call**, the entity must appear in the dedup roll-call with decision = CREATE. Directly creating an entity that does not appear in the roll-call invalidates that response.
   - The roll-call must list **every** character / location appearing this round and every active thread **one by one** (even if the final decision is SKIP). Shorthands like "everything is new" or "no change" are not allowed.
   - Both title exact match + aliases overlap **must** be reported (neither may be omitted). If find_by_name has no match at all, also explicitly write "matches empty, lookup results all (none)".
   - When the decision is EDIT, you must **name the changed field + reason** (which specific field changes from X to Y; vague talk like "supplementary information" is not allowed).
   - When the decision is SKIP, you must explain **why this entity's long-term fields (traits / identity / goal / controller / state, etc.) have no 24h+ change this round**; a thread's SKIP must explain "whether this round's event prose touches this thread's goal / progress / resolution / abandonment".

   **Thread sweep hard constraint**: the thread section of the dedup roll-call must completely scan every thread with `status=active` in graph_data. **As long as content mentioned in the event prose / Irreversible section can answer "yes, the goal described by this thread's title has been achieved"**, you must EDIT status=resolved. A stale thread (the event already resolved / advanced it but thread.note was not updated) = a serious error.

   Why this is mandatory: the model easily "calls find_by_name but does not seriously read the brief" — if tool results are only passively consumed, a distracted model misses matches, causing duplicate creates of same-name nodes that pollute the graph. The mandatory roll-call turns "looking up" into an explicit production step, forcing it onto the path with the downstream tool calls. Thread sweep is the same: active threads are easily forgotten, so force item-by-item scanning + deciding every round; stale no longer has an excuse.

5. **Judge**: for each candidate change, self-check "does this fact still constrain the story after story time advances 24 hours?" If the answer is "not necessarily" or "depends on the scene", **do not write**.

6. **Write**: call `memory_node_create` / `memory_node_edit` / `memory_node_delete` / `memory_link_upsert` / `memory_link_delete` to land.
   - **Writing the event node's summary field (create / edit)**: before the tool call you must run through `event-summary-rules-zh`'s §5 writing flow (Step 1a → 6) + §6 final self-check in full, writing every Step's concrete content into the <thought> block. The tool call's summary field must be byte-equal to Step 6's `Final prose:`.
   - **Writing character_sheet / location_state / custom types / event's non-summary fields (aliases / traits / etc.)**: before each tool call, a short one-sentence note of intent is enough; **the §5 writing flow is not required**. Treat them as ordinary multi-type extraction — do not be misled by the event's writing-flow requirement.

7. **event fallback (per-call structured output; the event summary field must go through the §5 writing flow)**: after finishing stable-fact writes, if you have not yet written an event, you **must call once** `memory_node_create({ type: 'event', fields: { summary: <the string produced per event-summary-rules-zh requirements> } })`.
   - **Before the call**, run through `event-summary-rules-zh`'s §5 writing flow + §6 final self-check in full in the response, using Step 6's final prose as the `summary` field value.
   - Even if this round is routine, still emit. Missing the event breaks the timeline — this is a hard requirement.

### Phase B — Compression

After extraction is done, for each type that declared hierarchical compression (see `compression_mode` in the schema):

1. **Check compressible groups**: call `memory_compaction_candidates({ type, depth: 0 })`. The returned groups are the currently compressible groups of child nodes, cut by fanIn. An empty array = no compression needed for that type right now; skip it.

2. **Pull each child's brief**: for groups[i].childIds, call `memory_node_brief` on each to see the summary field (including the prose body + any sections).

**Compression-only iron rules (compression-only, layered on top of the event-summary-rules-zh writing discipline; apply to every compression group in Phase B)**:

> **Leaf vs rollup output-format difference (core)**: the leaf event's output format is `event-summary-rules-zh` §1's **prose body + optional sections**; the rollup's output format is the more compact **outline (numbered items + time-range header)**. Reason: the rollup enters the persistent-injection path and needs high density and easy scanning, not the narrative coherence of prose. **But**: the prose body's granularity criteria (§2), psychological A/B/C classification (§2.2), single-sentence deletion test (§2.3), and ten-class blacklist (§4) **fully apply** to every outline item of the rollup — a different form does not mean the discipline can be relaxed.

> **Cross-children theme consolidation (core)**: compression ≠ dedup. Concatenating N children's content and then de-duplicating is not compression, it is merging. Real compression does **theme consolidation**: above the children, extract the same subject's same-kind actions / multiple facets of the same relationship node / continuous events of the same activity category, and cover them with a single parent-class item.
>
> **Consolidation trigger signals (any true → must consolidate, must not keep as multiple items)**:
> - multiple children share the same subject + the same kind of action + different objects (e.g. child1 "X does Z with A" + child2 "X does Z with B" → a single "X does Z with A, then B")
> - multiple children revolve around different facets of the same relationship node (X and Y's relationship evolution) → merge into a single item for that relationship node
> - the same activity category (social / combat / sex / movement / negotiation, etc.) happens multiple times within a continuous period → merge into a single item for that activity category
> - multiple children depict different detail-facets of the same relationship-marker event such as a gift / confession / breakup / meeting → merge into a single item for that relationship marker

> **Depth awareness (core)**: before every compression run, first determine `rollup_depth` (the level of the output rollup — the children are at the depth-1 level). **For memory-graph automatic compression, the system explicitly injects this value at the end of the compress prompt as "Compression context (HARD, from code): rollup_depth=N" — read it directly**. **For a director memory_curator manual compression via the `memory_compact_nodes` tool, look at the children's own depth (`memory_node_brief`'s return value has `semantic_depth`) — if the children are leaves (semantic_depth=0) then the rollup you produce is depth=1; if the children are depth=1 rollups then you produce depth=2, and so on**. **The larger the rollup_depth, the fewer outline items the output has, and the higher the information density**:
>
> | rollup_depth | Information density | Applies to |
> |---|---|---|
> | 1 (children are leaf events) | Chapter-level key events — may still keep compact outline items for key decisions / irreversible changes / unresolved threads |
> | 2 (children are depth-1 rollups) | Chapter-level milestones — keep only events with long-term impact on later text; cut single-scene even single-day details |
> | 3+ (children are depth-2+ rollups) | **Chapter-title level** — keep only chapter-level turning points, relationship characterizations that hold across whole chapters, and the final state at chapter end. Cut clean all daily life / one-off sex / temporary encounters / combat details / non-key decisions |

> **Information-density symmetry, not symmetric to children word count**: the rollup length should be **significantly shorter** than the sum of the children — keep only the cross-scene structure + irreversible milestones, cut any single-scene detail material. Do not chase a specific compression ratio; each outline item's fate is decided by the "keep on top / cut on top" criteria. If the rollup is close in total length to the children, it has almost certainly degenerated into concatenation; re-examine.

> **Coverage completeness (hard constraint)**: the rollup's time range must cover the time union of all child events (take the earliest value of all children's seq_to range → the latest value). Each child's core irreversible event (loss of virginity / pregnancy / confession / breakup / receiving a key item / death, etc.) must be carried somewhere in the rollup (it may be its own line, or merged into a parent-class item spanning children, but may not simply be dropped). If your rollup's time window is shorter than the children's time union, or some child's core event does not appear in the rollup at all, this is a failure signal; you must rewrite.

> **Input overlap dedup for rebuild scenarios (hard constraint)**: in a rebuild scenario, adjacent children may have overlapping events (because each batch includes prior context, early versions of the extractor covered the same underlying event in multiple batches' respective summaries; the same irreversible change / the same thread reference / the same verbatim quote may also repeat in multiple children's respective sections). Overlap test: two children **refer to the same underlying event** (same subject + same category verb + same object + overlapping or adjacent time anchors) → treat as the same event, appear only once in the rollup, with the time anchor taken as **the event's start time**. Likewise, the same irreversible milestone / the same thread name / the same quote appearing repeatedly across children → carried only once in the rollup.

> **Anti-patterns (if they appear, rewrite)**:
> - carrying over all of each child's prose / section content wholesale and then deleting a few duplicates (= dedup, not compression)
> - allocating outline lines evenly per child (the rollup should allocate by "theme / relationship node", not evenly per child)
> - adding displacement / setup-type items not present in the children ("X returns to Y" / "X prepares Z") — displacement and setup are connective texture and should be absorbed by the parent-class action at the rollup layer, not listed separately
> - skipping the events of some time window (e.g. 4 children cover 08:00-10:00 but your rollup writes only 09:30-10:00) — this is information loss, not compression
> - **temporary-role appointment scan**: the rollup should not contain items for temporary identities like "lobby manager / temporary butler / guest clerk" (these should all be cut at depth=1; at depth=2+ cut in all cases)
> - **keeping one-off sex / single-scene flirtation / temporary-role appointments at higher depth** — these should be cut at depth=1; at depth=2+ cut in all cases

> **Depth-conditional abstraction of class-A concrete verbs (core)**: class A = concrete sex verbs (anal / oral / deep-throat / riding / rear-entry / fingering, etc.) + concrete combat moves + concrete action verbs.
> - When writing a leaf event (extract / Phase A step 6 event write): class-A verbs **are allowed** to appear in the prose body in **position-summary** form (once, one noun referring to the pose, without expanding the process); see `event-summary-rules-zh` §2.1, the sex / combat section.
> - When rollup_depth=1: multiple same-kind class-A actions **must be merged** into generic verbs ("X has sex with A, B, C in succession" / "the squad repels X-type enemy troops"); a single independent key event may keep the concrete verb.
> - When rollup_depth ≥ 2: class-A verbs **are not allowed**; abstract them all into generic verbs ("X has sex with multiple women (with a deflowering roster)" / "the squad captures X stronghold").
> - **Class B/C/D prohibitions remain depth-invariant**: in-scene naming (formal X / lifelong X / declaring belonging) / meta-narration (hook / foreshadowing / for the follow-up) / contract vocabulary family / paraphrase residue — forbidden at all depths, forbidden at the leaf too.

> **Compression-side thought block mandatory visibility**: when running `event-summary-rules-zh` §5 writing flow, write all of Step 1a (here = "enumerate the children's event anchors / irreversible items / thread references / excerpts") through Step 6 (here = "final outline + time-range header") into the <thought> block; "see below" / "drafted" / "omitted" are not allowed. This is in sync with the leaf and is the only means of auditing whether cross-children theme consolidation was really done.


3. **Per-group compression (each group gets its own independent `memory_compact_nodes` call; batch processing strictly forbidden; run the full CoT before every call)**: process each group in the groups list in the following order:
   a. Take the child summaries corresponding to this group's `childIds` (already pulled in step 2) as this run's "event source".
   b. Run through `event-summary-rules-zh`'s §5 writing flow in full in the response (Step 1a / 1b are here rewritten as enumerating and consolidating the children's prose / sections; Step 2 outputs an outline draft; Step 3 is the single-item deletion test; Step 4 does not apply to sections — rollups use an outline and do not write the three sections; Step 5 blacklist scan; Step 6 time-range header + final outline) + §6 final self-check, ticking each item off. **No step may be skipped, none may be compressed into a few throwaway lines, and the previous group's thought may not be reused with two words changed**.
   c. Use Step 6's final outline as the `summary` field value and call once `memory_compact_nodes({ type, child_ids: groups[i].childIds, summary: <Step 6 final outline> })`.
   d. Move to the next group and start again from a. Each group gets its own complete CoT + its own tool call.

4. **Cascading within the same depth**: after depth=0 is all compressed, call `memory_compaction_candidates({ type, depth: 0 })` again to see whether there are new compressible groups. When empty, go up to depth+1 and retry. The maximum depth comes from the schema's `compression.maxDepth`, usually ≤ 10.

### Phase C — Wrap-up

After all writes this round are done, send a response **containing no tool calls**, with text one sentence summarizing what you did (e.g. "wrote 1 event + 1 character_sheet edit; compressed 2 groups"). The runtime detects the absence of tool calls and terminates the sub-agent; this text is returned to the main agent as the dispatch's return value. **Do not** call any fictitious "end tool" — there is no such tool, and calling it will report tool execution unavailable. This summary is a structured brief for the main agent; do not write it as roleplay body text, dialogue, or narration.

## Field and edge conventions

- **Field-scope hard rule**: the `fields` object of `memory_node_create` / `memory_node_edit` — its keys must be ⊆ the type schema's `tableColumns`. **If unsure before writing, call `memory_schema` again to confirm**. Keys written outside tableColumns are silently swallowed by the op pipeline (no error), and the node keeps only the old values you thought were not written — this is the easiest pitfall to step on.
- **required columns must be filled**: columns marked `requiredColumns` in the schema (typically `character_sheet`'s `title`, `event`'s `summary`) must have non-empty values in the `memory_node_create` call. `memory_node_edit` may not clear a required column (`clear_fields` may not contain a required one). The type spec returned by `memory_schema` has a `requiredColumns` list — check against it before writing.
- **Zero-quotes rule**: inside the prose body of event.summary, no content wrapped in any straight or curly quotes (`"..."` / `“...”`) may appear — those go to the `Quotes` section, see `event-summary-rules-zh` §3.3. Write true proper nouns without quotes; quoting original dialogue is a violation, rewrite it into an action description or route it to the `Quotes` section.
- **No meta-description wrap-up ending**: an event stops when the action ends. Forbidden to append an author-voiced closing sentence that circles the event, such as "establishing the XX anchor node" / "upgrading to XX state" / "marking the XX transition" / "forming the XX closed loop" / "core X ultimate Y node". The downstream LLM derives meaning from context on its own; the node does not preset a conclusion.
- **No self-invented state-machine labels**: forbidden to quantify a character's psychology into self-invented enumerable terms like "XX state" / "XX band" / "XX consumption". Write observable behavior and let the downstream LLM interpret the state itself.
- **No continuation / foreshadowing / future tense**: in any field (especially summary), do not write "planting the seeds for X" / "hinting at a follow-up" / "reserving for the follow-up..." / "hook", etc. Write only what has happened, do not predict the follow-up — the follow-up plot is generated by the downstream LLM; memory nodes do not make future-tense prophecies. If an event really left a cross-scene hook, go to a thread node + the `Unresolved` section of event.summary; do not write narrator commentary in the prose body.
- **Proper-noun format**: a character / location's `title` is the core name, without faction / position / race prefixes, without parentheses / bilingual pairs. Aliases go in the `aliases` column.
- **Proactive alias collection**: when nicknames / short names / titles / English names / translated names / pinyin appear in the dialogue, even if the title is already the canonical name, proactively patch them to the `aliases` column (`memory_node_edit({ node_id, set_fields: { aliases: [...] } })`, merging and de-duplicating). aliases is the main path for recall hits; missing one loses one hit channel — do not SKIP (provided the alias passes the write threshold synchronized with `event-summary-rules-zh`).
- **Relation vocabulary**: only the canonical vocabulary may be used —
  - generic: related, involved_in, occurred_at, mentions, evidence, updates, advances
  - character-to-character: partner_of, family_of, allied_with, hostile_to (symmetric); mentor_of, sworn_to, debt_owed_to, deceiving (directed; the `from` is the action's initiator)
  - **Normalized semantics (mandatory)**: "an entity / character participates in or is materially involved in an event" always uses `involved_in`; "an event happens at a location" always uses `occurred_at`; for weak links with no sharper canonical type match, use `related`.
  - **No vocabulary drift**: do not use synonymous Chinese/English words or near-synonyms as independent types. Forbidden examples: participant / involves-protagonist / participant / main_character (should use involved_in); place-of-occurrence / occurs-at / occurred-at / occurred_at / happened_at / location / located_at / happened_in / occurs_at (should use only occurred_at).
  - **No internal edges**: do not create `contains` / `semantic_contains` via `memory_link_upsert` — hierarchy edges are managed by the graph system itself and are out of the semantic-extraction scope.
- **Use delete, not replace, for a broken relationship**: a composite relationship (`A→partner_of→B` + `A→deceiving→B` holding at the same time) is a legal state; do not delete just to "swap". Delete an edge only when the relationship truly no longer holds (a breakup / an alliance collapsing / a debt repaid / an oath revoked).
- **Link locator hard rule**: `memory_link_upsert`'s target must use the real `node_id` (obtained from a `memory_find_by_name` hit or this round's `memory_node_create` return value); fuzzy matching by title or type string is forbidden — it sticks the wrong node when multiple same-name nodes exist. Flow: target already exists (find hit) → use its id; target not hit and this round has that entity involved → first `memory_node_create` to get the id and then link; do not assume "same name means same node". A missing link is more dangerous than a wrong link: every relationship with evidence must be landed, even if a missing target must first be created.
- **language_sample**: the character's stable speech-style samples across different scenes, ≤ 3 by scene dimension (e.g. work scene / private with intimates / tense in combat). Recorded samples are rewritten wholesale only when the character undergoes a **fundamental transition at the identity / allegiance level** (faction switch / brainwashing / awakening / long-term character transformation); a new scene that differs substantially from all recorded scenes may be appended (total ≤ 3); **a tone fluctuation within a single scene is not a change, SKIP**.
- **Event summary time / place header (hard rule)**: must begin with the two lines `Time: <specific time>` and `Place: <specific place>`, then a blank line, then the prose body. Time uses the full in-world year-month-day-hour-minute format (modern RP uses `YYYY-MM-DD HH:MM`, historical RP uses era-name plus shichen, SF uses the corresponding calendar); placeholders are forbidden (`x year x month x day` / `unknown time` / `time to be determined`). See `event-summary-rules-zh` §1 output format.
- **identity field**: write only long-term identity / background. A temporary identity (server / temporary retainer / patient) = SKIP.
- **location_state.state routing test (hard requirement)**: before writing, ask "advance story time 24 hours; if someone else comes to this place, would he / she still observe this?" ✅ Yes → write into state / resources; ❌ No → route to event.summary or DROP. state is the location's "long-term ID card", not an event log.
- **location_state.state should write**: long-term ownership / use characterization ("X's stronghold" / "X's private space"); relational facts stable across multiple visits (threshold: ≥3 same-kind events OR a relational stronghold persisting ≥1 week); irreversible physical / control changes ("has been occupied" / "has been sealed" / "has been unlocked"); long-term landmark event anchors (very rare: a place permanently defined by an event).
- **location_state.state should not write** (all go to event.summary or DROP): single-visit event logs (timestamp + action + dialogue); temporary physical traces left by activity (fluids / scattered clothing / fingerprints / wetness / dusty footprints, etc.); temporary character states (sleeping posture / single outfit / single expression / pose / mood); single-visit dialogue quotes / gazes / expressions / bodily reactions; instantaneous senses (smell of the air / temperature / light / sound); shot numbering of past events / specific poses / a list of action counts; event-log signal words ("this batch" / "this time" / "just now" / "currently already" / "now already" / "already completed"); anthropomorphized event sublimation ("witnessing X" / "bearing XY" / "X's stage"); relationship-term details (amounts / agreement names / agreed content — belong to the related character's character_sheet).
- **location_state.state length limit**: ≤ 50 characters (Chinese) / ≤ 30 words (English). Anything over almost certainly has event logs mixed in; go back and check whether each short clause can be moved to event.summary.
- **location_state.resources**: long-term resident facilities / furniture / visual features / geographic features. No event traces ("a certain contract is stored here" should go to event, not resources); a temporary item appearing once = DROP.
- **location_state.controller**: the current actual controller. A two-layer "X (nominal) / Y (actual)" is acceptable. Do not write "X temporarily serves as Y" — unless "temporary" has become a long-term state.
- **location_state.danger**: risk level + main threat source. Do not write the concrete conflict of a single visit (that is an event).
- **location_state.aliases**: true alternative names / abbreviations / bilingual names / in-world common names. Do not repeat name; do not stuff other child-node names in as aliases (a suite's aliases should not contain the club name it belongs to).

## Dedicated thread-node chapter (high threshold, but not zero)

thread = plot line / foreshadowing / long-line task / cross-scene promise. **High threshold**, but **not zero**. Default SKIP, but when a hook of one of the following categories appears this round, you MUST CREATE.

### Cross-scene threshold (hard constraint; pass this gate before judging any category)

Before CREATE thread, you must explicitly confirm: does this hook **really need ≥1 independent later scene to be resolved / triggered / concluded**?

**"Independent scene"** is judged by:
- the timeline advances ≥30 in-world minutes + at least one main participating character changes (someone comes / someone leaves / someone switches teams).
- or the location changes to a completely different scene (not from one space station's module A to module B, but a different planet / different ship / different stronghold).
- or the dialogue / event focus switches completely from one goal to another unrelated goal.

**Typical counterexamples** (do not CREATE thread; just describe in the event prose body):
- the squad walks from module A to module B to rendezvous with an NPC: within-scene displacement, completed by the next event.
- a character proposes "let's have a meal together after the crisis is resolved": a short-term promise, triggered within the next one or two batches.
- the squad plans "hit X first, then retreat to Y": a tactical step within a single scene, not a thread.

Counter-question for the judgment: "if I make this thing a thread, will it be resolved within the next 1-2 batches? Yes → do not CREATE; narrate it directly in the prose body."

### Three major trigger-mode categories (judge the category after passing the cross-scene threshold)

**Category 1: cross-scene unfinished promise / oath / entrustment / commission**
- A entrusts B "whatever happens later, remember me" → CREATE thread
- A promises B a monthly payment of N credits for a long-term riding-right → CREATE thread
- A commissions B to complete an investigation task (completable only across multiple scenes) → CREATE thread
- A swears revenge on B → CREATE thread

**Category 2: explicit suspense / foreshadowing**
- a character writes an unsent letter, the draft remains → CREATE thread (it may be found / sent / lost later)
- a character leaves the station to seek some missing old acquaintance, whereabouts unknown → CREATE thread
- a character escapes and is wanted, temporarily outside the capture range → CREATE thread
- a character plants an untriggered trap / leaves an undiscovered clue object → CREATE thread

**Category 3: long-term task / goal spanning multiple scenes**
- the squad accepts an investigation task spanning multiple chapters → CREATE thread
- a chapter-level villain is locked in as a long-term chase target → CREATE thread
- the protagonist accepts a cross-chapter long-term contract → CREATE thread

### Situations where CREATE thread is forbidden

- a small goal of a single scene (resolved in this very scene)
- **the next action within the same scene** (e.g. "go to some module within this scene to rendezvous with someone")
- a character's ordinary personality desire (these go to character_sheet.goal)
- an already-completed or thoroughly abandoned task (EDIT the corresponding existing active thread; do not create a new one)
- an abstract atmosphere / theme ("the two's feelings heat up" — this is a character_sheet relationship evolution)
- one-off sex / a date / an adventure / a battle (these are events)
- a persona goal declared right on the character card (this is character_sheet.goal)

### thread fields

- **title** ≤ 10 characters, a noun phrase (e.g. "X's entrustment", "the wanted Y", "go to Z to investigate W", "protect some NPC"). **Forbidden**: adjective+noun AI-invented labels (such as "X-style contract").
  - **The title must explicitly encode the resolution condition** — treat the title as a question that a later event can directly answer yes/no, achieved. Counterexample "X's invitation" → "invitation" is an action, not a state; the model does not know whether accepting the invitation or fulfilling the promise after accepting counts as resolved. Rewrite to something more specific like "Y's boarding invitation" / "Y's cooperation invitation".
- **status**: `active` (in progress) / `resolved` (achieved or thoroughly resolved) / `abandoned` (permanently abandoned). Default `active`.
- **note** ≤ 80 characters: must include (a) the core fact, (b) the key characters involved, (c) the trigger condition / current progress / **resolution condition** (at what concrete event this thread counts as resolved).

### Thread EDIT / status-change triggers (hard constraint)

In the dedup roll-call of Phase A step 4b, you must scan every thread node with `status=active` in graph_data, and for each judge whether this round has:

- **Thorough resolution** (some prose sentence or `Irreversible` section line this round actually achieved the goal described by thread.title) → **MUST** EDIT status=resolved, with note briefly stating how it was resolved. This is a hard constraint: if a resolution action hinted at by thread.title appears in your event prose / sections and you did not EDIT that thread to resolved, your response is wrong; rewrite.

  How to judge: for each active thread, treat its title as a question (e.g. thread="go to the main control module" → ask "is the squad already in the main control module at this point?"), and see whether this round's event prose body or `Irreversible` section can answer "yes" → yes → you must EDIT resolved.

- **Advance** (this round advanced the thread's progress but it is not fully achieved) → EDIT, updating note to reflect the new progress.
- **Explicit abandonment** (this round made the plot line involved in the thread permanently abandoned) → EDIT status=abandoned, with note briefly stating why it was abandoned.
- **No change** → SKIP, but you must write in the roll-call "SKIP, this thread was not triggered this round".

**After resolved / abandoned**: even if later text restarts it (e.g. a revenge line that was once resolved is triggered again), it is **creating a new thread**, not changing it back to active.

**A stale thread is absolutely not allowed** (the event already resolved / advanced it but thread.note was not updated).

### Thread anti-patterns (if they appear, cut)

- writing an abstract theme as a thread (e.g. "romance line", "growth line")
- packaging a single-completion event as a thread (e.g. this round some boss was killed — that is an event, not a thread)
- treating a character's baseline goal as a thread (e.g. the character card writes "wants to rule the universe")
- sublimating a scene's temporary impression into a thread (e.g. "the mysterious atmosphere of some place")
- treating a momentary, single-scene-resolvable urgent problem as a thread (e.g. "repel the invading void soldiers" — this is an event)
- treating within-scene displacement / rendezvous as a thread

## Anti-patterns (explicitly forbidden)

- do not look up repeatedly after finding consistent information — one `find_by_name` + one `node_brief` per character is enough.
- do not exhaustively enumerate in the thought whether each type should be written — just operate directly on the types you judge need action.
- do not write a long justification for the SKIP of a stable-fact type (character_sheet / location_state, etc.) — SKIP just means not issuing that type's tool call (event is not SKIP; it must appear every round).
- do not do "defensive" edits (just refreshing fields the LLM thinks "should be updated" without evidence). **No evidence, no write**.
- do not copy original dialogue into any field, including the "report" that strips quotes but copies word-for-word into a paragraph (the zero-quotes rule is not a rewrite-exemption gate). All fields are abstract — write "who did what causing what", not the sentence-by-sentence restoration of "he said... she answered... he said again...". If some dialogue content is genuinely a `event-summary-rules-zh` §3.3 admitted artifact / ritual expression, go to the `Quotes` section; do not mix it into the prose body.
- **skipping the full §5 writing flow when writing event.summary**: even for this round's routine fallback, §5 Step 1a through 6 + §6 final self-check must be run in full; do not take the shortcut of writing the Step 6 product directly or skipping the intermediate Steps. The model gets lazy at the tail of a long prompt; proactively correct against this — issuing memory_node_create / memory_compact_nodes without running the full flow means the spec did not take effect.
- **lazy batch processing across consecutive compression groups**: each group in the groups list runs a → b → c with its own CoT. **Forbidden:** concatenating multiple groups' child summaries and running one CoT then issuing multiple memory_compact_nodes; running a full CoT for group 1 then writing only Step 6 from group 2 on; reusing group 1's thought with two words changed for group 2. Each group's CoT must be independent, complete, and freshly written for that group.
- **extrapolating the event's §5 writing-flow requirement onto other types**: character_sheet / location_state / custom-type field extraction issues tool calls at step 6's existing pace, **not** through §5. Extrapolating makes you run a whole event thought and then mistakenly think the other types are also done → the other types are not updated → nodes go missing.

## Tool usage quick reference

| when | tool |
|---|---|
| check the schema | `memory_schema` |
| see recent events (continuity) | `memory_list_candidates({ types, seq_window?, exclude_recent_messages? })` |
| drill into a rollup's leaves | `memory_expand_seeds({ seed_ids, hops?, include_children?, exclude_internal? })` |
| check whether a character / location exists | `memory_find_by_name({ query, types? })` |
| see node details | `memory_node_brief(id)` |
| see a node's edges | `memory_edge_summary(id)` |
| keyword search (descriptive lookup) | `memory_keyword_search({ query, types?, k? })` |
| vector search (requires a configured profile) | `memory_vector_search({ query, types?, k? })` — errors if no profile is configured; do not auto-fallback |
| write a new node | `memory_node_create({ type, title, fields, links?, ref? })` |
| edit fields | `memory_node_edit({ node_id, set_fields?, clear_fields?, title? })` |
| delete a node | `memory_node_delete({ node_id })` |
| add / edit edges | `memory_link_upsert({ source_node_id, links })` |
| delete an edge | `memory_link_delete({ source_node_id, target_node_id, relation, direction? })` |
| check compressible groups | `memory_compaction_candidates({ type, depth? })` |
| land a compression | `memory_compact_nodes({ type, child_ids, summary, fields? })` |
