---
name: story-pipeline
description: 4-role multi-agent production pipeline (Coordinator + Story/Audio Director, Cast & World Artist, parallel Scene Animators, and independent QA Monitor) for building full 2D Bangla/English cartoon stories in this studio. Activate whenever starting a new multi-scene story project (e.g. Project3, Project4) rather than small single-file edits.
---

# 4-Role Story Production Pipeline

Use this pipeline whenever creating a full multi-scene story in `src/projects/<project-id>/`. For small single-file bugfixes or tweaks, work directly as a single agent without spawning subagents.

The **Main Agent** acts as **Coordinator**:
- Owns user communication, checkpoints, `src/projects/<project-id>/<ProjectVideo>.tsx`, and `src/Root.tsx`.
- Never delegates two write-enabled subagents to the same file at the same time.
- Verifies every handoff file exists and type-checks before starting the next phase.
- If any shared workflow or studio files (`.agents/`, `scripts/`, `src/components/`, `src/lib/`) are modified during production, runs the **Workflow Change Auto-Push** rule in `.agents/AGENTS.md` (type-check, stage only those paths, commit, and push to the active branch).

---

## Pipeline Overview & Stage Gates

```text
[Step 1] Story & Audio Director  ──► User Beat-Sheet Checkpoint (Approval Gate)
                                         │
[Step 2] Cast & World Artist             ▼
         (Cast.tsx + Backdrops.tsx + AmbientLife plan)
                                         │
[Step 3] Scene Animators (2–3 in Parallel, disjoint SceneXX.tsx files)
                                         │
[Step 4] Coordinator wires <ProjectVideo>.tsx + Root.tsx
                                         │
[Step 5] Independent QA Monitor (read-only visual/continuity audit)
         ──► Fix loop (if FAIL)
         ──► User Render Target Checkpoint (Remote Server 1 / Remote Server 2 / Local PC)
         ──► Final 1080p MP4 Render + Verification
```

---

## Role Definitions (`define_subagent` Blueprint)

Define only the roles needed for the current story via `define_subagent`:

### 1. `story-director` (Pre-Production & Audio Lock)
- **Tools:** `EnableWriteTools: true`
- **Owns:** `app-data/<project-id>/script.txt`, `src/projects/<project-id>/storyData.ts`
- **Responsibilities:**
  1. Enhance the raw story/idea into expressive colloquial dialogue with native Bangladeshi voice tags (`[narrator]`, `[male]`/`[kalam]`, `[young]`/`[habul]`, `[elder]`/`[rohim]`, `[villain]`/`[matobbor]`, `[kashem]`/`[barek]`, `[deep]`/`[mokhles]`, `[tomiz]`, `[dokandar]`, `[female]`, `[ghost]`), rural phonetic drawl (`ভাইইই—`, `রেএএ—`, `হাবইইল্লা রে` + interjections like `আরে বাপ রে বাপ`, `ধুর মিয়া`), ElevenLabs v4 expression tags (`[panicking]`, `[scoffs]`, `[chuckles]`, `[whispers]`, `[sighs]`, `[excited]`), and `[sfx: slug | prompt | Xs | loop]` cues. Normalize any stretched phonetic tokens in `storyData.ts` `SINGLE_WORD_FIXES` so captions stay clean.
  2. Run `npx tsx scripts/prepare-audio.ts --project <project-id>` (never read or print `.env`).
  3. Read `src/projects/<project-id>/data/transcript.json`, `sfx-cues.json`, and `app-data/<project-id>/voice-segments.json`.
  4. Author `src/projects/<project-id>/storyData.ts` exporting `FPS` (`24` for >4 min stories), `TOTAL_DURATION_SEC`, `TOTAL_FRAMES`, `SCENE_TIMES`, `SCENE_FRAMES`, `CAPTION_CHUNKS` (via `buildCaptionChunks`), `SPEAKER_STYLES`, and `getCharacterMouth` (via `getEnvelopeMouthActivity`).
  5. Return a **Scene Beat Sheet** (scene index, time range, location, cast, emotional arc, physical-contact cues, `AmbientSceneLayer` setting/mood, and SFX cue times).
