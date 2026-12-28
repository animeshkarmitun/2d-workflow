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

1. **Cloned Channel 5 Narrator + Distinct ElevenLabs Character Cast:**
   - **Default `[narrator]` (Mandatory):** Always cast `[narrator]` using the user's cloned ElevenLabs voice **`ch5_horror_narrator`** (`voiceId: "Q1HPJOuMBYVahcaEmNEd"`, registered in `app-data/voice-library/registry.json`, defaults: `stability: 0.24`, `similarityBoost: 0.80`, `style: 0.28`, `speed: 0.96`).
   - **Dynamic High/Low Pitch & Cadence Per Line:** Tag every `[narrator]` line in `script.txt` with matching ElevenLabs v4 acting controls (`[whispers]`, `[softly]`, `[hesitates]`, `[fearful]`, `[panicking]`, `[shocked]`, `[angry]`, `[shouts]`, `[sad]`, `[speed: 0.88–1.08]`, `[tone: ...]`) so pitch, energy, and pacing rise and fall naturally from hushed dread to sharp climax shocks (avoid flat monotone reads!).
   - **Other Characters (ElevenLabs Native/Library Voices):** Cast **every other speaking character** (drivers, elders, villagers, ghosts, police, women, youth) in `app-data/<project-id>/cast-voices.json` using **distinct ElevenLabs native Bangladeshi presets** (`deep`, `elder`, `male`, `young`, `villain`, `female`, `young_female`, `middle_female`, `elder_female`, `ghost`, `malek`, `ratan`, `gafur`, `jalil`, `nuru`, etc.) — **never** reuse `ch5_horror_narrator` for non-narrator roles. Rotate presets across episodes with strict gender & age matching (use eerie raspy/whisper presets or subtle pitch/formant drop for supernatural entities).
   - Run the Two-Stage pipeline (`prepare-audio.ts --stage cast` → `--stage assemble`), mastering at **broadcast loudness (`-16 LUFS`, punchy presence matching reference `-15` to `-11 dB` range)**.
   - Keep `[narrator]` tense and cinematic; weave character dialogue, breaths, whispers, and sudden silence drops together.
2. **Soundscape & Sudden Silence Contrast:**
   - Pair moody looping ambience/BGM beds (`<DuckingAudioBed>`) — night crickets, distant river/wind, low horror drone, rain patter, engine hum, train clatter — with **deliberate silence drops** `0.5–1.5s` before shock reveals or empty-seat twists.
   - Layer crisp `<SfxHit>` accents: windshield wiper thump, boiling kettle/stove crackle, wooden door creak, gravel footsteps, metallic latch, whisper echo, owl/crow scatter, vehicle horn/brake screech, sudden heartbeat thud.
3. **Discrete Viseme Lip-Sync & Script-Driven Emotion Matrix (Mandatory):**
   - Drive speaking characters via `getEnvelopeMouthActivity()` mapped to **crisp discrete cartoon visemes** (closed neutral, slight smile/grimace, narrow open, wide open, rounded `"O"`), plus **periodic snapped eyelid blinks**.
   - **Exact Script-Synced Emotion Changes (Zero Stuck Neutral Faces):** Change facial emotion, brow angle, pupil size, hand gesture, posture, and lighting **at the exact beat/frame** where `script.txt` / `VOICE_SEGMENTS[idx]` shifts mood — never hold one flat expression across a whole scene! Every active shot must map the line's emotion across **5 synchronized channels**:

