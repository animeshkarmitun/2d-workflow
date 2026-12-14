import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  FirelightPulse,
} from "../../../components/Atmosphere";
import { DipToBlack } from "../../../components/SceneTransition";
import { computeFollowThrough } from "../../../lib/cartoonMotion";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";
import {
  BazaarShopExteriorBackdrop,
  CourtyardVerandaBackdrop,
  PROJECT16_AMBIENT_CONFIG,
} from "../components/Backdrops";
import {
  Amena,
  Kader,
  Mahmud,
  Rupa,
  type AmenaExpression,
  type AmenaGesture,
  type MahmudExpression,
  type MahmudGesture,
  type RupaExpression,
  type RupaGesture,
} from "../components/Cast";

const S6_START = SCENE_TIMES.s6Start;
const TOTAL_FRAMES = SCENE_FRAMES.s6End - SCENE_FRAMES.s6Start;

const localSec = (globalSec: number): number =>
  Number((globalSec - S6_START).toFixed(3));

const shotSpan = (shotId: string) => ({
  startSec: localSec(SHOT_TIMES[shotId].startSec),
  endSec: localSec(SHOT_TIMES[shotId].endSec),
});

// Mutually exclusive split between Sub-phase A (Segs 47-48) and Sub-phase B (Segs 49-54)
const SPLIT_SEC = Number(
  ((seg(48).endSec + seg(49).startSec) / 2 - S6_START).toFixed(3)
);
const SPLIT_FRAME = Math.round(SPLIT_SEC * FPS);

const SEG48_START = localSec(seg(48).startSec);
const SEG49_START = localSec(seg(49).startSec);
const SEG50_START = localSec(seg(50).startSec);
const SEG51_START = localSec(seg(51).startSec);
const SEG52_START = localSec(seg(52).startSec);
const SEG53_START = localSec(seg(53).startSec);
const SEG54_START = localSec(seg(54).startSec);

const BOX_OPEN_LOCAL_SEC = localSec(seg(51).startSec + 2.2);
const BOX_LATCH_FRAME = Math.round(localSec(seg(51).startSec - 0.15) * FPS);
const CRY_START_FRAME = Math.round(localSec(seg(49).startSec - 0.3) * FPS);

const SCENE06_SHOTS: CameraShot[] = [
  // Sub-phase A: Dusk Padlocked Shop (Segs 47-48)
  {
    ...shotSpan("S146"),
    fromZoom: 1.0,
    toZoom: 1.12,
    focusX: 960,
    focusY: 495,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S147"),
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 920,
    focusY: 540,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S148"),
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 950,
    focusY: 505,
    screenTargetX: 960,
    easing: "outCubic",
  },
  {
    ...shotSpan("S149"),
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 860,
    focusY: 515,
    screenTargetX: 740,
    easing: "smooth",
  },
  {
    ...shotSpan("S150"),
    fromZoom: 1.44,
    toZoom: 1.26,
    focusX: 780,
    focusY: 475,
    screenTargetX: 840,
    easing: "linear",
  },

  // Sub-phase B: Twilight Courtyard Sacrifice (Segs 49-54)
  {
    ...shotSpan("S151"),
    fromZoom: 1.25,
    toZoom: 1.38,
    focusX: 810,
    focusY: 485,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S152"),
    fromZoom: 1.85,
    toZoom: 1.96,
    focusX: 735,
    focusY: 475,
    screenTargetX: 720,
    easing: "smooth",
  },
  {
    ...shotSpan("S153"),
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 885,
    focusY: 445,
    screenTargetX: 1200,
    easing: "smooth",
  },
  {
    ...shotSpan("S154"),
    fromZoom: 1.44,
    toZoom: 1.52,
    focusX: 815,
    focusY: 470,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S155"),
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 885,
    focusY: 445,
    screenTargetX: 1200,
    easing: "smooth",
  },
  {
    ...shotSpan("S156"),
    fromZoom: 1.36,
    toZoom: 1.26,
    focusX: 900,
    focusY: 460,
    screenTargetX: 960,
    easing: "linear",
  },
  {
    ...shotSpan("S157"),
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 1060,
    focusY: 455,
    screenTargetX: 1220,
    easing: "smooth",
  },
  {
    ...shotSpan("S158"),
    fromZoom: 1.9,
    toZoom: 2.02,
    focusX: 1020,
    focusY: 485,
    screenTargetX: 1180,
    easing: "smooth",
  },
  {
    ...shotSpan("S159"),
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 820,
    focusY: 455,
    screenTargetX: 740,
    easing: "outCubic",
  },
  {
    ...shotSpan("S160"),
    fromZoom: 1.88,
    toZoom: 1.98,
    focusX: 885,
    focusY: 445,
    screenTargetX: 720,
    easing: "smooth",
  },
  {
    ...shotSpan("S161"),
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 1060,
    focusY: 450,
    screenTargetX: 1220,
    easing: "smooth",
  },
  {
    ...shotSpan("S162"),
    fromZoom: 1.88,
    toZoom: 1.98,
    focusX: 1060,
    focusY: 450,
    screenTargetX: 1220,
    easing: "smooth",
  },
  {
    ...shotSpan("S163"),
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 885,
    focusY: 445,
    screenTargetX: 720,
    easing: "smooth",
  },
  {
    ...shotSpan("S164"),
    fromZoom: 1.32,
    toZoom: 1.4,
    focusX: 910,
    focusY: 465,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S165"),
    fromZoom: 1.86,
    toZoom: 1.96,
    focusX: 760,
    focusY: 445,
    screenTargetX: 700,
    easing: "smooth",
  },
  {
    ...shotSpan("S166"),
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 970,
    focusY: 455,
    screenTargetX: 1120,
    easing: "smooth",
  },
  {
    ...shotSpan("S167"),
    fromZoom: 1.44,
    toZoom: 1.15,
    focusX: 900,
    focusY: 465,
    screenTargetX: 960,
    easing: "smooth",
  },
];

