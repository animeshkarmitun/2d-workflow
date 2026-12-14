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
  DipToBlack,
  ImpactFlash,
} from "../../../components/SceneTransition";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BashundharaFlatBackdrop,
  MovingDay2025Backdrop,
  PROJECT18_AMBIENT,
  UrbanMontageBackdrop,
  type Project18AmbientKey,
} from "../components/Backdrops";
import {
  Arun,
  Darowan,
  Mita,
  Oyon,
  type StoryExpression,
  type StoryGesture,
} from "../components/Cast";
import {
  BrassBicycleBell,
  Diary2008Prop,
  PhoenixBicycle,
} from "../components/Props";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const OUTLINE = "#0f172a";

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s4Start).toFixed(3));

const localFrameOf = (globalSec: number): number =>
  Math.round(localSecOf(globalSec) * FPS);

const s4Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Phase boundary anchors aligned strictly to SHOT_TIMES
const MOVING_START_SEC = localSecOf(SHOT_TIMES.S121.startSec);
const TRUNK_START_SEC = localSecOf(SHOT_TIMES.S135.startSec);
const DIARY_INSERT_START_SEC = localSecOf(SHOT_TIMES.S138.startSec);
const CONSOLE_START_SEC = localSecOf(SHOT_TIMES.S142.startSec);

const MOVING_START_FRAME = Math.round(MOVING_START_SEC * FPS);
const TRUNK_START_FRAME = Math.round(TRUNK_START_SEC * FPS);
const DIARY_INSERT_START_FRAME = Math.round(DIARY_INSERT_START_SEC * FPS);

// Dialogue & SFX timing anchors
const SEG48_START = localSecOf(seg(48).startSec);
const SEG49_START = localSecOf(seg(49).startSec);
const SEG50_START = localSecOf(seg(50).startSec);
const SEG51_START = localSecOf(seg(51).startSec);
const SEG52_START = localSecOf(seg(52).startSec);
const SEG53_START = localSecOf(seg(53).startSec);
const SEG56_START = localSecOf(seg(56).startSec);

const CHEST_LATCH_FRAME = localFrameOf(seg(52).endSec + 0.2);
const DIARY_DISCOVER_FRAME = localFrameOf(seg(53).endSec + 0.1);
const DIARY_TEAR_FRAME = DIARY_INSERT_START_FRAME + 96;