| Script Emotion | Brows & Eyes | Mouth Viseme & Jaw | Posture, Hands & Micro-Motion | Lighting & Camera Reaction |
| :--- | :--- | :--- | :--- | :--- |
| **Fear / Terror (`ভয় পাওয়া`)** | High arched inner brows, wide open sclera, **shrunken pupils**, rapid side/back glances, minimal blink | Trembling tight frown or jagged open gasp/`"O"` | Hunched shoulders, `tremble` (`shakeX` 1.5–3px), **cold `sweatDrop`**, hands defensive / gripping wheel tight / covering mouth | Tighter `CinematicVignette`, cold cyan/slate rim pulse, slight `handheldIntensity`, quick breath heave |
| **Anger / Rage (`রাগ করা`)** | Deeply lowered V-slanted brows, **furrowed crease**, sharp narrowed glare, tense lower lid | Clenched teeth snarl, downturned shout, widened open roar | Forward `bodyLean`, squared chest, raised pointing finger / clenched fist, sharp jab gestures | Subtle warm-red/harsh contrast shift, fast **`snap` push-in** (`1.5–1.9×`), crisp impact shake on shout peak |
| **Tension / Dread (`টেনশন / সন্দেহ`)** | Slightly knit uneven brows, watchful darting pupils (`lookX`/`lookY`), slow cautious blinks | Pressed tight flat line or parted hushed whisper | Stiff grounded shoulders (stillness builds dread!), hand near latch/switch/handlebar, slow cautious head tilt | Deepening cool night shadows, **slow `smooth` dolly-in**, ambient fog thickening, quiet audio bed |
| **Shock / Realization (`চমকে ওঠা`)** | Instant popped-up brows, maximally wide eyes, **pinpoint pupils**, frozen blink | Instant dropped jaw / silent gasp | Sharp recoil back (`bodyLean` snap) + **brief still hold (`8–12` frames)** right after impact | Sudden **silence drop** + low boom, brief Dutch tilt (`±3°–5°`), quick crash-zoom (`snap`) |
| **Sadness / Grief / Plead** | Drooped inner-upward brows, damp shiny eyes, downward gaze (`lookY > 0`) | Quivering downward lip, soft sighed open | Bowed `headTilt`, relaxed slumped spine, hand on chest / clasping hands | Softer vignette, warm dim lamp/moon falloff, gentle hold |
| **Eerie Ghost Calm** | Almost motionless brows, **zero or unnaturally slow blinks**, locked stare at target | Subtle calm unnerving half-smile or still parted lips | Dead-still torso with **zero idle bounce** (uncanny contrast vs breathing humans!) | Cold blue/pale backlight rim, faint trailing mist, subtle vignette squeeze |

   - **No Twin Acting:** When two characters share a frame, give them distinct emotions/poses (e.g., driver gripped in `fear` glancing back vs passenger locked in `eerie calm`, or one furious vs one recoiling).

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
6. **Proper Asset & FX Engineering Checklist (Vehicle, Road, Ghost & BG):**
   - **Vehicle (`Car / CNG / Auto / Bus / Boat`) Accuracy:**
     - **Consistent Design Sheet:** Lock body color, roof/trim, grille, headlights, mirrors, number plate, interior seat color, and iron bars/frames identically across all 6–7 angles.
     - **Grounded Contact:** Tires **must rest firmly on the road plane** (zero floating gap!) with a soft dark **ground contact shadow** directly underneath the chassis.
     - **Road-Synced Motion:** Subtle vertical suspension bounce (`±1.5–3 px`), spinning wheel spokes/blurred rims matched to scroll speed (no skating!), and 5-fingered hands cleanly gripping steering wheel/handlebars/oars.
     - **Proper Cab Layer Order:** `BG → Back Seat/Passenger → Driver → Steering/Dashboard → Tinted Windshield Glass + Diagonal Sheen → Exterior Wipers → Frame Pillars`. Wipers must sweep **outside** the glass sheen!
     - **Exact Headlight & Taillight Alignment:** Emit feathered volumetric cones **from exact lamp bulb coordinates** onto the matching road slope ahead, plus soft red tail/brake glows behind.
   - **Road & Painted Night BG Accuracy:**
     - **Single Vanishing Point:** Match road perspective lines, pole heights, and tree base lines to the camera horizon and vehicle angle.
     - **Seamless Parallax Stack:** `Sky/Moon/Clouds (0.2–0.35×)` → `Distant Haze/Hills (0.5×)` → `Midground Huts/Trees/Glowing Windows (0.75–1.0×)` → `Road Surface with Puddles/Moon Reflections/Ruts (1.0×)` → `Fast Foreground Trunks/Bamboo/Leaves (1.35×, optional slight blur)`. Looping scrolling segments must wrap **seamlessly** with zero pop or gap!
     - **Environmental Life:** Slow drifting ground mist, gentle foliage sway, subtle water moon-ripples, and lamp moths/fireflies only where mood-appropriate.
   - **Ghost & Supernatural FX Accuracy:**
     - **Readability on Dark BG:** Always separate the ghost from muddy black walls/trees using a subtle **cool-blue/pale-moonlight rim light** or faint misty halo behind the silhouette.
     - **3-Stage Tension Escalation:** (1) *Presence/Hint* (mirror/window reflection, distant silhouette, flicker) → (2) *Uncanny* (ash-grey pallor, zero blink, dead-still posture, faint mist along hem) → (3) *Reveal/Climax* (hollow or subtle glowing red eyes, tight vignette, silence drop + audio sting).
     - **Explicit Grounding Rule:** Either **plant feet firmly** with contact shadow (physical apparition) OR **intentionally hover** with soft trailing mist masking the lower hem/feet (spectral apparition) — never accidental floating!

7. **Multi-Angle Hero Vehicle / Setting Reuse (6–7 Camera Setups):** Build one hero transport with reusable camera setups:
   - Wide parallax side-scrolling drive/ride
   - Front-on road approach (perspective scale-up)
   - Front-3/4 cab close-up
   - Over-the-shoulder driver back view (looking down road)
   - Interior front-facing two-shot (dark backrest gradient)
   - **Rear-view mirror / water / window reflection POV insert**
   - Extreme close-up hand-to-hand prop insert
8. **Horror Framing & Structural Devices:**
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
   - Confirm **script-matched emotion accuracy** on key fear, anger, tension, and shock peak frames (brows, shrunken/wide pupils, mouth viseme, `sweatDrop`/`tremble`, posture, reactive lighting/vignette — zero stuck neutral faces and zero twin acting!).
   - Confirm **bespoke semi-realistic vector characters** (no `CharacterRig`, crisp 5-fingered hands, anchored hip/neck pivots, two-arm separation).
   - Confirm **vehicle, road, BG & ghost engineering**: tires grounded on road with contact shadow, seamless scrolling BG (no seam jump), proper cab glass/wiper layer order, headlights aligned cleanly to bulbs, feathered fog/vignette, and readable ghost rim-lighting + delayed silhouette reveal.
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
