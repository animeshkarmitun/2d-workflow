import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  ForegroundOfficePlant,
  OfficeCorridorBackdrop,
} from "../components/Backdrops";
import { RayhanActor, SajibActor } from "../components/Cast";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";

/**
 * Scene 6 (235.54s – 276.45s): Corridor Confrontation with Sajib
 * - Actors stay mounted continuously in the office corridor (x=500, x=1420).
 * - Solo zooms >= 1.63 hide the off-camera partner cleanly with zero edge peeking.
 */
export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s6Start + localT;

  const sajibMouth = getCharacterMouth("sajib", globalT);
  const rayhanMouth = getCharacterMouth("rayhan", globalT);

  const isSajib1 = globalT < 241.35;
  const isRayhan1 = globalT >= 241.35 && globalT < 246.05;
  const isSajib2 = globalT >= 246.05 && globalT < 254.6;
  const isRayhan2 = globalT >= 254.6 && globalT < 258.6;
  const isSajib3 = globalT >= 258.6 && globalT < 269.6;
  const isRayhan3 = globalT >= 269.6;

  const shots: CameraShot[] = [
    { startSec: 0, endSec: 2.3, fromZoom: 1.04, toZoom: 1.12, fromPanX: 0, toPanX: 0, fromPanY: 0, toPanY: 12, easing: "smooth", handheldIntensity: 0.15 },
    { startSec: 2.3, endSec: 5.85, fromZoom: 1.64, toZoom: 1.75, focusX: 500, focusY: 556, screenTargetX: 760, screenTargetY: 512, easing: "snap", handheldIntensity: 0.18 },
    { startSec: 5.85, endSec: 8.35, fromZoom: 1.64, toZoom: 1.73, focusX: 1420, focusY: 554, screenTargetX: 1160, screenTargetY: 512, easing: "snap", handheldIntensity: 0.18 },
    { startSec: 8.35, endSec: 10.55, fromZoom: 1.65, toZoom: 1.72, focusX: 500, focusY: 556, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.16 },
    { startSec: 10.55, endSec: 13.4, fromZoom: 1.64, toZoom: 1.74, focusX: 500, focusY: 554, screenTargetX: 760, screenTargetY: 512, easing: "snap", handheldIntensity: 0.17 },
    { startSec: 13.4, endSec: 16.2, fromZoom: 1.65, toZoom: 1.72, focusX: 1420, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.16 },
    { startSec: 16.2, endSec: 19.1, fromZoom: 1.1, toZoom: 1.19, fromPanX: 0, toPanX: 0, fromPanY: 10, toPanY: 18, fromRollDeg: 0, toRollDeg: 0.65, easing: "smooth", handheldIntensity: 0.17 },
    { startSec: 19.1, endSec: 23.08, fromZoom: 1.65, toZoom: 1.76, focusX: 1420, focusY: 554, screenTargetX: 1160, screenTargetY: 512, easing: "snap", handheldIntensity: 0.18 },
    { startSec: 23.08, endSec: 26.0, fromZoom: 1.63, toZoom: 1.71, focusX: 500, focusY: 558, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
    { startSec: 26.0, endSec: 28.4, fromZoom: 1.64, toZoom: 1.71, focusX: 1420, focusY: 558, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
    { startSec: 28.4, endSec: 31.3, fromZoom: 1.09, toZoom: 1.16, fromPanX: 0, toPanX: 0, fromPanY: 12, toPanY: 18, easing: "smooth", handheldIntensity: 0.14 },
    { startSec: 31.3, endSec: 34.1, fromZoom: 1.65, toZoom: 1.73, focusX: 500, focusY: 554, screenTargetX: 760, screenTargetY: 512, easing: "snap", handheldIntensity: 0.15 },
    { startSec: 34.1, endSec: 37.6, fromZoom: 1.64, toZoom: 1.73, focusX: 1420, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.15 },
    { startSec: 37.6, endSec: 40.91, fromZoom: 1.72, toZoom: 1.81, focusX: 1420, focusY: 550, screenTargetX: 1160, screenTargetY: 512, easing: "snap", handheldIntensity: 0.16 },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <OfficeCorridorBackdrop />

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
            expression={
              isSajib1
                ? "angry"
                : isSajib2
                  ? "serious"
                  : isSajib3
                    ? globalT >= 265.0
                      ? "sad"
                      : "worried"
                    : isRayhan3
                      ? "sad"
                      : "worried"
            }
            angerMark={globalT >= 236.0 && globalT < 241.0}
            sweatDrop={globalT >= 246.2 && globalT < 254.5}
            gestureKeyframes={[
              { startSec: 235.54, gesture: "idle" },
              { startSec: 236.1, gesture: "gesturingOut" },
              { startSec: 238.5, gesture: "leaningWarn" },
              { startSec: 241.1, gesture: "idle" },
              { startSec: 246.45, gesture: "gesturingOut" },
              { startSec: 250.3, gesture: "pointingUp" },
              { startSec: 254.3, gesture: "idle" },
              { startSec: 258.95, gesture: "calmOpenPalm" },
              { startSec: 263.8, gesture: "handOnChest" },
              { startSec: 269.25, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={sajibMouth}
            headTilt={isSajib3 || isRayhan3 ? -4 : isSajib1 ? 2 : 0}
            bodyLean={isSajib1 || isSajib2 ? 3 : isRayhan3 ? -2 : 0}
            lookX={2}
            lookY={isRayhan3 ? 2 : 0}
          />

          <RayhanActor
            x={1420}
            y={962}
            scale={1.32}
            flipX={true}
            expression={
              isRayhan1
                ? "angry"
                : isRayhan2
                  ? "angry"
                  : isRayhan3
                    ? globalT >= 273.1
                      ? "smug"
                      : "proud"
                    : "annoyed"
            }
            angerMark={globalT >= 254.8 && globalT < 258.2}
            gestureKeyframes={[
              { startSec: 235.54, gesture: "idle" },
              { startSec: 241.7, gesture: "gesturingOut" },
              { startSec: 243.8, gesture: "handOnChest" },
              { startSec: 245.75, gesture: "idle" },
              { startSec: 254.95, gesture: "dismissiveWave" },
              { startSec: 258.3, gesture: "idle" },
              { startSec: 270.0, gesture: "handOnChest" },
              { startSec: 273.15, gesture: "pointingUp" },
              { startSec: 276.0, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={rayhanMouth}
            headTilt={isRayhan3 ? 4 : isRayhan1 || isRayhan2 ? 2 : -1}
            bodyLean={isRayhan3 ? 3 : isRayhan1 ? 2 : -2}
            lookX={isSajib3 ? 1 : 2}
          />
        </svg>

        <ForegroundOfficePlant side="right" yOffset={36} />
      </CameraShotRig>

      <CinematicVignette strength={isRayhan3 ? 0.3 : 0.23} />
    </div>
  );
};
