import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  ForegroundOfficePlant,
  ManagerCabinBackdrop,
  ManagerDeskForeground,
} from "../components/Backdrops";
import { KamalActor, RayhanActor } from "../components/Cast";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";

/**
 * Scene 2 (20.50s – 44.30s): Kamal's Cabin Confrontation
 * - Both actors stay mounted continuously; solo zooms (>=1.62) push the partner & chair
 *   100% outside the viewport naturally (zero empty chairs or vanishing pops!).
 * - All cuts land strictly on sentence/clause pauses.
 */
export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.scene2Start + localT;

  const kamalMouth = getCharacterMouth("kamal", globalT);
  const rayhanMouth = getCharacterMouth("rayhan", globalT);

  const isRayhanTurn = globalT >= 28.3 && globalT < 35.9;
  const isKamalWarning = globalT >= 35.9;

  const shots: CameraShot[] = [
    // 0.00–3.92s (20.50–24.42s): Two-shot establishing through "আপত্তি থাকতেই পারে।"
    {
      startSec: 0,
      endSec: 3.92,
      fromZoom: 1.06,
      toZoom: 1.14,
      fromPanX: 0,
      toPanX: 0,
      fromPanY: 0,
      toPanY: 14,
      easing: "smooth",
      handheldIntensity: 0.12,
    },
    // 3.92–7.80s (24.42–28.30s): Solo Kamal (left-clamped [0..1185], Rayhan 1440 off-screen)
    {
      startSec: 3.92,
      endSec: 7.8,
      fromZoom: 1.62,
      toZoom: 1.72,
      focusX: 480,
      focusY: 560,
      screenTargetX: 760,
      screenTargetY: 515,
      easing: "smooth",
      handheldIntensity: 0.14,
    },
    // 7.80–12.42s (28.30–32.92s): Solo Rayhan (right-clamped [735..1920], Kamal 480 off-screen)
    {
      startSec: 7.8,
      endSec: 12.42,
      fromZoom: 1.62,
      toZoom: 1.72,
      focusX: 1440,
      focusY: 560,
      screenTargetX: 1160,
      screenTargetY: 515,
      easing: "smooth",
      handheldIntensity: 0.15,
    },
    // 12.42–15.45s (32.92–35.95s): Tension two-shot ("যোগ্যতা থাকলে সেটা দেখাতে সমস্যা কোথায়?")
    {
      startSec: 12.42,
      endSec: 15.45,
      fromZoom: 1.1,
      toZoom: 1.18,
      fromPanX: 0,
      toPanX: 0,
      fromPanY: 12,
      toPanY: 20,
      easing: "smooth",
      handheldIntensity: 0.14,
    },
    // 15.45–20.80s (35.95–41.30s): Solo Kamal authoritative push-in
    {
      startSec: 15.45,
      endSec: 20.8,
      fromZoom: 1.62,
      toZoom: 1.74,
      focusX: 480,
      focusY: 555,
      screenTargetX: 760,
      screenTargetY: 515,
      easing: "smooth",
      handheldIntensity: 0.15,
    },
    // 20.80–24.00s (41.30–44.50s): Solo Rayhan reaction on "শুধু মেধা দিয়ে বেশি দূর যাওয়া যায় না।"
    {
      startSec: 20.8,
      endSec: 24.0,
      fromZoom: 1.62,
      toZoom: 1.7,
      focusX: 1440,
      focusY: 555,
      screenTargetX: 1140,
      screenTargetY: 515,
      easing: "smooth",
      handheldIntensity: 0.14,
    },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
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
            expression={isKamalWarning ? "serious" : isRayhanTurn ? "hurt" : "serious"}
            gestureKeyframes={[
              { startSec: 20.5, gesture: "idle" },
              { startSec: 20.9, gesture: "calmOpenPalm" },
              { startSec: 24.45, gesture: "gesturingOut" },
              { startSec: 28.2, gesture: "idle" },
              { startSec: 36.1, gesture: "gesturingOut" },
              { startSec: 39.4, gesture: "pointingUp" },
              { startSec: 44.0, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={kamalMouth}
            headTilt={isKamalWarning ? -2 : 0}
            bodyLean={globalT < 28.0 || isKamalWarning ? 3 : 0}
            lookX={2}
          />

          <RayhanActor
            x={1440}
            y={962}
            scale={1.3}
            flipX={true}
            expression={
              isRayhanTurn
                ? globalT > 32.0
                  ? "annoyed"
                  : "defensive"
                : isKamalWarning
                  ? "defensive"
                  : "annoyed"
            }
            gestureKeyframes={[
              { startSec: 20.5, gesture: "idle" },
              { startSec: 28.4, gesture: "gesturingOut" },
              { startSec: 32.95, gesture: "dismissiveWave" },
              { startSec: 35.9, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={rayhanMouth}
            headTilt={isRayhanTurn ? 4 : -2}
            bodyLean={isRayhanTurn ? 3 : -2}
            lookX={isKamalWarning ? -1 : 2}
          />
        </svg>

        <ManagerDeskForeground />
        <ForegroundOfficePlant side="left" yOffset={24} />
      </CameraShotRig>

      <CinematicVignette strength={0.26} />
    </div>
  );
};
