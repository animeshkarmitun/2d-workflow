# 2D Story Animation Studio — Project Workflow & Agent Guide

This workspace builds **16:9 (`1920×1080`, 30 fps)** (or `9:16` Shorts if requested) **2D vector story animations** in **Remotion (React + TypeScript)** synced to **ElevenLabs** audio & sound effects.

---

## Directory Layout

- `app-data/<project-id>/` — Input assets per story (`.txt`/`.docx` script, `cast-voices.json`, `youtube-meta.json` packaging config, + optional pre-recorded audio `.mp3`/`.mpeg`/`.wav`).
- `scripts/generate-voice.ts` — Two-stage multi-voice Bangla/English voiceover generator (`--stage cast|assemble|all`) using ElevenLabs **`eleven_v4`** (`languageCode: "bn"` or `"en"`). Supports `app-data/<project-id>/cast-voices.json` strict gender/age casting (merged with `app-data/voice-library/registry.json` custom varied voices + `elder_female`/`dadi`/`nani`/`mother`/`young_female` presets), dynamic per-line `Tone / Speed / Emotion` (`[panicking]`, `[whispers]`, `[sad]`, `[scoffs]`, `[speed: 0.90]`, `[tone: ...]`), Stage-1 per-character audition reels (`app-data/<project-id>/voices/<speaker>-all.mp3`), and Stage-2 cinematic `-16 LUFS` broadcast mastering (`voiceover.mp3` + `voice-segments.json`). *(Do not re-run on existing `Project1`–`Project15`.)*
- `scripts/generate-sfx.ts` — Generates storyline sound effects via ElevenLabs **`eleven_text_to_sound_v3`** into `public/audio/sfx-<name>.mp3` (skipping already cached files). Supports both script-scan mode (`--project <id>` reading `[sfx: ...]` tags and writing `src/projects/<id>/data/sfx-cues.json`) and single-cue mode (`--name <slug> --prompt "..." --duration 3.5 [--loop]`).
- `scripts/generate-music.ts` — Generates instrumental background music beds via ElevenLabs **`music_v2_5`** into `public/audio/bgm-<name>.mp3` (skipping cached files). Supports `--project <id>` (reading `[bgm: slug | prompt | 25s | loop]` tags and writing `src/projects/<id>/data/bgm-cues.json`) and single-cue `--name`/`--prompt`/`--duration`.
- `scripts/validate-story.ts` — Zero-API dry-run validator (`--project <id> [--target-min 12 --target-max 14]`) verifying all `[speaker]` tags against `cast-voices.json`, gender/age/voiceId uniqueness, SFX/BGM tag & cache status, and scene-by-scene estimated runtime before spending TTS credits.
- `scripts/review-story.ts` — Zero-API editorial & packaging reviewer (`--project <id> [--lane drama|comedy] [--init-meta] [--strict]`): checks narrator "book-reading" ratio and visual-description leaks, dialect/register jumps, rapid un-paused multi-speaker exchanges, cold-open hook & ending pacing, tone-lane alignment (default `drama` for Workflow 2), anti-spoiler Shorts spans, and `youtube-meta.json` packaging quality.
- `scripts/prepare-audio.ts` — If no audio exists in `app-data/<project-id>/`, automatically calls `generate-voice.ts`; converts audio to `public/audio/<project-id>/voiceover.mp3`, runs ElevenLabs **Scribe v3** (`scribe_v3`) word-level transcription (`src/projects/<project-id>/data/transcript.json`), extracts 30 fps RMS amplitude (`src/projects/<project-id>/data/audio-envelope.json`), caches shared SFX, and runs `generate-sfx.ts` + `generate-music.ts` for any `[sfx: ...]` / `[bgm: ...]` tags in the script.
- `scripts/render-video.ts` — Runs `tsc --noEmit`, automatically runs `batch-stills.ts` if the composition's `*-action-beats-qa.png` (or Shorts `*-pre-qa-sheet.png`) is missing or stale (unless `--skip-qa` or `--frames` is passed), avoids Windows file-lock collisions on existing `.mp4` files, renders via Remotion (`--concurrency=12`, `--gl=angle`, `--x264-preset=faster`, optional `--frames start-end` range QA), and generates an aspect-aware `4×3` QA contact sheet (`*-contact-sheet.png` in `16:9` or `9:16`) using FFmpeg.
- `scripts/batch-stills.ts` — Bundles once and renders an aspect-aware 12-frame overview sheet (`output/<comp>-pre-qa-sheet.png`) plus (for full 16:9 story compositions) an automatic physical-action QA sheet (`output/<comp>-action-beats-qa.png` via `find-action-beats.ts`) with `[F:frame | mm:ss]` tile overlays using a single shared Chrome instance in seconds.
- `scripts/shorts-qa.ts` — Single-bundle `9:16` Shorts QA tool (`--project <id>` or `--comp <Comp1,Comp2>`): exports sidecar `.srt` captions (`output/<comp>.srt`) and renders 4 key stills (`hook`, `36%`, `68%`, `end`) tiled into `output/<comp>-qa-sheet.png`.
- `scripts/find-action-beats.ts` — Maps composition IDs (`ProjectN`, `ProjectNShortK`) to `<project-id>` and scans `app-data/<project-id>/voice-segments.json` for physical-action cues (holding hands, hugging, stroking head, kneeling, dropping/picking up props).
- `scripts/lib/` — Shared `ffmpeg.ts`, `audio-utils.ts`, and `script-parser.ts`.
- `public/fonts/` — Offline local Bangla fonts (`HindSiliguri-Regular.ttf`, `SemiBold.ttf`, `Bold.ttf`).
- `public/audio/` — Shared `sfx-*.mp3` files and per-project `<project-id>/voiceover.mp3`.
- `src/lib/captions.ts` — Reusable `buildCaptionChunks()` (orphan-free) and `getEnvelopeMouthActivity()` (RMS lip-sync).
- `src/lib/useCharacterMotion.ts` — Pure shared animation hook (`useCharacterMotion()`) for **bespoke per-story SVG characters**: provides `rootTransform`, `bodyTransform`, `headTransform`, `breathY`, `talkBobY`, `isBlinking`, `eyeScaleY`, `leftLegDeg`/`rightLegDeg`, `leftArmDeg`/`rightArmDeg`, `hairLagDeg`, and `shakeX`/`shakeY` with zero visual templates.
- `src/components/` — Reusable building blocks:
  - `StoryShell.tsx` — Loads local `Hind Siliguri` `@font-face` + `delayRender` cleanly.
  - `Characters.tsx` — Universal `CharacterRig` + `CHARACTER_ARCHETYPES` used by **Workflow 2 (`Project13–14` style)** via `Cast.tsx` layered dress-up/props (`useRigTransforms()`). *(Omitted in Workflow 1 bespoke SVG casts.)*
  - `Atmosphere.tsx` — `RainOverlay`, `LightningFlash`, `PuddleRipples`, `DustMotes`, `CinematicVignette`, `FirelightPulse`, `DramaticSpotlight`.
  - `AmbientLife.tsx` — Situation-aware living background components (`FlyingBirds` with SFX-reactive `scatterAtFrame`, `DriftingClouds`, `SwayingTree`, `WindLeaves`, `StrayCat`, `StrayDog`, `LampMoths`, `Fireflies`, `CeilingFan`, `SteamWisps`, and `AmbientSceneLayer`).
  - `CameraRig.tsx` — Declarative `CameraRig` (`zoom`, `panX`, `panY`, `rollDeg`, `handheldIntensity`, `shakeEvents`) + `CameraShotRig` (`screenTargetX`/`screenTargetY` rule-of-thirds, `easing: "outCubic"|"smooth"|"linear"|"snap"`, `fromRollDeg`/`toRollDeg`), `ParallaxLayer` (`depth`, `blurPx`), and `computeFocusPan()` for multi-cut shot sequencing with border-safe close-ups.
  - `AudioBeds.tsx` — `SfxHit` + `DuckingAudioBed` (auto-ducks looping BGM/ambience under dialogue using `audio-envelope.json`).
  - `SceneTransition.tsx` — `DipToBlack`, `FlashbackTransition`, and `ImpactFlash` overlays.
  - `BanglaSubtitle.tsx` — Bottom caption pill accepting `chunks` + `speakerStyles`.
  - `ShortsShell.tsx` — Reusable `9:16` (`1080×1920`) Shorts wrapper (`ShortsShell`, `ShortsViewport` with border-free `1.9×` reframe + speaker-tracking `panKeyframes` + `punchAtSecs`, `ShortsHookBanner`, `ShortsOutroBadge`, and `ShortsAudioSlice`).
  - `ShortsCaptions.tsx` — Word-by-word karaoke Bangla captions (`buildShortsCaptionPages()`, `buildShortsSrt()`, `ShortsCaptions`) synced to `CAPTION_CHUNKS` inside YouTube Shorts `9:16` safe zones.
