import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
} from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  interpolatePoses,
} from "../../../lib/cartoonMotion";
import {
  ChutuCharacter,
  MotiCharacter,
  groundYFor,
} from "../components/Cast";
import {
  PROJECT7_COORDINATES,
  PotterCourtyardBackdrop,
  SCENE_AMBIENT_MAP,
} from "../components/Backdrops";
import {
  BambooMacha,
  PottersWheelWithVase,
  ShantiKolosh,
  StrawBundleAndKiln,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s1Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const GROUND_Y = PROJECT7_COORDINATES.groundY;
const WHEEL_POS = PROJECT7_COORDINATES.wheelPos;
const MACHA_POS = PROJECT7_COORDINATES.machaPos;
const KILN_POS = PROJECT7_COORDINATES.kilnPos;
const FONT_STACK = '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

function computeActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / duration));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

const OpeningTitleBanner: React.FC<{ localSec: number }> = ({ localSec }) => {
  const frame = useCurrentFrame();
  if (localSec >= 3.0) return null;

  const pop = spring({
    frame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(localSec, [2.25, 2.95], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(pop, [0, 1], [0.8, 1]);

  return (
    <div
      style={{
        position: "absolute",
        top: 48,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          padding: "14px 48px 12px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.88)",
          border: "3.5px solid #fbbf24",
          boxShadow: "0 16px 36px rgba(2, 6, 23, 0.55)",
          textAlign: "center",
          transform: `scale(${scale})`,
          opacity: Math.min(1, pop) * fadeOut,
        }}
      >
        <div
          style={{
            color: "#fef08a",
            fontSize: 44,
            fontWeight: 700,
            fontFamily: FONT_STACK,
            letterSpacing: "0.02em",
            lineHeight: 1.15,
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            color: "#fde68a",
            fontSize: 18,
            fontWeight: 600,
            fontFamily: FONT_STACK,
            letterSpacing: "0.08em",
            opacity: 0.9,
          }}
        >
          {STORY_SUBTITLE}
        </div>
      </div>
    </div>
  );
};

const CarriedStrawBundle: React.FC<{ x: number; y: number; rot?: number }> = ({
  x,
  y,
  rot = -5,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot})`}>
    <path
      d="M -28 8 C -26 -14, -8 -22, 2 -20 C 14 -22, 28 -12, 28 8 Z"
      fill="#eab308"
      stroke="#0f172a"
      strokeWidth={3.4}
      strokeLinejoin="round"
    />
    {[-14, -4, 6, 16].map((sx) => (
      <line
        key={sx}
        x1={sx}
        y1={6}
        x2={sx * 0.65}
        y2={-16}
        stroke="#a16207"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    ))}
    <line x1={-22} y1={0} x2={22} y2={0} stroke="#78350f" strokeWidth={3} />
  </g>
);

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const motiMouth = getCharacterMouth("moti", globalSec);
  const chutuMouth = getCharacterMouth("chutu", globalSec);

  const motiGroundY = groundYFor("moti", GROUND_Y);
  const chutuGroundY = groundYFor("chutu", GROUND_Y);

  const shots: CameraShot[] = [
    // S01: Wide dawn establishing + title banner
    {
      startSec: toLocalSec(SHOT_TIMES.S01.startSec),
      endSec: toLocalSec(SHOT_TIMES.S01.endSec),
      fromZoom: 1.02,
      toZoom: 1.12,
      focusX: 920,
      focusY: 485,
    },
    // S02: Medium on Moti shaping wet flower vase on wheel
    {
      startSec: toLocalSec(SHOT_TIMES.S02.startSec),
      endSec: toLocalSec(SHOT_TIMES.S02.endSec),
      fromZoom: 1.44,
      toZoom: 1.56,
      focusX: 445,
      focusY: 530,
    },
    // S03: Medium on Chutu stacking straw at kiln
    {
      startSec: toLocalSec(SHOT_TIMES.S03.startSec),
      endSec: toLocalSec(SHOT_TIMES.S03.endSec),
      fromZoom: 1.42,
      toZoom: 1.52,
      focusX: 1265,
      focusY: 525,
    },
    // S04: Moti close-up ("এই মাটিরে জান দিয়া সোহাগ করলে...")
    {
      startSec: toLocalSec(SHOT_TIMES.S04.startSec),
      endSec: toLocalSec(SHOT_TIMES.S04.endSec),
      fromZoom: 1.76,
      toZoom: 1.88,
      focusX: 410,
      focusY: 495,
    },
    // S05: Medium two-shot as Chutu walks over to listen
    {
      startSec: toLocalSec(SHOT_TIMES.S05.startSec),
      endSec: toLocalSec(SHOT_TIMES.S05.endSec),
      fromZoom: 1.28,
      toZoom: 1.38,
      focusX: 700,
      focusY: 500,
    },
    // S06: Chutu close-up ("হ মামাআআ—! করিম মহাজন তো কইল...")
    {
      startSec: toLocalSec(SHOT_TIMES.S06.startSec),
      endSec: toLocalSec(SHOT_TIMES.S06.endSec),
      fromZoom: 1.82,
      toZoom: 1.94,
      focusX: 980,
      focusY: 475,
    },
    // S07: Two-shot lively courtyard exchange
    {
      startSec: toLocalSec(SHOT_TIMES.S07.startSec),
      endSec: toLocalSec(SHOT_TIMES.S07.endSec),
      fromZoom: 1.36,
      toZoom: 1.44,
      focusX: 690,
      focusY: 495,
    },
    // S08: Moti glancing toward macha ("ঐ যে মাচার ওপরে...")
    {
      startSec: toLocalSec(SHOT_TIMES.S08.startSec),
      endSec: toLocalSec(SHOT_TIMES.S08.endSec),
      fromZoom: 1.62,
      toZoom: 1.72,
      focusX: 490,
      focusY: 495,
    },
    // S09: Prop insert on red salu-draped Shanti Kolosh on macha
    {
      startSec: toLocalSec(SHOT_TIMES.S09.startSec),
      endSec: toLocalSec(SHOT_TIMES.S09.endSec),
      fromZoom: 1.82,
      toZoom: 1.95,
      focusX: 755,
      focusY: 465,
    },
    // S10: Tender close-up on Moti remembering late Khala-mma
    {
      startSec: toLocalSec(SHOT_TIMES.S10.startSec),
      endSec: toLocalSec(SHOT_TIMES.S10.endSec),
      fromZoom: 1.86,
      toZoom: 1.98,
      focusX: 405,
      focusY: 492,
    },
    // S11: Chutu teary reaction close-up
    {
      startSec: toLocalSec(SHOT_TIMES.S11.startSec),
      endSec: toLocalSec(SHOT_TIMES.S11.endSec),
      fromZoom: 1.86,
      toZoom: 1.96,
      focusX: 980,
      focusY: 475,
    },
    // S12: Warm two-shot ("তোর ভাঙা চালার ঘরটা নতুন টিন দিয়া ছাইয়া দিমু রে!")
    {
      startSec: toLocalSec(SHOT_TIMES.S12.startSec),
      endSec: toLocalSec(SHOT_TIMES.S12.endSec),
      fromZoom: 1.4,
      toZoom: 1.48,
      focusX: 690,
      focusY: 495,
    },
    // S13: Tight close-up on emotional Chutu ("এর দাম কি কোনো টাকায় হয়?")
    {
      startSec: toLocalSec(SHOT_TIMES.S13.startSec),
      endSec: toLocalSec(SHOT_TIMES.S13.endSec),
      fromZoom: 1.92,
      toZoom: 2.04,
      focusX: 980,
      focusY: 470,
    },
    // S14: Moti touched reaction close-up
    {
      startSec: toLocalSec(SHOT_TIMES.S14.startSec),
      endSec: toLocalSec(SHOT_TIMES.S14.endSec),
      fromZoom: 1.8,
      toZoom: 1.9,
      focusX: 405,
      focusY: 492,
    },
    // S15: Moti stands, slings gamcha, points warning toward macha
    {
      startSec: toLocalSec(SHOT_TIMES.S15.startSec),
      endSec: toLocalSec(SHOT_TIMES.S15.endSec),
      fromZoom: 1.46,
      toZoom: 1.56,
      focusX: 590,
      focusY: 485,
    },
    // S16: Two-shot parting advice as Moti picks up bamboo stick
    {
      startSec: toLocalSec(SHOT_TIMES.S16.startSec),
      endSec: toLocalSec(SHOT_TIMES.S16.endSec),
      fromZoom: 1.38,
      toZoom: 1.3,
      focusX: 740,
      focusY: 485,
    },
    // S17: Wide shot — Moti exits right tapping stick while Chutu watches
    {
      startSec: toLocalSec(SHOT_TIMES.S17.startSec),
      endSec: toLocalSec(SHOT_TIMES.S17.endSec),
      fromZoom: 1.16,
      toZoom: 1.05,
      focusX: 1120,
      focusY: 495,
    },
  ];

  const zoom = computeActiveZoom(shots, localSec);

  // Vase shaping progress on potter's wheel (0.35 -> 1.0 across S01..S14)
  const vaseProgress = interpolate(
    globalSec,
    [SHOT_TIMES.S01.startSec, SHOT_TIMES.S14.endSec],
    [0.35, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const wheelActive = globalSec < SHOT_TIMES.S15.startSec;

  // Straw pile grows neatly as Chutu finishes stacking (0.65 -> 1.0)
  const strawAmount = interpolate(
    globalSec,
    [SHOT_TIMES.S01.startSec, SHOT_TIMES.S03.endSec],
    [0.65, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Chutu position & walking phases:
  // S01 (carrying straw 1080 -> 1210), S02-S04 (1210 stacking), S05 (walks 1210 -> 980), S06-S17 (980)
  const chutuPoseData = interpolatePoses(frame, [
    { frame: toLocalFrame(SHOT_TIMES.S01.startSec), values: { x: 1080 } },
    { frame: toLocalFrame(SHOT_TIMES.S01.endSec), values: { x: 1210 } },
    { frame: toLocalFrame(SHOT_TIMES.S04.endSec), values: { x: 1210 } },
    { frame: toLocalFrame(SHOT_TIMES.S05.endSec), values: { x: 980 } },
    { frame: toLocalFrame(SHOT_TIMES.S17.endSec), values: { x: 980 } },
  ]);

  const isChutuCarrying = globalSec < SHOT_TIMES.S01.endSec;
  const isChutuWalkingToMoti =
    globalSec >= SHOT_TIMES.S05.startSec && globalSec < SHOT_TIMES.S05.endSec - 0.35;
  const isChutuStacking =
    globalSec >= SHOT_TIMES.S01.endSec && globalSec < SHOT_TIMES.S05.startSec;

  const chutuPose =
    isChutuWalkingToMoti
      ? "sideWalk"
      : isChutuStacking
        ? "kneel"
        : "front";
  const chutuFlip = isChutuWalkingToMoti; // sideWalk faces right by default; flip left toward Moti
  const chutuWalkPhase =
    isChutuCarrying || isChutuWalkingToMoti ? frame * 0.28 : 0;

  // Moti position: seated/kneeling at x=400 (S01..S14), stands at S15 (405 -> 500), walks right S16..S17 (500 -> 1560)
  const motiPoseData = interpolatePoses(frame, [
    { frame: toLocalFrame(SHOT_TIMES.S01.startSec), values: { x: 400 } },
    { frame: toLocalFrame(SHOT_TIMES.S14.endSec), values: { x: 400 } },
    { frame: toLocalFrame(SHOT_TIMES.S15.startSec + 0.6), values: { x: 420 } },
    { frame: toLocalFrame(SHOT_TIMES.S16.startSec), values: { x: 540 } },
    { frame: toLocalFrame(SHOT_TIMES.S16.endSec), values: { x: 740 } },
    { frame: toLocalFrame(SHOT_TIMES.S17.endSec), values: { x: 1560 } },
  ]);

  const isMotiSeated = globalSec < SHOT_TIMES.S15.startSec;
  const isMotiWalking = globalSec >= SHOT_TIMES.S16.startSec + 0.5;
  const motiPose = isMotiSeated
    ? "kneel"
    : isMotiWalking
      ? "sideWalk"
      : "front";
  const motiWalkPhase = isMotiWalking ? frame * 0.28 : 0;
  const motiFollow = computeFollowThrough(
    frame,
    toLocalFrame(SHOT_TIMES.S15.startSec),
    FPS,
    { amplitude: 6 }
  );

  // Moti expression & gesture per shot (never twin acting with Chutu)
  let motiExpression: React.ComponentProps<typeof MotiCharacter>["expression"] = "gentle";
  let motiGesture: React.ComponentProps<typeof MotiCharacter>["gesture"] = "comfortReach";
  let motiBodyLean = 5;
  let motiHeadTilt = 0;
  let motiPointingRight = false;

  if (globalSec < SHOT_TIMES.S04.startSec) {
    motiExpression = "gentle";
    motiGesture = "comfortReach";
    motiBodyLean = 7;
    motiHeadTilt = 4;
  } else if (globalSec < SHOT_TIMES.S06.startSec) {
    motiExpression = "gentle";
    motiGesture = "handOnHeart";
    motiBodyLean = 4;
    motiHeadTilt = -2;
  } else if (globalSec < SHOT_TIMES.S08.startSec) {
    motiExpression = "relieved";
    motiGesture = "idle";
    motiBodyLean = 2;
    motiHeadTilt = -3;
  } else if (globalSec < SHOT_TIMES.S10.startSec) {
    motiExpression = "gentle";
    motiGesture = "comfortReach";
    motiBodyLean = 4;
    motiHeadTilt = -7;
  } else if (globalSec < SHOT_TIMES.S14.startSec) {
    motiExpression = globalSec < SHOT_TIMES.S12.startSec ? "sad" : "gentle";
    motiGesture = globalSec < SHOT_TIMES.S12.startSec ? "handOnHeart" : "comfortReach";
    motiBodyLean = 3;
    motiHeadTilt = 4;
  } else if (globalSec < SHOT_TIMES.S15.startSec) {
    motiExpression = "relieved";
    motiGesture = "handOnHeart";
    motiBodyLean = 2;
    motiHeadTilt = -4;
  } else if (globalSec < SHOT_TIMES.S16.startSec) {
    motiExpression = "neutral";
    motiGesture = "idle";
    motiPointingRight = true;
    motiBodyLean = 5;
    motiHeadTilt = -2;
  } else {
    motiExpression = "gentle";
    motiGesture = "idle";
    motiBodyLean = 4;
    motiHeadTilt = 0;
  }

  // Chutu expression & gesture per shot (180-deg eyeline: facing left lookX={-3} until Moti passes x=980 in S17)
  let chutuExpression: React.ComponentProps<typeof ChutuCharacter>["expression"] = "gentle";
  let chutuGesture: React.ComponentProps<typeof ChutuCharacter>["gesture"] = "idle";
  let chutuBodyLean = -3;
  let chutuHeadTilt = 0;
  let chutuTears = false;

  if (globalSec < SHOT_TIMES.S05.startSec) {
    chutuExpression = "neutral";
    chutuGesture = isChutuCarrying
      ? "plead"
      : isChutuStacking
        ? "comfortReach"
        : "idle";
    chutuBodyLean = isChutuCarrying ? 5 : isChutuStacking ? 6 : 0;
  } else if (globalSec < SHOT_TIMES.S06.startSec) {
    chutuExpression = "gentle";
    chutuGesture = "idle";
    chutuBodyLean = -2;
    chutuHeadTilt = -4;
  } else if (globalSec < SHOT_TIMES.S08.startSec) {
    chutuExpression = "relieved";
    chutuGesture = globalSec < SHOT_TIMES.S07.startSec ? "plead" : "reachLeft";
    chutuBodyLean = -5;
    chutuHeadTilt = -3;
  } else if (globalSec < SHOT_TIMES.S10.startSec) {
    chutuExpression = "gentle";
    chutuGesture = "handOnHeart";
    chutuBodyLean = -2;
    chutuHeadTilt = -6;
  } else if (globalSec < SHOT_TIMES.S15.startSec) {
    chutuExpression = "sad";
    chutuGesture = globalSec < SHOT_TIMES.S12.startSec ? "idle" : "plead";
    chutuBodyLean = -4;
    chutuHeadTilt = 5;
    chutuTears = globalSec >= SHOT_TIMES.S11.startSec;
  } else if (globalSec < SHOT_TIMES.S17.startSec) {
    chutuExpression = "relieved";
    chutuGesture = "handOnHeart";
    chutuBodyLean = -3;
    chutuHeadTilt = 2;
  } else {
    chutuExpression = "gentle";
    chutuGesture = "waveOff";
    chutuBodyLean = 2;
    chutuHeadTilt = -3;
  }

  const chutuLookX =
    isChutuCarrying || (globalSec >= SHOT_TIMES.S17.startSec && motiPoseData.x > 980)
      ? 3
      : -3;

  // Tender spotlight beat on S08..S15 (focusing on Shanti Kolosh in S08-S09 & emotional memory S10-S14)
  const inSpotlightBeat =
    globalSec >= SHOT_TIMES.S08.startSec && globalSec < SHOT_TIMES.S15.startSec;
  const spotX =
    globalSec < SHOT_TIMES.S10.startSec
      ? 39.3
      : globalSec < SHOT_TIMES.S11.startSec
        ? 21.5
        : globalSec < SHOT_TIMES.S12.startSec
          ? 51
          : globalSec < SHOT_TIMES.S14.startSec
            ? 45
            : 24;
  const spotY = globalSec < SHOT_TIMES.S10.startSec ? 43 : 46;
  const spotDarkness = globalSec < SHOT_TIMES.S10.startSec ? 0.56 : 0.44;

  // Sync CarriedStrawBundle to Chutu's cradled two-arm carry (`gesture="plead"`) + walkPhase bob
  const chutuBreathY = Math.sin(frame * 0.09 + 29) * 1.6;
  const chutuGestureBob = Math.sin(frame * 0.16) * 3;
  const strawCarryX = chutuPoseData.x - 1 + Math.sin(chutuWalkPhase) * 1.5;
  const strawCarryY =
    chutuGroundY + (11 + chutuBreathY + chutuGestureBob * 0.5) * 0.94;
  const strawCarryRot = -5 + Math.sin(chutuWalkPhase) * 2.5;

  const stickEquipped = globalSec >= SHOT_TIMES.S16.startSec;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <PotterCourtyardBackdrop timeOfDay="dawn" />
          <AmbientSceneLayer
            {...SCENE_AMBIENT_MAP.Scene1_CourtyardDawn}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Bamboo Macha (`মাচা`) holding Khala-mma's red salu-draped Shanti Kolosh */}
          <BambooMacha x={MACHA_POS.x} y={MACHA_POS.y}>
            <ShantiKolosh
              x={0}
              y={0}
              draped={true}
              glow={globalSec >= SHOT_TIMES.S08.startSec && globalSec < SHOT_TIMES.S15.startSec}
              showShadow={false}
            />
          </BambooMacha>

          {/* Clay Kiln (lit with embers) & Dry Straw Stack */}
          <StrawBundleAndKiln
            x={KILN_POS.x}
            y={KILN_POS.y}
            lit={true}
            charredBase={true}
            strawAmount={strawAmount}
          />

          {/* Moti seated/kneeling behind the potter's wheel in S01..S14, then standing & exiting right */}
          <MotiCharacter
            x={motiPoseData.x}
            y={motiGroundY}
            pose={motiPose}
            walkPhase={motiWalkPhase}
            gamchaMode={globalSec >= SHOT_TIMES.S15.startSec ? "shoulder" : "waist"}
            apron={true}
            claySmudges={true}
            stickInHand={stickEquipped}
            stickAngleDeg={isMotiWalking ? 14 : -24}
            pointingRight={motiPointingRight}
            gesture={motiGesture}
            expression={motiExpression}
            bodyLean={motiBodyLean}
            headTilt={motiHeadTilt}
            followThroughLag={motiFollow}
            lookX={3}
            mouthOpen={motiMouth}
          />

          {/* Potter's Wheel with wet flower vase growing from 0.35 -> 1.0 */}
          <PottersWheelWithVase
            x={WHEEL_POS.x}
            y={WHEEL_POS.y}
            spinning={wheelActive}
            potterHands={wheelActive}
            vaseProgress={vaseProgress}
          />

          {/* Chutu stacking straw at kiln -> conversing with Moti -> waving goodbye */}
          <ChutuCharacter
            x={chutuPoseData.x}
            y={chutuGroundY}
            pose={chutuPose}
            flip={chutuFlip}
            walkPhase={chutuWalkPhase}
            barefoot={true}
            rolledLungi={true}
            gesture={chutuGesture}
            expression={chutuExpression}
            tears={chutuTears}
            bodyLean={chutuBodyLean}
            headTilt={chutuHeadTilt}
            lookX={chutuLookX}
            mouthOpen={chutuMouth}
          />

          {/* Carried straw armful synced to Chutu's cradled hands & walk bob in S01 */}
          {isChutuCarrying && (
            <CarriedStrawBundle
              x={strawCarryX}
              y={strawCarryY}
              rot={strawCarryRot}
            />
          )}
        </svg>

        {inSpotlightBeat && (
          <DramaticSpotlight
            xPct={spotX}
            yPct={spotY}
            color="rgba(254, 240, 138, 0.2)"
            darkness={spotDarkness}
          />
        )}
      </CameraShotRig>

      <DustMotes count={22} color="#fef3c7" />
      <OpeningTitleBanner localSec={localSec} />
      <CinematicVignette strength={0.28} />
    </AbsoluteFill>
  );
};
