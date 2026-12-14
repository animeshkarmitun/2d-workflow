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
  DramaticSpotlight,
  DustMotes,
  RainOverlay,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import {
  FlashbackTransition,
  ImpactFlash,
} from "../../../components/SceneTransition";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  GridlockSedan2026Backdrop,
  OldDhakaLane1996Backdrop,
  PROJECT18_AMBIENT,
  PROJECT18_COORDINATES,
  type Project18AmbientKey,
} from "../components/Backdrops";
import {
  Arun,
  Oyon,
  type StoryExpression,
  type StoryGesture,
} from "../components/Cast";
import { PhoenixBicycle } from "../components/Props";
import {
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

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s1Start).toFixed(3));

const s1Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Phase & segment timing anchors (scene-local seconds)
const SEG0_START = localSecOf(seg(0).startSec); // 1.20
const SEG1_START = localSecOf(seg(1).startSec); // 9.12
const SEG2_START = localSecOf(seg(2).startSec); // 15.33
const SEG3_START = localSecOf(seg(3).startSec); // 27.57
const SEG4_START = localSecOf(seg(4).startSec); // 41.05
const SEG5_START = localSecOf(seg(5).startSec); // 49.48
const SEG6_START = localSecOf(seg(6).startSec); // 64.73
const SEG7_START = localSecOf(seg(7).startSec); // 75.90
const SEG8_START = localSecOf(seg(8).startSec); // 92.06

const PHASE_1B_START = localSecOf(SHOT_TIMES["S011"].startSec); // 40.55
const PHASE_1B_FRAME = Math.round(PHASE_1B_START * FPS); // 973
const BELL_RING_SFX_FRAME = Math.round(localSecOf(seg(3).endSec + 0.15) * FPS); // 965
const HORN_1_FRAME = Math.round(0.1 * FPS);
const HORN_2_FRAME = Math.round(localSecOf(seg(2).startSec - 0.1) * FPS);

