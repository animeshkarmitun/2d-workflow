import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { Fireflies } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  MoonlightShaft,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import { BridalRoomBackdrop, PROJECT14_COORDINATES } from "../components/Backdrops";
import { AlamgirCharacter, LatifaCharacter, groundYFor } from "../components/Cast";
import {
  END_CARD_TEXT,
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
  seg,
} from "../storyData";

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const s7Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s7Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s7Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s7Start).toFixed(3));

// Key scene-local beat timings (s7Start = 749.99s)
const ALAMGIR_ENTER_START = localSecOf(seg(121).startSec); // ~24.56s
const ALAMGIR_ENTER_END = localSecOf(seg(121).endSec); // ~29.60s
const BED_HOP_START = ALAMGIR_ENTER_END + 1.5; // ~31.10s
const BED_SIT_SEC = BED_HOP_START + 1.1; // ~32.20s
const BED_SIT_FRAME = Math.round(BED_SIT_SEC * FPS);

const TAPE_EXTEND_START = localSecOf(seg(123).startSec + 1.8); // ~38.69s
const LATIFA_REACT_START = localSecOf(seg(124).startSec); // ~44.07s
const ALAMGIR_LOVE_MEASURE_START = localSecOf(seg(125).startSec); // ~50.77s

const TAPE_SNATCH_START = localSecOf(seg(126).startSec); // ~57.31s
const TAPE_TOSS_START = TAPE_SNATCH_START + 2.0; // ~59.31s
const TAPE_TOSS_END = TAPE_TOSS_START + 0.85; // ~60.16s
const TAPE_TOSS_FRAME = Math.round(TAPE_TOSS_START * FPS);

const LATIFA_LAUGH_START = localSecOf(seg(127).startSec); // ~62.94s
const ALAMGIR_LAUGH_START = localSecOf(seg(128).startSec); // ~68.36s
const LAUGH_BOUNCE_FRAME = Math.round((ALAMGIR_LAUGH_START + 0.35) * FPS);

const HOLD_HANDS_START = localSecOf(seg(129).startSec); // ~74.50s
const END_FADE_START_SEC = localSecOf(seg(130).startSec + 1.1); // ~83.28s
const END_CARD_START_SEC = END_FADE_START_SEC + 1.15; // ~84.43s
const END_CARD_START_FRAME = Math.round(END_CARD_START_SEC * FPS);

// Stage coordinates anchored cleanly above y = 780 subtitle zone & between bed pillows (788 and 1132)
const DOOR_START_X = PROJECT14_COORDINATES.bridalDoorPos.x; // 260
const BED_APPROACH_X = 720;
const ALAMGIR_BED_X = 885;
const LATIFA_BED_X = 1035;
const ALAMGIR_SNATCH_X = 895;
const LATIFA_SNATCH_X = 1015;
const ALAMGIR_HOLD_X = 888;
const LATIFA_HOLD_X = 1035;

const ALAMGIR_FLOOR_Y = groundYFor("alamgir", PROJECT14_COORDINATES.groundY); // 513
const ALAMGIR_BED_Y = 416; // Seated cleanly on mattress top (y = 590)
const LATIFA_BED_Y = 420; // Seated cleanly on mattress top (y = 590)

