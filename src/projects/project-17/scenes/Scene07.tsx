import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import { DipToBlack, ImpactFlash } from "../../../components/SceneTransition";
import {
  CARTOON_SPRINGS,
  computeArcPosition,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  CourtyardBackdrop,
  GoldenFrameOverlay,
  PROJECT17_AMBIENT_CONFIG,
  PROJECT17_COORDINATES,
} from "../components/Backdrops";
import {
  Anirban,
  MiniCat,
  Mita,
  Photographer,
  Rimi,
  Thamma,
  groundYFor,
  type AnirbanGesture,
  type MiniPose,
  type MitaGesture,
  type PhotographerExpression,
  type PhotographerGesture,
  type RimiGesture,
  type ThammaGesture,
} from "../components/Cast";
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

const S7_START = SCENE_TIMES.s7Start;
const TOTAL_FRAMES = SCENE_FRAMES.s7End - SCENE_FRAMES.s7Start;

const localSec = (globalSec: number): number =>
  Number((globalSec - S7_START).toFixed(3));

const s7Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSec(SHOT_TIMES[key].startSec),
  endSec: localSec(SHOT_TIMES[key].endSec),
  ...extra,
});

// Segment timing anchors (scene-local seconds) for segs 56..63
const SEG56_END = localSec(seg(56).endSec); // 17.76
const SEG57_START = localSec(seg(57).startSec); // 18.21
const SEG57_END = localSec(seg(57).endSec); // 27.33
const SEG58_START = localSec(seg(58).startSec); // 27.53
const SEG59_START = localSec(seg(59).startSec); // 36.10
const SEG59_END = localSec(seg(59).endSec); // 44.10
const SEG60_START = localSec(seg(60).startSec); // 44.35
const SEG61_START = localSec(seg(61).startSec); // 55.40
const SEG61_END = localSec(seg(61).endSec); // 58.84
const SEG62_START = localSec(seg(62).startSec); // 59.09
const SEG63_END = localSec(seg(63).endSec); // 92.33

