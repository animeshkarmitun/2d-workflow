import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import {
  FlashbackTransition,
  ImpactFlash,
} from "../../../components/SceneTransition";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  PROJECT17_AMBIENT_CONFIG,
  PROJECT17_COORDINATES,
  TwilightLaneBackdrop,
  type Project17AmbientKey,
} from "../components/Backdrops";
import {
  BlackDog,
  ChocolatePacketProp,
  MiniCat,
  Rimi,
  groundYFor,
  type BlackDogState,
  type MiniPose,
  type RimiGesture,
  type RimiPose,
} from "../components/Cast";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
  seg,
} from "../storyData";

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s1Start).toFixed(3));

const s1Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Key scene-local timing anchors (seconds)
const SEG1_START = localSecOf(seg(1).startSec); // ~9.41s: narrator describes brick lane & trip
const SEG2_START = localSecOf(seg(2).startSec); // ~22.00s: Rimi on ground screaming as dog closes in
const SEG2_END = localSecOf(seg(2).endSec);     // ~33.44s: MiniCat leaps right at seg(2).endSec
const FREEZE_SEC = Number((SEG2_END + 0.35).toFixed(3)); // ~33.79s: B&W freeze-frame clash

const TRIP_START_SEC = 14.3;
const TRIP_LAND_SEC = 14.85;
const TRIP_FRAME = Math.round(TRIP_START_SEC * FPS);
const LAND_FRAME = Math.round(TRIP_LAND_SEC * FPS);

const DOG_BARK1_FRAME = Math.round(0.1 * FPS);
const DOG_BARK2_FRAME = Math.round((SEG2_END - 2.6) * FPS);
const DOG_LUNGE_SEC = SEG2_END - 1.65;
const DOG_LUNGE_FRAME = Math.round(DOG_LUNGE_SEC * FPS);

const MINI_APPEAR_SEC = SEG2_END - 0.55;
const MINI_LEAP_START_SEC = SEG2_END - 0.15;
const MINI_LEAP_START_FRAME = Math.round(MINI_LEAP_START_SEC * FPS);
const FREEZE_FRAME = Math.round(FREEZE_SEC * FPS);

