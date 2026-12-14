import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import {
  AmbientSceneLayer,
  LampMoths,
} from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LAYER_MAP,
  BiscuitPacketProp,
  OfficeDuskCurbBackdrop,
  PROJECT13_COORDINATES,
  RedHeroHondaBike,
} from "../components/Backdrops";
import {
  AkashCharacter,
  BhaluDog,
  GuardCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const OUTLINE = "#0f172a";

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s3Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s3Start).toFixed(3)),
  ...extra,
});

// Key local timings (s3Start = 0)
const PHASE_WALK_START_SEC = Number(
  (SHOT_TIMES.S065.startSec - SCENE_TIMES.s3Start).toFixed(3)
); // 33.125s
const BHALU_DASH_SEC = Number(
  (seg(31).startSec + 2.8 - SCENE_TIMES.s3Start).toFixed(3)
); // ~36.175s
const BHALU_DASH_FRAME = Math.round(BHALU_DASH_SEC * FPS);
const LEAP_IMPACT_SEC = Number(
  (SHOT_TIMES.S067.startSec - SCENE_TIMES.s3Start).toFixed(3)
); // 41.310s
const LEAP_IMPACT_FRAME = Math.round(LEAP_IMPACT_SEC * FPS);
const PHASE_FEED_START_SEC = Number(
  (SHOT_TIMES.S069.startSec - SCENE_TIMES.s3Start).toFixed(3)
); // 48.380s
const BISCUIT_EAT_SEC = Number(
  (SHOT_TIMES.S071.startSec - SCENE_TIMES.s3Start).toFixed(3)
); // 57.810s
const PHASE_CURB_START_SEC = Number(
  (SHOT_TIMES.S072.startSec - SCENE_TIMES.s3Start).toFixed(3)
); // 61.855s
const CHIN_ON_KNEE_SEC = Number(
  (SHOT_TIMES.S073.startSec - SCENE_TIMES.s3Start).toFixed(3)
); // 66.268s
const LICK_START_SEC = Number(
  (SHOT_TIMES.S083.startSec - SCENE_TIMES.s3Start).toFixed(3)
); // 110.385s

