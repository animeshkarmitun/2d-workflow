import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import { DipToBlack } from "../../../components/SceneTransition";
import { computeFollowThrough } from "../../../lib/cartoonMotion";
import {
  PROJECT16_AMBIENT_CONFIG,
  ShopCounterForeground,
  ShopCurtainForeground,
  ShopInteriorBackdrop,
} from "../components/Backdrops";
import {
  Customer,
  Kader,
  Mahmud,
  Rupa,
  type CustomerExpression,
  type CustomerGesture,
  type KaderExpression,
  type KaderGesture,
  type MahmudExpression,
  type MahmudGesture,
  type RupaExpression,
  type RupaGesture,
} from "../components/Cast";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s4Start).toFixed(3));

const s4Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Key timing anchors in scene-local seconds
const SEG27_START = localSecOf(seg(27).startSec);
const SEG28_START = localSecOf(seg(28).startSec);
const SEG29_START = localSecOf(seg(29).startSec);
const SEG30_START = localSecOf(seg(30).startSec);
const SEG31_START = localSecOf(seg(31).startSec);
const HEARTBEAT_LOCAL_SEC = localSecOf(seg(31).endSec);
const SEG32_START = localSecOf(seg(32).startSec);
const SEG33_START = localSecOf(seg(33).startSec);
const SEG34_START = localSecOf(seg(34).startSec);
const SEG34_END = localSecOf(seg(34).endSec);
const SEG35_START = localSecOf(seg(35).startSec);

const TIFFIN_RATTLE_FRAME = Math.round(SEG34_START * FPS);
const HEARTBEAT_FRAME = Math.round((HEARTBEAT_LOCAL_SEC + 0.15) * FPS);