// Key action beats
const MINI_JUMP_START_SEC = SEG59_START + 1.2; // 37.30 (matches s7-bell-jingle-2)
const MINI_JUMP_LAND_SEC = SEG59_START + 1.95; // 38.05
const MINI_JUMP_LAND_FRAME = Math.round(MINI_JUMP_LAND_SEC * FPS);
const MINI_PROUD_MEOW_START = SEG59_END + 0.05; // 44.15 (matches s7-cat-meow-proud)
const MINI_PROUD_MEOW_END = MINI_PROUD_MEOW_START + 1.35;
const CLICK_SHUTTER_SEC = SEG61_END + 0.05; // 58.89 (matches s7-camera-shutter)
const CLICK_SHUTTER_FRAME = Math.round(CLICK_SHUTTER_SEC * FPS);
const FLASH_SWITCH_SEC = SEG62_START; // 59.09 (right after shutter click at peak white flash)
const END_CARD_START_SEC = SEG63_END + 0.35; // 92.68 (inside END_TAIL_SEC)
const END_CARD_START_FRAME = Math.round(END_CARD_START_SEC * FPS);

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const SCENE07_SHOTS: CameraShot[] = [
  // Seg 56 (S175-S178): Two weeks later, golden morning courtyard; healed Mini wears red ribbon & golden bell
  s7Shot("S175", {
    fromZoom: 1.0,
    toZoom: 1.1,
    focusX: 960,
    focusY: 485,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s7Shot("S176", {
    fromZoom: 1.54,
    toZoom: 1.7,
    focusX: 560,
    focusY: 590,
    screenTargetX: 720,
    easing: "linear",
  }),
  s7Shot("S177", {
    fromZoom: 1.24,
    toZoom: 1.36,
    focusX: 960,
    focusY: 505,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s7Shot("S178", {
    fromZoom: 1.62,
    toZoom: 1.76,
    focusX: 620,
    focusY: 605,
    screenTargetX: 720,
    easing: "smooth",
  }),

  // Seg 57 (S179-S180): Photographer positions family on portrait chairs & standing beside stool
  s7Shot("S179", {
    fromZoom: 1.56,
    toZoom: 1.68,
    focusX: 1415,
    focusY: 480,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s7Shot("S180", {
    fromZoom: 1.36,
    toZoom: 1.48,
    focusX: 960,
    focusY: 515,
    screenTargetX: 960,
    easing: "smooth",
  }),

  // Seg 58 (S181-S182): Anirban pauses countdown & calls hero Mini into the family frame
  s7Shot("S181", {
    fromZoom: 1.7,
    toZoom: 1.84,
    focusX: 755,
    focusY: 485,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s7Shot("S182", {
    fromZoom: 1.56,
    toZoom: 1.68,
    focusX: 720,
    focusY: 585,
    screenTargetX: 740,
    easing: "outCubic",
  }),

  // Seg 59 (S183-S184): Mita welcomes hero Mini jumping onto the center embroidered stool
  s7Shot("S183", {
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 960,
    focusY: 510,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s7Shot("S184", {
    fromZoom: 1.24,
    toZoom: 1.34,
    focusX: 1020,
    focusY: 525,
    screenTargetX: 960,
    easing: "outCubic",
  }),

  // Seg 60 (S185-S187): Thamma laughs marveling at Mini puffing her chest & ringing golden bell
  s7Shot("S185", {
    fromZoom: 1.68,
    toZoom: 1.8,
    focusX: 1160,
    focusY: 490,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s7Shot("S186", {
    fromZoom: 1.8,
    toZoom: 1.92,
    focusX: 960,
    focusY: 565,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s7Shot("S187", {
    fromZoom: 1.3,
    toZoom: 1.22,
    focusX: 1010,
    focusY: 520,
    screenTargetX: 960,
    easing: "smooth",
  }),

  // Seg 61 (S188): Rimi calls "Cheese... Mini!" -> Photographer clicks shutter!
  s7Shot("S188", {
    fromZoom: 1.28,
    toZoom: 1.24,
    focusX: 960,
    focusY: 520,
    screenTargetX: 960,
    easing: "outCubic",
  }),

  // Seg 62 (S189-S190): Shutter flash transitions to Golden Framed Portrait as Photographer cheers
  s7Shot("S189", {
    fromZoom: 1.12,
    toZoom: 1.1,
    focusX: 960,
    focusY: 540,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s7Shot("S190", {
    fromZoom: 1.1,
    toZoom: 1.08,
    focusX: 960,
    focusY: 540,
    screenTargetX: 960,
    easing: "linear",
  }),

  // Seg 63 + END_TAIL_SEC (S191-S196): Ornate Golden Wall-Framed Portrait slow zoom-out (1.08 -> 1.0) + Moral CTA card
  s7Shot("S191", {
    fromZoom: 1.08,
    toZoom: 1.065,
    focusX: 960,
    focusY: 540,
    screenTargetX: 960,
    easing: "linear",
  }),
  s7Shot("S192", {
    fromZoom: 1.065,
    toZoom: 1.05,
    focusX: 960,
    focusY: 540,
    screenTargetX: 960,
    easing: "linear",
  }),
  s7Shot("S193", {
    fromZoom: 1.05,
    toZoom: 1.036,
    focusX: 960,
    focusY: 540,
    screenTargetX: 960,
    easing: "linear",
  }),
  s7Shot("S194", {
    fromZoom: 1.036,
    toZoom: 1.022,
    focusX: 960,
    focusY: 540,
    screenTargetX: 960,
    easing: "linear",
  }),
  s7Shot("S195", {
    fromZoom: 1.022,
    toZoom: 1.01,
    focusX: 960,
    focusY: 540,
    screenTargetX: 960,
    easing: "linear",
  }),
  s7Shot("S196", {
    fromZoom: 1.01,
    toZoom: 1.0,
    focusX: 960,
    focusY: 540,
    screenTargetX: 960,
    easing: "smooth",
  }),
];

const Scene07Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const { zoom } = useCameraState();
  const sec = frame / FPS;
  const globalSec = S7_START + sec;

  // Mutually exclusive switch at peak flash into the Framed Portrait Wall Finale
  const isFramedFinale = sec >= FLASH_SWITCH_SEC;

  if (isFramedFinale) {
    return (
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ display: "block" }}
      >
        {/* Warm sunlit portrait backdrop */}
        <CourtyardBackdrop timeOfDay="goldenMorning" showPhotoChairs={true} />

        {/* Frozen smiling family portrait + Mini Hero centerpiece */}
        <Mita
          x={975}
          y={groundYFor("mita", 685)}
          facing="right"
          outfit="festiveMaroon"
          pose="threeQuarter"
          expression="proudSmile"
          gesture="idle"
          mouthOpen={0}
          headTilt={-2}
          lookX={2}
          showShadow={false}
        />
        <Anirban
          x={755}
          y={groundYFor("anirban", PROJECT17_COORDINATES.groundY)}
          facing="right"
          outfit="festiveCream"
          pose="seated"
          seatHeight={96}
          expression="proudSmile"
          gesture="idle"
          mouthOpen={0}
          headTilt={2}
          lookX={2}
        />
        <Thamma
          x={1160}
          y={groundYFor("thamma", PROJECT17_COORDINATES.groundY)}
          facing="right"
          pose="seated"
          seatHeight={96}
          expression="proudSmile"
          gesture="idle"
          chewingPaan={false}
          mouthOpen={0}
          headTilt={3}
          lookX={2}
        />
        <Rimi
          x={855}
          y={groundYFor("rimi", PROJECT17_COORDINATES.groundY)}
          facing="right"
          outfit="home"
          pose="threeQuarter"
          expression="proudSmile"
          gesture="wave"
          mouthOpen={0}
          headTilt={-5}
          lookX={2}
        />
        <MiniCat
          x={960}
          y={PROJECT17_COORDINATES.photoStoolTopY}
          facing="right"
          stage="heroBell"
          pose="royalSitting"
          tailAngle={38}
          mouthOpen={0}
          lookX={2}
        />

        {/* Ornate golden wall frame around the portrait */}
        <GoldenFrameOverlay opacity={1} />
      </svg>
    );
  }

  // -------------------------------------------------------------------------
  // LIVE COURTYARD PHOTOSHOOT PHASE (S175-S188)
  // -------------------------------------------------------------------------
  const photographerMouth = getCharacterMouth("photographer", globalSec);
  const anirbanMouth = getCharacterMouth("anirban", globalSec);
  const mitaMouth = getCharacterMouth("mita", globalSec);
  const thammaMouth = getCharacterMouth("thamma", globalSec);
  const rimiMouth = getCharacterMouth("rimi", globalSec);

  // Mita stands behind stool (x=975), steps slightly right while welcoming Mini onto center stool
  const mitaStepShift =
    sec >= SEG59_START && sec < SEG60_START
      ? interpolate(
          sec,
          [SEG59_START, SEG59_START + 1.4, SEG59_END - 0.6, SEG59_END],
          [0, 52, 52, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;
  const mitaGesture: MitaGesture =
    sec >= SEG59_START && sec < SEG60_START ? "comfortReach" : "idle";

  // Anirban seated on left chair (x=755), raises hand in seg(58) to pause photo & warmly motions in seg(61)
  const anirbanGesture: AnirbanGesture =
    (sec >= SEG58_START && sec < SEG59_START) ||
    (sec >= SEG61_START && sec < CLICK_SHUTTER_SEC - 0.65)
      ? "comfortReach"
      : "idle";

  // Thamma seated on right chair (x=1160), looks left warmly at Mini during seg(58..60) & right toward camera at seg(56..57) & seg(61)
  const thammaFacing: "left" | "right" =
    sec >= SEG58_START && sec < SEG61_START ? "left" : "right";
  const thammaGesture: ThammaGesture =
    sec >= SEG60_START && sec < SEG61_START ? "handOnHeart" : "idle";

  // Rimi stands beside the stool at x=855
  const rimiGesture: RimiGesture =
    sec >= SEG61_START
      ? "wave"
      : sec >= SEG59_START + 2.6
        ? "clap"
        : "idle";

  // Photographer on right (x=1455, facing="left")
  const photographerGesture: PhotographerGesture =
    sec >= CLICK_SHUTTER_SEC - 0.55
      ? "comfortReach"
      : sec >= SEG57_END - 2.2 && sec < SEG58_START
        ? "comfortReach"
        : sec >= SEG61_START
          ? "comfortReach"
          : "idle";
  const photographerExpression: PhotographerExpression =
    sec >= SEG59_START ? "excitedSmile" : sec >= SEG58_START ? "amused" : "focused";

  // MiniCat: strolls proudly in seg(56), waits near left veranda step in seg(57),
  // trots forward in seg(58), then arcs onto the embroidered stool (x=960, y=632) in seg(59)!
  let miniX = 560;
  let miniY: number = PROJECT17_COORDINATES.groundY;
  let miniPose: MiniPose = "sitting";
  let miniWalkPhase = 0;
  let miniTailAngle = 28;
  let miniSquashX = 1;
  let miniSquashY = 1;
  let miniMouth = 0;

  if (sec < SEG56_END - 2.0) {
    miniX = interpolate(sec, [0, SEG56_END - 2.0], [430, 620], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    miniPose = "walking";
    miniWalkPhase = sec * 6.0;
    miniTailAngle = 32;
  } else if (sec < SEG58_START + 2.5) {
    miniX = 620;
    miniPose = "sitting";
    miniTailAngle = 24;
  } else if (sec < MINI_JUMP_START_SEC) {
    miniX = interpolate(sec, [SEG58_START + 2.5, MINI_JUMP_START_SEC], [620, 825], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    miniPose = "walking";
    miniWalkPhase = (sec - (SEG58_START + 2.5)) * 8.0;
    miniTailAngle = 34;
  } else if (sec < MINI_JUMP_LAND_SEC) {
    const jumpT = interpolate(
      sec,
      [MINI_JUMP_START_SEC, MINI_JUMP_LAND_SEC],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const arc = computeArcPosition(
      jumpT,
      { x: 825, y: 695 },
      { x: 960, y: PROJECT17_COORDINATES.photoStoolTopY },
      95
    );
    miniX = arc.x;
    miniY = arc.y;
    miniPose = "midAirLeap";
    miniTailAngle = 42;
  } else {
    miniX = 960;
    miniY = PROJECT17_COORDINATES.photoStoolTopY;
    miniPose = "royalSitting";
    miniTailAngle = 38;
    const sq = computeSquashStretch(frame, MINI_JUMP_LAND_FRAME, FPS, 0.16);
    miniSquashX = sq.scaleX;
    miniSquashY = sq.scaleY;

    if (sec >= MINI_PROUD_MEOW_START && sec <= MINI_PROUD_MEOW_END) {
      const mT =
        (sec - MINI_PROUD_MEOW_START) /
        (MINI_PROUD_MEOW_END - MINI_PROUD_MEOW_START);
      miniMouth = Math.sin(mT * Math.PI) * 0.85;
    } else if (sec >= SEG61_START + 1.5 && sec <= SEG61_END) {
      miniMouth = 0.6;
    }
  }

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ display: "block" }}
    >
      <CourtyardBackdrop timeOfDay="goldenMorning" showPhotoChairs={true} />

      <AmbientSceneLayer
        {...PROJECT17_AMBIENT_CONFIG.courtyardGolden}
        cameraZoom={zoom}
        fps={FPS}
      />

      {/* Mita standing cleanly behind gap between Rimi and Thamma */}
      <Mita
        x={1025 + mitaStepShift}
        y={groundYFor("mita", 685)}
        facing="right"
        outfit="festiveMaroon"
        pose="threeQuarter"
        expression="proudSmile"
        gesture={mitaGesture}
        mouthOpen={mitaMouth}
        headTilt={-2}
        lookX={2}
        animateOnTwos={true}
      />

      {/* Anirban seated centered on left wooden portrait chair */}
      <Anirban
        x={768}
        y={groundYFor("anirban", PROJECT17_COORDINATES.groundY)}
        facing="right"
        outfit="festiveCream"
        pose="seated"
        seatHeight={96}
        expression="proudSmile"
        gesture={anirbanGesture}
        mouthOpen={anirbanMouth}
        headTilt={2}
        lookX={2}
        animateOnTwos={true}
      />

      {/* Thamma seated centered on right wooden portrait chair */}
      <Thamma
        x={1152}
        y={groundYFor("thamma", PROJECT17_COORDINATES.groundY)}
        facing={thammaFacing}
        pose="seated"
        seatHeight={96}
        expression="proudSmile"
        gesture={thammaGesture}
        chewingPaan={sec >= SEG60_START && sec < SEG61_START}
        mouthOpen={thammaMouth}
        headTilt={3}
        lookX={thammaFacing === "left" ? -2 : 2}
        animateOnTwos={true}
      />

      {/* Rimi standing cleanly left of the center stool */}
      <Rimi
        x={868}
        y={groundYFor("rimi", PROJECT17_COORDINATES.groundY)}
        scale={0.94}
        facing="right"
        outfit="home"
        pose="threeQuarter"
        expression="proudSmile"
        gesture={rimiGesture}
        mouthOpen={rimiMouth}
        headTilt={-5}
        lookX={2}
        animateOnTwos={true}
      />

      {/* MiniCat Hero with red ribbon + golden bell */}
      <MiniCat
        x={miniX}
        y={miniY}
        facing="right"
        stage="heroBell"
        pose={miniPose}
        walkPhase={miniWalkPhase}
        tailAngle={miniTailAngle}
        mouthOpen={miniMouth}
        squashX={miniSquashX}
        squashY={miniSquashY}
        lookX={2}
      />

      {/* Photographer & DSLR Tripod on the right */}
      <Photographer
        x={1455}
        y={groundYFor("photographer", PROJECT17_COORDINATES.groundY)}
        facing="left"
        pose="threeQuarter"
        holdingCamera={true}
        expression={photographerExpression}
        gesture={photographerGesture}
        mouthOpen={photographerMouth}
        lookX={-2}
        animateOnTwos={true}
      />
    </svg>
  );
};

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;

  const endCardVisible = sec >= END_CARD_START_SEC;
  const endCardSpring = endCardVisible
    ? spring({
        frame: frame - END_CARD_START_FRAME,
        fps: FPS,
        config: CARTOON_SPRINGS.popIn,
      })
    : 0;
  const endCardOpacity = endCardVisible
    ? interpolate(sec, [END_CARD_START_SEC, END_CARD_START_SEC + 0.5], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const endCardScale = 0.92 + endCardSpring * 0.08;

  return (
    <AbsoluteFill style={{ backgroundColor: "#fef3c7" }}>
      <CameraShotRig shots={SCENE07_SHOTS} fps={FPS}>
        <Scene07Stage />
      </CameraShotRig>

      <DustMotes count={28} color="#fef3c7" />
      <CinematicVignette strength={sec >= FLASH_SWITCH_SEC ? 0.16 : 0.22} />

      {/* Crisp white camera shutter flash */}
      <ImpactFlash
        startFrame={CLICK_SHUTTER_FRAME}
        durationFrames={14}
        color="#ffffff"
        peakOpacity={0.95}
      />

      {/* Closing Moral Card positioned safely above y=760 during END_TAIL_SEC */}
      {endCardOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: "flex-start",
            alignItems: "center",
            paddingTop: 112,
            pointerEvents: "none",
            opacity: endCardOpacity,
            zIndex: 35,
          }}
        >
          <div
            style={{
              maxWidth: 1080,
              padding: "36px 54px",
              borderRadius: 24,
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: "3px solid rgba(251, 191, 36, 0.84)",
              boxShadow: "0 24px 64px rgba(2, 6, 23, 0.65)",
              textAlign: "center",
              fontFamily: FONT_STACK,
              transform: `scale(${endCardScale})`,
            }}
          >
            <div
              style={{
                fontSize: 48,
                fontWeight: 700,
                color: "#fef08a",
                marginBottom: 6,
                lineHeight: 1.24,
              }}
            >
              {STORY_TITLE}
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: "#cbd5e1",
                letterSpacing: "0.04em",
                marginBottom: 18,
              }}
            >
              {STORY_SUBTITLE}
            </div>
            <div
              style={{
                width: 170,
                height: 3,
                backgroundColor: "#f59e0b",
                margin: "0 auto 18px auto",
                borderRadius: 2,
              }}
            />
            <div
              style={{
                fontSize: 32,
                fontWeight: 600,
                color: "#f8fafc",
                lineHeight: 1.5,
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
