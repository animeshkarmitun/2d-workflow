import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  FirelightPulse,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  CourtyardDuskBackdrop,
  MuddyBucketProp,
  PROJECT12_AMBIENT_MAP,
  PROJECT12_COORDINATES,
  PalmHandFanProp,
  RedBriefcaseProp,
} from "../components/Backdrops";
import {
  JulhasCharacter,
  KaderCharacter,
  MemberCharacter,
  MotiCharacter,
  TekkaCharacter,
  VillagerCharacter,
  ZohraCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s5Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s5Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s5Start).toFixed(3)),
  ...extra,
});

// Key local timings synced to storyData SFX & voice segments
const FIRE_ROAR_SEC = Number((487.96 - SCENE_TIMES.s5Start).toFixed(3)); // 39.93s
const FIRE_ROAR_FRAME = Math.round(FIRE_ROAR_SEC * FPS);

const TEKKA_RUN_START_SEC = Number(
  (SHOT_TIMES.S128.startSec - SCENE_TIMES.s5Start).toFixed(3)
); // 41.09s
const TEKKA_RUN_END_SEC = 43.85;
const TEKKA_RUN_FRAME = Math.round(TEKKA_RUN_START_SEC * FPS);

const KADER_RUN_START_SEC = Number(
  (SHOT_TIMES.S134.startSec - SCENE_TIMES.s5Start).toFixed(3)
); // 61.27s
const KADER_RUN_END_SEC = 65.8;
const KADER_RUN_FRAME = Math.round(KADER_RUN_START_SEC * FPS);

const MUD_SPLASH_SEC = Number((520.34 - SCENE_TIMES.s5Start).toFixed(3)); // 72.31s
const MUD_SPLASH_FRAME = Math.round(MUD_SPLASH_SEC * FPS);

const JULHAS_LUNGE_SEC = 79.35;
const JULHAS_LUNGE_FRAME = Math.round(JULHAS_LUNGE_SEC * FPS);

const BRIEFCASE_POP_SEC = Number((532.05 - SCENE_TIMES.s5Start).toFixed(3)); // 84.02s
const BRIEFCASE_POP_FRAME = Math.round(BRIEFCASE_POP_SEC * FPS);
const BRIEFCASE_REVEAL_SEC = Number((BRIEFCASE_POP_SEC + 0.72).toFixed(3)); // 84.74s

const PIN_DROP_SEC = Number(
  (seg(81).startSec - SCENE_TIMES.s5Start).toFixed(3)
); // 97.20s

