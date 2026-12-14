import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import { DipToBlack } from "../../../components/SceneTransition";
import {
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  KitchenAndLivingBackdrop,
  PROJECT17_AMBIENT_CONFIG,
  PROJECT17_COORDINATES,
  WarmInteriorBackdrop,
  type Project17AmbientKey,
} from "../components/Backdrops";
import {
  Anirban,
  KitchenRat,
  MiniCat,
  Mita,
  Rimi,
  Thamma,
  groundYFor,
  type MiniPose,
  type MitaGesture,
  type RimiGesture,
} from "../components/Cast";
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
  Number((globalSec - SCENE_TIMES.s5Start).toFixed(3));

const s5Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Key segment timing anchors (scene-local seconds)
const SEG36_START = localSecOf(seg(36).startSec);
const SEG37_START = localSecOf(seg(37).startSec);
const SEG38_START = localSecOf(seg(38).startSec);
const SEG39_START = localSecOf(seg(39).startSec);
const SEG40_START = localSecOf(seg(40).startSec);

// Mutually exclusive sub-beat anchors
const PLACE_ON_MAT_SEC = 4.6;
const BOWL_SET_SEC = SEG37_START + 4.0;
const BEAT_THAMMA_START = localSecOf(SHOT_TIMES.S130.startSec); // seg 41: Thamma paan box
const MONTAGE_PAPER_START = localSecOf(SHOT_TIMES.S133.startSec); // seg 42A: Rimi paper ball play
const MONTAGE_THAMMA_START = localSecOf(SHOT_TIMES.S135.startSec); // seg 42B: Thamma + sleeping Mini
const MONTAGE_RAT_START = localSecOf(SHOT_TIMES.S136.startSec); // seg 43: Mita kitchen rat chase!
const MONTAGE_REWARD_START = localSecOf(SHOT_TIMES.S138.startSec); // seg 43B: Mita rewards Mini with fish bowl