const Scene06Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const { zoom } = useCameraState();
  const sec = frame / FPS;
  const globalSec = S6_START + sec;

  const mahmudMouth = getCharacterMouth("mahmud", globalSec);
  const rupaMouth = getCharacterMouth("rupa", globalSec);
  const amenaMouth = getCharacterMouth("amena", globalSec);

  // Sub-phase A: Padlocked Shop Dusk
  if (sec < SPLIT_SEC) {
    const walkStartLocal = SEG48_START + 4.4;
    const walkStartFrame = Math.round(walkStartLocal * FPS);
    const isWalking = sec >= walkStartLocal;
    const mahmudX = isWalking
      ? interpolate(sec, [walkStartLocal, SPLIT_SEC], [860, 690], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 860;
    const followLag = isWalking
      ? computeFollowThrough(frame, walkStartFrame, FPS, {
          delayFrames: 2,
          amplitude: 7,
        })
      : 0;

    return (
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ display: "block" }}
      >
        <BazaarShopExteriorBackdrop
          shutterProgress={1}
          isPadlocked={true}
          timeOfDay="dusk"
          showStoop={true}
        />
        <AmbientSceneLayer
          {...PROJECT16_AMBIENT_CONFIG.bazaarDusk}
          cameraZoom={zoom}
          fps={FPS}
        />

        <Mahmud
          x={mahmudX}
          y={695}
          flipX={isWalking ? true : false}
          pose={isWalking ? "sideWalk" : "seated"}
          seatHeight={26}
          walkPhase={isWalking ? (sec - walkStartLocal) * 4.2 : 0}
          mouthOpen={mahmudMouth}
          gesture={isWalking ? "idle" : "rubbingForehead"}
          expression="heartbrokenBlank"
          headTilt={isWalking ? 12 : 10}
          bodyLean={8}
          followThroughLag={followLag}
          tears={sec >= SEG48_START}
          animateOnTwos={true}
        />

        <Kader
          x={1040}
          y={695}
          flipX={true}
          pose="threeQuarter"
          gesture={sec >= SEG48_START ? "plead" : "idle"}
          expression="helplessSad"
          headTilt={-6}
          bodyLean={sec >= SEG48_START ? 4 : 0}
          animateOnTwos={true}
        />
      </svg>
    );
  }

  // Sub-phase B: Twilight Courtyard Sacrifice (Segs 49-54)
  const liftProgress = interpolate(
    sec,
    [SEG50_START + 0.6, SEG50_START + 3.2],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Mahmud choreography across Segs 49-54
  const mahmudFlipX = sec < SEG51_START;
  let mahmudGesture: MahmudGesture = "idle";
  let mahmudExpression: MahmudExpression = "tenderSad";
  let mahmudLean = 0;
  let mahmudHeadTilt = 8;
  let mahmudTears = true;

  if (sec < SEG50_START) {
    mahmudGesture = "idle";
    mahmudExpression = "tenderSad";
    mahmudHeadTilt = 10;
    mahmudTears = false;
  } else if (sec < SEG51_START) {
    mahmudGesture = "comfortReach";
    mahmudExpression = "tenderSad";
    mahmudLean = interpolate(liftProgress, [0, 0.4, 1], [12, 14, 4]);
    mahmudHeadTilt = 8;
  } else if (sec < SEG52_START) {
    mahmudGesture = "idle";
    mahmudExpression = "tenderSad";
    mahmudHeadTilt = 6;
  } else if (sec < SEG53_START) {
    mahmudGesture = sec < SEG52_START + 4.0 ? "plead" : "wipeTears";
    mahmudExpression = "heartbrokenBlank";
    mahmudLean = 6;
  } else if (sec < SEG54_START) {
    mahmudGesture = "wipeTears";
    mahmudExpression = "tenderSad";
    mahmudHeadTilt = 10;
  } else {
    mahmudGesture = "comfortReach";
    mahmudExpression = "tenderSad";
    mahmudHeadTilt = 4;
  }

  // Rupa choreography across Segs 49-54
  const rupaX =
    sec < SEG50_START
      ? 735
      : interpolate(liftProgress, [0, 1], [735, 760]);
  const rupaPose =
    sec < SEG50_START || liftProgress < 0.45 ? "kneel" : "threeQuarter";

  let rupaGesture: RupaGesture = "hugFeet";
  let rupaExpression: RupaExpression = "cryingSob";
  let rupaHeadTilt = 14;
  let rupaLean = 22;
  let rupaTremble = false;

  if (sec < SEG50_START) {
    rupaGesture = "hugFeet";
    rupaExpression = "cryingSob";
    rupaTremble = true;
    rupaHeadTilt = 14;
    rupaLean = 22;
  } else if (sec < SEG51_START) {
    rupaGesture = liftProgress < 0.55 ? "coveringMouth" : "handOnHeart";
    rupaExpression = "guiltyTears";
    rupaHeadTilt = 10;
    rupaLean = interpolate(liftProgress, [0, 1], [16, 0]);
  } else if (sec < SEG54_START) {
    rupaGesture = "coveringMouth";
    rupaExpression = "cryingSob";
    rupaHeadTilt = 12;
    rupaLean = 0;
  } else {
    rupaGesture = "handOnHeart";
    rupaExpression = "guiltyTears";
    rupaHeadTilt = 14;
    rupaLean = 5;
  }

  // Amena arrival & heirloom box reveal (Segs 51-54)
  const amenaEnterStart = SEG51_START - 1.5;
  const showAmena = sec >= amenaEnterStart;
  const amenaWalking = sec >= amenaEnterStart && sec < SEG51_START;
  const amenaX = amenaWalking
    ? interpolate(sec, [amenaEnterStart, SEG51_START], [1220, 1060], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1060;

  // Keep open heirloom jewelry box visible in Amena's hands through Seg 53-54 (F:17891)
  const amenaGesture: AmenaGesture = "holdingBox";
  const amenaExpression: AmenaExpression =
    sec < SEG53_START ? "affectionate" : "worried";

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ display: "block" }}
    >
      <CourtyardVerandaBackdrop timeOfDay="dusk" />
      <AmbientSceneLayer
        {...PROJECT16_AMBIENT_CONFIG.courtyardNight}
        cameraZoom={zoom}
        scatterAtFrames={[CRY_START_FRAME, BOX_LATCH_FRAME]}
        fps={FPS}
      />

      {/* Rupa kneeling at Mahmud's feet (x=735, face visible beside knees), then lifted */}
      <Rupa
        x={rupaX}
        y={695}
        flipX={false}
        costume="loud"
        pose={rupaPose}
        mouthOpen={rupaMouth}
        gesture={rupaGesture}
        expression={rupaExpression}
        tears={true}
        tremble={rupaTremble}
        headTilt={rupaHeadTilt}
        bodyLean={rupaLean}
        lookX={3}
        animateOnTwos={true}
      />

      {/* Mahmud */}
      <Mahmud
        x={885}
        y={695}
        flipX={mahmudFlipX}
        pose="threeQuarter"
        mouthOpen={mahmudMouth}
        gesture={mahmudGesture}
        expression={mahmudExpression}
        tears={mahmudTears}
        headTilt={mahmudHeadTilt}
        bodyLean={mahmudLean}
        lookX={2}
        animateOnTwos={true}
      />

      {/* Amena brings wooden jewelry box */}
      {showAmena && (
        <Amena
          x={amenaX}
          y={695}
          flipX={true}
          pose={amenaWalking ? "sideWalk" : "threeQuarter"}
          walkPhase={amenaWalking ? (sec - amenaEnterStart) * 5.2 : 0}
          mouthOpen={amenaMouth}
          gesture={amenaGesture}
          expression={amenaExpression}
          boxOpen={sec >= BOX_OPEN_LOCAL_SEC}
          hideJewelry={sec >= BOX_OPEN_LOCAL_SEC + 6}
          tears={sec >= SEG53_START}
          headTilt={6}
          lookX={3}
          animateOnTwos={true}
        />
      )}
    </svg>
  );
};

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  const isCourtyard = sec >= SPLIT_SEC;

  // Brief clean black bridge across the shop-to-courtyard chapter cut
  const splitFade =
    Math.abs(frame - SPLIT_FRAME) <= 4
      ? interpolate(
          Math.abs(frame - SPLIT_FRAME),
          [0, 4],
          [0.9, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE06_SHOTS} fps={FPS}>
        <Scene06Stage />
      </CameraShotRig>

      {isCourtyard && <FirelightPulse intensity={0.22} />}

      <CinematicVignette strength={isCourtyard ? 0.56 : 0.48} />

      {splitFade > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#020617",
            opacity: splitFade,
            pointerEvents: "none",
            zIndex: 44,
          }}
        />
      )}

      <DipToBlack
        totalFrames={TOTAL_FRAMES}
        fadeInFrames={10}
        fadeOutFrames={14}
      />
    </AbsoluteFill>
  );
};