// All 28 shots (S118..S145)
const SCENE5_SHOTS: CameraShot[] = [
  // seg 66: Evening courtyard gathering around hurricane lantern
  s5Shot("S118", { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 470 }),
  s5Shot("S119", { fromZoom: 1.38, toZoom: 1.48, focusX: 820, focusY: 485 }),
  // seg 67: Julhas fanning with talpakha, red briefcase at feet
  s5Shot("S120", { fromZoom: 1.52, toZoom: 1.64, focusX: 985, focusY: 505 }),
  // seg 68: Member asks to see Londoni pounds for school fund
  s5Shot("S121", { fromZoom: 1.86, toZoom: 1.96, focusX: 460, focusY: 445 }),
  s5Shot("S122", { fromZoom: 1.48, toZoom: 1.58, focusX: 560, focusY: 468 }),
  // seg 69: Moti tells JJ to open the briefcase
  s5Shot("S123", { fromZoom: 1.86, toZoom: 1.96, focusX: 635, focusY: 448 }),
  // seg 70: Julhas waves off snootily ("Wait Mr. Member! Security issue!")
  s5Shot("S124", { fromZoom: 1.88, toZoom: 1.98, focusX: 1095, focusY: 448 }),
  s5Shot("S125", { fromZoom: 1.54, toZoom: 1.64, focusX: 980, focusY: 475 }),
  // seg 71: Zohra scoffs about London manager arriving by Chawk Bazaar CNG
  s5Shot("S126", { fromZoom: 1.88, toZoom: 1.98, focusX: 1285, focusY: 455 }),
  // seg 72: White smoke rises behind haystack + Tekka sprints in
  s5Shot("S127", {
    fromZoom: 1.24,
    toZoom: 1.44,
    focusX: 1450,
    focusY: 495,
    shakeEvents: [
      { startFrame: FIRE_ROAR_FRAME, durationFrames: 10, intensity: 4.5 },
    ],
  }),
  s5Shot("S128", {
    fromZoom: 1.38,
    toZoom: 1.52,
    focusX: 1410,
    focusY: 485,
    handheldIntensity: 0.9,
  }),
  // seg 73: Tekka yells "Agun! Agun!" & crowd scatters in panic
  s5Shot("S129", {
    fromZoom: 1.86,
    toZoom: 1.96,
    focusX: 1365,
    focusY: 452,
    handheldIntensity: 0.75,
  }),
  s5Shot("S130", {
    fromZoom: 1.05,
    toZoom: 1.14,
    focusX: 960,
    focusY: 475,
    handheldIntensity: 0.85,
  }),
  // seg 74: Bystander panics ("Bring water, bring buckets!")
  s5Shot("S131", {
    fromZoom: 1.55,
    toZoom: 1.66,
    focusX: 1405,
    focusY: 472,
    handheldIntensity: 0.7,
  }),
  // seg 75: Moti panics over haystack & son's pound box
  s5Shot("S132", {
    fromZoom: 1.86,
    toZoom: 1.96,
    focusX: 560,
    focusY: 448,
    handheldIntensity: 0.65,
  }),
  s5Shot("S133", { fromZoom: 1.46, toZoom: 1.56, focusX: 720, focusY: 472 }),
  // seg 76: Kader bursts in carrying muddy drain-water bucket
  s5Shot("S134", {
    fromZoom: 1.42,
    toZoom: 1.56,
    focusX: 620,
    focusY: 480,
    handheldIntensity: 0.95,
  }),
  // seg 77: Kader threatens to splash muddy water onto briefcase (sfx-mud-splash)
  s5Shot("S135", {
    fromZoom: 1.86,
    toZoom: 1.96,
    focusX: 700,
    focusY: 448,
    handheldIntensity: 0.75,
  }),
  s5Shot("S136", {
    fromZoom: 1.54,
    toZoom: 1.68,
    focusX: 785,
    focusY: 495,
    shakeEvents: [
      { startFrame: MUD_SPLASH_FRAME, durationFrames: 8, intensity: 4.0 },
    ],
  }),
  // seg 78: Julhas panics ("No! Chocolate & soap will melt into mud!")
  s5Shot("S137", {
    fromZoom: 1.9,
    toZoom: 2.02,
    focusX: 1095,
    focusY: 448,
    handheldIntensity: 0.8,
  }),
  s5Shot("S138", { fromZoom: 1.46, toZoom: 1.56, focusX: 900, focusY: 472 }),
  // seg 79: Julhas lunges, fumbles & briefcase pops open on sfx-briefcase-pop-spill
  s5Shot("S139", {
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 940,
    focusY: 485,
    handheldIntensity: 1.0,
  }),
  s5Shot("S140", {
    fromZoom: 1.64,
    toZoom: 1.84,
    focusX: 860,
    focusY: 540,
    shakeEvents: [
      { startFrame: BRIEFCASE_POP_FRAME, durationFrames: 10, intensity: 7.5 },
    ],
  }),
  // seg 80: Spilled lungis, soap, salt, newspaper & yellow dishwashing gloves
  s5Shot("S141", { fromZoom: 1.88, toZoom: 1.98, focusX: 845, focusY: 585 }),
  s5Shot("S142", { fromZoom: 1.44, toZoom: 1.54, focusX: 760, focusY: 505 }),
  s5Shot("S143", { fromZoom: 1.48, toZoom: 1.58, focusX: 1120, focusY: 475 }),
  // seg 81: Pin-drop silence — frozen shocked reactions & Julhas on knees
  s5Shot("S144", { fromZoom: 1.86, toZoom: 1.96, focusX: 545, focusY: 450 }),
  s5Shot("S145", { fromZoom: 1.56, toZoom: 1.15, focusX: 900, focusY: 515 }),
];

function getActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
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
  const globalSec = SCENE_TIMES.s5Start + localSec;
  const currentZoom = getActiveZoom(SCENE5_SHOTS, localSec);

  const memberMouth = getCharacterMouth("member", globalSec);
  const motiMouth = getCharacterMouth("moti", globalSec);
  const julhasMouth = getCharacterMouth("julhas", globalSec);
  const zohraMouth = getCharacterMouth("zohra", globalSec);
  const tekkaMouth = getCharacterMouth("tekka", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);
  const bystanderMouth = getCharacterMouth("bystander", globalSec);

  const groundY = PROJECT12_COORDINATES.groundY;
  const memberStandY = groundYFor("member", groundY);
  const motiStandY = groundYFor("moti", groundY);
  const julhasStandY = groundYFor("julhas", groundY);
  const zohraStandY = groundYFor("zohra", groundY);
  const tekkaStandY = groundYFor("tekka", groundY);
  const kaderStandY = groundYFor("kader", groundY);
  const villagerStandY = groundYFor("bystander", groundY);

  // Mutually exclusive backdrop & firelight phase
  const isSmokePhase = localSec >= FIRE_ROAR_SEC;
  const isChaosPanic =
    isSmokePhase && localSec < BRIEFCASE_REVEAL_SEC;
  const isRevealPhase = localSec >= BRIEFCASE_REVEAL_SEC;
  const isSilencePhase = localSec >= PIN_DROP_SEC;

  const rimColor = isSmokePhase ? "#fb923c" : undefined;
  const rimOpacity = isSmokePhase ? (isSilencePhase ? 0.45 : 0.6) : 0;

  // Crowd positions shift subtly to open center stage when Kader & chaos arrive
  const memberX = interpolate(localSec, [44.2, 46.2], [460, 390], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const motiX = interpolate(localSec, [44.8, 46.8], [635, 550], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zohraX = interpolate(localSec, [45.0, 46.8], [1285, 1215], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const leftVillagerX = interpolate(localSec, [44.5, 46.5], [305, 275], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rightVillagerX = interpolate(localSec, [45.5, 47.2], [1445, 1510], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Tekka sprints in from right during S128 (41.09s..43.85s)
  const isTekkaPresent = localSec >= TEKKA_RUN_START_SEC;
  const isTekkaRunning =
    isTekkaPresent && localSec < TEKKA_RUN_END_SEC;
  const tekkaX = interpolate(
    localSec,
    [TEKKA_RUN_START_SEC, TEKKA_RUN_END_SEC],
    [1880, 1365],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const tekkaStopSquash = computeSquashStretch(
    frame,
    Math.round(TEKKA_RUN_END_SEC * FPS),
    FPS,
    0.13
  );

  // Kader sprints in from left carrying muddy bucket during S134 (61.27s..65.80s)
  const isKaderPresent = localSec >= KADER_RUN_START_SEC;
  const isKaderRunning =
    isKaderPresent && localSec < KADER_RUN_END_SEC;
  const kaderX = interpolate(
    localSec,
    [KADER_RUN_START_SEC, KADER_RUN_END_SEC],
    [-110, 695],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const kaderStopSquash = computeSquashStretch(
    frame,
    Math.round(KADER_RUN_END_SEC * FPS),
    FPS,
    0.14
  );
  const kaderFollowLag = computeFollowThrough(
    frame,
    Math.round(KADER_RUN_END_SEC * FPS),
    FPS,
    { amplitude: 5 }
  );

  // Muddy bucket tilt & splashing arc at sfx-mud-splash (72.31s)
  const isMudSplashing = localSec >= 71.9 && localSec < 73.7;
  const bucketTilt = isKaderRunning
    ? -14 + Math.sin(frame * 0.45) * 12
    : localSec >= 66.5 && localSec < 79.5
      ? interpolate(
          localSec,
          [66.5, 68.0, 71.8, 72.6, 76.0, 78.5],
          [8, 28, 30, 52, 34, 14],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 8;
  const mudArcProgress = interpolate(localSec, [72.0, 73.1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mudArcPos = computeArcPosition(
    mudArcProgress,
    { x: kaderX + 68, y: 545 },
    { x: 785, y: 692 },
    68
  );

  // Julhas lunge anticipation, arc dash & kneel impact
  const julhasAntic = computeAnticipation(frame, JULHAS_LUNGE_FRAME, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const isJulhasLunging =
    localSec >= JULHAS_LUNGE_SEC && localSec < BRIEFCASE_POP_SEC + 0.35;
  const isJulhasKneeling = localSec >= BRIEFCASE_POP_SEC + 0.35;
  const julhasX =
    localSec < JULHAS_LUNGE_SEC
      ? 1095
      : interpolate(
          localSec,
          [JULHAS_LUNGE_SEC, BRIEFCASE_POP_SEC - 0.5, BRIEFCASE_POP_SEC + 0.35],
          [1095, 920, 1025],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
  const julhasKneelSquash = computeSquashStretch(
    frame,
    Math.round((BRIEFCASE_POP_SEC + 0.35) * FPS),
    FPS,
    0.16
  );

  // Briefcase mutually exclusive state & arc trajectory
  const isBriefcaseGrabbed =
    localSec >= JULHAS_LUNGE_SEC + 0.7 && localSec < BRIEFCASE_POP_SEC - 0.35;
  const isBriefcasePopping =
    localSec >= BRIEFCASE_POP_SEC - 0.35 && localSec < BRIEFCASE_REVEAL_SEC;

  const briefcaseArcT = interpolate(
    localSec,
    [JULHAS_LUNGE_SEC + 0.7, BRIEFCASE_POP_SEC - 0.35],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const briefcaseArcPos = computeArcPosition(
    briefcaseArcT,
    { x: PROJECT12_COORDINATES.briefcaseDropPos.x, y: 695 },
    { x: PROJECT12_COORDINATES.briefcaseDropPos.x, y: 695 },
    145
  );
  const briefcasePopSquash = computeSquashStretch(
    frame,
    BRIEFCASE_POP_FRAME,
    FPS,
    0.18
  );

  // PalmHandFan held by Julhas during dusk gathering (before fire panic)
  const showPalmFan = localSec < FIRE_ROAR_SEC + 0.8;
  const fanWaveRot = -22 + Math.sin(frame * 0.28) * 16;

  // Staggered crowd reactions (ZERO twin acting!)
  const memberExpr = isRevealPhase
    ? "angry"
    : localSec >= 44.3 && localSec < BRIEFCASE_REVEAL_SEC
      ? "shocked"
      : "neutral";
  const memberGest = isRevealPhase
    ? "idle"
    : localSec >= 44.3 && localSec < 62.0
      ? "waveOff"
      : localSec >= 13.7 && localSec < 21.2
        ? "plead"
        : "idle";

  const motiExpr = isRevealPhase
    ? "shocked"
    : localSec >= 45.2 && localSec < BRIEFCASE_REVEAL_SEC
      ? "scared"
      : "gentle";
  const motiGest = isRevealPhase
    ? "handOnHeart"
    : localSec >= 45.2 && localSec < 62.0
      ? "handsOnHead"
      : localSec >= 21.2 && localSec < 26.3
        ? "comfortReach"
        : "idle";

  const zohraExpr = isRevealPhase
    ? "angry"
    : localSec >= 45.8 && localSec < BRIEFCASE_REVEAL_SEC
      ? "scared"
      : localSec >= 33.1 && localSec < 38.2
        ? "angry"
        : "neutral";
  const zohraGest = isRevealPhase
    ? "waveOff"
    : localSec >= 45.8 && localSec < 62.0
      ? "coverFace"
      : localSec >= 33.1 && localSec < 38.2
        ? "waveOff"
        : "idle";

  const julhasExpr = isSilencePhase
    ? "ashamed"
    : isRevealPhase
      ? "scared"
      : localSec >= 72.0
        ? "scared"
        : localSec >= 44.5
          ? "shocked"
          : "gentle";

  const julhasGest = isJulhasKneeling
    ? isSilencePhase
      ? "coverFace"
      : "handsOnHead"
    : localSec >= 72.0 && localSec < JULHAS_LUNGE_SEC
      ? "armsOutPanic"
      : localSec >= 44.5 && localSec < 72.0
        ? "handOnHeart"
        : localSec >= 26.3 && localSec < 33.1
          ? "waveOff"
          : localSec < 13.7
            ? "comfortReach"
            : "idle";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE5_SHOTS} fps={FPS}>
        <div style={{ width: 1920, height: 1080, position: "relative" }}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Mutually exclusive Dusk vs Smoke courtyard backdrop */}
            <CourtyardDuskBackdrop phase={isSmokePhase ? "smoke" : "dusk"} />

            {/* Mutually exclusive AmbientLife: calm night-alley before smoke, fire-chaos after */}
            {!isSmokePhase ? (
              <AmbientSceneLayer
                {...PROJECT12_AMBIENT_MAP.scene5}
                setting="night-alley"
                mood="tense"
                cameraZoom={currentZoom}
                fps={FPS}
              />
            ) : (
              <AmbientSceneLayer
                {...PROJECT12_AMBIENT_MAP.scene5}
                setting="fire-chaos"
                mood="tense"
                scatterAtFrames={[FIRE_ROAR_FRAME, BRIEFCASE_POP_FRAME]}
                cameraZoom={currentZoom}
                fps={FPS}
              />
            )}

            {/* Left Elder Crowd: Villager 0, Member, Moti (all lookX={3} facing center-right) */}
            <VillagerCharacter
              variant={0}
              x={leftVillagerX}
              y={villagerStandY}
              lookX={3}
              expression={
                isRevealPhase
                  ? "shocked"
                  : localSec >= 44.8 && localSec < BRIEFCASE_REVEAL_SEC
                    ? "shocked"
                    : "neutral"
              }
              gesture={
                isRevealPhase
                  ? "plead"
                  : localSec >= 44.8 && localSec < 62.0
                    ? "armsOutPanic"
                    : "idle"
              }
              rimLightColor={rimColor}
              rimLightOpacity={rimOpacity}
            />

            <MemberCharacter
              x={memberX}
              y={memberStandY}
              withCane={true}
              lookX={3}
              expression={memberExpr}
              gesture={memberGest}
              headTilt={isRevealPhase ? 8 : localSec >= 44.3 ? -3 : 0}
              bodyLean={localSec >= 44.3 && !isRevealPhase ? -4 : 0}
              rimLightColor={rimColor}
              rimLightOpacity={rimOpacity}
              mouthOpen={memberMouth}
            />

            <MotiCharacter
              x={motiX}
              y={motiStandY}
              withShawl={true}
              lookX={3}
              expression={motiExpr}
              gesture={motiGest}
              sweatDrop={
                (localSec >= 45.2 && localSec < 79.0) || isRevealPhase
              }
              tremble={localSec >= 54.7 && localSec < 62.0}
              headTilt={isRevealPhase ? 7 : 0}
              rimLightColor={rimColor}
              rimLightOpacity={rimOpacity}
              mouthOpen={motiMouth}
            />

            {/* Right Crowd: Zohra & Villager 2 (flipped, lookX={3} faces screen-left) */}
            <ZohraCharacter
              x={zohraX}
              y={zohraStandY}
              flip={true}
              chewingPaan={!isChaosPanic}
              lookX={3}
              expression={zohraExpr}
              gesture={zohraGest}
              headTilt={
                localSec >= 45.8 && !isRevealPhase ? -6 : isRevealPhase ? 5 : 0
              }
              rimLightColor={rimColor}
              rimLightOpacity={rimOpacity}
              mouthOpen={zohraMouth}
            />

            <VillagerCharacter
              variant={2}
              x={rightVillagerX}
              y={villagerStandY}
              flip={true}
              lookX={3}
              expression={
                isRevealPhase
                  ? "shocked"
                  : localSec >= 46.2 && localSec < BRIEFCASE_REVEAL_SEC
                    ? "scared"
                    : "neutral"
              }
              gesture={
                isRevealPhase
                  ? "handOnHeart"
                  : localSec >= 46.2 && localSec < 62.0
                    ? "plead"
                    : "idle"
              }
              rimLightColor={rimColor}
              rimLightOpacity={rimOpacity}
              mouthOpen={bystanderMouth}
            />

            {/* TekkaCharacter sprints in from right yelling "Agun! Agun!" */}
            {isTekkaPresent && (
              <TekkaCharacter
                x={tekkaX}
                y={tekkaStandY}
                flip={true}
                pose={isTekkaRunning ? "sideRun" : "front"}
                walkPhase={
                  isTekkaRunning ? (localSec - TEKKA_RUN_START_SEC) * 14.5 : 0
                }
                lookX={3}
                expression={
                  isRevealPhase
                    ? "relieved"
                    : isTekkaRunning || localSec < 56.0
                      ? "scared"
                      : "gentle"
                }
                gesture={
                  isTekkaRunning
                    ? "idle"
                    : isRevealPhase
                      ? "comfortReach"
                      : "armsOutPanic"
                }
                squashX={
                  localSec >= TEKKA_RUN_END_SEC &&
                  localSec < TEKKA_RUN_END_SEC + 0.8
                    ? tekkaStopSquash.scaleX
                    : 1
                }
                squashY={
                  localSec >= TEKKA_RUN_END_SEC &&
                  localSec < TEKKA_RUN_END_SEC + 0.8
                    ? tekkaStopSquash.scaleY
                    : 1
                }
                rimLightColor={rimColor}
                rimLightOpacity={rimOpacity}
                mouthOpen={tekkaMouth}
              />
            )}

            {/* KaderCharacter bursts in from left with MuddyBucketProp */}
            {isKaderPresent && (
              <g>
                <KaderCharacter
                  x={kaderX}
                  y={kaderStandY}
                  flip={false}
                  pose={isKaderRunning ? "sideRun" : "front"}
                  walkPhase={
                    isKaderRunning
                      ? (localSec - KADER_RUN_START_SEC) * 15.0
                      : 0
                  }
                  lookX={3}
                  expression={isRevealPhase ? "gentle" : "angry"}
                  gesture={
                    isKaderRunning
                      ? "idle"
                      : isRevealPhase
                        ? "handOnHeart"
                        : "comfortReach"
                  }
                  bodyLean={
                    !isKaderRunning && !isRevealPhase
                      ? 6
                      : isRevealPhase
                        ? -2
                        : 0
                  }
                  squashX={
                    localSec >= KADER_RUN_END_SEC &&
                    localSec < KADER_RUN_END_SEC + 0.8
                      ? kaderStopSquash.scaleX
                      : 1
                  }
                  squashY={
                    localSec >= KADER_RUN_END_SEC &&
                    localSec < KADER_RUN_END_SEC + 0.8
                      ? kaderStopSquash.scaleY
                      : 1
                  }
                  followThroughLag={kaderFollowLag}
                  rimLightColor={rimColor}
                  rimLightOpacity={rimOpacity}
                  mouthOpen={kaderMouth}
                />

                {/* MuddyBucketProp carried in Kader's right hand */}
                <MuddyBucketProp
                  x={isKaderRunning ? kaderX + 60 : kaderX + 74}
                  y={
                    isKaderRunning
                      ? 608 + Math.abs(Math.sin(frame * 0.4)) * 6
                      : isRevealPhase
                        ? 640
                        : 560
                  }
                  scale={0.95}
                  tiltDeg={isRevealPhase ? 4 : bucketTilt}
                  splashing={isMudSplashing}
                />

                {/* Sloshing mud droplets flying toward dirt beside briefcase */}
                {isMudSplashing && (
                  <g fill="#78350f" stroke="#0f172a" strokeWidth={2}>
                    <circle cx={mudArcPos.x} cy={mudArcPos.y} r={8} />
                    <circle cx={mudArcPos.x - 16} cy={mudArcPos.y + 12} r={5.5} />
                    <circle cx={mudArcPos.x + 14} cy={mudArcPos.y + 16} r={5} />
                  </g>
                )}
              </g>
            )}

            {/* JulhasCharacter ("JJ" in London velvet coat & sunglasses) */}
            <JulhasCharacter
              x={julhasX}
              y={julhasStandY}
              variant="londonSuit"
              flip={true}
              pose={
                isJulhasKneeling
                  ? "kneel"
                  : isJulhasLunging
                    ? "sideRun"
                    : "front"
              }
              walkPhase={
                isJulhasLunging ? (localSec - JULHAS_LUNGE_SEC) * 14.0 : 0
              }
              lookX={3}
              lookY={isRevealPhase ? 2 : 0}
              expression={julhasExpr}
              gesture={julhasGest}
              sweatDrop={localSec >= 68.0}
              tremble={localSec >= 72.5}
              headTilt={isSilencePhase ? 12 : isRevealPhase ? 8 : 0}
              bodyLean={
                isJulhasKneeling ? 6 : localSec >= 72.5 ? -5 : 0
              }
              squashX={
                localSec >= JULHAS_LUNGE_SEC - 0.35 &&
                localSec < JULHAS_LUNGE_SEC + 0.6
                  ? julhasAntic.squashX
                  : isJulhasKneeling &&
                      localSec < BRIEFCASE_POP_SEC + 1.1
                    ? julhasKneelSquash.scaleX
                    : 1
              }
              squashY={
                localSec >= JULHAS_LUNGE_SEC - 0.35 &&
                localSec < JULHAS_LUNGE_SEC + 0.6
                  ? julhasAntic.squashY
                  : isJulhasKneeling &&
                      localSec < BRIEFCASE_POP_SEC + 1.1
                    ? julhasKneelSquash.scaleY
                    : 1
              }
              rimLightColor={rimColor}
              rimLightOpacity={rimOpacity}
              mouthOpen={julhasMouth}
            />

            {/* Palm-leaf hand fan waving from Julhas's active hand before panic */}
            {showPalmFan && (
              <PalmHandFanProp
                x={
                  julhasGest === "comfortReach"
                    ? julhasX - 108
                    : julhasGest === "waveOff"
                      ? julhasX + 52
                      : julhasX - 54
                }
                y={julhasGest === "comfortReach" ? 532 : 576}
                scale={0.86}
                rotation={
                  julhasGest === "comfortReach"
                    ? fanWaveRot - 6
                    : fanWaveRot
                }
              />
            )}

            {/* RedBriefcaseProp — mutually exclusive Closed / Arcing / Popping / SpilledOpen */}
            {!isBriefcaseGrabbed && !isBriefcasePopping && !isRevealPhase && (
              <RedBriefcaseProp
                x={PROJECT12_COORDINATES.briefcaseDropPos.x}
                y={PROJECT12_COORDINATES.briefcaseDropPos.y}
                scale={0.94}
                state="closed"
              />
            )}

            {isBriefcaseGrabbed && (
              <RedBriefcaseProp
                x={briefcaseArcPos.x}
                y={briefcaseArcPos.y}
                scale={0.94}
                rotation={Math.sin(briefcaseArcT * Math.PI) * -28}
                state="closed"
              />
            )}

            {isBriefcasePopping && (
              <g
                transform={`translate(${PROJECT12_COORDINATES.briefcaseDropPos.x}, ${PROJECT12_COORDINATES.briefcaseDropPos.y}) scale(${briefcasePopSquash.scaleX}, ${briefcasePopSquash.scaleY}) translate(${-PROJECT12_COORDINATES.briefcaseDropPos.x}, ${-PROJECT12_COORDINATES.briefcaseDropPos.y})`}
              >
                <RedBriefcaseProp
                  x={PROJECT12_COORDINATES.briefcaseDropPos.x}
                  y={PROJECT12_COORDINATES.briefcaseDropPos.y}
                  scale={0.96}
                  state="popping"
                />
              </g>
            )}

            {isRevealPhase && (
              <RedBriefcaseProp
                x={PROJECT12_COORDINATES.briefcaseDropPos.x}
                y={PROJECT12_COORDINATES.briefcaseDropPos.y}
                scale={1.0}
                state="spilledOpen"
              />
            )}
          </svg>

          {/* SpeedLines for Tekka sprint, Kader sprint, and briefcase pop impact */}
          <SpeedLines
            startFrame={TEKKA_RUN_FRAME}
            durationFrames={8}
            direction="left"
            color="#fef3c7"
            opacity={0.58}
            count={16}
          />
          <SpeedLines
            startFrame={KADER_RUN_FRAME}
            durationFrames={8}
            direction="right"
            color="#bae6fd"
            opacity={0.58}
            count={16}
          />
          <SpeedLines
            startFrame={BRIEFCASE_POP_FRAME}
            durationFrames={6}
            direction="radial"
            color="#fde047"
            opacity={0.72}
            count={18}
          />

          <DustMotes
            count={isSmokePhase ? 26 : 16}
            color={isSmokePhase ? "#fb923c" : "#fde68a"}
          />
        </div>
      </CameraShotRig>

      {/* Warm fire pulse & spotlight centered on lantern / spilled briefcase */}
      {isSmokePhase && (
        <FirelightPulse intensity={isSilencePhase ? 0.14 : 0.24} />
      )}
      <DramaticSpotlight
        xPct={isRevealPhase ? 46 : 50}
        yPct={isRevealPhase ? 62 : 58.8}
        color={
          isRevealPhase
            ? "rgba(254, 240, 138, 0.2)"
            : "rgba(254, 243, 199, 0.15)"
        }
        darkness={isRevealPhase ? 0.44 : 0.34}
      />
      <CinematicVignette strength={isSilencePhase ? 0.42 : 0.32} />
    </AbsoluteFill>
  );
};
