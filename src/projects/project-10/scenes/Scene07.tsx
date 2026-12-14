import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  CameraRig,
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  PROJECT10_AMBIENT_MAP,
  PROJECT10_COORDINATES,
  OceanParkBackdrop,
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
  HandheldPhoneFrame,
  MoralEndCardOverlay,
  VideoCallSplitLayout,
} from "../components/StoryProps";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s7Start;
const SCENE_END = SCENE_TIMES.s7End;
const GROUND_Y = PROJECT10_COORDINATES.groundY;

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

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const sumonMouth = getCharacterMouth("sumon", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);
  const matiurMouth = getCharacterMouth("matiur", globalSec);
  const sufiyaMouth = getCharacterMouth("sufiya", globalSec);
  const shimulMouth = getCharacterMouth("shimul", globalSec);

  const sumonY = groundYFor("sumon", GROUND_Y);
  const kaderY = groundYFor("kader", GROUND_Y);
  const verandahGround = PROJECT10_COORDINATES.verandahFloorY;
  const matiurY = groundYFor("matiur", verandahGround);
  const sufiyaY = groundYFor("sufiya", verandahGround);
  const shimulY = groundYFor("shimul", verandahGround);

  // Mutually exclusive phase boundaries (global seconds)
  const phaseAEnd = 647.83; // End seg 67
  const phaseBEnd = 694.14; // End seg 73
  const phaseCEnd = 721.41; // End seg 76
  const phaseDEnd = 742.0; // Fade to black before MoralEndCardOverlay

  const phase: "A" | "B" | "C" | "D" | "E" =
    globalSec < phaseAEnd
      ? "A"
      : globalSec < phaseBEnd
        ? "B"
        : globalSec < phaseCEnd
          ? "C"
          : globalSec < phaseDEnd
            ? "D"
            : "E";

  // Dynamic camera shots (<= 5.4s max hold)
  const shots = React.useMemo(
    () =>
      buildSceneShots((midSec, idx) => {
        // Phase A: Wide crimson sunset park -> Sumon reacts to phone call
        if (midSec < phaseAEnd) {
          if (midSec < 629.0) {
            return { fromZoom: 1.02, toZoom: 1.12, focusX: 960, focusY: 455 };
          }
          if (midSec < 636.0) {
            return { fromZoom: 1.46, toZoom: 1.56, focusX: 960, focusY: 470 };
          }
          if (midSec < 642.0) {
            return { fromZoom: 1.85, toZoom: 1.96, focusX: 835, focusY: 440 };
          }
          return idx % 2 === 0
            ? { fromZoom: 1.48, toZoom: 1.58, focusX: 920, focusY: 465 }
            : { fromZoom: 1.86, toZoom: 1.98, focusX: 835, focusY: 440 };
        }
        // Phase B: Split-screen (full frame root; sub-panels handle subtle zooms)
        if (midSec < phaseBEnd) {
          return { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 540 };
        }
        // Phase C: Full ocean park tight emotional close-ups & shoulder comfort
        if (midSec < phaseCEnd) {
          if (midSec < 700.5) {
            return { fromZoom: 1.75, toZoom: 1.98, focusX: 895, focusY: 440 };
          }
          if (midSec < 706.5) {
            return { fromZoom: 1.52, toZoom: 1.64, focusX: 955, focusY: 460 };
          }
          if (midSec < 712.5) {
            return { fromZoom: 1.88, toZoom: 2.0, focusX: 895, focusY: 440 };
          }
          if (midSec < 717.5) {
            return { fromZoom: 1.85, toZoom: 1.96, focusX: 1020, focusY: 440 };
          }
          return { fromZoom: 1.54, toZoom: 1.66, focusX: 955, focusY: 460 };
        }
        // Phase D: Slow scenic zoom out over ocean sunset
        if (midSec < 728.0) {
          return { fromZoom: 1.32, toZoom: 1.18, focusX: 960, focusY: 460 };
        }
        if (midSec < 735.0) {
          return { fromZoom: 1.18, toZoom: 1.06, focusX: 960, focusY: 455 };
        }
        return { fromZoom: 1.06, toZoom: 1.0, focusX: 960, focusY: 450 };
      }),
    []
  );

  const currentZoom = computeActiveZoom(shots, localSec);

  const renderVillageFamily = (farewell = false) => (
    <>
      <VillageBrickHomeBackdrop timeOfDay="lateAfternoon" />
      <AmbientSceneLayer
        setting={PROJECT10_AMBIENT_MAP.scene6.setting}
        mood="hopeful"
        wallY={PROJECT10_AMBIENT_MAP.scene6.wallY}
        groundY={PROJECT10_AMBIENT_MAP.scene6.groundY}
        lampPos={PROJECT10_AMBIENT_MAP.scene6.lampPos}
        steamPos={PROJECT10_AMBIENT_MAP.scene6.steamPos}
        fanPos={PROJECT10_AMBIENT_MAP.scene6.fanPos}
        cameraZoom={1.0}
        fps={FPS}
      />

      {/* Sufiya extending saree aanchal warmly */}
      <SufiyaCharacter
        x={570}
        y={sufiyaY}
        lookX={3}
        expression={farewell ? "gentle" : "crying"}
        gesture="comfortReach"
        tears={!farewell}
        bodyLean={4}
        headTilt={-4}
        mouthOpen={farewell ? 0 : sufiyaMouth}
      />
      {/* Extended saree aanchal drape when Sufiya speaks */}
      {globalSec >= 669.0 && globalSec < phaseBEnd && (
        <path
          d="M 622 492 Q 665 478, 695 505 Q 660 532, 616 520 Z"
          fill="#fda4af"
          stroke="#0f172a"
          strokeWidth={2.6}
          opacity={0.92}
        />
      )}

      {/* Matiur pleading forgiveness (Phase B) or waving warmly (Phase D) */}
      <MatiurCharacter
        x={740}
        y={matiurY}
        lookX={3}
        expression={farewell ? "relieved" : "crying"}
        gesture={farewell ? "waveOff" : "plead"}
        tears={!farewell}
        bodyLean={farewell ? -2 : 6}
        headTilt={farewell ? -3 : 8}
        mouthOpen={farewell ? 0 : matiurMouth}
      />

      {/* Shimul smiling brightly & resolute */}
      <ShimulCharacter
        variant="humble"
        x={970}
        y={shimulY}
        flip
        lookX={-3}
        expression="relieved"
        gesture="handOnHeart"
        bodyLean={-3}
        headTilt={4}
        mouthOpen={farewell ? 0 : shimulMouth}
      />
    </>
  );

  // Phase E: Clean MoralEndCardOverlay with zero background ghosting
  if (phase === "E") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
        <MoralEndCardOverlay />
      </AbsoluteFill>
    );
  }

  // Phase B: Clean 50/50 VideoCallSplitLayout
  if (phase === "B") {
    const leftZoom = globalSec < 653.5 ? 1.18 : globalSec >= 685.0 ? 1.14 : 1.08;
    const rightZoom =
      globalSec >= 653.5 && globalSec < 669.0
        ? 1.16
        : globalSec >= 669.0 && globalSec < 685.0
          ? 1.14
          : 1.06;

    return (
      <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
        <VideoCallSplitLayout
          leftLabel="অচিন দেশের সমুদ্রপাড়"
          rightLabel="দেশের বাড়ির বারান্দা"
          statusLabel="ভিডিও কল"
          isLive={true}
          leftPanel={
            <CameraRig zoom={leftZoom}>
              <svg
                width={956}
                height={1080}
                viewBox="480 0 956 1080"
                style={{ display: "block" }}
              >
                <OceanParkBackdrop />
                <AmbientSceneLayer
                  setting={PROJECT10_AMBIENT_MAP.scene7.setting}
                  mood={PROJECT10_AMBIENT_MAP.scene7.mood}
                  wallY={PROJECT10_AMBIENT_MAP.scene7.wallY}
                  groundY={PROJECT10_AMBIENT_MAP.scene7.groundY}
                  lampPos={PROJECT10_AMBIENT_MAP.scene7.lampPos}
                  steamPos={PROJECT10_AMBIENT_MAP.scene7.steamPos}
                  fanPos={PROJECT10_AMBIENT_MAP.scene7.fanPos}
                  cameraZoom={leftZoom}
                  fps={FPS}
                />
                <SumonCharacter
                  variant="parkWhite"
                  x={885}
                  y={sumonY}
                  lookX={3}
                  expression={globalSec >= 655.0 ? "crying" : "shocked"}
                  gesture={globalSec < 653.0 ? "armsOutPanic" : "handOnHeart"}
                  tears={globalSec >= 655.0}
                  bodyLean={4}
                  headTilt={-3}
                  mouthOpen={sumonMouth}
                />
                <KaderCharacter
                  variant="park"
                  x={1030}
                  y={kaderY}
                  flip
                  lookX={-3}
                  expression="gentle"
                  gesture="comfortReach"
                  bodyLean={-3}
                  headTilt={-4}
                  mouthOpen={kaderMouth}
                />
              </svg>
              <DustMotes count={14} color="#fef08a" />
            </CameraRig>
          }
          rightPanel={
            <CameraRig zoom={rightZoom}>
              <svg
                width={956}
                height={1080}
                viewBox="300 0 956 1080"
                style={{ display: "block" }}
              >
                {renderVillageFamily(false)}
              </svg>
              <DustMotes count={12} color="#fde68a" />
            </CameraRig>
          }
        />
      </AbsoluteFill>
    );
  }

  // Phases A, C, D: Full Ocean Sunset Park
  const phoneRingFrame = Math.round((636.35 - SCENE_START) * FPS);
  const comfortSettleFrame = Math.round((phaseBEnd - SCENE_START) * FPS);
  const sumonRingSq = computeSquashStretch(frame, phoneRingFrame, FPS, 0.11);
  const sumonRingFollow = computeFollowThrough(frame, phoneRingFrame, FPS, {
    amplitude: 7,
  });
  const kaderComfortSq = computeSquashStretch(
    frame,
    comfortSettleFrame,
    FPS,
    0.09
  );
  const kaderComfortFollow = computeFollowThrough(
    frame,
    comfortSettleFrame,
    FPS,
    { amplitude: 5 }
  );

  const cdBlend = interpolate(
    globalSec,
    [phaseCEnd, phaseCEnd + 2.6],
    [0, 1],
    {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const sumonX =
    phase === "A"
      ? 835
      : phase === "C"
        ? 880
        : interpolate(cdBlend, [0, 1], [880, 835]);
  const kaderX =
    phase === "A"
      ? 1085
      : phase === "C"
        ? 1025
        : interpolate(cdBlend, [0, 1], [1025, 1085]);
  const phoneRinging = phase === "A" && globalSec >= 636.35;

  const fadeToBlack =
    phase === "D"
      ? interpolate(globalSec, [740.2, 742.0], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <OceanParkBackdrop />
          <AmbientSceneLayer
            setting={PROJECT10_AMBIENT_MAP.scene7.setting}
            mood={PROJECT10_AMBIENT_MAP.scene7.mood}
            wallY={PROJECT10_AMBIENT_MAP.scene7.wallY}
            groundY={PROJECT10_AMBIENT_MAP.scene7.groundY}
            lampPos={PROJECT10_AMBIENT_MAP.scene7.lampPos}
            steamPos={PROJECT10_AMBIENT_MAP.scene7.steamPos}
            fanPos={PROJECT10_AMBIENT_MAP.scene7.fanPos}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          <SumonCharacter
            variant="parkWhite"
            x={sumonX}
            y={sumonY}
            lookX={3}
            expression={
              phase === "A"
                ? globalSec >= 641.2
                  ? "shocked"
                  : phoneRinging
                    ? "scared"
                    : "relieved"
                : "relieved"
            }
            gesture={
              phase === "A"
                ? phoneRinging
                  ? "comfortReach"
                  : "idle"
                : "handOnHeart"
            }
            tears={phase === "C"}
            bodyLean={phase === "C" ? 5 : 2}
            headTilt={phase === "C" ? -4 : 0}
            squashX={phase === "A" ? sumonRingSq.scaleX : 1}
            squashY={phase === "A" ? sumonRingSq.scaleY : 1}
            followThroughLag={phase === "A" ? sumonRingFollow : 0}
            mouthOpen={sumonMouth}
          />

          <KaderCharacter
            variant="park"
            x={kaderX}
            y={kaderY}
            flip
            lookX={-3}
            expression="gentle"
            gesture={phase === "C" ? "comfortReach" : "idle"}
            bodyLean={phase === "C" ? -3 : 0}
            headTilt={phase === "C" ? -3 : 2}
            squashX={phase === "C" ? kaderComfortSq.scaleX : 1}
            squashY={phase === "C" ? kaderComfortSq.scaleY : 1}
            followThroughLag={phase === "C" ? kaderComfortFollow : 0}
            mouthOpen={kaderMouth}
          />
        </svg>

        <DustMotes count={20} color="#fef08a" />
        <CinematicVignette strength={0.14} />
      </CameraShotRig>

      {/* Phase A phone ring/answer insert */}
      {phase === "A" && globalSec >= 638.0 && (
        <HandheldPhoneFrame
          x={1450}
          y={435}
          width={320}
          height={540}
          scale={0.82}
          rot={2}
          callingLabel={globalSec < 641.5 ? "কল আসছে..." : "ভিডিও কল"}
          isLive={globalSec >= 641.5}
          ringing={globalSec < 641.5}
        >
          <svg
            width={292}
            height={484}
            viewBox="340 40 880 860"
            preserveAspectRatio="xMidYMid slice"
          >
            {renderVillageFamily(false)}
          </svg>
        </HandheldPhoneFrame>
      )}

      {/* Phase D scenic farewell picture-in-picture */}
      {phase === "D" && globalSec < 739.8 && (
        <HandheldPhoneFrame
          x={1560}
          y={355}
          width={310}
          height={510}
          scale={0.78}
          rot={-3}
          callingLabel="পরিবার"
          isLive={true}
        >
          <svg
            width={282}
            height={454}
            viewBox="340 40 880 860"
            preserveAspectRatio="xMidYMid slice"
          >
            {renderVillageFamily(true)}
          </svg>
        </HandheldPhoneFrame>
      )}

      {/* Smooth fade to black at 740.2..742s before MoralEndCardOverlay */}
      {fadeToBlack > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#020617",
            opacity: fadeToBlack,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
