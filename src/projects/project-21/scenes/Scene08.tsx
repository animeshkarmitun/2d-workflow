import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import {
  FPS,
  SCENE_TIMES,
  VOICE_SEGMENTS,
  getCharacterMouth,
  getGapRange,
} from "../storyData";
import {
  ChairmanActor,
  KamalActor,
  NabilActor,
  RayhanActor,
  SajibActor,
} from "../components/Cast";
import {
  BoardroomBackdrop,
  BoardroomTableForeground,
  ForegroundOfficePlant,
  OfficeDeskBackdrop,
  ReportErrorInsert,
  WorkstationDeskForeground,
} from "../components/Backdrops";

const lt = (globalSec: number) => globalSec - SCENE_TIMES.s8Start;

export const Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s8Start + localT;

  const reportGap = getGapRange("cutaway-report");
  const segKamal = VOICE_SEGMENTS[48]; // 335.86 -> 342.34
  const segNabilAsk = VOICE_SEGMENTS[49]; // 342.69 -> 347.17
  const segRayhanBrush = VOICE_SEGMENTS[50]; // 347.52 -> 349.28
  const segRayhanWhisper = VOICE_SEGMENTS[51]; // 351.63 -> 362.99
  const segSajibSave = VOICE_SEGMENTS[52]; // 363.64 -> 371.88
  const segNabilRelieved = VOICE_SEGMENTS[53]; // 372.23 -> 377.83
  const segChairmanPraise = VOICE_SEGMENTS[54]; // 378.23 -> 383.67

  const isPhaseA = globalT < reportGap.startSec;
  const isPhaseB = globalT >= reportGap.startSec && globalT < reportGap.endSec;
  const isPhaseC = globalT >= reportGap.endSec && globalT < 363.3;
  const isPhaseD = globalT >= 363.3 && globalT < 378.0;

  const phaseAShots: CameraShot[] = [
    {
      startSec: lt(SCENE_TIMES.s8Start),
      endSec: lt(339.1),
      fromZoom: 1.0,
      toZoom: 1.08,
      focusX: 960,
      focusY: 510,
      screenTargetX: 960,
      screenTargetY: 475,
      easing: "smooth",
      handheldIntensity: 0.14,
    },
    {
      startSec: lt(339.1),
      endSec: lt(342.6),
      fromZoom: 1.46,
      toZoom: 1.52,
      focusX: 420,
      focusY: 495,
      screenTargetX: 600,
      screenTargetY: 465,
      easing: "smooth",
      handheldIntensity: 0.15,
    },
    {
      startSec: lt(342.6),
      endSec: lt(345.0),
      fromZoom: 1.48,
      toZoom: 1.54,
      focusX: 1480,
      focusY: 495,
      screenTargetX: 1320,
      screenTargetY: 465,
      easing: "snap",
      handheldIntensity: 0.16,
    },
    {
      startSec: lt(345.0),
      endSec: lt(347.4),
      fromZoom: 1.48,
      toZoom: 1.55,
      focusX: 420,
      focusY: 495,
      screenTargetX: 600,
      screenTargetY: 465,
      easing: "snap",
      handheldIntensity: 0.15,
    },
    {
      startSec: lt(347.4),
      endSec: lt(reportGap.startSec),
      fromZoom: 1.51,
      toZoom: 1.56,
      focusX: 1480,
      focusY: 490,
      screenTargetX: 1340,
      screenTargetY: 460,
      easing: "smooth",
      handheldIntensity: 0.17,
    },
  ];

  const phaseCShots: CameraShot[] = [
    { startSec: lt(reportGap.endSec), endSec: lt(354.1), fromZoom: 1.08, toZoom: 1.2, focusX: 1120, focusY: 510, screenTargetX: 1020, screenTargetY: 468, easing: "snap", handheldIntensity: 0.2 },
    { startSec: lt(354.1), endSec: lt(356.8), fromZoom: 1.26, toZoom: 1.38, fromRollDeg: 0, toRollDeg: -0.7, focusX: 1120, focusY: 492, screenTargetX: 1040, screenTargetY: 454, easing: "snap", handheldIntensity: 0.21 },
    { startSec: lt(356.8), endSec: lt(359.8), fromZoom: 1.36, toZoom: 1.46, fromRollDeg: -0.7, toRollDeg: -1.0, focusX: 1120, focusY: 482, screenTargetX: 1040, screenTargetY: 448, easing: "smooth", handheldIntensity: 0.21 },
    { startSec: lt(359.8), endSec: lt(363.3), fromZoom: 1.44, toZoom: 1.56, fromRollDeg: -0.8, toRollDeg: -1.2, focusX: 1120, focusY: 472, screenTargetX: 1040, screenTargetY: 444, easing: "snap", handheldIntensity: 0.22 },
  ];

  const phaseDShots: CameraShot[] = [
    { startSec: lt(363.3), endSec: lt(366.3), fromZoom: 1.0, toZoom: 1.09, focusX: 960, focusY: 510, screenTargetX: 960, screenTargetY: 480, easing: "snap", handheldIntensity: 0.19 },
    { startSec: lt(366.3), endSec: lt(369.3), fromZoom: 1.66, toZoom: 1.74, focusX: 500, focusY: 495, screenTargetX: 840, screenTargetY: 454, easing: "snap", handheldIntensity: 0.17 },
    { startSec: lt(369.3), endSec: lt(372.1), fromZoom: 1.66, toZoom: 1.73, focusX: 1420, focusY: 495, screenTargetX: 1080, screenTargetY: 454, easing: "snap", handheldIntensity: 0.16 },
    { startSec: lt(372.1), endSec: lt(375.2), fromZoom: 1.67, toZoom: 1.76, focusX: 1420, focusY: 492, screenTargetX: 1080, screenTargetY: 452, easing: "snap", handheldIntensity: 0.15 },
    { startSec: lt(375.2), endSec: lt(378.0), fromZoom: 1.09, toZoom: 1.02, focusX: 960, focusY: 505, screenTargetX: 960, screenTargetY: 475, easing: "smooth", handheldIntensity: 0.12 },
  ];

  const phaseEShots: CameraShot[] = [
    {
      startSec: lt(378.0),
      endSec: lt(381.1),
      fromZoom: 1.46,
      toZoom: 1.52,
      focusX: 420,
      focusY: 495,
      screenTargetX: 600,
      screenTargetY: 465,
      easing: "smooth",
      handheldIntensity: 0.14,
    },
    {
      startSec: lt(381.1),
      endSec: lt(SCENE_TIMES.s8End),
      fromZoom: 1.08,
      toZoom: 1.0,
      focusX: 960,
      focusY: 510,
      screenTargetX: 960,
      screenTargetY: 475,
      easing: "smooth",
      handheldIntensity: 0.13,
    },
  ];

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
      {isPhaseA ? (
        <CameraShotRig shots={phaseAShots} fps={FPS}>
          <BoardroomBackdrop chairs={[380, 960, 1545]} />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <KamalActor
              x={380}
              y={945}
              scale={1.25}
              flipX={false}
              expression="calm"
              gesture="idle"
              gestureKeyframes={[
                { startSec: SCENE_TIMES.s8Start, gesture: "idle" },
                { startSec: segKamal.startSec + 0.05, gesture: "calmOpenPalm" },
                { startSec: 339.2, gesture: "gesturingOut" },
                { startSec: segKamal.endSec + 0.2, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("kamal", globalT)}
              bodyLean={globalT >= segKamal.startSec && globalT <= segKamal.endSec ? 2 : 0}
              lookX={3}
            />
            <NabilActor
              x={960}
              y={948}
              scale={1.24}
              flipX={globalT < 342.4}
              expression={globalT >= segNabilAsk.startSec && globalT <= segNabilAsk.endSec + 0.3 ? "warm" : "calm"}
              gesture="idle"
              gestureKeyframes={[
                { startSec: SCENE_TIMES.s8Start, gesture: "idle" },
                { startSec: segNabilAsk.startSec + 0.05, gesture: "handOnChest" },
                { startSec: 345.1, gesture: "calmOpenPalm" },
                { startSec: segNabilAsk.endSec + 0.2, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("nabil", globalT)}
              headTilt={globalT >= segNabilAsk.startSec && globalT <= segNabilAsk.endSec ? 3 : 0}
              lookX={2}
            />
            <RayhanActor
              x={1545}
              y={945}
              scale={1.25}
              flipX={true}
              expression={
                globalT >= segRayhanBrush.startSec
                  ? "smug"
                  : globalT >= segNabilAsk.startSec
                    ? "defensive"
                    : "annoyed"
              }
              gesture="idle"
              gestureKeyframes={[
                { startSec: SCENE_TIMES.s8Start, gesture: "idle" },
                { startSec: segRayhanBrush.startSec + 0.05, gesture: "dismissiveWave" },
                { startSec: segRayhanBrush.endSec + 0.12, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("rayhan", globalT)}
              headTilt={globalT >= segRayhanBrush.startSec ? -3 : -2}
              lookX={2}
            />
          </svg>
          <BoardroomTableForeground />
          <ForegroundOfficePlant side="right" />
        </CameraShotRig>
      ) : isPhaseB ? (
        <Sequence
          from={Math.floor(lt(reportGap.startSec) * FPS)}
          durationInFrames={Math.ceil((reportGap.endSec - reportGap.startSec) * FPS) + 3}
        >
          <ReportErrorInsert />
        </Sequence>
      ) : isPhaseC ? (
        <CameraShotRig shots={phaseCShots} fps={FPS}>
          <OfficeDeskBackdrop />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <RayhanActor
              x={1120}
              y={962}
              scale={1.34}
              flipX={true}
              expression={globalT < 353.3 ? "shocked" : "smug"}
              holdShockMouth={globalT >= 351.75 && globalT <= 352.45}
              gesture="idle"
              gestureKeyframes={[
                { startSec: reportGap.endSec, gesture: "idle" },
                { startSec: segRayhanWhisper.startSec + 0.08, gesture: "thinkingChin" },
                { startSec: 355.2, gesture: "dismissiveWave" },
                { startSec: 358.8, gesture: "pointingUp" },
                { startSec: segRayhanWhisper.endSec - 0.15, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("rayhan", globalT)}
              headTilt={globalT < 355.2 ? 3 : -3}
              bodyLean={globalT >= 355.2 ? -2 : 2}
              lookX={globalT < 355.2 ? 0.5 : 2}
              lookY={globalT < 354.5 ? 2 : -1}
            />
          </svg>
          <WorkstationDeskForeground />
          <ForegroundOfficePlant side="right" />
        </CameraShotRig>
      ) : isPhaseD ? (
        <CameraShotRig shots={phaseDShots} fps={FPS}>
          <OfficeDeskBackdrop />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <SajibActor
              x={500}
              y={962}
              scale={1.32}
              flipX={false}
              expression={globalT < 368.1 ? "worried" : "happy"}
              sweatDrop={globalT >= 363.6 && globalT < 371.9}
              gesture="idle"
              gestureKeyframes={[
                { startSec: 363.3, gesture: "idle" },
                { startSec: segSajibSave.startSec + 0.05, gesture: "leaningWarn" },
                { startSec: 367.2, gesture: "gesturingOut" },
                { startSec: 370.0, gesture: "calmOpenPalm" },
                { startSec: segSajibSave.endSec + 0.22, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("sajib", globalT)}
              bodyLean={globalT >= segSajibSave.startSec && globalT <= 368.0 ? 3 : 0}
              lookX={2}
            />
            <NabilActor
              x={1420}
              y={962}
              scale={1.32}
              flipX={true}
              expression={
                globalT < 365.4
                  ? "worried"
                  : globalT < 367.2
                    ? "shocked"
                    : globalT < 369.8
                      ? "worried"
                      : "happy"
              }
              sweatDrop={globalT >= 364.0 && globalT < 370.0}
              holdShockMouth={globalT >= 365.4 && globalT <= 366.15}
              gesture="idle"
              gestureKeyframes={[
                { startSec: 363.3, gesture: "idle" },
                { startSec: 365.35, gesture: "shockedRaise" },
                { startSec: 367.5, gesture: "idle" },
                { startSec: segNabilRelieved.startSec + 0.05, gesture: "handOnChest" },
                { startSec: 375.2, gesture: "gesturingOut" },
                { startSec: segNabilRelieved.endSec - 0.1, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("nabil", globalT)}
              headTilt={globalT >= 370.0 ? 3 : -2}
              lookX={2}
            />
          </svg>
          <WorkstationDeskForeground />
          <ForegroundOfficePlant side="left" />
        </CameraShotRig>
      ) : (
        <CameraShotRig shots={phaseEShots} fps={FPS}>
          <BoardroomBackdrop chairs={[380, 960, 1545]} />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <ChairmanActor
              x={380}
              y={945}
              scale={1.25}
              flipX={false}
              expression="happy"
              gesture="idle"
              gestureKeyframes={[
                { startSec: 378.0, gesture: "idle" },
                { startSec: segChairmanPraise.startSec + 0.08, gesture: "gesturingOut" },
                { startSec: 380.8, gesture: "calmOpenPalm" },
                { startSec: segChairmanPraise.endSec + 0.15, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("chairman", globalT)}
              lookX={3}
            />
            <NabilActor
              x={960}
              y={948}
              scale={1.24}
              flipX={true}
              expression="happy"
              gesture="idle"
              gestureKeyframes={[
                { startSec: 378.0, gesture: "idle" },
                { startSec: 380.4, gesture: "handOnChest" },
                { startSec: 383.5, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={0}
              headTilt={3}
              lookX={2}
            />
            <RayhanActor
              x={1545}
              y={945}
              scale={1.25}
              flipX={true}
              expression={globalT < 381.0 ? "hurt" : "sad"}
              sweatDrop={globalT >= 378.2 && globalT < 383.8}
              gesture="idle"
              gestureKeyframes={[{ startSec: 378.0, gesture: "idle" }]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={0}
              headTilt={globalT < 381.0 ? 5 : 8}
              bodyLean={2}
              lookX={1}
              lookY={3}
            />
          </svg>
          <BoardroomTableForeground />
          <ForegroundOfficePlant side="right" />
        </CameraShotRig>
      )}

      {!isPhaseB && <CinematicVignette strength={isPhaseC ? 0.48 : 0.36} />}
    </div>
  );
};