- `src/projects/<project-id>/` — Isolated per-story data, scenes, and root component (`Project1` stays intact when adding `Project2`).
- `src/Root.tsx` — Registers each project's `<Composition>` (`Project1`, `Project2`, etc.).
- `output/` — Rendered `.mp4` videos and `*-contact-sheet.png` QA sheets:
  - **Workflow 2 (`rig`) → Channel 1** (`output/Channel-1/<project-id>.mp4`)
  - **Workflow 1 (`bespoke`) → Channel 2** (`output/Channel-2/<project-id>.mp4`)
  - **Workflow 3 (`narration-storybook`) → Channel 3** (`output/Channel-3/<project-id>.mp4`)
  - **Workflow 5 (`horror-anthology`) → Channel 5** (`output/Channel-5/<project-id>.mp4`, clean cinema frame — zero subtitles)

---

## Standard Workflow for Any New Script

> **Multi-Agent Production Mode & Workflow Gate:** For any new full multi-scene story, activate the **`story-pipeline`** skill (`.agents/skills/story-pipeline/SKILL.md`), **first ask the user to choose Workflow 1 (`bespoke` — `Project16` style → Channel 2), Workflow 2 (`rig` — `Project13–14` style → Channel 1), Workflow 3 (`narration-storybook` — `Project21` style → Channel 3, `.agents/skills/channel-3-workflow/SKILL.md`), or Workflow 5 (`horror-anthology` — clean-frame standalone horror → Channel 5, `.agents/skills/channel-5-workflow/SKILL.md`)**, and then follow the 4-role pipeline (`story-director` + Beat-Sheet user approval → `world-artist` → parallel `scene-animator` workers → read-only `qa-monitor` before final 1080p render). Keep quick single-file fixes single-agent.

