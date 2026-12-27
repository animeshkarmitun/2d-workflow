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
  KamalActor,
  NabilActor,
  RayhanActor,
  type Wf3Expression,
  type Wf3Gesture,
} from "../components/Cast";
import {
  BoardroomBackdrop,
  BoardroomTableForeground,
  ForegroundOfficePlant,
  ManagerCabinBackdrop,
  ManagerDeskForeground,
  TitleCardOverlay,
} from "../components/Backdrops";
import type { GestureKeyframe } from "../../../lib/smoothArm";

/**
 * Scene 03 (73.91 -> 137.62s): Big Project Assignment & First Praise.
 * Sub-phase A (73.91 -> 103.80s / local 0.00 -> 29.89s): Boardroom
 *   Seg 10 kamal  74.21 -> 84.29 (local  0.30 -> 10.38)
 *   Seg 11 nabil  84.64 -> 89.04 (local 10.73 -> 15.13)
 *   Seg 12 kamal  89.34 -> 97.74 (local 15.43 -> 23.83)
 *   Seg 13 rayhan 98.09 -> 103.53 (local 24.18 -> 29.62)
 * Title Card (103.80 -> 105.30s / local 29.89 -> 31.39s)
 * Sub-phase B (105.30 -> 137.62s / local 31.39 -> 63.71s): Manager Cabin
 *   Seg 14 kamal  105.58 -> 112.78 (local 31.67 -> 38.87)
 *   Seg 15 rayhan 113.13 -> 119.37 (local 39.22 -> 45.46)
 *   Seg 16 kamal  119.72 -> 128.36 (local 45.81 -> 54.45)
 *   Seg 17 rayhan 128.81 -> 132.73 (local 54.90 -> 58.82)
 *   Seg 18 kamal  133.08 -> 134.36 (local 59.17 -> 60.45)
 *   Seg 19 rayhan 134.66 -> 137.30 (local 60.75 -> 63.39)
 */

const BOARDROOM_SHOTS: CameraShot[] = [
  // Seg 10 (0.30-10.38): Establish -> Kamal+Nabil -> Right 2-shot Rayhan -> Kamal assignment
  { startSec: 0, endSec: 2.85, fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 515, screenTargetY: 485, easing: "smooth", handheldIntensity: 0.13 },
  { startSec: 2.85, endSec: 5.5, fromZoom: 1.47, toZoom: 1.54, focusX: 380, focusY: 508, screenTargetX: 540, screenTargetY: 454, easing: "snap", handheldIntensity: 0.14 },
  { startSec: 5.5, endSec: 7.9, fromZoom: 1.46, toZoom: 1.52, focusX: 1545, focusY: 508, screenTargetX: 1240, screenTargetY: 454, easing: "snap", handheldIntensity: 0.14 },
  { startSec: 7.9, endSec: 10.55, fromZoom: 1.48, toZoom: 1.55, focusX: 380, focusY: 508, screenTargetX: 540, screenTargetY: 454, easing: "smooth", handheldIntensity: 0.14 },
  // Seg 11 (10.73-15.13): Nabil happy teamwork
  { startSec: 10.55, endSec: 13.0, fromZoom: 1.04, toZoom: 1.12, focusX: 960, focusY: 510, screenTargetY: 480, easing: "smooth", handheldIntensity: 0.13 },
  { startSec: 13.0, endSec: 15.28, fromZoom: 1.47, toZoom: 1.54, focusX: 380, focusY: 508, screenTargetX: 560, screenTargetY: 454, easing: "snap", handheldIntensity: 0.13 },
  // Seg 12 (15.43-23.83): Kamal thanks Nabil -> assigns Rayhan -> Rayhan beaming -> Kamal wide
  { startSec: 15.28, endSec: 18.0, fromZoom: 1.06, toZoom: 1.13, focusX: 960, focusY: 510, screenTargetY: 480, easing: "smooth", handheldIntensity: 0.13 },
  { startSec: 18.0, endSec: 20.9, fromZoom: 1.46, toZoom: 1.54, focusX: 1545, focusY: 508, screenTargetX: 1240, screenTargetY: 454, easing: "snap", handheldIntensity: 0.15 },
  { startSec: 20.9, endSec: 23.98, fromZoom: 1.07, toZoom: 1.14, focusX: 960, focusY: 510, screenTargetY: 480, easing: "smooth", handheldIntensity: 0.14 },
  // Seg 13 (24.18-29.62): Rayhan confident promise -> Kamal reaction -> final push
  { startSec: 23.98, endSec: 26.8, fromZoom: 1.48, toZoom: 1.56, focusX: 1545, focusY: 504, screenTargetX: 1260, screenTargetY: 450, fromRollDeg: 0, toRollDeg: 0.4, easing: "snap", handheldIntensity: 0.16 },
  { startSec: 26.8, endSec: 29.89, fromZoom: 1.48, toZoom: 1.54, focusX: 380, focusY: 508, screenTargetX: 560, screenTargetY: 454, easing: "snap", handheldIntensity: 0.14 },
];

