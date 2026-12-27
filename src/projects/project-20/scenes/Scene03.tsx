import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  ForegroundOfficePlant,
  OfficeDeskBackdrop,
  PromotionEmailInsert,
  WorkstationDeskForeground,
} from "../components/Backdrops";
import { RayhanActor, SajibActor } from "../components/Cast";
import {
  FPS,
  SCENE3_EMAIL_BEAT_SEC,
  SCENE_TIMES,
  TOTAL_DURATION_SEC,
  getCharacterMouth,
} from "../storyData";

/**
 * Scene 3 (44.30s – 68.89s): Office Desk Warning & Emotional Realization
 * - Silent 1.45s laptop HR email cutaway + smooth DipToBlack bridge into Sajib
 * - Both actors stay mounted continuously; solo zooms (>=1.62) push partner cleanly off-screen
 * - All cuts land on exact sentence/clause pauses.
 */
export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.scene3Start + localT;

  const isEmailCutaway = localT < SCENE3_EMAIL_BEAT_SEC;

  const sajibMouth = getCharacterMouth("sajib", globalT);
  const rayhanMouth = getCharacterMouth("rayhan", globalT);

  const rayhanGaspStart = 55.95;
  const rayhanGaspPeakEnd = 56.7;
  const rayhanLineEnd = 59.55;
  const isFinalBeat = globalT >= 66.8;

  const endFadeOpacity = interpolate(
    globalT,
    [TOTAL_DURATION_SEC - 0.85, TOTAL_DURATION_SEC - 0.05],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const shots: CameraShot[] = [
    // 1.45–4.95s (45.75–49.25s): Solo Sajib ("দেখিস রায়হান, তোর কাজ সবাই জানে।")
    {
      startSec: SCENE3_EMAIL_BEAT_SEC,
      endSec: 4.95,
      fromZoom: 1.62,
      toZoom: 1.7,
      focusX: 500,
      focusY: 560,
      screenTargetX: 780,
      screenTargetY: 515,
      easing: "smooth",
      handheldIntensity: 0.13,
    },
    // 4.95–10.85s (49.25–55.15s): Two-shot ("কিন্তু যেদিন বসকে... পদোন্নতির রাস্তা বন্ধ করে দিলি।")
    {
      startSec: 4.95,
      endSec: 10.85,
      fromZoom: 1.08,
      toZoom: 1.18,
      fromPanX: 0,
      toPanX: 0,
      fromPanY: 12,
      toPanY: 20,
      easing: "smooth",
      handheldIntensity: 0.15,
    },
    // 10.85–15.65s (55.15–59.95s): Solo Rayhan stunned ("মানে, নাবিলকে পদোন্নতি দিল, আমাকে নয়?")
    {
      startSec: 10.85,
      endSec: 15.65,
      fromZoom: 1.62,
      toZoom: 1.74,
      focusX: 1420,
      focusY: 550,
      screenTargetX: 1120,
      screenTargetY: 515,
      fromRollDeg: 0,
      toRollDeg: 1.2,
      easing: "snap",
      handheldIntensity: 0.24,
    },
    // 15.65–19.25s (59.95–63.55s): Solo Sajib ("মানুষ শুধু ভালো কর্মচারী খোঁজে না রে।")
    {
      startSec: 15.65,
      endSec: 19.25,
      fromZoom: 1.62,
      toZoom: 1.7,
      focusX: 500,
      focusY: 555,
      screenTargetX: 780,
      screenTargetY: 515,
      easing: "smooth",
      handheldIntensity: 0.13,
    },
    // 19.25–25.00s (63.55–69.30s): Solo Rayhan realization hold over final moral line
    {
      startSec: 19.25,
      endSec: 25.0,
      fromZoom: 1.62,
      toZoom: 1.74,
      focusX: 1420,
      focusY: 550,
      screenTargetX: 1080,
      screenTargetY: 515,
      easing: "smooth",
      handheldIntensity: 0.1,
    },
  ];

  if (isEmailCutaway) {
    return (
      <div style={{ position: "absolute", inset: 0 }}>
        <PromotionEmailInsert />
        <CinematicVignette strength={0.2} />
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <CameraShotRig
        shots={shots}
        fps={FPS}
        shakeEvents={[{ startFrame: Math.round(12.55 * FPS), intensity: 7, durationFrames: 10 }]}
      >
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
            blinkOffset={22}
            expression={globalT >= 59.5 ? "hurt" : "worried"}
            gestureKeyframes={[
              { startSec: 45.7, gesture: "idle" },
              { startSec: 46.1, gesture: "leaningWarn" },
              { startSec: 49.45, gesture: "gesturingOut" },
              { startSec: 54.9, gesture: "idle" },
              { startSec: 60.4, gesture: "calmOpenPalm" },
              { startSec: 63.4, gesture: "handOnChest" },
              { startSec: 67.6, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={sajibMouth}
            headTilt={globalT >= 59.5 ? -3 : 2}
            bodyLean={globalT >= 46.1 && (globalT < 54.8 || globalT >= 59.8) ? 4 : 1}
            lookX={2}
          />

          <RayhanActor
            x={1420}
            y={962}
            scale={1.32}
            flipX={true}
            expression={
              globalT >= rayhanLineEnd
                ? "hurt"
                : globalT >= rayhanGaspStart
                  ? "shocked"
                  : "annoyed"
            }
            holdShockMouth={globalT >= rayhanGaspStart && globalT <= rayhanGaspPeakEnd}
            gestureKeyframes={[
              { startSec: 45.7, gesture: "idle" },
              { startSec: 55.8, gesture: "shockedRaise" },
              { startSec: 59.65, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={rayhanMouth}
            headTilt={
              globalT >= rayhanLineEnd
                ? -7
                : globalT >= rayhanGaspStart
                  ? 3
                  : 0
            }
            bodyLean={
              globalT >= rayhanGaspStart && globalT < rayhanLineEnd
                ? -4
                : globalT >= rayhanLineEnd
                  ? -2
                  : 0
            }
            tremble={globalT >= rayhanGaspStart && globalT <= rayhanLineEnd}
            lookX={globalT >= rayhanLineEnd ? -1 : 2}
            lookY={globalT >= rayhanLineEnd ? 2 : 0}
          />
        </svg>

        <WorkstationDeskForeground />
        <ForegroundOfficePlant side="right" yOffset={24} />
      </CameraShotRig>

      <CinematicVignette strength={isFinalBeat ? 0.42 : 0.24} />

      {endFadeOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#0f172a",
            opacity: endFadeOpacity,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}
    </div>
  );
};
