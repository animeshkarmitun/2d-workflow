import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BabluCharacter,
  KalachanGoat,
  MasterCharacter,
  NupurCharacter,
  ShaplaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  ChalkBoxProp,
  ChalkPieceProp,
  ClassroomBackdrop,
  SlateProp,
  VillageRoadBackdrop,
} from "../components/Backdrops";
import {
  TitleCardOverlay,
  computeActiveZoom,
} from "../components/SceneOverlays";
import {
  FPS,
  KALACHAN_BLEATS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  getKalachanMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s1Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const OUTLINE = "#0f172a";

/**
 * Foreground wooden desk plank overlay so seated students sit naturally behind the front desk.
 */
const FrontDeskForegroundOverlay: React.FC = () => (
  <g>
    <rect
      x={220}
      y={584}
      width={540}
      height={22}
      rx={4}
      fill="#b45309"
      stroke={OUTLINE}
      strokeWidth={4}
    />
    <line x1={232} y1={594} x2={748} y2={594} stroke="#78350f" strokeWidth={2} opacity={0.55} />
    <SlateProp x={342} y={580} scale={0.55} rot={-6} chalkWriting={true} />
    <SlateProp x={492} y={580} scale={0.55} rot={4} chalkWriting={true} />
    <SlateProp x={648} y={580} scale={0.55} rot={-3} chalkWriting={false} />
  </g>
);

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const masterMouth = getCharacterMouth("master", globalSec);
  const nupurMouth = getCharacterMouth("nupur", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);

  const masterY = groundYFor("master", 695);
  const nupurY = groundYFor("nupur", 695);
  const shaplaY = groundYFor("shapla", 695);
  const babluY = groundYFor("bablu", 695);

  const ambientBg08 = AMBIENT_LOCATIONS.BG08_morning;
  const ambientBg05 = AMBIENT_LOCATIONS.BG05;

  // S01 (0.00s – 6.16s): Master writes "৭ × ৮ = ৫৪" & turns to class; Nupur notices mistake
  if (globalSec < SHOT_TIMES.S01.endSec) {
    const turnSec = 2.25;
    const cut1End = 2.85;
    const isWriting = globalSec < turnSec;
    const turnFrame = toLocalFrame(turnSec);
    const masterFollow = computeFollowThrough(frame, turnFrame, FPS, {
      amplitude: 6,
    });
    const noticedWrong = globalSec >= 4.15;

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S01.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.12,
        toZoom: 1.22,
        focusX: 960,
        focusY: 435,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S01.endSec),
        fromZoom: 1.26,
        toZoom: 1.38,
        focusX: 735,
        focusY: 480,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <ClassroomBackdrop
              boardMode="wrong54"
              chalkBoxPresent={true}
              lighting="morning"
            />
            <AmbientSceneLayer
              setting={ambientBg08.setting}
              mood={ambientBg08.mood}
              cameraZoom={zoom}
              fps={FPS}
              fanPos={ambientBg08.fanPos}
              steamPos={ambientBg08.steamPos}
            />

            {/* Seated students behind front desk */}
            <NupurCharacter
              x={340}
              y={nupurY}
              flip={false}
              lookX={3}
              lookY={-1}
              expression={noticedWrong ? "shocked" : "neutral"}
              gesture="idle"
              headTilt={noticedWrong ? -6 : 2}
            />
            <ShaplaCharacter
              x={490}
              y={shaplaY}
              flip={false}
              lookX={3}
              expression="neutral"
              gesture="idle"
              headTilt={3}
            />
            <BabluCharacter
              x={650}
              y={babluY}
              flip={false}
              lookX={3}
              lookY={1}
              expression="neutral"
              gesture="idle"
              bodyLean={5}
            />
            <FrontDeskForegroundOverlay />

            {/* Jalal Master turning from blackboard */}
            <MasterCharacter
              x={1080}
              y={masterY}
              flip={true}
              lookX={isWriting ? -1 : 3}
              lookY={isWriting ? -2 : 0}
              expression="neutral"
              gesture={
                isWriting
                  ? "comfortReach"
                  : globalSec < 4.5
                    ? "comfortReach"
                    : "waveOff"
              }
              bodyLean={isWriting ? -4 : 0}
              headTilt={isWriting ? -5 : 2}
              followThroughLag={isWriting ? 0 : masterFollow}
              mouthOpen={masterMouth}
            />
            {isWriting && (
              <ChalkPieceProp
                x={1012}
                y={458 + Math.sin(frame * 0.45) * 4}
                scale={0.85}
                rot={-35}
              />
            )}
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef9c3" />
        <CinematicVignette strength={0.22} />
      </AbsoluteFill>
    );
  }

  // S02 (6.16s – 8.84s): Tight close-up on Nupur raising her hand ("স্যার! সাত আটে…")
  if (globalSec < SHOT_TIMES.S02.endSec) {
    const raiseFrame = toLocalFrame(SHOT_TIMES.S02.startSec) + 2;
    const nupurSquash = computeSquashStretch(frame, raiseFrame, FPS, 0.08);
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S02.startSec),
        endSec: toLocalSec(SHOT_TIMES.S02.endSec),
        fromZoom: 1.72,
        toZoom: 1.82,
        focusX: 350,
        focusY: 495,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <ClassroomBackdrop
              boardMode="wrong54"
              chalkBoxPresent={true}
              lighting="morning"
            />
            <AmbientSceneLayer
              setting={ambientBg08.setting}
              mood={ambientBg08.mood}
              cameraZoom={zoom}
              fps={FPS}
              fanPos={ambientBg08.fanPos}
              steamPos={ambientBg08.steamPos}
            />

            <NupurCharacter
              x={340}
              y={nupurY}
              flip={false}
              lookX={3}
              expression="shocked"
              gesture="comfortReach"
              headTilt={-3}
              squashX={nupurSquash.scaleX}
              squashY={nupurSquash.scaleY}
              mouthOpen={nupurMouth}
            />
            <ShaplaCharacter
              x={490}
              y={shaplaY}
              flip={false}
              lookX={-3}
              expression="neutral"
              gesture="idle"
              headTilt={5}
            />
            <FrontDeskForegroundOverlay />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef9c3" />
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S03 (8.84s – 14.82s): Master asks "কী, নুপুর?" -> Bablu points to window -> Kalachan snatches & chews chalk box!
  if (globalSec < SHOT_TIMES.S03.endSec) {
    const cut1End = 10.45;
    const snatchSec = 10.95;
    const snatchDoneSec = 11.55;
    const bleatStart = KALACHAN_BLEATS[0].startSec;
    const snatchFrame = toLocalFrame(snatchSec);
    const babluStandFrame = toLocalFrame(10.5);

    const shakeEvents: ShakeEvent[] = [
      { startFrame: snatchFrame, durationFrames: 10, intensity: 10 },
    ];
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S03.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.4,
        toZoom: 1.5,
        focusX: 1080,
        focusY: 465,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S03.endSec),
        fromZoom: 1.14,
        toZoom: 1.24,
        focusX: 1120,
        focusY: 455,
        shakeEvents,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const isClassAlert = globalSec >= cut1End;
    const chalkSnatched = globalSec >= snatchSec;
    const chalkT = interpolate(
      globalSec,
      [snatchSec, snatchDoneSec],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const chalkPos = computeArcPosition(
      chalkT,
      { x: 1238, y: 500 },
      { x: 1472, y: 348 },
      105
    );
    const isBleating =
      globalSec >= bleatStart && globalSec <= KALACHAN_BLEATS[0].endSec;
    const babluSquash = computeSquashStretch(frame, babluStandFrame, FPS, 0.14);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              {/* Clips Kalachan cleanly above the window sill (y <= 434) */}
              <clipPath id="p5-s03-window-clip">
                <rect x={1350} y={140} width={450} height={295} />
              </clipPath>
            </defs>

            <ClassroomBackdrop
              boardMode="wrong54"
              chalkBoxPresent={!chalkSnatched}
              lighting="morning"
            />
            <AmbientSceneLayer
              setting={ambientBg08.setting}
              mood={isClassAlert ? "tense" : ambientBg08.mood}
              cameraZoom={zoom}
              fps={FPS}
              fanPos={ambientBg08.fanPos}
              steamPos={ambientBg08.steamPos}
            />

            {/* Kalachan poking head through open right window behind sill */}
            <g clipPath="url(#p5-s03-window-clip)">
              <KalachanGoat
                x={1565}
                y={455}
                flip={true}
                pose="pokeHead"
                expression={isBleating ? "happy" : "chewing"}
                mouthOpen={kalachanMouth}
                headTilt={isBleating ? -10 : 6}
              />
            </g>
            {/* Window sill ledge bar framing Kalachan cleanly */}
            <rect
              x={1422}
              y={430}
              width={346}
              height={16}
              rx={3}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={3.8}
            />

            {/* Snatched ChalkBox flying from Master's table into Kalachan's jaws */}
            {chalkSnatched && (
              <ChalkBoxProp
                x={chalkT < 1 ? chalkPos.x : 1472}
                y={
                  chalkT < 1
                    ? chalkPos.y
                    : 348 + Math.sin(frame * 0.5) * 4
                }
                scale={0.78}
                empty={false}
              />
            )}

            {/* Students */}
            <NupurCharacter
              x={340}
              y={nupurY}
              flip={false}
              lookX={3}
              expression="shocked"
              gesture="comfortReach"
              headTilt={-2}
            />
            <ShaplaCharacter
              x={490}
              y={shaplaY}
              flip={false}
              lookX={3}
              expression={isClassAlert ? "relieved" : "neutral"}
              gesture={isClassAlert ? "handOnHeart" : "idle"}
              headTilt={4}
              mouthOpen={isClassAlert ? 0.22 : 0}
            />
            <BabluCharacter
              x={650}
              y={isClassAlert ? babluY - 12 : babluY}
              flip={false}
              lookX={3}
              expression={isClassAlert ? "shocked" : "neutral"}
              gesture="idle"
              pointingRight={isClassAlert}
              squashX={isClassAlert ? babluSquash.scaleX : 1}
              squashY={isClassAlert ? babluSquash.scaleY : 1}
              mouthOpen={babluMouth}
            />
            <FrontDeskForegroundOverlay />

            {/* Master */}
            <MasterCharacter
              x={1080}
              y={masterY}
              flip={!isClassAlert}
              lookX={3}
              expression={chalkSnatched ? "shocked" : "gentle"}
              gesture={
                chalkSnatched
                  ? "armsOutPanic"
                  : isClassAlert
                    ? "idle"
                    : "comfortReach"
              }
              glassesJump={chalkSnatched && globalSec < 12.6 ? 9 : 0}
              headTilt={chalkSnatched ? -6 : 4}
              mouthOpen={masterMouth}
            />
          </svg>
        </CameraShotRig>

        <SpeedLines
          startFrame={snatchFrame}
          durationFrames={6}
          direction="right"
          color="#fef08a"
          opacity={0.72}
        />
        <DustMotes count={12} color="#fef9c3" />
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S04 (14.82s – 17.50s): Tight freeze on Nupur with arm half-raised
  if (globalSec < SHOT_TIMES.S04.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S04.startSec),
        endSec: toLocalSec(SHOT_TIMES.S04.endSec),
        fromZoom: 1.8,
        toZoom: 1.92,
        focusX: 345,
        focusY: 495,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <ClassroomBackdrop
              boardMode="wrong54"
              chalkBoxPresent={false}
              lighting="morning"
            />
            <AmbientSceneLayer
              setting={ambientBg08.setting}
              mood={ambientBg08.mood}
              cameraZoom={zoom}
              fps={FPS}
              fanPos={ambientBg08.fanPos}
              steamPos={ambientBg08.steamPos}
            />

            <NupurCharacter
              x={340}
              y={nupurY}
              flip={false}
              lookX={3}
              expression="shocked"
              gesture="comfortReach"
              headTilt={-4}
              sweatDrop={true}
            />
            <ShaplaCharacter
              x={490}
              y={shaplaY}
              flip={false}
              lookX={-3}
              expression="gentle"
              gesture="idle"
              headTilt={6}
            />
            <FrontDeskForegroundOverlay />
          </svg>
        </CameraShotRig>
        <DustMotes count={10} color="#fef9c3" />
        <CinematicVignette strength={0.3} />
      </AbsoluteFill>
    );
  }

  // S05 (17.50s – 20.14s): Title Card "স্প্রিং মিয়া" over VillageRoadBackdrop
  const shotsS05: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S05.startSec),
      endSec: toLocalSec(SHOT_TIMES.S05.endSec),
      fromZoom: 1.02,
      toZoom: 1.1,
      focusX: 960,
      focusY: 500,
    },
  ];
  const zoomS05 = computeActiveZoom(shotsS05, localSec);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shotsS05} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <VillageRoadBackdrop titleCardMode={true} showTeaSmoke={true} />
          <AmbientSceneLayer
            setting={ambientBg05.setting}
            mood={ambientBg05.mood}
            cameraZoom={zoomS05}
            fps={FPS}
            wallY={ambientBg05.wallY}
            groundY={ambientBg05.groundY}
          />
        </svg>
      </CameraShotRig>
      <DustMotes count={20} color="#fef3c7" />
      <CinematicVignette strength={0.3} />
      <TitleCardOverlay globalSec={globalSec} sceneStartSec={SCENE_START} />
    </AbsoluteFill>
  );
};
