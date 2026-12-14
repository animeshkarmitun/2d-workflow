import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  PuddleRipples,
  RainOverlay,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LAYER_MAP,
  PROJECT14_COORDINATES,
  ShikdarCourtyardBackdrop,
  YellowCngAuto,
} from "../components/Backdrops";
import {
  AlamgirCharacter,
  CourtyardGoat,
  LatifaCharacter,
  MakbulCharacter,
  MasumCharacter,
  RahelaCharacter,
  TekkaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const OUTLINE = "#0f172a";

const s5Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s5Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s5Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s5Start).toFixed(3));

// Key local timings (Scene 5 starts at s5Start = 519.66s)
const SEG81_START = localSecOf(seg(81).startSec); // 7.61s - Alamgir turning to leave, CNG arrives
const CNG_ARRIVE_SEC = localSecOf(seg(81).endSec - 0.4); // 12.97s
const HORN_HONK_SEC = localSecOf(seg(82).startSec + 0.4); // 14.07s
const SEG82_END = localSecOf(seg(82).endSec); // 21.19s - CNG stops, Masum steps out
const SEG83_START = localSecOf(seg(83).startSec); // 21.54s - Masum complains about smell
const SEG84_START = localSecOf(seg(84).startSec); // 28.56s - Masum leaps without looking
const MUD_SPLAT_SEC = localSecOf(seg(84).endSec - 0.15); // 33.45s (s5-mud-splat-fall)
const SEG85_START = localSecOf(seg(85).startSec); // 33.90s - Falls flat in gutter mud
const SEG86_START = localSecOf(seg(86).startSec); // 40.49s - Sunglasses fly by goat
const SEG87_START = localSecOf(seg(87).startSec); // 45.83s - Masum gets up screaming
const SEG88_START = localSecOf(seg(88).startSec); // 50.49s - Masum rants about shoes & hair gel
const SEG89_START = localSecOf(seg(89).startSec); // 57.92s - Makbul tries to help
const SEG90_START = localSecOf(seg(90).startSec); // 63.82s - Masum demands 1 crore dowry
const SEG91_START = localSecOf(seg(91).startSec); // 70.51s - Tekka raises bamboo stick
const SEG92_START = localSecOf(seg(92).startSec); // 74.97s - Tekka mocks "আস্ত কাদা-ভূত!"
const SEG93_START = localSecOf(seg(93).startSec); // 82.47s - Latifa steps forward
const SEG94_START = localSecOf(seg(94).startSec); // 86.53s - Latifa rebukes Masum
const SEG95_START = localSecOf(seg(95).startSec); // 93.47s - Latifa rejects marriage
const SEG96_START = localSecOf(seg(96).startSec); // 98.81s - Makbul folds hands firmly
const SEG97_START = localSecOf(seg(97).startSec); // 104.07s - Makbul tells Masum to leave
const SEG98_START = localSecOf(seg(98).startSec); // 111.01s - Masum storms back to CNG
const CNG_ZOOM_OFF_SEC = localSecOf(seg(98).endSec - 0.2); // 116.66s (s5-cng-zoom-off)
const SEG99_START = localSecOf(seg(99).startSec); // 117.16s - CNG zooms off

// Frame milestones
const HORN_HONK_FRAME = Math.round(HORN_HONK_SEC * FPS);
const MASUM_SLIP_FRAME = Math.round((MUD_SPLAT_SEC - 0.5) * FPS);
const MUD_SPLAT_FRAME = Math.round(MUD_SPLAT_SEC * FPS);
const MASUM_STAND_FRAME = Math.round((SEG87_START + 0.05) * FPS);
const CNG_ZOOM_OFF_FRAME = Math.round(CNG_ZOOM_OFF_SEC * FPS);

// Courtyard stage anchors (ground horizon y = 695)
const RAHELA_X = 225;
const ALAMGIR_X = 370;
const GOAT_X = PROJECT14_COORDINATES.courtyardGoatPos.x; // 495
const GOAT_Y = PROJECT14_COORDINATES.courtyardGoatPos.y; // 695
const MAKBUL_X = 670;
const LATIFA_BASE_X = 840;
const LATIFA_FRONT_X = 905;
const TEKKA_X = 1040;
const MUD_PUDDLE_X = PROJECT14_COORDINATES.courtyardMudPuddlePos.x; // 1260
const MUD_PUDDLE_Y = PROJECT14_COORDINATES.courtyardMudPuddlePos.y; // 708
const MASUM_CNG_EXIT_X = 1410;
const CNG_STOP_X = PROJECT14_COORDINATES.courtyardCngStopPos.x; // 1510