const SCENE5_SHOTS: CameraShot[] = [
  // Seg 35 (S111..S113): Warm hurricane-lantern interior; Mita brings Mini home to Rimi
  s5Shot("S111", {
    fromZoom: 1.04,
    toZoom: 1.15,
    focusX: 880,
    focusY: 505,
    easing: "smooth",
  }),
  s5Shot("S112", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 775,
    focusY: 545,
    easing: "smooth",
  }),
  s5Shot("S113", {
    fromZoom: 1.54,
    toZoom: 1.66,
    focusX: 785,
    focusY: 605,
    easing: "smooth",
  }),

  // Seg 36 (S114..S116): Rimi kneels beside Mini drying her gently with gamcha
  s5Shot("S114", {
    fromZoom: 1.62,
    toZoom: 1.76,
    focusX: 825,
    focusY: 600,
    screenTargetX: 1120,
    easing: "smooth",
  }),
  s5Shot("S115", {
    fromZoom: 1.78,
    toZoom: 1.92,
    focusX: 785,
    focusY: 625,
    screenTargetX: 860,
    easing: "smooth",
  }),
  s5Shot("S116", {
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 815,
    focusY: 585,
    easing: "smooth",
  }),

  // Seg 37 (S117..S119): Mita brings warm clay milk bowl; Mini laps happily
  s5Shot("S117", {
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 1020,
    focusY: 510,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s5Shot("S118", {
    fromZoom: 1.72,
    toZoom: 1.88,
    focusX: 895,
    focusY: 635,
    easing: "smooth",
  }),
  s5Shot("S119", {
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 860,
    focusY: 545,
    easing: "smooth",
  }),

  // Seg 38 (S120..S122): Rimi joyfully names her "Mini"
  s5Shot("S120", {
    fromZoom: 1.66,
    toZoom: 1.82,
    focusX: 660,
    focusY: 525,
    screenTargetX: 680,
    easing: "snap",
  }),
  s5Shot("S121", {
    fromZoom: 1.82,
    toZoom: 1.96,
    focusX: 850,
    focusY: 645,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s5Shot("S122", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 780,
    focusY: 535,
    easing: "smooth",
  }),

  // Seg 39 (S123..S126): Anirban makes playful newspaper treaty with Mini from chair
  s5Shot("S123", {
    fromZoom: 1.64,
    toZoom: 1.78,
    focusX: 1270,
    focusY: 505,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s5Shot("S124", {
    fromZoom: 1.45,
    toZoom: 1.56,
    focusX: 1180,
    focusY: 555,
    easing: "smooth",
  }),
  s5Shot("S125", {
    fromZoom: 1.72,
    toZoom: 1.86,
    focusX: 1280,
    focusY: 495,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s5Shot("S126", {
    fromZoom: 1.5,
    toZoom: 1.62,
    focusX: 1210,
    focusY: 545,
    easing: "smooth",
  }),

  // Seg 40 (S127..S129): Mini touches/licks Anirban's reaching hand & purrs
  s5Shot("S127", {
    fromZoom: 1.68,
    toZoom: 1.84,
    focusX: 1215,
    focusY: 585,
    easing: "smooth",
  }),
  s5Shot("S128", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: 1175,
    focusY: 635,
    screenTargetX: 880,
    easing: "smooth",
  }),
  s5Shot("S129", {
    fromZoom: 1.44,
    toZoom: 1.55,
    focusX: 980,
    focusY: 525,
    easing: "smooth",
  }),

  // Seg 41 (S130..S132): Thamma smiling with brass paan box as Mini curls beside her
  s5Shot("S130", {
    fromZoom: 1.64,
    toZoom: 1.78,
    focusX: 1265,
    focusY: 515,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s5Shot("S131", {
    fromZoom: 1.78,
    toZoom: 1.9,
    focusX: 1165,
    focusY: 645,
    screenTargetX: 940,
    easing: "smooth",
  }),
  s5Shot("S132", {
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 1120,
    focusY: 535,
    easing: "smooth",
  }),

  // Seg 42 (S133..S135): 6-month montage — Rimi paper ball play + quick cut of Thamma & sleeping Mini
  s5Shot("S133", {
    fromZoom: 1.38,
    toZoom: 1.52,
    focusX: 820,
    focusY: 565,
    easing: "linear",
  }),
  s5Shot("S134", {
    fromZoom: 1.58,
    toZoom: 1.74,
    focusX: 860,
    focusY: 615,
    easing: "snap",
  }),
  s5Shot("S135", {
    fromZoom: 1.54,
    toZoom: 1.68,
    focusX: 1220,
    focusY: 560,
    easing: "smooth",
  }),

  // Seg 43 (S136..S139): Night kitchen rat chase & Mita rewarding Mini with fried fish bowl!
  s5Shot("S136", {
    fromZoom: 1.18,
    toZoom: 1.32,
    focusX: 960,
    focusY: 560,
    easing: "snap",
    fromRollDeg: -1.8,
    toRollDeg: 0,
    handheldIntensity: 0.45,
  }),
  s5Shot("S137", {
    fromZoom: 1.44,
    toZoom: 1.62,
    focusX: 1320,
    focusY: 605,
    easing: "linear",
    handheldIntensity: 0.52,
  }),
  s5Shot("S138", {
    fromZoom: 1.52,
    toZoom: 1.66,
    focusX: 980,
    focusY: 520,
    screenTargetX: 1160,
    easing: "smooth",
  }),
  s5Shot("S139", {
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 890,
    focusY: 585,
    screenTargetX: 920,
    easing: "smooth",
  }),
];

const AmbientWithZoom: React.FC<{ configKey: Project17AmbientKey }> = ({
  configKey,
}) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT17_AMBIENT_CONFIG[configKey]}
      cameraZoom={zoom}
      fps={FPS}
    />
  );
};

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;
  const totalFrames = SCENE_FRAMES.s5End - SCENE_FRAMES.s5Start;

  const rimiMouth = getCharacterMouth("rimi", globalSec);
  const mitaMouth = getCharacterMouth("mita", globalSec);
  const anirbanMouth = getCharacterMouth("anirban", globalSec);
  const thammaMouth = getCharacterMouth("thamma", globalSec);

  // Mutually exclusive sub-beats across Scene 5
  const isNamingBeat = localSec < BEAT_THAMMA_START;
  const isThammaBeat =
    localSec >= BEAT_THAMMA_START && localSec < MONTAGE_PAPER_START;
  const isMontagePaper =
    localSec >= MONTAGE_PAPER_START && localSec < MONTAGE_THAMMA_START;
  const isMontageThamma =
    localSec >= MONTAGE_THAMMA_START && localSec < MONTAGE_RAT_START;
  const isMontageRat = localSec >= MONTAGE_RAT_START;

  // =========================================================================
  // BEAT A: NAMING & FAMILY LOVE (segs 35..40)
  // =========================================================================
  const miniOnMat = localSec >= PLACE_ON_MAT_SEC;
  const isDrying = localSec >= SEG36_START && localSec < SEG37_START;
  const showMilkBowl = localSec >= BOWL_SET_SEC;
  const milkLevel = interpolate(
    localSec,
    [BOWL_SET_SEC, SEG38_START],
    [0.9, 0.42],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Rimi position & gesture (110px contact distance from Mini at x=760 during drying)
  const rimiAX =
    localSec < SEG37_START
      ? 870
      : interpolate(localSec, [SEG37_START, SEG37_START + 1.5], [870, 645], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const rimiAFacing: "left" | "right" = localSec < SEG37_START ? "left" : "right";
  const rimiAPose: "kneel" | "threeQuarter" =
    localSec >= SEG36_START - 0.5 && localSec < SEG37_START + 3.2
      ? "kneel"
      : "threeQuarter";
  const rimiAGesture: RimiGesture = isDrying
    ? "comfortReach"
    : localSec < SEG36_START
      ? "clap"
      : localSec >= SEG38_START && localSec < SEG39_START
        ? "clap"
        : localSec >= SEG39_START
          ? "wave"
          : "clap";
  const wipeOsc = isDrying ? Math.sin(frame * 0.28) * 3.5 : 0;

  // Mita position & gesture
  const mitaAX =
    localSec < SEG37_START
      ? 610
      : localSec < SEG39_START
        ? interpolate(localSec, [SEG37_START, SEG37_START + 1.8], [610, 1045], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : interpolate(localSec, [SEG39_START, SEG39_START + 1.5], [1045, 535], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
  const mitaAFacing: "left" | "right" =
    localSec >= SEG37_START + 1.0 && localSec < SEG39_START ? "left" : "right";
  const mitaCradlingA = !miniOnMat;
  const mitaHoldingBowlA = localSec >= SEG37_START && !showMilkBowl;
  const mitaAGesture: MitaGesture = mitaCradlingA
    ? "idle"
    : mitaHoldingBowlA
      ? "comfortReach"
      : "comfortReach";

  // MiniCat movement in Beat A: mat (760) -> milk bowl (862) -> Anirban's feet (1165, 125px contact!)
  let miniAX: number = PROJECT17_COORDINATES.interiorKanthaCenterX;
  let miniAFacing: "left" | "right" = "right";
  let miniAPose: MiniPose = "sitting";
  let miniAWalk = 0;

  if (localSec < BOWL_SET_SEC) {
    miniAX = PROJECT17_COORDINATES.interiorKanthaCenterX;
    miniAFacing = "right";
    miniAPose = "sitting";
  } else if (localSec < SEG38_START) {
    miniAX = interpolate(
      localSec,
      [BOWL_SET_SEC, BOWL_SET_SEC + 1.4],
      [760, 862],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    miniAFacing = "right";
    miniAPose = miniAX < 860 ? "walking" : "eatingMilk";
    miniAWalk = miniAX < 860 ? localSec * 7 : 0;
  } else if (localSec < SEG39_START) {
    miniAX = 855;
    miniAFacing = "left";
    miniAPose = "sitting";
  } else {
    miniAX = interpolate(
      localSec,
      [SEG39_START + 0.5, SEG39_START + 3.2],
      [855, 1165],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    miniAFacing = "right";
    miniAPose =
      miniAX < 1162
        ? "walking"
        : localSec >= SEG40_START
          ? "rubbingLeg"
          : "sitting";
    miniAWalk = miniAX < 1162 ? localSec * 8.5 : 0;
  }

  const miniHappyPop = computeSquashStretch(
    frame,
    Math.round(SEG38_START * FPS),
    FPS,
    0.1
  );
  const anirbanReachFollow = computeFollowThrough(
    frame,
    Math.round(SEG40_START * FPS),
    FPS,
    { amplitude: 7 }
  );

  // =========================================================================
  // MONTAGE 42A: PAPER BALL PLAY WITH RIMI
  // =========================================================================
  const mPaperRel = localSec - MONTAGE_PAPER_START;
  const ballCycle = (mPaperRel * 0.55) % 1;
  const ballPingPong =
    ballCycle < 0.5 ? ballCycle * 2 : (1 - ballCycle) * 2;
  const paperBallPos = computeArcPosition(
    ballPingPong,
    { x: 750, y: 686 },
    { x: 965, y: 686 },
    68
  );
  const miniPlayX = interpolate(ballPingPong, [0, 1], [860, 995]);
  const miniPlayPouncing = ballPingPong > 0.35 && ballPingPong < 0.72;

  // =========================================================================
  // MONTAGE 43: MITA KITCHEN RAT CHASE & REWARD BOWL (S136..S139)
  // =========================================================================
  const mRatRel = Math.max(0, localSec - MONTAGE_RAT_START);
  const isRatChasePhase = localSec < MONTAGE_REWARD_START;
  const ratChaseDuration = MONTAGE_REWARD_START - MONTAGE_RAT_START;

  const ratX = interpolate(
    mRatRel,
    [0, ratChaseDuration],
    [820, 1980],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const miniChaseX = interpolate(
    mRatRel,
    [0.1, ratChaseDuration],
    [540, 1820],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const miniChaseLeaping = mRatRel > ratChaseDuration * 0.48;
  const miniChaseArcY = miniChaseLeaping
    ? 695 - Math.sin(Math.min(1, (mRatRel - ratChaseDuration * 0.48) * 1.8) * Math.PI) * 90
    : 695;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE5_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* =============================================================== */}
          {/* BEAT A: NAMING & WARM FAMILY WELCOME (segs 35..40)              */}
          {/* =============================================================== */}
          {isNamingBeat && (
            <g>
              <WarmInteriorBackdrop
                showKanthaMat
                showMilkBowl={showMilkBowl}
                milkLevel={milkLevel}
              />
              <AmbientWithZoom configKey="warmInterior" />

              {/* Anirban seated on wooden chair on right */}
              {localSec >= SEG38_START + 5.5 && (
                <Anirban
                  x={PROJECT17_COORDINATES.interiorChairX}
                  y={groundYFor("anirban", PROJECT17_COORDINATES.groundY)}
                  facing="left"
                  pose="seated"
                  seatHeight={96}
                  outfit="homePanjabi"
                  holdingNewspaper={localSec >= SEG39_START && localSec < SEG40_START}
                  expression="happyInnocent"
                  gesture={localSec >= SEG40_START ? "comfortReach" : "idle"}
                  mouthOpen={anirbanMouth}
                  bodyLean={localSec >= SEG40_START ? 7 : 2}
                  headTilt={localSec >= SEG40_START ? 5 : 2}
                  lookX={-2}
                  followThroughLag={anirbanReachFollow}
                />
              )}

              <Mita
                x={mitaAX}
                y={groundYFor("mita", PROJECT17_COORDINATES.groundY)}
                facing={mitaAFacing}
                pose="threeQuarter"
                walkPhase={
                  (localSec >= SEG37_START && localSec < SEG37_START + 1.8) ||
                  (localSec >= SEG39_START && localSec < SEG39_START + 1.5)
                    ? localSec * 8
                    : 0
                }
                outfit="homeTeal"
                cradleMiniPallu={mitaCradlingA}
                holdingMilkBowl={mitaHoldingBowlA}
                expression="tenderProud"
                gesture={mitaAGesture}
                mouthOpen={mitaMouth}
                headTilt={3}
                lookX={mitaAFacing === "left" ? -2 : 2}
              />

              <Rimi
                x={rimiAX}
                y={groundYFor("rimi", PROJECT17_COORDINATES.groundY)}
                facing={rimiAFacing}
                pose={rimiAPose}
                outfit="home"
                holdingGamcha={isDrying}
                expression="happyInnocent"
                gesture={rimiAGesture}
                mouthOpen={rimiMouth}
                headTilt={wipeOsc + (localSec >= SEG38_START ? -4 : 3)}
                bodyLean={wipeOsc * 0.7}
                lookX={rimiAFacing === "left" ? -2 : 2}
              />

              {miniOnMat && (
                <MiniCat
                  x={miniAX}
                  y={PROJECT17_COORDINATES.groundY}
                  facing={miniAFacing}
                  stage="youngCat"
                  pose={miniAPose}
                  walkPhase={miniAWalk}
                  wetMuddy={localSec < SEG36_START + 5.2}
                  tailAngle={localSec >= SEG38_START ? 32 : 12}
                  squashX={miniHappyPop.scaleX}
                  squashY={miniHappyPop.scaleY}
                />
              )}
            </g>
          )}

          {/* =============================================================== */}
          {/* BEAT B: THAMMA'S BLESSING & PAAN BOX (seg 41)                   */}
          {/* =============================================================== */}
          {isThammaBeat && (
            <g>
              <WarmInteriorBackdrop
                showKanthaMat
                showMilkBowl
                milkLevel={0.42}
              />
              <AmbientWithZoom configKey="warmInterior" />

              <Mita
                x={545}
                y={groundYFor("mita", PROJECT17_COORDINATES.groundY)}
                facing="right"
                pose="threeQuarter"
                outfit="homeTeal"
                expression="happyInnocent"
                gesture="comfortReach"
                bodyLean={3}
                headTilt={4}
                lookX={2}
              />
              <Rimi
                x={725}
                y={groundYFor("rimi", PROJECT17_COORDINATES.groundY)}
                facing="right"
                pose="kneel"
                outfit="home"
                expression="proudSmile"
                gesture="clap"
                headTilt={-6}
                bodyLean={4}
                lookX={2}
              />
              <Anirban
                x={950}
                y={groundYFor("anirban", PROJECT17_COORDINATES.groundY)}
                facing="right"
                pose="threeQuarter"
                outfit="homePanjabi"
                holdingNewspaper={true}
                expression="happyInnocent"
                gesture="idle"
                bodyLean={2}
                headTilt={3}
                lookX={2}
              />
              <Thamma
                x={PROJECT17_COORDINATES.interiorChairX}
                y={groundYFor("thamma", PROJECT17_COORDINATES.groundY)}
                facing="left"
                pose="seated"
                seatHeight={96}
                holdingPaanBox={true}
                chewingPaan={true}
                expression="affectionate"
                gesture="comfortReach"
                mouthOpen={thammaMouth}
                headTilt={4}
                lookX={-2}
              />
              <MiniCat
                x={1155}
                y={PROJECT17_COORDINATES.groundY}
                facing="left"
                stage="youngCat"
                pose="royalSitting"
                tailAngle={24}
              />
            </g>
          )}

          {/* =============================================================== */}
          {/* MONTAGE 42A: PAPER BALL PLAY WITH RIMI (S133..S134)             */}
          {/* =============================================================== */}
          {isMontagePaper && (
            <g>
              <WarmInteriorBackdrop showKanthaMat showMilkBowl={false} />
              <AmbientWithZoom configKey="warmInterior" />

              <Rimi
                x={675}
                y={groundYFor("rimi", PROJECT17_COORDINATES.groundY)}
                facing="right"
                pose="threeQuarter"
                outfit="home"
                expression="happyInnocent"
                gesture={ballPingPong < 0.3 ? "wave" : "clap"}
                bodyLean={4}
                lookX={2}
              />

              {/* Bouncing crumpled paper ball */}
              <g
                transform={`translate(${paperBallPos.x}, ${paperBallPos.y}) rotate(${mPaperRel * 260})`}
              >
                <polygon
                  points="-13,-4 -6,-14 8,-12 14,2 4,13 -10,10"
                  fill="#f8fafc"
                  stroke={OUTLINE}
                  strokeWidth={2.8}
                />
                <path
                  d="M -6 -6 L 5 4 M -4 6 L 7 -3"
                  stroke="#64748b"
                  strokeWidth={1.8}
                />
              </g>

              <MiniCat
                x={miniPlayX}
                y={PROJECT17_COORDINATES.groundY}
                facing="left"
                stage="youngCat"
                pose={miniPlayPouncing ? "midAirLeap" : "walking"}
                walkPhase={mPaperRel * 12}
                tailAngle={38}
              />
            </g>
          )}

          {/* =============================================================== */}
          {/* MONTAGE 42B: CURLED BESIDE SEATED THAMMA (S135)                 */}
          {/* =============================================================== */}
          {isMontageThamma && (
            <g>
              <WarmInteriorBackdrop showKanthaMat showMilkBowl={false} />
              <AmbientWithZoom configKey="warmInterior" />

              <Thamma
                x={PROJECT17_COORDINATES.interiorChairX}
                y={groundYFor("thamma", PROJECT17_COORDINATES.groundY)}
                facing="left"
                pose="seated"
                seatHeight={96}
                holdingPaanBox={true}
                chewingPaan={true}
                expression="affectionate"
                gesture="comfortReach"
                headTilt={4}
                lookX={-2}
              />
              <MiniCat
                x={1155}
                y={PROJECT17_COORDINATES.groundY}
                facing="left"
                stage="youngCat"
                pose="sleeping"
              />
            </g>
          )}

          {/* =============================================================== */}
          {/* MONTAGE 43: MITA KITCHEN RAT CHASE & REWARD BOWL (S136..S139)   */}
          {/* =============================================================== */}
          {isMontageRat && (
            <g>
              <KitchenAndLivingBackdrop
                mode="clayKitchen"
                lidKnockedOff={isRatChasePhase && mRatRel >= 0.35}
                fishCount={isRatChasePhase ? 4 : 2}
              />
              {/* Cozy night tint over clay kitchen */}
              <rect
                x={-460}
                y={-260}
                width={2840}
                height={1580}
                fill="#0f172a"
                opacity={0.34}
              />
              <AmbientWithZoom configKey="clayKitchen" />

              {isRatChasePhase ? (
                /* S136..S137: KitchenRat scurrying frantically chased by fierce/leaping MiniCat */
                <g>
                  <Mita
                    x={435}
                    y={groundYFor("mita", PROJECT17_COORDINATES.groundY)}
                    facing="right"
                    pose="threeQuarter"
                    outfit="homeTeal"
                    expression="shocked"
                    gesture="armsOutPanic"
                    mouthOpen={mitaMouth}
                    lookX={2}
                  />
                  <MiniCat
                    x={miniChaseX}
                    y={miniChaseArcY}
                    facing="right"
                    stage="youngCat"
                    pose={miniChaseLeaping ? "midAirLeap" : "walking"}
                    walkPhase={mRatRel * 18}
                    tailAngle={44}
                  />
                  <KitchenRat
                    x={ratX}
                    y={PROJECT17_COORDINATES.groundY}
                    facing="right"
                    walkPhase={mRatRel * 24}
                    panicked={true}
                  />
                </g>
              ) : (
                /* S138..S139: Joyful Mita rewarding happy MiniCat with separate fried fish bowl */
                <g>
                  {/* Separate clay/steel reward bowl with fresh fried fish on floor */}
                  <g transform="translate(875, 695)">
                    <ellipse cx={0} cy={4} rx={46} ry={9} fill="#0f172a" opacity={0.28} />
                    <path
                      d="M -42 -16 Q 0 16 42 -16 Z"
                      fill="#b45309"
                      stroke={OUTLINE}
                      strokeWidth={3.2}
                    />
                    <ellipse
                      cx={0}
                      cy={-16}
                      rx={42}
                      ry={10}
                      fill="#e2e8f0"
                      stroke={OUTLINE}
                      strokeWidth={2.6}
                    />
                    <ellipse
                      cx={-12}
                      cy={-18}
                      rx={14}
                      ry={7}
                      fill="#d97706"
                      stroke={OUTLINE}
                      strokeWidth={2}
                    />
                    <ellipse
                      cx={12}
                      cy={-16}
                      rx={14}
                      ry={7}
                      fill="#d97706"
                      stroke={OUTLINE}
                      strokeWidth={2}
                    />
                  </g>

                  <MiniCat
                    x={805}
                    y={PROJECT17_COORDINATES.groundY}
                    facing="right"
                    stage="youngCat"
                    pose="eatingMilk"
                    tailAngle={34}
                  />

                  <Mita
                    x={1045}
                    y={groundYFor("mita", PROJECT17_COORDINATES.groundY)}
                    facing="left"
                    pose="threeQuarter"
                    outfit="homeTeal"
                    holdingMilkBowl={true}
                    expression="tenderProud"
                    mouthOpen={mitaMouth}
                    headTilt={4}
                    bodyLean={4}
                    lookX={-2}
                  />
                </g>
              )}
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Warm hurricane-lantern / stove glow & dust motes */}
      <FirelightPulse intensity={isMontageRat ? 0.18 : 0.14} />
      <DustMotes count={22} color="#fef3c7" />
      <CinematicVignette strength={isMontageRat ? 0.38 : 0.34} />
      <DipToBlack totalFrames={totalFrames} fadeOutFrames={10} />
    </AbsoluteFill>
  );
};
