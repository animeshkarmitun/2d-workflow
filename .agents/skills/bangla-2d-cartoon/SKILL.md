---
name: bangla-2d-cartoon
description: Visual style bible, cel-shading rules, mood color palettes, spring squash-and-stretch presets, and acting/cinematography standards for 2D Bangla story animations in this studio. Use whenever designing scenes, characters, or motion for any story project.
---

# Bangla 2D Story Cartoon — Show Style Bible

Use this style bible alongside `.agents/AGENTS.md` and the official `remotion-*` skills so every story shares a cohesive, expressive cartoon look instead of flat generic vector shapes.

---

## 1. Visual & Cel-Shading Standards
- **Stroke Hierarchy:**
  - Outer character silhouettes & major furniture: `#0f172a`, `4.0–4.5px`
  - Facial features, inner seams, collars & buttons: `#0f172a`, `2.2–3.5px`
  - Atmospheric mist, sunbeams, smoke & lighting glows: `0px` stroke
- **Dimensionality & Three Character Workflows (All Share Upgraded Camera, Audio & QA):**
  - **Choose Workflow at Project Start (Asked by Coordinator):**
    - **Workflow 1 (`bespoke` — `Project16` style → Channel 2):** `world-artist` hand-crafts **100% bespoke SVG character components** in `src/projects/<project-id>/components/Cast.tsx` sharing **only** `useCharacterMotion()` (`src/lib/useCharacterMotion.ts`), `getEnvelopeMouthActivity()`, and `src/lib/cartoonMotion.ts` (zero `CharacterRig`).
      - Define a unique head-to-body ratio, facial style, and palette per story; never draw identical lollipop heads or ping-pong ball circle hands (`<circle r={9.8}>`).
      - Draw **unique skull/jaw/cheekbone contours**, **varied eyes**, **real noses**, **distinct hair/khopa/beni/ghomta/turban/beard silhouettes**, and **real 4-fingered cartoon hands with thumbs**.
      - **Joint & Pivot Integrity (Hard Rule):** Always nest the head group inside the torso group and pivot body lean at `hipY` (`rotate(bodyRotation 0 hipY)`) and head tilt at `neckY` (`translate(0, neckY) ... rotate(headRotation) ... translate(0, -neckY)`) so heads/necks never detach or float away from shoulders during `bodyLean` or `headTilt`.
      - **Natural 3/4 Default Stance & Seated Anatomy:** Default to a relaxed **3/4 view (`threeQuarter`)** turned toward the scene partner (never dead-on `0°` mugshot rows), and implement a true **`seated` pose** with bent thighs/knees and grounded feet.
    - **Workflow 2 (`rig` — `Project13–14` style → Channel 1):** `world-artist` wraps the studio's proven **`CharacterRig` (`src/components/Characters.tsx`)** in `src/projects/<project-id>/components/Cast.tsx` with `CHARACTER_BASE_SCALES`, `groundYFor()`, and `useRigTransforms()` (reference: `src/projects/project-14/components/Cast.tsx` & `project-13/components/Cast.tsx`), adding story-specific layered dress-up (sari folds, ghomta, gamcha, glasses, hats, bags), handheld props locked to `leftWrist`/`rightWrist`, and custom animal rigs (`BhaluDog` / `MiniCat` style). Avoid flat mugshot lineups via facing turns, `bodyLean`, `headTilt`, `lookX`/`lookY`, and `kneel`/chair props.
    - **Workflow 3A (`cinematic-2d` — `bc`-inspired → Channel 1):** Supports both **60–90s punchy stories** and **8–12 min stories** (paced in 60s mini-beats). Workflow 3A is a **story-agnostic visual & directing grammar** — every new project builds its own fresh cast, wardrobe, setting, and rotated voice cast (`app-data/<project-id>/` + `src/projects/<project-id>/`). `world-artist` hand-crafts clean illustrated **3/4 & side-profile** bespoke SVG characters driven by `useCharacterMotion()` (zero `CharacterRig`) built for **waist-up / chest-up medium shots** (characters fill **60%–85% of screen height**):
      - **Anatomy, Smooth Arms & Distinct Faces (Hard Rules):** Unique skull/jaw contour, nose bridge, brow thickness, hair texture, and age lines per cast member (zero same-face clones); **compact natural necks** (`~30–38px` exposed, never giraffe tubes); **continuous rounded shoulders + curved `SleeveSegment` arms** (zero boxy sleeve corners or elbow gaps) driven by **`useSmoothArmPose()` (`src/lib/smoothArm.ts`)** with segment-level `gestureKeyframes` (never gated on `mouthOpen > 0.1`, never hard `if/else` teleporting, never jittered by raw `mouthOpenNorm`); wrapped collars & symmetric lapels; soft cheek blush; hip-pivot + nested neck-pivot integrity; and **large readable 5-finger hands**.
      - **Outline, Parallax & Background Detail (Hard Rules):** Crisp dark strokes (`#18181b`, `2.5–3.2px`) on **characters and close foreground props only**; **`0px` outlines + 25–30% lower saturation** on far background layers that still feature **real illustrated detail** (window grids, rooftops, drifting clouds, gliding distant birds, multi-lobe treetops, filled interiors, sunlit dust motes — never flat blank rectangles). Always nest `<ParallaxLayer>` **inside** `<svg>` and include bold **swaying foreground framing props** (banana/monstera leaves, doorframes, shelves) at frame edges.
      - **Dialogue Framing, Pacing, Acting, Transitions & Cutaways:** Hold wide shots only 2–3s to establish location; spend 80%+ of dialogue in waist-up / chest-up 3/4 partner shots facing **each other** (dynamically flipping middle actors in 3-/4-person scenes toward whichever partner is speaking/addressed, and keeping `lookX > 0` in actor-local space under `flipX` mirroring so eyes meet forward), keeping a brisk **`2.3–3.2s` average shot hold** (max `~3.8s`) by breaking long 8–14s monologues with listener reaction cuts and `snap` zooms on punchlines, cutting strictly on **sentence/clause pauses** while keeping actors continuously mounted (frame solo close-ups via zoom/clamp rather than hiding elements with empty chairs left behind). Use **brisk `8–12` frame `<DipToBlack mode="bridge" />`** centered on true location/time cuts (smooth `0 → 1 → 0`, never default `mode="scene"` between scenes) plus subtle `ImpactFlash` on peak shock reveals. Drive **full emotional acting**: beaming **`"happy"`** (joyful raised brows, cheek-push eye creases, rosy blush, wide closed D-grin, and **upturned smiling speaking mouths** on `"happy"`/`"warm"`/`"proud"`), **strong confrontation acting** (`"angry"` with steep V-brows, furrow lines, crimson flush, shouting/clenched mouth, pulsing `angerMark`, plus animated forehead `sweatDrop` on stress/caught-out beats), **snug ear→cheek phone holds with curled `phoneGrip` hands** (never splayed palm waving behind the ear), **context-matched listening expressions** (never smiling while lectured; close shock `"O"` mouths when `mouthOpen === 0`), and **in-world prop cutaways** inside dedicated `1.2–1.8s` silent beats with a crisp exit bridge (zero overlapping dialogue/subtitles).
      - **Audio & Mobile-First Subtitles:** Pure dialogue (**0–5% narrator cap**) scored with **multi-chapter emotional BGM arcs** from `00:00` (`volume ~0.23–0.30, duckFactor ~0.50–0.56` via `DuckingAudioBed`, switching BGM chapters across setup/conflict/relief/reflection/redemption instead of looping one bed for 6+ min) + light ambience + **dense beat-synced SFX (`~1` every `10–15s`, landing cleanly on pauses/punchlines — never stepping on dialogue or firing door-close SFX on already-seated cuts)**, `1.2s` emotional ending hold + fade-out, paired with `BanglaSubtitle variant="cinematic"` (strict single-word warm gold highlight, no speaker-name badge) and `buildCaptionChunks(..., { maxWords: 4 })` with any English Scribe words normalized in `SINGLE_WORD_FIXES`.
  - Use cel-shading (subtle shadow crescent along the far side of head/torso + soft cheek/brow highlight) in both workflows.
  - Keep `y = 690–700` as the ground/floor horizon line on `1920×1080`, and keep all focal props/characters above `y ≈ 780` to clear `BanglaSubtitle`.
