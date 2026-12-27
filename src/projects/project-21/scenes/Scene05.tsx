import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  BoardroomBackdrop,
  BoardroomTableForeground,
  ForegroundOfficePlant,
} from "../components/Backdrops";
import {
  ChairmanActor,
  KamalActor,
  NabilActor,
  RayhanActor,
} from "../components/Cast";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";

/**
 * Scene 5 (189.48s – 235.54s): Chairman Presentation Escalation
 * - 4-actor boardroom [380, 790, 1170, 1565]; all 4 stay mounted continuously.
 * - Left pair zoom >= 1.82 left-clamped hides Nabil (1170) & Rayhan (1565) cleanly;
 *   Right pair zoom >= 1.92 right-clamped hides Chairman (380) & Kamal (790) cleanly.
 */
export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s5Start + localT;

  const chairmanMouth = getCharacterMouth("chairman", globalT);
  const kamalMouth = getCharacterMouth("kamal", globalT);
  const nabilMouth = getCharacterMouth("nabil", globalT);
  const rayhanMouth = getCharacterMouth("rayhan", globalT);

  const isRayhanBragging = globalT >= 209.0 && globalT < 219.7;
  const stingHit = globalT >= 219.65;
  const isNabilGasp = globalT >= 220.55 && globalT <= 221.15;
  const isChairmanRebuke = globalT >= 222.68 && globalT < 231.7;
  const isKamalClosing = globalT >= 231.7;

  const shots: CameraShot[] = [
    { startSec: 0, endSec: 2.8, fromZoom: 1.0, toZoom: 1.08, fromPanX: 0, toPanX: 0, fromPanY: 0, toPanY: 12, easing: "smooth", handheldIntensity: 0.13 },
    { startSec: 2.8, endSec: 5.5, fromZoom: 1.82, toZoom: 1.89, focusX: 525, focusY: 558, screenTargetX: 960, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
    { startSec: 5.5, endSec: 7.88, fromZoom: 1.04, toZoom: 1.11, fromPanX: 0, toPanX: 0, fromPanY: 6, toPanY: 14, easing: "smooth", handheldIntensity: 0.13 },
    { startSec: 7.88, endSec: 10.8, fromZoom: 1.82, toZoom: 1.88, focusX: 525, focusY: 558, screenTargetX: 960, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
    { startSec: 10.8, endSec: 13.6, fromZoom: 1.92, toZoom: 1.98, focusX: 1425, focusY: 558, screenTargetX: 960, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
    { startSec: 13.6, endSec: 16.5, fromZoom: 1.82, toZoom: 1.9, focusX: 525, focusY: 558, screenTargetX: 960, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
    { startSec: 16.5, endSec: 19.35, fromZoom: 1.06, toZoom: 1.12, fromPanX: 0, toPanX: 0, fromPanY: 6, toPanY: 14, easing: "smooth", handheldIntensity: 0.14 },
    { startSec: 19.35, endSec: 22.15, fromZoom: 1.92, toZoom: 1.98, focusX: 1425, focusY: 556, screenTargetX: 960, screenTargetY: 515, easing: "snap", handheldIntensity: 0.16 },
    { startSec: 22.15, endSec: 24.8, fromZoom: 1.83, toZoom: 1.89, focusX: 525, focusY: 556, screenTargetX: 960, screenTargetY: 515, easing: "snap", handheldIntensity: 0.17 },
    { startSec: 24.8, endSec: 27.6, fromZoom: 1.06, toZoom: 1.14, fromPanX: 0, toPanX: 0, fromPanY: 8, toPanY: 16, easing: "snap", handheldIntensity: 0.18 },
    { startSec: 27.6, endSec: 30.17, fromZoom: 1.94, toZoom: 2.02, focusX: 1425, focusY: 554, screenTargetX: 960, screenTargetY: 515, fromRollDeg: 0, toRollDeg: 0.7, easing: "snap", handheldIntensity: 0.2 },
    { startSec: 30.17, endSec: 33.15, fromZoom: 1.95, toZoom: 2.04, focusX: 1425, focusY: 552, screenTargetX: 960, screenTargetY: 512, fromRollDeg: 0, toRollDeg: -0.7, easing: "snap", handheldIntensity: 0.22 },
    { startSec: 33.15, endSec: 35.7, fromZoom: 1.84, toZoom: 1.92, focusX: 525, focusY: 554, screenTargetX: 960, screenTargetY: 512, fromRollDeg: 0, toRollDeg: -0.9, easing: "snap", handheldIntensity: 0.19 },
    { startSec: 35.7, endSec: 37.85, fromZoom: 1.94, toZoom: 2.0, focusX: 1425, focusY: 556, screenTargetX: 960, screenTargetY: 515, easing: "snap", handheldIntensity: 0.17 },
    { startSec: 37.85, endSec: 40.3, fromZoom: 1.08, toZoom: 1.02, fromPanX: 0, toPanX: 0, fromPanY: 12, toPanY: 4, fromRollDeg: -0.5, toRollDeg: 0, easing: "smooth", handheldIntensity: 0.14 },
    { startSec: 40.3, endSec: 42.3, fromZoom: 1.83, toZoom: 1.9, focusX: 525, focusY: 558, screenTargetX: 960, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
    { startSec: 42.3, endSec: 46.06, fromZoom: 1.82, toZoom: 1.89, focusX: 525, focusY: 560, screenTargetX: 960, screenTargetY: 515, easing: "smooth", handheldIntensity: 0.12 },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <BoardroomBackdrop chairs={[380, 790, 1170, 1565]} />

        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <ChairmanActor
            x={380}
            y={945}
            scale={1.24}
            flipX={false}
            expression={
              isChairmanRebuke
                ? "angry"
                : stingHit
                  ? "serious"
                  : isRayhanBragging
                    ? "neutral"
                    : "happy"
            }
            angerMark={globalT >= 223.0 && globalT < 228.5}
            gestureKeyframes={[
              { startSec: 189.48, gesture: "idle" },
              { startSec: 189.95, gesture: "calmOpenPalm" },
              { startSec: 194.2, gesture: "gesturingOut" },
              { startSec: 197.0, gesture: "idle" },
              { startSec: 223.0, gesture: "pointingUp" },
              { startSec: 226.8, gesture: "calmOpenPalm" },
              { startSec: 231.2, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={chairmanMouth}
            headTilt={isChairmanRebuke ? -3 : isKamalClosing ? -2 : 1}
            bodyLean={isChairmanRebuke ? 2 : 0}
            lookX={2}
          />

          <KamalActor
            x={790}
            y={948}
            scale={1.22}
            flipX={globalT < 200.5 || globalT >= 222.8}
            expression={
              stingHit
                ? "hurt"
                : isRayhanBragging
                  ? "annoyed"
                  : "happy"
            }
            sweatDrop={globalT >= 214.0 && globalT < 226.0}
            gestureKeyframes={[
              { startSec: 189.48, gesture: "idle" },
              { startSec: 197.7, gesture: "calmOpenPalm" },
              { startSec: 202.8, gesture: "gesturingOut" },
              { startSec: 208.45, gesture: "idle" },
              { startSec: 232.25, gesture: "calmOpenPalm" },
              { startSec: 234.9, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={kamalMouth}
            headTilt={isKamalClosing ? -5 : stingHit ? -4 : globalT >= 197.5 && globalT < 208.6 ? 2 : 0}
            bodyLean={isKamalClosing ? -2 : globalT >= 197.5 && globalT < 208.6 ? 2 : 0}
            lookX={2}
            lookY={isKamalClosing ? 2 : 0}
          />

          <NabilActor
            x={1170}
            y={948}
            scale={1.2}
            flipX={globalT < 209.0 || globalT >= 222.6}
            expression={
              stingHit
                ? globalT < 223.0
                  ? "shocked"
                  : "worried"
                : isRayhanBragging
                  ? "worried"
                  : "calm"
            }
            sweatDrop={globalT >= 219.6 && globalT < 226.0}
            gestureKeyframes={[
              { startSec: 189.48, gesture: "idle" },
              { startSec: 220.48, gesture: "shockedRaise" },
              { startSec: 222.55, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={nabilMouth}
            holdShockMouth={isNabilGasp}
            headTilt={isRayhanBragging ? -3 : 0}
            bodyLean={stingHit ? -2 : 0}
            lookX={stingHit ? 1 : 2}
          />

          <RayhanActor
            x={1565}
            y={945}
            scale={1.23}
            flipX={true}
            expression={
              isChairmanRebuke || isKamalClosing
                ? "defensive"
                : globalT >= 214.28
                  ? "smug"
                  : globalT >= 209.0
                    ? "proud"
                    : "calm"
            }
            gestureKeyframes={[
              { startSec: 189.48, gesture: "idle" },
              { startSec: 209.15, gesture: "handOnChest" },
              { startSec: 214.0, gesture: "gesturingOut" },
              { startSec: 216.9, gesture: "pointingUp" },
              { startSec: 219.95, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={rayhanMouth}
            headTilt={isRayhanBragging ? 4 : isChairmanRebuke ? -3 : 0}
            bodyLean={isRayhanBragging ? 3 : isChairmanRebuke ? -2 : 0}
            lookX={isChairmanRebuke ? 0.5 : 2}
          />
        </svg>

        <BoardroomTableForeground />
        <ForegroundOfficePlant side="right" yOffset={42} />
      </CameraShotRig>

      <CinematicVignette strength={stingHit ? 0.36 : 0.2} />
    </div>
  );
};
