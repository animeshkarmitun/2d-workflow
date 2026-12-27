import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  ForegroundOfficePlant,
  GroupChatInsert,
  ManagerCabinBackdrop,
  ManagerDeskForeground,
  OfficeDeskBackdrop,
  WorkstationDeskForeground,
} from "../components/Backdrops";
import { KamalActor, RayhanActor, SajibActor } from "../components/Cast";
import { FPS, SCENE_TIMES, getCharacterMouth, getGapRange } from "../storyData";

/**
 * Scene 4 (137.62s – 189.48s): Group Chat Blunder & Cabin Warning
 * - Sub-phase A (137.62 – 139.62s): Silent 2.0s GroupChatInsert cutaway.
 * - Sub-phase B (139.62 – 153.15s): Open-plan desk — Sajib panics over the blunder, Rayhan doubles down.
 * - Sub-phase C (153.15 – 189.48s): Kamal's cabin — measured warning vs. Rayhan's arrogance.
 */
export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s4Start + localT;

  const groupChatGap = getGapRange("cutaway-groupchat");
  const isGroupChat = globalT < groupChatGap.endSec;
  const isDeskPhase = globalT >= groupChatGap.endSec && globalT < 153.15;

  if (isGroupChat) {
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <GroupChatInsert />
        <CinematicVignette strength={0.22} />
      </div>
    );
  }

  if (isDeskPhase) {
    const sajibMouth = getCharacterMouth("sajib", globalT);
    const rayhanMouth = getCharacterMouth("rayhan", globalT);
    const isRayhanReply = globalT >= 147.4;

    const deskShots: CameraShot[] = [
      { startSec: 2.0, endSec: 4.15, fromZoom: 1.05, toZoom: 1.13, fromPanX: 0, toPanX: 0, fromPanY: 0, toPanY: 12, easing: "snap", handheldIntensity: 0.16 },
      { startSec: 4.15, endSec: 6.95, fromZoom: 1.64, toZoom: 1.74, focusX: 500, focusY: 556, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.19 },
      { startSec: 6.95, endSec: 8.45, fromZoom: 1.65, toZoom: 1.71, focusX: 1420, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.16 },
      { startSec: 8.45, endSec: 9.78, fromZoom: 1.66, toZoom: 1.76, focusX: 500, focusY: 552, screenTargetX: 760, screenTargetY: 512, easing: "snap", handheldIntensity: 0.2 },
      { startSec: 9.78, endSec: 12.6, fromZoom: 1.64, toZoom: 1.74, focusX: 1420, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.17 },
      { startSec: 12.6, endSec: 15.53, fromZoom: 1.09, toZoom: 1.17, fromPanX: 0, toPanX: 0, fromPanY: 8, toPanY: 16, easing: "smooth", handheldIntensity: 0.15 },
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
              expression={isRayhanReply ? "worried" : globalT >= 143.0 ? "annoyed" : "worried"}
              sweatDrop={globalT >= 139.95 && globalT < 147.25}
              gestureKeyframes={[
                { startSec: 139.62, gesture: "idle" },
                { startSec: 140.05, gesture: "leaningWarn" },
                { startSec: 143.2, gesture: "gesturingOut" },
                { startSec: 147.15, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={sajibMouth}
              headTilt={isRayhanReply ? -3 : 2}
              bodyLean={isRayhanReply ? -1 : 4}
              lookX={2}
            />

            <RayhanActor
              x={1420}
              y={962}
              scale={1.32}
              flipX={true}
              expression={isRayhanReply ? (globalT >= 150.2 ? "smug" : "defensive") : "annoyed"}
              gestureKeyframes={[
                { startSec: 139.62, gesture: "idle" },
                { startSec: 147.65, gesture: "gesturingOut" },
                { startSec: 150.4, gesture: "dismissiveWave" },
                { startSec: 152.95, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={rayhanMouth}
              headTilt={isRayhanReply ? 4 : -1}
              bodyLean={isRayhanReply ? 2 : -1}
              lookX={2}
            />
          </svg>

          <WorkstationDeskForeground />
          <ForegroundOfficePlant side="right" yOffset={24} />
        </CameraShotRig>

        <CinematicVignette strength={0.24} />
      </div>
    );
  }

  // Sub-phase C (153.15 – 189.48s): Manager's Cabin confrontation
  const kamalMouth = getCharacterMouth("kamal", globalT);
  const rayhanMouth = getCharacterMouth("rayhan", globalT);

  const isKamalOpen = globalT < 165.45;
  const isRayhanDef1 = globalT >= 165.45 && globalT < 170.95;
  const isKamalFirm = globalT >= 170.95 && globalT < 178.55;
  const isRayhanDef2 = globalT >= 178.55 && globalT < 185.0;
  const isKamalHurt = globalT >= 185.0;

  const cabinShots: CameraShot[] = [
    { startSec: 15.53, endSec: 17.85, fromZoom: 1.05, toZoom: 1.12, fromPanX: 0, toPanX: 0, fromPanY: 0, toPanY: 12, easing: "smooth", handheldIntensity: 0.13 },
    { startSec: 17.85, endSec: 20.6, fromZoom: 1.63, toZoom: 1.72, focusX: 480, focusY: 556, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.16 },
    { startSec: 20.6, endSec: 22.8, fromZoom: 1.64, toZoom: 1.7, focusX: 1440, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.15 },
    { startSec: 22.8, endSec: 25.4, fromZoom: 1.1, toZoom: 1.18, fromPanX: 0, toPanX: 0, fromPanY: 10, toPanY: 18, easing: "smooth", handheldIntensity: 0.15 },
    { startSec: 25.4, endSec: 27.85, fromZoom: 1.66, toZoom: 1.75, focusX: 480, focusY: 552, screenTargetX: 760, screenTargetY: 512, easing: "snap", handheldIntensity: 0.17 },
    { startSec: 27.85, endSec: 30.65, fromZoom: 1.65, toZoom: 1.75, focusX: 1440, focusY: 554, screenTargetX: 1160, screenTargetY: 512, easing: "snap", handheldIntensity: 0.18 },
    { startSec: 30.65, endSec: 33.32, fromZoom: 1.64, toZoom: 1.7, focusX: 480, focusY: 556, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.16 },
    { startSec: 33.32, endSec: 36.2, fromZoom: 1.64, toZoom: 1.72, focusX: 480, focusY: 554, screenTargetX: 760, screenTargetY: 512, easing: "smooth", handheldIntensity: 0.15 },
    { startSec: 36.2, endSec: 38.4, fromZoom: 1.64, toZoom: 1.71, focusX: 1440, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.16 },
    { startSec: 38.4, endSec: 40.92, fromZoom: 1.72, toZoom: 1.8, focusX: 480, focusY: 550, screenTargetX: 760, screenTargetY: 512, easing: "snap", handheldIntensity: 0.17 },
    { startSec: 40.92, endSec: 44.3, fromZoom: 1.64, toZoom: 1.72, focusX: 1440, focusY: 556, screenTargetX: 1160, screenTargetY: 515, easing: "snap", handheldIntensity: 0.16 },
    { startSec: 44.3, endSec: 47.4, fromZoom: 1.09, toZoom: 1.17, fromPanX: 0, toPanX: 0, fromPanY: 12, toPanY: 18, fromRollDeg: 0, toRollDeg: -0.65, easing: "smooth", handheldIntensity: 0.16 },
    { startSec: 47.4, endSec: 49.7, fromZoom: 1.63, toZoom: 1.71, focusX: 480, focusY: 558, screenTargetX: 760, screenTargetY: 515, easing: "snap", handheldIntensity: 0.14 },
    { startSec: 49.7, endSec: 51.86, fromZoom: 1.67, toZoom: 1.74, focusX: 480, focusY: 554, screenTargetX: 760, screenTargetY: 512, easing: "smooth", handheldIntensity: 0.13 },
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
              isKamalHurt
                ? "hurt"
                : isRayhanDef2
                  ? "angry"
                  : isRayhanDef1
                    ? "annoyed"
                    : "angry"
            }
            angerMark={globalT >= 157.0 && globalT < 164.0}
            gestureKeyframes={[
              { startSec: 153.15, gesture: "idle" },
              { startSec: 153.45, gesture: "calmOpenPalm" },
              { startSec: 154.65, gesture: "idle" },
              { startSec: 155.25, gesture: "gesturingOut" },
              { startSec: 160.5, gesture: "calmOpenPalm" },
              { startSec: 165.1, gesture: "idle" },
              { startSec: 171.25, gesture: "gesturingOut" },
              { startSec: 174.95, gesture: "pointingUp" },
              { startSec: 178.2, gesture: "idle" },
              { startSec: 185.4, gesture: "calmOpenPalm" },
              { startSec: 188.95, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={kamalMouth}
            headTilt={isKamalHurt ? -6 : isKamalFirm ? 1 : isRayhanDef2 ? -3 : 0}
            bodyLean={isKamalHurt ? -2 : isKamalOpen || isKamalFirm ? 2 : 0}
            lookX={isKamalHurt ? 0 : 2}
            lookY={isKamalHurt ? 2 : 0}
          />

          <RayhanActor
            x={1440}
            y={962}
            scale={1.3}
            flipX={true}
            expression={
              isRayhanDef2
                ? "angry"
                : isRayhanDef1
                  ? "angry"
                  : isKamalHurt
                    ? "smug"
                    : "annoyed"
            }
            angerMark={globalT >= 166.2 && globalT < 170.5}
            gestureKeyframes={[
              { startSec: 153.15, gesture: "idle" },
              { startSec: 165.8, gesture: "gesturingOut" },
              { startSec: 168.4, gesture: "pointingUp" },
              { startSec: 170.6, gesture: "idle" },
              { startSec: 178.85, gesture: "dismissiveWave" },
              { startSec: 182.2, gesture: "gesturingOut" },
              { startSec: 184.6, gesture: "idle" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={rayhanMouth}
            headTilt={isRayhanDef1 || isRayhanDef2 ? 4 : -1}
            bodyLean={isRayhanDef1 || isRayhanDef2 ? 3 : -2}
            lookX={2}
          />
        </svg>

        <ManagerDeskForeground />
        <ForegroundOfficePlant side="left" yOffset={24} />
      </CameraShotRig>

      <CinematicVignette strength={isKamalHurt ? 0.34 : 0.27} />
    </div>
  );
};
