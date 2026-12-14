---
name: story-reviewer
description: Editorial, retention, and YouTube packaging reviewer for Golper Choshma 2D Bangla stories and Shorts. Activate before generating ElevenLabs voiceovers, when the user pastes a draft script, asks to review a story/project/Short/title/description, or during the story-pipeline pre-TTS review gate.
---

# Golper Choshma — Story, Retention & Packaging Reviewer

Review every story script, Shorts cut, and YouTube metadata package **before** spending ElevenLabs TTS credits or rendering video.

**Primary Channel Lane (Workflow 2 → Channel 1):** Emotional Rural Family & Probashi Moral Drama (`--lane drama`). Flag any slapstick comedy whiplash unless the user explicitly requested a separate comedy episode (`--lane comedy`).

---

## Step 0 — Run the Automated Pre-Check (When Reviewing a Project)

When reviewing an existing `app-data/<project-id>/` project, run the zero-API linter first:

```bash
npx tsx scripts/review-story.ts --project <project-id> --lane drama
```

To scaffold a clean `app-data/<project-id>/youtube-meta.json` packaging template if missing:

```bash
npx tsx scripts/review-story.ts --project <project-id> --init-meta
```

*(If the user pasted a raw draft script in chat instead of a project folder, apply all 5 editorial pillars below directly line-by-line.)*

---

## The 5 Editorial Pillars

### 1. Kill "Book Reading" Narration (Show, Don't Tell)
- **Narrator Budget:** Keep `[narrator]` (and any character acting as retrospective narrator) to **≤ 18% of total spoken words** (and never 3+ narrator lines in a row without dialogue or SFX).
- **Cut Unspoken Stage Directions:** Never let `[narrator]` read physical actions, body posture, wardrobe, or visible tears out loud (e.g., *"হাঁটু গেড়ে বইসা পা জড়াইয়া ধরলো"*, *"পিঠে ভারী স্কুলব্যাগ নিয়ে..."*, *"কোমরের চাকা ঘুরতাছে..."*).
- **Convert, Don't Delete the Visual Idea:** Move the visual cue into a silent stage comment (`[visual: ...]` or `# ...`, both ignored by TTS) and pair it with `[sfx: ...]` + `[pause: 0.6s–1.4s]` so the 2D animation and voice actors carry the beat.
- **Cold-Open Rule (0:00–0:30):** Scene 1 must open directly inside high-stakes dialogue or action within **3–5 seconds**—never with a multi-sentence narrator landscape warm-up.

### 2. Speaker Clarity, Dialect Consistency & Pan-Bengali Neutrality
- **Kolkata + Bangladesh Neutrality (All Workflows):** For stories targeting both Bengals, use **~80% universal Bengali names** (e.g., মিতা, অনির্বাণ, রিমি, রতন, সুমিত, অরুণ, নন্দিনী) and universal Bengali vocabulary instead of overly single-country names (e.g., সালমা, জাহিদ, রফিক) or religion/region-locked terms, keeping **~20% Bangladeshi names** (~1 in 5 named characters).
- **Strict Register Split:**
  - `[narrator]`: Always clean, natural standard Cholito Bangla. Never mix rural phonetic slang (`কইরা`, `হইয়া`, `থিকা`) into `[narrator]`.
  - Village characters: Consistent authentic rural Bangla throughout (`কইরা`, `হইয়া`, `আইসা`, `যাইবো`, `থিকা`, `ক্যান`). Never jump abruptly into formal Shadhu/literary verb endings (`করিল`, `হইল`, `বলিল`, `তাহার`) or stiff textbook phrasing mid-scene.
- **Argument Breathing Room:** Whenever 3+ characters argue in rapid succession, verify:
  - Distinct voice presets in `cast-voices.json` (never two similar voices arguing back-to-back).
  - Micro-pauses (`[pause: 0.25s–0.45s]`) or reaction `[sfx: ...]` between turns so viewers never lose track of who is speaking—saving `[pause: 0.08s–0.12s]` strictly for deliberate interruptions.
  - Every spoken line has an explicit `[speaker]` tag (never rely on silent fallback to `narrator`).