const cycleXAt = (sec: number): number =>
  interpolate(sec, [PHASE_1B_START, localSecOf(SCENE_TIMES.s1End)], [620, 1070], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const shotMidCycleX = (key: string): number => {
  const s = SHOT_TIMES[key];
  return cycleXAt(localSecOf((s.startSec + s.endSec) / 2));
};

const SCENE1_SHOTS: CameraShot[] = [
  // Phase 1A (2026 Cold Open): Gridlock luxury sedan interior
  s1Shot("S001", {
    fromZoom: 1.04,
    toZoom: 1.15,
    focusX: 930,
    focusY: 500,
    easing: "snap",
    fromRollDeg: 1.8,
    toRollDeg: 0,
    handheldIntensity: 0.55,
    shakeEvents: [{ startFrame: HORN_1_FRAME, durationFrames: 14, intensity: 10 }],
  }),
  s1Shot("S002", {
    fromZoom: 1.72,
    toZoom: 1.94,
    focusX: 485,
    focusY: 495,
    screenTargetX: 700,
    screenTargetY: 455,
    easing: "smooth",
    handheldIntensity: 0.48,
  }),
  s1Shot("S003", {
    fromZoom: 1.76,
    toZoom: 1.98,
    focusX: 1345,
    focusY: 495,
    screenTargetX: 1220,
    screenTargetY: 455,
    easing: "smooth",
    fromRollDeg: -1.4,
    toRollDeg: -0.6,
    handheldIntensity: 0.42,
  }),
  s1Shot("S004", {
    fromZoom: 1.46,
    toZoom: 1.6,
    focusX: 960,
    focusY: 505,
    easing: "smooth",
    handheldIntensity: 0.35,
  }),
  s1Shot("S005", {
    fromZoom: 1.82,
    toZoom: 2.02,
    focusX: 485,
    focusY: 490,
    screenTargetX: 700,
    screenTargetY: 450,
    easing: "snap",
    fromRollDeg: 2.1,
    toRollDeg: 1.1,
    handheldIntensity: 0.52,
    shakeEvents: [{ startFrame: HORN_2_FRAME, durationFrames: 12, intensity: 9 }],
  }),
  s1Shot("S006", {
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 940,
    focusY: 515,
    easing: "smooth",
    handheldIntensity: 0.35,
  }),
  s1Shot("S007", {
    fromZoom: 1.84,
    toZoom: 1.98,
    focusX: 1345,
    focusY: 495,
    screenTargetX: 1220,
    screenTargetY: 460,
    easing: "smooth",
    handheldIntensity: 0.32,
  }),
  s1Shot("S008", {
    fromZoom: 1.08,
    toZoom: 1.18,
    focusX: 960,
    focusY: 510,
    easing: "smooth",
  }),
  s1Shot("S009", {
    fromZoom: 1.48,
    toZoom: 1.64,
    focusX: 990,
    focusY: 545,
    easing: "smooth",
  }),
  // Tight push onto the rusty BrassBicycleBell on dashboard before 1996 flashback
  s1Shot("S010", {
    fromZoom: 1.7,
    toZoom: 2.08,
    focusX: PROJECT18_COORDINATES.sedanDashBellPos.x,
    focusY: PROJECT18_COORDINATES.sedanDashBellPos.y - 18,
    screenTargetX: 960,
    screenTargetY: 520,
    easing: "smooth",
  }),

  // Phase 1B (1996 Flashback): Old Dhaka golden dawn Phoenix bicycle ride
  s1Shot("S011", {
    fromZoom: 1.06,
    toZoom: 1.14,
    focusX: shotMidCycleX("S011"),
    focusY: 475,
    easing: "snap",
    shakeEvents: [{ startFrame: PHASE_1B_FRAME, durationFrames: 10, intensity: 6 }],
  }),
  s1Shot("S012", {
    fromZoom: 1.78,
    toZoom: 1.94,
    focusX: shotMidCycleX("S012") + 32,
    focusY: 420,
    screenTargetX: 1180,
    screenTargetY: 455,
    easing: "smooth",
  }),
  s1Shot("S013", {
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: shotMidCycleX("S013"),
    focusY: 455,
    easing: "linear",
  }),
  s1Shot("S014", {
    fromZoom: 1.8,
    toZoom: 1.96,
    focusX: shotMidCycleX("S014") - 30,
    focusY: 375,
    screenTargetX: 730,
    screenTargetY: 445,
    easing: "smooth",
  }),
  s1Shot("S015", {
    fromZoom: 1.04,
    toZoom: 1.15,
    focusX: shotMidCycleX("S015") + 160,
    focusY: 485,
    easing: "linear",
  }),
  s1Shot("S016", {
    fromZoom: 1.78,
    toZoom: 1.95,
    focusX: shotMidCycleX("S016") + 32,
    focusY: 420,
    screenTargetX: 1180,
    screenTargetY: 455,
    easing: "smooth",
  }),
  s1Shot("S017", {
    fromZoom: 1.5,
    toZoom: 1.62,
    focusX: shotMidCycleX("S017"),
    focusY: 455,
    easing: "linear",
  }),
  s1Shot("S018", {
    fromZoom: 1.82,
    toZoom: 1.96,
    focusX: shotMidCycleX("S018") + 32,
    focusY: 420,
    screenTargetX: 1180,
    screenTargetY: 455,
    easing: "smooth",
  }),
  s1Shot("S019", {
    fromZoom: 1.8,
    toZoom: 1.94,
    focusX: shotMidCycleX("S019") - 30,
    focusY: 375,
    screenTargetX: 740,
    screenTargetY: 445,
    easing: "smooth",
  }),
  s1Shot("S020", {
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: shotMidCycleX("S020"),
    focusY: 455,
    easing: "linear",
  }),
  s1Shot("S021", {
    fromZoom: 1.52,
    toZoom: 1.38,
    focusX: shotMidCycleX("S021"),
    focusY: 465,
    easing: "smooth",
  }),
  s1Shot("S022", {
    fromZoom: 1.14,
    toZoom: 1.05,
    focusX: shotMidCycleX("S022"),
    focusY: 485,
    easing: "smooth",
  }),
  s1Shot("S023", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: shotMidCycleX("S023"),
    focusY: 455,
    easing: "linear",
  }),
  s1Shot("S024", {
    fromZoom: 1.15,
    toZoom: 1.02,
    focusX: 960,
    focusY: 495,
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

const SceneTitleCornerCard: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 42 || frame > 130) return null;

  const pop = spring({
    frame: frame - 45,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeIn = interpolate(frame, [45, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [112, 128], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);
  if (opacity <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "flex-start",
        paddingTop: 32,
        paddingLeft: 42,
        pointerEvents: "none",
        opacity,
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          padding: "12px 26px",
          borderRadius: 16,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.90))",
          border: "3px solid #fbbf24",
          boxShadow: "0 12px 28px rgba(2, 6, 23, 0.48)",
          transform: `scale(${0.82 + pop * 0.18})`,
          transformOrigin: "top left",
        }}
      >
        <div
          style={{
            fontSize: 34,
            fontWeight: 700,
            color: "#fef08a",
            lineHeight: 1.15,
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            marginTop: 2,
            fontSize: 16,
            fontWeight: 600,
            color: "#7dd3fc",
            letterSpacing: "0.04em",
          }}
        >
          {STORY_SUBTITLE}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s1Start + localSec;

  const oyonBigMouth = getCharacterMouth("oyan_big", globalSec);
  const arunMouth = getCharacterMouth("arun", globalSec);
  const oyonSmallMouth = getCharacterMouth("oyan_small", globalSec);

  const isPhase1B = localSec >= PHASE_1B_START;

  // Phase 1A: 2026 sedan panic & horn jolt squash/follow-through
  const hornJolt =
    frame >= HORN_1_FRAME && frame < HORN_1_FRAME + 16
      ? computeSquashStretch(frame, HORN_1_FRAME, FPS, 0.08)
      : frame >= HORN_2_FRAME && frame < HORN_2_FRAME + 16
        ? computeSquashStretch(frame, HORN_2_FRAME, FPS, 0.09)
        : { scaleX: 1, scaleY: 1 };

  const oyon2026Gesture: StoryGesture =
    localSec >= SEG2_START + 4.2 && localSec < SEG3_START + 2.0
      ? "comfortReach"
      : localSec >= SEG0_START + 4.0 && localSec < SEG1_START
        ? "point"
        : "steerWheel";

  const oyon2026Expression: StoryExpression =
    localSec >= SEG3_START ? "crying" : "panicking";

  // Phase 1B: 1996 Old Dhaka bicycle ride
  const cycleX = cycleXAt(localSec);
  const rideDistance = Math.max(0, localSec - PHASE_1B_START);
  const wheelSpinDeg = rideDistance * 240;
  const pedalBob = Math.sin(rideDistance * 5.2) * 2.4;

  // Bell rings synced to s1-bicycle-bell-kring SFX and Oyon's "ক্রিং-ক্রিং!" line
  const secondRingFrame = Math.round((SEG4_START + 4.1) * FPS);
  const activeBellRingFrame =
    frame < secondRingFrame - 4 ? BELL_RING_SFX_FRAME : secondRingFrame;

  const entryAntic = computeAnticipation(frame, PHASE_1B_FRAME + 4, FPS, {
    windupFrames: 4,
    windupAmount: 4,
    squashAmount: 0.08,
  });
  const entryFollow = computeFollowThrough(frame, PHASE_1B_FRAME, FPS, {
    amplitude: 8,
  });

  const oyon10Gesture: StoryGesture =
    localSec < SEG4_START + 3.2
      ? "point"
      : localSec < SEG5_START
        ? "comfortReach"
        : "holdHandlebars";
  const oyon10Expression: StoryExpression =
    localSec < SEG6_START ? "joyfulLaugh" : "warmSmile";

  const arun96Expression: StoryExpression =
    localSec >= SEG5_START && localSec < SEG6_START
      ? "joyfulLaugh"
      : "warmSmile";

  const vignetteStrength = !isPhase1B ? 0.56 : 0.24;

  return (
    <AbsoluteFill style={{ backgroundColor: !isPhase1B ? "#020617" : "#fef3c7" }}>
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <defs>
            {/* Clips seated car occupants cleanly above the curved 2026 dashboard */}
            <clipPath id="p18-s1-windshield-clip">
              <path d="M 55 70 L 1865 70 L 1865 674 Q 960 612 55 674 Z" />
            </clipPath>
          </defs>

          {/* =============================================================== */}
          {/* PHASE 1A (2026 COLD OPEN — Segs 0..3, S001..S010)               */}
          {/* =============================================================== */}
          {!isPhase1B && (
            <g>
              <GridlockSedan2026Backdrop
                variant="interior"
                wiperPhase={frame * 0.22}
                bellOnDash={true}
              />

              {/* Driver Oyon (40yo) & Passenger Arun (68yo) framed cleanly behind dashboard */}
              <g clipPath="url(#p18-s1-windshield-clip)">
                {/* Luxury car seat headrests */}
                <rect
                  x={405}
                  y={405}
                  width={120}
                  height={115}
                  rx={28}
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth={3.5}
                />
                <rect
                  x={1295}
                  y={410}
                  width={120}
                  height={115}
                  rx={28}
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth={3.5}
                />

                {/* Oyon (40yo) panicking behind steering wheel, hands meeting top rim y=625 */}
                <Oyon
                  x={470}
                  y={850}
                  scale={1.38}
                  facing="right"
                  pose="seated"
                  seatHeight={96}
                  ageVariant="40"
                  outfit="corporateSuit"
                  gesture={oyon2026Gesture}
                  expression={oyon2026Expression}
                  mouthOpen={oyonBigMouth}
                  sweatDrop={true}
                  tears={localSec >= SEG3_START}
                  bodyLean={oyon2026Gesture === "comfortReach" ? 10 : 5}
                  headTilt={localSec >= SEG1_START && localSec < SEG2_START ? 6 : -3}
                  lookX={3}
                  rimLightColor="#38bdf8"
                  rimLightOpacity={0.34}
                  squashX={hornJolt.scaleX}
                  squashY={hornJolt.scaleY}
                  showShadow={false}
                />

                {/* Arun (2026 68yo) clutching chest in acute cardiac pain */}
                <Arun
                  x={1360}
                  y={852}
                  scale={1.38}
                  facing="left"
                  pose="seated"
                  seatHeight={96}
                  ageVariant="2026"
                  outfit="panjabi"
                  gesture="clutchChest"
                  expression="pain"
                  mouthOpen={arunMouth}
                  tremble={true}
                  sweatDrop={true}
                  bodyLean={11}
                  headTilt={9}
                  lookX={-3}
                  rimLightColor="#ef4444"
                  rimLightOpacity={0.38}
                  squashX={hornJolt.scaleX}
                  squashY={hornJolt.scaleY}
                  showShadow={false}
                />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* PHASE 1B (1996 FLASHBACK — Segs 4..8, S011..S024)               */}
          {/* =============================================================== */}
          {isPhase1B && (
            <g>
              <OldDhakaLane1996Backdrop timeOfDay="goldenDawn" />

              <AmbientWithZoom
                configKey="oldDhakaDawn"
                scatterAtFrames={[BELL_RING_SFX_FRAME, secondRingFrame]}
              />

              {/* Iconic Black Phoenix Bicycle + Crossbar Cushion + Polishing Bell */}
              <PhoenixBicycle
                x={cycleX}
                y={695}
                scale={1.08}
                facing="right"
                condition="polished"
                wheelSpinDeg={wheelSpinDeg}
                bellRingFrame={activeBellRingFrame}
                showChildCrossbarSeat={true}
              />

              {/* Young Father Arun (1996, 38yo) anchored at pedal crank (y=642, seatHeight=118) */}
              <Arun
                x={cycleX - 42}
                y={642 + pedalBob}
                scale={1}
                facing="right"
                pose="seated"
                seatHeight={118}
                ageVariant="1996"
                outfit="shirtLungi"
                showGamcha={true}
                showOmegaWatch={true}
                gesture="holdHandlebars"
                expression={arun96Expression}
                mouthOpen={arunMouth}
                bodyLean={7}
                headTilt={localSec >= SEG7_START ? 4 : -2}
                lookX={3}
                rimLightColor="#fde68a"
                rimLightOpacity={0.38}
                followThroughLag={entryFollow}
                squashX={entryAntic.squashX}
                squashY={entryAntic.squashY}
                showShadow={false}
              />

              {/* Little Oyon (10yo) anchored on crossbar cushion (y=565, seatHeight=58) */}
              <Oyon
                x={cycleX + 26}
                y={565 + pedalBob * 0.8}
                scale={1}
                facing="right"
                pose="seated"
                seatHeight={58}
                ageVariant="10"
                outfit="schoolUniform"
                showSchoolBag={true}
                gesture={oyon10Gesture}
                expression={oyon10Expression}
                mouthOpen={oyonSmallMouth}
                bodyLean={4}
                headTilt={localSec < SEG5_START ? -6 : 2}
                lookX={3}
                rimLightColor="#fde68a"
                rimLightOpacity={0.42}
                followThroughLag={entryFollow * 0.7}
                showShadow={false}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Era-specific Atmosphere Overlays (mutually exclusive) */}
      {!isPhase1B && (
        <>
          <RainOverlay intensity={65} windAngleDeg={14} opacity={0.54} />
          <DramaticSpotlight
            xPct={50}
            yPct={48}
            color="rgba(56, 189, 248, 0.12)"
            darkness={0.46}
          />
          <SpeedLines
            startFrame={HORN_1_FRAME}
            durationFrames={6}
            direction="radial"
            color="#bae6fd"
            opacity={0.45}
          />
          <SpeedLines
            startFrame={HORN_2_FRAME}
            durationFrames={5}
            direction="radial"
            color="#ef4444"
            opacity={0.42}
          />
        </>
      )}

      {isPhase1B && (
        <>
          <DustMotes count={22} color="#fef3c7" />
          <DramaticSpotlight
            xPct={76}
            yPct={22}
            color="rgba(254, 240, 138, 0.20)"
            darkness={0.14}
          />
        </>
      )}

      <CinematicVignette strength={vignetteStrength} />

      {/* Warm golden-sepia flashback transition & impact snap into 1996 */}
      <ImpactFlash
        startFrame={PHASE_1B_FRAME - 2}
        durationFrames={6}
        color="#fef08a"
        peakOpacity={0.52}
      />
      <FlashbackTransition
        startFrame={PHASE_1B_FRAME - 8}
        durationFrames={20}
        direction="toPast"
      />

      <SceneTitleCornerCard />
    </AbsoluteFill>
  );
};
