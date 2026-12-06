import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LOCATIONS,
  RoadConstructionBackdrop,
} from "../components/Backdrops";
import {
  BarekCharacter,
  HabulCharacter,
  KalamCharacter,
  MatobborCharacter,
  MokhlesCharacter,
  RohimChachaCharacter,
  SardarCharacter,
  groundYFor,
} from "../components/Cast";
import {
  BrickHeapProp,
  RedFlagProp,
  RoadRollerProp,
  SharbatGlassProp,
  SpadeProp,
  UmbrellaProp,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s5Start;
const toLocalSec = (globalSec: number) =>
  Number((globalSec - SCENE_START).toFixed(3));
const toLocalFrame = (globalSec: number) =>
  Math.max(0, Math.round((globalSec - SCENE_START) * FPS));

const SCENE05_SHOTS: CameraShot[] = [
  // S118: High-energy wide establishing montage of road construction
  {
    startSec: toLocalSec(SHOT_TIMES.S118.startSec),
    endSec: toLocalSec(SHOT_TIMES.S118.endSec),
    fromZoom: 1.04,
    toZoom: 1.15,
    focusX: 960,
    focusY: 500,
    handheldIntensity: 1.4,
  },
  // S119: Push-in onto the two distinct workers shoveling & spreading bricks
  {
    startSec: toLocalSec(SHOT_TIMES.S119.startSec),
    endSec: toLocalSec(SHOT_TIMES.S119.endSec),
    fromZoom: 1.38,
    toZoom: 1.5,
    focusX: 950,
    focusY: 510,
    handheldIntensity: 1.6,
  },
  // S120: Mokhles with measuring tape directing chugging RoadRoller
  {
    startSec: toLocalSec(SHOT_TIMES.S120.startSec),
    endSec: toLocalSec(SHOT_TIMES.S120.endSec),
    fromZoom: 1.24,
    toZoom: 1.38,
    focusX: 920,
    focusY: 490,
    handheldIntensity: 2.0,
    shakeEvents: [
      {
        startFrame: toLocalFrame(SHOT_TIMES.S120.startSec) + 6,
        durationFrames: 42,
        intensity: 3.2,
      },
    ],
  },
  // S121: Matobbor barking orders under Barek's umbrella & sharbat
  {
    startSec: toLocalSec(SHOT_TIMES.S121.startSec),
    endSec: toLocalSec(SHOT_TIMES.S121.endSec),
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 1125,
    focusY: 460,
  },
  // S122: Tighter close-up on Matobbor shouting ("এইডা রমিজ মাতব্বরের রাস্তা!")
  {
    startSec: toLocalSec(SHOT_TIMES.S122.startSec),
    endSec: toLocalSec(SHOT_TIMES.S122.endSec),
    fromZoom: 1.72,
    toZoom: 1.86,
    focusX: 1090,
    focusY: 440,
  },
  // S123: Rohim Chacha kneels gratefully to touch Matobbor's feet
  {
    startSec: toLocalSec(SHOT_TIMES.S123.startSec),
    endSec: toLocalSec(SHOT_TIMES.S123.endSec),
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 1010,
    focusY: 500,
  },
  // S124: Tighter two-shot of Rohim kneeling & Matobbor beaming with pride
  {
    startSec: toLocalSec(SHOT_TIMES.S124.startSec),
    endSec: toLocalSec(SHOT_TIMES.S124.endSec),
    fromZoom: 1.58,
    toZoom: 1.7,
    focusX: 1015,
    focusY: 495,
  },
  // S125: Matobbor puffs chest heroically ("কোনো চাষীর চোখের পানি পড়ব না!")
  {
    startSec: toLocalSec(SHOT_TIMES.S125.startSec),
    endSec: toLocalSec(SHOT_TIMES.S125.endSec),
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 1070,
    focusY: 455,
  },
  // S126: Matobbor grabs spade, swings down & CHOPS his own lungi!
  {
    startSec: toLocalSec(SHOT_TIMES.S126.startSec),
    endSec: toLocalSec(SHOT_TIMES.S126.endSec),
    fromZoom: 1.44,
    toZoom: 1.64,
    focusX: 960,
    focusY: 505,
    shakeEvents: [
      {
        startFrame: toLocalFrame(SHOT_TIMES.S126.endSec) - 10,
        durationFrames: 12,
        intensity: 6.5,
      },
    ],
  },
  // S127: Barek panics & rushes in to pin Matobbor's torn lungi
  {
    startSec: toLocalSec(SHOT_TIMES.S127.startSec),
    endSec: toLocalSec(SHOT_TIMES.S127.endSec),
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 1020,
    focusY: 505,
  },
  // S128: Tighter shot on Barek holding torn lungi & shocked Matobbor
  {
    startSec: toLocalSec(SHOT_TIMES.S128.startSec),
    endSec: toLocalSec(SHOT_TIMES.S128.endSec),
    fromZoom: 1.66,
    toZoom: 1.78,
    focusX: 1015,
    focusY: 495,
  },
  // S129: Matobbor blustering ("এইডা স্টাইল—নতুন ডিজাইনের ফ্যাশন!")
  {
    startSec: toLocalSec(SHOT_TIMES.S129.startSec),
    endSec: toLocalSec(SHOT_TIMES.S129.endSec),
    fromZoom: 1.78,
    toZoom: 1.9,
    focusX: 965,
    focusY: 450,
  },
  // S130: Medium cut as Barek scurries off to fetch cold sharbat
  {
    startSec: toLocalSec(SHOT_TIMES.S130.startSec),
    endSec: toLocalSec(SHOT_TIMES.S130.endSec),
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 1050,
    focusY: 485,
  },
  // S131: Cut to cool roadside shade — Habul & Kalam sipping green coconuts
  {
    startSec: toLocalSec(SHOT_TIMES.S131.startSec),
    endSec: toLocalSec(SHOT_TIMES.S131.endSec),
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 960,
    focusY: 490,
  },
  // S132: Tight close-up on Habul laughing with coconut
  {
    startSec: toLocalSec(SHOT_TIMES.S132.startSec),
    endSec: toLocalSec(SHOT_TIMES.S132.endSec),
    fromZoom: 1.78,
    toZoom: 1.92,
    focusX: 830,
    focusY: 450,
  },
  // S133: Two-shot Kalam chuckling back
  {
    startSec: toLocalSec(SHOT_TIMES.S133.startSec),
    endSec: toLocalSec(SHOT_TIMES.S133.endSec),
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 960,
    focusY: 485,
  },
  // S134: Close-up on Kalam's witty punchline grin
  {
    startSec: toLocalSec(SHOT_TIMES.S134.startSec),
    endSec: toLocalSec(SHOT_TIMES.S134.endSec),
    fromZoom: 1.82,
    toZoom: 1.96,
    focusX: 1090,
    focusY: 445,
  },
];

function computeActiveZoom(localSec: number): number {
  const active =
    SCENE05_SHOTS.find(
      (s) => localSec >= s.startSec && localSec < s.endSec
    ) ?? SCENE05_SHOTS[SCENE05_SHOTS.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (localSec - active.startSec) / dur));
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

  const mokhlesMouth = getCharacterMouth("mokhles", globalSec);
  const matobborMouth = getCharacterMouth("matobbor", globalSec);
  const rohimMouth = getCharacterMouth("rohim", globalSec);
  const barekMouth = getCharacterMouth("barek", globalSec);
  const habulMouth = getCharacterMouth("habul", globalSec);
  const kalamMouth = getCharacterMouth("kalam", globalSec);

  // Mutually exclusive phases (zero cross-fade bleed)
  const isWorkersMontage = globalSec < SHOT_TIMES.S120.startSec;
  const isRollerBeat =
    globalSec >= SHOT_TIMES.S120.startSec &&
    globalSec < SHOT_TIMES.S121.startSec;
  const isMatobborInspect =
    globalSec >= SHOT_TIMES.S121.startSec &&
    globalSec < SHOT_TIMES.S123.startSec;
  const isRohimKneelBeat =
    globalSec >= SHOT_TIMES.S123.startSec &&
    globalSec < SHOT_TIMES.S126.startSec;
  const isLungiChopBeat =
    globalSec >= SHOT_TIMES.S126.startSec &&
    globalSec < SHOT_TIMES.S131.startSec;
  const isShadeRest = globalSec >= SHOT_TIMES.S131.startSec;

  const isS122 =
    globalSec >= SHOT_TIMES.S122.startSec &&
    globalSec < SHOT_TIMES.S123.startSec;
  const isS125 =
    globalSec >= SHOT_TIMES.S125.startSec &&
    globalSec < SHOT_TIMES.S126.startSec;
  const isS126 =
    globalSec >= SHOT_TIMES.S126.startSec &&
    globalSec < SHOT_TIMES.S127.startSec;
  const isS127_128 =
    globalSec >= SHOT_TIMES.S127.startSec &&
    globalSec < SHOT_TIMES.S129.startSec;
  const isS129_130 =
    globalSec >= SHOT_TIMES.S129.startSec &&
    globalSec < SHOT_TIMES.S131.startSec;
  const isS130 =
    globalSec >= SHOT_TIMES.S130.startSec &&
    globalSec < SHOT_TIMES.S131.startSec;

  // S118-S119 festive dhol pulse & exact pixel-locked spade positions
  const dholPulse1 = Math.max(0, Math.sin(frame * 0.45)) * 5;
  const dholPulse2 = Math.max(0, Math.cos(frame * 0.45)) * 4;
  const digSweep1 = Math.sin(frame * 0.36) * 14;
  const digSweep2 = Math.cos(frame * 0.36) * 12;

  const w1BaseY = groundYFor("sardar", 695) - dholPulse1;
  const w1Breath = Math.sin(frame * 0.09 + 67) * 1.6;
  const w1ArmRad = ((-68 + Math.sin(frame * 0.16) * 1.5) * Math.PI) / 180;
  const w1LeanRad = (7 * Math.PI) / 180;
  const w1RawX = 39 - Math.sin(w1ArmRad) * 77;
  const w1RawY = -10 + Math.cos(w1ArmRad) * 77;
  const w1HandX =
    755 + 1.02 * (w1RawX * Math.cos(w1LeanRad) - w1RawY * Math.sin(w1LeanRad));
  const w1HandY =
    w1BaseY +
    1.02 * (w1Breath + w1RawX * Math.sin(w1LeanRad) + w1RawY * Math.cos(w1LeanRad));
  const w1SpadeRot = -22 + digSweep1 * 0.7;
  const w1SpadeRad = (w1SpadeRot * Math.PI) / 180;
  const w1SpadeScale = 1.25;
  const w1SpadeX = w1HandX - 114 * w1SpadeScale * Math.sin(w1SpadeRad);
  const w1SpadeY = w1HandY + 114 * w1SpadeScale * Math.cos(w1SpadeRad);

  const w2Scale = 0.95;
  const w2EffScale = w2Scale * 1.02;
  const w2WalkPhase = Math.sin(frame * 0.32) * 0.55;
  const w2Bounce = Math.abs(Math.cos(w2WalkPhase)) * 4;
  const w2Stride = Math.sin(w2WalkPhase) * 26;
  const w2FrontRad =
    ((w2WalkPhase === 0 ? -11 : w2Stride * 0.65) * Math.PI) / 180;
  const w2LeanRad = (6 * Math.PI) / 180;
  const w2BaseY = groundYFor("sardar", 695, w2Scale) - dholPulse2;
  const w2RawX = 10 - Math.sin(w2FrontRad) * 74;
  const w2RawY = -5 + Math.cos(w2FrontRad) * 74;
  const w2HandX =
    1165 -
    w2EffScale * (w2RawX * Math.cos(w2LeanRad) - w2RawY * Math.sin(w2LeanRad));
  const w2HandY =
    w2BaseY -
    w2Bounce +
    w2EffScale * (w2RawX * Math.sin(w2LeanRad) + w2RawY * Math.cos(w2LeanRad));
  const w2SpadeRot = 24 - digSweep2 * 0.6;
  const w2SpadeRad = (w2SpadeRot * Math.PI) / 180;
  const w2SpadeScale = 1.08;
  const w2SpadeX = w2HandX - 114 * w2SpadeScale * Math.sin(w2SpadeRad);
  const w2SpadeY = w2HandY + 114 * w2SpadeScale * Math.cos(w2SpadeRad);

  // S120 RoadRoller chugging left-to-right clear of Mokhles at x=1120
  const rollerX = interpolate(
    globalSec,
    [SHOT_TIMES.S120.startSec, SHOT_TIMES.S120.endSec],
    [450, 905],
    {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // S121-S125 Barek umbrella tilt & sharbat offering
  const umbrellaTilt = isS122
    ? -24 + Math.sin(frame * 0.14) * 2
    : -18 + Math.sin(frame * 0.12) * 2;
  const sharbatLift = Math.sin(frame * 0.15) * 3;

  // S126-S130 Lungi chop comedy (synced to s5-lungi-rip near S126 end)
  const chopImpactFrame = toLocalFrame(SHOT_TIMES.S126.endSec) - 10;
  const chopAntic = computeAnticipation(frame, chopImpactFrame, FPS, {
    windupFrames: 9,
    windupAmount: 1,
    squashAmount: 0.16,
  });
  const chopImpactSquash = computeSquashStretch(
    frame,
    chopImpactFrame,
    FPS,
    0.18
  );
  const hasTornLungi = frame >= chopImpactFrame;
  const spadeSwingT = interpolate(
    frame,
    [chopImpactFrame - 8, chopImpactFrame - 2, chopImpactFrame + 2],
    [-1, 0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const chopSpadeRot =
    spadeSwingT < 0 ? -48 + spadeSwingT * 18 : -48 + spadeSwingT * 66;
  const chopSpadeX = interpolate(
    frame,
    [chopImpactFrame - 8, chopImpactFrame + 2],
    [1060, 982],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const chopSpadeY = interpolate(
    frame,
    [chopImpactFrame - 8, chopImpactFrame + 2],
    [560, 672],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // S127-S130 Barek rushing in to pin torn lungi then scurrying right
  const barekRushProgress = interpolate(
    globalSec,
    [SHOT_TIMES.S127.startSec, SHOT_TIMES.S127.startSec + 0.65],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const barekScurryOffset = isS130
    ? interpolate(
        globalSec,
        [SHOT_TIMES.S130.startSec, SHOT_TIMES.S130.endSec],
        [0, 210],
        {
          easing: Easing.in(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      )
    : 0;
  const barekLungiX =
    isS127_128
      ? 1220 - 135 * barekRushProgress // 1085px -> ~125px beside Matobbor at 960
      : 1095 + barekScurryOffset;
  const isBarekRushing = isS127_128 && barekRushProgress < 0.94;

  // S131-S134 Coconut shade laughter
  const habulLaughBounce =
    globalSec >= SHOT_TIMES.S131.startSec &&
    globalSec < SHOT_TIMES.S133.startSec
      ? Math.abs(Math.sin(frame * 0.48)) * 4.5
      : 0;
  const kalamLaughSquash = computeSquashStretch(
    frame,
    toLocalFrame(SHOT_TIMES.S133.startSec) + 4,
    FPS,
    0.1
  );

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0284c7",
      }}
    >
      <CameraShotRig shots={SCENE05_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <RoadConstructionBackdrop />

          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.Scene5_Construction}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Phase 1 (S118-S119): Two distinct workers shoveling mud & stacking bricks */}
          {isWorkersMontage && (
            <g>
              <RedFlagProp x={620} y={695} scale={1.0} />
              <BrickHeapProp x={955} y={695} scale={0.98} />

              {/* Worker 1 (foreman): Shoveling & spreading brick surki */}
              <SardarCharacter
                x={755}
                y={w1BaseY}
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                bodyLean={7}
                sweating={true}
                rimLightColor="#fde68a"
                rimLightOpacity={0.35}
              />
              <SpadeProp
                x={w1SpadeX}
                y={w1SpadeY}
                scale={w1SpadeScale}
                rot={w1SpadeRot}
              />

              {/* Worker 2 (distinct helper variant in sideWalk stance) */}
              <SardarCharacter
                x={1165}
                y={w2BaseY}
                scale={w2Scale}
                variant="helper"
                pose="sideWalk"
                walkPhase={w2WalkPhase}
                flip={true}
                lookX={3}
                expression="gentle"
                sweating={true}
                rimLightColor="#fde68a"
                rimLightOpacity={0.35}
              />
              <SpadeProp
                x={w2SpadeX}
                y={w2SpadeY}
                scale={w2SpadeScale}
                rot={w2SpadeRot}
              />
            </g>
          )}

          {/* Phase 2 (S120): Mokhles directing chugging RoadRoller */}
          {isRollerBeat && (
            <g>
              <BrickHeapProp x={1480} y={695} scale={0.92} />
              <RoadRollerProp
                x={rollerX}
                y={695}
                scale={1.06}
                chugging={true}
              />
              <MokhlesCharacter
                x={1120}
                y={groundYFor("mokhles", 695)}
                tapeInHand={true}
                lookX={-3}
                expression="angry"
                gesture="reachLeft"
                bodyLean={-4}
                mouthOpen={mokhlesMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.38}
              />
            </g>
          )}

          {/* Phase 3 (S121-S122): Matobbor bossing under Barek's umbrella & sharbat */}
          {isMatobborInspect && (
            <g>
              <SardarCharacter
                x={760}
                y={groundYFor("sardar", 695)}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                bodyLean={7}
                sweating={true}
                rimLightColor="#fde68a"
                rimLightOpacity={0.35}
              />
              <SpadeProp x={704} y={695} scale={1.18} rot={10} />

              <MatobborCharacter
                x={1060}
                y={groundYFor("matobbor", 695)}
                lookX={isS122 ? 3 : -3}
                expression="angry"
                gesture="waveOff"
                bodyLean={2}
                paanStain={true}
                sweating={true}
                mustacheTremble={true}
                mouthOpen={matobborMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.35}
              />

              <BarekCharacter
                x={1205}
                y={groundYFor("barek", 695)}
                lookX={-3}
                expression="gentle"
                gesture="armsOutPanic"
                bodyLean={-2}
                mouthOpen={barekMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.35}
              />
              <UmbrellaProp
                x={1142}
                y={506}
                scale={1.88}
                rot={umbrellaTilt}
              />
              <SharbatGlassProp
                x={1268}
                y={506 + sharbatLift}
                scale={1.15}
              />
            </g>
          )}

          {/* Phase 4 (S123-S125): Rohim Chacha kneels gratefully at Matobbor's feet */}
          {isRohimKneelBeat && (
            <g>
              <RohimChachaCharacter
                x={965}
                y={groundYFor("rohim", 695)}
                pose="kneel"
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                bodyLean={16}
                headTilt={isS125 ? -6 : 8}
                mouthOpen={rohimMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.34}
              />

              <MatobborCharacter
                x={1070}
                y={groundYFor("matobbor", 695)}
                lookX={-3}
                expression="relieved"
                gesture={isS125 ? "reachLeft" : "handOnHeart"}
                bodyLean={isS125 ? -4 : 0}
                headTilt={-5}
                paanStain={true}
                sweating={true}
                mouthOpen={matobborMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.34}
              />

              <BarekCharacter
                x={1215}
                y={groundYFor("barek", 695)}
                lookX={-3}
                expression="gentle"
                gesture="armsOutPanic"
                bodyLean={-2}
                rimLightColor="#fde68a"
                rimLightOpacity={0.34}
              />
              <UmbrellaProp x={1152} y={506} scale={1.88} rot={-18} />
              <SharbatGlassProp x={1278} y={506} scale={1.15} />
            </g>
          )}

          {/* Phase 5 (S126-S130): Matobbor swings spade -> CHOPS own lungi! */}
          {isLungiChopBeat && (
            <g>
              <MatobborCharacter
                x={960}
                y={groundYFor("matobbor", 695)}
                lookX={isS127_128 || isS129_130 ? 3 : -3}
                tornLungi={hasTornLungi}
                expression={
                  isS127_128
                    ? "shocked"
                    : isS129_130
                      ? "angry"
                      : hasTornLungi
                        ? "shocked"
                        : "relieved"
                }
                gesture={
                  isS126
                    ? hasTornLungi
                      ? "armsOutPanic"
                      : "comfortReach"
                    : isS127_128
                      ? "armsOutPanic"
                      : "waveOff"
                }
                bodyLean={
                  isS126
                    ? chopAntic.offset * 8
                    : isS127_128
                      ? -4
                      : 3
                }
                squashX={
                  isS126
                    ? hasTornLungi
                      ? chopImpactSquash.scaleX
                      : chopAntic.squashX
                    : 1
                }
                squashY={
                  isS126
                    ? hasTornLungi
                      ? chopImpactSquash.scaleY
                      : chopAntic.squashY
                    : 1
                }
                sweatDrop={isS127_128}
                tremble={isS127_128}
                paanStain={true}
                sweating={true}
                mouthOpen={matobborMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.35}
              />

              {/* Spade either actively swinging (S126) or dropped beside feet (S127-S130) */}
              {isS126 ? (
                <SpadeProp
                  x={chopSpadeX}
                  y={chopSpadeY}
                  scale={1.18}
                  rot={chopSpadeRot}
                />
              ) : (
                <SpadeProp x={885} y={695} scale={1.14} rot={-82} />
              )}

              {/* Barek scrambles to pin Matobbor's torn lungi, then scurries off */}
              {(isS127_128 || isS129_130) && (
                <BarekCharacter
                  x={barekLungiX}
                  y={groundYFor("barek", 695)}
                  pose={isBarekRushing || isS130 ? "sideRun" : "front"}
                  walkPhase={
                    isBarekRushing || isS130 ? frame * 0.45 : 0
                  }
                  flip={isBarekRushing}
                  lookX={isBarekRushing || isS130 ? 3 : -3}
                  expression="scared"
                  gesture={isS127_128 ? "reachLeft" : "plead"}
                  sweatDrop={true}
                  tremble={isS127_128}
                  bodyLean={isS127_128 ? -6 : 4}
                  mouthOpen={barekMouth}
                  rimLightColor="#fde68a"
                  rimLightOpacity={0.35}
                />
              )}
            </g>
          )}

          {/* Phase 6 (S131-S134): Cool roadside shade — Habul & Kalam sipping green coconuts */}
          {isShadeRest && (
            <g>
              <ellipse
                cx={960}
                cy={704}
                rx={360}
                ry={34}
                fill="rgba(2, 6, 23, 0.24)"
              />
              <g opacity={0.92}>
                <ellipse
                  cx={460}
                  cy={140}
                  rx={240}
                  ry={95}
                  fill="#14532d"
                  stroke="#0f172a"
                  strokeWidth={4}
                />
                <ellipse
                  cx={650}
                  cy={175}
                  rx={175}
                  ry={75}
                  fill="#15803d"
                  stroke="#0f172a"
                  strokeWidth={3.5}
                />
                <ellipse
                  cx={320}
                  cy={195}
                  rx={165}
                  ry={72}
                  fill="#166534"
                  stroke="#0f172a"
                  strokeWidth={3.5}
                />
              </g>

              <HabulCharacter
                x={830}
                y={groundYFor("habul", 695) - habulLaughBounce}
                muddy={false}
                coconutInHand={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                bodyLean={4}
                headTilt={-4 + Math.sin(frame * 0.25) * 2}
                mouthOpen={habulMouth}
              />

              <KalamCharacter
                x={1090}
                y={groundYFor("kalam", 695)}
                fanInHand={true}
                coconutInHand={true}
                lookX={-3}
                expression="gentle"
                gesture="waveOff"
                bodyLean={-5}
                headTilt={4}
                squashX={kalamLaughSquash.scaleX}
                squashY={kalamLaughSquash.scaleY}
                mouthOpen={kalamMouth}
              />
            </g>
          )}
        </svg>

        {isWorkersMontage && (
          <>
            <SpeedLines
              startFrame={4}
              durationFrames={8}
              direction="radial"
              color="#fef08a"
              opacity={0.55}
            />
            <SpeedLines
              startFrame={84}
              durationFrames={8}
              direction="radial"
              color="#fef08a"
              opacity={0.5}
            />
          </>
        )}

        {isS126 && (
          <SpeedLines
            startFrame={chopImpactFrame}
            durationFrames={6}
            direction="radial"
            color="#fef08a"
            opacity={0.7}
          />
        )}

        <DustMotes count={22} color="#fed7aa" />
      </CameraShotRig>

      <CinematicVignette strength={0.22} />
    </div>
  );
};
