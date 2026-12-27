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
[Step 0] Workflow Gate (Ask User):
         Workflow 1 (Bespoke SVG — Project 16 style → Channel 2)
         vs
         Workflow 2 (CharacterRig + Dress-Up — Project 13–14 style → Channel 1: Emotional Rural Family & Probashi Drama)
         vs
         Workflow 3 (Narration-Only Nostalgic Storybook — Project 21 style → Channel 3: `.agents/skills/channel-3-workflow/SKILL.md`)
         vs
         Workflow 5 (Standalone Bengali Horror Anthology — clean frame, zero subtitles → Channel 5: `.agents/skills/channel-5-workflow/SKILL.md`)
         (All share the upgraded Camera, Audio, Validator & QA backbone)
                                         │
                                         ▼
[Step 1] Story & Audio Director  ──► [Step 1.5] Story & Packaging Reviewer (`story-reviewer`)
         (Drafts script.txt +                   (Pre-TTS retention, show-don't-tell, dialect,
          youtube-meta.json)                    tone-lane & packaging audit BEFORE ElevenLabs)
                                         │
                                         ▼
         User Beat-Sheet & Script Checkpoint (Approval Gate)
                                         │
                                         ▼
         Stage 1 & 2 Audio (`prepare-audio.ts --stage cast` -> `--stage assemble`)
                                         │
[Step 2] Cast & World Artist             ▼
         (Cast.tsx [Workflow 1 or 2] + Backdrops.tsx + AmbientLife plan)
                                         │
[Step 3] Scene Animators (2–3 in Parallel, disjoint SceneXX.tsx files)
                                         │
[Step 4] Coordinator wires <ProjectVideo>.tsx + Root.tsx
                                         │
[Step 5] Independent QA Monitor (read-only visual/continuity audit)
         ──► Fix loop (if FAIL)
         ──► User Render Target Checkpoint (Remote Server 1 / Remote Server 2 / Local PC)
         ──► Final 1080p MP4 Render + Verification
                                         │
[Step 6] (Optional, when Shorts requested) YouTube Shorts Repurpose
         ──► Follow `.agents/skills/youtube-shorts/SKILL.md` (`ShortsShell` + `ShortsCaptions` + `shorts-qa.ts`)
