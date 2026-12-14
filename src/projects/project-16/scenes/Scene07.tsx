import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { DipToBlack } from "../../../components/SceneTransition";
import {
  END_CARD_TEXT,
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
  seg,
} from "../storyData";
import {
  BazaarShopExteriorBackdrop,
  PROJECT16_AMBIENT_CONFIG,
} from "../components/Backdrops";
import {
  Jabbar,
  Kader,
  Mahmud,
  Rupa,
  type JabbarExpression,
  type JabbarGesture,
  type MahmudExpression,
  type MahmudGesture,
  type RupaGesture,
} from "../components/Cast";

const S7_START = SCENE_TIMES.s7Start;
const TOTAL_FRAMES = SCENE_FRAMES.s7End - SCENE_FRAMES.s7Start;

const localSec = (globalSec: number): number =>
  Number((globalSec - S7_START).toFixed(3));

const shotSpan = (shotId: string) => ({
  startSec: localSec(SHOT_TIMES[shotId].startSec),
  endSec: localSec(SHOT_TIMES[shotId].endSec),
});

const SEG57_START = localSec(seg(57).startSec);
const SEG57_END = localSec(seg(57).endSec);
const SEG58_START = localSec(seg(58).startSec);
const SEG59_START = localSec(seg(59).startSec);
const SEG60_START = localSec(seg(60).startSec);
const SEG61_START = localSec(seg(61).startSec);
const SEG62_START = localSec(seg(62).startSec);
const SEG62_END = localSec(seg(62).endSec);

const END_CARD_START_SEC = SEG62_END + 0.35;

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const SCENE07_SHOTS: CameraShot[] = [
  // Seg 55 (Narrator: 3 months later, golden morning bazaar)
  {
    ...shotSpan("S168"),
    fromZoom: 1.0,
    toZoom: 1.12,
    focusX: 960,
    focusY: 465,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S169"),
    fromZoom: 1.24,
    toZoom: 1.36,
    focusX: 820,
    focusY: 465,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S170"),
    fromZoom: 1.38,
    toZoom: 1.46,
    focusX: 660,
    focusY: 460,
    screenTargetX: 740,
    easing: "smooth",
  },
  // Seg 56 (Kader cheerfully packing rice cookers)
  {
    ...shotSpan("S171"),
    fromZoom: 1.82,
    toZoom: 1.9,
    focusX: 500,
    focusY: 455,
    screenTargetX: 700,
    easing: "smooth",
  },
  {
    ...shotSpan("S172"),
    fromZoom: 1.45,
    toZoom: 1.54,
    focusX: 840,
    focusY: 455,
    screenTargetX: 960,
    easing: "outCubic",
  },
  // Seg 57 (Jabbar praises Mahmud & pats his shoulder)
  {
    ...shotSpan("S173"),
    fromZoom: 1.82,
    toZoom: 1.9,
    focusX: 1050,
    focusY: 440,
    screenTargetX: 1220,
    easing: "smooth",
  },
  {
    ...shotSpan("S174"),
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 980,
    focusY: 450,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S175"),
    fromZoom: 1.82,
    toZoom: 1.9,
    focusX: 915,
    focusY: 445,
    screenTargetX: 720,
    easing: "smooth",
  },
  // Seg 58 (Mahmud responds with gratitude)
  {
    ...shotSpan("S176"),
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 915,
    focusY: 445,
    screenTargetX: 720,
    easing: "smooth",
  },
  {
    ...shotSpan("S177"),
    fromZoom: 1.36,
    toZoom: 1.28,
    focusX: 840,
    focusY: 460,
    screenTargetX: 960,
    easing: "linear",
  },
  // Seg 59 (Rupa arrives calmly in pastel aqua sari & ghomta with tiffin)
  {
    ...shotSpan("S178"),
    fromZoom: 1.52,
    toZoom: 1.6,
    focusX: 735,
    focusY: 450,
    screenTargetX: 700,
    easing: "linear",
  },
  {
    ...shotSpan("S179"),
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 735,
    focusY: 445,
    screenTargetX: 700,
    easing: "smooth",
  },
  {
    ...shotSpan("S180"),
    fromZoom: 1.44,
    toZoom: 1.5,
    focusX: 895,
    focusY: 455,
    screenTargetX: 960,
    easing: "outCubic",
  },
  // Seg 60 (Jabbar praises Rupa's poised grace)
  {
    ...shotSpan("S181"),
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 1050,
    focusY: 440,
    screenTargetX: 1220,
    easing: "smooth",
  },
  {
    ...shotSpan("S182"),
    fromZoom: 1.82,
    toZoom: 1.9,
    focusX: 735,
    focusY: 445,
    screenTargetX: 700,
    easing: "smooth",
  },
  {
    ...shotSpan("S183"),
    fromZoom: 1.46,
    toZoom: 1.54,
    focusX: 830,
    focusY: 455,
    screenTargetX: 960,
    easing: "outCubic",
  },
  // Seg 61 (Rupa reflects gently: listen, think, then speak)
  {
    ...shotSpan("S184"),
    fromZoom: 1.86,
    toZoom: 1.94,
    focusX: 735,
    focusY: 445,
    screenTargetX: 700,
    easing: "smooth",
  },
  {
    ...shotSpan("S185"),
    fromZoom: 1.5,
    toZoom: 1.58,
    focusX: 830,
    focusY: 455,
    screenTargetX: 960,
    easing: "smooth",
  },
  // Seg 62 + END_TAIL_SEC (Mahmud closing reflection & smooth golden bazaar zoom-out)
  {
    ...shotSpan("S186"),
    fromZoom: 1.84,
    toZoom: 1.76,
    focusX: 915,
    focusY: 445,
    screenTargetX: 1200,
    easing: "smooth",
  },
  {
    ...shotSpan("S187"),
    fromZoom: 1.84,
    toZoom: 1.78,
    focusX: 735,
    focusY: 445,
    screenTargetX: 720,
    easing: "smooth",
  },
  {
    ...shotSpan("S188"),
    fromZoom: 1.56,
    toZoom: 1.52,
    focusX: 830,
    focusY: 455,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S189"),
    fromZoom: 1.55,
    toZoom: 1.32,
    focusX: 870,
    focusY: 465,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S190"),
    fromZoom: 1.32,
    toZoom: 1.12,
    focusX: 920,
    focusY: 475,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S191"),
    fromZoom: 1.12,
    toZoom: 1.0,
    focusX: 960,
    focusY: 485,
    screenTargetX: 960,
    easing: "smooth",
  },
];

