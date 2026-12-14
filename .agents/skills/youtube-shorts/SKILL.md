---
name: youtube-shorts
description: Studio pipeline for creating native 9:16 (1080x1920) YouTube Shorts from any completed ProjectN 2D story using ShortsShell, ShortsCaptions, and scripts/shorts-qa.ts. Activate whenever asked to cut, clip, or produce YouTube Shorts / Reels from an existing story project.
---

# 2D Story Studio — YouTube Shorts (`9:16`) Workflow

Repurpose any `ProjectN` story (`src/projects/<project-id>/`) into **native `1080×1920` (`9:16`) YouTube Shorts** that reuse the existing React/SVG scenes, `voiceover.mp3`, `TIMED_SFX_CUES`, and `CAPTION_CHUNKS` with **zero drift** and **zero black borders**.

Reference implementation: [Project8Shorts.tsx](file:///c:/laragon/www/2d-graphics/src/projects/project-8/shorts/Project8Shorts.tsx).

---

## Step 1 — Pick & Rank Top 5 Conflict-Only Candidates (Never Spoil the Ending)

Follow `.agents/skills/yt-shorts/SKILL.md` and `.agents/skills/story-reviewer/SKILL.md` on `app-data/<project-id>/voice-segments.json` (remembering `globalSec = voiceSegment.startSec + VOICEOVER_OFFSET_SEC`):

1. **Duration:** **25–58 seconds** (strictly under `60s` for YouTube Shorts).
2. **Conflict / Cliffhanger Only (Anti-Spoiler Rule):** Cut strictly from the **opening conflict** (the slap, false accusation, eviction, humiliation) or a **mid-story confrontation ending on an unanswered vow/cliffhanger** (typically `0%–70%` of the video). **NEVER** cut a Short from the climax apology, rescue, or happy ending (`72%–100%`), because viewers who see the resolution have zero reason to watch the full episode.
3. **Self-contained arc:** Opens on an immediate visual/verbal hook without needing earlier context, contains an emotional turn, and stops cleanly on a tension peak/cliffhanger.
4. **Related Video Funnel:** Record the selected Short spans in `app-data/<project-id>/youtube-meta.json` (`shorts[]` with `relatedFullVideoCta: true`) and run `npx tsx scripts/review-story.ts --project <project-id>` to verify zero ending spoilers. Always attach the full long-form episode via YouTube Studio's **Related Video** setting on upload.
5. **Checkpoint:** Present the **top 5 ranked candidates** (timecode, duration, opening beat/hook, cliffhanger stop point) to the user and confirm which ones to build before writing compositions.

---

## Step 2 — Build `src/projects/<project-id>/shorts/<ProjectN>Shorts.tsx`

Use the studio's reusable Shorts components (`src/components/ShortsShell.tsx` and `src/components/ShortsCaptions.tsx`) alongside `.agents/skills/short-form-video/SKILL.md` and `.agents/skills/caption-animation/SKILL.md`:

- **`ShortsShell`**: Root `1080×1920` wrapper with offline `Hind Siliguri` font loading.
- **`ShortsAudioSlice`**: Slices `audio/<project-id>/voiceover.mp3` (`trimBefore` / `durationInFrames`) and every overlapping cue in `TIMED_SFX_CUES` to `[clipStartSec, clipEndSec]`.
- **`ShortsViewport` + `<Sequence from={-sceneOffsetFrames}>`**:
  - Computes `sceneOffsetFrames = Math.round((clipStartSec - sceneStartSec) * FPS)` so the scene's `useCurrentFrame()`, mouth-sync, and `CameraShotRig` stay 100% locked to the sliced audio.
  - **Border-free `9:16` scaling rule:** Use `baseScale={1.9}` (gives `±66px` vertical margin over `1920px`) and keep `baseY` / keyframe `y` within **`[-48, +10]`** so fast punch-ins never expose a black bar at the top or bottom edge.
  - **Shot-Cut Pan Sync:** Inspect `SHOT_TIMES` + `SceneXX.tsx` `focusX` cuts inside `[clipStartSec, clipEndSec]`. Whenever `SceneXX` alternates between wide two-shots and close-ups, add snappy (`0.15–0.2s` step) `panKeyframes` (`x` offsets) so the active speaker stays centered inside `[72px .. 948px]`.
  - **Pattern Interrupts:** Add uneven `punchAtSecs` timestamps every **2.5–6s** (`spring()` zoom pulse).
- **`ShortsHookBanner`**:
  - Must be visible at **frame 0** (no fade-up from black) inside the top safe zone (`top: 132`, `left: 72`, `right: 132`, clearing the top `120px` & right `120px` UI).
  - Headline should frame the curiosity gap in punchy Bangla rather than repeating the first spoken line verbatim.
- **`ShortsCaptions`**:
  - Driven by `CAPTION_CHUNKS` (real word-level Scribe timestamps, 2–4 word mobile pages, active word `#FFE45E` highlight, `paintOrder: "stroke fill"` + dark stroke).
  - Place at `bottomPx={425}` (`~63–72%` band, safely above YouTube's bottom `320px` UI rail and clear of the right `120px` rail).
- **`ShortsOutroBadge`**:
  - Shown in the final `2.5–3.0s` at `bottom: 332` with a clear channel/full-story CTA (`"পুরো গল্প দেখুন চ্যানেলে..."`).

Export a config map (`PROJECT_SHORTS` or `PROJECT<N>_SHORTS`) mapping each composition ID to `{ clipStartSec, clipEndSec, ... }` so `scripts/shorts-qa.ts` can auto-export `.srt` files.

---

## Step 3 — Register Compositions in `src/Root.tsx`

Register each Short as `<Composition id="<ProjectId>Short1" component={...} durationInFrames={...} fps={...} width={1080} height={1920} />`.

---

## Step 4 — Pre-Render QA (`scripts/shorts-qa.ts`)

Run TypeScript check and single-bundle `9:16` QA stills + `.srt` sidecar export:

```bash
npm run typecheck
npx tsx scripts/shorts-qa.ts --project <project-id>
# or specific compositions:
npx tsx scripts/shorts-qa.ts --comp <ProjectId>Short1,<ProjectId>Short2
```

Inspect every generated `output/<comp>-qa-sheet.png` visually:
- Zero black bars at top/bottom/sides across all sampled frames.
- Speakers/action stay inside the horizontal `9:16` viewport (no clipped faces).
- Hook banner (`top: 132`), karaoke captions (`bottomPx: 425`), and outro badge (`bottom: 332`) sit cleanly inside the `900×1400` safe zone.

---

## Step 5 — Render & Final Verification

1. **Mandatory Render Target Checkpoint:** Before rendering final MP4s, **ALWAYS ask the user** whether to render on **Remote Server 1**, **Remote Server 2**, or **Local PC**.
2. Render sequentially via `scripts/render-video.ts` (Local PC) or `scripts/remote-render.ts --server 1|2` (Remote), both of which automatically detect `9:16` proportions for contact sheets:
   ```bash
   npx tsx scripts/render-video.ts --comp <ProjectId>Short1 --out output/<project-id>-short-1.mp4 --skip-qa
   ```
3. Verify the rendered `.mp4` with FFmpeg (`1080×1920`, `aac` stereo audio non-silent, duration `< 60s`) and inspect `output/<project-id>-short-1-contact-sheet.png`.