```

---

## Role Definitions (`define_subagent` Blueprint)

Define only the roles needed for the current story via `define_subagent`:

### 1. `story-director` (Pre-Production & Audio Lock)
- **Tools:** `EnableWriteTools: true`
- **Owns:** `app-data/<project-id>/script.txt`, `app-data/<project-id>/cast-voices.json`, `app-data/<project-id>/youtube-meta.json`, `src/projects/<project-id>/storyData.ts`
- **Responsibilities:**
  1. **Voice Diversity Rotation (Anti-Repetition Rule):** Check the previous 2–3 projects' `script.txt`/`cast-voices.json` before casting so consecutive stories never recycle the exact same voice-preset combination (`sabbir_narrator + ratan + female + dokandar`). Mix unused native presets (`narrator`, `deep`, `shapla`, `morjina`, `gafur`, `jalil`, `nuru`, `malek`, `tomiz`, `elder_female`) with custom library entries (`deshi_man_01`, `deshi_girl_young`, `deshi_dadi_elder`, `deshi_youth_01`, `deshi_mother_01`, `deshi_uncle_elder`) plus subtle `pitchFactor`/`formantFactor`/`eqProfile` tuning in `app-data/<project-id>/cast-voices.json` (never use young female voices for elderly women!).
  2. **Pro Storytelling & YouTube Retention Craft (`script.txt`):**
     - **0:00–0:30 Cold-Open Hook & Open Loop:** Start in media res with immediate character dialogue/action within 3–5s, planting an unanswered curiosity question by ~0:30 (never start with multi-line narrator scene-setting).
     - **Show, Don't Tell (<= 18% Narrator Cap):** Never let `[narrator]` read physical actions, posture, or visible emotions out loud (move them to silent `[visual: ...]` or `# ...` stage notes + `[sfx: ...]` + `[pause: 0.6s–2.0s]`). Use J-cuts and sudden acoustic contrast.
     - **Dialect, Pan-Bengali Neutrality & Argument Clarity:** Keep `[narrator]` in clean standard Bangla while keeping village characters in consistent rural Bangla (never jump into formal Shadhu forms). **Kolkata + Bangladesh Neutrality (All Workflows):** Use **~80% universal Bengali names** (e.g. মিতা, অনির্বাণ, রিমি, রতন, সুমিত, অরুণ, নন্দিনী) and universal neutral vocabulary rather than single-country or religion-locked terms, keeping **~20% Bangladeshi names** (~1 in 5 characters). Add `[pause: 0.28s–0.45s]` breathing room in multi-speaker arguments.
     - **Tone Discipline & Earned Endings:** Workflow 2 defaults to **Emotional Rural Family & Probashi Drama** (avoid slapstick comedy whiplash, rushed *deus ex machina* rescues, or preachy closing narrator sermons).
     - **Expressive Rural Bangla + Acting Tags:** Use colloquial phonetic drawl (`ভাইইই—`, `রেএএ—`, `হাবইইল্লা রে` + interjections like `আরে বাপ রে বাপ`, `ধুর মিয়া`), ElevenLabs v4 acting & emotion/speed tags (`[panicking]`, `[scoffs]`, `[chuckles]`, `[whispers]`, `[sighs]`, `[sad]`, `[angry]`, `[tender]`, `[excited]`, `[speed: 0.90]`), `[sfx: slug | prompt | Xs | loop]`, and `[bgm: slug | instrumental mood prompt | 25s | loop]` cues. Normalize any stretched phonetic tokens in `storyData.ts` `SINGLE_WORD_FIXES` so captions stay clean.
  3. **Dry-Run Validation + Editorial Story Review (Zero API Cost, BEFORE TTS):**
     - Run `npx tsx scripts/validate-story.ts --project <project-id> [--target-min 12 --target-max 14]` to verify speaker coverage, gender/age mapping, and runtime.
     - Draft `app-data/<project-id>/youtube-meta.json` (`npx tsx scripts/review-story.ts --project <project-id> --init-meta`) and run the **`story-reviewer`** gate (`npx tsx scripts/review-story.ts --project <project-id> --lane drama` + `.agents/skills/story-reviewer/SKILL.md` editorial audit). Fix all narration leaks, dialect jumps, rushed endings, and packaging issues **before** calling ElevenLabs TTS.
  4. **Stage 1 (Per-Character Voiceovers First):** *(Only after User Beat-Sheet & Script Approval)* Run `npx tsx scripts/prepare-audio.ts --project <project-id> --stage cast` (never read or print `.env`) to generate isolated character stems & `voices/<speaker>-all.mp3` reels. Verify every character matches their gender, age, and emotion.
  5. **Stage 2 (Cinematic Full Story Assembly):** Run `npx tsx scripts/prepare-audio.ts --project <project-id> --stage assemble` to master the full `-16 LUFS` `voiceover.mp3`, transcribe via Scribe v3, extract RMS envelope, and generate SFX + BGM stems. *(Applies to new stories `Project16+` only; never regenerate existing `Project1`–`Project15`.)*
  6. Read `src/projects/<project-id>/data/transcript.json`, `sfx-cues.json`, `bgm-cues.json` (if present), and `app-data/<project-id>/voice-segments.json`.
  7. Author `src/projects/<project-id>/storyData.ts` exporting `FPS` (`24` for >4 min stories), `TOTAL_DURATION_SEC`, `TOTAL_FRAMES`, `SCENE_TIMES`, `SCENE_FRAMES`, `CAPTION_CHUNKS` (via `buildCaptionChunks`), `SPEAKER_STYLES`, and `getCharacterMouth` (via `getEnvelopeMouthActivity`).
  8. Return a **Scene Beat Sheet + Cast Visual & Voice Spec** (scene index, time range, location, cast, per-character bespoke visual & age/proportion notes, voice preset + gender/age mapping, emotional/retention arc, sound motifs, physical-contact cues, `AmbientSceneLayer` setting/mood, and SFX/BGM cue times).
- **Mandatory Coordinator Gate:** Present the Story Review summary + Scene Beat Sheet to the **user** and wait for approval (before spending ElevenLabs TTS credits or launching Step 2).