const SCENE5_SHOTS: CameraShot[] = [
  // Seg 80 (0..7.435s): Damp muddy courtyard establishing after drizzle
  s5Shot("S145", { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 475 }),
  s5Shot("S146", { fromZoom: 1.46, toZoom: 1.56, focusX: 1220, focusY: 540 }),

  // Seg 81 (7.435..13.52s): Embarrassed Alamgir turns to leave; CNG putt-putts in
  s5Shot("S147", { fromZoom: 1.85, toZoom: 1.96, focusX: ALAMGIR_X, focusY: 455 }),
  s5Shot("S148", {
    fromZoom: 1.04,
    toZoom: 1.1,
    focusX: 960,
    focusY: 485,
    handheldIntensity: 0.45,
  }),

  // Seg 82 (13.52..21.365s): Yellow CNG splashes to stop at gate; Masum steps out
  s5Shot("S149", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 1480,
    focusY: 500,
    handheldIntensity: 0.65,
    shakeEvents: [{ startFrame: HORN_HONK_FRAME, durationFrames: 8, intensity: 5.5 }],
  }),
  s5Shot("S150", { fromZoom: 1.86, toZoom: 1.98, focusX: MASUM_CNG_EXIT_X, focusY: 445 }),

  // Seg 83 (21.365..28.41s): Masum sneers "উফ! কী বাজে গন্ধ!"
  s5Shot("S151", { fromZoom: 1.9, toZoom: 2.04, focusX: MASUM_CNG_EXIT_X, focusY: 440 }),
  s5Shot("S152", { fromZoom: 1.5, toZoom: 1.62, focusX: 1180, focusY: 475 }),

  // Seg 84 (28.41..33.75s): Masum leaps without looking -> slips!
  s5Shot("S153", {
    fromZoom: 1.5,
    toZoom: 1.64,
    focusX: 1320,
    focusY: 500,
    handheldIntensity: 0.75,
    shakeEvents: [{ startFrame: MUD_SPLAT_FRAME, durationFrames: 12, intensity: 9.5 }],
  }),

  // Seg 85 (33.75..40.315s): Splash face-down into black gutter mud!
  s5Shot("S154", {
    fromZoom: 1.58,
    toZoom: 1.7,
    focusX: MUD_PUDDLE_X - 75,
    focusY: 585,
    handheldIntensity: 0.8,
  }),
  s5Shot("S155", { fromZoom: 1.86, toZoom: 1.98, focusX: MUD_PUDDLE_X - 95, focusY: 585 }),

  // Seg 86 (40.315..45.68s): Sunglasses fly near startled goat; silk panjabi black with mud
  s5Shot("S156", { fromZoom: 1.54, toZoom: 1.65, focusX: 600, focusY: 555 }),

  // Seg 87–88 (45.68..57.77s): Mud-soaked Masum scrambles up ranting
  s5Shot("S157", {
    fromZoom: 1.88,
    toZoom: 2.04,
    focusX: MUD_PUDDLE_X,
    focusY: 445,
    handheldIntensity: 0.6,
  }),
  s5Shot("S158", { fromZoom: 1.5, toZoom: 1.62, focusX: 1170, focusY: 475 }),
  s5Shot("S159", { fromZoom: 1.9, toZoom: 2.02, focusX: MUD_PUDDLE_X, focusY: 445 }),

  // Seg 89 (57.77..63.67s): Makbul offers help apologetically
  s5Shot("S160", { fromZoom: 1.86, toZoom: 1.96, focusX: MAKBUL_X, focusY: 450 }),
  s5Shot("S161", { fromZoom: 1.46, toZoom: 1.56, focusX: 680, focusY: 475 }),

  // Seg 90 (63.67..70.36s): Masum waves off & demands 1 crore dowry
  s5Shot("S162", { fromZoom: 1.9, toZoom: 2.04, focusX: MUD_PUDDLE_X, focusY: 445 }),
  s5Shot("S163", { fromZoom: 1.52, toZoom: 1.62, focusX: 1165, focusY: 470 }),

  // Seg 91–92 (70.36..82.32s): Tekka raises bamboo stick & calls him "আস্ত কাদা-ভূত!"
  s5Shot("S164", { fromZoom: 1.54, toZoom: 1.64, focusX: 1170, focusY: 475 }),
  s5Shot("S165", { fromZoom: 1.9, toZoom: 2.02, focusX: TEKKA_X, focusY: 445 }),
  s5Shot("S166", { fromZoom: 1.52, toZoom: 1.62, focusX: 1180, focusY: 470 }),

  // Seg 93–95 (82.32..98.66s): Latifa steps forward fiercely & rejects Masum
  s5Shot("S167", { fromZoom: 1.52, toZoom: 1.62, focusX: 1160, focusY: 470 }),
  s5Shot("S168", { fromZoom: 1.9, toZoom: 2.04, focusX: LATIFA_FRONT_X, focusY: 445 }),
  s5Shot("S169", { fromZoom: 1.52, toZoom: 1.64, focusX: 1165, focusY: 470 }),
  s5Shot("S170", { fromZoom: 1.92, toZoom: 2.06, focusX: LATIFA_FRONT_X, focusY: 440 }),

  // Seg 96–97 (98.66..110.86s): Makbul folds hands firmly & tells Masum to leave
  s5Shot("S171", { fromZoom: 1.48, toZoom: 1.58, focusX: 620, focusY: 470 }),
  s5Shot("S172", { fromZoom: 1.9, toZoom: 2.02, focusX: MAKBUL_X, focusY: 445 }),
  s5Shot("S173", { fromZoom: 1.46, toZoom: 1.56, focusX: 690, focusY: 470 }),

  // Seg 98 (110.86..117.01s): Masum storms back into yellow CNG
  s5Shot("S174", { fromZoom: 1.86, toZoom: 1.96, focusX: 1320, focusY: 455 }),
  s5Shot("S175", {
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 1440,
    focusY: 495,
    handheldIntensity: 0.5,
  }),

  // Seg 99 (117.01..121.94s): CNG zooms off right blowing exhaust smoke
  s5Shot("S176", {
    fromZoom: 1.12,
    toZoom: 1.04,
    focusX: 1120,
    focusY: 485,
    handheldIntensity: 0.7,
    shakeEvents: [{ startFrame: CNG_ZOOM_OFF_FRAME, durationFrames: 10, intensity: 6.5 }],
  }),
];