1. **Create `app-data/<project-id>/` and Inspect Inputs**
   - Put the story in `app-data/<project-id>/script.txt` (or `.docx`).
   - **Script-only mode (no audio file):** Format lines with optional speaker tags and `[sfx: ...]` cues so `generate-voice.ts` assigns distinct voices and `generate-sfx.ts` creates/caches all storyline sounds automatically (supports ElevenLabs v4 audio tags like `[whispers]`, `[sighs]`):
     ```text
     [sfx: rain-night | Heavy rain outside a village house at night | 15s | loop]
     [narrator] গভীর রাত। বাইরে মুষলধারে বৃষ্টি হচ্ছে।
     [male] কে? কে ওখানে? [sfx: door-creak | Old wooden door creaking open slowly | 2.5s]
     [ghost] [whispers] কীরে রহিম...
     ```
     Supported speaker tags (native Bangladeshi voices in `VOICE_PRESETS` + custom varied voices in `app-data/voice-library/registry.json`):
     - Custom Varied Library (`voice-library.ts`): `deshi_man_01`, `deshi_uncle_elder`, `deshi_youth_01`, `deshi_female_01`, `deshi_mother_01`, `deshi_girl_young`, `deshi_dadi_elder` (always prefer these or `cast-voices.json` for new `Project16+` stories!).
     - Built-in Male/Narrator: `narrator` (Towhidul), `sabbir_narrator` (Sabbir), `deep`/`master` (Imran), `elder` (Nayeem), `male` (Kupjoler Manush Rural), `young`/`bablu` (Binod), `villain` (Rakib), `kashem` (Tarikur Nasal).
     - Built-in Female (Age-Matched): `young_female` (Rimjhim), `female`/`middle_female`/`mother` (Farzana), `elder_female`/`dadi`/`nani`/`old_woman`/`ghost` (Jahanara, aged pitch/speed).
     - Rural Comedy Roles: `kalam`, `habul`, `rohim`, `matobbor`, `barek`, `mokhles`, `tomiz`, `dokandar`.
     - **Two-Stage Voiceover Pipeline (New Stories `Project16+`):**
       1. Create `app-data/<project-id>/cast-voices.json` mapping every character tag to explicit `gender` (`"male"`/`"female"`), `ageGroup` (`"child"`/`"young"`/`"middle"`/`"elder"`), and `voicePreset`. Unmapped speakers fail fast instead of silently falling back to male `narrator`.
       2. **Pre-TTS Editorial & Packaging Gate (`story-reviewer`):** Run `npx tsx scripts/validate-story.ts --project <project-id>` and `npx tsx scripts/review-story.ts --project <project-id> --lane drama` (plus `--init-meta` to create `youtube-meta.json`) and apply `.agents/skills/story-reviewer/SKILL.md` fixes *before* generating ElevenLabs voiceovers.
       3. **Stage 1 (Per-Character Voices First):** Run `npx tsx scripts/prepare-audio.ts --project <project-id> --stage cast` to generate `app-data/<project-id>/voices/<speaker>-all.mp3` + `cast-manifest.json` with dynamic per-line `Tone / Speed / Emotion` (`[panicking]`, `[whispers]`, `[sad]`, `[shouts]`, `[speed: X]`, `[tone: ...]`). Review each character's voice before Stage 2.
       4. **Stage 2 (Cinematic Full Story Assembly):** Run `npx tsx scripts/prepare-audio.ts --project <project-id> --stage assemble` to stitch all character stems with `-16 LUFS` broadcast mastering, transcribe via Scribe v3, extract RMS envelope, and generate SFX. *(Keep existing `Project1`–`Project15` audio untouched.)*
     - **Universal Bengali Naming & Vocabulary (Kolkata + Bangladesh Neutrality — All Workflows):** For stories targeting both Bengals, use **~80% universal Bengali names** (e.g. মিতা, অনির্বাণ, রিমি, রতন, সুমিত, অরুণ, নন্দিনী, অয়ন) and **universal neutral vocabulary** (avoiding overly religion-locked or single-country-exclusive phrases where pan-Bengali equivalents like বাবা/মা/দাদু/সকাল/ভগবান বা বিধাতা/বন্ধু fit naturally), while keeping **~20% Bangladeshi names** (approx. 1 in 5 named characters).
     - **Rural Taan / Dialect Style (Mandatory for Bangla Stories):** Write expressive colloquial rural Bangla with phonetic vowel drawls (`ভাইইই—`, `রেএএ—`, `হাবইইল্লা রে`), rural interjections (`আরে বাপ রে বাপ`, `ধুর মিয়া`, `হুঁ, হুনছস নি?`), and ElevenLabs v4 acting tags (`[panicking]`, `[scoffs]`, `[chuckles]`, `[sighs]`, `[whispers]`, `[excited]`) so lines avoid stiff urban newsreader delivery. Normalize any stretched drawl tokens back to standard Bangla spelling in `storyData.ts` `SINGLE_WORD_FIXES` for clean captions.
     Supported SFX tag formats: `[sfx: short description]` or `[sfx: slug-name | detailed prompt | 3.5s | loop]`. You can also generate an ad-hoc SFX anytime with `npx tsx scripts/generate-sfx.ts --name <slug> --prompt "..." --duration 3.0`.
   - Run:
     ```bash
     npx tsx scripts/prepare-audio.ts --project <project-id>
     ```
     *(Pass `--force-voice` if updating an existing project's script/audio; pass `--lang en` for English.)*
   - **Secret Safety:** `ELEVENLABS_API_KEY` lives in `.env` (loaded via `import "dotenv/config"`). Never `cat`, print, or commit `.env`. Run `npx -y @elevenlabs/cli@latest onboard check --written --env-path .env` if auth verification is needed.

2. **Create `src/projects/<project-id>/` (Never Overwrite Previous Projects)**
   - Read `src/projects/<project-id>/data/transcript.json`, `sfx-cues.json` (if `[sfx: ...]` tags were used), `bgm-cues.json` (if `[bgm: ...]` tags were used), and `app-data/<project-id>/voice-segments.json` (if TTS-generated).
   - Create `src/projects/<project-id>/storyData.ts` importing `buildCaptionChunks` and `getEnvelopeMouthActivity` from `../../lib/captions`.
   - Build `src/projects/<project-id>/components/Cast.tsx` matching the user's chosen character workflow (shared upgraded Camera/Audio/QA backbone applies to both):
     - **Workflow 1 (`bespoke` — `Project16` style):** Hand-craft 100% bespoke per-story SVG characters driven by `useCharacterMotion()` (`src/lib/useCharacterMotion.ts`) and `cartoonMotion.ts` (zero `CharacterRig`), pivoting torso at `hipY` and head at `neckY` so heads/necks never detach under lean/tilt.
     - **Workflow 2 (`rig` — `Project13–14` style):** Wrap `CharacterRig` (`src/components/Characters.tsx`) with `CHARACTER_BASE_SCALES`, `groundYFor()`, and `useRigTransforms()` (mirroring `src/projects/project-14/components/Cast.tsx`) for pixel-locked story outfits, accessories, handheld props, and custom animals.
     - **Workflow 3 (`narration-storybook` — `Project21` style → Channel 3):** Follow `.agents/skills/channel-3-workflow/SKILL.md` — narration-only single voice (`mouthOpen={0}` on all characters), clean faces without draped/tear-dot overlays, calm script-synced acting, enriched living backdrops, multi-beat cold open (`0–22s`), and fixed `InfoBadge` HUD outside `<CameraShotRig>`.
     - **Workflow 5 (`horror-anthology` — clean-frame standalone horror → Channel 5):** Follow `.agents/skills/channel-5-workflow/SKILL.md` — original standalone Bengali horror/suspense story, **zero burned-in subtitles / HUD (`clean rakho`)**, bespoke semi-realistic 5.5–7 head SVG cast with 5-fingered hands & discrete visemes (zero `CharacterRig`), outline-free painted night backdrops, feathered headlight beams/wipers/fog/heavy dark vignette/silhouette ghost reveal, 6–7 vehicle camera angles, hard-cut `5–8s` pacing with quick dip-to-black on act changes.
   - Build scenes in `src/projects/<project-id>/scenes/` reusing `StoryShell`, `Atmosphere`, `AmbientLife`, `CameraRig`, `AudioBeds`, `SceneTransition`, and `BanglaSubtitle`.
   - Create `src/projects/<project-id>/<ProjectVideo>.tsx` wiring `staticFile("audio/<project-id>/voiceover.mp3")`, SFX/BGM cues (`SfxHit` + `DuckingAudioBed`), scenes, and subtitles.
   - Register `<Composition id="<ProjectId>" ... />` in `src/Root.tsx`.

3. **Scene & Visual Quality Rules (Mandatory Directing Standards)**
   - **No Cross-Fade Bleed:** Render sub-phases with mutually exclusive conditions (or fade out the outgoing layer before mounting the incoming layer) so characters never ghost behind overlays.
   - **Dynamic Camera Cuts (Max 4–6s Hold):** Never hold the same static wide shot for 20–60s. Use `CameraShotRig` + `computeFocusPan()` to cut between wide establishing shots, tight speaker close-ups (`zoom 1.45–1.80`), listener reaction shots, and prop inserts every 3–6 seconds. Use `handheldIntensity` and `shakeEvents` for action/impact scenes.
   - **Expressive Character Acting & Two-Arm Separation:** Avoid static front-facing characters with arms hanging down. Drive every dialogue/emotion beat with active `gesture` (`plead`, `handOnHeart`, `coverFace`, `comfortReach`, `reachLeft`, `holdHandRight`, `holdHandLeft`, `waveOff`, `cough`, `hugLeft`/`hugRight`), `headTilt` (bowing head in shame, tilting in listening), `lookX`/`lookY`, `tears`/`tremble`/`sweatDrop`, and contextual `expression` (`sick`, `ashamed`, `relieved`, `angry`, `crying`, etc.). When authoring custom gestures or inspecting pre-QA stills, always verify **both arms and hands remain clearly separated** (never merged at `x = 0` or hidden behind the head/torso).
   - **Character Art Standards (Workflow 1 vs Workflow 2):**
     - **Workflow 1 (`bespoke` — `Project16` style):** Never wrap `CharacterRig` or use generic lollipop-circle-head / ping-pong-circle-hand templates. Design each cast member from scratch in `Cast.tsx` with story-unique facial geometry, varied eye/nose/jaw silhouettes, custom clothing folds, 4-fingered cartoon hands with thumbs, natural **3/4 default stance** (`threeQuarter`), true **`seated` pose** with bent knees resting on chairs/benches, and explicit **hip-pivot (`hipY`) + neck-pivot (`neckY`) anchoring** (nested head inside torso transform) so leaning/tilting never detaches heads or necks. Share `useCharacterMotion()` + `getEnvelopeMouthActivity()` for lip-sync, blinking, breathing, and walk cycles.
     - **Workflow 2 (`rig` — `Project13–14` style):** Wrap `CharacterRig` + `CHARACTER_ARCHETYPES` in `Cast.tsx` (`CHARACTER_BASE_SCALES`, `groundYFor()`, `useRigTransforms()`), adding story-specific layered dress-up, custom outfits, handheld props, and animals pixel-locked to `bodyTransform`, `headTransform`, and `leftWrist`/`rightWrist` (reference: `src/projects/project-14/components/Cast.tsx`). Avoid mugshot rows via facing turns, `bodyLean`, `headTilt`, `lookX`/`lookY`, and `kneel`/chair props.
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
     - **Local PC:** `npx tsx scripts/render-video.ts --comp <ProjectId> --out output/Channel-1/<project-id>.mp4` *(for **Workflow 2 / Channel 1**)*, `--out output/Channel-2/<project-id>.mp4` *(for **Workflow 1 / Channel 2**)*, `--out output/Channel-3/<project-id>.mp4` *(for **Workflow 3 / Channel 3**)*, or `--out output/Channel-5/<project-id>.mp4` *(for **Workflow 5 / Channel 5**)* (defaults to `--concurrency=12 --x264-preset=faster --gl=angle`; pass `--concurrency 6` on 8-core CPUs or `--draft` for a 720p `ultrafast` preview).
     - **Remote Server 1 or Remote Server 2:** If a local gitignored remote-render runner (`scripts/remote-render.ts`) and `.env` target configuration exist on this machine, run `npx tsx scripts/remote-render.ts --server 1 --comp <ProjectId> --out output/Channel-1/<project-id>.mp4` *(for **Workflow 2 / Channel 1**)*, `--out output/Channel-2/<project-id>.mp4` *(for **Workflow 1 / Channel 2**)*, `--out output/Channel-3/<project-id>.mp4` *(for **Workflow 3 / Channel 3**)*, or `--out output/Channel-5/<project-id>.mp4` *(for **Workflow 5 / Channel 5**)* (for **Remote Server 1**) or `--server 2` (for **Remote Server 2**). It syncs only the target project's assets, renders with safe resource isolation (`--gl=swangle`), downloads the `.mp4` to `output/`, cleans up the remote file, and generates the local `4×3` QA contact sheet. If no remote runner is configured locally, ask the user or fall back to Local PC.
   - Live interactive studio preview: `npm run studio`
   - **Mandatory Verification:** Before finishing, inspect both the generated `output/<project-id>-contact-sheet.png` and `output/<project-id>.mp4` (confirming audio + video streams, Bangla font rendering, caption timing, and zero visual overlap).

5. **YouTube Shorts Production (`9:16`, `1080×1920`) — Repurposing Any Story**
   - Activate the **`youtube-shorts`** skill (`.agents/skills/youtube-shorts/SKILL.md`), which orchestrates `yt-shorts`, `short-form-video`, and `caption-animation` using [Project8Shorts.tsx](file:///c:/laragon/www/2d-graphics/src/projects/project-8/shorts/Project8Shorts.tsx) as the reference blueprint.
   - **Pick & Approve:** Rank the top 5 self-contained `25–58s` spans from `app-data/<project-id>/voice-segments.json` and confirm with the user which Shorts to build.
   - **Implement:** Create `src/projects/<project-id>/shorts/<ProjectN>Shorts.tsx` wrapping existing scenes via `ShortsShell`, `ShortsViewport` (`baseScale={1.9}`, `y` in `[-48, +10]`, shot-cut-aligned `panKeyframes`), `ShortsAudioSlice`, `ShortsHookBanner` (frame 0), `ShortsCaptions` (`bottomPx={425}`), and `ShortsOutroBadge` (`bottom: 332`), and register `<ProjectN>Short1..K` (`1080×1920`) in `src/Root.tsx`.
   - **QA & Render:** Run `npx tsx scripts/shorts-qa.ts --project <project-id>` (exports `.srt` + `output/<comp>-qa-sheet.png`), inspect every QA sheet visually, ask the user for render target (**Remote Server 1**, **Remote Server 2**, or **Local PC**), and render with `render-video.ts` or `remote-render.ts`.

---

## Workflow Change Auto-Push

Whenever any workflow or shared studio files are created or updated—specifically under `.agents/`, `scripts/`, `src/components/`, or `src/lib/`:

1. **Type-Check First:** If any `.ts` or `.tsx` files were modified, run `npx tsc --noEmit` (or `.\node_modules\.bin\tsc.cmd --noEmit`) and ensure it passes before committing.
2. **Secret Safety Check:** Check `git status` and never stage or commit `.env`, `.env.*`, or temporary `output/` artifacts.
3. **Commit & Auto-Push:** Stage only the modified workflow/shared studio paths (`git add .agents scripts src/components src/lib`), commit with a concise descriptive message, and push immediately to the currently checked-out branch's remote tracking branch (`git push -u origin $(git branch --show-current)`).
4. **Branch & Auth Guard:** Never force-push and never push directly to `main` unless the user explicitly asks. If `git push` fails due to missing or non-interactive credentials, report the exact error and ask the user to sign in from their terminal.