const Scene07Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const { zoom } = useCameraState();
  const sec = frame / FPS;
  const globalSec = S7_START + sec;

  const kaderMouth = getCharacterMouth("kader", globalSec);
  const jabbarMouth = getCharacterMouth("jabbar", globalSec);
  const mahmudMouth = getCharacterMouth("mahmud", globalSec);
  const rupaMouth = getCharacterMouth("rupa", globalSec);

  // Jabbar pats Mahmud's shoulder during seg(57) at ~130px contact spacing
  const isPatting = sec >= SEG57_START + 1.5 && sec <= SEG57_END;
  const jabbarGesture: JabbarGesture = isPatting ? "comfortReach" : "idle";
  const jabbarExpression: JabbarExpression =
    sec >= SEG57_START ? "respectfulNod" : "businessPleased";

  // Mahmud keeps natural 3/4 conversational depth facing right toward Jabbar while glancing warmly when Rupa speaks
  const mahmudExpression: MahmudExpression =
    sec >= SEG59_START ? "hopeful" : "calmSmile";
  const mahmudGesture: MahmudGesture =
    sec >= SEG58_START && sec < SEG59_START ? "comfortReach" : "idle";

  // Rupa arrives quietly in pastel aqua sari + ghomta (costume="calm")
  const rupaEnterStart = SEG59_START - 2.6;
  const rupaEnterEnd = SEG59_START + 0.4;
  const showRupa = sec >= rupaEnterStart;
  const rupaWalking = sec >= rupaEnterStart && sec < rupaEnterEnd;
  const rupaX = interpolate(sec, [rupaEnterStart, rupaEnterEnd], [340, 735], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rupaGesture: RupaGesture =
    sec >= SEG61_START ? "handOnHeart" : "holdingTiffin";

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ display: "block" }}
    >
      <BazaarShopExteriorBackdrop
        shutterProgress={0}
        isPadlocked={false}
        timeOfDay="goldenMorning"
        isReopened={true}
      />

      <AmbientSceneLayer
        {...PROJECT16_AMBIENT_CONFIG.bazaarMorning}
        cameraZoom={zoom}
        fps={FPS}
      />

      {/* Kader angled at the packing side (slightly set back in scale for conversational depth) */}
      <Kader
        x={500}
        y={695}
        scale={0.96}
        flipX={false}
        pose="threeQuarter"
        mouthOpen={kaderMouth}
        gesture="packingBox"
        expression="joyful"
        lookX={2}
        animateOnTwos={true}
      />

      {/* Rupa in calm costume (pastel aqua sari + ghomta, minimal bangles) turned warmly toward Mahmud & Jabbar */}
      {showRupa && (
        <Rupa
          x={rupaX}
          y={695}
          facing="right"
          costume="calm"
          pose={rupaWalking ? "sideWalk" : "threeQuarter"}
          walkPhase={rupaWalking ? (sec - rupaEnterStart) * 4.5 : 0}
          mouthOpen={rupaMouth}
          gesture={rupaGesture}
          expression="calmPoise"
          headTilt={-4}
          lookX={3}
          animateOnTwos={true}
        />
      )}

      {/* Mahmud (915) facing right toward Jabbar (1050) for natural conversational depth */}
      <Mahmud
        x={915}
        y={695}
        facing="right"
        pose="threeQuarter"
        mouthOpen={mahmudMouth}
        gesture={mahmudGesture}
        expression={mahmudExpression}
        headTilt={isPatting ? 4 : sec >= SEG61_START ? -2 : 0}
        lookX={sec >= SEG61_START ? -2 : 2}
        animateOnTwos={true}
      />

      {/* Jabbar patting Mahmud's shoulder at seg(57), then nodding respectfully */}
      <Jabbar
        x={1050}
        y={695}
        flipX={true}
        pose="threeQuarter"
        mouthOpen={jabbarMouth}
        gesture={jabbarGesture}
        expression={jabbarExpression}
        headTilt={isPatting ? 3 : 0}
        lookX={3}
        animateOnTwos={true}
      />
    </svg>
  );
};

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;

  const endCardOpacity = interpolate(
    sec,
    [END_CARD_START_SEC, END_CARD_START_SEC + 1.1],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE07_SHOTS} fps={FPS}>
        <Scene07Stage />
      </CameraShotRig>

      <DustMotes count={26} color="#fef3c7" />
      <CinematicVignette strength={0.28} />

      {/* Closing Moral Card safely positioned above y=780 during END_TAIL_SEC */}
      {endCardOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: "flex-start",
            alignItems: "center",
            paddingTop: 150,
            pointerEvents: "none",
            opacity: endCardOpacity,
            zIndex: 35,
          }}
        >
          <div
            style={{
              maxWidth: 1120,
              padding: "42px 58px",
              borderRadius: 24,
              backgroundColor: "rgba(15, 23, 42, 0.86)",
              border: "3px solid rgba(251, 191, 36, 0.78)",
              boxShadow: "0 24px 64px rgba(2, 6, 23, 0.65)",
              textAlign: "center",
              fontFamily: FONT_STACK,
            }}
          >
            <div
              style={{
                fontSize: 52,
                fontWeight: 700,
                color: "#fef08a",
                marginBottom: 8,
                lineHeight: 1.25,
              }}
            >
              {STORY_TITLE}
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 600,
                color: "#94a3b8",
                letterSpacing: "0.04em",
                marginBottom: 24,
              }}
            >
              {STORY_SUBTITLE}
            </div>
            <div
              style={{
                width: 180,
                height: 3,
                backgroundColor: "#f59e0b",
                margin: "0 auto 24px auto",
                borderRadius: 2,
              }}
            />
            <div
              style={{
                fontSize: 34,
                fontWeight: 600,
                color: "#f8fafc",
                lineHeight: 1.55,
              }}
            >
              “{END_CARD_TEXT}”
            </div>
          </div>
        </AbsoluteFill>
      )}

      <DipToBlack
        totalFrames={TOTAL_FRAMES}
        fadeInFrames={12}
        fadeOutFrames={24}
      />
    </AbsoluteFill>
  );
};
