import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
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
  FlashbackTransition,
} from "../../../components/SceneTransition";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  FridayDawn2026Backdrop,
  HospitalIcuBackdrop,
  PROJECT18_AMBIENT,
  type Project18AmbientKey,
} from "../components/Backdrops";
import {
  Arun,
  Doctor,
  Mita,
  Oyon,
  type StoryExpression,
  type StoryGesture,
} from "../components/Cast";
import { PhoenixBicycle } from "../components/Props";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s6Start).toFixed(3));

const s6Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Phase & segment timing anchors in scene-local seconds
const SEG66_START = localSecOf(seg(66).startSec); // 0.75s — Doctor reassures Oyon & Mita
const SEG67_START = localSecOf(seg(67).startSec); // 15.41s — Mita thanks God in relief
const PHASE_6B_DAWN_SEC = localSecOf(SHOT_TIMES.S178.startSec); // 24.470s — Next Friday Dawn
const SEG68_START = localSecOf(seg(68).startSec); // 24.97s — Arun sees restored Phoenix
const SEG69_START = localSecOf(seg(69).startSec); // 34.91s — Oyon explains restoration & locked car
const SEG70_START = localSecOf(seg(70).startSec); // 53.81s — Walking hand-in-hand & ringing bell
const SEG71_START = localSecOf(seg(71).startSec); // 64.61s — Walking toward morning tea stall
const SEG72_START = localSecOf(seg(72).startSec); // 73.37s — Closing comment hook VO

// Exact SFX sync: s6-bicycle-bell-kring starts at seg(70).endSec - 1.2 (799.22s global = 62.61s local)
const BELL_RING_SEC = localSecOf(seg(70).endSec - 1.2);
const BELL_RING_FRAME = Math.round(BELL_RING_SEC * FPS);
const DAWN_TRANSITION_FRAME = Math.round(PHASE_6B_DAWN_SEC * FPS) - 5;