- **3-Layer Depth:**
  - *Background:* Gradient sky + multi-lobe trees with trunks + labeled signboards + architectural rails/lamps (`0.3–0.6` detail density). Never leave blank placeholder rectangles.
  - *Midground:* High-contrast characters + key props (`4.5px` crisp outlines) with mandatory **ground contact shadows** beneath every character, car, bed, crate, and building.
  - *Foreground / Atmosphere:* Out-of-focus foreground silhouettes (`WarehouseForegroundSilhouettes`), `DustMotes`, `RainOverlay`, `FirelightPulse` (screen blend), `MoonlightShaft`, `DramaticSpotlight`, or `CinematicVignette`.
- **Scene-Reactive Character Rim Lighting:**
  - In fire scenes, pass `rimLightColor="#fb923c"` (`rimLightOpacity={0.68}`) on characters and pair with `FirelightPulse`.
  - In night interior scenes, pass `rimLightColor="#93c5fd"` (`rimLightOpacity={0.35}`) and pair with `MoonlightShaft`.
- **Organic Fire, No Floating Flames & Multi-Part Props:**
  - Never copy-paste 1 identical flame shape: vary `FlameCluster` `variant={0|1|2|3}`, `charredBase={true}`, and scales.
  - **No Floating Flames (Hard Rule):** Every flame must sit on a real burning object (`crate`, shutter doorway `y≈692`, burning window) with `charredBase={true}` and `FireFloorReflection` underneath, and must stay completely inside the zoomed frame (never clipped by the top edge).
  - Prop close-ups (e.g., hand holding coins) must draw distinct fingers, thumb, wrist cuff, and readable denominations — never smooth oval blobs.
