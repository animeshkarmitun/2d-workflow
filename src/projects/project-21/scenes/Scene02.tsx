import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  FPS,
  SCENE_TIMES,
  getCharacterMouth,
  getGapRange,
} from "../storyData";
import {
  RayhanActor,
  SajibActor,
  type Wf3Expression,
  type Wf3Gesture,
} from "../components/Cast";
import {
  ForegroundOfficePlant,
  OfficeDeskBackdrop,
  TitleCardOverlay,
  WorkstationDeskForeground,
} from "../components/Backdrops";
import type { GestureKeyframe } from "../../../lib/smoothArm";

/**
 * Scene 02 (27.93 -> 73.91s):
 * - Title Card (27.93 -> 29.73s / local 0.00 -> 1.80s)
 * - Open-Plan Office Desk (29.73 -> 73.91s / local 1.80 -> 45.98s)
 *   Seg 05 rayhan 30.08 -> 39.20 (local  2.15 -> 11.27)
 *   Seg 06 sajib  39.55 -> 48.83 (local 11.62 -> 20.90)
 *   Seg 07 rayhan 49.23 -> 58.51 (local 21.30 -> 30.58)
 *   Seg 08 sajib  58.86 -> 64.62 (local 30.93 -> 36.69)
 *   Seg 09 rayhan 64.97 -> 73.61 (local 37.04 -> 45.68)
 */

const SCENE_SHOTS: CameraShot[] = [
  // Seg 05 (2.15-11.27): Establish -> Rayhan solo -> Sajib reaction -> Rayhan brag
  { startSec: 1.8, endSec: 4.35, fromZoom: 1.06, toZoom: 1.13, focusX: 960, focusY: 515, screenTargetY: 485, easing: "smooth", handheldIntensity: 0.13 },
  { startSec: 4.35, endSec: 6.9, fromZoom: 1.64, toZoom: 1.72, focusX: 1420, focusY: 508, screenTargetY: 454, easing: "snap", handheldIntensity: 0.16 },
  { startSec: 6.9, endSec: 8.85, fromZoom: 1.65, toZoom: 1.71, focusX: 500, focusY: 508, screenTargetY: 454, easing: "snap", handheldIntensity: 0.15 },
  { startSec: 8.85, endSec: 11.4, fromZoom: 1.66, toZoom: 1.75, focusX: 1420, focusY: 506, screenTargetY: 452, easing: "snap", handheldIntensity: 0.17 },
  // Seg 06 (11.62-20.90): Sajib warm -> 2-shot -> Rayhan annoyed reaction -> Sajib firm
  { startSec: 11.4, endSec: 14.1, fromZoom: 1.64, toZoom: 1.72, focusX: 500, focusY: 508, screenTargetY: 454, easing: "snap", handheldIntensity: 0.14 },
  { startSec: 14.1, endSec: 16.5, fromZoom: 1.09, toZoom: 1.16, focusX: 960, focusY: 514, screenTargetY: 484, easing: "smooth", handheldIntensity: 0.14 },
  { startSec: 16.5, endSec: 18.4, fromZoom: 1.66, toZoom: 1.73, focusX: 1420, focusY: 508, screenTargetY: 454, easing: "snap", handheldIntensity: 0.15 },
  { startSec: 18.4, endSec: 21.05, fromZoom: 1.65, toZoom: 1.73, focusX: 500, focusY: 506, screenTargetY: 452, easing: "snap", handheldIntensity: 0.16 },
  // Seg 07 (21.30-30.58): Rayhan push -> 2-shot -> Sajib worried reaction -> Rayhan smirk
  { startSec: 21.05, endSec: 23.75, fromZoom: 1.66, toZoom: 1.76, focusX: 1420, focusY: 504, screenTargetY: 450, fromRollDeg: 0, toRollDeg: 0.55, easing: "snap", handheldIntensity: 0.17 },
  { startSec: 23.75, endSec: 26.2, fromZoom: 1.1, toZoom: 1.17, focusX: 960, focusY: 512, screenTargetY: 482, easing: "smooth", handheldIntensity: 0.15 },
  { startSec: 26.2, endSec: 28.25, fromZoom: 1.65, toZoom: 1.72, focusX: 500, focusY: 508, screenTargetY: 454, easing: "snap", handheldIntensity: 0.16 },
  { startSec: 28.25, endSec: 30.75, fromZoom: 1.67, toZoom: 1.75, focusX: 1420, focusY: 506, screenTargetY: 452, easing: "snap", handheldIntensity: 0.16 },
  // Seg 08 (30.93-36.69): 2-shot warning -> Sajib tight punch-in
  { startSec: 30.75, endSec: 33.4, fromZoom: 1.11, toZoom: 1.17, focusX: 960, focusY: 512, screenTargetY: 482, easing: "smooth", handheldIntensity: 0.15 },
  { startSec: 33.4, endSec: 36.85, fromZoom: 1.67, toZoom: 1.78, focusX: 500, focusY: 502, screenTargetY: 450, fromRollDeg: 0, toRollDeg: -0.65, easing: "snap", handheldIntensity: 0.18 },
  // Seg 09 (37.04-45.68): Rayhan dismiss -> Sajib hurt reaction -> 2-shot close
  { startSec: 36.85, endSec: 39.75, fromZoom: 1.65, toZoom: 1.74, focusX: 1420, focusY: 504, screenTargetY: 452, easing: "snap", handheldIntensity: 0.17 },
  { startSec: 39.75, endSec: 42.15, fromZoom: 1.64, toZoom: 1.7, focusX: 500, focusY: 508, screenTargetY: 454, easing: "snap", handheldIntensity: 0.14 },
  { startSec: 42.15, endSec: 45.98, fromZoom: 1.09, toZoom: 1.17, focusX: 960, focusY: 514, screenTargetY: 484, fromRollDeg: 0, toRollDeg: 0.45, easing: "smooth", handheldIntensity: 0.15 },
];

