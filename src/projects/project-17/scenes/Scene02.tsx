import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  PuddleRipples,
  RainOverlay,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import { FlashbackTransition } from "../../../components/SceneTransition";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  CourtyardBackdrop,
  PROJECT17_AMBIENT_CONFIG,
  PROJECT17_COORDINATES,
  RainyRoadBackdrop,
  type Project17AmbientKey,
} from "../components/Backdrops";
import {
  Anirban,
  MiniCat,
  Mita,
  Rimi,
  Thamma,
  groundYFor,
  type AnirbanExpression,
  type AnirbanGesture,
  type CastPose,
  type MiniPose,
  type MitaExpression,
  type MitaGesture,
  type RimiExpression,
  type RimiGesture,
  type RimiPose,
  type ThammaGesture,
  type ThammaPose,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s2Start).toFixed(3));

const s2Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Key scene-local timing anchors aligned to seg(5)..seg(15) and S020..S054
const PART_B_START_SEC = localSecOf(SHOT_TIMES["S030"].startSec); // ~43.88s (seg 8 start)

const SEG5_END_SEC = localSecOf(seg(5).endSec);     // ~9.12s
const SEG6_END_SEC = localSecOf(seg(6).endSec);     // ~20.82s
const SEG7_START_SEC = localSecOf(seg(7).startSec); // ~21.27s
const SEG8_START_SEC = localSecOf(seg(8).startSec); // ~44.33s
const SEG8_END_SEC = localSecOf(seg(8).endSec);     // ~61.05s
const SEG10_START_SEC = localSecOf(seg(10).startSec); // ~75.83s
const SEG10_END_SEC = localSecOf(seg(10).endSec);     // ~89.03s
const SEG11_START_SEC = localSecOf(seg(11).startSec); // ~89.38s
const SEG12_START_SEC = localSecOf(seg(12).startSec); // ~106.63s
const SEG13_START_SEC = localSecOf(seg(13).startSec); // ~118.15s
const SEG14_START_SEC = localSecOf(seg(14).startSec); // ~128.23s
const SEG14_END_SEC = localSecOf(seg(14).endSec);     // ~141.51s
const SEG15_START_SEC = localSecOf(seg(15).startSec); // ~141.96s

const MEOW1_SEC = localSecOf(seg(5).endSec + 0.05); // ~9.17s
const WALK2_START_SEC = localSecOf(SHOT_TIMES["S024"].startSec); // ~17.15s
const MEOW2_SEC = localSecOf(seg(7).startSec + 0.3); // ~21.57s
const RIMI_KNEEL_SEC = localSecOf(SHOT_TIMES["S025"].startSec) + 0.4; // ~21.45s
const RIMI_KNEEL_FRAME = Math.round(RIMI_KNEEL_SEC * FPS);
const MINI_PICKUP_SEC = localSecOf(SHOT_TIMES["S028"].startSec) + 1.8; // ~36.55s
const RIMI_STAND_WALK_SEC = localSecOf(SHOT_TIMES["S029"].startSec) + 0.2; // ~39.51s

const MOP_DROP_SEC = localSecOf(seg(8).startSec + 0.05); // ~44.38s
const MOP_DROP_FRAME = Math.round(MOP_DROP_SEC * FPS);
const MINI_SETDOWN_SEC = localSecOf(SHOT_TIMES["S033"].startSec) - 1.0; // ~55.89s
const THAMMA_ENTER_SEC = localSecOf(SHOT_TIMES["S040"].startSec); // ~89.21s
const THAMMA_ARRIVE_SEC = THAMMA_ENTER_SEC + 3.0; // ~92.21s
const ANIRBAN_ENTER_SEC = localSecOf(SHOT_TIMES["S049"].startSec); // ~128.03s
const ANIRBAN_ARRIVE_SEC = ANIRBAN_ENTER_SEC + 3.4; // ~131.43s
const RAIN_GUST_FRAME = Math.round(SEG13_START_SEC * FPS);
const MINI_TO_BASKET_SEC = localSecOf(SHOT_TIMES["S053"].startSec) - 0.8; // ~144.68s
const MINI_IN_BASKET_SEC = localSecOf(SHOT_TIMES["S053"].startSec) + 2.6; // ~148.08s