- **Location Color Continuity Lock:** Keep a consistent location palette across consecutive scenes (e.g., exterior night warehouse stays `#0f172a/#1e293b` gray-blue + orange fire accents across Scene 6 and Scene 7 — never wash the whole wall red with harsh full-screen strobes).

---

## 2. Mood Color Palettes

| Story Mood | Sky / Wall Base | Accent / Light | Atmosphere Component |
| :--- | :--- | :--- | :--- |
| **Pride / Wealth (Day)** | `#38bdf8 → #bae6fd` | `#fbbf24` gold, `#f8fafc` | `CinematicVignette strength={0.22}` |
| **Insult / Confrontation** | `#1e1b4b → #450a0a` | `#ef4444` rim, `#fde047` | `DramaticSpotlight darkness={0.5}` |
| **Poor Home / Sickness** | `#334155 / #1e293b` | `#fde68a` warm lamp | `DustMotes`, `DramaticSpotlight` |
| **Fire / Danger** | `#020617` dark smoke | `#ea580c`, `#f59e0b`, `#93c5fd` sparks | `FirelightPulse`, `EmbersOverlay` |
| **Apology / Morning Dawn** | `#fde68a` warm sunbeam | `#fef08a` light shaft | `DustMotes`, `DramaticSpotlight` |
| **Hope / Final Moral** | `#0284c7 → #e0f2fe` | `#facc15` gold badge | `DustMotes`, `CinematicVignette` |

---

## 3. Remotion Motion & Cartoon Timing Rules
- **Never use CSS `transition:` or `@keyframes`.** All animation (including subtitle word pops in `BanglaSubtitle.tsx`) must use `useCurrentFrame()`, `interpolate()`, or `spring()`.
- **Spring Presets (`src/lib/cartoonMotion.ts`):**
  - `CARTOON_SPRINGS.snappy` (`damping: 12, stiffness: 210, mass: 0.7`) — sudden head turns, gestures, prop drops
  - `CARTOON_SPRINGS.heavyImpact` (`damping: 14, stiffness: 160, mass: 1.2`) — crate crashes, door slams, kneeling impact
  - `CARTOON_SPRINGS.gentleEmotion` (`damping: 20, stiffness: 85, mass: 1.0`) — emotional push-ins, comforting reaches
  - `CARTOON_SPRINGS.popIn` (`damping: 10, stiffness: 260, mass: 0.6`) — title cards & moral badges
  - `CARTOON_SPRINGS.followThrough` (`damping: 7, stiffness: 140, mass: 0.85`) — trailing hair/cloth/arm settle
- **12-Principle Motion Helpers (`src/lib/cartoonMotion.ts`):**
  - **Squash & Stretch:** Pass `computeSquashStretch(frame, impactFrame, fps)` to `squashX`/`squashY` (bottom-anchored at character feet).
  - **Anticipation:** Use `computeAnticipation(frame, actionFrame, fps)` for 6–9 frame wind-up crouch/lean before jumps, slams, or kneeling drops.
  - **Follow-Through & Overlapping Action:** Pass `computeFollowThrough(frame, triggerFrame, fps)` to `followThroughLag` on `CharacterRig` so head/hair settle 2–5 frames after body stops.
  - **Pose-to-Pose & Arcs:** Use `interpolatePoses(frame, poses)` for multi-beat choreography and `computeArcPosition(t, start, end, arcHeight)` for throws/drops/jumps.
  - **Exaggeration & Smear:** Use `<SpeedLines startFrame={...} durationFrames={3..6} direction="..." />` (`src/components/Atmosphere.tsx`) on fast dashes or sudden impacts.
  - **On-Twos Cadence:** Optionally pass `animateOnTwos={true}` (or `onTwos(frame)`) for classic 12 fps stepped cartoon punch on physical action beats inside `24 fps` timelines.

