import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  ChutuCharacter,
  KarimCharacter,
  MotiCharacter,
  groundYFor,
} from "../components/Cast";
import {
  PROJECT7_COORDINATES,
  PotterCourtyardBackdrop,
  SCENE_AMBIENT_MAP,
} from "../components/Backdrops";
import {
  BambooMacha,
  BambooStickProp,
  BrokenPotteryShards,
  MudPuddle,
  PottersWheelWithVase,
  RedSaluCloth,
  StrawBundleAndKiln,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SFX_TIMED_CUES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s5Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) =>
  Math.max(0, Math.round((gSec - SCENE_START) * FPS));

const GROUND_Y = PROJECT7_COORDINATES.groundY;
const TENSION_DRUM_SEC =
  SFX_TIMED_CUES.find((c) => c.id === "s5-tension-drum")?.startSec ??
  SCENE_TIMES.s5Start;
const STICK_DROP_SEC =
  SFX_TIMED_CUES.find((c) => c.id === "s5-stick-drop")?.startSec ?? 349.7;
const STICK_IMPACT_SEC = STICK_DROP_SEC + 0.34;

const STICK_IMPACT_SHAKE: ShakeEvent[] = [
  {
    startFrame: toLocalFrame(STICK_IMPACT_SEC),
    durationFrames: 11,
    intensity: 11,
  },
];

