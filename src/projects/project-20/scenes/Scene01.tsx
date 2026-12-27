import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  BoardroomBackdrop,
  BoardroomTableForeground,
  ForegroundOfficePlant,
} from "../components/Backdrops";
import { ChairmanActor, KamalActor, RayhanActor } from "../components/Cast";
import { FPS, getCharacterMouth } from "../storyData";

/**
 * Scene 1 (0.00s – 20.50s): Boardroom Presentation Shock
 * - All 3 actors remain mounted continuously (zero vanishing actors or empty chairs!).
 * - Sentence-boundary cuts framed cleanly so off-screen actors sit 100% outside viewport.
 */
export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const chairmanMouth = getCharacterMouth("chairman", t);
  const kamalMouth = getCharacterMouth("kamal", t);
  const rayhanMouth = getCharacterMouth("rayhan", t);

  const rayhanInterrupted = t >= 11.45;
  const stingHit = t >= 19.15;

  const shots: CameraShot[] = [
    // 0.00–2.20s: Boardroom three-shot establisher ("খুব ভালো কাজ হয়েছে।")
    {
      startSec: 0,
      endSec: 2.2,
      fromZoom: 1.0,
      toZoom: 1.06,
      fromPanX: 0,
      toPanX: 0,
      fromPanY: 0,
      toPanY: 14,
      easing: "smooth",
      handheldIntensity: 0.12,
    },
    // 2.20–4.95s: Chairman + Kamal (left-clamped [0..1297], Rayhan 1545 off-screen)
    {
      startSec: 2.2,
      endSec: 4.95,
      fromZoom: 1.48,
      toZoom: 1.56,
      focusX: 430,
      focusY: 575,
      screenTargetX: 740,
      screenTargetY: 515,
      easing: "smooth",
      handheldIntensity: 0.13,
    },
    // 4.95–11.45s: Full 3-shot for Kamal crediting the whole team (ends after "করেছে।" at 11.42s)
    {
      startSec: 4.95,
      endSec: 11.45,
      fromZoom: 1.06,
      toZoom: 1.13,
      focusX: 960,
      focusY: 565,
      screenTargetX: 960,
      screenTargetY: 520,
      easing: "smooth",
      handheldIntensity: 0.13,
    },
    // 11.45–15.68s: Kamal + Rayhan 2-shot (right-clamped [568..1920], Chairman 380 off-screen)
    {
      startSec: 11.45,
      endSec: 15.68,
      fromZoom: 1.42,
      toZoom: 1.49,
      focusX: 1320,
      focusY: 565,
      screenTargetX: 960,
      screenTargetY: 518,
      easing: "smooth",
      handheldIntensity: 0.15,
    },
    // 15.68–19.15s: Tighter push-in on Kamal's grimace + Rayhan bragging (Chairman off-screen)
    {
      startSec: 15.68,
      endSec: 19.15,
      fromZoom: 1.49,
      toZoom: 1.57,
      focusX: 1350,
      focusY: 562,
      screenTargetX: 960,
      screenTargetY: 516,
      easing: "smooth",
      handheldIntensity: 0.18,
    },
    // 19.15–20.60s: L-cut reaction on Chairman + Kamal (left-clamped [0..1315], Rayhan off-screen)
    {
      startSec: 19.15,
      endSec: 20.6,
      fromZoom: 1.46,
      toZoom: 1.53,
      focusX: 520,
      focusY: 565,
      screenTargetX: 960,
      screenTargetY: 515,
      fromRollDeg: 0,
      toRollDeg: -0.9,
      easing: "snap",
      handheldIntensity: 0.22,
    },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <BoardroomBackdrop />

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
            expression={stingHit ? "serious" : rayhanInterrupted ? "neutral" : "warm"}
            gestureKeyframes={[
              { startSec: 0.15, gesture: "calmOpenPalm" },
              { startSec: 4.95, gesture: "idle" },
            ]}
            timeSec={t}
            fps={FPS}
            mouthOpen={chairmanMouth}
            headTilt={stingHit ? -4 : t < 4.72 ? 2 : 0}
            lookX={2}
          />

          <KamalActor
            x={960}
            y={948}
            scale={1.25}
            flipX={false}
            expression={stingHit ? "hurt" : rayhanInterrupted ? "annoyed" : "warm"}
            gestureKeyframes={[
              { startSec: 0, gesture: "idle" },
              { startSec: 5.15, gesture: "calmOpenPalm" },
              { startSec: 8.35, gesture: "gesturingOut" },
              { startSec: 11.45, gesture: "idle" },
            ]}
            timeSec={t}
            fps={FPS}
            mouthOpen={kamalMouth}
            headTilt={stingHit ? -6 : t >= 5.15 && t <= 11.4 ? 2 : 0}
            bodyLean={stingHit ? -2 : t >= 5.15 && t <= 11.4 ? 2 : 0}
            lookX={rayhanInterrupted ? 3 : 1}
          />

          <RayhanActor
            x={1545}
            y={945}
            scale={1.25}
            flipX={true}
            expression={rayhanInterrupted ? "smug" : "calm"}
            gestureKeyframes={[
              { startSec: 0, gesture: "idle" },
              { startSec: 11.55, gesture: "handOnChest" },
              { startSec: 15.7, gesture: "pointingUp" },
              { startSec: 19.9, gesture: "idle" },
            ]}
            timeSec={t}
            fps={FPS}
            mouthOpen={rayhanMouth}
            headTilt={rayhanInterrupted ? 4 : 0}
            bodyLean={rayhanInterrupted ? 3 : 0}
            lookX={2}
          />
        </svg>

        <BoardroomTableForeground />
        <ForegroundOfficePlant side="right" yOffset={24} />
      </CameraShotRig>

      <CinematicVignette strength={stingHit ? 0.34 : 0.18} />
    </div>
  );
};