// All 28 shots of Scene 7 (S206..S233)
const SCENE7_SHOTS: CameraShot[] = [
  // Seg 117–120: Moonlit bridal room establishing, floral teak bed, window & Latifa
  s7Shot("S206", { fromZoom: 1.04, toZoom: 1.09, focusX: 960, focusY: 470 }),
  s7Shot("S207", { fromZoom: 1.09, toZoom: 1.16, focusX: 1120, focusY: 430 }),
  s7Shot("S208", { fromZoom: 1.38, toZoom: 1.48, focusX: 960, focusY: 500 }),
  s7Shot("S209", { fromZoom: 1.54, toZoom: 1.62, focusX: 1020, focusY: 465 }),
  s7Shot("S210", { fromZoom: 1.45, toZoom: 1.56, focusX: 1460, focusY: 340 }),
  s7Shot("S211", { fromZoom: 1.48, toZoom: 1.58, focusX: LATIFA_BED_X, focusY: 465 }),
  s7Shot("S212", { fromZoom: 1.92, toZoom: 2.04, focusX: LATIFA_BED_X, focusY: 415 }),

  // Seg 121–122: Alamgir enters from bridalDoorPos with tape & sits beside Latifa
  s7Shot("S213", { fromZoom: 1.45, toZoom: 1.55, focusX: 480, focusY: 485 }),
  s7Shot("S214", { fromZoom: 1.9, toZoom: 2.0, focusX: LATIFA_BED_X, focusY: 415 }),
  s7Shot("S215", { fromZoom: 1.48, toZoom: 1.58, focusX: 940, focusY: 455 }),

  // Seg 123–125: Alamgir extends yellow measuring tape to measure Latifa's love
  s7Shot("S216", { fromZoom: 1.88, toZoom: 1.98, focusX: ALAMGIR_BED_X, focusY: 410 }),
  s7Shot("S217", { fromZoom: 1.52, toZoom: 1.62, focusX: 945, focusY: 455 }),
  s7Shot("S218", { fromZoom: 1.9, toZoom: 2.0, focusX: LATIFA_BED_X, focusY: 415 }),
  s7Shot("S219", { fromZoom: 1.48, toZoom: 1.56, focusX: 945, focusY: 455 }),
  s7Shot("S220", { fromZoom: 1.9, toZoom: 2.0, focusX: ALAMGIR_BED_X, focusY: 410 }),
  s7Shot("S221", { fromZoom: 1.92, toZoom: 2.02, focusX: LATIFA_BED_X, focusY: 415 }),

  // Seg 126–128: Latifa removes ghomta, snatches & tosses tape, warm laughter
  s7Shot("S222", { fromZoom: 1.52, toZoom: 1.62, focusX: 945, focusY: 455 }),
  s7Shot("S223", { fromZoom: 1.48, toZoom: 1.56, focusX: 1200, focusY: 500 }),
  s7Shot("S224", { fromZoom: 1.92, toZoom: 2.02, focusX: LATIFA_BED_X, focusY: 415 }),
  s7Shot("S225", { fromZoom: 1.88, toZoom: 1.98, focusX: ALAMGIR_BED_X, focusY: 410 }),
  s7Shot("S226", { fromZoom: 1.5, toZoom: 1.6, focusX: 955, focusY: 455 }),
  s7Shot("S227", { fromZoom: 1.88, toZoom: 1.96, focusX: ALAMGIR_BED_X + 20, focusY: 410 }),

  // Seg 129–130 + tail: Slow zoom out over floral bed toward moonlit window + moral end card
  s7Shot("S228", { fromZoom: 1.35, toZoom: 1.24, focusX: 980, focusY: 460 }),
  s7Shot("S229", { fromZoom: 1.24, toZoom: 1.1, focusX: 1180, focusY: 410 }),
  s7Shot("S230", { fromZoom: 1.1, toZoom: 1.0, focusX: 1260, focusY: 430 }),
  s7Shot("S231", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 480 }),
  s7Shot("S232", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 480 }),
  s7Shot("S233", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 480 }),
];

