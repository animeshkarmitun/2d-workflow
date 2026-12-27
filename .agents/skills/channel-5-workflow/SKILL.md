---
name: channel-5-workflow
description: Production workflow for Channel 5 (Workflow 5 — Standalone Bengali Horror & Suspense 2D Anthology, clean cinema frame with zero subtitles). Synthesized from frame-by-frame analysis of classic Bengali 2D horror animations (Rater Chhaya, Mrityur Poreo Bichar, Raater Kodomful). Activate whenever the user chooses Channel 5 / Workflow 5 or requests a standalone Bengali horror/suspense story with painted night backdrops, bespoke semi-realistic 2D vector characters, multi-angle vehicle/parallax shots, fog/vignette/silhouette VFX, hard-cut shot-reverse-shot pacing, and no burned-in subtitles.
---

# Channel 5 Workflow (`Workflow 5 — horror-anthology`)

Final output path: **`output/Channel-5/<project-id>.mp4`** (`1920×1080`, `24 fps` for stories `> 4 min`, `-16 LUFS` broadcast audio).

Synthesized from frame-by-frame / timeline analysis of three reference Bengali horror animations:
- **Painted Night Backdrop & Multi-Angle Vehicle Craft:** *রাতের ছায়া* (`640×360`, `25 fps`, 52 major cuts, `-15.1 dB` mean)
- **Rural Ambience, Wipers & Supernatural Justice Beats:** *মৃত্যুর পরেও বিচার* (`854×480`, `30 fps`, ~128 cuts, ~8.0s avg, `-13.9 dB` mean)
- **Modern Serial Proportions, Framing Adda, Dark Vignette & Fast Cutting:** *রাতের কদমফুল* (`854×480`, `23.98 fps`, ~218 cuts, ~6.9s avg, `-11.1 dB` mean)

---

## 1. When to Use & Standalone Anthology Rule

Use **Channel 5 (`Workflow 5`)** when:
- The user selects **Channel 5** at the Workflow Gate.
- The video is a **totally separate, original Bengali horror / supernatural suspense story** (ghost twist, highway ambush, haunted lodge, river crossing, village curse, unsolved mystery).
- **Zero Recycling Rule:** Every Channel 5 episode must introduce **fresh characters, fresh vehicles/transports, fresh settings, and an original twist** — never clone the exact toto driver/old man/red potli, truck/dacoit/red-eyed tupi ghost, or kodomful tree/magenta ghost plots from the reference videos, and rotate cast silhouettes and voice presets between Channel 5 episodes.

---

## 2. Clean Cinema Frame Rule (`clean rakho` — Mandatory)

1. **NO Burned-In Subtitles:** Omit `<BanglaSubtitle>` completely. Every Channel 5 episode renders as a **100% clean cinema frame** (no bottom caption pill, no karaoke text, no top `<InfoBadge>` HUD).
2. **Minimal Branding Only:** Only render a subtle corner watermark/logo or tiny outro subscribe cue if the user explicitly asks for one. Keep the active frame uncluttered during scenes.
3. **Optional Horror Bookends:**
   - Opening **`18+` Disclaimer / `সতর্কবার্তা` card** (dark moonlit silhouette BG + crisp red/white warning + **Fade-to-Black** exit), when requested or appropriate for mature horror beats.
   - Atmospheric **Cold-Open Title Overlay** (drifting fog + minimal white Bengali title) OR a crisp horror closing card (**distressed `THE END`** / minimalist **`ধন্যবাদ`** / studio presents line on pure black).

---

## 3. Audio, Voice Acting & Discrete Lip-Sync Rules

1. **Multi-Voice Dialogue + Eerie Minimal Narrator:**
   - Cast distinct character voices in `app-data/<project-id>/cast-voices.json` using the Two-Stage pipeline (`prepare-audio.ts --stage cast` → `--stage assemble`), mastering at **broadcast loudness (`-16 LUFS`, punchy presence matching reference `-15` to `-11 dB` range)**.
   - Rotate voice presets across episodes (strict gender & age match — eerie raspy/whisper presets or subtle pitch/formant drop for supernatural entities).
   - Keep `[narrator]` sparse and tense (atmosphere/time jumps only); drive suspense through dialogue, breaths, whispers, and silence.
2. **Soundscape & Sudden Silence Contrast:**
   - Pair moody looping ambience/BGM beds (`<DuckingAudioBed>`) — night crickets, distant river/wind, low horror drone, rain patter, engine hum, train clatter — with **deliberate silence drops** `0.5–1.5s` before shock reveals or empty-seat twists.
   - Layer crisp `<SfxHit>` accents: windshield wiper thump, boiling kettle/stove crackle, wooden door creak, gravel footsteps, metallic latch, whisper echo, owl/crow scatter, vehicle horn/brake screech, sudden heartbeat thud.
