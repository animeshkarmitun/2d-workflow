import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  FPS,
  SCENE_TIMES,
  getCharacterMouth,
} from "../storyData";
import {
  ChairmanActor,
  KamalActor,
  RayhanActor,
  type Wf3Expression,
  type Wf3Gesture,
} from "../components/Cast";
import {
  BoardroomBackdrop,
  BoardroomTableForeground,
  ForegroundOfficePlant,
} from "../components/Backdrops";
import type { GestureKeyframe } from "../../../lib/smoothArm";

/**
 * Scene 01 (0.00 -> 27.93s): Cold-Open Boardroom Hook.
 * Seg 01 chairman 0.00 -> 7.76 (warm)
 * Seg 02 kamal    8.11 -> 15.63 (warm/calm)
 * Seg 03 rayhan  15.93 -> 24.57 (proud/smug; sting hits ~24.57)
 * Seg 04 chairman 25.42 -> 27.58 (serious, subtle Dutch tilt -0.8deg)
 */

const SCENE_SHOTS: CameraShot[] = [
  // Seg 01a: Brisk wide 3-shot establisher
  { startSec: 0, endSec: 2.1, fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 515, screenTargetY: 485, easing: "smooth", handheldIntensity: 0.14 },
  // Seg 01b: Happy Chairman praise (left 2-shot)
  { startSec: 2.1, endSec: 4.85, fromZoom: 1.48, toZoom: 1.56, focusX: 380, focusY: 505, screenTargetX: 540, screenTargetY: 452, easing: "snap", handheldIntensity: 0.15 },
  // Seg 01c: Wide 3-shot team beaming
  { startSec: 4.85, endSec: 7.92, fromZoom: 1.05, toZoom: 1.13, focusX: 960, focusY: 510, screenTargetY: 480, easing: "smooth", handheldIntensity: 0.13 },
  // Seg 02a: Left 2-shot Kamal warmly crediting team
  { startSec: 7.92, endSec: 10.6, fromZoom: 1.47, toZoom: 1.54, focusX: 380, focusY: 510, screenTargetX: 560, screenTargetY: 455, easing: "snap", handheldIntensity: 0.15 },
  // Seg 02b: Right 2-shot Rayhan puffing up with pride
  { startSec: 10.6, endSec: 13.2, fromZoom: 1.46, toZoom: 1.52, focusX: 1545, focusY: 510, screenTargetX: 1240, screenTargetY: 455, easing: "smooth", handheldIntensity: 0.14 },
  // Seg 02c: Tighter right 2-shot push on Rayhan
  { startSec: 13.2, endSec: 15.78, fromZoom: 1.5, toZoom: 1.57, focusX: 1545, focusY: 504, screenTargetX: 1260, screenTargetY: 450, easing: "smooth", handheldIntensity: 0.15 },
  // Seg 03a: Rayhan jumps in stealing credit
  { startSec: 15.78, endSec: 18.4, fromZoom: 1.48, toZoom: 1.56, focusX: 1545, focusY: 502, screenTargetX: 1260, screenTargetY: 450, fromRollDeg: 0, toRollDeg: 0.45, easing: "snap", handheldIntensity: 0.18 },
  // Seg 03b: Quick listener reaction — Chairman freezes, Kamal sweats!
  { startSec: 18.4, endSec: 20.55, fromZoom: 1.49, toZoom: 1.55, focusX: 380, focusY: 504, screenTargetX: 540, screenTargetY: 452, fromRollDeg: 0, toRollDeg: -0.45, easing: "snap", handheldIntensity: 0.19 },
  // Seg 03c: Wide 3-shot chilling tension
  { startSec: 20.55, endSec: 22.8, fromZoom: 1.07, toZoom: 1.15, focusX: 960, focusY: 504, screenTargetY: 476, fromRollDeg: 0.35, toRollDeg: -0.55, easing: "snap", handheldIntensity: 0.21 },
  // Seg 03d: Right 2-shot smug undermine + sting
  { startSec: 22.8, endSec: 24.75, fromZoom: 1.51, toZoom: 1.59, focusX: 1545, focusY: 500, screenTargetX: 1270, screenTargetY: 448, fromRollDeg: 0.4, toRollDeg: 0.8, easing: "snap", handheldIntensity: 0.22 },
  // Seg 04: Dramatic snap reaction on Chairman ("হুঁ... আচ্ছা।")
  { startSec: 24.75, endSec: 27.93, fromZoom: 1.5, toZoom: 1.6, focusX: 380, focusY: 498, screenTargetX: 540, screenTargetY: 448, fromRollDeg: -0.5, toRollDeg: -1.0, easing: "snap", handheldIntensity: 0.2 },
];