const SCENE05_SHOTS: CameraShot[] = [
  // S72: Tense establishing — Moti trembling with raised stick over kneeling Chutu
  {
    startSec: toLocalSec(SHOT_TIMES.S72.startSec),
    endSec: toLocalSec(SHOT_TIMES.S72.endSec),
    fromZoom: 1.08,
    toZoom: 1.2,
    focusX: 600,
    focusY: 475,
    handheldIntensity: 0.9,
  },
  // S73: Tight push on Moti's bloodshot eyes and raised bamboo stick
  {
    startSec: toLocalSec(SHOT_TIMES.S73.startSec),
    endSec: toLocalSec(SHOT_TIMES.S73.endSec),
    fromZoom: 1.78,
    toZoom: 1.9,
    focusX: 590,
    focusY: 425,
    handheldIntensity: 1.5,
  },
  // S74: Karim medium shot urging Moti to strike
  {
    startSec: toLocalSec(SHOT_TIMES.S74.startSec),
    endSec: toLocalSec(SHOT_TIMES.S74.endSec),
    fromZoom: 1.54,
    toZoom: 1.66,
    focusX: 405,
    focusY: 465,
  },
  // S75: Two-shot confrontation — Karim, Moti, and kneeling Chutu
  {
    startSec: toLocalSec(SHOT_TIMES.S75.startSec),
    endSec: toLocalSec(SHOT_TIMES.S75.endSec),
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 605,
    focusY: 472,
    handheldIntensity: 1.1,
  },
  // S76: Moti swings down and freezes mid-air!
  {
    startSec: toLocalSec(SHOT_TIMES.S76.startSec),
    endSec: toLocalSec(SHOT_TIMES.S76.endSec),
    fromZoom: 1.58,
    toZoom: 1.68,
    focusX: 645,
    focusY: 468,
  },
  // S77: Tight face close-up on Chutu's tear-streaked honest face (eyes shut for blow)
  {
    startSec: toLocalSec(SHOT_TIMES.S77.startSec),
    endSec: toLocalSec(SHOT_TIMES.S77.endSec),
    fromZoom: 1.92,
    toZoom: 2.04,
    focusX: 735,
    focusY: 505,
  },
  // S78: Stick drops ("ঠকাস!") onto mud with camera impact shake
  {
    startSec: toLocalSec(SHOT_TIMES.S78.startSec),
    endSec: toLocalSec(SHOT_TIMES.S78.endSec),
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 660,
    focusY: 530,
    shakeEvents: STICK_IMPACT_SHAKE,
  },
  // S79: Moti drops to knees cradling broken shards against chest
  {
    startSec: toLocalSec(SHOT_TIMES.S79.startSec),
    endSec: toLocalSec(SHOT_TIMES.S79.endSec),
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 655,
    focusY: 505,
  },
  // S80: Tight emotional close-up on weeping Moti
  {
    startSec: toLocalSec(SHOT_TIMES.S80.startSec),
    endSec: toLocalSec(SHOT_TIMES.S80.endSec),
    fromZoom: 1.86,
    toZoom: 1.96,
    focusX: 602,
    focusY: 495,
  },
  // S81: Two-shot kneeling grief — Moti & Chutu
  {
    startSec: toLocalSec(SHOT_TIMES.S81.startSec),
    endSec: toLocalSec(SHOT_TIMES.S81.endSec),
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 660,
    focusY: 508,
  },
  // S82: Chutu clings toward Moti's feet confessing
  {
    startSec: toLocalSec(SHOT_TIMES.S82.startSec),
    endSec: toLocalSec(SHOT_TIMES.S82.endSec),
    fromZoom: 1.6,
    toZoom: 1.7,
    focusX: 678,
    focusY: 510,
  },
  // S83: Moti lifts Chutu and pulls him into an embrace
  {
    startSec: toLocalSec(SHOT_TIMES.S83.startSec),
    endSec: toLocalSec(SHOT_TIMES.S83.endSec),
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 930,
    focusY: 472,
  },
  // S84: Warm emotional embrace two-shot
  {
    startSec: toLocalSec(SHOT_TIMES.S84.startSec),
    endSec: toLocalSec(SHOT_TIMES.S84.endSec),
    fromZoom: 1.56,
    toZoom: 1.66,
    focusX: 942,
    focusY: 468,
  },
  // S85: Tight face close-up during embrace ("crying" -> "relieved")
  {
    startSec: toLocalSec(SHOT_TIMES.S85.startSec),
    endSec: toLocalSec(SHOT_TIMES.S85.endSec),
    fromZoom: 1.88,
    toZoom: 1.98,
    focusX: 942,
    focusY: 446,
  },
  // S86: Moti holds Chutu's shoulders (~125px apart) speaking tenderly
  {
    startSec: toLocalSec(SHOT_TIMES.S86.startSec),
    endSec: toLocalSec(SHOT_TIMES.S86.endSec),
    fromZoom: 1.52,
    toZoom: 1.6,
    focusX: 940,
    focusY: 468,
  },
  // S87: Tight close-up on Moti speaking gently
  {
    startSec: toLocalSec(SHOT_TIMES.S87.startSec),
    endSec: toLocalSec(SHOT_TIMES.S87.endSec),
    fromZoom: 1.86,
    toZoom: 1.95,
    focusX: 878,
    focusY: 446,
  },
  // S88: Tight reaction close-up on relieved Chutu
  {
    startSec: toLocalSec(SHOT_TIMES.S88.startSec),
    endSec: toLocalSec(SHOT_TIMES.S88.endSec),
    fromZoom: 1.86,
    toZoom: 1.95,
    focusX: 1000,
    focusY: 452,
  },
  // S89: Karim wiping tears with white panjabi
  {
    startSec: toLocalSec(SHOT_TIMES.S89.startSec),
    endSec: toLocalSec(SHOT_TIMES.S89.endSec),
    fromZoom: 1.68,
    toZoom: 1.8,
    focusX: 485,
    focusY: 462,
  },
  // S90: Wide warm golden courtyard pullback with Karim praising Chutu
  {
    startSec: toLocalSec(SHOT_TIMES.S90.startSec),
    endSec: toLocalSec(SHOT_TIMES.S90.endSec),
    fromZoom: 1.24,
    toZoom: 1.08,
    focusX: 735,
    focusY: 475,
  },
];

