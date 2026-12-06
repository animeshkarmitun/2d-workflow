import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BabluCharacter,
  HabibCharacter,
  MontuCharacter,
  MorjinaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  MontuToolTinProp,
  TeaCupProp,
  TwoStallsRoadBackdrop,
  VillageRoadBackdrop,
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

const SCENE_START = SCENE_TIMES.s5Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const habibMouth = getCharacterMouth("habib", globalSec);
  const morjinaMouth = getCharacterMouth("morjina", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);

  const habibY = groundYFor("habib", 695);
  const morjinaY = groundYFor("morjina", 695);
  const babluY = groundYFor("bablu", 695);
  const montuY = groundYFor("montu", 695);

  const ambientBg07 = AMBIENT_LOCATIONS.BG07_day;
  const ambientBg05 = AMBIENT_LOCATIONS.BG05;

  // S27 (144.04s – 154.94s): Habib acts out spring accident to customer while Morjina sits quietly behind
  if (globalSec < SHOT_TIMES.S27.endSec) {
    const cut1End = 149.4;
    const hopSec = 147.0;
    const hopFrame = toLocalFrame(hopSec);
    const hopSquash = computeSquashStretch(frame, hopFrame, FPS, 0.16);
    const hopLift =
      globalSec >= hopSec && globalSec < hopSec + 0.45
        ? Math.sin(((globalSec - hopSec) / 0.45) * Math.PI) * 28
        : 0;

    const habibGesture =
      globalSec < 146.8
        ? "comfortReach"
        : globalSec < 150.2
          ? "armsOutPanic"
          : "waveOff";
    const habibExpr =
      globalSec >= 146.8 && globalSec < 150.2 ? "shocked" : "relieved";

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S27.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.38,
        toZoom: 1.48,
        focusX: 650,
        focusY: 485,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S27.endSec),
        fromZoom: 1.52,
        toZoom: 1.62,
        focusX: 635,
        focusY: 480,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="day" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood={ambientBg07.mood}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            {/* Morjina sitting quietly on bench behind Habib facing away/side with tea */}
            <MorjinaCharacter
              x={460}
              y={morjinaY}
              flip={true}
              lookX={3}
              expression="neutral"
              gesture="idle"
            />
            <TeaCupProp
              x={416}
              y={568}
              scale={0.86}
              variant="glass"
              hasTea={true}
              steam={true}
              heldByHand="left"
            />

            {/* Habib acting out spring mishap enthusiastically */}
            <HabibCharacter
              x={730}
              y={habibY - hopLift}
              flip={false}
              lookX={3}
              gamchaMode="shoulder"
              pocketPapers={1}
              expression={habibExpr}
              gesture={habibGesture}
              bodyLean={globalSec >= 150.2 ? -5 : 4}
              squashX={hopSquash.scaleX}
              squashY={hopSquash.scaleY}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef9c3" />
        <CinematicVignette strength={0.22} />
        <LocationPillOverlay globalSec={globalSec} sceneStartSec={SCENE_START} />
      </AbsoluteFill>
    );
  }

  // S28 (154.94s – 160.24s): Morjina turns slowly with calm sharp stare ("আমার মন্টুর কথা কন?"); Habib freezes awkwardly
  if (globalSec < SHOT_TIMES.S28.endSec) {
    const turnSec = 155.1;
    const turnFrame = toLocalFrame(turnSec);
    const hasTurned = globalSec >= turnSec;
    const morjinaFollow = computeFollowThrough(frame, turnFrame, FPS, {
      amplitude: 6,
    });

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S28.startSec),
        endSec: toLocalSec(SHOT_TIMES.S28.endSec),
        fromZoom: 1.6,
        toZoom: 1.7,
        focusX: 550,
        focusY: 475,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="day" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood="tense"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            <MorjinaCharacter
              x={460}
              y={morjinaY}
              flip={!hasTurned}
              lookX={3}
              expression="neutral"
              gesture="idle"
              headTilt={-4}
              followThroughLag={hasTurned ? morjinaFollow : 0}
              mouthOpen={morjinaMouth}
            />
            <TeaCupProp
              x={hasTurned ? 504 : 416}
              y={568}
              scale={0.86}
              variant="glass"
              hasTea={true}
              heldByHand={hasTurned ? "right" : "left"}
            />

            <HabibCharacter
              x={730}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode="shoulder"
              pocketPapers={1}
              expression="ashamed"
              gesture="plead"
              sweatDrop={true}
              headTilt={8}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.28} />
      </AbsoluteFill>
    );
  }

  // S29 (160.24s – 168.05s): VillageRoadBackdrop — Bablu singing rhyme passes Montu who freezes hurt
  if (globalSec < SHOT_TIMES.S29.endSec) {
    const cut1End = 164.35;
    const babluStopSec = 165.35;
    const montuStopSec = 164.1;
    const babluWalking = globalSec < babluStopSec;
    const montuWalking = globalSec < montuStopSec;

    const babluX = interpolate(
      globalSec,
      [SHOT_TIMES.S29.startSec, babluStopSec],
      [450, 760],
      {
        easing: Easing.out(Easing.quad),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );
    const montuX = interpolate(
      globalSec,
      [SHOT_TIMES.S29.startSec, montuStopSec],
      [1240, 1150],
      {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );
    const montuFollow = computeFollowThrough(
      frame,
      toLocalFrame(montuStopSec),
      FPS,
      { amplitude: 6 }
    );

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S29.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.15,
        toZoom: 1.24,
        focusX: 845,
        focusY: 495,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S29.endSec),
        fromZoom: 1.44,
        toZoom: 1.56,
        focusX: 1120,
        focusY: 500,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <VillageRoadBackdrop showTeaSmoke={true} />
            <AmbientSceneLayer
              setting={ambientBg05.setting}
              mood="sad"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg05.wallY}
              groundY={ambientBg05.groundY}
            />

            <BabluCharacter
              x={babluX}
              y={babluY}
              flip={false}
              lookX={3}
              pose={babluWalking ? "sideWalk" : "front"}
              walkPhase={
                babluWalking ? (globalSec - SHOT_TIMES.S29.startSec) * 11 : 0
              }
              expression="relieved"
              gesture={babluWalking ? "idle" : "comfortReach"}
              mouthOpen={babluMouth}
            />

            <MontuCharacter
              x={montuX}
              y={montuY}
              flip={true}
              lookX={3}
              pose={montuWalking ? "sideWalk" : "front"}
              walkPhase={
                montuWalking ? (globalSec - SHOT_TIMES.S29.startSec) * 8.5 : 0
              }
              expression="sad"
              headTilt={montuWalking ? 5 : 10}
              gesture={montuWalking ? "idle" : "handOnHeart"}
              sweatDrop={!montuWalking}
              followThroughLag={montuWalking ? 0 : montuFollow}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef9c3" />
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S30 (168.05s – 174.12s): Low bench angle — Montu hides closed MontuToolTinProp under middle bench
  const kickSec = 169.3;
  const kickFrame = toLocalFrame(kickSec);
  const kickSquash = computeSquashStretch(frame, kickFrame, FPS, 0.13);
  const tinX = interpolate(
    globalSec,
    [168.55, 171.55],
    [860, 960],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const shotsS30: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S30.startSec),
      endSec: toLocalSec(SHOT_TIMES.S30.endSec),
      fromZoom: 1.5,
      toZoom: 1.62,
      focusX: 860,
      focusY: 605,
    },
  ];
  const zoomS30 = computeActiveZoom(shotsS30, localSec);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shotsS30} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <TwoStallsRoadBackdrop
            lighting="day"
            medalState="none"
            montuTinUnderBench={false}
          />
          <AmbientSceneLayer
            setting={ambientBg07.setting}
            mood="sad"
            cameraZoom={zoomS30}
            fps={FPS}
            wallY={ambientBg07.wallY}
            groundY={ambientBg07.groundY}
          />

          <MontuCharacter
            x={790}
            y={montuY}
            flip={false}
            lookX={3}
            lookY={2}
            bodyLean={10}
            headTilt={12}
            expression="sad"
            gesture="comfortReach"
            squashX={kickSquash.scaleX}
            squashY={kickSquash.scaleY}
          />

          <MontuToolTinProp x={tinX} y={672} scale={0.85} open={false} />
        </svg>
      </CameraShotRig>
      <CinematicVignette strength={0.34} />
    </AbsoluteFill>
  );
};