const CHAIRMAN_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 0, gesture: "idle" },
  { startSec: 0.2, gesture: "gesturingOut" },
  { startSec: 4.35, gesture: "calmOpenPalm" },
  { startSec: 7.98, gesture: "idle" },
  { startSec: 25.42, gesture: "thinkingChin" },
  { startSec: 27.72, gesture: "idle" },
];

const KAMAL_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 0, gesture: "idle" },
  { startSec: 8.11, gesture: "handOnChest" },
  { startSec: 11.85, gesture: "gesturingOut" },
  { startSec: 15.85, gesture: "idle" },
];

const RAYHAN_GESTURES: readonly GestureKeyframe<Wf3Gesture>[] = [
  { startSec: 0, gesture: "idle" },
  { startSec: 15.93, gesture: "handOnChest" },
  { startSec: 18.25, gesture: "pointingUp" },
  { startSec: 20.3, gesture: "gesturingOut" },
  { startSec: 22.6, gesture: "dismissiveWave" },
  { startSec: 24.8, gesture: "idle" },
];

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s1Start + localT;

  const chairmanExpr: Wf3Expression =
    globalT < 15.85
      ? "happy"
      : globalT < 18.6
        ? "neutral"
        : "serious";

  const kamalExpr: Wf3Expression =
    globalT < 11.8
      ? "happy"
      : globalT < 15.9
        ? "warm"
        : globalT < 18.6
          ? "neutral"
          : globalT < 24.8
            ? "hurt"
            : "worried";

  const rayhanExpr: Wf3Expression =
    globalT < 7.9
      ? "happy"
      : globalT < 15.9
        ? "proud"
        : globalT < 19.9
          ? "proud"
          : globalT < 25.1
            ? "smug"
            : "neutral";

  const vignetteStrength =
    globalT < 19.8
      ? 0.24
      : Math.min(0.48, 0.24 + ((globalT - 19.8) / 6.0) * 0.24);

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
      <CameraShotRig shots={SCENE_SHOTS} fps={FPS}>
        <BoardroomBackdrop chairs={[380, 960, 1545]} />

        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
        <ChairmanActor
          x={380}
          y={945}
          scale={1.26}
          flipX={false}
          expression={chairmanExpr}
          gestureKeyframes={CHAIRMAN_GESTURES}
          timeSec={globalT}
          fps={FPS}
          mouthOpen={getCharacterMouth("chairman", globalT)}
          headTilt={globalT >= 24.6 ? 4 : globalT >= 19.8 ? 2 : 0}
          bodyLean={globalT >= 24.6 ? -1.5 : globalT >= 19.8 ? -0.8 : 0.6}
          lookX={globalT >= 15.9 ? 1.8 : 1.2}
        />

        <KamalActor
          x={960}
          y={948}
          scale={1.25}
          flipX={globalT < 11.75 || globalT >= 24.75}
          expression={kamalExpr}
          sweatDrop={globalT >= 20.0 && globalT < 27.6}
          gestureKeyframes={KAMAL_GESTURES}
          timeSec={globalT}
          fps={FPS}
          mouthOpen={getCharacterMouth("kamal", globalT)}
          headTilt={globalT >= 19.7 ? 3.5 : globalT < 8.1 ? -2 : 0}
          bodyLean={globalT >= 19.7 ? -1.0 : 0}
          lookX={1.6}
        />

        <RayhanActor
          x={1545}
          y={945}
          scale={1.25}
          flipX={true}
          expression={rayhanExpr}
          gestureKeyframes={RAYHAN_GESTURES}
          timeSec={globalT}
          fps={FPS}
          mouthOpen={getCharacterMouth("rayhan", globalT)}
          headTilt={globalT >= 15.9 && globalT < 24.7 ? -2.5 : 0}
          bodyLean={globalT >= 15.9 && globalT < 24.7 ? 2.2 : 0}
          lookX={globalT >= 25.0 ? 0.6 : 1.8}
        />
        </svg>

        <BoardroomTableForeground />
        <ForegroundOfficePlant side="right" />
      </CameraShotRig>

      <CinematicVignette strength={vignetteStrength} />
    </div>
  );
};