### 2. `world-artist` (Characters, Props & Backdrops — Workflow 1 or Workflow 2)
- **Tools:** `EnableWriteTools: true`
- **Owns:** `src/projects/<project-id>/components/Cast.tsx`, `src/projects/<project-id>/components/Backdrops.tsx`, and any custom VFX/prop file (`*Vfx.tsx`)
- **Reads:** Approved Beat Sheet + selected Workflow (`1` or `2`) + `.agents/skills/bangla-2d-cartoon/SKILL.md`
- **Responsibilities:**
  1. **Implement `Cast.tsx` According to the Selected Workflow:**
     - **If Workflow 1 (`bespoke` — `Project16` style):** Hand-craft 100% bespoke SVG characters driven **only** by `useCharacterMotion()` (`src/lib/useCharacterMotion.ts`, NO `CharacterRig`), with unique faces, 4-fingered hands with thumbs, natural `threeQuarter` (default), `sideWalk`/`sideRun`, `seated` (bent knees), and `kneel` poses, `footAnchorY = 0`, **hip-pivot (`hipY`) torso rotation**, and **neck-pivot (`neckY`) head rotation nested inside the torso** so heads/necks never detach during leans or tilts.
     - **If Workflow 2 (`rig` — `Project13–14` style):** Wrap `CharacterRig` (`src/components/Characters.tsx`) in `Cast.tsx` using `CHARACTER_BASE_SCALES`, `groundYFor()`, and `useRigTransforms()` (reference: `src/projects/project-14/components/Cast.tsx`), adding story-specific layered dress-up, outfits, handheld props locked to `leftWrist`/`rightWrist`, and custom animal characters.
     - **If Workflow 3 (`narration-storybook` — `Project21` style → Channel 3):** Follow `.agents/skills/channel-3-workflow/SKILL.md` — wrap `CharacterRig` cleanly with clean faces (no draped/chin overlays or face tear-dots), set `mouthOpen={0}` on all characters, keep standing acting calm/script-synced, build enriched living backdrops, and render `InfoBadge` in a fixed overlay outside `<CameraShotRig>`.
     - **If Workflow 5 (`horror-anthology` — clean-frame standalone horror → Channel 5):** Follow `.agents/skills/channel-5-workflow/SKILL.md` — omit `<BanglaSubtitle>` and `<InfoBadge>`, hand-craft bespoke semi-realistic 5.5–7 head SVG cast with 5-fingered hands & discrete visemes (zero `CharacterRig`), paint outline-free dark night backdrops, stage feathered headlight beams/wipers/fog/heavy dark vignette/delayed silhouette ghost reveals, reuse 6–7 vehicle camera angles, and cut every `5–8s` with hard cuts + quick dip-to-black on act changes.
  2. Build multi-layer SVG backdrops in `Backdrops.tsx` using `<ParallaxLayer depth={0.35|1.0|1.35}>` (`#0f172a` `4–4.5px` furniture outlines, `y = 690–700` ground horizon, ground contact shadows, location color continuity, multi-part props with distinct fingers/details, and `charredBase` fire placements).
  3. Provide an exact `AmbientSceneLayer` map (`setting`, `mood`, `wallY`, `groundY`, `lampPos`, `fanPos`, `steamPos`) for each location so Scene Animators use consistent coordinates.