const MoralEndCardOverlay: React.FC<{ startFrame: number }> = ({
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, frame - startFrame);

  const cardPop = spring({
    frame: rel,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const textReveal = interpolate(rel, [8, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgePop = spring({
    frame: Math.max(0, rel - 16),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 112, // Clears y = 780 subtitle zone
        fontFamily: FONT_STACK,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          padding: "46px 72px",
          borderRadius: 32,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.94), rgba(30, 27, 75, 0.90))",
          border: "4px solid #fbbf24",
          boxShadow: "0 28px 68px rgba(2, 6, 23, 0.85)",
          textAlign: "center",
          transform: `scale(${0.86 + cardPop * 0.14})`,
          opacity: Math.min(1, cardPop * 1.25),
        }}
      >
        <div
          style={{
            fontSize: 56,
            fontWeight: 700,
            color: "#fbbf24",
            letterSpacing: "0.01em",
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            fontSize: 25,
            fontWeight: 600,
            color: "#fde68a",
            marginTop: 6,
            marginBottom: 22,
            opacity: textReveal,
          }}
        >
          {STORY_SUBTITLE}
        </div>
        <div
          style={{
            fontSize: 33,
            fontWeight: 600,
            color: "#fef9c3",
            lineHeight: 1.54,
            marginBottom: 30,
            opacity: textReveal,
            transform: `translateY(${(1 - textReveal) * 14}px)`,
          }}
        >
          {END_CARD_TEXT}
        </div>
        <div
          style={{
            display: "inline-block",
            padding: "10px 56px",
            borderRadius: 999,
            backgroundColor: "#fbbf24",
            color: "#0f172a",
            fontSize: 28,
            fontWeight: 700,
            border: "3px solid #fef3c7",
            transform: `scale(${0.75 + badgePop * 0.25})`,
            opacity: Math.min(1, badgePop * 1.3),
          }}
        >
          সমাপ্ত
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s7Start + localSec;

  const latifaMouth = getCharacterMouth("latifa", globalSec);
  const alamgirMouth = getCharacterMouth("alamgir", globalSec);

  // ---------------- Alamgir Entrance, Bed Hop & Seating ----------------
  const showAlamgir = localSec >= ALAMGIR_ENTER_START - 0.15;
  const isWalkingIn =
    localSec >= ALAMGIR_ENTER_START && localSec < BED_HOP_START;
  const isHoppingToBed =
    localSec >= BED_HOP_START && localSec < BED_SIT_SEC;
  const isSeatedOnBed = localSec >= BED_SIT_SEC;

  const bedHopT = isHoppingToBed
    ? interpolate(localSec, [BED_HOP_START, BED_SIT_SEC], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const bedHopArc = computeArcPosition(
    bedHopT,
    { x: BED_APPROACH_X, y: ALAMGIR_FLOOR_Y },
    { x: ALAMGIR_BED_X, y: ALAMGIR_BED_Y },
    55
  );

  const holdHandsSlide = interpolate(
    localSec,
    [HOLD_HANDS_START, HOLD_HANDS_START + 1.0],
    [0, 1],
    { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Smooth lean-in for exact wrist-to-wrist contact during tape snatch (57.31s..59.31s)
  const snatchReachIn =
    localSec >= TAPE_SNATCH_START - 0.35 && localSec < TAPE_TOSS_START + 0.4
      ? interpolate(
          localSec,
          [TAPE_SNATCH_START - 0.35, TAPE_SNATCH_START + 0.15, TAPE_TOSS_START, TAPE_TOSS_START + 0.4],
          [0, 1, 1, 0],
          { easing: Easing.inOut(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  const alamgirSeatedX =
    ALAMGIR_BED_X +
    (ALAMGIR_SNATCH_X - ALAMGIR_BED_X) * snatchReachIn +
    (ALAMGIR_HOLD_X - ALAMGIR_BED_X) * holdHandsSlide;

  const alamgirX = isWalkingIn
    ? interpolate(
        localSec,
        [ALAMGIR_ENTER_START, BED_HOP_START],
        [DOOR_START_X, BED_APPROACH_X],
        { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : isHoppingToBed
      ? bedHopArc.x
      : isSeatedOnBed
        ? alamgirSeatedX
        : DOOR_START_X;

  const alamgirY = isHoppingToBed
    ? bedHopArc.y
    : isSeatedOnBed
      ? ALAMGIR_BED_Y
      : ALAMGIR_FLOOR_Y;

  const hopAnticipation = computeAnticipation(frame, BED_SIT_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 5,
    squashAmount: 0.11,
  });
  const bedSitSquash = computeSquashStretch(frame, BED_SIT_FRAME, FPS, 0.11);
  const bedSitFollow = computeFollowThrough(frame, BED_SIT_FRAME, FPS, {
    amplitude: 4,
  });
  const laughSquash = computeSquashStretch(frame, LAUGH_BOUNCE_FRAME, FPS, 0.09);

  const alamgirTapeMode = !isSeatedOnBed
    ? "inHand"
    : localSec < TAPE_EXTEND_START
      ? "inHand"
      : localSec < TAPE_SNATCH_START
        ? "extended"
        : "none";

  const tapeLengthPx =
    localSec >= TAPE_EXTEND_START && localSec < TAPE_SNATCH_START
      ? interpolate(
          localSec,
          [TAPE_EXTEND_START, TAPE_EXTEND_START + 0.7],
          [45, 74],
          { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 70;

  const alamgirGesture = !isSeatedOnBed
    ? "idle"
    : localSec < TAPE_TOSS_START
      ? "comfortReach"
      : localSec < HOLD_HANDS_START
        ? "handOnHeart"
        : "holdHandRight";

  const alamgirExpression =
    localSec >= ALAMGIR_LAUGH_START ? "relieved" : "gentle";

  // ---------------- Latifa Acting & Tape Toss ----------------
  const latifaX =
    LATIFA_BED_X +
    (LATIFA_SNATCH_X - LATIFA_BED_X) * snatchReachIn +
    (LATIFA_HOLD_X - LATIFA_BED_X) * holdHandsSlide;
  const latifaGhomta = localSec < TAPE_SNATCH_START;
  const latifaHoldingTape =
    localSec >= TAPE_SNATCH_START && localSec < TAPE_TOSS_START;
  const isTapeInAir =
    localSec >= TAPE_TOSS_START && localSec < TAPE_TOSS_END;
  const tossedTapeOnTable = localSec >= TAPE_TOSS_END;

  const tossT = isTapeInAir
    ? interpolate(localSec, [TAPE_TOSS_START, TAPE_TOSS_END], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const flyingTapePos = computeArcPosition(
    tossT,
    { x: 932, y: 422 },
    { x: 1338, y: 591 },
    145
  );

  const tossFollow = computeFollowThrough(frame, TAPE_TOSS_FRAME, FPS, {
    amplitude: 5,
  });

  const latifaExpression =
    localSec >= LATIFA_REACT_START && localSec < ALAMGIR_LOVE_MEASURE_START
      ? "shocked"
      : "gentle";

  const latifaGesture =
    localSec >= HOLD_HANDS_START
      ? "holdHandLeft"
      : localSec >= LATIFA_LAUGH_START
        ? "waveOff"
        : localSec >= TAPE_SNATCH_START
          ? "reachLeft"
          : localSec >= LATIFA_REACT_START && localSec < ALAMGIR_LOVE_MEASURE_START
            ? "handOnHeart"
            : "idle";

  const endFadeOpacity =
    localSec >= END_FADE_START_SEC
      ? interpolate(
          localSec,
          [END_FADE_START_SEC, END_FADE_START_SEC + 1.5],
          [0, 0.86],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE7_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Moonlit Teak Bridal Room Backdrop */}
          <BridalRoomBackdrop tossedTapeOnTable={tossedTapeOnTable} />

          {/* 2. Fireflies strictly outside open moonlit window (x = 1540, y = 290) */}
          <Fireflies
            count={8}
            area={{ x: 1390, y: 165, w: 295, h: 235 }}
            color="#bef264"
            opacity={0.78}
          />

          {/* 3. Cast seated cleanly on the carved teak bed (y_mattress = 590) */}
          <LatifaCharacter
            x={latifaX}
            y={LATIFA_BED_Y}
            pose="kneel"
            bridalMode={true}
            ghomta={latifaGhomta}
            holdingTape={latifaHoldingTape}
            expression={latifaExpression}
            gesture={latifaGesture}
            headTilt={localSec >= LATIFA_LAUGH_START ? 7 : -4}
            bodyLean={localSec >= HOLD_HANDS_START ? -4 : localSec >= LATIFA_LAUGH_START ? -3 : 2}
            lookX={-3}
            lookY={1}
            squashX={localSec >= ALAMGIR_LAUGH_START ? laughSquash.scaleX : 1}
            squashY={localSec >= ALAMGIR_LAUGH_START ? laughSquash.scaleY : 1}
            followThroughLag={tossFollow}
            mouthOpen={latifaMouth}
            rimLightColor="#93c5fd"
            rimLightOpacity={0.28}
            showShadow={false}
          />

          {showAlamgir && (
            <AlamgirCharacter
              x={alamgirX}
              y={alamgirY}
              pose={isWalkingIn ? "sideWalk" : isSeatedOnBed ? "kneel" : "front"}
              walkPhase={isWalkingIn ? frame * 0.25 : 0}
              groomMode={true}
              tapeMode={alamgirTapeMode}
              tapeLengthPx={tapeLengthPx}
              expression={alamgirExpression}
              gesture={alamgirGesture}
              headTilt={localSec >= ALAMGIR_LAUGH_START ? -5 : 2}
              bodyLean={
                localSec >= ALAMGIR_LOVE_MEASURE_START && localSec < TAPE_SNATCH_START
                  ? 5
                  : localSec >= HOLD_HANDS_START
                    ? 4
                    : 0
              }
              lookX={isWalkingIn ? 2 : 3}
              lookY={1}
              squashX={
                localSec >= ALAMGIR_LAUGH_START
                  ? laughSquash.scaleX
                  : isHoppingToBed
                    ? hopAnticipation.squashX
                    : bedSitSquash.scaleX
              }
              squashY={
                localSec >= ALAMGIR_LAUGH_START
                  ? laughSquash.scaleY
                  : isHoppingToBed
                    ? hopAnticipation.squashY
                    : bedSitSquash.scaleY
              }
              followThroughLag={bedSitFollow}
              mouthOpen={alamgirMouth}
              rimLightColor="#93c5fd"
              rimLightOpacity={0.28}
              showShadow={!isSeatedOnBed}
            />
          )}

          {/* 4. Parabolic Flying Measuring Tape when Latifa tosses it onto side table */}
          {isTapeInAir && (
            <g
              transform={`translate(${flyingTapePos.x}, ${flyingTapePos.y}) rotate(${tossT * 320})`}
            >
              <rect
                x={-14}
                y={-14}
                width={28}
                height={28}
                rx={8}
                fill="#facc15"
                stroke="#0f172a"
                strokeWidth={3.2}
              />
              <circle cx={0} cy={0} r={5} fill="#334155" />
              <path
                d="M 10 4 Q 26 14 38 4"
                fill="none"
                stroke="#facc15"
                strokeWidth={7}
                strokeLinecap="round"
              />
            </g>
          )}
        </svg>

        <SpeedLines
          startFrame={TAPE_TOSS_FRAME}
          durationFrames={5}
          direction="right"
          color="#fef08a"
          opacity={0.55}
        />
        <MoonlightShaft opacity={0.18} />
        <DustMotes count={20} color="#fde68a" />
        <DramaticSpotlight
          xPct={50}
          yPct={36}
          color="rgba(254, 240, 138, 0.16)"
          darkness={0.22}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.22} />

      {/* Warm dark-indigo fade before Moral End Card */}
      {endFadeOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(15, 23, 42, 0.90)",
            opacity: endFadeOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Moral End Card */}
      {localSec >= END_CARD_START_SEC && (
        <MoralEndCardOverlay startFrame={END_CARD_START_FRAME} />
      )}
    </AbsoluteFill>
  );
};