const SCENE3_SHOTS: CameraShot[] = [
  // Seg 27 (0..11.150s): Crimson dusk corporate tower & flickering streetlights
  s3Shot("S057", { fromZoom: 1.04, toZoom: 1.12, focusX: 840, focusY: 445 }),
  s3Shot("S058", { fromZoom: 1.24, toZoom: 1.34, focusX: 620, focusY: 475 }),
  s3Shot("S059", { fromZoom: 1.48, toZoom: 1.58, focusX: 630, focusY: 525 }),

  // Seg 28 (11.150..20.055s): Bhalu guarding red bike; Guard waving from gate
  s3Shot("S060", { fromZoom: 1.55, toZoom: 1.66, focusX: 645, focusY: 530 }),
  s3Shot("S061", { fromZoom: 1.44, toZoom: 1.54, focusX: 1380, focusY: 475 }),

  // Seg 29 (20.055..27.915s): Guard teasing Akash about his loyal bodyguard
  s3Shot("S062", { fromZoom: 1.85, toZoom: 1.95, focusX: 1520, focusY: 455 }),
  s3Shot("S063", { fromZoom: 1.45, toZoom: 1.55, focusX: 1380, focusY: 475 }),

  // Seg 30 (27.915..33.125s): Akash smiling warmly ("ও আমার আসল বন্ধু চাচা")
  s3Shot("S064", { fromZoom: 1.82, toZoom: 1.92, focusX: 1240, focusY: 455 }),

  // Seg 31 (33.125..41.310s): Akash walks out with loosened tie; Bhalu sprints to meet him
  s3Shot("S065", { fromZoom: 1.22, toZoom: 1.32, focusX: 1060, focusY: 495 }),
  s3Shot("S066", {
    fromZoom: 1.42,
    toZoom: 1.56,
    focusX: 845,
    focusY: 520,
    handheldIntensity: 0.55,
  }),

  // Seg 32 (41.310..48.380s): Bhalu leaps up with front paws on Akash's waist!
  s3Shot("S067", {
    fromZoom: 1.56,
    toZoom: 1.68,
    focusX: 895,
    focusY: 520,
    handheldIntensity: 0.4,
    shakeEvents: [
      { startFrame: LEAP_IMPACT_FRAME, durationFrames: 9, intensity: 6.5 },
    ],
  }),
  s3Shot("S068", { fromZoom: 1.80, toZoom: 1.90, focusX: 895, focusY: 515 }),

  // Seg 33 (48.380..53.765s): Ear scratch + orange biscuit packet from pocket
  s3Shot("S069", { fromZoom: 1.62, toZoom: 1.74, focusX: 890, focusY: 535 }),

  // Seg 34 (53.765..61.855s): Akash laughs & feeds biscuits to Bhalu
  s3Shot("S070", { fromZoom: 1.84, toZoom: 1.94, focusX: 920, focusY: 495 }),
  s3Shot("S071", { fromZoom: 1.66, toZoom: 1.78, focusX: 875, focusY: 560 }),

  // Seg 35 (61.855..70.680s): Curb sitting + Bhalu resting chin on Akash's knee
  s3Shot("S072", { fromZoom: 1.38, toZoom: 1.48, focusX: 1015, focusY: 535 }),
  s3Shot("S073", { fromZoom: 1.76, toZoom: 1.86, focusX: 1020, focusY: 545 }),

  // Seg 36 (70.680..76.545s): Akash begins opening his heart
  s3Shot("S074", { fromZoom: 1.52, toZoom: 1.60, focusX: 1005, focusY: 520 }),
  s3Shot("S075", { fromZoom: 1.88, toZoom: 1.96, focusX: 960, focusY: 485 }),

  // Seg 37 (76.545..91.215s): Orphan childhood & lonely mess room confession
  s3Shot("S076", { fromZoom: 1.54, toZoom: 1.62, focusX: 1015, focusY: 525 }),
  s3Shot("S077", { fromZoom: 1.90, toZoom: 2.02, focusX: 960, focusY: 485 }),
  s3Shot("S078", { fromZoom: 1.50, toZoom: 1.60, focusX: 1020, focusY: 530 }),

  // Seg 38 (91.215..99.815s): Tight close-up of Bhalu's soulful eyes blinking
  s3Shot("S079", { fromZoom: 1.92, toZoom: 2.04, focusX: 1045, focusY: 555 }),
  s3Shot("S080", { fromZoom: 1.48, toZoom: 1.58, focusX: 1015, focusY: 525 }),

  // Seg 39 (99.815..110.385s): Akash hopeful talking about Nilufar
  s3Shot("S081", { fromZoom: 1.86, toZoom: 1.96, focusX: 960, focusY: 485 }),
  s3Shot("S082", { fromZoom: 1.48, toZoom: 1.56, focusX: 1015, focusY: 525 }),

  // Seg 40 (110.385..121.610s): Bhalu gently licks Akash's hand + wide dusk pull-out
  s3Shot("S083", { fromZoom: 1.84, toZoom: 1.94, focusX: 1025, focusY: 555 }),
  s3Shot("S084", { fromZoom: 1.86, toZoom: 1.96, focusX: 965, focusY: 495 }),
  s3Shot("S085", { fromZoom: 1.45, toZoom: 1.06, focusX: 980, focusY: 500 }),
];

