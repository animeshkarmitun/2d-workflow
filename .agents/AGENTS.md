# 2D Story Animation Studio — Project Workflow & Agent Guide

This workspace builds **16:9 (`1920×1080`, 30 fps)** (or `9:16` Shorts if requested) **2D vector story animations** in **Remotion (React + TypeScript)** synced to **ElevenLabs** audio & sound effects.

---

## Directory Layout

- `app-data/<project-id>/` — Input assets per story (`.txt`/`.docx` script + optional pre-recorded audio `.mp3`/`.mpeg`/`.wav`).
- `scripts/generate-voice.ts` — Generates multi-voice Bangla/English voiceover (`app-data/<project-id>/voiceover.mp3` + `voice-segments.json`) from a `.txt`/`.docx` script using ElevenLabs **`eleven_v4`** (`languageCode: "bn"` or `"en"`). For Bangla (`--lang bn`), uses **native Bangladeshi Voice Library presets** with low comedic stability (`0.22–0.32`) and per-character pitch shaping (`pitchFactor`), automatically stripping `[sfx: ...]` tags.
- `scripts/generate-sfx.ts` — Generates storyline sound effects via ElevenLabs **`eleven_text_to_sound_v3`** into `public/audio/sfx-<name>.mp3` (skipping already cached files). Supports both script-scan mode (`--project <id>` reading `[sfx: ...]` tags and writing `src/projects/<id>/data/sfx-cues.json`) and single-cue mode (`--name <slug> --prompt "..." --duration 3.5 [--loop]`).
- `scripts/prepare-audio.ts` — If no audio exists in `app-data/<project-id>/`, automatically calls `generate-voice.ts`; converts audio to `public/audio/<project-id>/voiceover.mp3`, runs ElevenLabs **Scribe v3** (`scribe_v3`) word-level transcription (`src/projects/<project-id>/data/transcript.json`), extracts 30 fps RMS amplitude (`src/projects/<project-id>/data/audio-envelope.json`), caches shared SFX, and runs `generate-sfx.ts` for any `[sfx: ...]` tags in the script.
- `scripts/render-video.ts` — Runs `tsc --noEmit`, automatically runs `batch-stills.ts` if the composition's `*-action-beats-qa.png` sheet is missing or stale (unless `--skip-qa` or `--frames` is passed), avoids Windows file-lock collisions on existing `.mp4` files, renders via Remotion (`--concurrency=12`, `--gl=angle`, `--x264-preset=faster`, optional `--frames start-end` range QA), and generates a `4×3` QA contact sheet (`*-contact-sheet.png`) using FFmpeg.
- `scripts/batch-stills.ts` — Bundles once and renders both a 12-frame overview sheet (`output/<comp>-pre-qa-sheet.png`) AND an automatic physical-action QA sheet (`output/<comp>-action-beats-qa.png` via `find-action-beats.ts`) using a single shared Chrome instance in seconds.
- `scripts/find-action-beats.ts` — Scans `app-data/<project-id>/voice-segments.json` for physical-action cues (holding hands, hugging, stroking head, kneeling, dropping/picking up props) and prints exact timestamps + `--frames` for `batch-stills.ts`.
- `scripts/lib/` — Shared `ffmpeg.ts`, `audio-utils.ts`, and `script-parser.ts`.
- `public/fonts/` — Offline local Bangla fonts (`HindSiliguri-Regular.ttf`, `SemiBold.ttf`, `Bold.ttf`).
- `public/audio/` — Shared `sfx-*.mp3` files and per-project `<project-id>/voiceover.mp3`.
- `src/lib/captions.ts` — Reusable `buildCaptionChunks()` (orphan-free) and `getEnvelopeMouthActivity()` (RMS lip-sync).
- `src/components/` — Reusable building blocks:
  - `StoryShell.tsx` — Loads local `Hind Siliguri` `@font-face` + `delayRender` cleanly.
  - `Characters.tsx` — Universal `CharacterRig` + `CHARACTER_ARCHETYPES` / `resolveCharacterAppearance()` (`richBusinessman`, `poorYouth`, `schoolStudent`, `mother`, `sickMother`, `securityGuard`, `elderWorker`, `worker`, `firefighter`, `modernYouth`) with layered dress-up details (`collarStyle`, `vest`, `belt`, `badge`, `watch`, `shawl`, `schoolBackpack`, `bindi`, `earrings`, `hat`: `cap` | `tupi` | `helmet`) and presets (`SonCharacter`, `FatherCharacter`, `GhostWomanCharacter`, `ChildSonCharacter`), supporting `lookX`/`lookY`, `headTilt`, `bodyLean`, `gesture` (`idle`, `plead`, `handOnHeart`, `coverFace`, `comfortReach`, `reachLeft`, `holdHandRight`, `holdHandLeft`, `waveOff`, `cough`, `hugLeft`, `hugRight`), `expression` (`neutral`, `angry`, `sad`, `shocked`, `crying`, `gentle`, `creepy`, `sick`, `ashamed`, `relieved`), auto-blinking, subtle breathing, emotion-aware RMS mouth-sync, `tears`, `tremble`, `sweatDrop`, and `pose` (`front`, `sideWalk`, `sideRun`, `kneel`).
  - `Atmosphere.tsx` — `RainOverlay`, `LightningFlash`, `PuddleRipples`, `DustMotes`, `CinematicVignette`, `FirelightPulse`, `DramaticSpotlight`.
  - `AmbientLife.tsx` — Situation-aware living background components (`FlyingBirds` with SFX-reactive `scatterAtFrame`, `DriftingClouds`, `SwayingTree`, `WindLeaves`, `StrayCat`, `StrayDog`, `LampMoths`, `Fireflies`, `CeilingFan`, `SteamWisps`, and `AmbientSceneLayer`).
  - `CameraRig.tsx` — Declarative `CameraRig` (`zoom`, `panX`, `panY`, `handheldIntensity`, `shakeEvents`) + `CameraShotRig` and `computeFocusPan()` for multi-cut shot sequencing with border-safe close-ups.
  - `BanglaSubtitle.tsx` — Bottom caption pill accepting `chunks` + `speakerStyles`.