const SCENE1_SHOTS: CameraShot[] = [
  // Seg 0: Cold-open panic chase along twilight lane
  s1Shot("S001", {
    fromZoom: 1.24,
    toZoom: 1.12,
    focusX: 1240,
    focusY: 545,
    easing: "snap",
    fromRollDeg: 2.0,
    toRollDeg: 0,
    handheldIntensity: 0.78,
    shakeEvents: [{ startFrame: DOG_BARK1_FRAME, durationFrames: 12, intensity: 11 }],
  }),
  s1Shot("S002", {
    fromZoom: 1.62,
    toZoom: 1.82,
    focusX: 1020,
    focusY: 545,
    screenTargetX: 740,
    easing: "linear",
    handheldIntensity: 0.85,
  }),

  // Seg 1: Narrow brick lane, heavy backpack, trips on protruding brick
  s1Shot("S003", {
    fromZoom: 1.04,
    toZoom: 1.16,
    focusX: 960,
    focusY: 520,
    easing: "smooth",
    handheldIntensity: 0.55,
  }),
  s1Shot("S004", {
    fromZoom: 1.48,
    toZoom: 1.68,
    focusX: 855,
    focusY: 605,
    screenTargetX: 760,
    easing: "snap",
    fromRollDeg: -1.8,
    toRollDeg: 1.2,
    handheldIntensity: 0.75,
    shakeEvents: [{ startFrame: LAND_FRAME, durationFrames: 14, intensity: 13 }],
  }),
  s1Shot("S005", {
    fromZoom: 1.72,
    toZoom: 1.88,
    focusX: 850,
    focusY: 615,
    screenTargetX: 700,
    easing: "smooth",
    handheldIntensity: 0.45,
  }),

  // Seg 2: Fallen Rimi crying; BlackDog foaming & lunging; MiniCat leaps!
  s1Shot("S006", {
    fromZoom: 1.5,
    toZoom: 1.64,
    focusX: 940,
    focusY: 585,
    screenTargetX: 720,
    easing: "smooth",
    handheldIntensity: 0.5,
  }),
  s1Shot("S007", {
    fromZoom: 1.68,
    toZoom: 1.88,
    focusX: 1225,
    focusY: 580,
    screenTargetX: 1240,
    easing: "smooth",
    fromRollDeg: 1.0,
    toRollDeg: 2.0,
    handheldIntensity: 0.6,
  }),
  s1Shot("S008", {
    fromZoom: 1.24,
    toZoom: 1.48,
    focusX: 1055,
    focusY: 575,
    easing: "snap",
    fromRollDeg: -1.6,
    toRollDeg: -2.4,
    handheldIntensity: 0.92,
    shakeEvents: [
      { startFrame: DOG_BARK2_FRAME, durationFrames: 12, intensity: 11 },
      { startFrame: DOG_LUNGE_FRAME, durationFrames: 10, intensity: 12 },
    ],
  }),

  // Seg 3–4: B&W Freeze Frame Clash + Anirban Open-Loop VO push-ins & angle cuts
  s1Shot("S009", {
    fromZoom: 1.38,
    toZoom: 1.64,
    focusX: 1045,
    focusY: 565,
    easing: "snap",
    fromRollDeg: -2.6,
    toRollDeg: -1.6,
    shakeEvents: [{ startFrame: FREEZE_FRAME, durationFrames: 10, intensity: 14 }],
  }),
  s1Shot("S010", {
    fromZoom: 1.68,
    toZoom: 1.86,
    focusX: 1145,
    focusY: 565,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s1Shot("S011", {
    fromZoom: 1.84,
    toZoom: 2.04,
    focusX: 1030,
    focusY: 515,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s1Shot("S012", {
    fromZoom: 1.46,
    toZoom: 1.62,
    focusX: 1070,
    focusY: 570,
    easing: "smooth",
  }),
  s1Shot("S013", {
    fromZoom: 1.9,
    toZoom: 2.08,
    focusX: 1020,
    focusY: 505,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s1Shot("S014", {
    fromZoom: 1.7,
    toZoom: 1.54,
    focusX: 865,
    focusY: 605,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s1Shot("S015", {
    fromZoom: 1.36,
    toZoom: 1.22,
    focusX: 1010,
    focusY: 560,
    easing: "smooth",
  }),
  s1Shot("S016", {
    fromZoom: 1.5,
    toZoom: 1.68,
    focusX: 855,
    focusY: 600,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s1Shot("S017", {
    fromZoom: 1.66,
    toZoom: 1.86,
    focusX: 1035,
    focusY: 525,
    easing: "smooth",
  }),
  s1Shot("S018", {
    fromZoom: 1.44,
    toZoom: 1.24,
    focusX: 990,
    focusY: 555,
    easing: "smooth",
  }),
  s1Shot("S019", {
    fromZoom: 1.24,
    toZoom: 1.04,
    focusX: 960,
    focusY: 540,
    easing: "smooth",
  }),
];

const AmbientWithZoom: React.FC<{
  configKey: Project17AmbientKey;
  scatterAtFrames: number[];
}> = ({ configKey, scatterAtFrames }) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT17_AMBIENT_CONFIG[configKey]}
      cameraZoom={zoom}
      scatterAtFrames={scatterAtFrames}
      fps={FPS}
    />
  );
};

const SceneTitleCornerCard: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 28 || frame > 116) return null;

  const pop = spring({
    frame: frame - 30,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeIn = interpolate(frame, [30, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [98, 114], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);
  if (opacity <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "flex-start",
        paddingTop: 34,
        paddingLeft: 42,
        pointerEvents: "none",
        opacity,
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          padding: "12px 28px",
          borderRadius: 16,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.90), rgba(30, 41, 59, 0.90))",
          border: "3px solid #fbbf24",
          boxShadow: "0 12px 28px rgba(2, 6, 23, 0.45)",
          transform: `scale(${0.82 + pop * 0.18})`,
          transformOrigin: "top left",
        }}
      >
        <div
          style={{
            fontSize: 34,
            fontWeight: 700,
            color: "#fef08a",
            lineHeight: 1.15,
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            marginTop: 2,
            fontSize: 16,
            fontWeight: 600,
            color: "#7dd3fc",
            letterSpacing: "0.04em",
          }}
        >
          {STORY_SUBTITLE}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s1Start + localSec;
  const totalFrames = SCENE_FRAMES.s1End - SCENE_FRAMES.s1Start;

  const isFreeze = localSec >= FREEZE_SEC;
  const rimiMouth = isFreeze ? 0 : getCharacterMouth("rimi", globalSec);

  // Rimi run -> trip on protruding brick (835) -> fallen at x=850 facing BlackDog
  const hasFallen = localSec >= TRIP_LAND_SEC;
  const isTripping = localSec >= TRIP_START_SEC && localSec < TRIP_LAND_SEC;

  const tripAntic = computeAnticipation(frame, TRIP_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.14,
  });

  const landSquash =
    frame >= LAND_FRAME && frame < LAND_FRAME + 16
      ? computeSquashStretch(frame, LAND_FRAME, FPS, 0.18)
      : { scaleX: 1, scaleY: 1 };

  const tripArc = isTripping
    ? computeArcPosition(
        (localSec - TRIP_START_SEC) / (TRIP_LAND_SEC - TRIP_START_SEC),
        { x: 890, y: PROJECT17_COORDINATES.groundY },
        { x: 850, y: PROJECT17_COORDINATES.groundY },
        48
      )
    : null;

  const rimiX =
    localSec < TRIP_START_SEC
      ? interpolate(localSec, [0, TRIP_START_SEC], [1260, 890], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }) + (frame >= TRIP_FRAME - 7 && frame < TRIP_FRAME ? tripAntic.offset : 0)
      : isTripping && tripArc
        ? tripArc.x
        : 850;

  const rimiFeetY =
    isTripping && tripArc ? tripArc.y : PROJECT17_COORDINATES.groundY;
  const rimXDrop = 795;

  const rimiPose: RimiPose = hasFallen ? "fallen" : "sideRun";
  const rimiFacing: "left" | "right" = hasFallen ? "right" : "left";
  const rimiWalkPhase = hasFallen ? 0 : localSec * 14.5;
  const rimiGesture: RimiGesture = hasFallen ? "handsUpPanic" : "idle";
  const rimiFollow = computeFollowThrough(frame, LAND_FRAME, FPS, {
    amplitude: 14,
  });

  // BlackDog chasing from right -> growling crouch -> mid-air lunge toward Rimi
  const dogLungeAnticipation = computeAnticipation(frame, DOG_LUNGE_FRAME, FPS, {
    windupFrames: 8,
    windupAmount: 16,
    squashAmount: 0.16,
  });

  const isDogLunging = localSec >= DOG_LUNGE_SEC;
  const dogState: BlackDogState = isDogLunging ? "midAirLunge" : "growlingCrouch";

  const dogX = isFreeze
    ? 1160
    : localSec < DOG_LUNGE_SEC
      ? interpolate(
          localSec,
          [0, 8.8, DOG_LUNGE_SEC],
          [1560, 1290, 1230],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        ) + (frame >= DOG_LUNGE_FRAME - 8 ? -dogLungeAnticipation.offset : 0)
      : interpolate(localSec, [DOG_LUNGE_SEC, FREEZE_SEC], [1230, 1160], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const dogWalkPhase =
    isFreeze || isDogLunging
      ? 0
      : localSec < SEG1_START + 2.5
        ? localSec * 13.5
        : (localSec - (SEG1_START + 2.5)) * 4.5;

  const dogMouth = isFreeze
    ? 0.88
    : 0.55 + Math.abs(Math.sin(frame * 0.42)) * 0.42;

  // MiniCat: appears crouched on right kochu bush, then leaps in parabolic arc to dog's nose!
  const miniVisible = localSec >= MINI_APPEAR_SEC;
  const miniInLeap = localSec >= MINI_LEAP_START_SEC;

  const miniAntic = computeAnticipation(frame, MINI_LEAP_START_FRAME, FPS, {
    windupFrames: 6,
    windupAmount: 14,
    squashAmount: 0.2,
  });

  const miniLeapT = miniInLeap
    ? Math.min(
        1,
        (localSec - MINI_LEAP_START_SEC) /
          Math.max(0.08, FREEZE_SEC - MINI_LEAP_START_SEC)
      )
    : 0;

  const miniLeapArc = computeArcPosition(
    miniLeapT,
    { x: 1465, y: 665 },
    { x: PROJECT17_COORDINATES.laneMiniLeapX, y: 558 },
    150
  );

  const miniX = isFreeze
    ? PROJECT17_COORDINATES.laneMiniLeapX
    : miniInLeap
      ? miniLeapArc.x
      : 1465;
  const miniY = isFreeze ? 558 : miniInLeap ? miniLeapArc.y : 665;
  const miniPose: MiniPose = miniInLeap ? "midAirLeap" : "fierceArch";

  const vignetteStrength = isFreeze ? 0.62 : 0.42;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <div
          style={{
            width: 1920,
            height: 1080,
            filter: isFreeze ? "grayscale(100%) contrast(1.15)" : undefined,
          }}
        >
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ display: "block" }}
          >
            <TwilightLaneBackdrop timeOfDay="twilight" showLanternGlow={false} />

            <AmbientWithZoom
              configKey="twilightLane"
              scatterAtFrames={[DOG_BARK1_FRAME, LAND_FRAME, DOG_BARK2_FRAME]}
            />

            {/* Rimi on screen-left: runs in panic -> trips on brick -> fallen */}
            <Rimi
              x={rimiX}
              y={groundYFor("rimi", rimiFeetY, 1)}
              scale={1}
              facing={rimiFacing}
              pose={rimiPose}
              outfit="school"
              hasBackpack={true}
              hasScrapedKnee={hasFallen}
              holdingChocolate={!hasFallen}
              expression="terrifiedCrying"
              gesture={rimiGesture}
              walkPhase={rimiWalkPhase}
              mouthOpen={rimiMouth}
              tears={true}
              sweatDrop={!isFreeze}
              tremble={hasFallen && !isFreeze}
              bodyLean={isTripping ? 18 : hasFallen ? 0 : 8}
              lookX={hasFallen ? 3 : -2}
              squashX={
                isTripping || hasFallen
                  ? landSquash.scaleX
                  : tripAntic.squashX
              }
              squashY={
                isTripping || hasFallen
                  ? landSquash.scaleY
                  : tripAntic.squashY
              }
              followThroughLag={isFreeze ? 0 : rimiFollow}
            />

            {/* Dropped chocolate packet on the brick lane near Rimi's feet */}
            {hasFallen && (
              <ChocolatePacketProp x={rimXDrop} y={688} scale={0.95} />
            )}

            {/* BlackDog on screen-right facing left (180-deg eyeline) */}
            <BlackDog
              x={dogX}
              y={PROJECT17_COORDINATES.groundY}
              scale={1.04}
              facing="left"
              state={dogState}
              mouthOpen={dogMouth}
              walkPhase={dogWalkPhase}
              tremble={!isFreeze && localSec >= SEG2_START}
              squashX={
                !isFreeze && localSec >= DOG_LUNGE_SEC - 0.35
                  ? dogLungeAnticipation.squashX
                  : 1
              }
              squashY={
                !isFreeze && localSec >= DOG_LUNGE_SEC - 0.35
                  ? dogLungeAnticipation.squashY
                  : 1
              }
            />

            {/* Little Hero MiniCat leaping from right kochu bush toward the dog's nose */}
            {miniVisible && (
              <MiniCat
                x={miniX}
                y={miniY}
                scale={0.96}
                facing="left"
                stage="kitten"
                pose={miniPose}
                tailAngle={45}
                earFlatten={0.12}
                mouthOpen={0.95}
                squashX={miniInLeap || isFreeze ? 1.12 : miniAntic.squashX}
                squashY={miniInLeap || isFreeze ? 0.88 : miniAntic.squashY}
              />
            )}
          </svg>
        </div>
      </CameraShotRig>

      {/* Speed lines & impact flashes on stumble, dog lunge, and MiniCat clash freeze */}
      {!isFreeze && (
        <>
          <SpeedLines
            startFrame={DOG_BARK1_FRAME}
            durationFrames={6}
            direction="left"
            color="#fed7aa"
            opacity={0.48}
          />
          <SpeedLines
            startFrame={LAND_FRAME - 4}
            durationFrames={7}
            direction="left"
            color="#fef08a"
            opacity={0.58}
          />
          <SpeedLines
            startFrame={DOG_LUNGE_FRAME}
            durationFrames={8}
            direction="left"
            color="#fca5a5"
            opacity={0.62}
          />
        </>
      )}

      <SpeedLines
        startFrame={MINI_LEAP_START_FRAME}
        durationFrames={8}
        direction="radial"
        color="#fef08a"
        opacity={0.68}
      />
      <ImpactFlash
        startFrame={FREEZE_FRAME}
        durationFrames={8}
        color="#f8fafc"
        peakOpacity={0.78}
      />

      {!isFreeze && <DustMotes count={18} color="#fdba74" />}
      <CinematicVignette strength={vignetteStrength} />

      {/* Opening title card in top-left corner (F: 28-116, well above subtitle zone) */}
      <SceneTitleCornerCard />

      {/* Flashback transition jumping 6 months back into Scene 2 */}
      <FlashbackTransition
        startFrame={Math.max(0, totalFrames - 22)}
        durationFrames={22}
        direction="toPast"
      />
    </AbsoluteFill>
  );
};