const SCENE4_SHOTS: CameraShot[] = [
  // Seg 26: Wide establishing shop interior + Rupa arrives at right doorway curtain with tiffin
  s4Shot("S084", {
    fromZoom: 1.0,
    toZoom: 1.08,
    focusX: 960,
    focusY: 465,
    easing: "smooth",
  }),
  s4Shot("S085", {
    fromZoom: 1.15,
    toZoom: 1.24,
    focusX: 1040,
    focusY: 470,
    easing: "smooth",
  }),
  s4Shot("S086", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 1530,
    focusY: 455,
    screenTargetX: 1260,
    easing: "smooth",
  }),

  // Seg 27: Rupa smiling behind red curtain planning surprise
  s4Shot("S087", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 1530,
    focusY: 450,
    screenTargetX: 1260,
    easing: "smooth",
  }),
  s4Shot("S088", {
    fromZoom: 1.32,
    toZoom: 1.4,
    focusX: 960,
    focusY: 470,
    easing: "smooth",
  }),
  s4Shot("S089", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 1530,
    focusY: 455,
    screenTargetX: 1260,
    easing: "smooth",
  }),

  // Seg 28: Customer loudly mocks Mahmud about mortgaged homestead & shop closing
  s4Shot("S090", {
    fromZoom: 1.44,
    toZoom: 1.56,
    focusX: 1020,
    focusY: 465,
    screenTargetX: 1060,
    easing: "snap",
    fromRollDeg: -1.8,
    toRollDeg: 0,
  }),
  s4Shot("S091", {
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 960,
    focusY: 475,
    easing: "smooth",
  }),
  s4Shot("S092", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 1530,
    focusY: 455,
    screenTargetX: 1260,
    easing: "smooth",
  }),
  s4Shot("S093", {
    fromZoom: 1.8,
    toZoom: 1.92,
    focusX: 770,
    focusY: 455,
    screenTargetX: 700,
    easing: "smooth",
  }),

  // Seg 29: Kader fumes behind counter — "চাচা! মুখ সামলাইয়া কথা কন!"
  s4Shot("S094", {
    fromZoom: 1.64,
    toZoom: 1.88,
    focusX: 590,
    focusY: 455,
    screenTargetX: 700,
    easing: "snap",
    fromRollDeg: 1.6,
    toRollDeg: 0,
  }),
  s4Shot("S095", {
    fromZoom: 1.42,
    toZoom: 1.52,
    focusX: 880,
    focusY: 470,
    easing: "smooth",
  }),

  // Seg 30: Mahmud stays gentle, offers cold water glass
  s4Shot("S096", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 770,
    focusY: 455,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s4Shot("S097", {
    fromZoom: 1.45,
    toZoom: 1.55,
    focusX: 950,
    focusY: 475,
    easing: "smooth",
  }),
  s4Shot("S098", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 1530,
    focusY: 455,
    screenTargetX: 1260,
    easing: "smooth",
  }),

  // Seg 31: Customer repeats tractor-snoring taunt & laughs out the door
  s4Shot("S099", {
    fromZoom: 1.72,
    toZoom: 1.86,
    focusX: 1140,
    focusY: 460,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s4Shot("S100", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: 770,
    focusY: 455,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s4Shot("S101", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 1530,
    focusY: 450,
    screenTargetX: 1260,
    easing: "snap",
    fromRollDeg: 1.8,
    toRollDeg: 0,
  }),
  s4Shot("S102", {
    fromZoom: 1.38,
    toZoom: 1.24,
    focusX: 1120,
    focusY: 475,
    easing: "linear",
    shakeEvents: [
      { startFrame: HEARTBEAT_FRAME, durationFrames: 12, intensity: 4 },
    ],
  }),

  // Seg 32: Silence + heartbeat; Mahmud slumps onto chair, Kader asks why
  s4Shot("S103", {
    fromZoom: 1.66,
    toZoom: 1.84,
    focusX: 760,
    focusY: 475,
    screenTargetX: 720,
    easing: "smooth",
    handheldIntensity: 0.35,
  }),
  s4Shot("S104", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 590,
    focusY: 455,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s4Shot("S105", {
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 680,
    focusY: 480,
    easing: "smooth",
  }),

  // Seg 33: Mahmud defends Rupa quietly & sends Kader out
  s4Shot("S106", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 760,
    focusY: 475,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s4Shot("S107", {
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 675,
    focusY: 485,
    easing: "smooth",
  }),
  s4Shot("S108", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: 760,
    focusY: 475,
    screenTargetX: 720,
    easing: "smooth",
  }),

  // Seg 34: Tight curtain-POV close-up on Rupa trembling with tiffin carrier & weeping
  s4Shot("S109", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 1530,
    focusY: 455,
    screenTargetX: 1260,
    easing: "smooth",
    handheldIntensity: 0.42,
    shakeEvents: [
      { startFrame: TIFFIN_RATTLE_FRAME, durationFrames: 14, intensity: 4 },
    ],
  }),
  s4Shot("S110", {
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 1120,
    focusY: 475,
    easing: "smooth",
  }),
  s4Shot("S111", {
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 1530,
    focusY: 450,
    screenTargetX: 1260,
    easing: "smooth",
    handheldIntensity: 0.36,
  }),
  s4Shot("S112", {
    fromZoom: 1.76,
    toZoom: 1.86,
    focusX: 760,
    focusY: 475,
    screenTargetX: 700,
    easing: "smooth",
  }),

  // Seg 35: Narrator closing beat — tiffin never reaches the table
  s4Shot("S113", {
    fromZoom: 1.76,
    toZoom: 1.84,
    focusX: 1530,
    focusY: 465,
    screenTargetX: 1260,
    easing: "smooth",
  }),
  s4Shot("S114", {
    fromZoom: 1.46,
    toZoom: 1.3,
    focusX: 1120,
    focusY: 475,
    easing: "smooth",
  }),
  s4Shot("S115", {
    fromZoom: 1.24,
    toZoom: 1.08,
    focusX: 980,
    focusY: 475,
    easing: "smooth",
  }),
];

const CurtainAndRupaWithZoom: React.FC<{
  rupaX: number;
  rupaWalkPhase: number;
  isRupaEntering: boolean;
  rupaGesture: RupaGesture;
  rupaExpression: RupaExpression;
  rupaMouth: number;
  rupaTears: boolean;
  rupaTremble: boolean;
  rupaFollow: number;
}> = ({
  rupaX,
  rupaWalkPhase,
  isRupaEntering,
  rupaGesture,
  rupaExpression,
  rupaMouth,
  rupaTears,
  rupaTremble,
  rupaFollow,
}) => {
  const { zoom, panX } = useCameraState();
  // Compensate ParallaxLayer depth=1.35 horizontal drift when panning right so curtain edge stays anchored at x≈1548 behind Rupa's back shoulder, keeping her face & tiffin clearly visible
  const curtainOpenAmount = Number(
    Math.min(0.98, Math.max(0.34, 0.34 - (0.35 * panX) / (zoom * 220))).toFixed(3)
  );

  return (
    <>
      {/* Rupa peeking from behind doorway red curtain (face & tiffin visible at x≈1500..1545) */}
      <Rupa
        x={rupaX}
        y={695}
        flipX={true}
        pose={isRupaEntering ? "sideWalk" : "threeQuarter"}
        walkPhase={rupaWalkPhase}
        costume="loud"
        gesture={rupaGesture}
        expression={rupaExpression}
        mouthOpen={rupaMouth}
        tears={rupaTears}
        tremble={rupaTremble}
        headTilt={rupaTears ? 7 : -2}
        bodyLean={rupaTears ? 4 : 2}
        lookX={-2}
        followThroughLag={rupaFollow}
      />

      {/* Foreground out-of-focus red doorway curtain on right */}
      <ShopCurtainForeground
        side="right"
        openAmount={curtainOpenAmount}
        blurPx={zoom > 1.35 ? 2.5 : 1.0}
      />
    </>
  );
};

const AmbientShopLayerWithZoom: React.FC<{ mood: "calm" | "tense" }> = ({
  mood,
}) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT16_AMBIENT_CONFIG.shopInterior}
      mood={mood}
      cameraZoom={zoom}
      fps={FPS}
    />
  );
};

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;
  const totalFrames = SCENE_FRAMES.s4End - SCENE_FRAMES.s4Start;

  const rupaMouth = getCharacterMouth("rupa", globalSec);
  const customerMouth = getCharacterMouth("customer", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);
  const mahmudMouth = getCharacterMouth("mahmud", globalSec);

  const isTense = localSec >= HEARTBEAT_LOCAL_SEC;

  // Customer arrives at x=1140, mocks until heartbeat, then exits right and fades cleanly BEFORE reaching Rupa
  const customerExiting = localSec >= HEARTBEAT_LOCAL_SEC - 0.1;
  const customerX = customerExiting
    ? interpolate(
        localSec,
        [HEARTBEAT_LOCAL_SEC - 0.1, HEARTBEAT_LOCAL_SEC + 1.5],
        [1140, 1480],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 1140;
  const customerOpacity =
    customerExiting && customerX > 1340
      ? interpolate(customerX, [1340, 1460], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const customerWalkPhase = customerExiting
    ? (localSec - (HEARTBEAT_LOCAL_SEC - 0.1)) * 9
    : 0;

  const customerGesture: CustomerGesture = customerExiting
    ? "idle"
    : localSec >= SEG31_START
      ? "waveOff"
      : localSec >= SEG30_START + 4.5
        ? "sipWater"
        : localSec >= SEG28_START && localSec < SEG29_START
          ? "mockPoint"
          : "idle";

  const customerExpression: CustomerExpression =
    localSec >= SEG31_START
      ? "smug"
      : localSec >= SEG30_START
        ? "amused"
        : "mockingGrin";

  // Kader behind counter (x=590), fumes in Seg 29, exits left in Seg 33
  const kaderExiting = localSec >= SEG33_START + 8.0;
  const kaderX = kaderExiting
    ? interpolate(localSec, [SEG33_START + 8.0, SEG33_START + 12.2], [590, 140], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 590;
  const kaderVisible = kaderX > 160;
  const kaderWalkPhase = kaderExiting
    ? (localSec - (SEG33_START + 8.0)) * 8.2
    : 0;

  const kaderGesture: KaderGesture = kaderExiting
    ? "idle"
    : localSec >= SEG32_START && localSec < SEG33_START
      ? "armsOutPanic"
      : localSec >= SEG29_START && localSec < SEG30_START
        ? "pointAngry"
        : localSec < SEG28_START
          ? "packingBox"
          : "idle";

  const kaderExpression: KaderExpression =
    localSec >= SEG29_START && localSec < SEG30_START
      ? "angry"
      : localSec >= SEG32_START
        ? "helplessSad"
        : "supportive";

  // Mahmud stands at x=770 during mockery, then slumps onto shop chair (x=760, seatHeight=96) during heartbeat silence
  const mahmudSeated = localSec >= HEARTBEAT_LOCAL_SEC + 0.45;
  const mahmudX = mahmudSeated ? 760 : 770;
  const mahmudGesture: MahmudGesture = mahmudSeated
    ? "rubbingForehead"
    : localSec >= SEG30_START && localSec < SEG31_START
      ? "holdingWaterGlass"
      : "idle";

  const mahmudExpression: MahmudExpression = mahmudSeated
    ? "heartbrokenBlank"
    : localSec >= SEG28_START && localSec < SEG30_START
      ? "stressedSweat"
      : localSec >= SEG30_START && localSec < SEG31_START
        ? "calmSmile"
        : localSec >= SEG31_START
          ? "stressedSweat"
          : "calmSmile";

  // Rupa arrives behind right doorway curtain (x=1615 -> x=1545) in Seg 26 so her back is behind curtain while face & tiffin peek out clearly
  const isRupaEntering = localSec < SEG27_START - 1.5;
  const rupaX = isRupaEntering
    ? interpolate(localSec, [2.0, SEG27_START - 1.5], [1615, 1545], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1545;
  const rupaWalkPhase =
    isRupaEntering && localSec >= 2.0 ? (localSec - 2.0) * 6.5 : 0;

  const rupaTears = localSec >= SEG34_START;
  const rupaTremble =
    localSec >= SEG34_START && localSec <= SEG34_END + 1.2;
  const rupaFollow = computeFollowThrough(frame, TIFFIN_RATTLE_FRAME, FPS, {
    amplitude: 9,
  });

  const rupaGesture: RupaGesture =
    localSec >= SEG28_START && localSec < SEG30_START
      ? "coveringMouth"
      : "holdingTiffin";

  const rupaExpression: RupaExpression = rupaTears
    ? "guiltyTears"
    : localSec >= SEG28_START
      ? "shockedGasp"
      : "obliviousSmile";

  const vignetteStrength = isTense
    ? interpolate(
        localSec,
        [HEARTBEAT_LOCAL_SEC, SEG34_START + 4.0],
        [0.24, 0.52],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0.16;

  return (
    <AbsoluteFill style={{ backgroundColor: "#cbd5e1" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <ShopInteriorBackdrop lighting={isTense ? "tense" : "bright"} />

          <AmbientShopLayerWithZoom mood={isTense ? "tense" : "calm"} />

          {/* Kader behind counter */}
          {kaderVisible && (
            <Kader
              x={kaderX}
              y={695}
              facing="right"
              flipX={kaderExiting}
              pose={kaderExiting ? "sideWalk" : "threeQuarter"}
              walkPhase={kaderWalkPhase}
              gesture={kaderGesture}
              expression={kaderExpression}
              mouthOpen={kaderMouth}
              bodyLean={localSec >= SEG29_START && localSec < SEG30_START ? 8 : 2}
              headTilt={localSec >= SEG32_START ? 5 : 0}
              lookX={kaderExiting ? -2 : 2}
            />
          )}

          {/* Mahmud behind counter, then seated on chair (x=760, seatHeight=96) */}
          <Mahmud
            x={mahmudX}
            y={695}
            seatHeight={96}
            facing="right"
            pose={mahmudSeated ? "seated" : "threeQuarter"}
            gesture={mahmudGesture}
            expression={mahmudExpression}
            mouthOpen={mahmudMouth}
            sweatDrop={mahmudSeated || (localSec >= SEG28_START && localSec < SEG30_START)}
            headTilt={mahmudSeated ? 10 : localSec >= SEG28_START ? 4 : 0}
            bodyLean={mahmudSeated ? 4 : 1}
            lookX={2}
          />

          {/* Shop counter desk rendered AFTER Kader & Mahmud so they stand/sit behind it */}
          <ShopCounterForeground />

          {/* Teasing bazaar customer in front of counter, exiting & fading before reaching Rupa */}
          {customerOpacity > 0.01 && (
            <g opacity={customerOpacity}>
              <Customer
                x={customerX}
                y={695}
                flipX={!customerExiting}
                pose={customerExiting ? "sideWalk" : "threeQuarter"}
                walkPhase={customerWalkPhase}
                gesture={customerGesture}
                expression={customerExpression}
                mouthOpen={customerMouth}
                bodyLean={customerExiting ? 3 : 4}
                lookX={customerExiting ? 2 : -2}
              />
            </g>
          )}

          {/* Rupa behind foreground red doorway curtain */}
          <CurtainAndRupaWithZoom
            rupaX={rupaX}
            rupaWalkPhase={rupaWalkPhase}
            isRupaEntering={isRupaEntering && localSec >= 2.0}
            rupaGesture={rupaGesture}
            rupaExpression={rupaExpression}
            rupaMouth={rupaMouth}
            rupaTears={rupaTears}
            rupaTremble={rupaTremble}
            rupaFollow={rupaFollow}
          />
        </svg>
      </CameraShotRig>

      {isTense && <DustMotes count={16} color="#e2e8f0" />}
      <CinematicVignette strength={vignetteStrength} />

      <DipToBlack totalFrames={totalFrames} fadeOutFrames={14} />
    </AbsoluteFill>
  );
};