const SCENE2_SHOTS: CameraShot[] = [
  // PART A: Rainy Roadside Rescue (S020-S029)
  // seg(5): narrator (rainy walk) -> S020..S021
  s2Shot("S020", {
    fromZoom: 1.05,
    toZoom: 1.15,
    focusX: 660,
    focusY: 530,
    easing: "smooth",
  }),
  s2Shot("S021", {
    fromZoom: 1.38,
    toZoom: 1.52,
    focusX: 880,
    focusY: 540,
    screenTargetX: 760,
    easing: "linear",
  }),
  // seg(6): rimi hears meow -> S022..S024
  s2Shot("S022", {
    fromZoom: 1.56,
    toZoom: 1.72,
    focusX: 970,
    focusY: 540,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s2Shot("S023", {
    fromZoom: 1.76,
    toZoom: 1.94,
    focusX: PROJECT17_COORDINATES.roadBasketX,
    focusY: 635,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s2Shot("S024", {
    fromZoom: 1.32,
    toZoom: 1.48,
    focusX: 1110,
    focusY: 575,
    easing: "linear",
  }),
  // seg(7): rimi kneels with umbrella -> S025..S029
  s2Shot("S025", {
    fromZoom: 1.52,
    toZoom: 1.68,
    focusX: 1200,
    focusY: 605,
    easing: "smooth",
  }),
  s2Shot("S026", {
    fromZoom: 1.82,
    toZoom: 1.98,
    focusX: PROJECT17_COORDINATES.roadBasketX,
    focusY: 640,
    screenTargetX: 1200,
    easing: "smooth",
  }),
  s2Shot("S027", {
    fromZoom: 1.72,
    toZoom: 1.88,
    focusX: 1165,
    focusY: 565,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s2Shot("S028", {
    fromZoom: 1.5,
    toZoom: 1.66,
    focusX: 1215,
    focusY: 595,
    screenTargetX: 880,
    easing: "smooth",
  }),
  s2Shot("S029", {
    fromZoom: 1.24,
    toZoom: 1.12,
    focusX: 1280,
    focusY: 560,
    easing: "linear",
  }),

  // PART B: Courtyard & Freshly Mopped Veranda (S030-S054)
  // seg(8): mita drops mop scolding -> S030..S033
  s2Shot("S030", {
    fromZoom: 1.16,
    toZoom: 1.32,
    focusX: 880,
    focusY: 540,
    easing: "snap",
    fromRollDeg: 1.6,
    toRollDeg: 0,
    shakeEvents: [{ startFrame: MOP_DROP_FRAME, durationFrames: 10, intensity: 8 }],
  }),
  s2Shot("S031", {
    fromZoom: 1.7,
    toZoom: 1.86,
    focusX: 760,
    focusY: 500,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s2Shot("S032", {
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 1015,
    focusY: 550,
    screenTargetX: 1200,
    easing: "smooth",
  }),
  s2Shot("S033", {
    fromZoom: 1.84,
    toZoom: 1.98,
    focusX: 935,
    focusY: 635,
    screenTargetX: 960,
    easing: "smooth",
  }),
  // seg(9): rimi pleading -> S034..S036
  s2Shot("S034", {
    fromZoom: 1.66,
    toZoom: 1.82,
    focusX: 1015,
    focusY: 555,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s2Shot("S035", {
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 890,
    focusY: 555,
    easing: "smooth",
  }),
  s2Shot("S036", {
    fromZoom: 1.78,
    toZoom: 1.94,
    focusX: 1015,
    focusY: 525,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  // seg(10): mita angry -> S037..S039
  s2Shot("S037", {
    fromZoom: 1.72,
    toZoom: 1.9,
    focusX: 760,
    focusY: 500,
    screenTargetX: 700,
    easing: "snap",
  }),
  s2Shot("S038", {
    fromZoom: 1.4,
    toZoom: 1.52,
    focusX: 885,
    focusY: 545,
    easing: "smooth",
  }),
  s2Shot("S039", {
    fromZoom: 1.18,
    toZoom: 1.32,
    focusX: 735,
    focusY: 540,
    easing: "smooth",
  }),
  // seg(11): thamma enters chewing paan -> S040..S043
  s2Shot("S040", {
    fromZoom: 1.52,
    toZoom: 1.68,
    focusX: 540,
    focusY: 520,
    screenTargetX: 690,
    easing: "linear",
  }),
  s2Shot("S041", {
    fromZoom: 1.7,
    toZoom: 1.88,
    focusX: 565,
    focusY: 505,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s2Shot("S042", {
    fromZoom: 1.86,
    toZoom: 2.02,
    focusX: 935,
    focusY: 645,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s2Shot("S043", {
    fromZoom: 1.36,
    toZoom: 1.48,
    focusX: 760,
    focusY: 540,
    easing: "smooth",
  }),
  // seg(12): mita sighs & allows tonight -> S044..S046
  s2Shot("S044", {
    fromZoom: 1.66,
    toZoom: 1.82,
    focusX: 760,
    focusY: 505,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s2Shot("S045", {
    fromZoom: 1.7,
    toZoom: 1.86,
    focusX: 1015,
    focusY: 550,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s2Shot("S046", {
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 890,
    focusY: 555,
    easing: "smooth",
  }),
  // seg(13): rimi joyful -> S047..S048
  s2Shot("S047", {
    fromZoom: 1.62,
    toZoom: 1.78,
    focusX: 1015,
    focusY: 540,
    screenTargetX: 1200,
    easing: "smooth",
    shakeEvents: [{ startFrame: RAIN_GUST_FRAME, durationFrames: 10, intensity: 6 }],
  }),
  s2Shot("S048", {
    fromZoom: 1.16,
    toZoom: 1.3,
    focusX: 1080,
    focusY: 530,
    easing: "linear",
  }),
  // seg(14): anirban enters with umbrella -> S049..S051
  s2Shot("S049", {
    fromZoom: 1.36,
    toZoom: 1.54,
    focusX: 1280,
    focusY: 525,
    screenTargetX: 1220,
    easing: "linear",
  }),
  s2Shot("S050", {
    fromZoom: 1.68,
    toZoom: 1.86,
    focusX: 1245,
    focusY: 495,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s2Shot("S051", {
    fromZoom: 1.34,
    toZoom: 1.48,
    focusX: 980,
    focusY: 535,
    easing: "smooth",
  }),
  // seg(15): thamma chuckles & Mini settles in basket -> S052..S054
  s2Shot("S052", {
    fromZoom: 1.64,
    toZoom: 1.8,
    focusX: 575,
    focusY: 510,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s2Shot("S053", {
    fromZoom: 1.58,
    toZoom: 1.78,
    focusX: PROJECT17_COORDINATES.guavaBasketX,
    focusY: 615,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s2Shot("S054", {
    fromZoom: 1.16,
    toZoom: 1.04,
    focusX: 1040,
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

const AnirbanUmbrellaProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y}) rotate(6) scale(0.96)`}>
    <line x1={0} y1={14} x2={0} y2={-136} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
    <path d="M 0 14 Q 10 24 16 14" fill="none" stroke="#78350f" strokeWidth={5.5} strokeLinecap="round" />
    <path
      d="M -88 -124 Q 0 -178 88 -124 Q 56 -112 30 -124 Q 0 -110 -30 -124 Q -56 -112 -88 -124 Z"
      fill="#1e3a8a"
      stroke="#0f172a"
      strokeWidth={3.6}
      strokeLinejoin="round"
    />
    <path d="M -30 -124 Q 0 -176 30 -124 Q 0 -112 -30 -124 Z" fill="#334155" stroke="#0f172a" strokeWidth={2.2} />
    <line x1={0} y1={-152} x2={0} y2={-162} stroke="#0f172a" strokeWidth={4} strokeLinecap="round" />
  </g>
);

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;

  const rimiMouth = getCharacterMouth("rimi", globalSec);
  const mitaMouth = getCharacterMouth("mita", globalSec);
  const thammaMouth = getCharacterMouth("thamma", globalSec);
  const anirbanMouth = getCharacterMouth("anirban", globalSec);

  const isPartB = localSec >= PART_B_START_SEC;

  // =========================================================================
  // PART A: Rainy Roadside Rescue (S020-S029)
  // =========================================================================
  if (!isPartB) {
    const isWalkingPhase1 = localSec < SEG5_END_SEC;
    const isWalkingPhase2 = localSec >= WALK2_START_SEC && localSec < SEG6_END_SEC;
    const isKneeling = localSec >= RIMI_KNEEL_SEC && localSec < MINI_PICKUP_SEC;
    const isWalkHome = localSec >= RIMI_STAND_WALK_SEC;
    const isMiniInArms = localSec >= MINI_PICKUP_SEC;

    const rimiX = isWalkingPhase1
      ? interpolate(localSec, [0, SEG5_END_SEC], [340, 960], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : localSec < WALK2_START_SEC
        ? 960
        : isWalkingPhase2
          ? interpolate(localSec, [WALK2_START_SEC, SEG6_END_SEC], [960, 1155], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : isWalkHome
            ? interpolate(localSec, [RIMI_STAND_WALK_SEC, PART_B_START_SEC], [1155, 1410], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1155;

    const rimiPose: RimiPose =
      isWalkingPhase1 || isWalkingPhase2 || isWalkHome
        ? "sideWalk"
        : isKneeling
          ? "kneel"
          : "threeQuarter";

    const rimiWalkPhase = isWalkingPhase1
      ? localSec * 8.2
      : isWalkingPhase2
        ? (localSec - WALK2_START_SEC) * 8.2
        : isWalkHome
          ? (localSec - RIMI_STAND_WALK_SEC) * 8.2
          : 0;

    const rimiGesture: RimiGesture = isMiniInArms ? "hugMini" : "comfortReach";
    const rimiExpression: RimiExpression =
      localSec < SEG7_START_SEC ? "happyInnocent" : "tender";

    const kneelAntic = computeAnticipation(frame, RIMI_KNEEL_FRAME, FPS, {
      windupFrames: 7,
      windupAmount: 6,
      squashAmount: 0.12,
    });
    const kneelSquash =
      frame >= RIMI_KNEEL_FRAME && frame < RIMI_KNEEL_FRAME + 14
        ? computeSquashStretch(frame, RIMI_KNEEL_FRAME, FPS, 0.12)
        : { scaleX: 1, scaleY: 1 };

    const miniMeowMouth =
      (localSec >= MEOW1_SEC && localSec <= MEOW1_SEC + 1.8) ||
      (localSec >= MEOW2_SEC && localSec <= MEOW2_SEC + 1.8)
        ? 0.55 + Math.abs(Math.sin(frame * 0.35)) * 0.4
        : 0;

    return (
      <AbsoluteFill style={{ backgroundColor: "#1e293b" }}>
        <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ display: "block" }}
          >
            <RainyRoadBackdrop showBrokenBasket={true} />

            <PuddleRipples
              ripples={[
                { cx: PROJECT17_COORDINATES.roadPuddleCenterX, cy: 685, rx: 148, ry: 22, phase: 0.15 },
                { cx: 1450, cy: 718, rx: 108, ry: 16, phase: 0.6 },
              ]}
            />

            <AmbientWithZoom configKey="rainyRoad" scatterAtFrames={[]} />

            {/* Mutually exclusive MiniCat phase: in broken basket OR cradled in Rimi's arms */}
            {!isMiniInArms && (
              <MiniCat
                x={PROJECT17_COORDINATES.roadBasketX - 2}
                y={680}
                scale={0.84}
                facing="left"
                stage="kitten"
                pose="crouchedShiver"
                wetMuddy={true}
                tremble={true}
                earFlatten={0.85}
                tailAngle={-30}
                mouthOpen={miniMeowMouth}
                lookX={-2}
                lookY={-2}
                showShadow={false}
              />
            )}

            <Rimi
              x={rimiX}
              y={groundYFor("rimi", PROJECT17_COORDINATES.groundY, 1)}
              scale={1}
              facing="right"
              pose={rimiPose}
              outfit="school"
              hasBackpack={true}
              holdingUmbrella={true}
              cradleCat={isMiniInArms}
              expression={rimiExpression}
              gesture={rimiGesture}
              walkPhase={rimiWalkPhase}
              mouthOpen={rimiMouth}
              headTilt={isKneeling ? 7 : localSec >= SEG5_END_SEC && localSec < WALK2_START_SEC ? -5 : 0}
              bodyLean={isKneeling ? 8 : 2}
              lookX={2}
              lookY={isKneeling ? 3 : 0}
              squashX={
                localSec >= RIMI_KNEEL_SEC ? kneelSquash.scaleX : kneelAntic.squashX
              }
              squashY={
                localSec >= RIMI_KNEEL_SEC ? kneelSquash.scaleY : kneelAntic.squashY
              }
            />

            {isMiniInArms && (
              <MiniCat
                x={rimiX + 22}
                y={695 - (isKneeling ? 86 : 94)}
                scale={0.68}
                facing="right"
                stage="kitten"
                pose="crouchedShiver"
                wetMuddy={true}
                tremble={true}
                earFlatten={0.78}
                tailAngle={-24}
                mouthOpen={miniMeowMouth}
                showShadow={false}
              />
            )}
          </svg>
        </CameraShotRig>

        <RainOverlay intensity={55} windAngleDeg={12} opacity={0.55} />
        <CinematicVignette strength={0.32} />

        {/* Flashback transition entering 6 months back */}
        <FlashbackTransition
          startFrame={0}
          durationFrames={20}
          direction="toPast"
        />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // PART B: Courtyard & Freshly Mopped Veranda (S030-S054)
  // =========================================================================
  const mopDropped = localSec >= MOP_DROP_SEC;
  const mopLandingSec = MOP_DROP_SEC + 0.36;
  const mopArc =
    mopDropped && localSec < mopLandingSec
      ? computeArcPosition(
          (localSec - MOP_DROP_SEC) / 0.36,
          { x: 796, y: 605 },
          { x: 825, y: 692 },
          36
        )
      : null;

  const mitaSquash =
    frame >= MOP_DROP_FRAME && frame < MOP_DROP_FRAME + 14
      ? computeSquashStretch(frame, MOP_DROP_FRAME, FPS, 0.14)
      : { scaleX: 1, scaleY: 1 };
  const mitaFollow = computeFollowThrough(frame, MOP_DROP_FRAME, FPS, {
    amplitude: 10,
  });

  const mitaSpeakingAngry =
    (localSec >= SEG8_START_SEC && localSec <= SEG8_END_SEC) ||
    (localSec >= SEG10_START_SEC && localSec <= SEG10_END_SEC);

  const mitaExpression: MitaExpression =
    mitaSpeakingAngry
      ? "angry"
      : localSec < SEG12_START_SEC
        ? "concerned"
        : localSec < SEG13_START_SEC
          ? "sad"
          : "relieved";

  const mitaGesture: MitaGesture = !mopDropped
    ? "comfortReach"
    : mitaSpeakingAngry
      ? "scoldPoint"
      : localSec >= SEG12_START_SEC && localSec < SEG13_START_SEC
        ? "waveOff"
        : "idle";

  const mitaFacing: "left" | "right" =
    localSec >= SEG11_START_SEC + 1.0 && localSec < SEG13_START_SEC
      ? "left"
      : "right";

  // Rimi courtyard choreography
  const rimiEntering = localSec < PART_B_START_SEC + 1.4;
  const rimiSettingDown =
    localSec >= MINI_SETDOWN_SEC - 0.6 && localSec < MINI_SETDOWN_SEC + 0.4;
  const miniOnGround = localSec >= MINI_SETDOWN_SEC && localSec < MINI_TO_BASKET_SEC;
  const miniWalkingToBasket =
    localSec >= MINI_TO_BASKET_SEC && localSec < MINI_IN_BASKET_SEC;
  const miniInBasket = localSec >= MINI_IN_BASKET_SEC;

  const rimiX = rimiEntering
    ? interpolate(localSec, [PART_B_START_SEC, PART_B_START_SEC + 1.4], [1160, 1020], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1020;

  const rimiPose: RimiPose = rimiEntering
    ? "sideWalk"
    : rimiSettingDown
      ? "kneel"
      : "threeQuarter";

  const rimiWalkPhase = rimiEntering ? (localSec - PART_B_START_SEC) * 8.2 : 0;
  const rimiCradlingMini = localSec < MINI_SETDOWN_SEC;

  const rimiGesture: RimiGesture = rimiCradlingMini
    ? "hugMini"
    : localSec < SEG13_START_SEC
      ? "plead"
      : "clap";

  const rimiExpression: RimiExpression =
    localSec < SEG11_START_SEC
      ? "pleading"
      : localSec < SEG13_START_SEC
        ? "tender"
        : "happyInnocent";

  const rimiFacing: "left" | "right" =
    (localSec >= SEG14_START_SEC && localSec <= SEG14_END_SEC) ||
    localSec >= MINI_TO_BASKET_SEC
      ? "right"
      : "left";

  // Thamma emerging from veranda doorway (verandaDoorwayX = 430 -> 560)
  const thammaVisible = localSec >= THAMMA_ENTER_SEC;
  const thammaWalking =
    localSec >= THAMMA_ENTER_SEC && localSec < THAMMA_ARRIVE_SEC;
  const thammaX = thammaWalking
    ? interpolate(localSec, [THAMMA_ENTER_SEC, THAMMA_ARRIVE_SEC], [430, 560], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 560;
  const thammaFeetY = thammaWalking
    ? interpolate(localSec, [THAMMA_ENTER_SEC, THAMMA_ARRIVE_SEC], [665, 695], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : PROJECT17_COORDINATES.groundY;
  const thammaPose: ThammaPose = thammaWalking ? "sideWalk" : "threeQuarter";
  const thammaGesture: ThammaGesture =
    thammaMouth > 0.14 ? "waveOff" : "idle";

  // Anirban arriving from right courtyard entrance with umbrella
  const anirbanVisible = localSec >= ANIRBAN_ENTER_SEC;
  const anirbanWalking =
    localSec >= ANIRBAN_ENTER_SEC && localSec < ANIRBAN_ARRIVE_SEC;
  const anirbanX = anirbanWalking
    ? interpolate(localSec, [ANIRBAN_ENTER_SEC, ANIRBAN_ARRIVE_SEC], [1540, 1245], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1245;
  const anirbanPose: CastPose = anirbanWalking ? "sideWalk" : "threeQuarter";
  const anirbanExpression: AnirbanExpression =
    localSec >= SEG14_START_SEC && localSec <= SEG14_END_SEC
      ? "concerned"
      : "serious";
  const anirbanGesture: AnirbanGesture = "comfortReach";
  const anirbanFollow = computeFollowThrough(
    frame,
    Math.round(ANIRBAN_ARRIVE_SEC * FPS),
    FPS,
    { amplitude: 8 }
  );

  // MiniCat location & pose in Part B (mutually exclusive)
  const miniWalkX = miniWalkingToBasket
    ? interpolate(
        localSec,
        [MINI_TO_BASKET_SEC, MINI_IN_BASKET_SEC],
        [935, PROJECT17_COORDINATES.guavaBasketX],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 935;
  const miniWalkY = miniWalkingToBasket
    ? interpolate(localSec, [MINI_TO_BASKET_SEC, MINI_IN_BASKET_SEC], [695, 656], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 695;

  const miniBasketPose: MiniPose = miniInBasket ? "sleeping" : "walking";

  // Muddy footprints on freshly mopped veranda & courtyard path
  const footprintCount = Math.min(
    6,
    Math.max(2, Math.floor((localSec - PART_B_START_SEC) * 3) + 2)
  );
  const footprints: Array<[number, number]> = [
    [985, 686],
    [945, 680],
    [895, 676],
    [840, 670],
    [775, 666],
    [700, 658],
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#334155" }}>
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <CourtyardBackdrop
            timeOfDay="rainyAfternoon"
            showGuavaBasket={true}
          />

          <AmbientWithZoom
            configKey="courtyardRainy"
            scatterAtFrames={[MOP_DROP_FRAME, RAIN_GUST_FRAME]}
          />

          {/* Muddy wet footprints left along freshly mopped veranda & yard */}
          <g opacity={0.82}>
            {footprints.slice(0, footprintCount).map(([fx, fy], idx) => (
              <g
                key={idx}
                transform={`translate(${fx}, ${fy}) rotate(${idx % 2 === 0 ? -12 : 8})`}
                fill="#451a03"
              >
                <ellipse cx={0} cy={0} rx={11} ry={6} />
                <circle cx={-10} cy={-6} r={3} />
                <circle cx={-3} cy={-8} r={3} />
                <circle cx={4} cy={-8} r={3} />
              </g>
            ))}
          </g>

          {/* Dropped wooden mop resting on courtyard after Mita drops it */}
          {mopDropped && (
            <g
              transform={`translate(${mopArc ? mopArc.x : 825}, ${mopArc ? mopArc.y : 692}) rotate(${mopArc ? -18 : 4})`}
            >
              <ellipse cx={0} cy={4} rx={68} ry={7} fill="#0f172a" opacity={0.22} />
              <line
                x1={-56}
                y1={-4}
                x2={48}
                y2={0}
                stroke="#78350f"
                strokeWidth={7}
                strokeLinecap="round"
              />
              <path
                d="M 40 -10 L 72 -6 L 68 8 L 36 4 Z"
                fill="#cbd5e1"
                stroke="#0f172a"
                strokeWidth={2.8}
              />
            </g>
          )}

          {/* Thamma entering from veranda doorway (x=430 -> 560) chewing paan */}
          {thammaVisible && (
            <Thamma
              x={thammaX}
              y={groundYFor("thamma", thammaFeetY, 0.98)}
              scale={0.98}
              facing="right"
              pose={thammaPose}
              walkPhase={thammaWalking ? (localSec - THAMMA_ENTER_SEC) * 7.2 : 0}
              holdingPaanBox={true}
              chewingPaan={true}
              expression={localSec >= SEG15_START_SEC ? "warmChuckle" : "amusedSmile"}
              gesture={thammaGesture}
              mouthOpen={thammaMouth}
              bodyLean={-3}
              headTilt={-2}
              lookX={2}
            />
          )}

          {/* Mita on left scolding / sighing (distinct gesture+lean from Thamma & Rimi) */}
          <Mita
            x={760}
            y={groundYFor("mita", PROJECT17_COORDINATES.groundY, 1)}
            scale={1}
            facing={mitaFacing}
            pose="threeQuarter"
            outfit="homeTeal"
            holdingMop={!mopDropped}
            expression={mitaExpression}
            gesture={mitaGesture}
            mouthOpen={mitaMouth}
            bodyLean={mitaSpeakingAngry ? 7 : localSec >= SEG12_START_SEC ? -2 : 2}
            headTilt={mitaSpeakingAngry ? -4 : 3}
            lookX={mitaFacing === "right" ? 2 : -2}
            squashX={mitaSquash.scaleX}
            squashY={mitaSquash.scaleY}
            followThroughLag={mitaFollow}
          />

          {/* Rimi pleading on right */}
          <Rimi
            x={rimiX}
            y={groundYFor("rimi", PROJECT17_COORDINATES.groundY, 1)}
            scale={1}
            facing={rimiFacing}
            pose={rimiPose}
            outfit="school"
            hasBackpack={true}
            cradleCat={rimiCradlingMini}
            expression={rimiExpression}
            gesture={rimiGesture}
            walkPhase={rimiWalkPhase}
            mouthOpen={rimiMouth}
            tears={localSec < SEG12_START_SEC}
            headTilt={localSec >= MINI_SETDOWN_SEC && localSec < SEG11_START_SEC ? 8 : -3}
            bodyLean={localSec >= MINI_SETDOWN_SEC && localSec < SEG13_START_SEC ? 6 : 0}
            lookX={rimiFacing === "left" ? -2 : 2}
          />

          {/* Anirban arriving from right with umbrella */}
          {anirbanVisible && (
            <g>
              <Anirban
                x={anirbanX}
                y={groundYFor("anirban", PROJECT17_COORDINATES.groundY, 1.03)}
                scale={1.03}
                facing="left"
                pose={anirbanPose}
                outfit="homePanjabi"
                expression={anirbanExpression}
                gesture={anirbanGesture}
                walkPhase={anirbanWalking ? (localSec - ANIRBAN_ENTER_SEC) * 7.8 : 0}
                mouthOpen={anirbanMouth}
                bodyLean={1}
                headTilt={-3}
                lookX={-2}
                followThroughLag={anirbanFollow}
              />
              <AnirbanUmbrellaProp x={anirbanX - 42} y={442} />
            </g>
          )}

          {/* Rain droplets shaking off Anirban's umbrella as he arrives */}
          {localSec >= ANIRBAN_ARRIVE_SEC && localSec <= ANIRBAN_ARRIVE_SEC + 1.4 && (
            <g
              transform={`translate(${anirbanX - 42}, 470)`}
              opacity={1 - (localSec - ANIRBAN_ARRIVE_SEC) / 1.4}
            >
              {[-55, -22, 18, 52].map((dx, i) => {
                const dy = ((localSec - ANIRBAN_ARRIVE_SEC) * 95 + i * 14) % 85;
                return (
                  <ellipse
                    key={i}
                    cx={dx}
                    cy={dy}
                    rx={3}
                    ry={6}
                    fill="#bae6fd"
                  />
                );
              })}
            </g>
          )}

          {/* MiniCat mutually exclusive phases in Part B */}
          {!miniOnGround && !miniWalkingToBasket && !miniInBasket && (
            <MiniCat
              x={rimiX - 20}
              y={602}
              scale={0.68}
              facing="left"
              stage="kitten"
              pose="crouchedShiver"
              wetMuddy={true}
              tremble={true}
              earFlatten={0.8}
              tailAngle={-24}
              showShadow={false}
            />
          )}

          {miniOnGround && (
            <MiniCat
              x={935}
              y={PROJECT17_COORDINATES.groundY}
              scale={0.86}
              facing="left"
              stage="kitten"
              pose="crouchedShiver"
              wetMuddy={true}
              tremble={localSec < SEG12_START_SEC}
              earFlatten={0.62}
              tailAngle={-18}
              lookX={-2}
              lookY={-3}
            />
          )}

          {(miniWalkingToBasket || miniInBasket) && (
            <MiniCat
              x={miniInBasket ? PROJECT17_COORDINATES.guavaBasketX : miniWalkX}
              y={miniInBasket ? 656 : miniWalkY}
              scale={0.82}
              facing={miniInBasket ? "left" : "right"}
              stage="kitten"
              pose={miniBasketPose}
              walkPhase={
                miniWalkingToBasket ? (localSec - MINI_TO_BASKET_SEC) * 11 : 0
              }
              wetMuddy={false}
              tailAngle={12}
              showShadow={!miniInBasket}
            />
          )}
        </svg>
      </CameraShotRig>

      <RainOverlay intensity={48} windAngleDeg={10} opacity={0.44} />
      <CinematicVignette strength={0.28} />
    </AbsoluteFill>
  );
};