const SCENE4_SHOTS: CameraShot[] = [
  // Phase 4A: 2005-2020 Urban Montage (S117-S120)
  s4Shot("S117", {
    fromZoom: 1.0,
    toZoom: 1.12,
    focusX: 960,
    focusY: 495,
    easing: "smooth",
  }),
  s4Shot("S118", {
    fromZoom: 1.38,
    toZoom: 1.54,
    focusX: 1080,
    focusY: 485,
    easing: "linear",
  }),
  s4Shot("S119", {
    fromZoom: 1.72,
    toZoom: 1.88,
    focusX: 1450,
    focusY: 445,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s4Shot("S120", {
    fromZoom: 1.52,
    toZoom: 1.78,
    focusX: 590,
    focusY: 575,
    screenTargetX: 740,
    easing: "smooth",
  }),

  // Phase 4B: 2025 Moving Day Pickup (S121-S134)
  s4Shot("S121", {
    fromZoom: 1.04,
    toZoom: 1.14,
    focusX: 920,
    focusY: 495,
    easing: "smooth",
  }),
  s4Shot("S122", {
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 740,
    focusY: 485,
    easing: "smooth",
  }),
  s4Shot("S123", {
    fromZoom: 1.85,
    toZoom: 1.98,
    focusX: 725,
    focusY: 445,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s4Shot("S124", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: 945,
    focusY: 440,
    screenTargetX: 1220,
    easing: "snap",
  }),
  s4Shot("S125", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 830,
    focusY: 470,
    easing: "smooth",
  }),
  s4Shot("S126", {
    fromZoom: 1.86,
    toZoom: 2.0,
    focusX: 945,
    focusY: 440,
    screenTargetX: 1220,
    easing: "smooth",
    fromRollDeg: -1.4,
    toRollDeg: 0,
  }),
  s4Shot("S127", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 1045,
    focusY: 470,
    easing: "smooth",
  }),
  s4Shot("S128", {
    fromZoom: 1.85,
    toZoom: 1.96,
    focusX: 945,
    focusY: 440,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s4Shot("S129", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 1145,
    focusY: 445,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s4Shot("S130", {
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 1020,
    focusY: 470,
    easing: "smooth",
  }),
  s4Shot("S131", {
    fromZoom: 1.86,
    toZoom: 2.02,
    focusX: 945,
    focusY: 440,
    screenTargetX: 700,
    easing: "snap",
    handheldIntensity: 0.35,
  }),
  s4Shot("S132", {
    fromZoom: 1.45,
    toZoom: 1.56,
    focusX: 860,
    focusY: 475,
    easing: "smooth",
  }),
  s4Shot("S133", {
    fromZoom: 1.72,
    toZoom: 1.92,
    focusX: 375,
    focusY: 465,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s4Shot("S134", {
    fromZoom: 1.92,
    toZoom: 2.06,
    focusX: 375,
    focusY: 455,
    screenTargetX: 720,
    easing: "smooth",
  }),

  // Phase 4C: Bashundhara Trunk Room & 2008 Diary (S135-S147)
  s4Shot("S135", {
    fromZoom: 1.14,
    toZoom: 1.32,
    focusX: 890,
    focusY: 515,
    easing: "smooth",
    shakeEvents: [{ startFrame: CHEST_LATCH_FRAME, durationFrames: 8, intensity: 4 }],
  }),
  s4Shot("S136", {
    fromZoom: 1.64,
    toZoom: 1.82,
    focusX: 855,
    focusY: 510,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s4Shot("S137", {
    fromZoom: 1.85,
    toZoom: 2.0,
    focusX: 815,
    focusY: 485,
    screenTargetX: 720,
    easing: "snap",
    fromRollDeg: 1.5,
    toRollDeg: 0,
  }),

  // Dedicated 2008 Diary Close-Up Insert (S138-S141)
  s4Shot("S138", {
    fromZoom: 1.0,
    toZoom: 1.08,
    focusX: 960,
    focusY: 450,
    easing: "smooth",
  }),
  s4Shot("S139", {
    fromZoom: 1.08,
    toZoom: 1.18,
    focusX: 860,
    focusY: 430,
    easing: "smooth",
  }),
  s4Shot("S140", {
    fromZoom: 1.18,
    toZoom: 1.24,
    focusX: 1055,
    focusY: 445,
    easing: "smooth",
  }),
  s4Shot("S141", {
    fromZoom: 1.24,
    toZoom: 1.1,
    focusX: 960,
    focusY: 455,
    easing: "smooth",
  }),

  // Mita consoling weeping Oyon in trunk room (S142-S147)
  s4Shot("S142", {
    fromZoom: 1.44,
    toZoom: 1.56,
    focusX: 760,
    focusY: 500,
    easing: "smooth",
  }),
  s4Shot("S143", {
    fromZoom: 1.78,
    toZoom: 1.9,
    focusX: 695,
    focusY: 455,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s4Shot("S144", {
    fromZoom: 1.5,
    toZoom: 1.62,
    focusX: 755,
    focusY: 495,
    easing: "smooth",
  }),
  s4Shot("S145", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 810,
    focusY: 490,
    screenTargetX: 1180,
    easing: "smooth",
    handheldIntensity: 0.35,
  }),
  s4Shot("S146", {
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 755,
    focusY: 500,
    easing: "smooth",
  }),
  s4Shot("S147", {
    fromZoom: 1.64,
    toZoom: 1.48,
    focusX: 785,
    focusY: 500,
    easing: "smooth",
  }),
];

const AmbientWithZoom: React.FC<{
  configKey: Project18AmbientKey;
  scatterAtFrames: number[];
}> = ({ configKey, scatterAtFrames }) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT18_AMBIENT[configKey]}
      cameraZoom={zoom}
      scatterAtFrames={scatterAtFrames}
      fps={FPS}
    />
  );
};

/**
 * Red cloth bundle wrapping the brass bell inside the trunk room.
 */
const RedClothBundleProp: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path
      d="M -38 8 Q -42 -12 -14 -16 Q 16 -20 38 -4 Q 44 10 22 14 L -24 14 Z"
      fill="#b91c1c"
      stroke={OUTLINE}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
    <path
      d="M -22 -4 Q 0 -12 22 2 M -16 6 Q 6 0 26 8"
      fill="none"
      stroke="#7f1d1d"
      strokeWidth={2.2}
      strokeLinecap="round"
    />
  </g>
);

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;
  const totalFrames = SCENE_FRAMES.s4End - SCENE_FRAMES.s4Start;

  const mitaMouth = getCharacterMouth("mita", globalSec);
  const oyonMouth = getCharacterMouth("oyan_big", globalSec);
  const darowanMouth = getCharacterMouth("darowan", globalSec);
  const arunMouth = getCharacterMouth("arun", globalSec);

  // Mutually exclusive sub-phase flags (zero cross-fade bleed)
  const isMontage = localSec < MOVING_START_SEC;
  const isMovingDay =
    localSec >= MOVING_START_SEC && localSec < TRUNK_START_SEC;
  const isTrunkDiscovery =
    localSec >= TRUNK_START_SEC && localSec < DIARY_INSERT_START_SEC;
  const isDiaryInsert =
    localSec >= DIARY_INSERT_START_SEC && localSec < CONSOLE_START_SEC;
  const isTrunkConsole = localSec >= CONSOLE_START_SEC;

  // -------------------------------------------------------------------------
  // Phase 4A: 2005-2020 Montage progress (0 -> 1 across Seg 46)
  // -------------------------------------------------------------------------
  const timeProgress = interpolate(
    localSec,
    [0, MOVING_START_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const oyonMontageX = interpolate(
    timeProgress,
    [0, 1],
    [890, 1280],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const oyonMontageWalkPhase = isMontage ? localSec * 5.2 : 0;

  // -------------------------------------------------------------------------
  // Phase 4B: 2025 Moving Day acting
  // -------------------------------------------------------------------------
  const oyonMovingFacing: "left" | "right" =
    localSec >= SEG49_START && localSec < SEG52_START ? "right" : "left";

  const oyonMovingGesture: StoryGesture =
    localSec < SEG48_START + 5.2
      ? "holdPhone"
      : localSec < SEG49_START
        ? "waveOff"
        : localSec < SEG50_START
          ? "point"
          : localSec < SEG51_START
            ? "idle"
            : "waveOff";

  const oyonMovingExpr: StoryExpression =
    localSec < SEG48_START + 5.2
      ? "calm"
      : localSec < SEG49_START
        ? "smug"
        : "angry";

  const mitaMovingGesture: StoryGesture =
    localSec < SEG48_START
      ? "plead"
      : localSec < SEG50_START
        ? "handOnHeart"
        : "coverFace";

  const mitaMovingExpr: StoryExpression =
    localSec < SEG48_START ? "sad" : "crying";

  const darowanGesture: StoryGesture =
    localSec >= SEG50_START && localSec < SEG51_START
      ? "plead"
      : localSec >= SEG51_START
        ? "handOnHeart"
        : "idle";

  // -------------------------------------------------------------------------
  // Phase 4C: Bashundhara Trunk, 2008 Diary & Contact Comfort
  // -------------------------------------------------------------------------
  const discoverFollow = computeFollowThrough(frame, CHEST_LATCH_FRAME, FPS, {
    amplitude: 9,
  });
  const diaryShockSquash =
    frame >= DIARY_DISCOVER_FRAME && frame < DIARY_DISCOVER_FRAME + 14
      ? computeSquashStretch(frame, DIARY_DISCOVER_FRAME, FPS, 0.08)
      : { scaleX: 1, scaleY: 1 };

  // Animated falling teardrop landing on the 2008 diary page at DIARY_TEAR_FRAME
  const tearDropStartFrame = DIARY_TEAR_FRAME - 14;
  const tearInFlight =
    frame >= tearDropStartFrame && frame < DIARY_TEAR_FRAME;
  const tearY = interpolate(
    frame,
    [tearDropStartFrame, DIARY_TEAR_FRAME],
    [220, 514],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Oyon kneeling at x=795 (clear of trunk left edge ~847) while Mita stands at x=675 (`120 * scale` px apart -> clean shoulder contact)
  const mitaConsoleEnterX = interpolate(
    localSec,
    [CONSOLE_START_SEC, CONSOLE_START_SEC + 1.8],
    [540, 675],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const mitaConsoleWalking =
    isTrunkConsole && localSec < CONSOLE_START_SEC + 1.8;
  const mitaConsoleGesture: StoryGesture = mitaConsoleWalking
    ? "idle"
    : "comfortReach";

  const oyonConsoleGesture: StoryGesture =
    localSec >= SEG56_START + 2.5 ? "coverFace" : "holdDiary";

  const oyonTrunkFollow = computeFollowThrough(
    frame,
    Math.round(SEG56_START * FPS),
    FPS,
    { amplitude: 7 }
  );

  const trunkSpringPop = spring({
    frame: Math.max(0, frame - TRUNK_START_FRAME),
    fps: FPS,
    config: CARTOON_SPRINGS.gentleEmotion,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* ===============================================================
              PHASE 4A: 2005-2020 URBAN TRANSFORMATION MONTAGE
             =============================================================== */}
          {isMontage && (
            <g>
              <UrbanMontageBackdrop progress={timeProgress} />
              <AmbientWithZoom
                configKey="urbanMontage"
                scatterAtFrames={[18]}
              />

              {/* Cobwebbed black Phoenix bicycle neglected under stairwell */}
              <PhoenixBicycle
                x={580}
                y={695}
                scale={0.96}
                facing="right"
                condition="rusty"
                showCobwebs={timeProgress > 0.3}
                showChildCrossbarSeat={true}
              />

              {/* Corporate Oyon walking forward across transforming Dhaka */}
              <Oyon
                x={oyonMontageX}
                y={695}
                ageVariant="40"
                outfit={timeProgress < 0.35 ? "rolledShirt" : "corporateSuit"}
                facing="right"
                pose="sideWalk"
                walkPhase={oyonMontageWalkPhase}
                lookX={2}
                gesture={timeProgress > 0.55 ? "holdPhone" : "idle"}
                expression="calm"
                bodyLean={4}
              />

              {/* Graying Arun (2026 transition) watching silently */}
              <Arun
                x={1465}
                y={695}
                ageVariant="2026"
                outfit="panjabi"
                facing="left"
                pose="threeQuarter"
                lookX={2}
                gesture="idle"
                expression="sad"
                headTilt={7}
                bodyLean={5}
              />
            </g>
          )}

          {/* ===============================================================
              PHASE 4B: 2025 MOVING DAY PICKUP
             =============================================================== */}
          {isMovingDay && (
            <g>
              <MovingDay2025Backdrop />
              <AmbientWithZoom
                configKey="movingDay"
                scatterAtFrames={[MOVING_START_FRAME + 12]}
              />

              {/* Arun silently frozen inside old house doorway holding oil can */}
              <Arun
                x={365}
                y={695}
                ageVariant="2026"
                outfit="panjabi"
                facing="right"
                pose="threeQuarter"
                lookX={2}
                mouthOpen={arunMouth}
                gesture="holdOilCan"
                expression="sad"
                tears={localSec >= SEG52_START}
                headTilt={10}
                bodyLean={4}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.25}
              />

              {/* Rusty Phoenix bicycle parked beside Mita */}
              <PhoenixBicycle
                x={585}
                y={695}
                scale={0.88}
                facing="right"
                condition="rusty"
                showChildCrossbarSeat={true}
              />

              {/* Elder Mita (2026) with shawl pleading to keep the cycle */}
              <Mita
                x={725}
                y={695}
                ageVariant="2026"
                showShawl={true}
                facing="right"
                pose="threeQuarter"
                lookX={2}
                mouthOpen={mitaMouth}
                gesture={mitaMovingGesture}
                expression={mitaMovingExpr}
                tears={localSec >= SEG50_START}
                headTilt={localSec >= SEG50_START ? 7 : 3}
                bodyLean={localSec < SEG48_START ? 6 : 3}
              />

              {/* Oyon (40yo) dismissive on phone & waving off Darowan */}
              <Oyon
                x={945}
                y={695}
                ageVariant="40"
                outfit="corporateSuit"
                facing={oyonMovingFacing}
                pose="threeQuarter"
                lookX={2}
                mouthOpen={oyonMouth}
                gesture={oyonMovingGesture}
                expression={oyonMovingExpr}
                headTilt={localSec >= SEG48_START + 5.2 && localSec < SEG49_START ? -5 : 2}
                bodyLean={localSec >= SEG51_START ? 6 : 2}
              />

              {/* Darowan hesitating beside the moving truck */}
              <Darowan
                x={1145}
                y={695}
                facing="left"
                pose="threeQuarter"
                lookX={2}
                mouthOpen={darowanMouth}
                gesture={darowanGesture}
                expression="sad"
                headTilt={7}
                bodyLean={5}
              />
            </g>
          )}

          {/* ===============================================================
              PHASE 4C-i: BASHUNDHARA TRUNK ROOM DISCOVERY (S135-S137)
             =============================================================== */}
          {isTrunkDiscovery && (
            <g>
              <BashundharaFlatBackdrop room="trunkRoom" trunkOpen={true} />
              <AmbientWithZoom
                configKey="bashundharaFlat"
                scatterAtFrames={[CHEST_LATCH_FRAME]}
              />

              {/* Red cloth bundle peeking out of the open steel trunk rim */}
              <RedClothBundleProp
                x={965}
                y={608 - (1 - trunkSpringPop) * 8}
                scale={0.95}
              />
              {localSec < SEG53_START + 7.8 && (
                <Diary2008Prop x={985} y={596} scale={0.42} open={false} />
              )}

              {/* Oyon (40yo) kneeling clearly beside trunk discovering bell & diary */}
              <Oyon
                x={795}
                y={695}
                ageVariant="40"
                outfit="rolledShirt"
                facing="right"
                pose="kneel"
                lookX={2}
                mouthOpen={oyonMouth}
                gesture={
                  localSec >= SEG53_START + 7.8 ? "holdDiary" : "holdBell"
                }
                expression={
                  localSec >= SEG53_START + 7.8 ? "shocked" : "sad"
                }
                tears={localSec >= SEG53_START + 8.2}
                headTilt={8}
                bodyLean={4}
                squashX={diaryShockSquash.scaleX}
                squashY={diaryShockSquash.scaleY}
                followThroughLag={discoverFollow}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.28}
              />
            </g>
          )}

          {/* ===============================================================
              PHASE 4C-ii: 2008 DIARY MACRO CLOSE-UP INSERT (S138-S141)
             =============================================================== */}
          {isDiaryInsert && (
            <g>
              {/* Softly lit wooden trunk-side table surface */}
              <rect x={-180} y={-120} width={2280} height={1320} fill="#1e293b" />
              <rect
                x={120}
                y={120}
                width={1680}
                height={700}
                rx={24}
                fill="#334155"
                stroke={OUTLINE}
                strokeWidth={4}
              />
              <circle cx={960} cy={435} r={420} fill="#fef3c7" opacity={0.12} />

              {/* Red cloth wrap & rusty bicycle bell beside the open diary */}
              <RedClothBundleProp x={1355} y={445} scale={1.55} />
              <BrassBicycleBell
                x={1355}
                y={408}
                scale={1.45}
                condition="rusty"
              />

              {/* Open 2008 Diary displaying "১২ মে, ২০০৮" + expanding tear stain */}
              <Diary2008Prop
                x={890}
                y={445}
                scale={3.1}
                open={true}
                tearDropFrame={DIARY_TEAR_FRAME}
              />

              {/* Animated falling teardrop descending onto diary page */}
              {tearInFlight && (
                <g transform={`translate(1051, ${tearY})`}>
                  <path
                    d="M 0 -14 C 8 0, 10 12, 0 18 C -10 12, -8 0, 0 -14 Z"
                    fill="#7dd3fc"
                    stroke="#0284c7"
                    strokeWidth={2.2}
                  />
                  <circle cx={-3} cy={5} r={2.4} fill="#ffffff" />
                </g>
              )}
            </g>
          )}

          {/* ===============================================================
              PHASE 4C-iii: MITA CONSOLING WEEPING OYON (S142-S147)
             =============================================================== */}
          {isTrunkConsole && (
            <g>
              <BashundharaFlatBackdrop room="trunkRoom" trunkOpen={true} />
              <AmbientWithZoom
                configKey="bashundharaFlat"
                scatterAtFrames={[]}
              />

              {/* Cloth-wrapped rusty bell resting visibly on open trunk rim */}
              <RedClothBundleProp x={965} y={608} scale={0.95} />
              <BrassBicycleBell
                x={965}
                y={588}
                scale={0.55}
                condition="rusty"
              />

              {/* Elder Mita (2026) at x=675 (~120px from Oyon at x=795) consoling him */}
              <Mita
                x={mitaConsoleEnterX}
                y={695}
                ageVariant="2026"
                showShawl={true}
                facing="right"
                pose={mitaConsoleWalking ? "sideWalk" : "threeQuarter"}
                walkPhase={mitaConsoleWalking ? localSec * 6.5 : 0}
                lookX={2}
                mouthOpen={mitaMouth}
                gesture={mitaConsoleGesture}
                expression="sad"
                tears={true}
                headTilt={7}
                bodyLean={mitaConsoleWalking ? 5 : 10}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.28}
              />

              {/* Weeping Oyon (40yo) kneeling beside trunk */}
              <Oyon
                x={795}
                y={695}
                ageVariant="40"
                outfit="rolledShirt"
                facing="right"
                pose="kneel"
                lookX={2}
                mouthOpen={oyonMouth}
                gesture={oyonConsoleGesture}
                expression="crying"
                tears={true}
                tremble={true}
                headTilt={13}
                bodyLean={8}
                followThroughLag={oyonTrunkFollow}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.28}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Era & mood atmospheric overlays */}
      {isMontage && (
        <>
          {/* Warm nostalgia fading into cool urban concrete across 2005->2020 */}
          <AbsoluteFill
            style={{
              backgroundColor: "#b45309",
              opacity: interpolate(timeProgress, [0, 0.7], [0.14, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              pointerEvents: "none",
            }}
          />
          <DustMotes count={18} color="#fde68a" />
          <CinematicVignette strength={0.34} />
        </>
      )}

      {isMovingDay && (
        <>
          <CinematicVignette strength={0.28} />
        </>
      )}

      {(isTrunkDiscovery || isDiaryInsert || isTrunkConsole) && (
        <>
          <DustMotes count={14} color={isDiaryInsert ? "#fef3c7" : "#bae6fd"} />
          <CinematicVignette strength={isDiaryInsert ? 0.56 : 0.44} />
        </>
      )}

      {/* Subtle speed lines & flash on diary realization */}
      {isTrunkDiscovery && (
        <>
          <SpeedLines
            startFrame={DIARY_DISCOVER_FRAME}
            durationFrames={4}
            direction="radial"
            color="#fef08a"
            opacity={0.4}
          />
          <ImpactFlash
            startFrame={DIARY_DISCOVER_FRAME}
            durationFrames={5}
            color="#fef3c7"
            peakOpacity={0.32}
          />
        </>
      )}

      {/* Clean non-ghosting dip curtain at Moving Day -> Bashundhara Trunk cut */}
      {(() => {
        const cutAlpha = interpolate(
          frame,
          [TRUNK_START_FRAME - 6, TRUNK_START_FRAME, TRUNK_START_FRAME + 6],
          [0, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        return cutAlpha > 0.01 ? (
          <AbsoluteFill
            style={{
              backgroundColor: "#020617",
              opacity: cutAlpha,
              pointerEvents: "none",
              zIndex: 45,
            }}
          />
        ) : null;
      })()}

      <DipToBlack totalFrames={totalFrames} fadeInFrames={8} fadeOutFrames={10} />
    </AbsoluteFill>
  );
};