3. **Discrete Viseme Lip-Sync & Grounded Horror Acting:**
   - Drive speaking characters via `getEnvelopeMouthActivity()` mapped to **crisp discrete cartoon visemes** (closed neutral, slight smile/grimace, narrow open, wide open, rounded `"O"`), plus **periodic snapped eyelid blinks**.
   - Keep torso/shoulders mostly **grounded & still** during tense dialogue holds (minimal distracting bounce/swaying!). Spend acting energy on **mouth visemes, eye blinks/look direction, head tilt, and smooth forearm/hand pivot gestures** (`raisePalm`, `holdProp`, `point`, `coverEyes`, `shiver`, `walkCycle`).

---

## 4. Hybrid Visual Style Bible (Characters & Backdrops)

### A. Characters (`Cast.tsx` — Bespoke SVG Only, Zero `CharacterRig`)
- **NEVER wrap `CharacterRig`.** Hand-craft bespoke per-story SVG characters driven by `useCharacterMotion()` (`src/lib/useCharacterMotion.ts`), with **hip-pivot (`hipY`) torso anchoring** and **neck-pivot (`neckY`) head anchoring nested inside torso**.
- **Proportions & Line Weight:** Semi-realistic Bengali comic/serial anatomy — **5.5 to 7 heads tall** (never round lollipop heads), natural jawlines, expressive thick brows, aging cheek/forehead/neck lines for elders, **thin-to-medium dark ink outlines (`2–3 px`)** for crisp modern serial polish (avoid overly chunky childish strokes).
- **Hands:** Proper **5-fingered comic hands** (thumb + 4 separated fingers) on every close-up, steering/oar grip, gesture, and prop-pass insert.
- **Flat Fill + 1-Step Cel Shading:** Clean base tones with subtle single-step shadow under jaw, ear interior, neck, and sleeve folds.
- **Act-Based Outfit Continuity:** When a protagonist travels through day → journey → night → climax/hospital, give them **2–4 outfit variants** to ground time progression.
- **High Figure-Ground Contrast:** Cool desaturated dark backgrounds (`#060D1A`–`#284664`) vs warm skin tones and **1–2 bold hero accent colors** (e.g., teal/amber vehicle, crimson gamcha/potli/sash, warm lantern orange, deep magenta/cream garment).

### B. Painted Night Backdrops (`Backdrops.tsx` — Outline-Free Atmosphere)
- **Softly layered painted look (NO harsh black outlines on sky, hills, distant foliage, clouds, or fog):** Use multi-stop linear/radial SVG gradients, soft layered tree silhouettes, textured bark, hazy distant horizon lines, glowing warm amber hut/shop windows, moonlit road puddles, and water reflections.
- **Foreground Separation:** Use `<ParallaxLayer depth={0.35}>` (sky/moon/distant hills), `<ParallaxLayer depth={1.0}>` (roads/huts/actors), and `<ParallaxLayer depth={1.35}>` (passing bamboo/banana leaves, tree trunks, doorframes, window bars).
- **Interior Dark Gradient Shortcut:** For tight vehicle cabin two-shots, simplify behind the seats with a **smooth dark-grey/slate linear gradient** so 100% of viewer attention locks onto facial expressions and eye blinks.

---

## 5. Signature Horror VFX & Framing Toolkit

1. **Volumetric Headlight / Torch Beam (Upgraded 1080p):** Feathered soft-edge gradient cone (`linearGradient` + low opacity layers/soft blur) attached to hero vehicle or flashlight — smooth atmospheric falloff instead of flat sharp triangles.
2. **Windshield Glass & Sweeping Wipers:** Translucent cool/hazy glass tint with diagonal sheen stripes over front-facing driver shots, plus **animated sweeping black windshield wipers** for rain/mist tension.
3. **Multi-Layer Drifting Fog & Radial Halos:** Slow horizontal mist bands over dirt roads, rivers, cemeteries, and lampposts; soft radial halos around moon, streetlamps, headlights, clay-stove fire (`SteamWisps` + flickering orange glow), and glowing night flora.
4. **Claustrophobic Dark Vignette (`CinematicVignette`):** Heavy soft-edge black radial spotlight squeezing around night bedrooms, lonely corridors, and solitary terror beats.
5. **Delayed Ghost Reveal Staging:** Never expose full ghost detail too early. Stage **pitch-black human silhouette** inside doorways/windows/trees first, alternate shot-reverse-shot with protagonist reaction, then reveal (e.g., ash-grey pallor, eerie calm grin, or subtle glowing red eyes).
6. **Multi-Angle Hero Vehicle / Setting Reuse (6–7 Camera Setups):** Build one hero transport with reusable camera setups:
   - Wide parallax side-scrolling drive/ride
   - Front-on road approach (perspective scale-up)
   - Front-3/4 cab close-up
   - Over-the-shoulder driver back view (looking down road)
   - Interior front-facing two-shot (dark backrest gradient)
   - **Rear-view mirror / water / window reflection POV insert**
   - Extreme close-up hand-to-hand prop insert
