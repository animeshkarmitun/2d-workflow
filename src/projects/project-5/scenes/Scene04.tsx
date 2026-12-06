import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { computeSquashStretch } from "../../../lib/cartoonMotion";
import {
  BabluCharacter,
  MasterCharacter,
  NupurCharacter,
  ShaplaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  ClassroomBackdrop,
  SlateProp,
} from "../components/Backdrops";
import {
  LocationPillOverlay,
  computeActiveZoom,
} from "../components/SceneOverlays";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s4Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const OUTLINE = "#0f172a";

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
    <SlateProp x={342} y={580} scale={0.55} rot={-5} chalkWriting={true} />
    <SlateProp x={495} y={580} scale={0.55} rot={5} chalkWriting={true} />
    <SlateProp x={655} y={580} scale={0.55} rot={-3} chalkWriting={false} />
  </g>
);

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const shaplaMouth = getCharacterMouth("shapla", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const nupurMouth = getCharacterMouth("nupur", globalSec);

  const masterY = groundYFor("master", 695);
  const nupurY = groundYFor("nupur", 695);
  const shaplaY = groundYFor("shapla", 695);
  const babluY = groundYFor("bablu", 695);

  const ambientBg08 = AMBIENT_LOCATIONS.BG08_morning;

  // S22 (117.18s – 123.42s): Bench three-shot — Nupur hand half-raised, Shapla & Bablu lean in
  if (globalSec < SHOT_TIMES.S22.endSec) {
    const cut1End = 120.75;
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S22.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.44,
        toZoom: 1.54,
        focusX: 470,
        focusY: 495,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S22.endSec),
        fromZoom: 1.48,
        toZoom: 1.56,
        focusX: 515,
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
              gesture="comfortReach"
              expression="sad"
              headTilt={-3}
            />
            <ShaplaCharacter
              x={495}
              y={shaplaY}
              flip={true}
              lookX={3}
              bodyLean={-8}
              headTilt={-5}
              expression="neutral"
              gesture="idle"
              mouthOpen={shaplaMouth}
            />
            <BabluCharacter
              x={660}
              y={babluY}
              flip={true}
              lookX={3}
              bodyLean={-6}
              headTilt={4}
              expression="shocked"
              gesture="plead"
              mouthOpen={babluMouth}
            />
            <FrontDeskForegroundOverlay />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef9c3" />
        <CinematicVignette strength={0.24} />
        <LocationPillOverlay globalSec={globalSec} sceneStartSec={SCENE_START} />
      </AbsoluteFill>
    );
  }

  // S23 (123.42s – 128.76s): Bablu stands eagerly waving ("স্যার! নুপুর কিছু কইবো!") -> Master turns
  if (globalSec < SHOT_TIMES.S23.endSec) {
    const cut1End = 126.15;
    const standFrame = toLocalFrame(SHOT_TIMES.S23.startSec) + 2;
    const babluSquash = computeSquashStretch(frame, standFrame, FPS, 0.14);
    const isMasterCut = globalSec >= cut1End;

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S23.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.24,
        toZoom: 1.32,
        focusX: 660,
        focusY: 485,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S23.endSec),
        fromZoom: 1.38,
        toZoom: 1.48,
        focusX: 1120,
        focusY: 460,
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
              gesture="comfortReach"
              expression="sad"
              headTilt={2}
            />
            <ShaplaCharacter
              x={495}
              y={shaplaY}
              flip={false}
              lookX={3}
              expression="neutral"
              gesture="idle"
              headTilt={4}
            />
            <BabluCharacter
              x={660}
              y={babluY - 12}
              flip={false}
              lookX={3}
              expression="relieved"
              gesture="reachLeft"
              squashX={babluSquash.scaleX}
              squashY={babluSquash.scaleY}
              mouthOpen={babluMouth}
            />
            <FrontDeskForegroundOverlay />

            <MasterCharacter
              x={1160}
              y={masterY}
              flip={true}
              lookX={3}
              expression="gentle"
              gesture={isMasterCut ? "comfortReach" : "idle"}
              headTilt={isMasterCut ? 4 : 0}
              mouthOpen={masterMouth}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef9c3" />
        <CinematicVignette strength={0.24} />
      </AbsoluteFill>
    );
  }

  // S24 (128.76s – 132.02s): Tight close-up on Nupur lowering her arm smoothly as she remembers Montu
  if (globalSec < SHOT_TIMES.S24.endSec) {
    const lowerSec = 129.45;
    const armLowered = globalSec >= lowerSec;
    const headTilt = interpolate(
      globalSec,
      [SHOT_TIMES.S24.startSec, 130.6],
      [-2, 8],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S24.startSec),
        endSec: toLocalSec(SHOT_TIMES.S24.endSec),
        fromZoom: 1.8,
        toZoom: 1.9,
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
              chalkBoxPresent={true}
              lighting="morning"
            />
            <AmbientSceneLayer
              setting={ambientBg08.setting}
              mood="sad"
              cameraZoom={zoom}
              fps={FPS}
              fanPos={ambientBg08.fanPos}
              steamPos={ambientBg08.steamPos}
            />

            <NupurCharacter
              x={340}
              y={nupurY}
              flip={false}
              lookX={armLowered ? 1 : 3}
              lookY={armLowered ? 2 : 0}
              expression="sad"
              gesture={armLowered ? "idle" : "comfortReach"}
              headTilt={Number(headTilt.toFixed(2))}
              mouthOpen={nupurMouth}
            />
            <ShaplaCharacter
              x={495}
              y={shaplaY}
              flip={true}
              lookX={3}
              expression="neutral"
              gesture="handOnHeart"
              headTilt={-3}
            />
            <FrontDeskForegroundOverlay />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.32} />
      </AbsoluteFill>
    );
  }

  // S25 (132.02s – 135.76s): Cut to Bablu thumping down ("ধুর! নাটকই হইলো না।")
  if (globalSec < SHOT_TIMES.S25.endSec) {
    const sitSec = 132.35;
    const sitFrame = toLocalFrame(sitSec);
    const sitSquash = computeSquashStretch(frame, sitFrame, FPS, 0.17);
    const babluCurrentY = interpolate(
      globalSec,
      [SHOT_TIMES.S25.startSec, sitSec],
      [babluY - 12, babluY + 4],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S25.startSec),
        endSec: toLocalSec(SHOT_TIMES.S25.endSec),
        fromZoom: 1.6,
        toZoom: 1.68,
        focusX: 660,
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
              mood="calm"
              cameraZoom={zoom}
              fps={FPS}
              fanPos={ambientBg08.fanPos}
              steamPos={ambientBg08.steamPos}
            />

            <BabluCharacter
              x={660}
              y={babluCurrentY}
              flip={false}
              lookX={-3}
              expression="sad"
              gesture="waveOff"
              headTilt={6}
              squashX={sitSquash.scaleX}
              squashY={sitSquash.scaleY}
              mouthOpen={babluMouth}
            />
            <FrontDeskForegroundOverlay />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S26 (135.76s – 144.04s): Two-shot Nupur looking down at desk & Shapla nudging her
  const cut1End = 138.75;
  const shotsS26: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S26.startSec),
      endSec: toLocalSec(cut1End),
      fromZoom: 1.54,
      toZoom: 1.64,
      focusX: 445,
      focusY: 495,
    },
    {
      startSec: toLocalSec(cut1End),
      endSec: toLocalSec(SHOT_TIMES.S26.endSec),
      fromZoom: 1.66,
      toZoom: 1.76,
      focusX: 395,
      focusY: 495,
    },
  ];
  const zoomS26 = computeActiveZoom(shotsS26, localSec);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shotsS26} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <ClassroomBackdrop
            boardMode="wrong54"
            chalkBoxPresent={true}
            lighting="morning"
          />
          <AmbientSceneLayer
            setting={ambientBg08.setting}
            mood="sad"
            cameraZoom={zoomS26}
            fps={FPS}
            fanPos={ambientBg08.fanPos}
            steamPos={ambientBg08.steamPos}
          />

          <NupurCharacter
            x={360}
            y={nupurY}
            flip={false}
            lookX={1}
            lookY={2}
            headTilt={10}
            expression="sad"
            gesture="idle"
            mouthOpen={nupurMouth}
          />
          <ShaplaCharacter
            x={520}
            y={shaplaY}
            flip={true}
            lookX={3}
            bodyLean={-7}
            headTilt={-3}
            expression="shocked"
            gesture="comfortReach"
            mouthOpen={shaplaMouth}
          />
          <FrontDeskForegroundOverlay />
        </svg>
      </CameraShotRig>
      <CinematicVignette strength={0.3} />
    </AbsoluteFill>
  );
};