const CABIN_SHOTS: CameraShot[] = [
  // Seg 14 (31.67-38.87): 2-shot establish -> Kamal happy praise -> Rayhan proud smile
  { startSec: 31.39, endSec: 33.75, fromZoom: 1.05, toZoom: 1.12, focusX: 960, focusY: 514, screenTargetY: 484, easing: "smooth", handheldIntensity: 0.13 },
  { startSec: 33.75, endSec: 36.4, fromZoom: 1.65, toZoom: 1.74, focusX: 480, focusY: 506, screenTargetY: 452, easing: "snap", handheldIntensity: 0.14 },
  { startSec: 36.4, endSec: 39.0, fromZoom: 1.64, toZoom: 1.71, focusX: 1440, focusY: 508, screenTargetY: 454, easing: "snap", handheldIntensity: 0.14 },
  // Seg 15 (39.22-45.46): Rayhan boast -> Kamal listening -> 2-shot
  { startSec: 39.0, endSec: 41.6, fromZoom: 1.65, toZoom: 1.73, focusX: 1440, focusY: 506, screenTargetY: 452, easing: "snap", handheldIntensity: 0.15 },
  { startSec: 41.6, endSec: 43.4, fromZoom: 1.64, toZoom: 1.7, focusX: 480, focusY: 508, screenTargetY: 454, easing: "snap", handheldIntensity: 0.13 },
  { startSec: 43.4, endSec: 45.65, fromZoom: 1.1, toZoom: 1.16, focusX: 960, focusY: 514, screenTargetY: 484, easing: "smooth", handheldIntensity: 0.13 },
  // Seg 16 (45.81-54.45): Kamal calm -> Rayhan suspicious -> Kamal close -> 2-shot
  { startSec: 45.65, endSec: 48.6, fromZoom: 1.64, toZoom: 1.72, focusX: 480, focusY: 506, screenTargetY: 452, easing: "snap", handheldIntensity: 0.13 },
  { startSec: 48.6, endSec: 50.8, fromZoom: 1.66, toZoom: 1.73, focusX: 1440, focusY: 506, screenTargetY: 452, easing: "snap", handheldIntensity: 0.15 },
  { startSec: 50.8, endSec: 53.0, fromZoom: 1.66, toZoom: 1.74, focusX: 480, focusY: 504, screenTargetY: 450, easing: "smooth", handheldIntensity: 0.13 },
  { startSec: 53.0, endSec: 54.65, fromZoom: 1.09, toZoom: 1.14, focusX: 960, focusY: 514, screenTargetY: 484, easing: "smooth", handheldIntensity: 0.13 },
  // Seg 17 (54.90-58.82): Tight Rayhan jealous whisper
  { startSec: 54.65, endSec: 58.98, fromZoom: 1.69, toZoom: 1.8, focusX: 1440, focusY: 502, screenTargetY: 448, fromRollDeg: 0, toRollDeg: 0.8, easing: "snap", handheldIntensity: 0.19 },
  // Seg 18-19 (59.17-63.39): Kamal catches him -> Rayhan sweating polite cover
  { startSec: 58.98, endSec: 60.62, fromZoom: 1.65, toZoom: 1.72, focusX: 480, focusY: 506, screenTargetY: 452, easing: "snap", handheldIntensity: 0.16 },
  { startSec: 60.62, endSec: 63.71, fromZoom: 1.12, toZoom: 1.07, focusX: 960, focusY: 514, screenTargetY: 484, easing: "smooth", handheldIntensity: 0.14 },
];