---

## 4. Acting, Eyelines & Camera Rhythm
- **Max 4–6s Shot Hold, Rule-of-Thirds & Multiplane Camera:** Use `CameraShotRig` + `computeFocusPan()` to cut between wide establishing shots (`zoom 1.0–1.15`), medium two-shots (`zoom 1.45–1.65`), **tight face close-ups (`zoom 1.85–2.08`)** on peak crying/shouting lines, and prop inserts. Use `screenTargetX` (`~700` or `~1220`) for rule-of-thirds look-room, `easing` (`"smooth"` dolly push/pull, `"linear"` pan, `"snap"` crash-zoom), `fromRollDeg`/`toRollDeg` (`1.5°–3°`) on shocks, and `<ParallaxLayer depth={0.35|1.35} blurPx={...}>` for 2.5D multiplane depth & OTS foreground framing.
- **No Twin Acting or Repeated Distress Poses (Hard Rule):** Paired characters in the same frame must NEVER share the exact same `gesture` + `expression` + `bodyLean` at the same time, and consecutive distress panels must rotate through `coverFace`, `handsOnHead`, `armsOutPanic`, `cough`, and `plead` (staggering reactions by 6–10 frames). Use `expression="scared"` + `tears`/`sweatDrop` for genuine fear/panic instead of generic surprised `"O"` mouths.
- **180-Degree Eyeline Rule:** Keep Character A on screen-left (`lookX={3}`) and Character B on screen-right (`lookX={-3}`) consistently within a scene so cuts feel natural.
- **Two-Arm & Physical Contact Rules:**
  - Never leave arms merged at `x = 0` or hidden behind the head; always drive emotions with `gesture`, `headTilt`, `sweatDrop`, `tears`, and `expression` (`sick`, `ashamed`, `relieved`, etc.).
  - Match narration verbs physically: **holding hands** (`holdHandRight` + `holdHandLeft` at `~152 * scale` px apart), **patting head** (`comfortReach` / `reachLeft` at `~125 * scale` px apart), **hugging** (`hugRight` + `hugLeft` at `~95 * scale` px apart).

---

## 5. Living Backgrounds & Ambient Life Rules (`src/components/AmbientLife.tsx`)
- **Visual Subordination (Never Compete with Actors):**
  - Far sky elements (`FlyingBirds`, `DriftingClouds`) use `0px` silhouette fills or `1.4–2.6px` soft strokes (`opacity 0.45–0.78`).
  - Background animals/debris (`StrayCat`, `StrayDog`, `WindLeaves`) use `1.8–2.2px` muted `#1e293b` strokes (never `4.5px` `#0f172a` hero outlines) and stay strictly inside `y = 500–725` to clear `BanglaSubtitle`.
- **Situation & Mood Match (No Random Distractions):**
  - Use `<AmbientSceneLayer setting="..." mood="..." scatterAtFrames={[...]} cameraZoom={zoom} />` so ambient life fits the story beat:
    - *Hope / Morning:* `DriftingClouds` + `FlyingBirds` + gentle `WindLeaves`.
    - *Quiet Street / Loneliness:* `StrayCat` walking/sitting on boundary wall or `StrayDog` trotting/sniffing (`trot` / `sniff` / `sleepCurled`).
    - *Tension / Confrontation / Fire:* Never put calm/cute walkers — use `scatterAtFrames` synced to loud SFX hits (`sfx-door-slam`, thunder, shout) so perched crows/animals startle and scatter.
    - *Night / Poor Home:* `Fireflies`, `LampMoths`, slow `CeilingFan`, or `SteamWisps`.
- **Close-Up Auto-Suppression:** Pass current `cameraZoom` into `AmbientSceneLayer` (or suppress street walkers above `zoom >= 1.65`) so tight emotional close-ups stay 100% focused on the actor's face.
