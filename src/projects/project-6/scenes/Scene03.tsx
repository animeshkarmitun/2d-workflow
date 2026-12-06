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
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import type {
  CharacterExpression,
  CharacterGesture,
  CharacterPose,
} from "../../../components/Characters";
import {
  BarekCharacter,
  HabulCharacter,
  KalamCharacter,
  MatobborCharacter,
  groundYFor,
} from "../components/Cast";
import {
  BrassPaanBoxProp,
  BrassSpittoonProp,
  HookahProp,
  PeacockFanProp,
  SpearProp,
} from "../components/Props";
import { MatobborBaithakCloseupBackdrop } from "../components/Backdrops";
import {
  FPS,
  SCENE_TIMES,
  SFX_TIMED_CUES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s3Start;
const GROUND_Y = 695;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);
const sfxStartSec = (id: string, fallbackSec: number): number =>
  SFX_TIMED_CUES.find((c) => c.id === id)?.startSec ?? fallbackSec;

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const habulMouth = getCharacterMouth("habul", globalSec);
  const kalamMouth = getCharacterMouth("kalam", globalSec);
  const matobborMouth = getCharacterMouth("matobbor", globalSec);
  const barekMouth = getCharacterMouth("barek", globalSec);

  const habulBaseY = groundYFor("habul", GROUND_Y);
  const kalamBaseY = groundYFor("kalam", GROUND_Y);
  const matobborSeatedY = groundYFor("matobbor", 640);
  const barekBaseY = groundYFor("barek", GROUND_Y);

  // Dynamic SFX-synced impact frames
  const spitSec = sfxStartSec("s3-spit-spittoon", SHOT_TIMES.S59.startSec + 0.85);
  const spitFrame = toLocalFrame(spitSec);
  const shockStingFrame = toLocalFrame(
    sfxStartSec("s3-shock-sting", SHOT_TIMES.S62.endSec - 0.2)
  );
  const rageTwangFrame = toLocalFrame(
    sfxStartSec("s3-twang-rage", SHOT_TIMES.S71.endSec - 0.2)
  );
  const slamSec = sfxStartSec("s3-bench-slam", SHOT_TIMES.S78.startSec);
  const slamFrame = toLocalFrame(slamSec);

  // 31 shots (S56..S86), every hold <= ~5.5s
  const shots: CameraShot[] = [
    // S56: Matobbor scoffs at "পিচ্চি পোলা তমিইজ্জা"
    {
      startSec: toLocalSec(SHOT_TIMES.S56.startSec),
      endSec: toLocalSec(SHOT_TIMES.S56.endSec),
      fromZoom: 1.46,
      toZoom: 1.56,
      focusX: 1120,
      focusY: 470,
    },
    // S57: Matobbor boasts about Shikder's father
    {
      startSec: toLocalSec(SHOT_TIMES.S57.startSec),
      endSec: toLocalSec(SHOT_TIMES.S57.endSec),
      fromZoom: 1.76,
      toZoom: 1.88,
      focusX: 1255,
      focusY: 445,
    },
    // S58: Kalam leans beside pillar whispering election threat
    {
      startSec: toLocalSec(SHOT_TIMES.S58.startSec),
      endSec: toLocalSec(SHOT_TIMES.S58.endSec),
      fromZoom: 1.62,
      toZoom: 1.76,
      focusX: 1020,
      focusY: 460,
    },
    // S59: Matobbor cackles ("খিক খিক!") & spits into BrassSpittoonProp
    {
      startSec: toLocalSec(SHOT_TIMES.S59.startSec),
      endSec: toLocalSec(SHOT_TIMES.S59.endSec),
      fromZoom: 1.62,
      toZoom: 1.78,
      focusX: 1215,
      focusY: 490,
    },
    // S60: Matobbor boasts over votes ("আমি যারে কমু, পাবলিক তারেই ছাপ্পা মারব!")
    {
      startSec: toLocalSec(SHOT_TIMES.S60.startSec),
      endSec: toLocalSec(SHOT_TIMES.S60.endSec),
      fromZoom: 1.48,
      toZoom: 1.58,
      focusX: 1120,
      focusY: 470,
    },
    // S61: Kalam feigns dramatic grief
    {
      startSec: toLocalSec(SHOT_TIMES.S61.startSec),
      endSec: toLocalSec(SHOT_TIMES.S61.endSec),
      fromZoom: 1.72,
      toZoom: 1.84,
      focusX: 950,
      focusY: 455,
    },
    // S62: Kalam leans in ("নিজের পকেটে ঢুকাইতেছে!"); shock sting hits
    {
      startSec: toLocalSec(SHOT_TIMES.S62.startSec),
      endSec: toLocalSec(SHOT_TIMES.S62.endSec),
      fromZoom: 1.5,
      toZoom: 1.65,
      focusX: 1130,
      focusY: 465,
    },
    // S63: Matobbor furious, shoves HookahProp toward Barek
    {
      startSec: toLocalSec(SHOT_TIMES.S63.startSec),
      endSec: toLocalSec(SHOT_TIMES.S63.endSec),
      fromZoom: 1.46,
      toZoom: 1.56,
      focusX: 1265,
      focusY: 485,
    },
    // S64: Kalam drops Shikder aarot plot part 1
    {
      startSec: toLocalSec(SHOT_TIMES.S64.startSec),
      endSec: toLocalSec(SHOT_TIMES.S64.endSec),
      fromZoom: 1.76,
      toZoom: 1.88,
      focusX: 950,
      focusY: 455,
    },
    // S65: Two-shot reaction to Shikder's big aarot
    {
      startSec: toLocalSec(SHOT_TIMES.S65.startSec),
      endSec: toLocalSec(SHOT_TIMES.S65.endSec),
      fromZoom: 1.5,
      toZoom: 1.62,
      focusX: 1120,
      focusY: 465,
    },
    // S66: Kalam builds tension ("গাঁয়ের মানুষেরে ডাকাইয়া কইতাছে—")
    {
      startSec: toLocalSec(SHOT_TIMES.S66.startSec),
      endSec: toLocalSec(SHOT_TIMES.S66.endSec),
      fromZoom: 1.68,
      toZoom: 1.8,
      focusX: 960,
      focusY: 455,
    },
    // S67: Matobbor seethes at "বুড়া খালি দেমাগ দেখায়!"
    {
      startSec: toLocalSec(SHOT_TIMES.S67.startSec),
      endSec: toLocalSec(SHOT_TIMES.S67.endSec),
      fromZoom: 1.84,
      toZoom: 1.94,
      focusX: 1255,
      focusY: 445,
    },
    // S68: Habul chimes in excitedly ("অ্যাঁ! বুড়া কইছে?!")
    {
      startSec: toLocalSec(SHOT_TIMES.S68.startSec),
      endSec: toLocalSec(SHOT_TIMES.S68.endSec),
      fromZoom: 1.52,
      toZoom: 1.66,
      focusX: 865,
      focusY: 465,
    },
    // S69: Kalam hushes Habul & turns back with mud road quote
    {
      startSec: toLocalSec(SHOT_TIMES.S69.startSec),
      endSec: toLocalSec(SHOT_TIMES.S69.endSec),
      fromZoom: 1.5,
      toZoom: 1.62,
      focusX: 1020,
      focusY: 465,
    },
    // S70: Kalam CU ("চাকার মাল চাকাতেই পইচা যায়!")
    {
      startSec: toLocalSec(SHOT_TIMES.S70.startSec),
      endSec: toLocalSec(SHOT_TIMES.S70.endSec),
      fromZoom: 1.76,
      toZoom: 1.88,
      focusX: 950,
      focusY: 455,
    },
    // S71: Two-shot mimicking Shikder's market boast
    {
      startSec: toLocalSec(SHOT_TIMES.S71.startSec),
      endSec: toLocalSec(SHOT_TIMES.S71.endSec),
      fromZoom: 1.52,
      toZoom: 1.64,
      focusX: 1100,
      focusY: 465,
    },
    // S72: Barek & Matobbor two-shot ("গোঁফের ডগা কাঁপতাছে!")
    {
      startSec: toLocalSec(SHOT_TIMES.S72.startSec),
      endSec: toLocalSec(SHOT_TIMES.S72.endSec),
      fromZoom: 1.52,
      toZoom: 1.62,
      focusX: 1390,
      focusY: 465,
    },
    // S73: Barek trembling CU ("বাতাস জোরে দিমু?")
    {
      startSec: toLocalSec(SHOT_TIMES.S73.startSec),
      endSec: toLocalSec(SHOT_TIMES.S73.endSec),
      fromZoom: 1.82,
      toZoom: 1.92,
      focusX: 1540,
      focusY: 455,
    },
    // S74: Kalam beats chest quoting tea-stall insult
    {
      startSec: toLocalSec(SHOT_TIMES.S74.startSec),
      endSec: toLocalSec(SHOT_TIMES.S74.endSec),
      fromZoom: 1.8,
      toZoom: 1.9,
      focusX: 950,
      focusY: 455,
    },
    // S75: Matobbor boiling rage CU
    {
      startSec: toLocalSec(SHOT_TIMES.S75.startSec),
      endSec: toLocalSec(SHOT_TIMES.S75.endSec),
      fromZoom: 1.84,
      toZoom: 1.95,
      focusX: 1255,
      focusY: 445,
    },
    // S76: Kalam two-shot ("চাষীরাও লোভের মুখে...")
    {
      startSec: toLocalSec(SHOT_TIMES.S76.startSec),
      endSec: toLocalSec(SHOT_TIMES.S76.endSec),
      fromZoom: 1.5,
      toZoom: 1.62,
      focusX: 1120,
      focusY: 465,
    },
    // S77: Tension wind-up before takhtaposh slam
    {
      startSec: toLocalSec(SHOT_TIMES.S77.startSec),
      endSec: toLocalSec(SHOT_TIMES.S77.endSec),
      fromZoom: 1.48,
      toZoom: 1.58,
      focusX: 1180,
      focusY: 470,
    },
    // S78: Matobbor SLAMS takhtaposh!
    {
      startSec: toLocalSec(SHOT_TIMES.S78.startSec),
      endSec: toLocalSec(SHOT_TIMES.S78.endSec),
      fromZoom: 1.45,
      toZoom: 1.6,
      focusX: 1280,
      focusY: 485,
      handheldIntensity: 2.4,
    },
    // S79: Matobbor roars ("আমারে নিয়া ছ্যাবলামি?!")
    {
      startSec: toLocalSec(SHOT_TIMES.S79.startSec),
      endSec: toLocalSec(SHOT_TIMES.S79.endSec),
      fromZoom: 1.76,
      toZoom: 1.88,
      focusX: 1255,
      focusY: 445,
    },
    // S80: Matobbor demands SpearProp ("বারেক রেএএ! সড়কিডা বাইর কর!")
    {
      startSec: toLocalSec(SHOT_TIMES.S80.startSec),
      endSec: toLocalSec(SHOT_TIMES.S80.endSec),
      fromZoom: 1.48,
      toZoom: 1.62,
      focusX: 1380,
      focusY: 465,
    },
    // S81: Barek scrambles & presents SpearProp in panic
    {
      startSec: toLocalSec(SHOT_TIMES.S81.startSec),
      endSec: toLocalSec(SHOT_TIMES.S81.endSec),
      fromZoom: 1.52,
      toZoom: 1.68,
      focusX: 1410,
      focusY: 465,
    },
    // S82: Barek struggles with rusty spear CU
    {
      startSec: toLocalSec(SHOT_TIMES.S82.startSec),
      endSec: toLocalSec(SHOT_TIMES.S82.endSec),
      fromZoom: 1.76,
      toZoom: 1.88,
      focusX: 1500,
      focusY: 460,
    },
    // S83: Kalam steps close (~125px) to calm Matobbor
    {
      startSec: toLocalSec(SHOT_TIMES.S83.startSec),
      endSec: toLocalSec(SHOT_TIMES.S83.endSec),
      fromZoom: 1.5,
      toZoom: 1.64,
      focusX: 1190,
      focusY: 460,
    },
    // S84: Close two-shot warning about police & Shikder clapping
    {
      startSec: toLocalSec(SHOT_TIMES.S84.startSec),
      endSec: toLocalSec(SHOT_TIMES.S84.endSec),
      fromZoom: 1.68,
      toZoom: 1.78,
      focusX: 1190,
      focusY: 455,
    },
    // S85: Kalam persuasive CU ("মাতব্বরের এই অপমান চোখে দেখা যায় না চাচা!")
    {
      startSec: toLocalSec(SHOT_TIMES.S85.startSec),
      endSec: toLocalSec(SHOT_TIMES.S85.endSec),
      fromZoom: 1.76,
      toZoom: 1.88,
      focusX: 1135,
      focusY: 455,
    },
    // S86: Tight pivot two-shot ("আপনার মাথায় কি কোনো বুদ্ধি খেলে না?")
    {
      startSec: toLocalSec(SHOT_TIMES.S86.startSec),
      endSec: toLocalSec(SHOT_TIMES.S86.endSec),
      fromZoom: 1.64,
      toZoom: 1.76,
      focusX: 1195,
      focusY: 455,
    },
  ];

  const shakeEvents: ShakeEvent[] = [
    { startFrame: shockStingFrame, durationFrames: 8, intensity: 6 },
    { startFrame: rageTwangFrame, durationFrames: 6, intensity: 5 },
    { startFrame: slamFrame, durationFrames: 14, intensity: 14 },
  ];

  // Takhtaposh slam anticipation + squash & stretch + paan box bounce
  const slamAntic = computeAnticipation(frame, slamFrame, FPS, {
    windupFrames: 8,
    windupAmount: 14,
    squashAmount: 0.16,
  });
  const slamSquash = computeSquashStretch(frame, slamFrame, FPS, 0.18);
  const slamFollowThrough = computeFollowThrough(frame, slamFrame, FPS, {
    delayFrames: 3,
    amplitude: 12,
  });

  const paanRel = frame - slamFrame;
  let paanBounceY = 0;
  if (paanRel >= 0 && paanRel <= 14) {
    paanBounceY = -Math.abs(Math.sin((paanRel / 14) * Math.PI)) * 78;
  } else if (paanRel > 14 && paanRel <= 22) {
    paanBounceY = -Math.abs(Math.sin(((paanRel - 14) / 8) * Math.PI)) * 24;
  }

  // Spittoon spit trajectory + impact wobble/sparkle in S59-S60
  const spitTravelFrames = 8;
  const spitRel = frame - spitFrame;
  const spitFlying = spitRel >= 0 && spitRel <= spitTravelFrames;
  const spitImpactRel = spitRel - spitTravelFrames;
  const spittoonWobble =
    spitImpactRel >= 0 && spitImpactRel <= 16
      ? Math.sin(spitImpactRel * 1.4) * Math.exp(-spitImpactRel * 0.18) * 9
      : 0;
  const spittoonSparkle =
    spitImpactRel >= 0 && spitImpactRel <= 14
      ? Math.sin((spitImpactRel / 14) * Math.PI)
      : 0;

  // Hookah shove in S63 (clear of Matobbor & Barek's feet)
  const hookahShoveStart = SHOT_TIMES.S63.startSec + 0.5;
  const hookahShoveEnd = hookahShoveStart + 1.5;
  const hookahX =
    globalSec < hookahShoveStart
      ? 1085
      : interpolate(globalSec, [hookahShoveStart, hookahShoveEnd], [1085, 1365], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
  const hookahRot =
    globalSec >= hookahShoveStart && globalSec < hookahShoveEnd + 0.3
      ? Math.sin((globalSec - hookahShoveStart) * 14) * 9
      : 0;

  // Spear position across S56..S86
  let spearX = 1760;
  let spearY = GROUND_Y;
  let spearRot = -6;
  if (globalSec >= SHOT_TIMES.S80.startSec && globalSec < SHOT_TIMES.S81.startSec) {
    const t = interpolate(
      globalSec,
      [SHOT_TIMES.S80.startSec + 0.8, SHOT_TIMES.S81.startSec],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
    spearX = 1760 + (1485 - 1760) * t;
    spearY = GROUND_Y - 10 * t;
    spearRot = -6 - 8 * t;
  } else if (globalSec >= SHOT_TIMES.S81.startSec && globalSec < SHOT_TIMES.S83.startSec) {
    spearX = 1485 + Math.sin(frame * 1.9) * 3;
    spearY = 685;
    spearRot = -14 + Math.sin(frame * 1.4) * 3;
  } else if (globalSec >= SHOT_TIMES.S83.startSec) {
    const t = interpolate(
      globalSec,
      [SHOT_TIMES.S83.startSec, SHOT_TIMES.S83.startSec + 1.2],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
    spearX = 1485 + (1575 - 1485) * t;
    spearY = 685 + 10 * t;
    spearRot = -14 + 24 * t;
  }

  // Deepening vignette during conspiracy -> peak rage -> calm pivot
  const vignetteStrength =
    globalSec < SHOT_TIMES.S83.startSec
      ? interpolate(
          globalSec,
          [SHOT_TIMES.S56.startSec, SHOT_TIMES.S78.startSec],
          [0.28, 0.56],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : interpolate(
          globalSec,
          [SHOT_TIMES.S83.startSec, SHOT_TIMES.S86.endSec],
          [0.54, 0.38],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

  // Mutually exclusive shot acting states (no twin acting, 180-deg eyelines)
  let showHabul = false;
  let habulX = 760;
  let habulExpression: CharacterExpression = "shocked";
  let habulGesture: CharacterGesture = "armsOutPanic";

  let kalamX = 940;
  let kalamLookX = 3;
  let kalamExpression: CharacterExpression = "gentle";
  let kalamGesture: CharacterGesture = "idle";
  let kalamBodyLean = 6;
  let kalamHeadTilt = 4;

  let matobborX = 1255;
  const matobborPose: CharacterPose = "kneel";
  let matobborExpression: CharacterExpression = "gentle";
  let matobborGesture: CharacterGesture = "idle";
  let matobborLookX = -3;
  let matobborBodyLean = 0;
  let matobborHeadTilt = -4;
  let matobborTremble = false;
  let matobborMustacheTremble = false;
  let matobborSweat = false;
  let matobborSquashX = 1;
  let matobborSquashY = 1;
  let matobborFollowThrough = 0;
  let matobborY = matobborSeatedY;

  let barekX = 1545;
  let barekExpression: CharacterExpression = "relieved";
  let barekGesture: CharacterGesture = "idle";
  let barekTremble = false;
  let barekSweat = false;
  let barekFanInHand = true;
  let barekHeadTilt = 3;

  if (globalSec < SHOT_TIMES.S58.startSec) {
    // S56-S57: Matobbor scoffs at "পিচ্চি পোলা তমিইজ্জা"
    kalamExpression = "neutral";
    kalamGesture = "handOnHeart";
    kalamBodyLean = 5;
    kalamHeadTilt = 4;
    matobborExpression = globalSec < SHOT_TIMES.S57.startSec ? "shocked" : "gentle";
    matobborGesture = "idle";
    matobborHeadTilt = -5;
    barekExpression = "relieved";
  } else if (globalSec < SHOT_TIMES.S59.startSec) {
    // S58: Kalam leans close whispering election threat
    kalamX = 955;
    kalamExpression = "sad";
    kalamGesture = "plead";
    kalamBodyLean = 9;
    kalamHeadTilt = 7;
    matobborExpression = "neutral";
    matobborHeadTilt = -2;
    barekExpression = "neutral";
  } else if (globalSec < SHOT_TIMES.S60.startSec) {
    // S59: Matobbor cackles ("খিক খিক!") & spits toward BrassSpittoonProp
    kalamExpression = "gentle";
    kalamGesture = "idle";
    kalamBodyLean = 4;
    const isLeaningToSpit = spitRel >= -6 && spitRel <= 10;
    matobborExpression = "relieved";
    matobborGesture = "idle";
    matobborHeadTilt = isLeaningToSpit ? 10 : -7 + Math.sin(frame * 0.45) * 3;
    matobborBodyLean = isLeaningToSpit ? -10 : -4;
    barekExpression = "relieved";
  } else if (globalSec < SHOT_TIMES.S61.startSec) {
    // S60: Matobbor boasts over votes
    kalamExpression = "gentle";
    kalamGesture = "plead";
    kalamHeadTilt = 5;
    matobborExpression = "relieved";
    matobborGesture = "idle";
    matobborHeadTilt = -4;
    barekExpression = "relieved";
    barekHeadTilt = 5;
  } else if (globalSec < SHOT_TIMES.S62.startSec) {
    // S61: Kalam plays dramatic grief
    kalamX = 950;
    kalamExpression = "sad";
    kalamGesture = "handOnHeart";
    kalamHeadTilt = 10;
    kalamBodyLean = 8;
    matobborExpression = "neutral";
    matobborHeadTilt = 2;
    barekExpression = "sad";
  } else if (globalSec < SHOT_TIMES.S63.startSec) {
    // S62: Kalam drops secret takeover; Matobbor shock sting
    kalamX = 960;
    kalamExpression = "sad";
    kalamGesture = "coverFace";
    kalamHeadTilt = 10;
    kalamBodyLean = 8;
    matobborExpression = globalSec >= SHOT_TIMES.S62.endSec - 1.2 ? "angry" : "shocked";
    matobborSweat = true;
    matobborHeadTilt = -3;
    barekExpression = "shocked";
    barekTremble = true;
  } else if (globalSec < SHOT_TIMES.S64.startSec) {
    // S63: Matobbor furious, shoves HookahProp toward Barek
    kalamExpression = "sad";
    kalamGesture = "plead";
    kalamHeadTilt = 6;
    matobborExpression = "angry";
    matobborGesture = "comfortReach";
    matobborMustacheTremble = true;
    matobborSweat = true;
    matobborBodyLean = -8;
    barekExpression = "scared";
    barekGesture = "armsOutPanic";
    barekTremble = true;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S68.startSec) {
    // S64-S67: Kalam drops Shikder aarot & "বুড়া খালি দেমাগ দেখায়" insult
    kalamX = 955;
    kalamExpression = "sad";
    kalamGesture = globalSec < SHOT_TIMES.S66.startSec ? "plead" : "armsOutPanic";
    kalamHeadTilt = 8;
    kalamBodyLean = 7;
    matobborExpression = "angry";
    matobborMustacheTremble = true;
    matobborTremble = globalSec >= SHOT_TIMES.S67.startSec;
    matobborSweat = true;
    barekExpression = "scared";
    barekTremble = true;
  } else if (globalSec < SHOT_TIMES.S69.startSec) {
    // S68: Habul chimes in excitedly ("অ্যাঁ! বুড়া কইছে?!")
    showHabul = true;
    habulX = interpolate(
      globalSec,
      [SHOT_TIMES.S68.startSec, SHOT_TIMES.S68.startSec + 0.6],
      [660, 775],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
    habulExpression = "shocked";
    habulGesture = "armsOutPanic";

    kalamX = 955;
    kalamLookX = -3;
    kalamExpression = "shocked";
    kalamGesture = "waveOff";
    kalamHeadTilt = -4;

    matobborExpression = "angry";
    matobborMustacheTremble = true;
    matobborTremble = true;
    matobborSweat = true;
    barekExpression = "scared";
    barekTremble = true;
  } else if (globalSec < SHOT_TIMES.S70.startSec) {
    // S69: Kalam hushes Habul ("আরে থাম!") and returns to Matobbor
    const exitT = interpolate(
      globalSec,
      [SHOT_TIMES.S69.startSec, SHOT_TIMES.S69.startSec + 1.1],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    showHabul = exitT < 0.95;
    habulX = 775 - exitT * 210;
    habulExpression = "ashamed";
    habulGesture = "idle";

    kalamX = 955;
    kalamLookX = globalSec < SHOT_TIMES.S69.startSec + 1.2 ? -3 : 3;
    kalamExpression = globalSec < SHOT_TIMES.S69.startSec + 1.2 ? "angry" : "sad";
    kalamGesture = globalSec < SHOT_TIMES.S69.startSec + 1.2 ? "waveOff" : "plead";

    matobborExpression = "angry";
    matobborMustacheTremble = true;
    matobborTremble = true;
    matobborSweat = true;
    barekExpression = "scared";
    barekTremble = true;
  } else if (globalSec < SHOT_TIMES.S72.startSec) {
    // S70-S71: Kalam quotes rotting brinjal & Shikder's market boast
    kalamExpression = "sad";
    kalamGesture = globalSec < SHOT_TIMES.S71.startSec ? "handOnHeart" : "waveOff";
    kalamBodyLean = 7;
    matobborExpression = "angry";
    matobborMustacheTremble = true;
    matobborTremble = true;
    matobborSweat = true;
    barekExpression = "scared";
    barekTremble = true;
  } else if (globalSec < SHOT_TIMES.S74.startSec) {
    // S72-S73: Barek panics & stops fanning ("গোঁফের ডগা ভূমিকম্পের মতো কাঁপতাছে!")
    kalamExpression = "neutral";
    kalamGesture = "handOnHeart";
    matobborExpression = "angry";
    matobborMustacheTremble = true;
    matobborTremble = true;
    matobborSweat = true;
    barekExpression = "scared";
    barekGesture = "plead";
    barekTremble = true;
    barekSweat = true;
    barekFanInHand = false;
    barekHeadTilt = 8;
  } else if (globalSec < SHOT_TIMES.S77.startSec) {
    // S74-S76: Kalam beats chest quoting tea-stall insult
    kalamExpression = "sad";
    kalamGesture = globalSec < SHOT_TIMES.S75.startSec ? "handOnHeart" : "plead";
    kalamHeadTilt = 8;
    kalamBodyLean = 6;
    matobborExpression = "angry";
    matobborMustacheTremble = true;
    matobborTremble = true;
    matobborSweat = true;
    barekExpression = "scared";
    barekTremble = true;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S78.startSec) {
    // S77: Matobbor winds up before slamming takhtaposh
    kalamExpression = "sad";
    kalamGesture = "plead";
    matobborExpression = "angry";
    matobborGesture = "idle";
    matobborMustacheTremble = true;
    matobborTremble = true;
    matobborSweat = true;
    matobborBodyLean = slamAntic.offset * -0.8;
    matobborSquashX = slamAntic.squashX;
    matobborSquashY = slamAntic.squashY;
    barekExpression = "scared";
    barekGesture = "idle";
    barekTremble = true;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S80.startSec) {
    // S78-S79: Matobbor SLAMS takhtaposh!
    kalamExpression = "shocked";
    kalamGesture = "idle";
    kalamBodyLean = -5;
    matobborExpression = "angry";
    matobborGesture = "idle";
    matobborMustacheTremble = true;
    matobborSweat = true;
    matobborBodyLean = 18;
    matobborSquashX = slamSquash.scaleX;
    matobborSquashY = slamSquash.scaleY;
    matobborFollowThrough = slamFollowThrough;
    matobborY = matobborSeatedY + slamBenchStrikeOffset(frame, slamFrame);
    barekExpression = "scared";
    barekGesture = "handsOnHead";
    barekTremble = true;
    barekSweat = true;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S83.startSec) {
    // S80-S82: Matobbor demands SpearProp; Barek presents & protests rusty spear
    kalamExpression = "scared";
    kalamGesture = "plead";
    matobborExpression = "angry";
    matobborGesture = "comfortReach";
    matobborLookX = 3;
    matobborMustacheTremble = true;
    matobborSweat = true;
    matobborBodyLean = -4;
    barekX = 1515;
    barekExpression = "scared";
    barekGesture = "holdHandLeft";
    barekTremble = true;
    barekSweat = true;
    barekFanInHand = false;
    barekHeadTilt = 7;
  } else {
    // S83-S86: Kalam steps within ~125*scale px (comfortReach) to pivot Matobbor to brain over brawn
    const stepT = interpolate(
      globalSec,
      [SHOT_TIMES.S83.startSec, SHOT_TIMES.S83.startSec + 1.3],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
    matobborX = 1255;
    kalamX = 955 + (1125 - 955) * stepT; // Final distance = 130px (~125 * 1.04)
    kalamExpression = "gentle";
    kalamGesture = "comfortReach";
    kalamBodyLean = 5;
    kalamHeadTilt = 6;
    matobborExpression = globalSec >= SHOT_TIMES.S85.startSec ? "sad" : "angry";
    matobborGesture = "idle";
    matobborLookX = -3;
    matobborHeadTilt = globalSec >= SHOT_TIMES.S85.startSec ? 5 : 0;
    matobborMustacheTremble = globalSec < SHOT_TIMES.S85.startSec;
    barekX = 1545;
    barekExpression = "neutral";
    barekGesture = "idle";
    barekFanInHand = false;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS} shakeEvents={shakeEvents}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <MatobborBaithakCloseupBackdrop />

          {/* Corner Spear resting before S80 */}
          {globalSec < SHOT_TIMES.S80.startSec && (
            <SpearProp x={spearX} y={spearY} scale={0.92} rot={spearRot} />
          )}

          {/* Habul cameo in S68-S69 */}
          {showHabul && (
            <HabulCharacter
              x={habulX}
              y={habulBaseY}
              lookX={3}
              expression={habulExpression}
              gesture={habulGesture}
              muddy={false}
              mouthOpen={habulMouth}
            />
          )}

          {/* Main Foreground Cast */}
          <KalamCharacter
            x={kalamX}
            y={kalamBaseY}
            lookX={kalamLookX}
            expression={kalamExpression}
            gesture={kalamGesture}
            bodyLean={kalamBodyLean}
            headTilt={kalamHeadTilt}
            mouthOpen={kalamMouth}
          />

          <MatobborCharacter
            x={matobborX}
            y={matobborY}
            pose={matobborPose}
            showShadow={false}
            lookX={matobborLookX}
            expression={matobborExpression}
            gesture={matobborGesture}
            bodyLean={matobborBodyLean}
            headTilt={matobborHeadTilt}
            tremble={matobborTremble}
            mustacheTremble={matobborMustacheTremble}
            sweatDrop={matobborSweat}
            paanStain={true}
            squashX={matobborSquashX}
            squashY={matobborSquashY}
            followThroughLag={matobborFollowThrough}
            mouthOpen={matobborMouth}
          />

          <BarekCharacter
            x={barekX}
            y={barekBaseY}
            lookX={-3}
            expression={barekExpression}
            gesture={barekGesture}
            tremble={barekTremble}
            sweatDrop={barekSweat}
            fanInHand={barekFanInHand}
            headTilt={barekHeadTilt}
            mouthOpen={barekMouth}
          />

          {/* Peacock Fan resting on takhtaposh when Barek stops fanning */}
          {!barekFanInHand && (
            <PeacockFanProp
              x={1595}
              y={632}
              scale={0.72}
              rot={74}
              fanning={false}
            />
          )}

          {/* Active Spear in S80-S86 */}
          {globalSec >= SHOT_TIMES.S80.startSec && (
            <SpearProp x={spearX} y={spearY} scale={0.92} rot={spearRot} />
          )}

          {/* Brass Spittoon in front/left of takhtaposh + S59 spit arc & sparkle */}
          <g transform={`translate(1160, ${GROUND_Y}) rotate(${spittoonWobble.toFixed(2)})`}>
            <BrassSpittoonProp x={0} y={0} scale={0.95} />
          </g>

          {spitFlying && (() => {
            const p = Math.max(0, Math.min(1, spitRel / spitTravelFrames));
            const sx = 1235 + (1160 - 1235) * p;
            const sy = 435 + (648 - 435) * p - Math.sin(p * Math.PI) * 55;
            return (
              <ellipse
                cx={sx}
                cy={sy}
                rx={6}
                ry={4}
                fill="#dc2626"
                stroke="#0f172a"
                strokeWidth={2}
              />
            );
          })()}

          {spittoonSparkle > 0.05 && (
            <g transform="translate(1160, 642)" opacity={spittoonSparkle}>
              <path
                d="M 0 -18 L 4 -4 L 18 0 L 4 4 L 0 18 L -4 4 L -18 0 L -4 -4 Z"
                fill="#fef08a"
                stroke="#ca8a04"
                strokeWidth={2}
              />
            </g>
          )}

          {/* Unobstructed Veranda Props */}
          <g transform={`translate(${hookahX}, ${GROUND_Y}) rotate(${hookahRot})`}>
            <HookahProp
              x={0}
              y={0}
              scale={0.92}
              flipX={false}
              smoking={globalSec < SHOT_TIMES.S63.startSec}
            />
          </g>

          <BrassPaanBoxProp
            x={1450}
            y={632}
            scale={0.92}
            bounceY={paanBounceY}
          />
        </svg>
      </CameraShotRig>

      {/* Bench Slam SpeedLines & Tension Lighting */}
      <SpeedLines
        startFrame={slamFrame}
        durationFrames={7}
        direction="radial"
        color="#fef08a"
        opacity={0.78}
      />

      {globalSec >= SHOT_TIMES.S63.startSec && globalSec < SHOT_TIMES.S83.startSec && (
        <DramaticSpotlight
          xPct={62}
          yPct={44}
          color="rgba(239, 68, 68, 0.14)"
          darkness={0.34}
        />
      )}

      <DustMotes count={16} color="#fde68a" />
      <CinematicVignette strength={vignetteStrength} />
    </AbsoluteFill>
  );
};

function slamBenchStrikeOffset(frame: number, slamFrame: number): number {
  const rel = frame - slamFrame;
  if (rel < 0 || rel > 10) return 0;
  return Math.round(Math.sin((rel / 10) * Math.PI) * 14);
}