const KAMAL_BOARDROOM_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 73.91, gesture: "idle" },
  { startSec: 74.21, gesture: "gesturingOut" },
  { startSec: 79.2, gesture: "pointingUp" },
  { startSec: 84.45, gesture: "idle" },
  { startSec: 89.34, gesture: "calmOpenPalm" },
  { startSec: 92.1, gesture: "gesturingOut" },
  { startSec: 97.95, gesture: "idle" },
];

const NABIL_BOARDROOM_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 73.91, gesture: "idle" },
  { startSec: 84.64, gesture: "handOnChest" },
  { startSec: 86.8, gesture: "calmOpenPalm" },
  { startSec: 89.2, gesture: "idle" },
];

const RAYHAN_BOARDROOM_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 73.91, gesture: "idle" },
  { startSec: 98.09, gesture: "handOnChest" },
  { startSec: 100.6, gesture: "pointingUp" },
  { startSec: 103.65, gesture: "idle" },
];

const KAMAL_CABIN_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 105.3, gesture: "idle" },
  { startSec: 105.58, gesture: "gesturingOut" },
  { startSec: 109.2, gesture: "calmOpenPalm" },
  { startSec: 113.0, gesture: "idle" },
  { startSec: 119.72, gesture: "calmOpenPalm" },
  { startSec: 124.2, gesture: "gesturingOut" },
  { startSec: 128.6, gesture: "idle" },
];

