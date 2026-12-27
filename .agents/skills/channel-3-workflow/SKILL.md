---
name: channel-3-workflow
description: Production workflow for Channel 3 (Workflow 3 — Narration-Only Nostalgic Bengali Storybook, Project21 blueprint). Activate whenever the user chooses Channel 3 / Workflow 3 or requests a narration-only nostalgic Bengali family/memory story with rich living backdrops, calm script-synced acting, zero character lip-sync, fixed HUD InfoBadges, and multi-beat cold-open pacing.
---

# Channel 3 Workflow (`Workflow 3 — narration-storybook`)

Reference blueprint: [src/projects/project-21/](file:///e:/softaware-projects/bangla-2d-story-studio/src/projects/project-21/)
Final output path: **`output/Channel-3/<project-id>.mp4`**

---

## 1. When to Use

Use **Channel 3 (`Workflow 3`)** when:
- The user selects **Channel 3** at the Workflow Gate.
- The story is **100% narration-only** (single warm narrator voiceover, no multi-character dialogue).
- The visual tone is **nostalgic 1990s Bengali family storybook** (warm earthy palette: cream, terracotta, moss green, golden afternoon, indigo night with glowing brass hariken).

---

## 2. Audio & Lip-Sync Rules (Mandatory)

1. **Single Narrator Voice:** Cast only `[narrator]` in `app-data/<project-id>/cast-voices.json` using a warm, calm voice preset (e.g. `deep`, `narrator`, or `sabbir_narrator`, `stability: 0.34`, `speed: 0.96`).
2. **BGM & SFX:** Pair with soft looping instrumental beds (`bgm-nostalgic-flute-warm.mp3`, `bgm-sad-piano-nostalgia.mp3`) via `<DuckingAudioBed>` and gentle situational `<SfxHit>` cues (birds, page flip, broom sweep, old phone ring, clock tick, night crickets, soft thud, teacup clink).
3. **ZERO Character Lip-Sync (`mouthOpen={0}`):** Every character component in every scene **must** pass `mouthOpen={0}`. Never drive character mouths from the narrator's RMS audio envelope.

---

## 3. Character Art, Clean-Face & Acting Rules

1. **Cast Wrapper (`Cast.tsx`):** Wrap `CharacterRig` (`src/components/Characters.tsx`) using `CHARACTER_BASE_SCALES`, `groundYFor()`, and `useRigTransforms()` (reference: `src/projects/project-21/components/Cast.tsx`).
2. **Clean-Face Rule:**
   - Do **NOT** draw semi-transparent draped/anchol overlays across a character's neck, chin, or face.
   - Do **NOT** place `FloatingMoodParticles mode="tears"` near a character's face/nose. Use only `CharacterRig`'s built-in `tears` boolean prop for crying beats.
3. **Script-Synced Calm Acting (No Unnecessary Movement):**
   - Keep standing characters grounded with subtle natural breathing only (`const breath = 1 + Math.sin(frame * 0.1) * 0.012`, passed via `squashY={breath}`).
   - **Never** add random idle pacing, back-and-forth swaying, or bouncing loops unless the narration explicitly calls for movement (walking in, running to help, sweeping, slipping/falling).
   - Change `gesture`, `expression`, and `headTilt` only at real script emotion beats (e.g. `handOnHeart` on grief, `comfortReach` when comforting, `armsOutPanic` + `kneel` on slipping/falling).

---

## 4. Enriched Living Backdrops (`Backdrops.tsx`)

Reference: `src/projects/project-21/components/Backdrops.tsx`. Build multi-layered, living backgrounds with subtle environmental motion (which stays calm even when characters stand still):
- **`CourtyardBackdrop`** (`mood`: `morning | afternoon | evening | night | sepia`): drifting clouds, sun/twinkling stars, `<ParallaxLayer depth={0.35}>` swaying palm trees with coconuts, woven bamboo house with corrugated tin roof and two windows, banana plants, swaying clothesline (gamcha + sari), clay water pitcher, woven basket, swaying grass & flowers, optional `showAlbumTable`, optional `showTeaTable` (with rising `<SteamWisps>`).
- **`GardenBackdrop`**: mango/jackfruit/guava trees with gentle sway and fruit clusters, dirt path, grass/flowers, drifting clouds.
- **`GroceryShopBackdrop`**: vintage sepia village shop stall with shelves/jars, hanging banana bunch, rice sacks, counter.
- **`CityPanelScene`**: clean city/abroad split-screen panel with window skyline, drifting cloud, desk, laptop, steaming coffee mug, potted plant, and optional `<CallPulseWaves>`.
- **`BambooInteriorBackdrop`**: woven bamboo walls, barred window with starry night / blowing curtain, wall clock with swinging pendulum, optional framed family photo, brass hurricane lantern with flickering flame & glow, low wooden sweet table (birthday), chouki & woven shitalpati mat.

---

## 5. Scene Pacing, Cold Open & Camera Rules

1. **Multi-Beat Cold Open (`0–22s`):** Never hold one static split-screen or wide shot for the first 20 seconds. Split the opening hook into **4+ distinct visual beats** synced to `VOICE_SEGMENTS`:
   - City spotlight panel-by-panel highlight (dim inactive panels with `rgba(15,23,42,0.28)`).
   - Job / business / abroad status montage.
   - Courtyard gift table insert (money envelope `৳` + Eid saree gift box).
   - Lonely lantern-lit room with ticking clock (*"একটু সময়"*).
2. **Dynamic Camera Sync (`CameraShotRig`):** Mix slow dolly zooms (`smooth`), gentle left-right pans (`linear`), wide pull-outs (`outCubic`), and crisp emotional pushes (`snap`) aligned to `VOICE_SEGMENTS[idx].startSec`. Always place `<CameraShotRig>` **outside** `<svg>`.
3. **Fixed HUD Rule (`InfoBadge`):** **ALWAYS** render `InfoBadge` in a separate fixed `<svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>` overlay **outside `<CameraShotRig>`** so badges never clip or drift during camera zoom.
4. **Subtitle Clearance:** Keep focal props above `y ≈ 780` on `1920×1080` so they clear the bottom `BanglaSubtitle` pill. Use `FPS = 24` for stories longer than 4 minutes.

---

## 6. Verification & Render Pipeline

1. Type-check:
   ```bash
   npx tsc --noEmit
   ```
2. Pre-QA storyboard sheets:
   ```bash
   npx tsx scripts/batch-stills.ts --comp <ProjectId>
   ```
   Inspect `output/<comp>-pre-qa-sheet.png` and `output/<comp>-action-beats-qa.png`:
   - Confirm clean faces (no overlays or floating tear dots over faces).
   - Confirm `InfoBadge` is unclipped and centered at top.
   - Confirm `mouthOpen={0}` on all characters.
   - Confirm rich backdrops match each narration beat.
3. Optional 1-minute sample check (before full render):
   ```bash
   npx tsx scripts/render-video.ts --comp <ProjectId> --frames 0-1440 --out output/Channel-3/<project-id>-sample-1m.mp4 --concurrency 6
   ```
4. **Mandatory Render Target Gate:** Ask the user to choose **Local PC**, **Remote Server 1**, or **Remote Server 2** before starting the full render.
5. Final render (note `--concurrency` must not exceed available CPU cores on Local PC):
   ```bash
   npx tsx scripts/render-video.ts --comp <ProjectId> --out output/Channel-3/<project-id>.mp4 --concurrency 6
   ```
