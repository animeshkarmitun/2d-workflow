import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { LampMoths, WindLeaves } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  LightningFlash,
  PuddleRipples,
  RainOverlay,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  FlyoverRainBackdrop,
  PROJECT13_COORDINATES,
} from "../components/Backdrops";
import { AkashCharacter, BhaluDog, groundYFor } from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s5Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s5Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s5Start).toFixed(3)),
  ...extra,
});

// Key local action & SFX timings (scene-local seconds / frames)
const KNEEL_COLLAPSE_SEC = Number(
  (seg(58).endSec - 3.6 - SCENE_TIMES.s5Start).toFixed(3)
); // ~27.74s
const KNEEL_COLLAPSE_FRAME = Math.round(KNEEL_COLLAPSE_SEC * FPS);

const CAR_HORN_SEC = Number(
  (seg(61).endSec - 0.3 - SCENE_TIMES.s5Start).toFixed(3)
); // ~57.52s
const CAR_HORN_FRAME = Math.round(CAR_HORN_SEC * FPS);

const BHALU_ENTER_SEC = Number(
  (seg(62).endSec - 3.8 - SCENE_TIMES.s5Start).toFixed(3)
); // ~63.33s
const BHALU_ARRIVE_SEC = Number(
  (seg(63).startSec - 0.5 - SCENE_TIMES.s5Start).toFixed(3)
); // ~67.53s
const BHALU_ARRIVE_FRAME = Math.round(BHALU_ARRIVE_SEC * FPS);

const BHALU_LICK_START_SEC = Number(
  (seg(65).startSec - SCENE_TIMES.s5Start).toFixed(3)
); // ~90.07s
const BHALU_LICK_END_SEC = Number(
  (seg(65).endSec + 0.3 - SCENE_TIMES.s5Start).toFixed(3)
); // ~98.37s

const BHALU_BOLT_SEC = Number(
  (seg(66).startSec - SCENE_TIMES.s5Start).toFixed(3)
); // ~98.77s
const BHALU_BOLT_FRAME = Math.round(BHALU_BOLT_SEC * FPS);
const BHALU_EXIT_SEC = BHALU_BOLT_SEC + 5.2;

const LIGHTNING_FRAMES = [
  Math.round(12.2 * FPS),
  Math.round(45.8 * FPS),
  Math.round(101.5 * FPS),
];

const SCENE5_SHAKE_EVENTS: ShakeEvent[] = [
  { startFrame: KNEEL_COLLAPSE_FRAME, durationFrames: 12, intensity: 6 },
  { startFrame: CAR_HORN_FRAME, durationFrames: 26, intensity: 14 },
  { startFrame: BHALU_BOLT_FRAME, durationFrames: 10, intensity: 7 },
];