7. **Horror Framing & Structural Devices:**
   - **Framing Device (optional):** Recurring night tea-stall / watchman post / adda spot opening the story and cutting back between acts.
   - **Spatial Variety:** Mix standard dialogue angles with **overhead top-down bed/pillow shots**, **doorway/window silhouettes**, **bird's-eye top-down village/road views**, and **empty-seat / missing-person callback twists** mirroring an earlier two-shot.

---

## 6. Editing, Transitions & Pacing

- **Average Shot Length:** **`5.0–8.0s`** (fast `2–4s` cuts during terror/revelation/ambush beats; max `~10s` only on slow atmospheric tension holds).
- **Primary Cut:** **Hard Cut** for almost all shot-reverse-shot dialogue and angle switches (no sloppy crossfade ghosting!).
- **Fade-to-Black:** Only exiting the `18+` Disclaimer / Title Card and entering/exiting the final End Card.
- **Quick Dip-to-Black (`0.8–1.5s`):** Strictly at major act, location, or time-skip transitions.
- **Framing Freedom (No Subtitle Reserve):** Since there are no bottom subtitles, compositions may use the full `1920×1080` lower third naturally (keep key faces/hands away from outer `60px` overscan edges).

---

## 7. Fresh Variation Pool (Pick New Combos Each Episode)

| Dimension | Original Ideas (Avoid Repeating Reference Stories) |
| :--- | :--- |
| **Transport / Hero Vehicle** | Night CNG, last village local bus, wooden kheya-ghat boat, goods mini-van, bicycle with dynamo lamp, night motorcycle, passenger train sleeper compartment, bullock/horse cart |
| **Signature Locations** | Foggy railway level-crossing, abandoned zamindar bari, bamboo footbridge over canal, monsoon-night tea stall, river embankment crematorium lane, locked rural hospital ward, old post office / dak-bungalow, abandoned jute mill |
| **Lead & Support Cast** | Night boatman, junior schoolteacher, railway gateman, village pharmacist/compounder, night guard, courier cyclist, stranded newlywed couple, elderly stationmaster, folk singer (baul), mysterious shawl-wrapped traveler |
| **Key Horror Props / Twist Motifs** | Wet brass key, ticking pocket watch, unclaimed train ticket, torn lantern wick, mud-stained notebook, silent ringing bell, empty reflection in mirror/river, cold untouched tea cup |

---

## 8. Verification, QA & Render Pipeline

1. **Pre-TTS Editorial & Voice Gate:**
   - `npx tsx scripts/validate-story.ts --project <project-id>`
   - `npx tsx scripts/review-story.ts --project <project-id> --lane drama`
   - User Beat-Sheet & Script approval before ElevenLabs Stage-1 (`--stage cast`) & Stage-2 (`--stage assemble`).
2. **Type-Check & Dual Pre-QA Sheets:**
   ```bash
   npx tsc --noEmit
   npx tsx scripts/batch-stills.ts --comp <ProjectId>
   ```
   Inspect `output/<comp>-pre-qa-sheet.png` and `output/<comp>-action-beats-qa.png`:
   - Confirm **ZERO `<BanglaSubtitle>` / caption pills / top `<InfoBadge>`** (clean cinema frame).
   - Confirm **bespoke semi-realistic vector characters** (no `CharacterRig`, crisp 5-fingered hands, anchored hip/neck pivots, two-arm separation).
   - Confirm **outline-free painted night backdrops** + strong cool-BG vs warm-foreground contrast.
   - Confirm **feathered headlight beams, drifting fog, heavy dark vignette on indoor night beats, and proper delayed ghost silhouette reveal**.
   - Confirm **180° eyeline continuity** and **no crossfade ghosting**.
3. **Optional 1-Minute Sample Clip Check:**
   ```bash
   npx tsx scripts/render-video.ts --comp <ProjectId> --frames 0-1440 --out output/Channel-5/<project-id>-sample-1m.mp4 --concurrency 6
   ```
4. **Mandatory Render Target Gate:** Always ask the user whether to render on **Local PC**, **Remote Server 1**, or **Remote Server 2** before starting the full 1080p render.
5. **Final Render & Verification:**
   ```bash
   npx tsx scripts/render-video.ts --comp <ProjectId> --out output/Channel-5/<project-id>.mp4 --concurrency 6
   ```
   Inspect `output/Channel-5/<project-id>-contact-sheet.png` and confirm clean video + `-16 LUFS` audio streams.