- **Mandatory Coordinator Gate:** Present the Scene Beat Sheet to the **user** and wait for approval (this acts as the studio's storyboard/animatic checkpoint) before launching Step 2.

### 2. `world-artist` (Characters, Props & Backdrops)
- **Tools:** `EnableWriteTools: true`
- **Owns:** `src/projects/<project-id>/components/Cast.tsx`, `src/projects/<project-id>/components/Backdrops.tsx`, and any custom VFX/prop file (`*Vfx.tsx`)
- **Reads:** Approved Beat Sheet + `.agents/skills/bangla-2d-cartoon/SKILL.md`
- **Responsibilities:**
  1. Build every cast wrapper in `Cast.tsx` via `resolveCharacterAppearance("<archetype>")` + layered dress-up details (`collarStyle`, `vest`, `belt`, `badge`, `watch`, `shawl`, `hat`, `bindi`, `earrings`, `schoolBackpack`).
  2. Build multi-layer SVG backdrops in `Backdrops.tsx` (`#0f172a` `4–4.5px` furniture outlines, `y = 690–700` ground horizon, ground contact shadows, location color continuity, multi-part props with distinct fingers/details, and `charredBase` fire placements).
  3. Provide an exact `AmbientSceneLayer` map (`setting`, `mood`, `wallY`, `groundY`, `lampPos`, `fanPos`, `steamPos`) for each location so Scene Animators use consistent coordinates.

### 3. `scene-animator` (Parallel Production — Invoke 2–3 Workers)
- **Tools:** `EnableWriteTools: true`
- **Owns:** **Only** its assigned `src/projects/<project-id>/scenes/SceneXX.tsx` slice (e.g. Worker A: `Scene01–04`, Worker B: `Scene05–08`). **Hard rule:** Never edit `storyData.ts`, `Cast.tsx`, `Backdrops.tsx`, `src/components/*`, or `src/Root.tsx`.
- **Reads:** `storyData.ts`, `Cast.tsx`, `Backdrops.tsx`, `voice-segments.json`, `sfx-cues.json`, and `.agents/skills/bangla-2d-cartoon/SKILL.md`.
- **Responsibilities:**
  1. Sequence dynamic `CameraShotRig` + `computeFocusPan()` cuts every **3–6s** (wide `1.0–1.15`, two-shot `1.45–1.65`, tight close-up `1.85–2.08`), using `handheldIntensity` and `shakeEvents` on impacts.
  2. Drive expressive acting (`gesture`, `expression`, `headTilt`, `lookX`/`lookY`, `tears`, `sweatDrop`, `mouthOpen`), obeying the **180-degree eyeline rule**, **no twin acting** (never identical `gesture` + `expression` + `bodyLean` on paired characters), and **exact physical-contact spacing** (`holdHandRight/Left` `~152*scale`, `comfortReach/reachLeft` `~125*scale`, `hugRight/Left` `~95*scale`).
  3. Mount `<AmbientSceneLayer>` behind foreground actors with `scatterAtFrames` synced to loud SFX frames and `cameraZoom` passed for close-up suppression.
  4. Use mutually exclusive phase conditions (no cross-fade ghosting) and keep focal props above `y ≈ 780`.

### 4. `qa-monitor` (Independent Continuity & Visual Critic)
- **Tools:** `EnableWriteTools: false` (strictly read-only reviewer so it never silently patches scenes without logging findings).
- **Owns:** Nothing (read-only audit).
- **Inputs (provided by Coordinator after running `npx tsc --noEmit` and `npx tsx scripts/batch-stills.ts --comp <ProjectId>`):**
  - `output/<comp>-pre-qa-sheet.png`
  - `output/<comp>-action-beats-qa.png`
  - Relevant `SceneXX.tsx` files
- **QA Rubric (must verify every item against `.agents/skills/bangla-2d-cartoon/SKILL.md`):**
  - [ ] **Two-Arm Separation:** Both arms/hands visible and distinct; never merged at `x = 0` or hidden behind torso/head.
  - [ ] **Physical Contact Sync:** Hand-holding, patting, and hugging frames match narration cues with real contact (no reaching into empty air).
  - [ ] **No Twin Acting & True Fear/Sadness:** Paired characters never mirror identical `gesture + expression + bodyLean`.
  - [ ] **Subtitle Clearance:** No important props or walking `StrayCat`/`StrayDog` below `y = 780`.
  - [ ] **Lighting & Fire Rules:** No floating flames without `charredBase`, consistent location palette, reactive `rimLightColor`.
  - [ ] **AmbientLife Fit:** `AmbientSceneLayer` matches scene mood/setting and avoids distracting walkers on tight close-ups.
  - [ ] **12-Principle Motion Check:** Sudden jumps/drops/slams include `computeAnticipation` wind-up, `computeSquashStretch` on impact, `followThroughLag` settle, parabolic `computeArcPosition` on thrown/dropped props, `SpeedLines` on fast dashes, and brief still holds on emotional peak poses.
- **Output:** Concise `PASS` or `FAIL` report listing exact `SceneXX.tsx` + frame/beat + required fix, plus **Top 3 Motion/Acting Upgrades** when any beat feels stiff. Coordinator dispatches fixes only to the owning `scene-animator` (or `world-artist`) and re-runs `batch-stills.ts` before proceeding.
- **Mandatory Render Target Gate:** Once QA passes, **ALWAYS ask the user** whether to run the final 1080p render on **Remote Server 1**, **Remote Server 2**, or **Local PC** (`scripts/remote-render.ts --server 1|2` if configured locally, or `scripts/render-video.ts` locally).