const RAYHAN_CABIN_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 105.3, gesture: "idle" },
  { startSec: 113.13, gesture: "handOnChest" },
  { startSec: 115.6, gesture: "pointingUp" },
  { startSec: 119.6, gesture: "idle" },
  { startSec: 128.81, gesture: "thinkingChin" },
  { startSec: 132.85, gesture: "idle" },
  { startSec: 134.66, gesture: "calmOpenPalm" },
  { startSec: 137.4, gesture: "idle" },
];

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s3Start + localT;

  const titleGap = getGapRange("title-fewdays");
  const isSubA = globalT < titleGap.startSec;
  const isTitleCard = globalT >= titleGap.startSec && globalT < titleGap.endSec;

  if (isTitleCard) {
    return <TitleCardOverlay title="কয়েক দিন পর..." warm />;
  }

  if (isSubA) {
    const kamalExpr: Wf3Expression =
      globalT < 79.4
        ? "serious"
        : globalT < 92.0
          ? "happy"
          : globalT < 98.0
            ? "warm"
            : "happy";

    const nabilExpr: Wf3Expression =
      globalT < 100.8 ? "happy" : "warm";

    const rayhanExpr: Wf3Expression =
      globalT < 84.5
        ? "proud"
        : globalT < 89.2
          ? "neutral"
          : globalT < 100.8
            ? "proud"
            : "smug";

    return (
      <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
        <CameraShotRig shots={BOARDROOM_SHOTS} fps={FPS}>
          <BoardroomBackdrop chairs={[380, 960, 1545]} />

          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0 }}
          >
          <KamalActor
            x={380}
            y={945}
            scale={1.26}
            flipX={false}
            expression={kamalExpr}
            gestureKeyframes={KAMAL_BOARDROOM_GESTURES}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={getCharacterMouth("kamal", globalT)}
            headTilt={globalT >= 84.6 && globalT < 89.1 ? -1.5 : 0}
            bodyLean={globalT >= 74.2 && globalT < 84.3 ? 1.2 : 0}
            lookX={1.6}
          />

          <NabilActor
            x={960}
            y={948}
            scale={1.24}
            flipX={globalT < 97.9}
            expression={nabilExpr}
            gestureKeyframes={NABIL_BOARDROOM_GESTURES}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={getCharacterMouth("nabil", globalT)}
            headTilt={globalT >= 84.6 && globalT < 89.1 ? -1.5 : 0}
            lookX={1.6}
          />

          <RayhanActor
            x={1545}
            y={945}
            scale={1.25}
            flipX={true}
            expression={rayhanExpr}
            gestureKeyframes={RAYHAN_BOARDROOM_GESTURES}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={getCharacterMouth("rayhan", globalT)}
            headTilt={globalT >= 98.0 ? -2.2 : 0}
            bodyLean={globalT >= 92.0 ? 1.8 : 0}
            lookX={1.6}
          />
          </svg>

          <BoardroomTableForeground />
          <ForegroundOfficePlant side="right" />
        </CameraShotRig>

        <CinematicVignette strength={0.25} />
      </div>
    );
  }

  // Sub-phase B: Manager Cabin (105.30 -> 137.62s)
  const kamalExpr: Wf3Expression =
    globalT < 115.5
      ? "happy"
      : globalT < 119.6
        ? "neutral"
        : globalT < 128.6
          ? "warm"
          : globalT < 135.6
            ? "neutral"
            : "warm";

  const rayhanExpr: Wf3Expression =
    globalT < 116.0
      ? "happy"
      : globalT < 119.6
        ? "smug"
        : globalT < 124.0
          ? "neutral"
          : globalT < 132.9
            ? "annoyed"
            : globalT < 134.5
              ? "neutral"
              : "calm";

  const vignetteStrength = globalT >= 128.6 && globalT < 133.2 ? 0.36 : 0.25;

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
      <CameraShotRig shots={CABIN_SHOTS} fps={FPS}>
        <ManagerCabinBackdrop />

        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
        <KamalActor
          x={480}
          y={962}
          scale={1.32}
          flipX={false}
          expression={kamalExpr}
          gestureKeyframes={KAMAL_CABIN_GESTURES}
          timeSec={globalT}
          fps={FPS}
          mouthOpen={getCharacterMouth("kamal", globalT)}
          headTilt={globalT >= 133.0 && globalT < 134.6 ? -3 : 0}
          bodyLean={globalT >= 105.5 && globalT < 112.8 ? 1.0 : 0}
          lookX={globalT >= 128.8 && globalT < 134.6 ? 0.8 : 0.4}
        />

        <RayhanActor
          x={1440}
          y={962}
          scale={1.3}
          flipX={true}
          expression={rayhanExpr}
          sweatDrop={globalT >= 133.0 && globalT < 137.3}
          gestureKeyframes={RAYHAN_CABIN_GESTURES}
          timeSec={globalT}
          fps={FPS}
          mouthOpen={getCharacterMouth("rayhan", globalT)}
          headTilt={
            globalT >= 128.8 && globalT < 132.9
              ? -4
              : globalT >= 134.6
                ? 2
                : 0
          }
          bodyLean={globalT >= 128.8 && globalT < 132.9 ? -1.5 : 0}
          lookX={globalT >= 128.8 && globalT < 132.9 ? -1 : 2}
        />
        </svg>

        <ManagerDeskForeground />
        <ForegroundOfficePlant side="left" />
      </CameraShotRig>

      <CinematicVignette strength={vignetteStrength} />
    </div>
  );
};