const SCENE6_SHOTS: CameraShot[] = [
  // Phase 6A: Hospital ICU Corridor — Doctor reassures relieved Oyon & Mita
  s6Shot("S173", {
    fromZoom: 1.06,
    toZoom: 1.15,
    focusX: 885,
    focusY: 470,
    easing: "smooth",
  }),
  s6Shot("S174", {
    fromZoom: 1.62,
    toZoom: 1.78,
    focusX: 1120,
    focusY: 445,
    screenTargetX: 1200,
    easing: "smooth",
  }),
  s6Shot("S175", {
    fromZoom: 1.54,
    toZoom: 1.68,
    focusX: 700,
    focusY: 455,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s6Shot("S176", {
    fromZoom: 1.76,
    toZoom: 1.9,
    focusX: 615,
    focusY: 445,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s6Shot("S177", {
    fromZoom: 1.4,
    toZoom: 1.22,
    focusX: 865,
    focusY: 465,
    easing: "smooth",
  }),

  // Phase 6B: Next Friday Golden Dawn — Restored Phoenix Bicycle & Walk
  s6Shot("S178", {
    fromZoom: 1.05,
    toZoom: 1.16,
    focusX: 980,
    focusY: 485,
    easing: "smooth",
  }),
  s6Shot("S179", {
    fromZoom: 1.66,
    toZoom: 1.82,
    focusX: 950,
    focusY: 455,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s6Shot("S180", {
    fromZoom: 1.52,
    toZoom: 1.66,
    focusX: 1180,
    focusY: 530,
    screenTargetX: 1140,
    easing: "smooth",
  }),
  s6Shot("S181", {
    // Cut to white luxury sedan locked behind iron garage gate
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 400,
    focusY: 510,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s6Shot("S182", {
    fromZoom: 1.68,
    toZoom: 1.84,
    focusX: 855,
    focusY: 455,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s6Shot("S183", {
    fromZoom: 1.46,
    toZoom: 1.32,
    focusX: 990,
    focusY: 485,
    easing: "smooth",
  }),

  // Segs 70–71: Father & son walk side-by-side holding hands, Arun rings brass bell
  s6Shot("S184", {
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 980,
    focusY: 485,
    easing: "linear",
  }),
  s6Shot("S185", {
    // Tight frame on Arun joyfully ringing the gleaming brass bell
    fromZoom: 1.76,
    toZoom: 1.94,
    focusX: 1110,
    focusY: 465,
    screenTargetX: 980,
    easing: "smooth",
  }),
  s6Shot("S186", {
    fromZoom: 1.5,
    toZoom: 1.62,
    focusX: 1090,
    focusY: 475,
    easing: "linear",
  }),
  s6Shot("S187", {
    fromZoom: 1.32,
    toZoom: 1.22,
    focusX: 1140,
    focusY: 470,
    easing: "smooth",
  }),

  // Seg 72 + 5s golden tail: Wide sunrise walk & gentle sky tilt-up
  s6Shot("S188", {
    fromZoom: 1.2,
    toZoom: 1.1,
    focusX: 1190,
    focusY: 445,
    easing: "smooth",
  }),
  s6Shot("S189", {
    fromZoom: 1.1,
    toZoom: 1.02,
    focusX: 1260,
    focusY: 365,
    easing: "smooth",
  }),
  s6Shot("S190", {
    fromZoom: 1.02,
    toZoom: 1.0,
    focusX: 1360,
    focusY: 310,
    easing: "smooth",
  }),
];

const AmbientWithZoom: React.FC<{ configKey: Project18AmbientKey }> = ({
  configKey,
}) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT18_AMBIENT[configKey]}
      cameraZoom={zoom}
      fps={FPS}
    />
  );
};

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;
  const totalFrames = SCENE_FRAMES.s6End - SCENE_FRAMES.s6Start;

  const doctorMouth = getCharacterMouth("doctor", globalSec);
  const mitaMouth = getCharacterMouth("mita", globalSec);
  const arunMouth = getCharacterMouth("arun", globalSec);
  const oyonMouth = getCharacterMouth("oyan_big", globalSec);

  // Mutually exclusive phase flags
  const isIcuPhase = localSec < PHASE_6B_DAWN_SEC;
  const isDawnPhase = localSec >= PHASE_6B_DAWN_SEC;

  // -------------------------------------------------------------------------
  // Phase 6B Choreography (Next Friday Dawn)
  // -------------------------------------------------------------------------
  // 1) Initial walk out holding hands (24.47s -> 28.2s): x_Oyon 700 -> 780, x_Arun + 132 (interlocked hands)
  const enterShift =
    localSec >= PHASE_6B_DAWN_SEC
      ? interpolate(localSec, [PHASE_6B_DAWN_SEC, 28.2], [0, 80], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // 2) Morning stroll pushing restored Phoenix bicycle (53.56s -> 82.0s)
  const isStrolling = localSec >= SEG70_START - 0.25;
  const strollProgress = isStrolling
    ? interpolate(localSec, [SEG70_START - 0.25, 82.0], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const strollDistPx = strollProgress * 440;

  const isEntering = localSec >= PHASE_6B_DAWN_SEC && localSec < 28.2;
  const oyonDawnX = 700 + enterShift + strollDistPx;
  const arunDawnX = oyonDawnX + 132; // Tightened 132px spacing so palms interlock under sideWalk + elderStoop
  const cycleDawnX = isStrolling
    ? arunDawnX + 62
    : 1185; // Parked close in front during Segs 68-69, then pushed right beside Arun

  // Arun reaches up to ring the brass bell around BELL_RING_SEC (62.61s)
  const isRingingBell =
    localSec >= BELL_RING_SEC - 1.1 && localSec <= BELL_RING_SEC + 2.1;
  const bellSquash =
    frame >= BELL_RING_FRAME && frame < BELL_RING_FRAME + 14
      ? computeSquashStretch(frame, BELL_RING_FRAME, FPS, 0.08)
      : { scaleX: 1, scaleY: 1 };
  const bellFollow = computeFollowThrough(frame, BELL_RING_FRAME, FPS, {
    amplitude: 8,
  });

  const walkPhase = isEntering
    ? (localSec - PHASE_6B_DAWN_SEC) * 5.8
    : isStrolling
      ? (localSec - (SEG70_START - 0.25)) * 6.2
      : 0;

  // Smooth wheel rotation matching stroll distance (wheel radius = 56px * 1.15)
  const wheelSpinDeg = (strollDistPx / (2 * Math.PI * 56 * 1.15)) * 360;

  // Oyon turns back pointing toward locked garage in S180-S182 (34.9s - 45.8s)
  const oyonPointingBack =
    !isStrolling && localSec >= SEG69_START && localSec < 45.8;

  // Gestures & expressions (zero twin acting: staggered roles & expressions)
  const oyonDawnGesture: StoryGesture = isStrolling
    ? "holdHandRight"
    : oyonPointingBack
      ? "point"
      : localSec >= SEG69_START
        ? "handOnHeart"
        : "holdHandRight";

  const arunDawnGesture: StoryGesture = isRingingBell
    ? "comfortReach"
    : isStrolling
      ? "holdHandLeft"
      : localSec >= SEG69_START
        ? "handOnHeart"
        : "holdHandLeft";

  const arunDawnExpr: StoryExpression =
    localSec >= BELL_RING_SEC - 1.8
      ? "joyfulLaugh"
      : localSec < SEG68_START + 2.8
        ? "shocked"
        : "warmSmile";

  const oyonDawnExpr: StoryExpression =
    localSec >= SEG71_START ? "warmSmile" : "relieved";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE6_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* =============================================================== */}
          {/* PHASE 6A: HOSPITAL ICU MORNING CORRIDOR                         */}
          {/* =============================================================== */}
          {isIcuPhase && (
            <g>
              <HospitalIcuBackdrop />
              <AmbientWithZoom configKey="hospitalIcu" />

              {/* Mita relieved & offering quiet gratitude */}
              <Mita
                x={615}
                y={695}
                ageVariant="2026"
                showShawl={true}
                facing="right"
                pose="threeQuarter"
                gesture={localSec >= SEG67_START ? "plead" : "handOnHeart"}
                expression="relieved"
                mouthOpen={mitaMouth}
                tears={localSec >= SEG67_START}
                lookX={2}
                bodyLean={3}
                headTilt={localSec >= SEG67_START ? -4 : 2}
              />

              {/* Oyon in rolled-up shirt supporting Mita (breaks twin acting vs Mita) */}
              <Oyon
                x={755}
                y={695}
                ageVariant="40"
                outfit="rolledShirt"
                facing="right"
                pose="threeQuarter"
                gesture={localSec >= 9.5 && localSec < SEG67_START + 3.5 ? "reachLeft" : "idle"}
                expression="tired"
                mouthOpen={oyonMouth}
                lookX={3}
                bodyLean={3}
                headTilt={5}
              />

              {/* Doctor reassuring them with a gentle smile */}
              <Doctor
                x={1120}
                y={695}
                facing="left"
                pose="threeQuarter"
                gesture={localSec >= SEG66_START && localSec < SEG67_START ? "comfortReach" : "idle"}
                expression="warmSmile"
                mouthOpen={doctorMouth}
                lookX={-3}
                bodyLean={2}
                headTilt={-2}
              />
            </g>
          )}

          {/* =============================================================== */}
          {/* PHASE 6B: NEXT FRIDAY GOLDEN DAWN & RESTORED PHOENIX BICYCLE    */}
          {/* =============================================================== */}
          {isDawnPhase && (
            <g>
              <FridayDawn2026Backdrop garageLocked={true} />
              <AmbientWithZoom configKey="fridayDawn" />

              {/* Restored gleaming black Phoenix Bicycle with polished brass bell */}
              <PhoenixBicycle
                x={cycleDawnX}
                y={695}
                scale={1.15}
                facing="right"
                condition="restored"
                showChildCrossbarSeat={true}
                wheelSpinDeg={wheelSpinDeg}
                bellRingFrame={BELL_RING_FRAME}
              />

              {/* Oyon (Age 40): points back at locked garage in S180-S181, holds father's hand on walk */}
              <Oyon
                x={oyonDawnX}
                y={695}
                ageVariant="40"
                outfit="rolledShirt"
                facing={oyonPointingBack ? "left" : "right"}
                pose={isEntering || isStrolling ? "sideWalk" : "threeQuarter"}
                walkPhase={walkPhase}
                gesture={oyonDawnGesture}
                expression={oyonDawnExpr}
                mouthOpen={oyonMouth}
                lookX={oyonPointingBack ? -3 : 3}
                rimLightColor="#fef08a"
                rimLightOpacity={0.42}
                bodyLean={3}
                headTilt={localSec >= SEG72_START ? -2 : 2}
              />

              {/* Arun (Age 2026): holding son's hand & ringing restored brass bell */}
              <Arun
                x={arunDawnX}
                y={695}
                ageVariant="2026"
                outfit="panjabi"
                showOmegaWatch={true}
                facing="right"
                pose={isEntering || isStrolling ? "sideWalk" : "threeQuarter"}
                walkPhase={walkPhase + 0.4}
                gesture={arunDawnGesture}
                expression={arunDawnExpr}
                mouthOpen={arunMouth}
                tears={localSec >= SEG68_START && localSec < SEG71_START}
                lookX={2}
                rimLightColor="#fef08a"
                rimLightOpacity={0.42}
                bodyLean={4}
                headTilt={isRingingBell ? -4 : 2}
                squashX={bellSquash.scaleX}
                squashY={bellSquash.scaleY}
                followThroughLag={bellFollow}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Warm golden dawn dust motes in Phase 6B */}
      {isDawnPhase && <DustMotes count={28} color="#fef3c7" />}

      {/* Crisp golden speed-line accent as Arun rings the restored brass bell */}
      <SpeedLines
        startFrame={BELL_RING_FRAME}
        durationFrames={4}
        direction="radial"
        color="#fef08a"
        opacity={0.52}
        count={12}
      />

      {/* Soft sunrise glow transition from ICU to Friday Dawn */}
      <FlashbackTransition
        startFrame={DAWN_TRANSITION_FRAME}
        durationFrames={14}
        direction="toPast"
      />

      {/* Warm golden vignette fading slightly during the peaceful ending */}
      <CinematicVignette
        strength={
          isDawnPhase
            ? interpolate(localSec, [PHASE_6B_DAWN_SEC, 85.39], [0.24, 0.34], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 0.22
        }
      />

      {/* Gentle final fade-out over the last 18 frames */}
      <DipToBlack
        totalFrames={totalFrames}
        fadeInFrames={12}
        fadeOutFrames={18}
        color="#0f172a"
      />
    </AbsoluteFill>
  );
};