const SAJIB_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 29.73, gesture: "idle" },
  { startSec: 39.55, gesture: "calmOpenPalm" },
  { startSec: 43.15, gesture: "gesturingOut" },
  { startSec: 46.2, gesture: "leaningWarn" },
  { startSec: 49.05, gesture: "idle" },
  { startSec: 58.86, gesture: "calmOpenPalm" },
  { startSec: 61.4, gesture: "leaningWarn" },
  { startSec: 64.85, gesture: "idle" },
];

const RAYHAN_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 29.73, gesture: "idle" },
  { startSec: 30.08, gesture: "gesturingOut" },
  { startSec: 33.2, gesture: "handOnChest" },
  { startSec: 36.3, gesture: "dismissiveWave" },
  { startSec: 39.45, gesture: "idle" },
  { startSec: 49.23, gesture: "pointingUp" },
  { startSec: 52.5, gesture: "gesturingOut" },
  { startSec: 55.6, gesture: "handOnChest" },
  { startSec: 58.75, gesture: "idle" },
  { startSec: 64.97, gesture: "dismissiveWave" },
  { startSec: 69.0, gesture: "pointingUp" },
  { startSec: 73.75, gesture: "idle" },
];

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s2Start + localT;

  const titleGap = getGapRange("title-3weeks");
  const isTitleCard = globalT < titleGap.endSec;

  if (isTitleCard) {
    return (
      <TitleCardOverlay
        title="তিন সপ্তাহ আগে..."
        subtitle="অফিসের গল্পের শুরু"
      />
    );
  }

  const sajibExpr: Wf3Expression =
    globalT < 34.2
      ? "neutral"
      : globalT < 39.4
        ? "worried"
        : globalT < 42.3
          ? "happy"
          : globalT < 44.5
            ? "warm"
            : globalT < 49.0
              ? "serious"
              : globalT < 61.5
                ? "worried"
                : globalT < 64.8
                  ? "serious"
                  : globalT < 69.5
                    ? "worried"
                    : "sad";

  const rayhanExpr: Wf3Expression =
    globalT < 34.4
      ? "proud"
      : globalT < 39.4
        ? "annoyed"
        : globalT < 49.1
          ? "defensive"
          : globalT < 53.6
            ? "defensive"
            : globalT < 58.7
              ? "proud"
              : globalT < 64.8
                ? "annoyed"
                : globalT < 69.2
                  ? "smug"
                  : "proud";

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
      <CameraShotRig shots={SCENE_SHOTS} fps={FPS}>
        <OfficeDeskBackdrop />

        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
        <SajibActor
          x={500}
          y={962}
          scale={1.32}
          flipX={false}
          expression={sajibExpr}
          gestureKeyframes={SAJIB_GESTURES}
          timeSec={globalT}
          fps={FPS}
          mouthOpen={getCharacterMouth("sajib", globalT)}
          headTilt={globalT >= 64.9 ? 4 : globalT >= 58.8 && globalT < 64.7 ? -1.5 : 2}
          bodyLean={globalT >= 58.8 && globalT < 64.7 ? 2.0 : 0}
          lookX={1.8}
        />

        <RayhanActor
          x={1420}
          y={962}
          scale={1.32}
          flipX={true}
          expression={rayhanExpr}
          gestureKeyframes={RAYHAN_GESTURES}
          timeSec={globalT}
          fps={FPS}
          mouthOpen={getCharacterMouth("rayhan", globalT)}
          headTilt={globalT >= 39.5 && globalT < 49.0 ? -2.5 : globalT >= 64.9 ? -3 : 0}
          bodyLean={globalT >= 49.2 && globalT < 58.6 ? 2.2 : globalT >= 64.9 ? 1.8 : 0}
          lookX={globalT >= 58.8 && globalT < 64.8 ? 1.0 : 1.8}
        />
        </svg>

        <WorkstationDeskForeground />
        <ForegroundOfficePlant side="right" />
      </CameraShotRig>

      <CinematicVignette strength={0.26} />
    </div>
  );
};
