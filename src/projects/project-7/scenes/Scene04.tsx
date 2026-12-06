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
  WetClayLoad,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  TIMED_SFX_CUES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s4Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const GROUND_Y = PROJECT7_COORDINATES.groundY;

const SHOCK_STING_SEC =
  TIMED_SFX_CUES.find((c) => c.id === "s4-shock-sting")?.startSec ?? 267.34;

function computeActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / duration));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const motiMouth = getCharacterMouth("moti", globalSec);
  const chutuMouth = getCharacterMouth("chutu", globalSec);

  const motiY = groundYFor("moti", GROUND_Y);
  const karimY = groundYFor("karim", GROUND_Y);
  const chutuY = groundYFor("chutu", GROUND_Y);

  const shockLocalFrame = toLocalFrame(SHOCK_STING_SEC);
  const clayDropStartFrame = shockLocalFrame + 2;
  const clayDropEndFrame = clayDropStartFrame + 11;
  const kneelImpactFrame = toLocalFrame(SHOT_TIMES.S63.startSec + 1.85);
  const s70StartFrame = toLocalFrame(SHOT_TIMES.S70.startSec);
  const pickupEndFrame = s70StartFrame + 14;
  const stickTransferFrame = toLocalFrame(SHOT_TIMES.S70.startSec + 2.15);

  const shakeEvents: ShakeEvent[] = [
    { startFrame: shockLocalFrame, durationFrames: 12, intensity: 11 },
    { startFrame: clayDropEndFrame, durationFrames: 8, intensity: 7 },
    { startFrame: kneelImpactFrame, durationFrames: 6, intensity: 5 },
  ];

  const shots: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S55.startSec),
      endSec: toLocalSec(SHOT_TIMES.S55.endSec),
      fromZoom: 1.04,
      toZoom: 1.15,
      focusX: 460,
      focusY: 495,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S56.startSec),
      endSec: toLocalSec(SHOT_TIMES.S56.endSec),
      fromZoom: 1.38,
      toZoom: 1.5,
      focusX: 495,
      focusY: 485,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S57.startSec),
      endSec: toLocalSec(SHOT_TIMES.S57.endSec),
      fromZoom: 1.48,
      toZoom: 1.58,
      focusX: 510,
      focusY: 480,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S58.startSec),
      endSec: toLocalSec(SHOT_TIMES.S58.endSec),
      fromZoom: 1.32,
      toZoom: 1.46,
      focusX: 650,
      focusY: 495,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S59.startSec),
      endSec: toLocalSec(SHOT_TIMES.S59.endSec),
      fromZoom: 1.85,
      toZoom: 1.98,
      focusX: 575,
      focusY: 458,
      handheldIntensity: 1.6,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S60.startSec),
      endSec: toLocalSec(SHOT_TIMES.S60.endSec),
      fromZoom: 1.72,
      toZoom: 1.9,
      focusX: 760,
      focusY: 575,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S61.startSec),
      endSec: toLocalSec(SHOT_TIMES.S61.endSec),
      fromZoom: 1.88,
      toZoom: 2.04,
      focusX: 575,
      focusY: 455,
      handheldIntensity: 1.8,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S62.startSec),
      endSec: toLocalSec(SHOT_TIMES.S62.endSec),
      fromZoom: 1.12,
      toZoom: 1.24,
      focusX: 930,
      focusY: 505,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S63.startSec),
      endSec: toLocalSec(SHOT_TIMES.S63.endSec),
      fromZoom: 1.48,
      toZoom: 1.62,
      focusX: 660,
      focusY: 515,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S64.startSec),
      endSec: toLocalSec(SHOT_TIMES.S64.endSec),
      fromZoom: 1.86,
      toZoom: 1.98,
      focusX: 730,
      focusY: 505,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S65.startSec),
      endSec: toLocalSec(SHOT_TIMES.S65.endSec),
      fromZoom: 1.86,
      toZoom: 1.96,
      focusX: 585,
      focusY: 455,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S66.startSec),
      endSec: toLocalSec(SHOT_TIMES.S66.endSec),
      fromZoom: 1.5,
      toZoom: 1.6,
      focusX: 660,
      focusY: 500,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S67.startSec),
      endSec: toLocalSec(SHOT_TIMES.S67.endSec),
      fromZoom: 1.88,
      toZoom: 2.02,
      focusX: 730,
      focusY: 505,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S68.startSec),
      endSec: toLocalSec(SHOT_TIMES.S68.endSec),
      fromZoom: 1.28,
      toZoom: 1.4,
      focusX: 575,
      focusY: 490,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S69.startSec),
      endSec: toLocalSec(SHOT_TIMES.S69.endSec),
      fromZoom: 1.54,
      toZoom: 1.66,
      focusX: 660,
      focusY: 505,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S70.startSec),
      endSec: toLocalSec(SHOT_TIMES.S70.endSec),
      fromZoom: 1.56,
      toZoom: 1.68,
      focusX: 655,
      focusY: 500,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S71.startSec),
      endSec: toLocalSec(SHOT_TIMES.S71.endSec),
      fromZoom: 1.86,
      toZoom: 1.98,
      focusX: 715,
      focusY: 520,
    },
  ];

  const zoom = computeActiveZoom(shots, localSec);

  // Mutually exclusive scene phases
  const isEntry = globalSec < SHOT_TIMES.S59.startSec;
  const isShock =
    globalSec >= SHOT_TIMES.S59.startSec && globalSec < SHOT_TIMES.S62.startSec;
  const isConfession =
    globalSec >= SHOT_TIMES.S62.startSec && globalSec < SHOT_TIMES.S70.startSec;
  const isStickHandoff = globalSec >= SHOT_TIMES.S70.startSec;

  // S55-S58 entry walk (Moti 240->580, Karim 140->420)
  const motiEnterX = interpolate(
    globalSec,
    [SHOT_TIMES.S55.startSec, SHOT_TIMES.S56.endSec - 0.4],
    [240, 580],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const karimEnterX = interpolate(
    globalSec,
    [SHOT_TIMES.S55.startSec, SHOT_TIMES.S56.endSec - 0.4],
    [140, 420],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const entryWalking = globalSec < SHOT_TIMES.S56.endSec - 0.4;

  // S59 wet clay drop from Moti's shoulder to mud
  const clayDropped = frame >= clayDropStartFrame;
  const clayDropT = interpolate(
    frame,
    [clayDropStartFrame, clayDropEndFrame],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const clayPos = computeArcPosition(
    clayDropT,
    { x: 538, y: 505 },
    { x: 508, y: 696 },
    22
  );
  const claySquash = computeSquashStretch(frame, clayDropEndFrame, FPS, 0.16);
  const motiShockFollow = computeFollowThrough(frame, shockLocalFrame, FPS, {
    amplitude: 7,
  });

  // S62-S63 Chutu slow barefoot walk from veranda (1320 -> 735) then kneel drop
  const chutuWalkX = interpolate(
    globalSec,
    [SHOT_TIMES.S62.startSec, SHOT_TIMES.S63.startSec + 1.8],
    [1320, 735],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const chutuKneeling = frame >= kneelImpactFrame;
  const chutuKneelAntic = computeAnticipation(frame, kneelImpactFrame, FPS, {
    windupFrames: 6,
    squashAmount: 0.12,
  });
  const chutuKneelSquash = computeSquashStretch(
    frame,
    kneelImpactFrame,
    FPS,
    0.16
  );
  const chutuKneelFollow = computeFollowThrough(frame, kneelImpactFrame, FPS, {
    amplitude: 6,
  });

  // Stick pickup & handoff state in S70-S71 (mutually exclusive)
  const pickupT = interpolate(
    frame,
    [s70StartFrame, pickupEndFrame],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const pickupArc = computeArcPosition(
    pickupT,
    { x: 655, y: 695 },
    { x: 620, y: 560 },
    28
  );
  const pickupRot = interpolate(pickupT, [0, 1], [-16, 26]);
  const stickSwingT = interpolate(
    frame,
    [pickupEndFrame, pickupEndFrame + 12],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const chutuStickAngle = interpolate(stickSwingT, [0, 1], [-12, -44]);
  const chutuStepX = interpolate(
    frame,
    [s70StartFrame, pickupEndFrame],
    [735, 695],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const stickPickedUp = frame >= pickupEndFrame;
  const stickInMotiHand = frame >= stickTransferFrame;
  const isS71 = globalSec >= SHOT_TIMES.S71.startSec;

  const ambientPreset = SCENE_AMBIENT_MAP.Scene4_CourtyardNoon;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS} shakeEvents={shakeEvents}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <PotterCourtyardBackdrop timeOfDay="noon" />
          <AmbientSceneLayer
            {...ambientPreset}
            scatterAtFrames={[shockLocalFrame]}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Persistent Courtyard Props */}
          <PottersWheelWithVase
            x={PROJECT7_COORDINATES.wheelPos.x}
            y={PROJECT7_COORDINATES.wheelPos.y}
            spinning={false}
            showVase={true}
            vaseProgress={0.85}
          />
          <BambooMacha
            x={PROJECT7_COORDINATES.machaPos.x}
            y={PROJECT7_COORDINATES.machaPos.y}
            showSidePots={true}
          />
          <RedSaluCloth x={680} y={697} variant="crumpled" />
          <MudPuddle
            x={PROJECT7_COORDINATES.puddlePos.x}
            y={PROJECT7_COORDINATES.puddlePos.y}
          />
          <StrawBundleAndKiln
            x={PROJECT7_COORDINATES.kilnPos.x}
            y={PROJECT7_COORDINATES.kilnPos.y}
            lit={false}
            strawAmount={0.45}
          />

          {/* Dropped WetClayLoad on mud once Moti drops it in S59 */}
          {clayDropped && (
            <g
              transform={`translate(${clayPos.x}, ${clayPos.y}) scale(${claySquash.scaleX}, ${claySquash.scaleY})`}
            >
              <WetClayLoad x={0} y={0} scale={0.86} rot={clayDropT < 1 ? -14 : -4} />
            </g>
          )}

          {/* Resting BambooStick against veranda corner until Chutu scoops it up in S70 */}
          {(isShock || isConfession) && (
            <BambooStickProp
              x={655}
              y={695}
              scale={0.95}
              rot={-16}
              groundShadow={true}
            />
          )}
          {isStickHandoff && !stickPickedUp && (
            <BambooStickProp
              x={pickupArc.x}
              y={pickupArc.y}
              scale={0.95}
              rot={pickupRot}
              groundShadow={pickupT < 0.2}
            />
          )}

          {/* PHASE 1: S55–S58 — Moti & Karim enter proudly */}
          {isEntry && (
            <>
              <KarimCharacter
                x={karimEnterX}
                y={karimY}
                pose={entryWalking ? "sideWalk" : "front"}
                walkPhase={entryWalking ? frame * 0.22 : 0}
                lookX={3}
                bodyLean={-2}
                expression={
                  globalSec >= SHOT_TIMES.S57.startSec ? "gentle" : "relieved"
                }
                gesture={entryWalking ? "idle" : "handOnHeart"}
                headTilt={globalSec >= SHOT_TIMES.S57.startSec ? -3 : 0}
              />
              <MotiCharacter
                x={motiEnterX}
                y={motiY}
                pose={entryWalking ? "sideWalk" : "front"}
                walkPhase={entryWalking ? frame * 0.27 : 0}
                clayLoadOnShoulder={true}
                gamchaMode="shoulder"
                stickInHand={true}
                stickAngleDeg={entryWalking ? 12 : -18}
                pointingRight={globalSec >= SHOT_TIMES.S57.startSec}
                gesture={
                  globalSec >= SHOT_TIMES.S57.startSec
                    ? "comfortReach"
                    : "idle"
                }
                bodyLean={6}
                lookX={3}
                expression="gentle"
                mouthOpen={motiMouth}
              />
            </>
          )}

          {/* PHASE 2: S59–S61 — Moti spots empty macha, drops clay load & shouts */}
          {isShock && (
            <>
              <KarimCharacter
                x={420}
                y={karimY}
                pose="front"
                lookX={3}
                expression="shocked"
                gesture="handOnHeart"
                headTilt={globalSec >= SHOT_TIMES.S61.startSec ? 4 : 0}
              />
              <MotiCharacter
                x={580}
                y={motiY}
                pose="front"
                lookX={3}
                clayLoadOnShoulder={!clayDropped}
                gamchaMode="shoulder"
                stickInHand={false}
                sweatDrop={true}
                tremble={globalSec < SHOT_TIMES.S60.startSec}
                followThroughLag={motiShockFollow}
                expression={
                  globalSec >= SHOT_TIMES.S61.startSec ? "angry" : "shocked"
                }
                gesture={
                  globalSec >= SHOT_TIMES.S61.startSec
                    ? "waveOff"
                    : "armsOutPanic"
                }
                bodyLean={globalSec >= SHOT_TIMES.S61.startSec ? 5 : -4}
                mouthOpen={motiMouth}
              />
            </>
          )}

          {/* PHASE 3: S62–S69 — Barefoot Chutu walks in & drops to knees at Moti's feet */}
          {isConfession && (
            <>
              <KarimCharacter
                x={380}
                y={karimY}
                pose="front"
                lookX={3}
                expression={
                  globalSec >= SHOT_TIMES.S68.startSec ? "angry" : "shocked"
                }
                gesture={
                  globalSec >= SHOT_TIMES.S68.startSec
                    ? "waveOff"
                    : "handOnHeart"
                }
                headTilt={globalSec >= SHOT_TIMES.S68.startSec ? 4 : 0}
              />
              <MotiCharacter
                x={585}
                y={motiY}
                pose="front"
                lookX={3}
                gamchaMode="shoulder"
                stickInHand={false}
                sweatDrop={globalSec < SHOT_TIMES.S66.startSec}
                expression={
                  globalSec >= SHOT_TIMES.S64.startSec &&
                  globalSec < SHOT_TIMES.S66.startSec
                    ? "shocked"
                    : "angry"
                }
                gesture={
                  globalSec >= SHOT_TIMES.S68.startSec
                    ? "armsOutPanic"
                    : globalSec >= SHOT_TIMES.S64.startSec
                      ? "handOnHeart"
                      : "idle"
                }
                bodyLean={globalSec >= SHOT_TIMES.S64.startSec ? 4 : 0}
              />
              <ChutuCharacter
                x={chutuWalkX}
                y={chutuY}
                pose={chutuKneeling ? "kneel" : "sideWalk"}
                flip={true}
                walkPhase={!chutuKneeling ? frame * 0.18 : 0}
                lookX={3}
                barefoot={true}
                juteRopeNeck={true}
                plateInHands={true}
                tears={true}
                tremble={globalSec >= SHOT_TIMES.S67.startSec}
                expression="crying"
                gesture="plead"
                headTilt={globalSec >= SHOT_TIMES.S69.startSec ? 10 : 5}
                squashX={
                  chutuKneeling
                    ? chutuKneelSquash.scaleX
                    : chutuKneelAntic.squashX
                }
                squashY={
                  chutuKneeling
                    ? chutuKneelSquash.scaleY
                    : chutuKneelAntic.squashY
                }
                followThroughLag={chutuKneeling ? chutuKneelFollow : 0}
                mouthOpen={chutuMouth}
              />
            </>
          )}

          {/* PHASE 4: S70–S71 — Stick handoff (~120px proximity) & bowed back */}
          {isStickHandoff && (
            <>
              <KarimCharacter
                x={380}
                y={karimY}
                pose="front"
                lookX={3}
                expression="angry"
                gesture="waveOff"
              />
              {/* Plate of 20 broken shards placed cleanly beside kneeling Chutu */}
              <BrokenPotteryShards
                x={778}
                y={696}
                scale={0.85}
                onPlate={true}
              />
              <MotiCharacter
                x={575}
                y={motiY}
                pose="front"
                lookX={3}
                gamchaMode="shoulder"
                stickInHand={stickInMotiHand}
                stickAngleDeg={isS71 ? 26 : 22}
                expression="angry"
                gesture="comfortReach"
                bodyLean={4}
              />
              <ChutuCharacter
                x={chutuStepX}
                y={chutuY}
                pose="kneel"
                flip={true}
                lookX={3}
                barefoot={true}
                juteRopeNeck={true}
                plateInHands={false}
                stickInHand={stickPickedUp && !stickInMotiHand}
                stickAngleDeg={chutuStickAngle}
                eyesClosed={isS71}
                tears={true}
                tremble={isS71}
                expression={isS71 ? "ashamed" : "crying"}
                gesture={
                  isS71 || stickInMotiHand ? "idle" : "comfortReach"
                }
                headTilt={isS71 ? 18 : 6}
                bodyLean={isS71 ? 20 : 0}
              />
            </>
          )}
        </svg>
      </CameraShotRig>

      <SpeedLines
        startFrame={shockLocalFrame}
        durationFrames={6}
        direction="radial"
        color="#fef08a"
      />
      <DustMotes count={18} color="#fef3c7" />
      <CinematicVignette strength={isStickHandoff ? 0.34 : 0.22} />
    </AbsoluteFill>
  );
};