function getCameraZoomAtFrame(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE5_SHOTS, localSec);

  const alamgirMouth = getCharacterMouth("alamgir", globalSec);
  const makbulMouth = getCharacterMouth("makbul", globalSec);
  const latifaMouth = getCharacterMouth("latifa", globalSec);
  const tekkaMouth = getCharacterMouth("tekka", globalSec);
  const masumMouth = getCharacterMouth("masum", globalSec);

  const rahelaY = groundYFor("rahela", PROJECT14_COORDINATES.groundY);
  const alamgirY = groundYFor("alamgir", PROJECT14_COORDINATES.groundY);
  const makbulY = groundYFor("makbul", PROJECT14_COORDINATES.groundY);
  const latifaY = groundYFor("latifa", PROJECT14_COORDINATES.groundY);
  const tekkaY = groundYFor("tekka", PROJECT14_COORDINATES.groundY);
  const masumY = groundYFor("masum", PROJECT14_COORDINATES.groundY);

  // Light drizzle tapering smoothly to damp courtyard puddles
  const drizzleOpacity = interpolate(localSec, [0, 12, 30], [0.38, 0.16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------------- Yellow CNG Auto Choreography ----------------
  const cngArriveProgress = interpolate(
    localSec,
    [CNG_ARRIVE_SEC - 0.5, SEG82_END - 4.8],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const cngDepartProgress = interpolate(
    localSec,
    [CNG_ZOOM_OFF_SEC, SEG99_START + 3.8],
    [0, 1],
    {
      easing: Easing.in(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const cngVisible = localSec >= CNG_ARRIVE_SEC - 0.6;
  const cngDeparting = localSec >= CNG_ZOOM_OFF_SEC;
  const cngX = cngDeparting
    ? CNG_STOP_X + (2250 - CNG_STOP_X) * cngDepartProgress
    : 2150 + (CNG_STOP_X - 2150) * cngArriveProgress;

  const cngWheelPhase = cngDeparting
    ? (localSec - CNG_ZOOM_OFF_SEC) * FPS * 18
    : localSec < SEG82_END - 4.8
      ? -(localSec - (CNG_ARRIVE_SEC - 0.5)) * FPS * 14
      : 0;
  const cngExhaust =
    (localSec >= CNG_ARRIVE_SEC - 0.5 && localSec < SEG82_END - 2.5) ||
    localSec >= SEG98_START + 3.2;

  // ---------------- Goat Reactions ----------------
  const goatStartled =
    (localSec >= HORN_HONK_SEC - 0.2 && localSec <= HORN_HONK_SEC + 3.0) ||
    (localSec >= MUD_SPLAT_SEC && localSec <= SEG86_START + 4.0);

  // ---------------- Masum Choreography ----------------
  const masumOutOfCng =
    localSec >= SEG82_END - 4.5 && localSec < CNG_ZOOM_OFF_SEC - 0.1;

  // Slip & tumble anticipation + parabolic arc into mud puddle (x: 1410 -> 1260)
  const masumSlipAnticipation = computeAnticipation(frame, MASUM_SLIP_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 14,
    squashAmount: 0.16,
  });

  const tumbleT = interpolate(
    localSec,
    [MUD_SPLAT_SEC - 0.5, MUD_SPLAT_SEC + 0.1],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const isTumbling =
    localSec >= MUD_SPLAT_SEC - 0.5 && localSec < MUD_SPLAT_SEC + 0.1;
  const tumblePos = computeArcPosition(
    tumbleT,
    { x: MASUM_CNG_EXIT_X, y: masumY },
    { x: MUD_PUDDLE_X, y: masumY + 12 },
    92
  );

  // Impact squash, push-up anticipation (8 frames) & follow-through
  const mudImpactSquash = computeSquashStretch(frame, MUD_SPLAT_FRAME, FPS, 0.22);
  const standAnticipation = computeAnticipation(frame, MASUM_STAND_FRAME, FPS, {
    windupFrames: 8,
    windupAmount: 10,
    squashAmount: 0.16,
  });
  const standSquash = computeSquashStretch(frame, MASUM_STAND_FRAME, FPS, 0.16);
  const mudFollow = computeFollowThrough(frame, MUD_SPLAT_FRAME, FPS, {
    amplitude: 8,
  });

  // Storm back into CNG at seg 98
  const masumStormBackProgress = interpolate(
    localSec,
    [SEG98_START + 2.5, CNG_ZOOM_OFF_SEC - 0.2],
    [0, 1],
    {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const masumWalkingToCng =
    localSec >= SEG98_START + 2.5 && localSec < CNG_ZOOM_OFF_SEC - 0.1;

  const masumX =
    localSec < MUD_SPLAT_SEC - 0.5
      ? MASUM_CNG_EXIT_X + masumSlipAnticipation.offset
      : isTumbling
        ? tumblePos.x
        : localSec < SEG98_START + 2.5
          ? MUD_PUDDLE_X
          : MUD_PUDDLE_X + (CNG_STOP_X - 35 - MUD_PUDDLE_X) * masumStormBackProgress;

  const masumCurrY = isTumbling ? tumblePos.y : masumY;
  // Prone face-down mud splat across ALL of seg 85–86, then 8-frame push-up scramble into SEG87_START
  const masumProneStart = MUD_SPLAT_SEC + 0.05;
  const masumPushupStart = SEG87_START - 0.35;
  const masumStandDone = SEG87_START + 0.05;
  const masumProneBlend =
    localSec < masumProneStart || localSec >= masumStandDone
      ? 0
      : localSec < masumPushupStart
        ? 1
        : interpolate(localSec, [masumPushupStart, masumStandDone], [1, 0], {
            easing: Easing.out(Easing.quad),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
  const masumInMudPose = masumProneBlend > 0.01;
  const proneFlail =
    masumProneBlend > 0.8 ? Math.sin(frame * 0.55) * 3.5 : 0;
  const proneAngle = -82 * masumProneBlend + proneFlail;
  const proneDropY = 69 * masumProneBlend;

  // Mutually exclusive switch at impact frame!
  const isMudCovered = frame >= MUD_SPLAT_FRAME;
  const wearingSunglasses = !isMudCovered;

  // Flying sunglasses arc from (1260, 560) to near goat (565, 686)
  const showFlyingGlasses = localSec >= MUD_SPLAT_SEC + 0.05;
  const glassesFlyT = interpolate(
    localSec,
    [MUD_SPLAT_SEC + 0.05, SEG86_START + 1.2],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const glassesPos = computeArcPosition(
    glassesFlyT,
    { x: MUD_PUDDLE_X, y: 540 },
    { x: GOAT_X + 72, y: 686 },
    230
  );

  // ---------------- Courtyard Family Choreography ----------------
  // Alamgir turns briefly in shame at seg 81, then stands quietly watching on left
  const alamgirTurnX = interpolate(
    localSec,
    [SEG81_START, SEG81_START + 2.5, HORN_HONK_SEC, HORN_HONK_SEC + 1.5],
    [ALAMGIR_X, ALAMGIR_X + 35, ALAMGIR_X + 35, ALAMGIR_X],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Latifa steps forward fiercely at seg 93
  const latifaStepForward = interpolate(
    localSec,
    [SEG93_START + 0.2, SEG93_START + 1.8],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const latifaX =
    LATIFA_BASE_X + (LATIFA_FRONT_X - LATIFA_BASE_X) * latifaStepForward;
  const latifaWalking =
    localSec >= SEG93_START + 0.2 && localSec < SEG93_START + 1.8;

  // Mud splash droplets bursting right after MUD_SPLAT_FRAME
  const splashRel = frame - MUD_SPLAT_FRAME;
  const showMudSplash = splashRel >= 0 && splashRel <= 20;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE5_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Damp Muddy Shikdar Courtyard Backdrop */}
          <ShikdarCourtyardBackdrop weatherMode="dampMuddy" />

          {/* 2. Living Ambient Layer Behind Actors */}
          <AmbientSceneLayer
            setting={AMBIENT_LAYER_MAP.scene5.setting}
            mood={AMBIENT_LAYER_MAP.scene5.mood}
            wind={AMBIENT_LAYER_MAP.scene5.wind}
            wallY={AMBIENT_LAYER_MAP.scene5.wallY}
            groundY={AMBIENT_LAYER_MAP.scene5.groundY}
            scatterAtFrames={[HORN_HONK_FRAME, MUD_SPLAT_FRAME, CNG_ZOOM_OFF_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Mud puddle ripples */}
          <PuddleRipples
            ripples={[
              {
                cx: MUD_PUDDLE_X,
                cy: MUD_PUDDLE_Y + 6,
                rx: 138,
                ry: 16,
              },
            ]}
          />

          {/* 3. Courtyard Goat (x = 495, y = 695) tied to stake (410, 692) */}
          <CourtyardGoat
            x={GOAT_X}
            y={GOAT_Y}
            scale={0.92}
            munching={!goatStartled}
            startled={goatStartled}
            ropeToX={PROJECT14_COORDINATES.courtyardGoatStakePos.x}
            ropeToY={PROJECT14_COORDINATES.courtyardGoatStakePos.y}
          />

          {/* Masum's flying / dropped sunglasses near goat */}
          {showFlyingGlasses && (
            <g
              transform={`translate(${glassesPos.x}, ${glassesPos.y}) rotate(${
                glassesFlyT < 1 ? glassesFlyT * 520 : 18
              }) scale(0.85)`}
            >
              <rect
                x={-28}
                y={-8}
                width={24}
                height={15}
                rx={4}
                fill="#0f172a"
                stroke="#fbbf24"
                strokeWidth={2.5}
              />
              <rect
                x={4}
                y={-8}
                width={24}
                height={15}
                rx={4}
                fill="#0f172a"
                stroke="#fbbf24"
                strokeWidth={2.5}
              />
              <line x1={-4} y1={-3} x2={4} y2={-3} stroke="#fbbf24" strokeWidth={2.8} />
            </g>
          )}

          {/* 4. Shikdar Family & Alamgir (Left side, facing right toward Masum & Gate) */}
          <RahelaCharacter
            x={RAHELA_X}
            y={rahelaY}
            flipX={false}
            expression={
              localSec >= MUD_SPLAT_SEC && localSec < SEG89_START
                ? "shocked"
                : localSec >= SEG96_START
                  ? "relieved"
                  : localSec >= SEG93_START
                    ? "angry"
                    : "neutral"
            }
            gesture={
              localSec >= MUD_SPLAT_SEC && localSec < SEG89_START
                ? "coverFace"
                : localSec >= SEG96_START
                  ? "comfortReach"
                  : localSec >= SEG93_START
                    ? "handOnHeart"
                    : "idle"
            }
            aanchalCoverMouth={localSec >= MUD_SPLAT_SEC && localSec < SEG89_START}
            bodyLean={
              localSec >= MUD_SPLAT_SEC && localSec < SEG89_START
                ? -4
                : localSec >= SEG96_START
                  ? 2
                  : 1
            }
            lookX={3}
            lookY={1}
          />

          <AlamgirCharacter
            x={alamgirTurnX}
            y={alamgirY}
            flipX={false}
            tapeMode="tuckedUnderArm"
            expression={
              localSec < HORN_HONK_SEC
                ? "ashamed"
                : localSec < SEG94_START
                  ? "shocked"
                  : "relieved"
            }
            gesture={
              localSec < HORN_HONK_SEC
                ? "idle"
                : localSec < SEG94_START
                  ? "handOnHeart"
                  : "idle"
            }
            mouthOpen={alamgirMouth}
            headTilt={localSec < HORN_HONK_SEC ? 9 : -2}
            bodyLean={localSec < HORN_HONK_SEC ? -3 : 2}
            lookX={3}
            lookY={localSec < HORN_HONK_SEC ? 3 : 0}
          />

          <MakbulCharacter
            x={MAKBUL_X}
            y={makbulY}
            flipX={false}
            expression={
              localSec >= MUD_SPLAT_SEC && localSec < SEG89_START
                ? "shocked"
                : localSec >= SEG89_START && localSec < SEG92_START
                  ? "ashamed"
                  : localSec >= SEG96_START
                    ? "angry"
                    : "sad"
            }
            gesture={
              localSec >= SEG89_START && localSec < SEG90_START
                ? "comfortReach"
                : localSec >= SEG96_START
                  ? "plead"
                  : localSec >= MUD_SPLAT_SEC && localSec < SEG89_START
                    ? "handsOnHead"
                    : "idle"
            }
            mouthOpen={makbulMouth}
            sweatDrop={localSec >= SEG89_START && localSec < SEG94_START}
            headTilt={localSec >= SEG89_START && localSec < SEG92_START ? 6 : -2}
            bodyLean={localSec >= SEG96_START ? 5 : localSec >= SEG89_START ? 3 : 0}
            lookX={3}
            lookY={1}
          />

          <LatifaCharacter
            x={latifaX}
            y={latifaY}
            flipX={false}
            pose={latifaWalking ? "sideWalk" : "front"}
            walkPhase={latifaWalking ? frame * 0.34 : 0}
            ghomta={false}
            expression={
              localSec >= MUD_SPLAT_SEC && localSec < SEG92_START
                ? "shocked"
                : localSec >= SEG93_START
                  ? "angry"
                  : "neutral"
            }
            gesture={
              localSec >= SEG94_START && localSec < SEG96_START
                ? "waveOff"
                : localSec >= SEG96_START
                  ? "handOnHeart"
                  : localSec >= MUD_SPLAT_SEC && localSec < SEG89_START
                    ? "armsOutPanic"
                    : "idle"
            }
            pointingRight={localSec >= SEG95_START && localSec < SEG96_START}
            mouthOpen={latifaMouth}
            bodyLean={localSec >= SEG93_START ? 6 : -2}
            headTilt={localSec >= SEG94_START ? -4 : 0}
            lookX={3}
            lookY={0}
          />

          <TekkaCharacter
            x={TEKKA_X}
            y={tekkaY}
            flipX={false}
            holdingBambooStick={localSec >= SEG91_START}
            expression={
              localSec >= SEG91_START && localSec < SEG98_START
                ? "angry"
                : localSec >= MUD_SPLAT_SEC && localSec < SEG91_START
                  ? "shocked"
                  : "neutral"
            }
            gesture={
              localSec >= SEG91_START && localSec < SEG93_START
                ? "comfortReach"
                : localSec >= MUD_SPLAT_SEC && localSec < SEG91_START
                  ? "waveOff"
                  : "idle"
            }
            mouthOpen={tekkaMouth}
            bodyLean={localSec >= SEG91_START && localSec < SEG93_START ? 7 : 2}
            headTilt={localSec >= SEG92_START && localSec < SEG93_START ? -4 : 0}
            lookX={3}
            lookY={0}
          />

          {/* 5. Yellow CNG Auto-Rickshaw (Right gate) */}
          {cngVisible && (
            <YellowCngAuto
              x={cngX}
              y={PROJECT14_COORDINATES.groundY}
              flip={cngDeparting}
              wheelPhase={cngWheelPhase}
              exhaustActive={cngExhaust}
            />
          )}

          {/* 6. Masum BSc (Right side, facing left toward family until storming back) */}
          {masumOutOfCng && (
            <g
              transform={
                isTumbling
                  ? `rotate(${-tumbleT * 95}, ${masumX}, ${masumCurrY + 95})`
                  : masumInMudPose
                    ? `translate(0, ${proneDropY.toFixed(1)}) rotate(${proneAngle.toFixed(1)}, ${masumX}, ${masumCurrY + 100})`
                    : undefined
              }
            >
              <MasumCharacter
                x={masumX}
                y={masumCurrY}
                flipX={!masumWalkingToCng}
                showShadow={!isTumbling && !masumInMudPose}
                pose={masumWalkingToCng ? "sideWalk" : "front"}
                walkPhase={masumWalkingToCng ? frame * 0.38 : 0}
                wearingSunglasses={wearingSunglasses}
                mudCovered={isMudCovered}
                holdingCaneOrRing={!isMudCovered && localSec < MUD_SPLAT_SEC - 0.5}
                expression={
                  isTumbling || masumInMudPose
                    ? "shocked"
                    : localSec >= SEG87_START
                      ? "angry"
                      : localSec >= SEG83_START
                        ? "angry"
                        : "relieved"
                }
                gesture={
                  isTumbling || masumInMudPose
                    ? "armsOutPanic"
                    : localSec >= SEG90_START && localSec < SEG91_START
                      ? "waveOff"
                      : localSec >= SEG87_START && localSec < SEG89_START
                        ? "handsOnHead"
                        : localSec >= SEG83_START && localSec < SEG84_START
                          ? "waveOff"
                          : "handOnHeart"
                }
                tremble={masumInMudPose || (localSec >= SEG87_START && localSec < SEG98_START)}
                sweatDrop={localSec >= SEG87_START && localSec < SEG92_START}
                mouthOpen={masumMouth}
                squashX={
                  masumInMudPose
                    ? mudImpactSquash.scaleX
                    : localSec >= SEG87_START && localSec < SEG88_START
                      ? standSquash.scaleX * standAnticipation.squashX
                      : masumSlipAnticipation.squashX
                }
                squashY={
                  masumInMudPose
                    ? mudImpactSquash.scaleY
                    : localSec >= SEG87_START && localSec < SEG88_START
                      ? standSquash.scaleY * standAnticipation.squashY
                      : masumSlipAnticipation.squashY
                }
                followThroughLag={mudFollow}
                bodyLean={masumInMudPose ? 0 : localSec >= SEG87_START ? -4 : -2}
                lookX={3}
                lookY={0}
              />
            </g>
          )}

          {/* Slapstick Mud Splash Droplets Burst at Impact */}
          {showMudSplash && (
            <g transform={`translate(${MUD_PUDDLE_X}, ${MUD_PUDDLE_Y})`}>
              {[
                { dx: -115, dy: -95, r: 12 },
                { dx: -72, dy: -135, r: 9 },
                { dx: -28, dy: -155, r: 11 },
                { dx: 34, dy: -145, r: 10 },
                { dx: 82, dy: -120, r: 13 },
                { dx: 125, dy: -85, r: 9 },
              ].map((d, i) => {
                const p = splashRel / 20;
                const x = d.dx * p;
                const y = d.dy * Math.sin(p * Math.PI);
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={d.r * (1 - p * 0.4)}
                    fill={i % 2 === 0 ? "#451a03" : "#292524"}
                    stroke={OUTLINE}
                    strokeWidth={2}
                    opacity={1 - p * 0.8}
                  />
                );
              })}
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* SpeedLines on slapstick slip/splat & CNG zoom-off */}
      <SpeedLines
        startFrame={MASUM_SLIP_FRAME}
        durationFrames={8}
        direction="left"
        color="#fef08a"
        opacity={0.62}
      />
      <SpeedLines
        startFrame={MUD_SPLAT_FRAME}
        durationFrames={7}
        direction="radial"
        color="#d6d3d1"
        opacity={0.7}
      />
      <SpeedLines
        startFrame={CNG_ZOOM_OFF_FRAME}
        durationFrames={14}
        direction="right"
        opacity={0.68}
      />

      {/* Tapering drizzle at scene opening */}
      {drizzleOpacity > 0.01 && (
        <RainOverlay intensity={36} windAngleDeg={10} opacity={drizzleOpacity} />
      )}

      <CinematicVignette strength={0.28} />
    </AbsoluteFill>
  );
};