// All 29 shots of Scene 5 (S116..S144) — max <= 5.4s per shot
const SCENE5_SHOTS: CameraShot[] = [
  // seg 56: heavy rain under flyover, muddy neon puddles
  s5Shot("S116", { fromZoom: 1.04, toZoom: 1.12, focusX: 880, focusY: 495 }),
  s5Shot("S117", {
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 600,
    focusY: 500,
    handheldIntensity: 1.3,
  }),
  s5Shot("S118", {
    fromZoom: 1.65,
    toZoom: 1.78,
    focusX: 730,
    focusY: 590,
    handheldIntensity: 1.2,
  }),
  // seg 57: aimless stagger after leaving bike
  s5Shot("S119", {
    fromZoom: 1.34,
    toZoom: 1.44,
    focusX: 685,
    focusY: 485,
    handheldIntensity: 1.5,
  }),
  s5Shot("S120", {
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 775,
    focusY: 475,
    handheldIntensity: 1.6,
  }),
  // seg 58: shivering cold, gripping railing, collapsing to knees
  s5Shot("S121", {
    fromZoom: 1.92,
    toZoom: 2.02,
    focusX: 790,
    focusY: 440,
    handheldIntensity: 2.0,
  }),
  s5Shot("S122", {
    fromZoom: 1.45,
    toZoom: 1.54,
    focusX: 795,
    focusY: 495,
    handheldIntensity: 2.1,
  }),
  s5Shot("S123", {
    fromZoom: 1.54,
    toZoom: 1.68,
    focusX: 790,
    focusY: 535,
    handheldIntensity: 2.0,
  }),
  // seg 59: "কেউ নেই... এই শহরে সত্যি আমার কেউ নেই..."
  s5Shot("S124", {
    fromZoom: 1.94,
    toZoom: 2.05,
    focusX: 790,
    focusY: 485,
    handheldIntensity: 1.7,
  }),
  // seg 60: "একটা এতিম, নিঃস্ব, ভবঘুরে মানুষ..."
  s5Shot("S125", { fromZoom: 1.05, toZoom: 1.14, focusX: 860, focusY: 495 }),
  s5Shot("S126", {
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 790,
    focusY: 490,
    handheldIntensity: 2.0,
  }),
  // seg 61: eyes closed, trembling hand reaching toward flyover road divider railing
  s5Shot("S127", {
    fromZoom: 1.56,
    toZoom: 1.66,
    focusX: 810,
    focusY: 495,
    handheldIntensity: 2.2,
  }),
  s5Shot("S128", {
    fromZoom: 1.90,
    toZoom: 2.02,
    focusX: 845,
    focusY: 505,
    handheldIntensity: 2.6,
  }),
  s5Shot("S129", {
    fromZoom: 1.38,
    toZoom: 1.52,
    focusX: 860,
    focusY: 515,
    handheldIntensity: 2.8,
  }),
  // seg 62: loud car horn + soft wet touch on Akash's elbow
  s5Shot("S130", {
    fromZoom: 1.75,
    toZoom: 1.94,
    focusX: 820,
    focusY: 495,
    handheldIntensity: 3.3,
  }),
  s5Shot("S131", { fromZoom: 1.48, toZoom: 1.58, focusX: 865, focusY: 550 }),
  // seg 63: Akash snaps eyes open -> drenched Bhalu standing with soulful brown eyes
  s5Shot("S132", { fromZoom: 1.95, toZoom: 2.06, focusX: 805, focusY: 490 }),
  s5Shot("S133", { fromZoom: 1.94, toZoom: 2.05, focusX: 890, focusY: 615 }),
  s5Shot("S134", { fromZoom: 1.45, toZoom: 1.54, focusX: 845, focusY: 545 }),
  // seg 64: "ভা... ভালু? তুই এখানে কীভাবে এলি রে?"
  s5Shot("S135", { fromZoom: 1.88, toZoom: 1.98, focusX: 795, focusY: 490 }),
  s5Shot("S136", { fromZoom: 1.52, toZoom: 1.60, focusX: 840, focusY: 545 }),
  // seg 65: Bhalu gently licks tears off Akash's cheek
  s5Shot("S137", { fromZoom: 1.85, toZoom: 1.96, focusX: 830, focusY: 555 }),
  s5Shot("S138", { fromZoom: 1.58, toZoom: 1.66, focusX: 830, focusY: 545 }),
  // seg 66: Bhalu suddenly bolts into the dark alley
  s5Shot("S139", {
    fromZoom: 1.38,
    toZoom: 1.24,
    focusX: 980,
    focusY: 555,
    handheldIntensity: 1.8,
  }),
  s5Shot("S140", {
    fromZoom: 1.15,
    toZoom: 1.05,
    focusX: 1220,
    focusY: 540,
    handheldIntensity: 2.4,
  }),
  // seg 67: "ভালু! এই ভালু, কই যাস?!"
  s5Shot("S141", {
    fromZoom: 1.85,
    toZoom: 1.96,
    focusX: 815,
    focusY: 495,
    handheldIntensity: 1.6,
  }),
  s5Shot("S142", { fromZoom: 1.50, toZoom: 1.62, focusX: 860, focusY: 515 }),
  // seg 68: Bhalu gone in darkness, Akash left alone again
  s5Shot("S143", { fromZoom: 1.18, toZoom: 1.08, focusX: 1030, focusY: 520 }),
  s5Shot("S144", { fromZoom: 1.08, toZoom: 1.0, focusX: 960, focusY: 515 }),
];

function getActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;
  const currentZoom = getActiveZoom(SCENE5_SHOTS, localSec);

  const akashMouth = getCharacterMouth("akash", globalSec);
  const akashGroundY = groundYFor("akash", PROJECT13_COORDINATES.groundY);

  // Akash staggering along railing (0..18.5s) -> gripping railing -> kneeling collapse (27.74s)
  const isWalkingIn = localSec < 18.5;
  const isKneeling = localSec >= KNEEL_COLLAPSE_SEC;
  const akashX = isWalkingIn
    ? interpolate(localSec, [0, 18.5], [520, 790], {
        easing: Easing.out(Easing.quad),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 790;
  const akashWalkPhase = isWalkingIn ? localSec * 3.4 : 0;

  const kneelAntic = computeAnticipation(frame, KNEEL_COLLAPSE_FRAME, FPS, {
    windupFrames: 9,
    windupAmount: 10,
    squashAmount: 0.14,
  });
  const kneelSquash = computeSquashStretch(
    frame,
    KNEEL_COLLAPSE_FRAME,
    FPS,
    0.16
  );
  const kneelFollow = computeFollowThrough(frame, KNEEL_COLLAPSE_FRAME, FPS, {
    amplitude: 6,
  });

  const hornSquash = computeSquashStretch(frame, CAR_HORN_FRAME, FPS, 0.12);
  const bhaluArriveFollow = computeFollowThrough(
    frame,
    BHALU_ARRIVE_FRAME,
    FPS,
    { amplitude: 5 }
  );

  // Bhalu presence & choreography
  const isBhaluVisible =
    localSec >= BHALU_ENTER_SEC && localSec <= BHALU_EXIT_SEC;
  const isBhaluWalkingIn =
    localSec >= BHALU_ENTER_SEC && localSec < BHALU_ARRIVE_SEC;
  const isBhaluLicking =
    localSec >= BHALU_LICK_START_SEC && localSec < BHALU_LICK_END_SEC;
  const isBhaluBolting = localSec >= BHALU_BOLT_SEC;

  const bhaluX = isBhaluWalkingIn
    ? interpolate(
        localSec,
        [BHALU_ENTER_SEC, BHALU_ARRIVE_SEC],
        [1180, 895],
        {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      )
    : isBhaluLicking
      ? interpolate(
          localSec,
          [BHALU_LICK_START_SEC, BHALU_LICK_START_SEC + 0.6],
          [895, 890],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : isBhaluBolting
        ? interpolate(localSec, [BHALU_BOLT_SEC, BHALU_EXIT_SEC], [890, 1880], {
            easing: Easing.in(Easing.quad),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 895;

  const bhaluPose = isBhaluWalkingIn
    ? "walk"
    : isBhaluLicking
      ? "lickCheek"
      : isBhaluBolting
        ? "run"
        : "stand";
  const bhaluDirection: 1 | -1 = isBhaluBolting ? 1 : -1;

  // Akash emotion & gesture progression
  const isHornShockBeat =
    localSec >= CAR_HORN_SEC && localSec < CAR_HORN_SEC + 5.2;
  const isBhaluEncounter =
    localSec >= BHALU_ARRIVE_SEC && localSec < BHALU_BOLT_SEC;
  const isPostBoltCall =
    localSec >= BHALU_BOLT_SEC && localSec < BHALU_BOLT_SEC + 12.8;

  const akashExpression = isHornShockBeat
    ? "shocked"
    : localSec >= BHALU_ARRIVE_SEC && localSec < BHALU_ARRIVE_SEC + 11.5
      ? "shocked"
      : localSec >= BHALU_LICK_START_SEC && localSec < BHALU_BOLT_SEC
        ? "relieved"
        : localSec >= BHALU_BOLT_SEC && localSec < BHALU_BOLT_SEC + 7.5
          ? "shocked"
          : isBhaluEncounter
            ? "sad"
            : "crying";

  const akashGesture = !isKneeling
    ? localSec >= 18.5
      ? "comfortReach"
      : "idle"
    : localSec < 36.2
      ? "coverFace"
      : localSec < 40.5
        ? "plead"
        : localSec < 44.6
          ? "handOnHeart"
          : localSec < CAR_HORN_SEC
            ? "comfortReach" // Reaching toward divider/railing on right
            : isHornShockBeat
              ? "armsOutPanic"
              : localSec < 83.0
                ? "handOnHeart"
                : localSec < BHALU_LICK_START_SEC
                  ? "comfortReach"
                  : isBhaluLicking
                    ? "handOnHeart"
                    : isPostBoltCall
                      ? "comfortReach"
                      : "coverFace";

  const akashTremble =
    localSec < BHALU_ARRIVE_SEC || localSec >= BHALU_BOLT_SEC + 10.0;

  const akashHeadTilt = isBhaluLicking
    ? 15
    : localSec >= BHALU_ARRIVE_SEC && localSec < BHALU_ARRIVE_SEC + 8.0
      ? -6
      : localSec >= 44.6 && localSec < CAR_HORN_SEC
        ? 10
        : isKneeling
          ? 8
          : 5;

  const akashBodyLean = isBhaluLicking
    ? 22
    : isHornShockBeat
      ? -5
      : localSec >= 44.6 && localSec < CAR_HORN_SEC
        ? 16
        : isKneeling
          ? 12
          : 7;

  // Warm spotlight fades in gently when Bhalu brings hope (seg 63..65)
  const warmBhaluGlow = interpolate(
    localSec,
    [BHALU_ARRIVE_SEC - 0.5, BHALU_ARRIVE_SEC + 2.0, BHALU_BOLT_SEC, BHALU_BOLT_SEC + 2.5],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const vignetteStrength = interpolate(warmBhaluGlow, [0, 1], [0.56, 0.38]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      <CameraShotRig
        shots={SCENE5_SHOTS}
        fps={FPS}
        shakeEvents={SCENE5_SHAKE_EVENTS}
      >
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Flyover under heavy storm night */}
          <FlyoverRainBackdrop drizzleMode={false} />

          {/* Rippling rain puddles on muddy footpath */}
          <PuddleRipples
            ripples={[
              { cx: 620, cy: 712, rx: 120, ry: 12, phase: 0.1 },
              { cx: 960, cy: 720, rx: 160, ry: 14, phase: 0.45 },
              { cx: 1360, cy: 714, rx: 108, ry: 11, phase: 0.78 },
            ]}
          />

          {/* Direct ambient primitives (no AmbientSceneLayer to avoid competing StrayDog) */}
          <LampMoths x={960} y={230} radius={54} count={6} opacity={0.62} />
          {currentZoom < 1.75 && (
            <WindLeaves
              count={8}
              color="#334155"
              windStrength={0.9}
              yRange={[380, 685]}
              opacity={0.55}
            />
          )}

          {/* Drenched Akash (wet hair, dripping droplets, loosened tie, shivering) */}
          <AkashCharacter
            x={akashX}
            y={akashGroundY}
            pose={isWalkingIn ? "sideWalk" : isKneeling ? "kneel" : "front"}
            walkPhase={akashWalkPhase}
            isWet={true}
            hasTie={true}
            tieLoosened={true}
            tremble={akashTremble}
            tears={true}
            expression={akashExpression}
            gesture={akashGesture}
            headTilt={akashHeadTilt}
            bodyLean={akashBodyLean}
            lookX={
              isBhaluEncounter || isPostBoltCall
                ? 3
                : localSec >= 44.6 && localSec < CAR_HORN_SEC
                  ? 2
                  : 0
            }
            lookY={isBhaluEncounter ? 3 : 2}
            squashX={
              isHornShockBeat
                ? hornSquash.scaleX
                : isKneeling
                  ? kneelSquash.scaleX
                  : kneelAntic.squashX
            }
            squashY={
              isHornShockBeat
                ? hornSquash.scaleY
                : isKneeling
                  ? kneelSquash.scaleY
                  : kneelAntic.squashY
            }
            followThroughLag={
              isBhaluEncounter ? bhaluArriveFollow : kneelFollow
            }
            rimLightColor={warmBhaluGlow > 0.3 ? "#fbbf24" : "#38bdf8"}
            rimLightOpacity={0.28 + warmBhaluGlow * 0.14}
            mouthOpen={akashMouth}
          />

          {/* Drenched Bhalu arriving silently, licking Akash's tears, then bolting into alley */}
          {isBhaluVisible && (
            <BhaluDog
              x={bhaluX}
              y={PROJECT13_COORDINATES.groundY}
              scale={isBhaluLicking ? 1.08 : 1.02}
              direction={bhaluDirection}
              pose={bhaluPose}
              mood={isBhaluLicking ? "gentle" : isBhaluBolting ? "alert" : "sad"}
              isThin={false}
              isWet={true}
              wagSpeed={isBhaluLicking ? 0.35 : 0.12}
            />
          )}
        </svg>

        {/* Heavy storm rain */}
        <RainOverlay intensity={85} windAngleDeg={16} opacity={0.62} />

        {/* Storm lightning flashes */}
        {LIGHTNING_FRAMES.map((lf) => (
          <LightningFlash key={lf} flashFrame={lf} />
        ))}

        {/* SpeedLines on sudden car horn & Bhalu's lightning dash */}
        <SpeedLines
          startFrame={CAR_HORN_FRAME}
          durationFrames={8}
          direction="left"
          color="#fef08a"
          opacity={0.78}
        />
        <SpeedLines
          startFrame={BHALU_BOLT_FRAME}
          durationFrames={9}
          direction="right"
          color="#bae6fd"
          opacity={0.7}
        />

        {/* Warm dramatic spotlight softening the dark flyover when Bhalu arrives */}
        {warmBhaluGlow > 0.02 && (
          <div style={{ opacity: warmBhaluGlow, pointerEvents: "none" }}>
            <DramaticSpotlight
              xPct={45}
              yPct={54}
              color="rgba(253, 224, 71, 0.24)"
              darkness={0.32}
            />
          </div>
        )}
      </CameraShotRig>

      <CinematicVignette strength={vignetteStrength} />
    </AbsoluteFill>
  );
};
