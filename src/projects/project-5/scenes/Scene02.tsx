import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
} from "../../../components/CameraRig";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  HabibCharacter,
  KashemCharacter,
  MasterCharacter,
  MontuCharacter,
  RokeyaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  FoldedPaperProp,
  MasterWoodenRadioProp,
  MontuToolTinProp,
  OldTorchProp,
  SparkleStars,
  TwoStallsRoadBackdrop,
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

const SCENE_START = SCENE_TIMES.s2Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const OUTLINE = "#0f172a";

/**
 * Small wooden side-bench/stool at x=640 so MasterWoodenRadioProp sits solidly grounded at y=598.
 */
const SideBenchForRadio: React.FC = () => (
  <g>
    <ellipse cx={640} cy={698} rx={78} ry={8} fill="rgba(2, 6, 23, 0.28)" />
    <rect x={582} y={644} width={14} height={51} rx={3} fill="#5c3317" stroke={OUTLINE} strokeWidth={3.4} />
    <rect x={684} y={644} width={14} height={51} rx={3} fill="#5c3317" stroke={OUTLINE} strokeWidth={3.4} />
    <rect x={568} y={634} width={144} height={16} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.6} />
  </g>
);

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const montuMouth = getCharacterMouth("montu", globalSec);
  const daduMouth = getCharacterMouth("dadu", globalSec);
  const rokeyaMouth = getCharacterMouth("rokeya", globalSec);
  const habibMouth = getCharacterMouth("habib", globalSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const kashemMouth = getCharacterMouth("kashem", globalSec);

  const montuY = groundYFor("montu", 695);
  const daduY = groundYFor("dadu", 695);
  const rokeyaY = groundYFor("rokeya", 695);
  const habibY = groundYFor("habib", 695);
  const masterY = groundYFor("master", 695);
  const kashemY = groundYFor("kashem", 695);

  const ambientBg07 = AMBIENT_LOCATIONS.BG07_day;

  // S06 (20.14s – 25.58s): Montu tinkering with OldTorchProp beside MontuToolTinProp -> "জ্বললো!"
  if (globalSec < SHOT_TIMES.S06.endSec) {
    const litSec = 22.6;
    const isLit = globalSec >= litSec;
    const litFrame = toLocalFrame(litSec);
    const montuSquash = computeSquashStretch(frame, litFrame, FPS, 0.12);

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S06.startSec),
        endSec: toLocalSec(litSec),
        fromZoom: 1.38,
        toZoom: 1.48,
        focusX: 600,
        focusY: 520,
      },
      {
        startSec: toLocalSec(litSec),
        endSec: toLocalSec(SHOT_TIMES.S06.endSec),
        fromZoom: 1.62,
        toZoom: 1.74,
        focusX: 620,
        focusY: 505,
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

            {/* Habib tending his stall in left background */}
            <HabibCharacter
              x={310}
              y={habibY}
              flip={false}
              lookX={3}
              gamchaMode="shoulder"
              expression="neutral"
              gesture="idle"
            />

            {/* Montu kneeling over torch, then popping up excitedly on "জ্বললো!" */}
            <MontuCharacter
              x={590}
              y={isLit ? montuY : 537}
              flip={false}
              lookX={3}
              pose={isLit ? "front" : "kneel"}
              expression={isLit ? "relieved" : "neutral"}
              gesture={isLit ? "comfortReach" : "plead"}
              headTilt={isLit ? -5 : 8}
              squashX={isLit ? montuSquash.scaleX : 1}
              squashY={isLit ? montuSquash.scaleY : 1}
              mouthOpen={montuMouth}
            />

            {/* Open MontuToolTinProp beside him */}
            <MontuToolTinProp x={485} y={668} scale={0.9} open={true} />

            {/* OldTorchProp: open while adjusting, then closed & brightly lit */}
            <OldTorchProp
              x={isLit ? 648 : 636}
              y={isLit ? 534 : 596}
              scale={0.95}
              rot={isLit ? -12 : 4}
              open={!isLit}
              lit={isLit}
            />
            {isLit && (
              <SparkleStars
                positions={[
                  { x: 694, y: 505, scale: 0.9, phase: 0.2 },
                  { x: 722, y: 536, scale: 0.75, phase: 1.3 },
                ]}
              />
            )}
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef9c3" />
        <CinematicVignette strength={0.22} />
        <LocationPillOverlay globalSec={globalSec} sceneStartSec={SCENE_START} />
      </AbsoluteFill>
    );
  }

  // S07 (25.58s – 34.40s): Montu shares Nitai Mistri dream with Dadu ("সারাবি। আগে চা-টা দে।")
  if (globalSec < SHOT_TIMES.S07.endSec) {
    const daduTurnSec = 31.3;
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S07.startSec),
        endSec: toLocalSec(daduTurnSec),
        fromZoom: 1.44,
        toZoom: 1.56,
        focusX: 545,
        focusY: 485,
      },
      {
        startSec: toLocalSec(daduTurnSec),
        endSec: toLocalSec(SHOT_TIMES.S07.endSec),
        fromZoom: 1.6,
        toZoom: 1.7,
        focusX: 470,
        focusY: 465,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const daduSpeaking = globalSec >= daduTurnSec;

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

            <DaduCharacter
              x={455}
              y={daduY}
              flip={false}
              lookX={3}
              withCane={true}
              expression="gentle"
              gesture={daduSpeaking ? "comfortReach" : "idle"}
              headTilt={daduSpeaking ? 5 : 2}
              mouthOpen={daduMouth}
            />

            <MontuCharacter
              x={635}
              y={montuY}
              flip={true}
              lookX={3}
              bodyLean={-8}
              headTilt={6}
              expression={daduSpeaking ? "relieved" : "gentle"}
              gesture={daduSpeaking ? "idle" : "handOnHeart"}
              mouthOpen={montuMouth}
            />

            <MontuToolTinProp x={745} y={668} scale={0.85} open={true} />
            <OldTorchProp x={695} y={678} scale={0.78} open={false} lit={false} />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef9c3" />
        <CinematicVignette strength={0.22} />
      </AbsoluteFill>
    );
  }

  // S08 (34.40s – 42.26s): Rokeya hands market list to Habib -> Habib puts slip in chest pocket; Kashem watches
  if (globalSec < SHOT_TIMES.S08.endSec) {
    const cut1End = 39.35;
    const pocketTime = 39.65;
    const isInPocket = globalSec >= pocketTime;

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S08.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.44,
        toZoom: 1.55,
        focusX: 495,
        focusY: 470,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S08.endSec),
        fromZoom: 1.18,
        toZoom: 1.28,
        focusX: 980,
        focusY: 480,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const paperX = interpolate(
      globalSec,
      [38.0, pocketTime],
      [460, 548],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const paperY = interpolate(
      globalSec,
      [38.0, pocketTime],
      [518, 512],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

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

            <RokeyaCharacter
              x={390}
              y={rokeyaY}
              flip={false}
              lookX={3}
              expression="gentle"
              gesture={!isInPocket ? "comfortReach" : "idle"}
              mouthOpen={rokeyaMouth}
            />

            <HabibCharacter
              x={565}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode="shoulder"
              pocketPapers={isInPocket ? 1 : 0}
              expression={isInPocket ? "relieved" : "neutral"}
              gesture={isInPocket ? "handOnHeart" : "comfortReach"}
              mouthOpen={habibMouth}
            />

            {!isInPocket && (
              <FoldedPaperProp
                x={paperX}
                y={paperY}
                scale={0.72}
                rot={globalSec >= 38.8 ? 8 : -6}
                opened={globalSec < 38.9}
                variant="marketList"
              />
            )}

            {/* Kashem watching from his stall side */}
            <KashemCharacter
              x={1430}
              y={kashemY}
              flip={true}
              lookX={3}
              expression="neutral"
              gesture="idle"
              headTilt={-3}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef9c3" />
        <CinematicVignette strength={0.22} />
      </AbsoluteFill>
    );
  }

  // S09 (42.26s – 48.08s): Master walks in carrying MasterWoodenRadioProp and sets it at (640, 598)
  if (globalSec < SHOT_TIMES.S09.endSec) {
    const walkEndSec = 43.7;
    const isWalking = globalSec < walkEndSec;
    const stopFrame = toLocalFrame(walkEndSec);
    const masterFollow = computeFollowThrough(frame, stopFrame, FPS, {
      amplitude: 5,
    });

    const masterX = interpolate(
      globalSec,
      [SHOT_TIMES.S09.startSec, walkEndSec],
      [280, 430],
      {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );
    const radioPlaced = globalSec >= 44.3;
    const radioX = interpolate(
      globalSec,
      [walkEndSec, 44.3],
      [masterX + 58, 640],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const radioY = interpolate(
      globalSec,
      [walkEndSec, 44.3],
      [536, 598],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S09.startSec),
        endSec: toLocalSec(SHOT_TIMES.S09.endSec),
        fromZoom: 1.24,
        toZoom: 1.42,
        focusX: 540,
        focusY: 485,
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

            <SideBenchForRadio />

            <HabibCharacter
              x={260}
              y={habibY}
              flip={false}
              lookX={3}
              gamchaMode="shoulder"
              expression="gentle"
              gesture="idle"
            />

            <MasterCharacter
              x={masterX}
              y={masterY}
              flip={false}
              lookX={3}
              pose={isWalking ? "sideWalk" : "front"}
              walkPhase={isWalking ? (globalSec - SHOT_TIMES.S09.startSec) * 10 : 0}
              expression="sad"
              headTilt={4}
              gesture={
                isWalking
                  ? "idle"
                  : !radioPlaced
                    ? "comfortReach"
                    : "handOnHeart"
              }
              followThroughLag={isWalking ? 0 : masterFollow}
              mouthOpen={masterMouth}
            />

            <MontuCharacter
              x={745}
              y={montuY}
              flip={true}
              lookX={3}
              expression="gentle"
              gesture="plead"
              headTilt={-3}
            />

            <MasterWoodenRadioProp
              x={isWalking ? masterX + 58 : radioX}
              y={isWalking ? 536 : radioY}
              scale={0.86}
              openShell={false}
              springState="missing"
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef9c3" />
        <CinematicVignette strength={0.24} />
      </AbsoluteFill>
    );
  }

  // S10 (48.08s – 57.12s): Master hums off-key with eyes closed -> Kashem smirks
  if (globalSec < SHOT_TIMES.S10.endSec) {
    const cut1End = 52.85;
    const isKashemShot = globalSec >= cut1End;
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S10.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.72,
        toZoom: 1.78,
        focusX: 435,
        focusY: 440,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S10.endSec),
        fromZoom: 1.56,
        toZoom: 1.68,
        focusX: 1360,
        focusY: 445,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const humSway = Number((Math.sin(frame * 0.2) * 3.5).toFixed(2));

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

            <SideBenchForRadio />
            <MasterWoodenRadioProp
              x={640}
              y={598}
              scale={0.86}
              openShell={false}
              springState="missing"
            />

            <MasterCharacter
              x={430}
              y={masterY}
              flip={false}
              lookX={3}
              expression="gentle"
              headTilt={6 + humSway}
              bodyLean={humSway * 0.6}
              gesture="handOnHeart"
              mouthOpen={masterMouth}
            />
            {/* Closed humming eyelids overlay on Master during S10 humming cut */}
            {!isKashemShot && (
              <g transform={`translate(430, ${masterY}) scale(1.02)`}>
                <g transform={`translate(0, ${-74 - masterMouth * 3.2}) rotate(${6 + humSway})`}>
                  <path
                    d="M -32 -4 Q -22 4 -12 -4"
                    fill="none"
                    stroke={OUTLINE}
                    strokeWidth={3.4}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 12 -4 Q 22 4 32 -4"
                    fill="none"
                    stroke={OUTLINE}
                    strokeWidth={3.4}
                    strokeLinecap="round"
                  />
                </g>
              </g>
            )}

            <KashemCharacter
              x={1360}
              y={kashemY}
              flip={true}
              lookX={3}
              expression="relieved"
              gesture="waveOff"
              headTilt={-4}
              mouthOpen={kashemMouth}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef9c3" />
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S11 (57.12s – 66.90s): Montu rises shyly ("স্যার… আমি একবার খুইলা দেখি?")
  if (globalSec < SHOT_TIMES.S11.endSec) {
    const cut1End = 61.3;
    const isBoldReply = globalSec >= 63.3;
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S11.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 545,
        focusY: 485,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S11.endSec),
        fromZoom: 1.44,
        toZoom: 1.56,
        focusX: 525,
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
              mood="hopeful"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            <SideBenchForRadio />
            <MasterWoodenRadioProp
              x={640}
              y={598}
              scale={0.86}
              openShell={false}
              springState="missing"
            />

            <MasterCharacter
              x={430}
              y={masterY}
              flip={false}
              lookX={3}
              expression="gentle"
              gesture={
                globalSec >= 61.3 && globalSec < 63.3 ? "comfortReach" : "idle"
              }
              headTilt={4}
              mouthOpen={masterMouth}
            />

            <MontuCharacter
              x={620}
              y={montuY}
              flip={true}
              lookX={3}
              expression={isBoldReply ? "relieved" : "gentle"}
              gesture={isBoldReply ? "handOnHeart" : "plead"}
              headTilt={isBoldReply ? -4 : 6}
              mouthOpen={montuMouth}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef9c3" />
        <CinematicVignette strength={0.22} />
      </AbsoluteFill>
    );
  }

  // S12 (66.90s – 73.04s): Master slides radio toward Montu ("তোর হাতে দিলাম, মিস্তিরি") -> Montu beams
  const slideX = interpolate(
    globalSec,
    [67.2, 69.2],
    [600, 665],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const shotsS12: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S12.startSec),
      endSec: toLocalSec(SHOT_TIMES.S12.endSec),
      fromZoom: 1.5,
      toZoom: 1.66,
      focusX: 540,
      focusY: 495,
    },
  ];
  const zoomS12 = computeActiveZoom(shotsS12, localSec);
  const montuBeaming = globalSec >= 69.4;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shotsS12} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <TwoStallsRoadBackdrop lighting="day" medalState="none" />
          <AmbientSceneLayer
            setting={ambientBg07.setting}
            mood="hopeful"
            cameraZoom={zoomS12}
            fps={FPS}
            wallY={ambientBg07.wallY}
            groundY={ambientBg07.groundY}
          />

          <SideBenchForRadio />

          <MasterCharacter
            x={430}
            y={masterY}
            flip={false}
            lookX={3}
            expression="gentle"
            gesture="comfortReach"
            headTilt={4}
            mouthOpen={masterMouth}
          />

          <MontuCharacter
            x={620}
            y={montuY}
            flip={true}
            lookX={3}
            expression="relieved"
            gesture="handOnHeart"
            headTilt={montuBeaming ? -5 : 3}
            mouthOpen={montuMouth}
          />

          <MasterWoodenRadioProp
            x={slideX}
            y={598}
            scale={0.86}
            openShell={false}
            springState="missing"
          />

          {montuBeaming && (
            <SparkleStars
              positions={[
                { x: 605, y: 458, scale: 0.72, phase: 0.3 },
                { x: 672, y: 552, scale: 0.68, phase: 1.4 },
              ]}
            />
          )}
        </svg>
      </CameraShotRig>
      <DustMotes count={18} color="#fef3c7" />
      <CinematicVignette strength={0.22} />
    </AbsoluteFill>
  );
};
