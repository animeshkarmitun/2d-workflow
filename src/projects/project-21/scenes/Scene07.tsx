import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  ForegroundOfficePlant,
  ManagerCabinBackdrop,
  ManagerDeskForeground,
  OfficeDeskBackdrop,
  PromotionEmailInsert,
  WorkstationDeskForeground,
} from "../components/Backdrops";
import { KamalActor, RayhanActor, SajibActor } from "../components/Cast";
import { FPS, SCENE_TIMES, getCharacterMouth, getGapRange } from "../storyData";

/**
 * Scene 7 (276.45s – 335.51s): Promotion Shock & Leadership Lesson
 * - Sub-phase A (276.45 – 278.45s): Silent 2.0s PromotionEmailInsert cutaway.
 * - Sub-phase B (278.45 – 318.00s): Kamal's cabin — Rayhan erupts; Kamal explains true leadership.
 * - Sub-phase C (318.00 – 335.51s): Open-plan desk — Sajib reminds Rayhan that respect earns trust.
 */
export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s7Start + localT;

  const emailGap = getGapRange("cutaway-email");
  const isEmailCutaway = globalT < emailGap.endSec;
  const isCabinPhase = globalT >= emailGap.endSec && globalT < 318.0;

  if (isEmailCutaway) {
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <PromotionEmailInsert />
        <CinematicVignette strength={0.22} />
      </div>
    );
  }

  if (isCabinPhase) {
    const kamalMouth = getCharacterMouth("kamal", globalT);
    const rayhanMouth = getCharacterMouth("rayhan", globalT);

    const isRayhanShock = globalT < 285.2;
    const isKamalCalm = globalT >= 285.2 && globalT < 287.48;
    const isRayhanBurst = globalT >= 287.48 && globalT < 295.1;
    const isKamalLesson1 = globalT >= 295.1 && globalT < 303.1;
    const isRayhanAsk = globalT >= 303.1 && globalT < 305.1;
    const isKamalLesson2 = globalT >= 305.1;
    const isRayhanSilentHit = globalT >= 314.0;

    const cabinShots: CameraShot[] = [
      { startSec: 2.0, endSec: 5.5, fromZoom: 1.65, toZoom: 1.78, focusX: 1440, focusY: 554, screenTargetX: 1160, screenTargetY: 512, fromRollDeg: 0, toRollDeg: 0.9, easing: "snap", handheldIntensity: 0.23 },
      { startSec: 5.5, endSec: 8.78, fromZoom: 1.09, toZoom: 1.16, fromPanX: 0, toPanX: 0, fromPanY: 8, toPanY: 16, fromRollDeg: 0.5, toRollDeg: 0, easing: "smooth", handheldIntensity: 0.17 },
      { startSec: 8.78, endSec: 11.05, fromZoom: 1.63, toZoom: 1.7, focusX: 480, focusY: 558, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.13 },
      { startSec: 11.05, endSec: 14.9, fromZoom: 1.64, toZoom: 1.75, focusX: 1440, focusY: 554, screenTargetX: 1160, screenTargetY: 512, easing: "snap", handheldIntensity: 0.19 },
      { startSec: 14.9, endSec: 18.65, fromZoom: 1.1, toZoom: 1.18, fromPanX: 0, toPanX: 0, fromPanY: 10, toPanY: 16, easing: "smooth", handheldIntensity: 0.16 },
      { startSec: 18.65, endSec: 21.3, fromZoom: 1.63, toZoom: 1.71, focusX: 480, focusY: 558, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
      { startSec: 21.3, endSec: 23.4, fromZoom: 1.65, toZoom: 1.73, focusX: 1440, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.15 },
      { startSec: 23.4, endSec: 26.68, fromZoom: 1.71, toZoom: 1.8, focusX: 480, focusY: 550, screenTargetX: 760, screenTargetY: 512, easing: "snap", handheldIntensity: 0.15 },
      { startSec: 26.68, endSec: 28.66, fromZoom: 1.64, toZoom: 1.72, focusX: 1440, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.16 },
      { startSec: 28.66, endSec: 31.3, fromZoom: 1.63, toZoom: 1.71, focusX: 480, focusY: 558, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.13 },
      { startSec: 31.3, endSec: 33.4, fromZoom: 1.66, toZoom: 1.75, focusX: 1440, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
      { startSec: 33.4, endSec: 37.55, fromZoom: 1.07, toZoom: 1.15, fromPanX: 0, toPanX: 0, fromPanY: 8, toPanY: 16, easing: "smooth", handheldIntensity: 0.13 },
      { startSec: 37.55, endSec: 41.55, fromZoom: 1.64, toZoom: 1.75, focusX: 1440, focusY: 556, screenTargetX: 1140, screenTargetY: 512, easing: "snap", handheldIntensity: 0.14 },
    ];

    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <CameraShotRig shots={cabinShots} fps={FPS}>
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
              expression={
                isKamalCalm
                  ? "calm"
                  : "serious"
              }
              gestureKeyframes={[
                { startSec: 278.45, gesture: "idle" },
                { startSec: 285.55, gesture: "calmOpenPalm" },
                { startSec: 287.2, gesture: "idle" },
                { startSec: 295.45, gesture: "gesturingOut" },
                { startSec: 299.15, gesture: "pointingUp" },
                { startSec: 302.75, gesture: "idle" },
                { startSec: 305.4, gesture: "calmOpenPalm" },
                { startSec: 309.9, gesture: "gesturingOut" },
                { startSec: 317.45, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={kamalMouth}
              headTilt={isKamalLesson2 ? 1 : 0}
              bodyLean={isKamalLesson1 || isKamalLesson2 ? 2 : 0}
              lookX={2}
            />

            <RayhanActor
              x={1440}
              y={962}
              scale={1.3}
              flipX={true}
              expression={
                isRayhanShock
                  ? globalT >= 281.95
                    ? "angry"
                    : "shocked"
                  : isRayhanBurst
                    ? "angry"
                    : isRayhanAsk
                      ? "defensive"
                      : isRayhanSilentHit
                        ? "hurt"
                        : isKamalLesson1 || isKamalLesson2
                          ? "worried"
                          : "defensive"
              }
              angerMark={
                (globalT >= 282.0 && globalT < 285.0) ||
                (globalT >= 287.6 && globalT < 294.9)
              }
              sweatDrop={globalT >= 295.3 && globalT < 317.7}
              gestureKeyframes={[
                { startSec: 278.45, gesture: "idle" },
                { startSec: 278.75, gesture: "shockedRaise" },
                { startSec: 281.9, gesture: "gesturingOut" },
                { startSec: 284.85, gesture: "idle" },
                { startSec: 287.8, gesture: "gesturingOut" },
                { startSec: 291.4, gesture: "handOnChest" },
                { startSec: 294.75, gesture: "idle" },
                { startSec: 303.4, gesture: "gesturingOut" },
                { startSec: 304.85, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={rayhanMouth}
              holdShockMouth={globalT >= 278.83 && globalT <= 279.6}
              tremble={globalT >= 278.83 && globalT <= 281.0}
              headTilt={isRayhanSilentHit ? -6 : isRayhanShock ? 2 : 0}
              bodyLean={isRayhanShock || isRayhanBurst ? 4 : isRayhanSilentHit ? -2 : 0}
              lookX={isRayhanSilentHit ? 0 : 2}
              lookY={isRayhanSilentHit ? 3 : 0}
            />
          </svg>

          <ManagerDeskForeground />
          <ForegroundOfficePlant side="left" yOffset={24} />
        </CameraShotRig>

        <CinematicVignette strength={isRayhanSilentHit ? 0.34 : 0.27} />
      </div>
    );
  }

  // Sub-phase C (318.00 – 335.51s): Open-plan desk reflection with Sajib
  const sajibMouth = getCharacterMouth("sajib", globalT);
  const rayhanMouth = getCharacterMouth("rayhan", globalT);

  const isRayhanHurt = globalT >= 326.25 && globalT < 330.1;
  const isSajibWarm = globalT >= 330.1;

  const deskShots: CameraShot[] = [
    { startSec: 41.55, endSec: 44.3, fromZoom: 1.05, toZoom: 1.13, fromPanX: 0, toPanX: 0, fromPanY: 0, toPanY: 12, easing: "smooth", handheldIntensity: 0.12 },
    { startSec: 44.3, endSec: 47.2, fromZoom: 1.63, toZoom: 1.72, focusX: 500, focusY: 558, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.13 },
    { startSec: 47.2, endSec: 49.85, fromZoom: 1.64, toZoom: 1.71, focusX: 1420, focusY: 558, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.13 },
    { startSec: 49.85, endSec: 53.65, fromZoom: 1.63, toZoom: 1.72, focusX: 1420, focusY: 558, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.13 },
    { startSec: 53.65, endSec: 56.3, fromZoom: 1.64, toZoom: 1.71, focusX: 500, focusY: 558, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.12 },
    { startSec: 56.3, endSec: 59.06, fromZoom: 1.08, toZoom: 1.16, fromPanX: 0, toPanX: 0, fromPanY: 8, toPanY: 16, easing: "smooth", handheldIntensity: 0.12 },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <CameraShotRig shots={deskShots} fps={FPS}>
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
            expression={isSajibWarm ? "warm" : "worried"}
            gestureKeyframes={[
              { startSec: 318.0, gesture: "idle" },
              { startSec: 318.45, gesture: "calmOpenPalm" },
              { startSec: 322.2, gesture: "handOnChest" },
              { startSec: 325.95, gesture: "idle" },
              { startSec: 330.4, gesture: "calmOpenPalm" },
              { startSec: 334.9, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={sajibMouth}
            headTilt={isSajibWarm ? 2 : -1}
            bodyLean={2}
            lookX={2}
          />

          <RayhanActor
            x={1420}
            y={962}
            scale={1.32}
            flipX={true}
            expression={isRayhanHurt ? "hurt" : "sad"}
            gestureKeyframes={[
              { startSec: 318.0, gesture: "idle" },
              { startSec: 326.6, gesture: "handOnChest" },
              { startSec: 329.8, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={rayhanMouth}
            headTilt={isRayhanHurt ? -4 : -5}
            bodyLean={-2}
            lookX={isRayhanHurt ? 1 : 0}
            lookY={2}
          />
        </svg>

        <WorkstationDeskForeground />
        <ForegroundOfficePlant side="right" yOffset={24} />
      </CameraShotRig>

      <CinematicVignette strength={0.23} />
    </div>
  );
};