### 3. Tone Discipline & Earned Endings
- **Zero Tone Whiplash:** For Workflow-2 Emotional Rural Family & Probashi Drama, ban slapstick cartoon cues (`comic-boing`, `comic-twang`, `slide-whistle`, toilet/smelly-sock gags) that break emotional immersion and confuse YouTube's viewer profile.
- **No Rushed *Deus Ex Machina*:** If a character collapses or hits rock bottom, let the emotional consequence breathe across scenes—never summon a convenient savior (Magistrate/rich relative driving by 20 seconds later) to resolve the conflict instantly.
- **No Preachy Sermons:** Cut 20–30 second `[narrator]` moral lectures at the end. End on a sharp visual image, a quiet line of earned dialogue, or an acoustic motif (`[pause: 1.5s]` + fade).

### 4. Conflict-Only YouTube Shorts (Never Spoil the Ending)
- **Strict Anti-Spoiler Rule:** NEVER cut a Short from the climax, apology, or happy resolution (typically the final `25–30%` of the runtime). Viewers who see the happy ending have zero reason to click the full episode or subscribe.
- **Only Cut:**
  1. The **inciting conflict** (the slap, false accusation, eviction, humiliation, betrayal).
  2. A **high-tension mid-story confrontation** ending right on an unanswered turn or vow.
- **Funnel Rule:** Every Short (`25–58s`) must stop on a cliffhanger, pair with a curiosity `hookHeadline` at frame 0, and remind the uploader to link the full long-form video via YouTube's **Related Video** field.

### 5. Clean YouTube Packaging (`app-data/<project-id>/youtube-meta.json`)
Enforce this exact structure for every upload:
- **Title:** Clean, curiosity-driven Bangla hook under ~85 characters, with **at most one** clean pipe tag at the end (` | Bangla Cartoon`). Never cram unspaced pipes or English keyword spam (`|Cartoon |Village Comedy`).
- **Description (`synopsisBn`):** Lead with **4–5 compelling lines in Bangla** teasing the story's core conflict (without spoiling the ending). Keep any channel boilerplate minimal and at the very bottom—never dump an English SEO wall at the top.
- **Hashtags (`hashtags`):** Strictly **3–5** relevant tags (`#BanglaGolpo`, `#BanglaAnimation`, `#BanglaMoralStory`, `#GolperChoshma`, plus at most 1 story-specific Bangla/Probashi tag). Zero off-topic or misspelled English tags.
- **End-Screen Funnel (`relatedNextVideo`):** Always specify the next recommended story on **Golper Choshma** for the final 15–20s YouTube End Screen so returning-viewer rate compounds.

---

## Required Review Output Format

Present every review concisely in this structure:

1. **Verdict & Scorecard (`PASS` / `NEEDS REVISION` / `FAIL`)**
   - Narrator % vs Dialogue % | Visual-Leak Count | Dialect Consistency | Tone Alignment | Hook & Ending Score
2. **Line-by-Line "Show, Don't Tell" & Dialogue Fixes**
   - Exact line numbers / quotes → what to **CUT**, **CONVERT to `[visual: ...]` + `[sfx: ...]`**, or **SPLIT / PAUSE** for speaker clarity.
3. **Pacing, Tension & Ending Critique**
   - Flag any slow intro, rushed rescue/karma, or preachy ending sermon, with concrete scene-level fixes.
4. **Conflict-Only Shorts Candidates (Top 2–3)**
   - Start/end beats from the **conflict/cliffhanger** zone only (explicitly noting what ending scenes are banned from clipping) + frame-0 Bangla hook headline.
5. **YouTube Packaging Block (`youtube-meta.json` ready)**
   - Clean Title, 4–5 line Bangla Synopsis, 3–5 Hashtags, and End-Screen Next-Video recommendation.
6. **Next Step**
   - Offer the tightened `script.txt` revision for user approval **before** running `prepare-audio.ts --stage cast`.
