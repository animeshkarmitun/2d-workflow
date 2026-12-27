import React from "react";
import { Sequence, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  FPS,
  MORAL_CARD_START_SEC,
  SCENE_TIMES,
  TOTAL_DURATION_SEC,
  VOICE_SEGMENTS,
  getCharacterMouth,
  getGapRange,
} from "../storyData";
import {
  ChairmanActor,
  KamalActor,
  NabilActor,
  RayhanActor,
} from "../components/Cast";
import {
  BoardroomBackdrop,
  BoardroomTableForeground,
  ForegroundOfficePlant,
  ManagerCabinBackdrop,
  ManagerDeskForeground,
  MoralCardOverlay,
  OfficeDeskBackdrop,
  TitleCardOverlay,
  WorkstationDeskForeground,
} from "../components/Backdrops";

const lt = (globalSec: number) => globalSec - SCENE_TIMES.s10Start;

export const Scene10: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s10Start + localT;

  const titleGap = getGapRange("title-months"); // 493.64 -> 495.44
  const segRayhanNabil1 = VOICE_SEGMENTS[63]; // 450.00 -> 460.08
  const segNabilForgive = VOICE_SEGMENTS[64]; // 460.53 -> 468.93
  const segRayhanNabil2 = VOICE_SEGMENTS[65]; // 469.28 -> 472.96
  const segRayhanKamal = VOICE_SEGMENTS[66]; // 473.51 -> 483.67
  const segKamalForgive = VOICE_SEGMENTS[67]; // 484.17 -> 493.29
  const segChairmanFinal = VOICE_SEGMENTS[68]; // 495.79 -> 505.55
  const segRayhanFinal = VOICE_SEGMENTS[69]; // 505.95 -> 516.03
  const segKamalFinal = VOICE_SEGMENTS[70]; // 516.48 -> 522.96

  const isPhaseA = globalT < 473.25;
  const isPhaseB = globalT >= 473.25 && globalT < titleGap.startSec;
  const isTitleCard = globalT >= titleGap.startSec && globalT < titleGap.endSec;
  const isPhaseC = globalT >= titleGap.endSec && globalT < MORAL_CARD_START_SEC;

  const outroFade = interpolate(
    globalT,
    [TOTAL_DURATION_SEC - 0.9, TOTAL_DURATION_SEC - 0.05],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const phaseAShots: CameraShot[] = [
    { startSec: lt(SCENE_TIMES.s10Start), endSec: lt(452.6), fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 510, screenTargetX: 960, screenTargetY: 480, easing: "smooth", handheldIntensity: 0.12 },
    { startSec: lt(452.6), endSec: lt(455.3), fromZoom: 1.66, toZoom: 1.73, focusX: 500, focusY: 495, screenTargetX: 840, screenTargetY: 454, easing: "snap", handheldIntensity: 0.13 },
    { startSec: lt(455.3), endSec: lt(457.6), fromZoom: 1.65, toZoom: 1.71, focusX: 1420, focusY: 495, screenTargetX: 1080, screenTargetY: 454, easing: "snap", handheldIntensity: 0.12 },
    { startSec: lt(457.6), endSec: lt(460.35), fromZoom: 1.7, toZoom: 1.78, focusX: 500, focusY: 486, screenTargetX: 840, screenTargetY: 450, easing: "snap", handheldIntensity: 0.14 },
    { startSec: lt(460.35), endSec: lt(463.2), fromZoom: 1.66, toZoom: 1.74, focusX: 1420, focusY: 495, screenTargetX: 1080, screenTargetY: 454, easing: "snap", handheldIntensity: 0.13 },
    { startSec: lt(463.2), endSec: lt(465.4), fromZoom: 1.66, toZoom: 1.72, focusX: 500, focusY: 495, screenTargetX: 840, screenTargetY: 454, easing: "snap", handheldIntensity: 0.12 },
    { startSec: lt(465.4), endSec: lt(469.15), fromZoom: 1.04, toZoom: 1.11, focusX: 960, focusY: 505, screenTargetX: 960, screenTargetY: 475, easing: "smooth", handheldIntensity: 0.12 },
    { startSec: lt(469.15), endSec: lt(473.25), fromZoom: 1.66, toZoom: 1.74, focusX: 500, focusY: 495, screenTargetX: 840, screenTargetY: 454, easing: "snap", handheldIntensity: 0.13 },
  ];

  const phaseBShots: CameraShot[] = [
    { startSec: lt(473.25), endSec: lt(475.9), fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 510, screenTargetX: 960, screenTargetY: 480, easing: "smooth", handheldIntensity: 0.12 },
    { startSec: lt(475.9), endSec: lt(478.6), fromZoom: 1.66, toZoom: 1.73, focusX: 1440, focusY: 495, screenTargetX: 1080, screenTargetY: 454, easing: "snap", handheldIntensity: 0.13 },
    { startSec: lt(478.6), endSec: lt(481.2), fromZoom: 1.65, toZoom: 1.71, focusX: 480, focusY: 495, screenTargetX: 840, screenTargetY: 454, easing: "snap", handheldIntensity: 0.12 },
    { startSec: lt(481.2), endSec: lt(484.05), fromZoom: 1.72, toZoom: 1.8, focusX: 1440, focusY: 485, screenTargetX: 1080, screenTargetY: 450, easing: "snap", handheldIntensity: 0.14 },
    { startSec: lt(484.05), endSec: lt(486.9), fromZoom: 1.66, toZoom: 1.74, focusX: 480, focusY: 495, screenTargetX: 840, screenTargetY: 454, easing: "snap", handheldIntensity: 0.12 },
    { startSec: lt(486.9), endSec: lt(489.6), fromZoom: 1.66, toZoom: 1.72, focusX: 1440, focusY: 495, screenTargetX: 1080, screenTargetY: 454, easing: "snap", handheldIntensity: 0.12 },
    { startSec: lt(489.6), endSec: lt(titleGap.startSec), fromZoom: 1.09, toZoom: 1.02, focusX: 960, focusY: 505, screenTargetX: 960, screenTargetY: 475, easing: "smooth", handheldIntensity: 0.12 },
  ];

  const phaseCShots: CameraShot[] = [
    { startSec: lt(titleGap.endSec), endSec: lt(498.5), fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 510, screenTargetX: 960, screenTargetY: 475, easing: "smooth", handheldIntensity: 0.12 },
    { startSec: lt(498.5), endSec: lt(501.8), fromZoom: 1.46, toZoom: 1.54, focusX: 420, focusY: 495, screenTargetX: 600, screenTargetY: 462, easing: "snap", handheldIntensity: 0.13 },
    { startSec: lt(501.8), endSec: lt(505.75), fromZoom: 1.47, toZoom: 1.54, focusX: 1480, focusY: 495, screenTargetX: 1320, screenTargetY: 462, easing: "snap", handheldIntensity: 0.13 },
    { startSec: lt(505.75), endSec: lt(508.8), fromZoom: 1.48, toZoom: 1.56, focusX: 1480, focusY: 495, screenTargetX: 1320, screenTargetY: 462, easing: "snap", handheldIntensity: 0.13 },
    { startSec: lt(508.8), endSec: lt(511.8), fromZoom: 1.47, toZoom: 1.53, focusX: 420, focusY: 495, screenTargetX: 600, screenTargetY: 462, easing: "snap", handheldIntensity: 0.12 },
    { startSec: lt(511.8), endSec: lt(516.3), fromZoom: 1.04, toZoom: 1.12, focusX: 960, focusY: 505, screenTargetX: 960, screenTargetY: 475, easing: "smooth", handheldIntensity: 0.12 },
    { startSec: lt(516.3), endSec: lt(519.6), fromZoom: 1.47, toZoom: 1.54, focusX: 1480, focusY: 495, screenTargetX: 1320, screenTargetY: 462, easing: "snap", handheldIntensity: 0.13 },
    { startSec: lt(519.6), endSec: lt(MORAL_CARD_START_SEC), fromZoom: 1.1, toZoom: 1.0, focusX: 960, focusY: 510, screenTargetX: 960, screenTargetY: 475, easing: "smooth", handheldIntensity: 0.1 },
  ];

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
      {isPhaseA ? (
        <CameraShotRig shots={phaseAShots} fps={FPS}>
          <OfficeDeskBackdrop golden />
          <DustMotes count={20} color="#fef3c7" />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <RayhanActor
              x={500}
              y={962}
              scale={1.32}
              flipX={false}
              expression={
                globalT < 457.5
                  ? "hurt"
                  : globalT < segNabilForgive.startSec
                    ? "calm"
                    : "happy"
              }
              gesture="idle"
              gestureKeyframes={[
                { startSec: SCENE_TIMES.s10Start, gesture: "idle" },
                { startSec: segRayhanNabil1.startSec + 0.08, gesture: "handOnChest" },
                { startSec: 455.2, gesture: "calmOpenPalm" },
                { startSec: segRayhanNabil1.endSec + 0.18, gesture: "idle" },
                { startSec: segRayhanNabil2.startSec + 0.05, gesture: "handOnChest" },
                { startSec: segRayhanNabil2.endSec - 0.15, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("rayhan", globalT)}
              headTilt={globalT < segNabilForgive.startSec ? 5 : 2}
              lookX={3}
            />
            <NabilActor
              x={1420}
              y={962}
              scale={1.32}
              flipX={true}
              expression={globalT < segNabilForgive.startSec ? "calm" : "happy"}
              gesture="idle"
              gestureKeyframes={[
                { startSec: SCENE_TIMES.s10Start, gesture: "idle" },
                { startSec: segNabilForgive.startSec + 0.06, gesture: "calmOpenPalm" },
                { startSec: 464.5, gesture: "gesturingOut" },
                { startSec: segNabilForgive.endSec + 0.18, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("nabil", globalT)}
              headTilt={globalT >= segNabilForgive.startSec ? 2 : 0}
              lookX={2}
            />
          </svg>
          <WorkstationDeskForeground />
          <ForegroundOfficePlant side="right" />
        </CameraShotRig>
      ) : isPhaseB ? (
        <CameraShotRig shots={phaseBShots} fps={FPS}>
          <ManagerCabinBackdrop golden />
          <DustMotes count={20} color="#fef3c7" />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <KamalActor
              x={480}
              y={962}
              scale={1.32}
              flipX={false}
              expression={globalT < segKamalForgive.startSec ? "calm" : "happy"}
              gesture="idle"
              gestureKeyframes={[
                { startSec: 473.25, gesture: "idle" },
                { startSec: segKamalForgive.startSec + 0.06, gesture: "calmOpenPalm" },
                { startSec: 488.3, gesture: "gesturingOut" },
                { startSec: segKamalForgive.endSec - 0.15, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("kamal", globalT)}
              headTilt={globalT >= segKamalForgive.startSec ? 2 : 0}
              lookX={3}
            />
            <RayhanActor
              x={1440}
              y={962}
              scale={1.3}
              flipX={true}
              expression={
                globalT < 480.8
                  ? "hurt"
                  : globalT < segKamalForgive.startSec
                    ? "calm"
                    : "happy"
              }
              gesture="idle"
              gestureKeyframes={[
                { startSec: 473.25, gesture: "idle" },
                { startSec: segRayhanKamal.startSec + 0.06, gesture: "handOnChest" },
                { startSec: 478.2, gesture: "calmOpenPalm" },
                { startSec: segRayhanKamal.endSec + 0.18, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("rayhan", globalT)}
              headTilt={globalT < segKamalForgive.startSec ? 6 : 2}
              bodyLean={globalT < segKamalForgive.startSec ? 2 : 0}
              lookX={2}
            />
          </svg>
          <ManagerDeskForeground />
          <ForegroundOfficePlant side="left" />
        </CameraShotRig>
      ) : isTitleCard ? (
        <Sequence
          from={Math.floor(lt(titleGap.startSec) * FPS)}
          durationInFrames={Math.ceil((titleGap.endSec - titleGap.startSec) * FPS) + 3}
        >
          <TitleCardOverlay title="কয়েক মাস পর..." warm />
        </Sequence>
      ) : isPhaseC ? (
        <CameraShotRig shots={phaseCShots} fps={FPS}>
          <BoardroomBackdrop golden chairs={[380, 960, 1545]} />
          <DustMotes count={22} color="#fef3c7" />
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <ChairmanActor
              x={380}
              y={945}
              scale={1.26}
              flipX={false}
              expression="happy"
              gesture="idle"
              gestureKeyframes={[
                { startSec: titleGap.endSec, gesture: "idle" },
                { startSec: segChairmanFinal.startSec + 0.08, gesture: "gesturingOut" },
                { startSec: 500.6, gesture: "calmOpenPalm" },
                { startSec: segChairmanFinal.endSec + 0.18, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("chairman", globalT)}
              lookX={3}
            />
            <KamalActor
              x={960}
              y={948}
              scale={1.25}
              flipX={globalT < 505.7}
              expression="happy"
              gesture="idle"
              gestureKeyframes={[
                { startSec: titleGap.endSec, gesture: "idle" },
                { startSec: segKamalFinal.startSec + 0.06, gesture: "handOnChest" },
                { startSec: 519.6, gesture: "calmOpenPalm" },
                { startSec: segKamalFinal.endSec + 0.18, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("kamal", globalT)}
              headTilt={globalT >= segKamalFinal.startSec ? 2 : 0}
              lookX={2}
            />
            <RayhanActor
              x={1545}
              y={945}
              scale={1.25}
              flipX={true}
              expression="happy"
              gesture="idle"
              gestureKeyframes={[
                { startSec: titleGap.endSec, gesture: "idle" },
                { startSec: segRayhanFinal.startSec + 0.08, gesture: "handOnChest" },
                { startSec: 510.3, gesture: "gesturingOut" },
                { startSec: 513.5, gesture: "calmOpenPalm" },
                { startSec: segRayhanFinal.endSec + 0.18, gesture: "idle" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("rayhan", globalT)}
              headTilt={globalT >= segRayhanFinal.startSec ? 2 : 0}
              lookX={2}
            />
          </svg>
          <BoardroomTableForeground />
          <ForegroundOfficePlant side="right" />
        </CameraShotRig>
      ) : (
        <Sequence
          from={Math.floor(lt(MORAL_CARD_START_SEC) * FPS)}
          durationInFrames={Math.ceil((TOTAL_DURATION_SEC - MORAL_CARD_START_SEC) * FPS) + 3}
        >
          <MoralCardOverlay />
        </Sequence>
      )}

      {!isTitleCard && globalT < MORAL_CARD_START_SEC && <CinematicVignette strength={0.3} />}

      {outroFade > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#020617",
            opacity: outroFade,
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );
};
