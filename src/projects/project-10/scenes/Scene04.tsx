import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  MoonlightShaft,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  MessRoomBackdrop,
  PROJECT10_AMBIENT_MAP,
} from "../components/Backdrops";
import { KaderCharacter, SumonCharacter, groundYFor } from "../components/Cast";
import { EmptyWalletProp } from "../components/StoryProps";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const s4Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s4Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s4Start).toFixed(3)),
  ...extra,
});

const KADER_KNEEL_SEC = 17.8;
const KADER_KNEEL_FRAME = Math.round(KADER_KNEEL_SEC * FPS);
const STAND_UP_SEC = 74.0;
const STAND_UP_FRAME = Math.round(STAND_UP_SEC * FPS);

const SCENE4_SHOTS: CameraShot[] = [
  s4Shot("S79", { fromZoom: 1.0, toZoom: 1.08, focusX: 900, focusY: 495 }),
  s4Shot("S80", { fromZoom: 1.32, toZoom: 1.46, focusX: 700, focusY: 515 }),
  s4Shot("S81", { fromZoom: 1.65, toZoom: 1.78, focusX: 675, focusY: 525 }),
  s4Shot("S82", { fromZoom: 1.38, toZoom: 1.48, focusX: 740, focusY: 505 }),
  s4Shot("S83", { fromZoom: 1.56, toZoom: 1.66, focusX: 705, focusY: 510 }),
  s4Shot("S84", { fromZoom: 1.78, toZoom: 1.88, focusX: 765, focusY: 505 }),
  s4Shot("S85", { fromZoom: 1.55, toZoom: 1.64, focusX: 705, focusY: 505 }),
  s4Shot("S86", { fromZoom: 1.88, toZoom: 1.98, focusX: 640, focusY: 498 }),
  s4Shot("S87", { fromZoom: 1.56, toZoom: 1.66, focusX: 705, focusY: 505 }),
  s4Shot("S88", { fromZoom: 1.86, toZoom: 1.95, focusX: 640, focusY: 498 }),
  s4Shot("S89", { fromZoom: 1.78, toZoom: 1.86, focusX: 765, focusY: 505 }),
  s4Shot("S90", { fromZoom: 1.82, toZoom: 1.92, focusX: 765, focusY: 505 }),
  s4Shot("S91", { fromZoom: 1.54, toZoom: 1.62, focusX: 705, focusY: 505 }),
  s4Shot("S92", { fromZoom: 1.86, toZoom: 1.95, focusX: 640, focusY: 498 }),
  s4Shot("S93", { fromZoom: 1.8, toZoom: 1.9, focusX: 765, focusY: 505 }),
  s4Shot("S94", { fromZoom: 1.54, toZoom: 1.62, focusX: 705, focusY: 505 }),
  s4Shot("S95", { fromZoom: 1.82, toZoom: 1.9, focusX: 765, focusY: 505 }),
  s4Shot("S96", { fromZoom: 1.48, toZoom: 1.58, focusX: 710, focusY: 465 }),
  s4Shot("S97", { fromZoom: 1.86, toZoom: 1.94, focusX: 635, focusY: 445 }),
  s4Shot("S98", { fromZoom: 1.8, toZoom: 1.9, focusX: 790, focusY: 445 }),
  s4Shot("S99", { fromZoom: 1.5, toZoom: 1.58, focusX: 710, focusY: 465 }),
  s4Shot("S100", { fromZoom: 1.82, toZoom: 1.9, focusX: 790, focusY: 445 }),
  s4Shot("S101", { fromZoom: 1.54, toZoom: 1.42, focusX: 715, focusY: 470 }),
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

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;
  const currentZoom = getActiveZoom(SCENE4_SHOTS, localSec);

  const sumonMouth = getCharacterMouth("sumon", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);

  const kaderEntered = localSec >= 15.2;
  const kaderWalking = localSec >= 15.2 && localSec < KADER_KNEEL_SEC;
  const kaderWalkX = interpolate(
    localSec,
    [15.2, KADER_KNEEL_SEC],
    [940, 765],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const isStandingPhase = localSec >= STAND_UP_SEC;
  const kneelAntic = computeAnticipation(frame, KADER_KNEEL_FRAME, FPS, {
    windupFrames: 6,
    windupAmount: 1,
    squashAmount: 0.12,
  });
  const kneelSquash = computeSquashStretch(frame, KADER_KNEEL_FRAME, FPS, 0.12);
  const standSquash = computeSquashStretch(frame, STAND_UP_FRAME, FPS, 0.1);
  const standFollow = computeFollowThrough(frame, STAND_UP_FRAME, FPS, {
    amplitude: 5,
  });

  const sumonY = groundYFor("sumon", 695);
  const kaderY = groundYFor("kader", 695);

  const sumonX = isStandingPhase ? 635 : 640;
  const kaderX = isStandingPhase
    ? 790
    : kaderWalking
      ? kaderWalkX
      : 765;

  const sumonGesture = (() => {
    if (localSec < 20.5) return "coverFace" as const;
    if (localSec < 28.0) return "idle" as const;
    if (localSec < 34.0) return "handOnHeart" as const;
    if (localSec < 40.5) return "plead" as const;
    if (localSec < 44.5) return "armsOutPanic" as const;
    if (localSec < 51.0) return "handOnHeart" as const;
    if (localSec >= 74.2 && localSec < 83.2) return "handOnHeart" as const;
    return "idle" as const;
  })();

  const sumonExpression = (() => {
    if (localSec < 51.0) return "crying" as const;
    if (localSec < 74.0) return "sad" as const;
    if (localSec < 83.5) return "ashamed" as const;
    return "relieved" as const;
  })();

  const kaderGesture = (() => {
    if (kaderWalking) return "idle" as const;
    if (localSec < 38.0) return "comfortReach" as const;
    if (localSec < 51.2) return "idle" as const;
    if (localSec < 63.0) return "comfortReach" as const;
    if (localSec < 74.2) return "handOnHeart" as const;
    if (localSec < 83.2) return "idle" as const;
    if (localSec < 92.0) return "comfortReach" as const;
    return localSec < 97.5 ? ("handOnHeart" as const) : ("comfortReach" as const);
  })();

  const kaderExpression = (() => {
    if (localSec < 21.0) return "sad" as const;
    if (localSec < 47.0) return "gentle" as const;
    if (localSec < 51.2) return "sad" as const;
    if (localSec < 83.2) return "gentle" as const;
    return localSec < 92.0 ? ("relieved" as const) : ("gentle" as const);
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <MessRoomBackdrop
            timeOfDay="night"
            fanSpeed={0.85}
            showSleepers={true}
          />
          <AmbientSceneLayer
            {...PROJECT10_AMBIENT_MAP.scene4}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Empty wallet beside Sumon on the floor */}
          <EmptyWalletProp x={765} y={688} scale={1.12} rot={-12} />

          {/* Sumon curled up weeping, then pouring out heart, then standing relieved */}
          <SumonCharacter
            x={sumonX}
            y={sumonY}
            variant="mess"
            tiredEyes={true}
            pose={isStandingPhase ? "front" : "kneel"}
            lookX={3}
            expression={sumonExpression}
            gesture={sumonGesture}
            bodyLean={localSec < 20.5 ? 8 : localSec < 51.0 ? 4 : 2}
            headTilt={
              localSec < 20.5
                ? 10
                : localSec >= 74.2 && localSec < 83.5
                  ? 8
                  : 0
            }
            tears={localSec < 54.0}
            rimLightColor="#93c5fd"
            rimLightOpacity={0.35}
            squashX={isStandingPhase ? standSquash.scaleX : 1}
            squashY={isStandingPhase ? standSquash.scaleY : 1}
            followThroughLag={isStandingPhase ? standFollow : 0}
            mouthOpen={sumonMouth}
          />

          {/* Kader steps down quietly and comforts Sumon */}
          {kaderEntered && (
            <KaderCharacter
              x={kaderX}
              y={kaderY}
              variant="mess"
              flip={true}
              pose={
                kaderWalking
                  ? "sideWalk"
                  : isStandingPhase
                    ? "front"
                    : "kneel"
              }
              walkPhase={kaderWalking ? localSec * 4.8 : 0}
              lookX={-3}
              expression={kaderExpression}
              gesture={kaderGesture}
              bodyLean={kaderWalking ? -2 : -4}
              headTilt={localSec >= 47.0 && localSec < 51.2 ? -5 : 0}
              rimLightColor="#93c5fd"
              rimLightOpacity={0.35}
              squashX={
                kaderWalking
                  ? 1
                  : isStandingPhase
                    ? standSquash.scaleX
                    : kneelAntic.squashX * kneelSquash.scaleX
              }
              squashY={
                kaderWalking
                  ? 1
                  : isStandingPhase
                    ? standSquash.scaleY
                    : kneelAntic.squashY * kneelSquash.scaleY
              }
              followThroughLag={isStandingPhase ? -standFollow : 0}
              mouthOpen={kaderMouth}
            />
          )}
        </svg>

        <DustMotes count={18} color="#93c5fd" />
        <MoonlightShaft opacity={0.22} />
        <DramaticSpotlight xPct={35.4} yPct={50} darkness={0.42} />
      </CameraShotRig>

      <CinematicVignette strength={0.28} />
    </AbsoluteFill>
  );
};