function getCameraZoomAtFrame(shots: CameraShot[], sec: number): number {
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

/** Standalone resting office laptop bag on curb beside Akash (when `hasLaptopBag={false}`) */
const CurbRestingLaptopBag: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={3} rx={30} ry={6.5} fill="rgba(2, 6, 23, 0.34)" />
    <rect
      x={-24}
      y={-46}
      width={48}
      height={46}
      rx={7}
      fill="#334155"
      stroke={OUTLINE}
      strokeWidth={3.6}
    />
    <rect
      x={-24}
      y={-46}
      width={48}
      height={18}
      rx={6}
      fill="#1e293b"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    <path
      d="M -10 -46 Q 0 -60 10 -46"
      fill="none"
      stroke="#0f172a"
      strokeWidth={4.5}
      strokeLinecap="round"
    />
    <rect
      x={-5}
      y={-30}
      width={10}
      height={8}
      rx={2}
      fill="#cbd5e1"
      stroke={OUTLINE}
      strokeWidth={2}
    />
  </g>
);

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE3_SHOTS, localSec);

  const akashMouth = getCharacterMouth("akash", globalSec);
  const guardMouth = getCharacterMouth("guard", globalSec);

  // Mutually exclusive sub-phases (prevent cross-fade ghosting)
  const isPhaseGate = localSec < PHASE_WALK_START_SEC;
  const isPhaseReunion =
    localSec >= PHASE_WALK_START_SEC && localSec < PHASE_FEED_START_SEC;
  const isPhaseFeed =
    localSec >= PHASE_FEED_START_SEC && localSec < PHASE_CURB_START_SEC;
  const isPhaseCurb = localSec >= PHASE_CURB_START_SEC;

  // Phase A (seg 27-30): Akash walks out from gate to x=1240, talks to Guard
  const akashExitX = interpolate(localSec, [8, 17], [1395, 1240], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const akashGateWalking = localSec >= 8 && localSec < 17;

  // Phase B (seg 31-32): Akash walks left toward bike & Bhalu; Bhalu runs & leaps!
  const akashWalkLeftX = interpolate(
    localSec,
    [PHASE_WALK_START_SEC, LEAP_IMPACT_SEC],
    [1240, 920],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    }
  );
  const isAkashWalkingLeft =
    isPhaseReunion && localSec < LEAP_IMPACT_SEC - 0.15;

  const bhaluDashAntic = computeAnticipation(frame, BHALU_DASH_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.15,
  });
  const bhaluDashX = interpolate(
    localSec,
    [BHALU_DASH_SEC, LEAP_IMPACT_SEC],
    [690, 865],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    }
  );
  const isBhaluRunning =
    isPhaseReunion &&
    localSec >= BHALU_DASH_SEC &&
    localSec < LEAP_IMPACT_SEC;
  const isBhaluLeaping = isPhaseReunion && localSec >= LEAP_IMPACT_SEC;

  const leapSquash = computeSquashStretch(frame, LEAP_IMPACT_FRAME, FPS, 0.16);
  const akashLeapReact = computeSquashStretch(
    frame,
    LEAP_IMPACT_FRAME,
    FPS,
    0.07
  );
  const akashLeapFollow = computeFollowThrough(frame, LEAP_IMPACT_FRAME, FPS, {
    delayFrames: 2,
    amplitude: 6,
  });

  // Phase C (seg 33-34): Biscuit packet motion from pocket to Bhalu
  const biscuitReveal = interpolate(
    localSec,
    [PHASE_FEED_START_SEC + 1.2, PHASE_FEED_START_SEC + 3.2],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const packetX = interpolate(biscuitReveal, [0, 1], [938, 882]);
  const packetY = interpolate(biscuitReveal, [0, 1], [592, 608]);
  const isBhaluEating = isPhaseFeed && localSec >= BISCUIT_EAT_SEC;

  // Phase D (seg 35-40): Curb emotional acting rotation
  const curbGesture =
    localSec < CHIN_ON_KNEE_SEC
      ? ("comfortReach" as const)
      : localSec >= 70.68 && localSec < 86.325
        ? ("idle" as const)
        : localSec >= 86.325 && localSec < 99.815
          ? ("comfortReach" as const)
          : localSec >= 99.815 && localSec < LICK_START_SEC
            ? ("idle" as const)
            : ("comfortReach" as const);

  const curbExpression =
    localSec < 70.68
      ? ("gentle" as const)
      : localSec < 99.815
        ? ("sad" as const)
        : localSec < LICK_START_SEC
          ? ("gentle" as const)
          : ("relieved" as const);

  const curbHeadTilt =
    localSec >= 73.6 && localSec < 99.815
      ? 6
      : localSec >= LICK_START_SEC
        ? 4
        : 0;

  const bhaluCurbMood =
    localSec >= 91.215 && localSec < 99.815 ? ("sad" as const) : ("gentle" as const);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1e1b4b", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE3_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Crimson Dusk Office Exterior & Sidewalk Curb */}
          <OfficeDuskCurbBackdrop />

          {/* 2. Living Dusk Atmosphere (mood="tense" suppresses background StrayDog) */}
          <AmbientSceneLayer
            {...AMBIENT_LAYER_MAP.scene3}
            cameraZoom={currentZoom}
            fps={FPS}
          />
          <LampMoths x={1460} y={265} />

          {/* 3. Hero Red Hero Honda Bike Parked on Asphalt */}
          <RedHeroHondaBike
            x={PROJECT13_COORDINATES.s3BikeParkedPos.x}
            y={PROJECT13_COORDINATES.s3BikeParkedPos.y}
            kickstand={true}
            headlightOn={false}
          />

          {/* 4. Phase A: Gate Chatter with Darowan Chacha & Vigilant Bhalu */}
          {isPhaseGate && (
            <g>
              <BhaluDog
                x={690}
                y={695}
                direction={1}
                pose="sit"
                mood="alert"
                isThin={false}
              />

              <GuardCharacter
                x={1520}
                y={groundYFor("guard")}
                flipX={true}
                lookX={-3}
                expression={localSec >= 20 ? "relieved" : "gentle"}
                gesture={
                  localSec >= 15.6 && localSec < 27.9
                    ? localSec < 23.9
                      ? "waveOff"
                      : "comfortReach"
                    : "idle"
                }
                bodyLean={-3}
                mouthOpen={guardMouth}
              />

              <AkashCharacter
                x={akashExitX}
                y={groundYFor("akash")}
                pose={akashGateWalking ? "sideWalk" : "front"}
                flip={akashGateWalking}
                walkPhase={akashGateWalking ? frame * 0.28 : 0}
                hasTie={true}
                tieLoosened={true}
                hasLaptopBag={true}
                lookX={akashGateWalking ? -2 : 3}
                expression={localSec >= 27.9 ? "relieved" : "gentle"}
                gesture={localSec >= 27.9 ? "handOnHeart" : "idle"}
                bodyLean={2}
                mouthOpen={akashMouth}
              />
            </g>
          )}

          {/* 5. Phase B: Joyful Dash & Leap-Hug Physical Contact */}
          {isPhaseReunion && (
            <g>
              {/* Guard waving warmly in background until Akash reaches Bhalu */}
              {localSec < 38.5 && (
                <GuardCharacter
                  x={1520}
                  y={groundYFor("guard")}
                  flipX={true}
                  lookX={-3}
                  expression="gentle"
                  gesture="waveOff"
                />
              )}

              {/* Akash walking left, then catching Bhalu's leap-hug */}
              <AkashCharacter
                x={isAkashWalkingLeft ? akashWalkLeftX : 920}
                y={groundYFor("akash")}
                pose={isAkashWalkingLeft ? "sideWalk" : "front"}
                flip={true}
                walkPhase={isAkashWalkingLeft ? frame * 0.3 : 0}
                hasTie={true}
                tieLoosened={true}
                hasLaptopBag={true}
                lookX={3}
                lookY={isBhaluLeaping ? 2 : 0}
                expression={isBhaluLeaping ? "relieved" : "gentle"}
                gesture={isBhaluLeaping ? "holdHandRight" : "idle"}
                bodyLean={isBhaluLeaping ? 8 : 0}
                squashX={isBhaluLeaping ? akashLeapReact.scaleX : 1}
                squashY={isBhaluLeaping ? akashLeapReact.scaleY : 1}
                followThroughLag={isBhaluLeaping ? akashLeapFollow : 0}
                mouthOpen={akashMouth}
              />

              {/* Bhalu anticipation -> bounding run -> leapHug onto Akash's waist */}
              {!isBhaluRunning && !isBhaluLeaping && (
                <g
                  transform={`translate(690, 695) scale(${bhaluDashAntic.squashX}, ${bhaluDashAntic.squashY}) translate(-690, -695)`}
                >
                  <BhaluDog
                    x={690 + bhaluDashAntic.offset}
                    y={695}
                    direction={1}
                    pose={bhaluDashAntic.phase === "windup" ? "crouch" : "sit"}
                    mood="happy"
                    isThin={false}
                  />
                </g>
              )}

              {isBhaluRunning && (
                <BhaluDog
                  x={bhaluDashX}
                  y={695}
                  direction={1}
                  pose="run"
                  mood="happy"
                  isThin={false}
                />
              )}

              {isBhaluLeaping && (
                <g
                  transform={`translate(865, 695) scale(${leapSquash.scaleX}, ${leapSquash.scaleY}) translate(-865, -695)`}
                >
                  <BhaluDog
                    x={865}
                    y={695}
                    direction={1}
                    pose="leapHug"
                    mood="happy"
                    isThin={false}
                  />
                </g>
              )}
            </g>
          )}

          {/* 6. Phase C: Ear Scratching & Biscuit Packet Feeding */}
          {isPhaseFeed && (
            <g>
              {/* Two golden biscuits on ground when feeding */}
              {isBhaluEating && (
                <g>
                  <ellipse
                    cx={886}
                    cy={692}
                    rx={10}
                    ry={5}
                    fill="#d97706"
                    stroke={OUTLINE}
                    strokeWidth={2.2}
                  />
                  <ellipse
                    cx={904}
                    cy={693}
                    rx={10}
                    ry={5}
                    fill="#b45309"
                    stroke={OUTLINE}
                    strokeWidth={2.2}
                  />
                </g>
              )}

              <BhaluDog
                x={835}
                y={695}
                direction={1}
                pose={isBhaluEating ? "eat" : "sit"}
                mood="happy"
                isThin={false}
              />

              <AkashCharacter
                x={905}
                y={groundYFor("akash")}
                pose="kneel"
                flip={true}
                hasTie={true}
                tieLoosened={true}
                hasLaptopBag={true}
                lookX={3}
                lookY={2}
                expression="relieved"
                gesture="holdHandRight"
                bodyLean={18}
                mouthOpen={akashMouth}
              />

              {biscuitReveal > 0.05 && (
                <BiscuitPacketProp
                  x={packetX}
                  y={packetY}
                  scale={0.82}
                  rotation={-16}
                />
              )}
            </g>
          )}

          {/* 7. Phase D: Curb Sitting, Chin-on-Knee & Hand Lick */}
          {isPhaseCurb && (
            <g>
              {/* Laptop bag set down beside Akash on curb */}
              <CurbRestingLaptopBag
                x={888}
                y={PROJECT13_COORDINATES.s3CurbTopY}
              />

              <AkashCharacter
                seatedCurb={true}
                x={PROJECT13_COORDINATES.s3AkashCurbSeatPos.x}
                y={PROJECT13_COORDINATES.s3CurbTopY}
                hasTie={true}
                tieLoosened={true}
                hasLaptopBag={false}
                expression={curbExpression}
                gesture={curbGesture}
                headTilt={curbHeadTilt}
                bodyLean={localSec >= LICK_START_SEC ? 8 : 2}
                lookX={2}
                lookY={localSec >= 73.6 ? 2 : 1}
                mouthOpen={akashMouth}
              />

              {localSec >= CHIN_ON_KNEE_SEC && localSec < LICK_START_SEC && (
                <BhaluDog
                  x={1052}
                  y={PROJECT13_COORDINATES.s3CurbEdgeY}
                  direction={-1}
                  pose="chinOnKnee"
                  headTilt={-6}
                  mood={bhaluCurbMood}
                  isThin={false}
                />
              )}

              {localSec < CHIN_ON_KNEE_SEC && (
                <BhaluDog
                  x={1085}
                  y={PROJECT13_COORDINATES.s3CurbTopY}
                  direction={-1}
                  pose="sit"
                  mood="happy"
                  isThin={false}
                />
              )}

              {localSec >= LICK_START_SEC && (
                <BhaluDog
                  x={1068}
                  y={688}
                  direction={-1}
                  pose="lick"
                  mood="gentle"
                  isThin={false}
                />
              )}
            </g>
          )}
        </svg>

        {/* Speed Lines on Bhalu's joyful dash */}
        <SpeedLines
          startFrame={BHALU_DASH_FRAME}
          durationFrames={7}
          direction="right"
          color="#fef3c7"
          opacity={0.62}
        />

        {/* Warm Crimson Dusk Dust Motes */}
        <DustMotes count={22} color="#fed7aa" />
      </CameraShotRig>

      {/* Atmospheric Dusk Vignette */}
      <CinematicVignette strength={0.24} />
    </AbsoluteFill>
  );
};