function computeActiveZoom(sec: number): number {
  const active =
    SCENE05_SHOTS.find((s) => sec >= s.startSec && sec < s.endSec) ??
    SCENE05_SHOTS[SCENE05_SHOTS.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;
  const activeZoom = computeActiveZoom(localSec);

  const motiMouth = getCharacterMouth("moti", globalSec);
  const chutuMouth = getCharacterMouth("chutu", globalSec);
  const karimMouth = getCharacterMouth("karim", globalSec);

  const motiStandY = groundYFor("moti", GROUND_Y);
  const chutuStandY = groundYFor("chutu", GROUND_Y);
  const karimStandY = groundYFor("karim", GROUND_Y);

  // Mutually exclusive dramatic phases
  const isPhaseConfront = globalSec < SHOT_TIMES.S78.startSec;
  const isPhaseStickDrop =
    globalSec >= SHOT_TIMES.S78.startSec && globalSec < SHOT_TIMES.S79.startSec;
  const isPhaseKneelGrief =
    globalSec >= SHOT_TIMES.S79.startSec && globalSec < SHOT_TIMES.S83.startSec;
  const isPhaseEmbrace =
    globalSec >= SHOT_TIMES.S83.startSec && globalSec < SHOT_TIMES.S89.startSec;
  const isPhaseKarimPraise = globalSec >= SHOT_TIMES.S89.startSec;

  const isWarmAfterDrop = globalSec >= STICK_DROP_SEC;
  const warmthProgress = interpolate(
    globalSec,
    [STICK_DROP_SEC, SHOT_TIMES.S84.startSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // S76 mid-swing freeze angle
  const swingAngle =
    globalSec < SHOT_TIMES.S76.startSec
      ? -52
      : interpolate(
          globalSec,
          [SHOT_TIMES.S76.startSec, SHOT_TIMES.S76.startSec + 0.65],
          [-52, -8],
          {
            easing: Easing.out(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }
        );

  // S78 BambooStickProp fall arc onto mud (y=696)
  const stickFallProgress = interpolate(
    globalSec,
    [STICK_DROP_SEC, STICK_IMPACT_SEC],
    [0, 1],
    {
      easing: Easing.in(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const stickArcPos = computeArcPosition(
    stickFallProgress,
    { x: 675, y: 540 },
    { x: 635, y: 696 },
    26
  );
  const stickDropRot = interpolate(stickFallProgress, [0, 1], [-12, 88]);
  const stickBounceSquash = computeSquashStretch(
    frame,
    toLocalFrame(STICK_IMPACT_SEC),
    FPS,
    0.18
  );

  // S79 Moti dropping to knees anticipation + squash
  const kneelDropFrame = toLocalFrame(SHOT_TIMES.S79.startSec) + 2;
  const motiKneelAntic = computeAnticipation(frame, kneelDropFrame, FPS, {
    windupFrames: 5,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const motiKneelSquash = computeSquashStretch(frame, kneelDropFrame + 4, FPS, 0.14);
  const motiKneelFollow = computeFollowThrough(frame, kneelDropFrame + 4, FPS, {
    delayFrames: 2,
    amplitude: 6,
  });

  // S83 rise & step into embrace (x=895 & x=990)
  const liftStepT = interpolate(
    globalSec,
    [SHOT_TIMES.S83.startSec, SHOT_TIMES.S83.startSec + 0.95],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const isS83Walking =
    globalSec >= SHOT_TIMES.S83.startSec && liftStepT < 0.96;

  // S86 shoulder-hold separation (~125px apart: Moti 875, Chutu 1000)
  const isHugClose =
    globalSec >= SHOT_TIMES.S83.startSec && globalSec < SHOT_TIMES.S86.startSec;
  const isShoulderHold =
    globalSec >= SHOT_TIMES.S86.startSec && globalSec < SHOT_TIMES.S89.startSec;

  const motiEmbraceX = isS83Walking
    ? interpolate(liftStepT, [0, 1], [595, 895])
    : isHugClose
      ? 895
      : 875;
  const chutuEmbraceX = isS83Walking
    ? interpolate(liftStepT, [0, 1], [725, 990])
    : isHugClose
      ? 990
      : 1000;

  const hugFollowThrough = computeFollowThrough(
    frame,
    toLocalFrame(SHOT_TIMES.S83.startSec + 0.95),
    FPS,
    { delayFrames: 2, amplitude: 5 }
  );

  const karimMoodExp =
    globalSec < SHOT_TIMES.S74.startSec
      ? "scared"
      : globalSec < SHOT_TIMES.S76.startSec
        ? "angry"
        : globalSec < SHOT_TIMES.S83.startSec
          ? "shocked"
          : globalSec < SHOT_TIMES.S89.startSec
            ? "gentle"
            : globalSec < SHOT_TIMES.S90.startSec
              ? "gentle"
              : "relieved";

  const spotlightX =
    isPhaseEmbrace || isPhaseKarimPraise ? 50 : isPhaseKneelGrief ? 35 : 33;
  const spotlightColor = isWarmAfterDrop
    ? `rgba(253, 224, 71, ${(0.08 + warmthProgress * 0.14).toFixed(2)})`
    : "rgba(239, 68, 68, 0.11)";
  const spotlightDarkness = isWarmAfterDrop
    ? 0.42 - warmthProgress * 0.22
    : 0.44;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE05_SHOTS} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <PotterCourtyardBackdrop timeOfDay="softNoon" />

          <AmbientSceneLayer
            {...SCENE_AMBIENT_MAP.Scene5_CourtyardSoftNoon}
            mood={isWarmAfterDrop ? "hopeful" : "tense"}
            scatterAtFrames={[Math.max(1, toLocalFrame(TENSION_DRUM_SEC))]}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Courtyard Continuity Props (behind characters) */}
          <PottersWheelWithVase
            x={PROJECT7_COORDINATES.wheelPos.x}
            y={PROJECT7_COORDINATES.wheelPos.y}
            spinning={false}
            showVase={false}
          />
          <BambooMacha
            x={PROJECT7_COORDINATES.machaPos.x}
            y={PROJECT7_COORDINATES.machaPos.y}
            showSidePots={true}
          />
          <RedSaluCloth x={680} y={697} variant="crumpled" scale={0.92} />
          <MudPuddle
            x={PROJECT7_COORDINATES.puddlePos.x}
            y={PROJECT7_COORDINATES.puddlePos.y}
            scale={0.85}
          />
          <StrawBundleAndKiln
            x={PROJECT7_COORDINATES.kilnPos.x}
            y={PROJECT7_COORDINATES.kilnPos.y}
            lit={false}
            strawAmount={0.62}
          />

          {/* Phase 1 (S72–S77): Moti towering with raised stick over trembling kneeling Chutu */}
          {isPhaseConfront && (
            <g>
              <KarimCharacter
                x={350}
                y={karimStandY}
                lookX={3}
                expression={karimMoodExp}
                gesture={
                  globalSec < SHOT_TIMES.S74.startSec ? "plead" : "idle"
                }
                pointingRight={
                  globalSec >= SHOT_TIMES.S74.startSec &&
                  globalSec < SHOT_TIMES.S76.startSec
                }
                bodyLean={globalSec < SHOT_TIMES.S74.startSec ? -7 : 5}
                mouthOpen={karimMouth}
              />

              <BrokenPotteryShards
                x={668}
                y={696}
                scale={0.85}
                onPlate={true}
              />

              <MotiCharacter
                x={585}
                y={motiStandY}
                lookX={3}
                expression={
                  globalSec < SHOT_TIMES.S76.startSec ? "angry" : "sad"
                }
                gesture={
                  globalSec < SHOT_TIMES.S76.startSec
                    ? "waveOff"
                    : "comfortReach"
                }
                stickInHand={true}
                stickAngleDeg={swingAngle}
                tremble={globalSec < SHOT_TIMES.S76.startSec}
                tears={true}
                bodyLean={globalSec < SHOT_TIMES.S76.startSec ? 6 : 2}
              />

              <ChutuCharacter
                x={735}
                y={chutuStandY}
                pose="kneel"
                flip={true}
                lookX={3}
                juteRopeNeck={true}
                barefoot={true}
                eyesClosed={globalSec >= SHOT_TIMES.S77.startSec}
                expression="crying"
                gesture="plead"
                headTilt={15}
                tears={true}
                tremble={true}
              />
            </g>
          )}

          {/* Phase 2 (S78): Stick drops from Moti's hand ("ঠকাস!") onto mud */}
          {isPhaseStickDrop && (
            <g>
              <KarimCharacter
                x={350}
                y={karimStandY}
                lookX={3}
                expression="shocked"
                gesture="idle"
                bodyLean={-4}
              />

              <BrokenPotteryShards
                x={668}
                y={696}
                scale={0.85}
                onPlate={true}
              />

              <MotiCharacter
                x={585}
                y={motiStandY}
                lookX={3}
                expression={
                  globalSec < STICK_DROP_SEC ? "sad" : "shocked"
                }
                gesture={
                  globalSec < STICK_DROP_SEC ? "comfortReach" : "armsOutPanic"
                }
                stickInHand={globalSec < STICK_DROP_SEC}
                stickAngleDeg={-8}
                tears={true}
                bodyLean={2}
                rimLightColor="#fde047"
                rimLightOpacity={0.22}
              />

              {globalSec >= STICK_DROP_SEC && (
                <g
                  transform={`translate(${stickArcPos.x}, ${stickArcPos.y}) scale(${stickBounceSquash.scaleX}, ${stickBounceSquash.scaleY})`}
                >
                  {stickFallProgress >= 0.96 && (
                    <ellipse
                      cx={62}
                      cy={3}
                      rx={64}
                      ry={7}
                      fill="rgba(2, 6, 23, 0.28)"
                    />
                  )}
                  <BambooStickProp
                    x={0}
                    y={0}
                    rot={stickDropRot}
                    scale={0.95}
                    groundShadow={false}
                  />
                </g>
              )}

              <ChutuCharacter
                x={735}
                y={chutuStandY}
                pose="kneel"
                flip={true}
                lookX={3}
                juteRopeNeck={true}
                barefoot={true}
                expression="crying"
                gesture="plead"
                headTilt={13}
                tears={true}
                tremble={true}
                rimLightColor="#fde047"
                rimLightOpacity={0.22}
              />
            </g>
          )}

          {/* Phase 3 (S79–S82): Moti drops to knees cradling broken shards; Chutu clings to feet */}
          {isPhaseKneelGrief && (
            <g>
              <KarimCharacter
                x={350}
                y={karimStandY}
                lookX={3}
                expression="sad"
                gesture="handOnHeart"
                bodyLean={-2}
              />

              {/* Fallen Bamboo Stick lying on mud */}
              <ellipse
                cx={697}
                cy={699}
                rx={64}
                ry={7}
                fill="rgba(2, 6, 23, 0.28)"
              />
              <BambooStickProp
                x={635}
                y={696}
                rot={88}
                scale={0.95}
                groundShadow={false}
              />

              <MotiCharacter
                x={595}
                y={motiStandY + motiKneelAntic.offset * 6}
                pose="kneel"
                lookX={3}
                expression={
                  globalSec < SHOT_TIMES.S81.startSec ? "crying" : "sad"
                }
                gesture="plead"
                tears={true}
                bodyLean={4}
                headTilt={8}
                squashX={Number(
                  (motiKneelSquash.scaleX * motiKneelAntic.squashX).toFixed(4)
                )}
                squashY={Number(
                  (motiKneelSquash.scaleY * motiKneelAntic.squashY).toFixed(4)
                )}
                followThroughLag={motiKneelFollow}
                mouthOpen={motiMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.3}
              />

              {/* Plate of 20 Shards cradled directly inside Moti's kneeling hands */}
              <BrokenPotteryShards
                x={615}
                y={632}
                scale={0.82}
                onPlate={true}
              />

              <ChutuCharacter
                x={725}
                y={chutuStandY}
                pose="kneel"
                flip={true}
                lookX={3}
                juteRopeNeck={true}
                barefoot={true}
                expression="crying"
                gesture="plead"
                headTilt={10}
                tears={true}
                mouthOpen={chutuMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.3}
              />
            </g>
          )}

          {/* Phase 4 (S83–S88): Moti lifts Chutu into a tight embrace, then holds shoulders tenderly */}
          {isPhaseEmbrace && (
            <g>
              <KarimCharacter
                x={380}
                y={karimStandY}
                lookX={3}
                expression="gentle"
                gesture="handOnHeart"
                tears={true}
                rimLightColor="#fde047"
                rimLightOpacity={0.28}
              />

              {/* Discarded stick & plate resting cleanly on ground */}
              <ellipse
                cx={697}
                cy={699}
                rx={64}
                ry={7}
                fill="rgba(2, 6, 23, 0.28)"
              />
              <BambooStickProp
                x={635}
                y={696}
                rot={88}
                scale={0.95}
                groundShadow={false}
              />
              <BrokenPotteryShards
                x={710}
                y={696}
                scale={0.84}
                onPlate={true}
              />

              <MotiCharacter
                x={motiEmbraceX}
                y={motiStandY}
                pose={isS83Walking ? "sideWalk" : "front"}
                walkPhase={isS83Walking ? frame * 0.34 : 0}
                lookX={3}
                expression={
                  globalSec < SHOT_TIMES.S85.startSec
                    ? "crying"
                    : globalSec < SHOT_TIMES.S87.startSec
                      ? "relieved"
                      : "gentle"
                }
                gesture={
                  isS83Walking
                    ? "comfortReach"
                    : isHugClose
                      ? "hugRight"
                      : "comfortReach"
                }
                tears={true}
                bodyLean={isHugClose ? 3 : 4}
                followThroughLag={hugFollowThrough}
                mouthOpen={motiMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.42}
              />

              <ChutuCharacter
                x={chutuEmbraceX}
                y={chutuStandY}
                pose={isS83Walking ? "sideWalk" : "front"}
                walkPhase={isS83Walking ? frame * 0.34 + 0.8 : 0}
                lookX={-3}
                barefoot={true}
                juteRopeNeck={globalSec < SHOT_TIMES.S83.startSec}
                expression={
                  globalSec < SHOT_TIMES.S85.startSec ? "crying" : "relieved"
                }
                gesture={
                  isS83Walking
                    ? "plead"
                    : isHugClose
                      ? "hugLeft"
                      : "handOnHeart"
                }
                headTilt={isShoulderHold ? -6 : 2}
                tears={true}
                bodyLean={isHugClose ? -3 : -2}
                followThroughLag={-hugFollowThrough}
                rimLightColor="#fde047"
                rimLightOpacity={0.42}
              />
            </g>
          )}

          {/* Phase 5 (S89–S90): Karim wipes tears with white panjabi praising Chutu */}
          {isPhaseKarimPraise && (
            <g>
              <ellipse
                cx={697}
                cy={699}
                rx={64}
                ry={7}
                fill="rgba(2, 6, 23, 0.28)"
              />
              <BambooStickProp
                x={635}
                y={696}
                rot={88}
                scale={0.95}
                groundShadow={false}
              />
              <BrokenPotteryShards
                x={710}
                y={696}
                scale={0.84}
                onPlate={true}
              />

              <KarimCharacter
                x={480}
                y={karimStandY}
                lookX={3}
                expression={
                  globalSec < SHOT_TIMES.S90.startSec ? "gentle" : "relieved"
                }
                gesture="handOnHeart"
                wipeTearHand={globalSec < SHOT_TIMES.S90.startSec}
                tears={true}
                bodyLean={3}
                mouthOpen={karimMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.35}
              />

              <MotiCharacter
                x={875}
                y={motiStandY}
                lookX={-3}
                expression="gentle"
                gesture="reachLeft"
                tears={true}
                bodyLean={-3}
                rimLightColor="#fde047"
                rimLightOpacity={0.36}
              />

              <ChutuCharacter
                x={1000}
                y={chutuStandY}
                lookX={-3}
                barefoot={true}
                expression="relieved"
                gesture="handOnHeart"
                headTilt={-4}
                tears={true}
                bodyLean={-2}
                rimLightColor="#fde047"
                rimLightOpacity={0.36}
              />
            </g>
          )}
        </svg>

        <DustMotes
          count={isWarmAfterDrop ? 32 : 16}
          color={isWarmAfterDrop ? "#fef08a" : "#e2e8f0"}
        />
      </CameraShotRig>

      <SpeedLines
        startFrame={toLocalFrame(SHOT_TIMES.S76.startSec)}
        durationFrames={5}
        direction="radial"
        color="#fef3c7"
        opacity={0.7}
      />

      <DramaticSpotlight
        xPct={spotlightX}
        yPct={46}
        color={spotlightColor}
        darkness={spotlightDarkness}
      />
      <CinematicVignette strength={isWarmAfterDrop ? 0.22 : 0.38} />
    </AbsoluteFill>
  );
};
