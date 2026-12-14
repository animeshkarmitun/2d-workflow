import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CameraRig,
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BasementPitBackdrop,
  PROJECT10_AMBIENT_MAP,
  PROJECT10_COORDINATES,
  VillageBrickHomeBackdrop,
} from "../components/Backdrops";
import {
  KaderCharacter,
  MatiurCharacter,
  ShimulCharacter,
  SufiyaCharacter,
  SumonCharacter,
  groundYFor,
} from "../components/Cast";
import {
  CrackedPhoneProp,
  FallingRockProp,
  HandheldPhoneFrame,
  MudSplash,
  ShatteredCupPieces,
  TeacupProp,
  VideoCallSplitLayout,
} from "../components/StoryProps";
import {
  FPS,
  GLOBAL_VOICE_SEGMENTS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s5Start;
const SCENE_END = SCENE_TIMES.s5End;
const OUTLINE = "#0f172a";

const seg = (idx: number) => GLOBAL_VOICE_SEGMENTS[idx];
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

interface ShotSpec {
  fromZoom: number;
  toZoom: number;
  focusX: number;
  focusY: number;
  handheldIntensity?: number;
  shakeEvents?: ShakeEvent[];
}

function buildSceneShots(
  resolveShotSpec: (globalMidSec: number, idx: number) => ShotSpec
): CameraShot[] {
  const keys = Object.keys(SHOT_TIMES).filter((k) => {
    const t = SHOT_TIMES[k];
    const mid = (t.startSec + t.endSec) / 2;
    return mid >= SCENE_START && mid <= SCENE_END;
  });

  return keys.map((key, idx) => {
    const span = SHOT_TIMES[key];
    const globalMid = (span.startSec + span.endSec) / 2;
    const spec = resolveShotSpec(globalMid, idx);
    return {
      startSec: Number((span.startSec - SCENE_START).toFixed(3)),
      endSec: Number((span.endSec - SCENE_START).toFixed(3)),
      fromZoom: spec.fromZoom,
      toZoom: spec.toZoom,
      focusX: spec.focusX,
      focusY: spec.focusY,
      handheldIntensity: spec.handheldIntensity,
      shakeEvents: spec.shakeEvents,
    };
  });
}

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

/** Heavy rusty iron pipe gripped by Sumon inside the basement trench */
const IronPipeProp: React.FC<{
  x: number;
  y: number;
  rot?: number;
}> = ({ x, y, rot = -10 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot})`}>
    <rect
      x={-110}
      y={-12}
      width={220}
      height={24}
      rx={6}
      fill="#7c2d12"
      stroke={OUTLINE}
      strokeWidth={4}
    />
    <rect x={-96} y={-7} width={192} height={6} rx={3} fill="#b45309" opacity={0.6} />
    <rect
      x={-116}
      y={-16}
      width={16}
      height={32}
      rx={3}
      fill="#451a03"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    <rect
      x={100}
      y={-16}
      width={16}
      height={32}
      rx={3}
      fill="#451a03"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
  </g>
);

/** Waist-deep translucent muddy water foreground overlay covering trench legs */
const MuddyTrenchForeground: React.FC<{ frame: number }> = ({ frame }) => {
  const rippleShift = (frame * 2.1) % 90;
  return (
    <g>
      <rect
        x={0}
        y={585}
        width={1920}
        height={110}
        fill="#451a03"
        opacity={0.74}
      />
      <g stroke="#92400e" strokeWidth={3} opacity={0.65}>
        {[220, 560, 890, 1220, 1550].map((rx, i) => (
          <path
            key={i}
            d={`M ${rx + rippleShift * 0.4} ${608 + (i % 2) * 28} Q ${rx + 55 + rippleShift * 0.4} ${598 + (i % 2) * 28}, ${rx + 110 + rippleShift * 0.4} ${608 + (i % 2) * 28}`}
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>
    </g>
  );
};

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const sumonMouth = getCharacterMouth("sumon", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);
  const matiurMouth = getCharacterMouth("matiur", globalSec);
  const sufiyaMouth = getCharacterMouth("sufiya", globalSec);
  const shimulMouth = getCharacterMouth("shimul", globalSec);

  // Beat timestamps (global seconds)
  const p1End = 431.55; // end seg 44 (Kader opens call)
  const p2End = 444.69; // end seg 46 (Verandah shock)
  const p3SplitStart = 457.1; // start seg 48 (Kader greets over live split)
  const p3End = 464.31; // end seg 48
  const p4End = 481.05; // end seg 50 (Cup shatter & Sufiya cries)
  const p5End = 499.08; // end seg 51 (Kader explains shifts & back injury)
  const p6End = 512.66; // end seg 53 (Rock slide, kneel, whistle, stand)
  const p7SplitStart = 520.34; // start seg 55 (Kader speaks firmly)
  const p7End = 533.01; // end seg 55

  // Impact & action timestamps
  const shimulJoltSec = seg(46).startSec; // 439.25
  const cupSlipStartSec = seg(49).endSec - 1.9; // 470.5
  const cupShatterSec = seg(49).endSec - 1.2; // 471.2
  const rockStartSec = seg(52).startSec + 1.2; // 500.53
  const rockImpactSec = seg(52).endSec - 0.8; // 503.33
  const sumonLeapSec = seg(52).endSec - 1.4; // 502.73
  const sumonKneelSec = rockImpactSec + 0.1; // ~503.43 immediate knee-hit reaction
  const whistleSec = seg(53).startSec + 2.4; // 506.83
  const sumonStandSec = seg(53).startSec + 4.1; // 508.53
  const phoneSlipStartSec = seg(56).startSec + 0.9; // 534.16
  const phoneImpactSec = seg(56).startSec + 1.6; // 534.86
  const shimulKneelSec = seg(56).startSec + 2.4; // 535.66

  const shimulJoltFrame = toLocalFrame(shimulJoltSec);
  const cupShatterFrame = toLocalFrame(cupShatterSec);
  const rockImpactFrame = toLocalFrame(rockImpactSec);
  const sumonLeapFrame = toLocalFrame(sumonLeapSec);
  const sumonKneelFrame = toLocalFrame(sumonKneelSec);
  const whistleFrame = toLocalFrame(whistleSec);
  const sumonStandFrame = toLocalFrame(sumonStandSec);
  const phoneImpactFrame = toLocalFrame(phoneImpactSec);
  const shimulKneelFrame = toLocalFrame(shimulKneelSec);

  const shots = React.useMemo(
    () =>
      buildSceneShots((midSec, idx) => {
        // Phase 1: Kader behind pillar opening live video call
        if (midSec < p1End) {
          if (midSec < 423.0) {
            return {
              fromZoom: 1.04,
              toZoom: 1.15,
              focusX: 860,
              focusY: 465,
              handheldIntensity: 1.4,
            };
          }
          if (midSec < 427.5) {
            return {
              fromZoom: 1.48,
              toZoom: 1.62,
              focusX: 350,
              focusY: 470,
              handheldIntensity: 1.8,
            };
          }
          return {
            fromZoom: 1.85,
            toZoom: 1.98,
            focusX: 340,
            focusY: 445,
            handheldIntensity: 1.2,
          };
        }
        // Phase 2: Verandah startled by noise
        if (midSec < p2End) {
          if (midSec < seg(46).startSec) {
            return idx % 2 === 0
              ? { fromZoom: 1.24, toZoom: 1.38, focusX: 780, focusY: 475 }
              : { fromZoom: 1.5, toZoom: 1.64, focusX: 920, focusY: 465 };
          }
          return {
            fromZoom: 1.88,
            toZoom: 2.02,
            focusX: 1020,
            focusY: 445,
            shakeEvents: [
              { startFrame: shimulJoltFrame, durationFrames: 8, intensity: 6 },
            ],
          };
        }
        // Phase 3: Pan onto muddy Sumon in trench, then Kader greets over split
        if (midSec < p3SplitStart) {
          if (midSec < 450.0) {
            return {
              fromZoom: 1.45,
              toZoom: 1.66,
              focusX: 940,
              focusY: 475,
              handheldIntensity: 2.4,
            };
          }
          return {
            fromZoom: 1.86,
            toZoom: 2.02,
            focusX: 940,
            focusY: 438,
            handheldIntensity: 1.8,
          };
        }
        if (midSec < p3End) {
          return { fromZoom: 1.02, toZoom: 1.08, focusX: 960, focusY: 540 };
        }
        // Phase 4: Matiur shocked, Sufiya drops teacup & cries
        if (midSec < p4End) {
          if (midSec < 469.0) {
            return { fromZoom: 1.86, toZoom: 1.98, focusX: 710, focusY: 440 };
          }
          if (midSec < 473.0) {
            return {
              fromZoom: 1.54,
              toZoom: 1.72,
              focusX: 575,
              focusY: 515,
              shakeEvents: [
                { startFrame: cupShatterFrame, durationFrames: 10, intensity: 9 },
              ],
            };
          }
          return idx % 2 === 0
            ? { fromZoom: 1.9, toZoom: 2.05, focusX: 520, focusY: 440 }
            : { fromZoom: 1.48, toZoom: 1.6, focusX: 625, focusY: 465 };
        }
        // Phase 5: Split call with tight basement cut as Kader explains shifts
        if (midSec < p5End) {
          if (midSec > 489.5 && midSec < 494.5) {
            return {
              fromZoom: 1.62,
              toZoom: 1.82,
              focusX: 940,
              focusY: 455,
              handheldIntensity: 1.6,
            };
          }
          return { fromZoom: 1.02, toZoom: 1.08, focusX: 960, focusY: 540 };
        }
        // Phase 6: Falling rock + Sumon leap/kneel/whistle/stand
        if (midSec < p6End) {
          if (midSec < 504.2) {
            return {
              fromZoom: 1.32,
              toZoom: 1.54,
              focusX: 890,
              focusY: 470,
              handheldIntensity: 2.8,
              shakeEvents: [
                {
                  startFrame: rockImpactFrame,
                  durationFrames: 12,
                  intensity: 14,
                },
              ],
            };
          }
          if (midSec < 508.2) {
            return {
              fromZoom: 1.86,
              toZoom: 2.0,
              focusX: 790,
              focusY: 500,
              handheldIntensity: 1.8,
            };
          }
          return {
            fromZoom: 1.48,
            toZoom: 1.65,
            focusX: 810,
            focusY: 465,
            handheldIntensity: 1.5,
          };
        }
        // Phase 7: Matiur weeps, then Kader speaks firmly
        if (midSec < p7SplitStart) {
          return idx % 2 === 0
            ? { fromZoom: 1.88, toZoom: 2.04, focusX: 710, focusY: 440 }
            : { fromZoom: 1.5, toZoom: 1.62, focusX: 630, focusY: 465 };
        }
        if (midSec < p7End) {
          if (midSec > 526.5) {
            return {
              fromZoom: 1.85,
              toZoom: 1.96,
              focusX: 300,
              focusY: 445,
              handheldIntensity: 1.2,
            };
          }
          return { fromZoom: 1.02, toZoom: 1.08, focusX: 960, focusY: 540 };
        }
        // Phase 8: Phone drops & Shimul collapses to knees weeping
        if (midSec < 537.0) {
          return {
            fromZoom: 1.52,
            toZoom: 1.74,
            focusX: 995,
            focusY: 505,
            shakeEvents: [
              { startFrame: phoneImpactFrame, durationFrames: 8, intensity: 10 },
            ],
          };
        }
        if (midSec < 542.5) {
          return { fromZoom: 1.38, toZoom: 1.48, focusX: 865, focusY: 495 };
        }
        if (midSec < 547.0) {
          return { fromZoom: 1.92, toZoom: 2.06, focusX: 1020, focusY: 475 };
        }
        return { fromZoom: 1.72, toZoom: 1.54, focusX: 940, focusY: 490 };
      }),
    [cupShatterFrame, phoneImpactFrame, rockImpactFrame, shimulJoltFrame]
  );

  const currentZoom = computeActiveZoom(shots, localSec);

  // Sumon position & pose across basement phases
  const sumonYBase = groundYFor("sumon", PROJECT10_COORDINATES.groundY);
  const sumonLeapAnt = computeAnticipation(frame, sumonLeapFrame, FPS, {
    windupFrames: 7,
    windupAmount: 18,
    squashAmount: 0.14,
  });
  const sumonKneelSq = computeSquashStretch(frame, sumonKneelFrame, FPS, 0.15);
  const sumonStandSq = computeSquashStretch(frame, sumonStandFrame, FPS, 0.12);
  const sumonFollow = computeFollowThrough(frame, sumonKneelFrame, FPS, {
    amplitude: 8,
  });

  const sumonIsKneeling =
    globalSec >= sumonKneelSec && globalSec < sumonStandSec;
  const sumonWipingTears =
    globalSec >= whistleSec && globalSec < whistleSec + 1.3;

  const sumonX = (() => {
    if (globalSec < sumonLeapSec) {
      return PROJECT10_COORDINATES.sumonPitPos.x + sumonLeapAnt.offset * 0.6;
    }
    const leapT = interpolate(
      globalSec,
      [sumonLeapSec, sumonLeapSec + 0.85],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    return interpolate(leapT, [0, 1], [940, 790]);
  })();

  const sumonJumpArcY =
    globalSec >= sumonLeapSec && globalSec < sumonLeapSec + 0.85
      ? computeArcPosition(
          (globalSec - sumonLeapSec) / 0.85,
          { x: 0, y: 0 },
          { x: 0, y: 0 },
          46
        ).y
      : 0;

  const sumonSquashX =
    globalSec >= sumonStandSec
      ? sumonStandSq.scaleX
      : globalSec >= sumonKneelSec
        ? sumonKneelSq.scaleX
        : sumonLeapAnt.squashX;
  const sumonSquashY =
    globalSec >= sumonStandSec
      ? sumonStandSq.scaleY
      : globalSec >= sumonKneelSec
        ? sumonKneelSq.scaleY
        : sumonLeapAnt.squashY;

  // Falling rock trajectory & mud splash
  const rockProgress = interpolate(
    globalSec,
    [rockStartSec, rockImpactSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const rockPos = computeArcPosition(
    rockProgress,
    { x: 980, y: 120 },
    { x: 845, y: 615 },
    28
  );
  const rockLanded = globalSec >= rockImpactSec;
  const mudSplashProgress = interpolate(
    globalSec,
    [rockImpactSec, rockImpactSec + 0.9],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Teacup slip & shatter state
  const cupBroken = globalSec >= cupShatterSec;
  const cupSlipT = interpolate(
    globalSec,
    [cupSlipStartSec, cupShatterSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const cupArc = computeArcPosition(
    cupSlipT,
    { x: 624, y: 516 },
    { x: 615, y: 675 },
    18
  );

  // Shimul phone drop & kneel state
  const phoneDropped = globalSec >= phoneImpactSec;
  const phoneSlipT = interpolate(
    globalSec,
    [phoneSlipStartSec, phoneImpactSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const phoneArc = computeArcPosition(
    phoneSlipT,
    { x: 920, y: 505 },
    { x: 965, y: 675 },
    14
  );
  const shimulAnt = computeAnticipation(frame, shimulKneelFrame, FPS, {
    windupFrames: 6,
    windupAmount: 10,
    squashAmount: 0.14,
  });
  const shimulKneelSq = computeSquashStretch(frame, shimulKneelFrame, FPS, 0.16);
  const shimulJoltSq = computeSquashStretch(frame, shimulJoltFrame, FPS, 0.12);
  const shimulIsKneeling = globalSec >= shimulKneelSec;

  // Mutually exclusive visual mode selection (zero cross-fade ghosting)
  const mode: "basement" | "verandah" | "split" = (() => {
    if (globalSec < p1End) return "basement";
    if (globalSec < p2End) return "verandah";
    if (globalSec < p3SplitStart) return "basement";
    if (globalSec < p3End) return "split";
    if (globalSec < p4End) return "verandah";
    if (globalSec < p5End) {
      if (globalSec > 489.5 && globalSec < 494.5) return "basement";
      return "split";
    }
    if (globalSec < p6End) return "basement";
    if (globalSec < p7SplitStart) return "verandah";
    if (globalSec < p7End) {
      if (globalSec > 526.5) return "basement";
      return "split";
    }
    return "verandah";
  })();

  const renderBasementActors = (inSplit = false) => {
    const kaderY = groundYFor("kader", PROJECT10_COORDINATES.groundY);
    const showRock = globalSec >= rockStartSec && globalSec < p6End;
    const sumonHoldingPipe = !sumonIsKneeling && !sumonWipingTears;

    return (
      <>
        <BasementPitBackdrop showSparks={true} />
        {PROJECT10_AMBIENT_MAP.scene5Left.enableAmbient && (
          <AmbientSceneLayer
            setting={PROJECT10_AMBIENT_MAP.scene5Left.setting}
            mood={PROJECT10_AMBIENT_MAP.scene5Left.mood}
            wallY={PROJECT10_AMBIENT_MAP.scene5Left.wallY}
            groundY={PROJECT10_AMBIENT_MAP.scene5Left.groundY}
            lampPos={PROJECT10_AMBIENT_MAP.scene5Left.lampPos}
            steamPos={PROJECT10_AMBIENT_MAP.scene5Left.steamPos}
            fanPos={PROJECT10_AMBIENT_MAP.scene5Left.fanPos}
            cameraZoom={currentZoom}
            fps={FPS}
          />
        )}

        {/* Kader behind pillar / peeking with phone */}
        <KaderCharacter
          variant="workVest"
          x={inSplit ? 645 : 300}
          y={kaderY}
          lookX={3}
          expression="sad"
          gesture={
            globalSec < p1End
              ? "comfortReach"
              : inSplit
                ? "plead"
                : "handOnHeart"
          }
          bodyLean={inSplit ? 4 : 6}
          headTilt={globalSec >= p7SplitStart ? -4 : 3}
          mouthOpen={kaderMouth}
          rimLightColor="#f59e0b"
          rimLightOpacity={0.35}
        />
        {!inSplit && (
          <CrackedPhoneProp
            x={392}
            y={522}
            scale={0.85}
            rot={-14}
            screenOn={true}
          />
        )}

        {/* Sumon standing or kneeling inside muddy water trench */}
        <SumonCharacter
          variant="muddyTorn"
          batteredHelmet={true}
          tiredEyes={true}
          x={sumonX}
          y={sumonYBase + sumonJumpArcY}
          pose={sumonIsKneeling ? "kneel" : "front"}
          expression={
            sumonIsKneeling
              ? globalSec >= whistleSec - 1.2
                ? "crying"
                : "sick"
              : globalSec >= p6End
                ? "crying"
                : "sick"
          }
          gesture={
            sumonWipingTears
              ? "coverFace"
              : sumonIsKneeling
                ? "handOnHeart"
                : "plead"
          }
          tears={globalSec >= sumonKneelSec + 1.0}
          sweatDrop={true}
          tremble={globalSec >= rockStartSec && globalSec < sumonStandSec}
          headTilt={sumonIsKneeling ? 12 : 4}
          bodyLean={sumonIsKneeling ? 10 : -4}
          squashX={sumonSquashX}
          squashY={sumonSquashY}
          followThroughLag={sumonFollow}
          lookX={-2}
          mouthOpen={sumonMouth}
          rimLightColor="#f59e0b"
          rimLightOpacity={0.38}
        />

        {sumonHoldingPipe && (
          <IronPipeProp
            x={sumonX + 8}
            y={sumonYBase + sumonJumpArcY + 26}
            rot={-8}
          />
        )}

        {/* Falling rock settles behind muddy water trench */}
        {showRock && (
          <FallingRockProp
            x={rockLanded ? 845 : rockPos.x}
            y={rockLanded ? 615 : rockPos.y}
            scale={1.08}
            rot={rockLanded ? 24 : rockProgress * 110}
            showMotionStreaks={!rockLanded}
          />
        )}

        {/* Translucent muddy trench water covering Sumon's waist/legs & fallen rock */}
        <MuddyTrenchForeground frame={frame} />

        {/* Mud splash erupts above waterline */}
        {showRock && rockLanded && mudSplashProgress < 1 && (
          <MudSplash
            x={845}
            y={585}
            scale={1.25}
            progress={mudSplashProgress}
          />
        )}
      </>
    );
  };

  const renderVerandahActors = (inSplit = false) => {
    const verandahGround = PROJECT10_COORDINATES.verandahFloorY;
    const matiurY = groundYFor("matiur", verandahGround);
    const sufiyaY = groundYFor("sufiya", verandahGround);
    const shimulY = groundYFor("shimul", verandahGround);

    const sufiyaHasCup = globalSec < cupSlipStartSec;
    const sufiyaShocked = globalSec >= 466.0;
    const sufiyaCrying = globalSec >= cupShatterSec;

    const matiurShocked = globalSec >= 464.5;
    const matiurCrying = globalSec >= seg(54).startSec;

    const shimulJolted = globalSec >= shimulJoltSec && globalSec < p3End;
    const shimulHasPhone = globalSec < phoneSlipStartSec;

    return (
      <>
        <VillageBrickHomeBackdrop timeOfDay="morning" />
        <AmbientSceneLayer
          setting={PROJECT10_AMBIENT_MAP.scene5Right.setting}
          mood={PROJECT10_AMBIENT_MAP.scene5Right.mood}
          wallY={PROJECT10_AMBIENT_MAP.scene5Right.wallY}
          groundY={PROJECT10_AMBIENT_MAP.scene5Right.groundY}
          lampPos={PROJECT10_AMBIENT_MAP.scene5Right.lampPos}
          steamPos={PROJECT10_AMBIENT_MAP.scene5Right.steamPos}
          fanPos={PROJECT10_AMBIENT_MAP.scene5Right.fanPos}
          scatterAtFrames={[
            cupShatterFrame,
            phoneImpactFrame,
            shimulJoltFrame,
          ].filter((f) => f >= 0)}
          cameraZoom={inSplit ? 1.0 : currentZoom}
          fps={FPS}
        />

        {/* Sufiya (screen left, looking right) */}
        <SufiyaCharacter
          x={520}
          y={sufiyaY}
          lookX={3}
          expression={
            sufiyaCrying ? "crying" : sufiyaShocked ? "scared" : "gentle"
          }
          gesture={
            sufiyaCrying
              ? "handOnHeart"
              : sufiyaHasCup
                ? "comfortReach"
                : "plead"
          }
          tears={sufiyaCrying}
          tremble={sufiyaShocked && !sufiyaCrying}
          bodyLean={sufiyaCrying ? 5 : 2}
          headTilt={sufiyaCrying ? -6 : 2}
          mouthOpen={sufiyaMouth}
        />

        {/* Teacup: in Sufiya's hand, slipping in arc, or shattered on floor */}
        {sufiyaHasCup && (
          <TeacupProp x={624} y={516} scale={0.95} steaming={true} />
        )}
        {!sufiyaHasCup && !cupBroken && (
          <TeacupProp
            x={cupArc.x}
            y={cupArc.y}
            scale={0.95}
            rot={cupSlipT * 68}
            steaming={false}
          />
        )}
        {cupBroken && <ShatteredCupPieces x={615} y={672} scale={1.12} />}

        {/* Matiur (center-left, looking right — distinct posture from Sufiya & Shimul) */}
        <MatiurCharacter
          x={710}
          y={matiurY}
          lookX={3}
          expression={
            matiurCrying ? "crying" : matiurShocked ? "shocked" : "neutral"
          }
          gesture={
            matiurCrying
              ? "plead"
              : matiurShocked
                ? "armsOutPanic"
                : "idle"
          }
          tears={matiurCrying}
          tremble={matiurShocked}
          bodyLean={matiurCrying ? 6 : 3}
          headTilt={matiurCrying ? 8 : 0}
          mouthOpen={matiurMouth}
        />

        {/* Shimul (screen right, flipped looking left) */}
        <ShimulCharacter
          x={1020}
          y={shimulY}
          flip
          lookX={-3}
          pose={shimulIsKneeling ? "kneel" : "front"}
          expression={
            shimulIsKneeling
              ? "crying"
              : shimulJolted
                ? "shocked"
                : globalSec >= 464
                  ? "scared"
                  : "neutral"
          }
          gesture={
            shimulIsKneeling
              ? "coverFace"
              : shimulJolted
                ? "handsOnHead"
                : shimulHasPhone
                  ? "comfortReach"
                  : "plead"
          }
          tears={shimulIsKneeling}
          tremble={shimulIsKneeling || shimulJolted}
          sweatDrop={shimulJolted}
          bodyLean={shimulIsKneeling ? 8 : shimulJolted ? -6 : -2}
          headTilt={shimulIsKneeling ? 10 : -4}
          squashX={
            shimulIsKneeling
              ? shimulKneelSq.scaleX
              : shimulJolted
                ? shimulJoltSq.scaleX
                : shimulAnt.squashX
          }
          squashY={
            shimulIsKneeling
              ? shimulKneelSq.scaleY
              : shimulJolted
                ? shimulJoltSq.scaleY
                : shimulAnt.squashY
          }
          mouthOpen={shimulMouth}
        />

        {/* Phone held by Shimul, slipping, or cracked on verandah floor */}
        {shimulHasPhone && !shimulJolted && (
          <CrackedPhoneProp
            x={920}
            y={505}
            scale={0.82}
            rot={10}
            screenOn={true}
          />
        )}
        {!shimulHasPhone && !phoneDropped && (
          <CrackedPhoneProp
            x={phoneArc.x}
            y={phoneArc.y}
            scale={0.85}
            rot={10 + phoneSlipT * 70}
            screenOn={true}
          />
        )}
        {phoneDropped && (
          <CrackedPhoneProp
            x={965}
            y={672}
            scale={0.92}
            rot={80}
            screenOn={true}
            showShadow={true}
          />
        )}
      </>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      {mode === "split" ? (
        <VideoCallSplitLayout
          leftLabel="পাতালপুরী বেসমেন্ট (লাইভ)"
          rightLabel="দেশের বাড়ির বারান্দা"
          statusLabel="ভিডিও কল"
          isLive={true}
          leftPanel={
            <CameraRig zoom={1.06} handheldIntensity={1.4}>
              <svg
                width={956}
                height={1080}
                viewBox="460 0 956 1080"
                style={{ display: "block" }}
              >
                {renderBasementActors(true)}
              </svg>
              <DustMotes count={18} color="#fde68a" />
              <DramaticSpotlight
                xPct={52}
                yPct={44}
                color="rgba(254, 240, 138, 0.16)"
                darkness={0.55}
              />
            </CameraRig>
          }
          rightPanel={
            <svg
              width={956}
              height={1080}
              viewBox="330 0 956 1080"
              style={{ display: "block" }}
            >
              {renderVerandahActors(true)}
            </svg>
          }
        />
      ) : (
        <CameraShotRig shots={shots} fps={FPS}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ display: "block" }}
          >
            {mode === "basement"
              ? renderBasementActors(false)
              : renderVerandahActors(false)}
          </svg>

          {mode === "basement" && (
            <>
              <DustMotes count={28} color="#fde68a" />
              <DramaticSpotlight
                xPct={50}
                yPct={46}
                color="rgba(254, 240, 138, 0.14)"
                darkness={0.56}
              />
            </>
          )}
          {mode === "verandah" && (
            <>
              <DustMotes count={16} color="#fef3c7" />
              <CinematicVignette strength={0.28} />
            </>
          )}
        </CameraShotRig>
      )}

      {/* Handheld phone insert overlay when Kader secretly starts the live call */}
      {globalSec >= 425.0 && globalSec < p1End && (
        <HandheldPhoneFrame
          x={1470}
          y={455}
          width={320}
          height={540}
          scale={0.86}
          rot={2}
          callingLabel="লাইভ কল চালু"
          isLive={true}
        >
          <svg
            width={292}
            height={484}
            viewBox="460 60 880 860"
            preserveAspectRatio="xMidYMid slice"
          >
            {renderBasementActors(false)}
          </svg>
        </HandheldPhoneFrame>
      )}

      {/* SpeedLines for sudden impacts (cup slip, rock slide, phone drop) */}
      <SpeedLines
        startFrame={cupShatterFrame - 6}
        durationFrames={7}
        direction="radial"
        color="#fef3c7"
        opacity={0.62}
      />
      <SpeedLines
        startFrame={rockImpactFrame - 8}
        durationFrames={10}
        direction="radial"
        color="#cbd5e1"
        opacity={0.74}
      />
      <SpeedLines
        startFrame={phoneImpactFrame - 6}
        durationFrames={7}
        direction="radial"
        color="#e2e8f0"
        opacity={0.65}
      />
    </AbsoluteFill>
  );
};