- `src/projects/<project-id>/` — Isolated per-story data, scenes, and root component (`Project1` stays intact when adding `Project2`).
- `src/Root.tsx` — Registers each project's `<Composition>` (`Project1`, `Project2`, etc.).
- `output/` — Rendered `.mp4` videos and `*-contact-sheet.png` QA sheets.

---

## Standard Workflow for Any New Script

> **Multi-Agent Production Mode:** For any new full multi-scene story (`Project3`, `Project4`, etc.), activate the **`story-pipeline`** skill (`.agents/skills/story-pipeline/SKILL.md`) and follow its 4-role pipeline (`story-director` + Beat-Sheet user approval → `world-artist` → parallel `scene-animator` workers → read-only `qa-monitor` before final 1080p render). Keep quick single-file fixes single-agent.

1. **Create `app-data/<project-id>/` and Inspect Inputs**
   - Put the story in `app-data/<project-id>/script.txt` (or `.docx`).
   - **Script-only mode (no audio file):** Format lines with optional speaker tags and `[sfx: ...]` cues so `generate-voice.ts` assigns distinct voices and `generate-sfx.ts` creates/caches all storyline sounds automatically (supports ElevenLabs v4 audio tags like `[whispers]`, `[sighs]`):
     ```text
     [sfx: rain-night | Heavy rain outside a village house at night | 15s | loop]
     [narrator] গভীর রাত। বাইরে মুষলধারে বৃষ্টি হচ্ছে।
     [male] কে? কে ওখানে? [sfx: door-creak | Old wooden door creaking open slowly | 2.5s]
     [ghost] [whispers] কীরে রহিম...
     ```
     Supported speaker tags (native Bangladeshi voices in `VOICE_PRESETS`):
     - Generic: `narrator` (Towhidul), `deep`/`master` (Imran), `elder` (Nayeem, -4% pitch), `male` (Kupjoler Manush Rural), `young`/`bablu` (Binod, +5% pitch), `female` (Farzana), `ghost` (Jahanara), `villain` (Rakib, -7% pitch), `kashem` (Tarikur Nasal, +3% pitch).
     - Rural Comedy Roles: `kalam`, `habul`, `rohim`, `matobbor`, `barek`, `mokhles`, `tomiz`, `dokandar`.
     - **Rural Taan / Dialect Style (Mandatory for Bangla Stories):** Write expressive colloquial rural Bangla with phonetic vowel drawls (`ভাইইই—`, `রেএএ—`, `হাবইইল্লা রে`), rural interjections (`আরে বাপ রে বাপ`, `ধুর মিয়া`, `হুঁ, হুনছস নি?`), and ElevenLabs v4 acting tags (`[panicking]`, `[scoffs]`, `[chuckles]`, `[sighs]`, `[whispers]`, `[excited]`) so lines avoid stiff urban newsreader delivery. Normalize any stretched drawl tokens back to standard Bangla spelling in `storyData.ts` `SINGLE_WORD_FIXES` for clean captions.
     Supported SFX tag formats: `[sfx: short description]` or `[sfx: slug-name | detailed prompt | 3.5s | loop]`. You can also generate an ad-hoc SFX anytime with `npx tsx scripts/generate-sfx.ts --name <slug> --prompt "..." --duration 3.0`.
   - Run:
     ```bash
     npx tsx scripts/prepare-audio.ts --project <project-id>
     ```
     *(Pass `--force-voice` if updating an existing project's script/audio; pass `--lang en` for English.)*
   - **Secret Safety:** `ELEVENLABS_API_KEY` lives in `.env` (loaded via `import "dotenv/config"`). Never `cat`, print, or commit `.env`. Run `npx -y @elevenlabs/cli@latest onboard check --written --env-path .env` if auth verification is needed.

2. **Create `src/projects/<project-id>/` (Never Overwrite Previous Projects)**
   - Read `src/projects/<project-id>/data/transcript.json`, `sfx-cues.json` (if `[sfx: ...]` tags were used), and `app-data/<project-id>/voice-segments.json` (if TTS-generated).
   - Create `src/projects/<project-id>/storyData.ts` importing `buildCaptionChunks` and `getEnvelopeMouthActivity` from `../../lib/captions`.
   - Build scenes in `src/projects/<project-id>/scenes/` reusing `StoryShell`, `CharacterRig` (or presets), `Atmosphere`, `CameraRig`, and `BanglaSubtitle`.
   - Create `src/projects/<project-id>/<ProjectVideo>.tsx` wiring `staticFile("audio/<project-id>/voiceover.mp3")`, SFX tracks from `public/audio/sfx-*.mp3` (auto-generated from `[sfx: ...]` tags or via `npx tsx scripts/generate-sfx.ts`), scenes, and subtitles.
   - Register `<Composition id="<ProjectId>" ... />` in `src/Root.tsx`.

3. **Scene & Visual Quality Rules (Mandatory Directing Standards)**
   - **No Cross-Fade Bleed:** Render sub-phases with mutually exclusive conditions (or fade out the outgoing layer before mounting the incoming layer) so characters never ghost behind overlays.
   - **Dynamic Camera Cuts (Max 4–6s Hold):** Never hold the same static wide shot for 20–60s. Use `CameraShotRig` + `computeFocusPan()` to cut between wide establishing shots, tight speaker close-ups (`zoom 1.45–1.80`), listener reaction shots, and prop inserts every 3–6 seconds. Use `handheldIntensity` and `shakeEvents` for action/impact scenes.
   - **Expressive Character Acting & Two-Arm Separation:** Avoid static front-facing characters with arms hanging down. Drive every dialogue/emotion beat with active `gesture` (`plead`, `handOnHeart`, `coverFace`, `comfortReach`, `reachLeft`, `holdHandRight`, `holdHandLeft`, `waveOff`, `cough`, `hugLeft`/`hugRight`), `headTilt` (bowing head in shame, tilting in listening), `lookX`/`lookY`, `tears`/`tremble`/`sweatDrop`, and contextual `expression` (`sick`, `ashamed`, `relieved`, `angry`, `crying`, etc.). When authoring custom gestures or inspecting pre-QA stills, always verify **both arms and hands remain clearly separated** (never merged at `x = 0` or hidden behind the head/torso).
   - **Rich Role-Based Dress-Up:** Always build cast members via `resolveCharacterAppearance("<archetype>")` (or provide layered `collarStyle`, `vest`, `belt`, `badge`, `watch`, `shawl`, `hat`, `schoolBackpack`, `bindi`/`earrings`) so characters never look like bare flat-colored trapezoids.
   - **Action-Verb Contact & Prop Sync:** Whenever narration describes physical contact, characters MUST move within contact distance instead of reaching into empty air: **holding hands** (`holdHandRight` + `holdHandLeft` at `~152 * scale` px apart, e.g. `x = 910` and `1070` at `scale=1.05`), **stroking/patting head** (`comfortReach` / `reachLeft` at `~125 * scale` px apart), **hugging** (`hugRight` + `hugLeft` at `~95 * scale` px apart), and **props** tied directly to the hand holding/dropping them.
   - **Emotional Lighting & Atmosphere:** Pair dramatic moments with `FirelightPulse`, `DramaticSpotlight`, `DustMotes`, or `CinematicVignette` shifts rather than flat static lighting.
   - **FPS Choice for Long Stories:** Use `FPS = 24` in `storyData.ts` for long stories (`> 4 min`) to cut render frames by 20% while keeping smooth 2D animation (`getEnvelopeMouthActivity` maps by `timeSec` so it works at both 24 fps and 30 fps).
   - **Subtitle Clearance:** Keep important props above `y ≈ 780` on `1920×1080` so they never collide with the bottom subtitle badge.
   - **No 1-Word Orphan Captions:** `buildCaptionChunks()` merges single-word pause fragments cleanly.

4. **Fast Render & Visual/Audio QA Workflow**
   - **Stage 1 — Automatic Dual Pre-QA Sheets (~20s):** Running `npx tsx scripts/batch-stills.ts --comp <ProjectId>` automatically generates **both** `output/<comp>-pre-qa-sheet.png` (12 overview frames) **and** `output/<comp>-action-beats-qa.png` (physical-action frames from `find-action-beats.ts`) in a single bundle pass. Inspect both sheets and fix any layout, dress-up, two-arm silhouette, or contact-spacing mismatch before rendering video. (`render-video.ts` also enforces this gate automatically before full 1080p renders.)
   - **Stage 2 — Scene Range Clip Check (optional):** `npx tsx scripts/render-video.ts --comp <ProjectId> --frames 0-720 --out output/<project-id>-clip.mp4` to verify motion, lip-sync, and SFX timing on key scenes in seconds.
   - **Stage 3 — Render Target Selection & Final 1080p Render + Contact Sheet:**
     - **Mandatory User Checkpoint:** Before starting any full 1080p render, **ALWAYS ask the user** which render target to use: **Remote Server 1**, **Remote Server 2**, or **Local PC** (do not start the full render until the user picks one).
     - **Local PC:** `npx tsx scripts/render-video.ts --comp <ProjectId> --out output/<project-id>.mp4` (defaults to `--concurrency=12 --x264-preset=faster --gl=angle`; pass `--draft` for a 720p `ultrafast` preview).
     - **Remote Server 1 or Remote Server 2:** If a local gitignored remote-render runner (`scripts/remote-render.ts`) and `.env` target configuration exist on this machine, run `npx tsx scripts/remote-render.ts --server 1 --comp <ProjectId> --out output/<project-id>.mp4` (for **Remote Server 1**) or `--server 2` (for **Remote Server 2**). It syncs only the target project's assets, renders with safe resource isolation (`--gl=swangle`), downloads the `.mp4` to `output/`, cleans up the remote file, and generates the local `4×3` QA contact sheet. If no remote runner is configured locally, ask the user or fall back to Local PC.
   - Live interactive studio preview: `npm run studio`
   - **Mandatory Verification:** Before finishing, inspect both the generated `output/<project-id>-contact-sheet.png` and `output/<project-id>.mp4` (confirming audio + video streams, Bangla font rendering, caption timing, and zero visual overlap).

---

## Workflow Change Auto-Push

Whenever any workflow or shared studio files are created or updated—specifically under `.agents/`, `scripts/`, `src/components/`, or `src/lib/`:

1. **Type-Check First:** If any `.ts` or `.tsx` files were modified, run `npx tsc --noEmit` (or `.\node_modules\.bin\tsc.cmd --noEmit`) and ensure it passes before committing.
2. **Secret Safety Check:** Check `git status` and never stage or commit `.env`, `.env.*`, or temporary `output/` artifacts.
3. **Commit & Auto-Push:** Stage only the modified workflow/shared studio paths (`git add .agents scripts src/components src/lib`), commit with a concise descriptive message, and push immediately to the currently checked-out branch's remote tracking branch (`git push -u origin $(git branch --show-current)`).
4. **Branch & Auth Guard:** Never force-push and never push directly to `main` unless the user explicitly asks. If `git push` fails due to missing or non-interactive credentials, report the exact error and ask the user to sign in from their terminal.