### 3. `scene-animator` (Parallel Production — Invoke 2–3 Workers)
- **Tools:** `EnableWriteTools: true`
- **Owns:** **Only** its assigned `src/projects/<project-id>/scenes/SceneXX.tsx` slice (e.g. Worker A: `Scene01–04`, Worker B: `Scene05–08`). **Hard rule:** Never edit `storyData.ts`, `Cast.tsx`, `Backdrops.tsx`, `src/components/*`, or `src/Root.tsx`.
- **Reads:** `storyData.ts`, `Cast.tsx`, `Backdrops.tsx`, `voice-segments.json`, `sfx-cues.json`, and `.agents/skills/bangla-2d-cartoon/SKILL.md`.
- **Responsibilities:**
  1. Sequence dynamic `CameraShotRig` + `computeFocusPan()` cuts every **3–5.4s** (wide `1.0–1.15`, two-shot `1.45–1.65`, tight close-up `1.85–2.08`), using rule-of-thirds look-room (`screenTargetX`: `~700` or `~1220` when facing left/right), per-shot `easing` (`"smooth"` dolly, `"linear"` pan/follow, `"snap"` crash-zoom), subtle Dutch tilt (`fromRollDeg`/`toRollDeg` on shocks), `ParallaxLayer` (`depth={0.35}` sky/far BG, `depth={1.35}` OTS/foreground silhouettes with optional `blurPx`), `handheldIntensity`, and `shakeEvents` on impacts.
  2. Drive expressive acting (`pose`: default `"threeQuarter"` facing conversation partner, `"seated"` on chairs/benches, `"sideWalk"`/`"sideRun"`, `"kneel"` — never mugshot front-facing lineups; plus `gesture`, `expression`, `headTilt`, `lookX`/`lookY`, `tears`, `sweatDrop`, `mouthOpen`), obeying the **180-degree eyeline rule**, **no twin acting** (never identical `gesture` + `expression` + `bodyLean` on paired characters), and **exact physical-contact spacing** (`holdHandRight/Left` `~152*scale`, `comfortReach/reachLeft` `~125*scale`, `hugRight/Left` `~95*scale`).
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
  - [ ] **Cast Art & Rig Integrity (Workflow 1 vs Workflow 2):**
    - *Workflow 1 (`bespoke`):* Confirm `Cast.tsx` does NOT wrap `CharacterRig`, uses `useCharacterMotion()` only, draws distinct faces + 4-fingered hands, uses natural 3/4 & bent-knee `seated` poses, and keeps **heads/necks seamlessly anchored to shoulders** under `bodyLean`/`headTilt` (no floating/detached heads!).
    - *Workflow 2 (`rig`):* Confirm `Cast.tsx` wraps `CharacterRig` cleanly with `useRigTransforms()` so layered dress-up, outfits, and wrist-held props stay pixel-locked across `bodyLean`, `headTilt`, `flip`, and `walkPhase`, without mugshot rows.
  - [ ] **Two-Arm Separation:** Both arms/hands visible and distinct; never merged at `x = 0` or hidden behind torso/head.
  - [ ] **Physical Contact Sync:** Hand-holding, patting, and hugging frames match narration cues with real contact (no reaching into empty air).
  - [ ] **No Twin Acting & True Fear/Sadness:** Paired characters never mirror identical `gesture + expression + bodyLean`.
  - [ ] **Subtitle Clearance:** No important props or walking `StrayCat`/`StrayDog` below `y = 780`.
  - [ ] **Lighting & Fire Rules:** No floating flames without `charredBase`, consistent location palette, reactive `rimLightColor`.
  - [ ] **AmbientLife Fit:** `AmbientSceneLayer` matches scene mood/setting and avoids distracting walkers on tight close-ups.
  - [ ] **12-Principle Motion Check:** Sudden jumps/drops/slams include `computeAnticipation` wind-up, `computeSquashStretch` on impact, `followThroughLag` settle, parabolic `computeArcPosition` on thrown/dropped props, `SpeedLines` on fast dashes, and brief still holds on emotional peak poses.
- **Output:** Concise `PASS` or `FAIL` report listing exact `SceneXX.tsx` + frame/beat + required fix, plus **Top 3 Motion/Acting Upgrades** when any beat feels stiff. Coordinator dispatches fixes only to the owning `scene-animator` (or `world-artist`) and re-runs `batch-stills.ts` before proceeding.
- **Mandatory Render Target Gate:** Once QA passes, **ALWAYS ask the user** whether to run the final 1080p render on **Remote Server 1**, **Remote Server 2**, or **Local PC** (`scripts/remote-render.ts --server 1|2` if configured locally, or `scripts/render-video.ts` locally — saving **Workflow 2 (`rig`) → Channel 1** under `output/Channel-1/<project-id>.mp4`, **Workflow 1 (`bespoke`) → Channel 2** under `output/Channel-2/<project-id>.mp4`, **Workflow 3 (`narration-storybook`) → Channel 3** under `output/Channel-3/<project-id>.mp4`, and **Workflow 5 (`horror-anthology`) → Channel 5** under `output/Channel-5/<project-id>.mp4`).
