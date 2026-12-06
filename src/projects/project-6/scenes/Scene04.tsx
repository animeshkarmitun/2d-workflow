import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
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
  CARTOON_SPRINGS,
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
  EurekaLightbulbProp,
  HookahProp,
} from "../components/Props";
import {
  AMBIENT_LOCATIONS,
  MatobborCourtyardBackdrop,
} from "../components/Backdrops";
import {
  FPS,
  SCENE_TIMES,
  SFX_TIMED_CUES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s4Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);
const sfxStartSec = (id: string, fallbackSec: number): number =>
  SFX_TIMED_CUES.find((c) => c.id === id)?.startSec ?? fallbackSec;

function computeActiveZoom(shots: CameraShot[], localSec: number): number {
  const active =
    shots.find((s) => localSec >= s.startSec && localSec < s.endSec) ??
    shots[shots.length - 1];
  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (localSec - active.startSec) / duration));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const habulMouth = getCharacterMouth("habul", globalSec);
  const kalamMouth = getCharacterMouth("kalam", globalSec);
  const matobborMouth = getCharacterMouth("matobbor", globalSec);
  const barekMouth = getCharacterMouth("barek", globalSec);

  const habulBaseY = groundYFor("habul", 695);
  const kalamBaseY = groundYFor("kalam", 695);
  const matobborBaseY = groundYFor("matobbor", 695);
  const barekBaseY = groundYFor("barek", 695);

  const ambient = AMBIENT_LOCATIONS.Scene4_CourtyardNoon;

  // Dynamic SFX-synced impact frames
  const lightbulbSec = sfxStartSec(
    "s4-lightbulb-ding",
    SHOT_TIMES.S91.startSec
  );
  const whackSec = sfxStartSec(
    "s4-back-whack",
    SHOT_TIMES.S91.startSec + 0.95
  );
  const habulBoingSec = sfxStartSec(
    "s4-habul-slip-boing",
    SHOT_TIMES.S105.startSec
  );
  const stompSec = sfxStartSec(
    "s4-foot-stomp-thud",
    SHOT_TIMES.S106.startSec
  );
  const slapSec = sfxStartSec(
    "s4-barek-slap",
    SHOT_TIMES.S111.endSec - 0.35
  );
  const kickSec = SHOT_TIMES.S116.startSec + 0.8;

  const eurekaFrame = toLocalFrame(lightbulbSec);
  const whackFrame = toLocalFrame(whackSec);
  const habulBoingFrame = toLocalFrame(habulBoingSec);
  const stompFrame = toLocalFrame(stompSec);
  const slapFrame = toLocalFrame(slapSec);
  const kickFrame = toLocalFrame(kickSec);

  const isBeforeEureka = globalSec < lightbulbSec;

  // 31 shots (S87..S117), every hold <= ~5.5s
  const shots: CameraShot[] = [
    // S87: Wide courtyard noon pacing ("দুপুর চড়া রোদ...")
    {
      startSec: toLocalSec(SHOT_TIMES.S87.startSec),
      endSec: toLocalSec(SHOT_TIMES.S87.endSec),
      fromZoom: 1.08,
      toZoom: 1.16,
      focusX: 960,
      focusY: 480,
    },
    // S88: Medium pacing ("মগজে ঘুরতাছে ঘড়ির কাঁটা!")
    {
      startSec: toLocalSec(SHOT_TIMES.S88.startSec),
      endSec: toLocalSec(SHOT_TIMES.S88.endSec),
      fromZoom: 1.34,
      toZoom: 1.44,
      focusX: 920,
      focusY: 470,
    },
    // S89: Matobbor mutters pacing ("তমিইজ্জার আড়ত... হাটের বেপারি...")
    {
      startSec: toLocalSec(SHOT_TIMES.S89.startSec),
      endSec: toLocalSec(SHOT_TIMES.S89.endSec),
      fromZoom: 1.44,
      toZoom: 1.54,
      focusX: 930,
      focusY: 465,
    },
    // S90: Pacing stops; ticking clock builds into Eureka ding!
    {
      startSec: toLocalSec(SHOT_TIMES.S90.startSec),
      endSec: toLocalSec(SHOT_TIMES.S90.endSec),
      fromZoom: 1.54,
      toZoom: 1.66,
      focusX: 940,
      focusY: 450,
    },
    // S91: Giant EurekaLightbulb + Matobbor WHACKS Kalam's back
    {
      startSec: toLocalSec(SHOT_TIMES.S91.startSec),
      endSec: toLocalSec(SHOT_TIMES.S91.endSec),
      fromZoom: 1.42,
      toZoom: 1.58,
      focusX: 890,
      focusY: 445,
      handheldIntensity: 2.0,
    },
    // S92: Matobbor smug boast ("তোরা যে আস্ত বলদ...")
    {
      startSec: toLocalSec(SHOT_TIMES.S92.startSec),
      endSec: toLocalSec(SHOT_TIMES.S92.endSec),
      fromZoom: 1.56,
      toZoom: 1.72,
      focusX: 1020,
      focusY: 455,
    },
    // S93: Kalam feigns terror/back pain CU ("পিঠ তো প্রায় ভাইঙ্গা গেল!")
    {
      startSec: toLocalSec(SHOT_TIMES.S93.startSec),
      endSec: toLocalSec(SHOT_TIMES.S93.endSec),
      fromZoom: 1.85,
      toZoom: 1.94,
      focusX: 775,
      focusY: 445,
    },
    // S94: Two-shot ("শিকদার ভাবছে সে রমিজ মাতব্বরের লগে শতরঞ্চ খেলব?")
    {
      startSec: toLocalSec(SHOT_TIMES.S94.startSec),
      endSec: toLocalSec(SHOT_TIMES.S94.endSec),
      fromZoom: 1.48,
      toZoom: 1.58,
      focusX: 950,
      focusY: 465,
    },
    // S95: Matobbor proud strut ("সেই চালের বাতাসেই শিকদার কুপোকাত...")
    {
      startSec: toLocalSec(SHOT_TIMES.S95.startSec),
      endSec: toLocalSec(SHOT_TIMES.S95.endSec),
      fromZoom: 1.65,
      toZoom: 1.76,
      focusX: 1080,
      focusY: 455,
    },
    // S96: Kalam terror CU ("কী বুদ্ধি চাচা? একটু খুইলা কন...")
    {
      startSec: toLocalSec(SHOT_TIMES.S96.startSec),
      endSec: toLocalSec(SHOT_TIMES.S96.endSec),
      fromZoom: 1.84,
      toZoom: 1.92,
      focusX: 770,
      focusY: 445,
    },
    // S97: Two-shot ("শিকদারের আসল তেজ কোন জায়গায়?")
    {
      startSec: toLocalSec(SHOT_TIMES.S97.startSec),
      endSec: toLocalSec(SHOT_TIMES.S97.endSec),
      fromZoom: 1.48,
      toZoom: 1.58,
      focusX: 960,
      focusY: 465,
    },
    // S98: Matobbor medium ("ঐ উত্তর পাড়ার কাদার রাস্তায়...")
    {
      startSec: toLocalSec(SHOT_TIMES.S98.startSec),
      endSec: toLocalSec(SHOT_TIMES.S98.endSec),
      fromZoom: 1.65,
      toZoom: 1.76,
      focusX: 1080,
      focusY: 455,
    },
    // S99: Theatrical armsOutPanic sweep ("এক ফোঁটা কাদাও না রাখি?")
    {
      startSec: toLocalSec(SHOT_TIMES.S99.startSec),
      endSec: toLocalSec(SHOT_TIMES.S99.endSec),
      fromZoom: 1.48,
      toZoom: 1.62,
      focusX: 990,
      focusY: 465,
    },
    // S100: Matobbor proud CU ("লাল ইট দিয়া বাঁধাইয়া মাখনের মতো পিচ...")
    {
      startSec: toLocalSec(SHOT_TIMES.S100.startSec),
      endSec: toLocalSec(SHOT_TIMES.S100.endSec),
      fromZoom: 1.8,
      toZoom: 1.92,
      focusX: 1090,
      focusY: 445,
    },
    // S101: Kalam awe CU ("ওরে বাবারে বাবা! তারপর?")
    {
      startSec: toLocalSec(SHOT_TIMES.S101.startSec),
      endSec: toLocalSec(SHOT_TIMES.S101.endSec),
      fromZoom: 1.85,
      toZoom: 1.92,
      focusX: 770,
      focusY: 445,
    },
    // S102: Matobbor boasting strut ("সব চাষী সোজা আমার হাটে ঢুকব!")
    {
      startSec: toLocalSec(SHOT_TIMES.S102.startSec),
      endSec: toLocalSec(SHOT_TIMES.S102.endSec),
      fromZoom: 1.45,
      toZoom: 1.56,
      focusX: 1030,
      focusY: 465,
    },
    // S103: Matobbor + Barek two-shot ("শিকদারের আড়তে যাইব তার বাপের ভূত!")
    {
      startSec: toLocalSec(SHOT_TIMES.S103.startSec),
      endSec: toLocalSec(SHOT_TIMES.S103.endSec),
      fromZoom: 1.55,
      toZoom: 1.68,
      focusX: 1185,
      focusY: 465,
    },
    // S104: Wide as Matobbor finishes vow & Habul runs in
    {
      startSec: toLocalSec(SHOT_TIMES.S104.startSec),
      endSec: toLocalSec(SHOT_TIMES.S104.endSec),
      fromZoom: 1.14,
      toZoom: 1.24,
      focusX: 860,
      focusY: 485,
    },
    // S105: Habul excitedly blurts; Kalam panics
    {
      startSec: toLocalSec(SHOT_TIMES.S105.startSec),
      endSec: toLocalSec(SHOT_TIMES.S105.endSec),
      fromZoom: 1.48,
      toZoom: 1.62,
      focusX: 700,
      focusY: 465,
    },
    // S106: Kalam foot-stomp + gamcha gag ("উঁউঁউঁ-ম্যাঁও!")
    {
      startSec: toLocalSec(SHOT_TIMES.S106.startSec),
      endSec: toLocalSec(SHOT_TIMES.S106.endSec),
      fromZoom: 1.54,
      toZoom: 1.68,
      focusX: 685,
      focusY: 465,
    },
    // S107: Tight gag CU ("পায়ের আঙুল চ্যাপ্টা হইয়া গেল!")
    {
      startSec: toLocalSec(SHOT_TIMES.S107.startSec),
      endSec: toLocalSec(SHOT_TIMES.S107.endSec),
      fromZoom: 1.85,
      toZoom: 1.94,
      focusX: 675,
      focusY: 455,
    },
    // S108: Matobbor suspicious ("হাবইইল্লা দেখি ঘোঁৎ ঘোঁৎ করে!")
    {
      startSec: toLocalSec(SHOT_TIMES.S108.startSec),
      endSec: toLocalSec(SHOT_TIMES.S108.endSec),
      fromZoom: 1.5,
      toZoom: 1.62,
      focusX: 930,
      focusY: 465,
    },
    // S109: Kalam steps in front hiding gagged Habul & flatters Matobbor
    {
      startSec: toLocalSec(SHOT_TIMES.S109.startSec),
      endSec: toLocalSec(SHOT_TIMES.S109.endSec),
      fromZoom: 1.48,
      toZoom: 1.6,
      focusX: 860,
      focusY: 465,
    },
    // S110: Kalam bows deeply; Matobbor beams
    {
      startSec: toLocalSec(SHOT_TIMES.S110.startSec),
      endSec: toLocalSec(SHOT_TIMES.S110.endSec),
      fromZoom: 1.54,
      toZoom: 1.68,
      focusX: 980,
      focusY: 465,
    },
    // S111: Laughing Matobbor slaps Barek's cheek
    {
      startSec: toLocalSec(SHOT_TIMES.S111.startSec),
      endSec: toLocalSec(SHOT_TIMES.S111.endSec),
      fromZoom: 1.54,
      toZoom: 1.68,
      focusX: 1205,
      focusY: 465,
    },
    // S112: Barek nurses red slapped cheek CU
    {
      startSec: toLocalSec(SHOT_TIMES.S112.startSec),
      endSec: toLocalSec(SHOT_TIMES.S112.endSec),
      fromZoom: 1.85,
      toZoom: 1.94,
      focusX: 1280,
      focusY: 450,
    },
    // S113: Matobbor orders Chowkidar ("ঐ বারেক! চৌকিদারে খবর দে!")
    {
      startSec: toLocalSec(SHOT_TIMES.S113.startSec),
      endSec: toLocalSec(SHOT_TIMES.S113.endSec),
      fromZoom: 1.65,
      toZoom: 1.76,
      focusX: 1120,
      focusY: 455,
    },
    // S114: Wide showing tarpaulin brick heap ("উঠানের দশ হাজার ইট-খোয়া...")
    {
      startSec: toLocalSec(SHOT_TIMES.S114.startSec),
      endSec: toLocalSec(SHOT_TIMES.S114.endSec),
      fromZoom: 1.08,
      toZoom: 1.15,
      focusX: 760,
      focusY: 485,
    },
    // S115: Barek mentions Mokhles's chalk marks ("মোখলেস মিস্ত্রি তো বাউন্ডারির দাগ মাইপা রাখছে...")
    {
      startSec: toLocalSec(SHOT_TIMES.S115.startSec),
      endSec: toLocalSec(SHOT_TIMES.S115.endSec),
      fromZoom: 1.54,
      toZoom: 1.68,
      focusX: 1210,
      focusY: 465,
    },
    // S116: Matobbor feints comic kick at Barek
    {
      startSec: toLocalSec(SHOT_TIMES.S116.startSec),
      endSec: toLocalSec(SHOT_TIMES.S116.endSec),
      fromZoom: 1.5,
      toZoom: 1.62,
      focusX: 1240,
      focusY: 470,
    },
    // S117: Triumphant wide ("নিজের ঘর ভাইঙ্গা ইট বিছামু! ইতিহাস সৃষ্টি করব!")
    {
      startSec: toLocalSec(SHOT_TIMES.S117.startSec),
      endSec: toLocalSec(SHOT_TIMES.S117.endSec),
      fromZoom: 1.12,
      toZoom: 1.2,
      focusX: 960,
      focusY: 480,
    },
  ];

  const shakeEvents: ShakeEvent[] = [
    { startFrame: whackFrame, durationFrames: 11, intensity: 13 },
    { startFrame: habulBoingFrame, durationFrames: 6, intensity: 5 },
    { startFrame: stompFrame, durationFrames: 10, intensity: 12 },
    { startFrame: slapFrame, durationFrames: 10, intensity: 11 },
    { startFrame: kickFrame, durationFrames: 8, intensity: 9 },
  ];

  const zoom = computeActiveZoom(shots, localSec);

  // Motion curves
  const whackSquash = computeSquashStretch(frame, whackFrame, FPS, 0.19);
  const whackFollow = computeFollowThrough(frame, whackFrame, FPS, {
    delayFrames: 2,
    amplitude: 14,
  });

  const stompAntic = computeAnticipation(frame, stompFrame, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.15,
  });
  const stompSquash = computeSquashStretch(frame, stompFrame, FPS, 0.22);

  const slapAntic = computeAnticipation(frame, slapFrame, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.14,
  });
  const slapSquash = computeSquashStretch(frame, slapFrame, FPS, 0.18);
  const slapFollow = computeFollowThrough(frame, slapFrame, FPS, {
    delayFrames: 2,
    amplitude: 16,
  });

  const kickAntic = computeAnticipation(frame, kickFrame, FPS, {
    windupFrames: 8,
    windupAmount: 14,
    squashAmount: 0.16,
  });
  const kickSquash = computeSquashStretch(frame, kickFrame, FPS, 0.16);

  // Eureka Lightbulb popIn spring synced to s4-lightbulb-ding
  const showLightbulb =
    globalSec >= lightbulbSec && globalSec < SHOT_TIMES.S92.startSec;
  const bulbPop = showLightbulb
    ? spring({
        frame: Math.max(0, frame - eurekaFrame),
        fps: FPS,
        config: CARTOON_SPRINGS.popIn,
      })
    : 0;
  const bulbSquash = computeSquashStretch(frame, eurekaFrame, FPS, 0.18);

  // Character states
  let showHabul = false;
  let habulX = 560;
  let habulY = habulBaseY;
  let habulPose: CharacterPose = "front";
  let habulFlip = false;
  let habulWalkPhase = 0;
  let habulLookX = 3;
  let habulExpression: CharacterExpression = "relieved";
  let habulGesture: CharacterGesture = "idle";
  let habulGagged = false;
  let habulTears = false;
  let habulSweat = false;
  let habulSquashX = 1;
  let habulSquashY = 1;

  let kalamX = 770;
  const kalamY = kalamBaseY;
  let kalamWalkPhase = 0;
  let kalamLookX = 3;
  let kalamExpression: CharacterExpression = "neutral";
  let kalamGesture: CharacterGesture = "idle";
  let kalamBodyLean = 0;
  let kalamHeadTilt = 3;
  let kalamSweat = false;
  let kalamSquashX = 1;
  let kalamSquashY = 1;
  let kalamFollow = 0;

  let matobborX = 1080;
  const matobborY = matobborBaseY;
  let matobborPose: CharacterPose = "front";
  let matobborFlip = false;
  let matobborWalkPhase = 0;
  let matobborLookX = -3;
  let matobborExpression: CharacterExpression = "gentle";
  let matobborGesture: CharacterGesture = "idle";
  let matobborPointingRight = false;
  let matobborMustacheTremble = false;
  let matobborBodyLean = 0;
  let matobborHeadTilt = 0;
  let matobborSquashX = 1;
  let matobborSquashY = 1;

  let barekX = 1310;
  const barekY = barekBaseY;
  const barekLookX = -3;
  let barekExpression: CharacterExpression = "neutral";
  let barekGesture: CharacterGesture = "idle";
  let barekRedCheek = false;
  let barekTears = false;
  let barekSweat = false;
  let barekFanInHand = true;
  let barekHeadTilt = 0;
  let barekSquashX = 1;
  let barekSquashY = 1;
  let barekFollow = 0;

  if (globalSec < SHOT_TIMES.S91.startSec) {
    // S87-S90: Matobbor paces left-right muttering with ticking clock tension -> stops before lightbulb
    const stopPacing = globalSec >= SHOT_TIMES.S90.startSec + 1.5;
    if (!stopPacing) {
      const paceCycle = Math.sin(localSec * 1.45);
      const paceVel = Math.cos(localSec * 1.45);
      matobborX = 930 + paceCycle * 115;
      matobborPose = "sideWalk";
      matobborFlip = paceVel < 0;
      matobborWalkPhase = frame * 0.3;
      matobborExpression = "angry";
      matobborHeadTilt = 8;
    } else {
      matobborX = 960;
      matobborPose = "front";
      matobborExpression = globalSec >= lightbulbSec ? "relieved" : "shocked";
      matobborGesture = globalSec >= lightbulbSec ? "handsOnHead" : "idle";
      matobborHeadTilt = -4;
    }
    kalamX = 640;
    kalamExpression = "neutral";
    kalamGesture = "idle";
    barekX = 1310;
    barekExpression = "scared";
    barekGesture = "plead";
  } else if (globalSec < SHOT_TIMES.S92.startSec) {
    // S91: Lightbulb pops + Matobbor WHACKS Kalam's back (reachLeft toward Kalam at 825)
    const afterWhack = frame >= whackFrame;
    matobborX = 960; // 960 - 825 = 135px (~125 * 1.08)
    matobborExpression = "relieved";
    matobborGesture = afterWhack ? "reachLeft" : "waveOff";
    matobborBodyLean = afterWhack ? -6 : 0;
    matobborHeadTilt = -5;

    const lurchT = afterWhack
      ? interpolate(frame, [whackFrame, whackFrame + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : 0;
    kalamX = 825 - lurchT * 55;
    kalamExpression = afterWhack ? "shocked" : "neutral";
    kalamGesture = afterWhack ? "armsOutPanic" : "idle";
    kalamBodyLean = afterWhack ? -16 * (1 - lurchT * 0.35) : 0;
    kalamSweat = afterWhack;
    kalamSquashX = whackSquash.scaleX;
    kalamSquashY = whackSquash.scaleY;
    kalamFollow = whackFollow;

    barekExpression = afterWhack ? "shocked" : "neutral";
    barekGesture = "idle";
  } else if (globalSec < SHOT_TIMES.S93.startSec) {
    // S92: Matobbor boasts smugly
    kalamX = 770;
    kalamExpression = "shocked";
    kalamGesture = "handOnHeart";
    matobborX = 1040;
    matobborExpression = "relieved";
    matobborGesture = "waveOff";
    matobborHeadTilt = -5;
    barekExpression = "relieved";
  } else if (globalSec < SHOT_TIMES.S94.startSec) {
    // S93: Kalam feigns terror/pain CU ("পিঠ তো প্রায় ভাইঙ্গা গেল!")
    kalamX = 770;
    kalamExpression = "scared";
    kalamGesture = "plead";
    kalamHeadTilt = 8;
    kalamSweat = true;
    matobborX = 1050;
    matobborExpression = "gentle";
    matobborGesture = "idle";
  } else if (globalSec < SHOT_TIMES.S96.startSec) {
    // S94-S95: Matobbor boasts about outsmarting Shikder
    kalamX = 770;
    kalamExpression = "neutral";
    kalamGesture = "idle";
    kalamHeadTilt = 5;
    matobborX = 1080;
    matobborExpression = "relieved";
    matobborGesture = globalSec >= SHOT_TIMES.S95.startSec ? "waveOff" : "handOnHeart";
    matobborHeadTilt = -4;
    barekExpression = "relieved";
    barekGesture = "idle";
  } else if (globalSec < SHOT_TIMES.S97.startSec) {
    // S96: Kalam terror CU ("কী বুদ্ধি চাচা?")
    kalamX = 770;
    kalamExpression = "scared";
    kalamGesture = "plead";
    kalamHeadTilt = 8;
    kalamSweat = true;
    matobborX = 1080;
    matobborExpression = "gentle";
    matobborGesture = "idle";
  } else if (globalSec < SHOT_TIMES.S99.startSec) {
    // S97-S98: Matobbor explains Shikder's strength is the muddy Uttar Para road
    kalamX = 770;
    kalamExpression = "neutral";
    kalamGesture = "idle";
    kalamHeadTilt = 5;
    matobborX = 1080;
    matobborExpression = globalSec >= SHOT_TIMES.S98.startSec ? "angry" : "gentle";
    matobborGesture = "handOnHeart";
    matobborHeadTilt = -4;
    barekExpression = "neutral";
    barekGesture = "idle";
  } else if (globalSec < SHOT_TIMES.S100.startSec) {
    // S99: Matobbor theatrical armsOutPanic sweep
    kalamX = 770;
    kalamExpression = "gentle";
    kalamGesture = "idle";
    matobborX = 1080;
    matobborExpression = "relieved";
    matobborGesture = "armsOutPanic";
    matobborHeadTilt = -6;
    barekExpression = "relieved";
  } else if (globalSec < SHOT_TIMES.S101.startSec) {
    // S100: Matobbor proud CU unveiling red bricks & pitch
    kalamX = 770;
    kalamExpression = "relieved";
    matobborX = 1090;
    matobborExpression = "relieved";
    matobborGesture = "waveOff";
    matobborHeadTilt = -5;
    barekExpression = "relieved";
  } else if (globalSec < SHOT_TIMES.S102.startSec) {
    // S101: Kalam feigns awe ("ওরে বাবারে বাবা! তারপর?")
    kalamX = 770;
    kalamExpression = "shocked";
    kalamGesture = "handsOnHead";
    kalamHeadTilt = -5;
    matobborX = 1090;
    matobborExpression = "relieved";
  } else if (globalSec < SHOT_TIMES.S103.startSec) {
    // S102: Matobbor boasting strut
    kalamX = 770;
    kalamExpression = "gentle";
    kalamGesture = "handOnHeart";
    matobborX = 1080;
    matobborExpression = "relieved";
    matobborGesture = "waveOff";
    matobborPointingRight = true;
    barekExpression = "relieved";
  } else if (globalSec < SHOT_TIMES.S104.startSec) {
    // S103: Matobbor + Barek two-shot
    kalamX = 770;
    kalamExpression = "gentle";
    matobborX = 1100;
    matobborExpression = "relieved";
    matobborGesture = "handOnHeart";
    barekX = 1310;
    barekExpression = "relieved";
    barekGesture = "plead";
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S105.startSec) {
    // S104: Matobbor vows triumphantly; Habul runs in near end
    kalamX = 780;
    kalamExpression = "gentle";
    kalamGesture = "handOnHeart";
    matobborX = 1100;
    matobborExpression = "angry";
    matobborGesture = "waveOff";
    matobborMustacheTremble = true;
    barekX = 1310;
    barekExpression = "relieved";
    barekFanInHand = false;

    const runStart = SHOT_TIMES.S104.startSec + 1.1;
    if (globalSec >= runStart) {
      showHabul = true;
      const runT = interpolate(
        globalSec,
        [runStart, SHOT_TIMES.S104.endSec],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      habulX = 240 + runT * 320;
      habulPose = "sideRun";
      habulWalkPhase = frame * 0.45;
      habulExpression = "relieved";
    }
  } else if (globalSec < SHOT_TIMES.S106.startSec) {
    // S105: Habul blurts out Kalam's trick; Kalam panics
    showHabul = true;
    habulX = interpolate(
      globalSec,
      [SHOT_TIMES.S105.startSec, SHOT_TIMES.S105.startSec + 1.1],
      [560, 635],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
    habulExpression = "relieved";
    habulGesture = "armsOutPanic";
    habulLookX = 3;

    kalamX = 785;
    kalamLookX = -3;
    kalamExpression = "shocked";
    kalamGesture = "waveOff";
    kalamSweat = true;

    matobborX = 1135;
    matobborExpression = "neutral";
    barekX = 1310;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S108.startSec) {
    // S106-S107: Kalam in front-right of Habul (x=705 vs 635), reachLeft gags mouth & walkPhase foot-stomp lunge
    showHabul = true;

    const leapT = interpolate(
      frame,
      [stompFrame - 4, stompFrame + 2],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
    habulX = 635;
    kalamX = 785 - leapT * 80; // Settles at x=705 beside/front-right of Habul

    const jumpRel = frame - stompFrame;
    const jumpArc =
      jumpRel >= 0 && jumpRel <= 16
        ? Math.sin((jumpRel / 16) * Math.PI) * 34
        : 0;
    habulY = habulBaseY - jumpArc;
    habulGagged = frame >= stompFrame + 2;
    habulExpression = "shocked";
    habulGesture = "handsOnHead";
    habulTears = frame >= stompFrame + 3;
    habulSweat = true;
    habulSquashX = stompSquash.scaleX;
    habulSquashY = stompSquash.scaleY;

    kalamLookX = frame < stompFrame + 24 ? -3 : 3;
    kalamExpression = "scared";
    kalamGesture = "reachLeft";
    kalamWalkPhase =
      frame >= stompFrame - 2 && frame <= stompFrame + 14 ? 1.35 : 0;
    kalamSweat = true;
    kalamBodyLean = stompAntic.offset * -0.5;
    kalamSquashX = stompAntic.squashX;
    kalamSquashY = stompAntic.squashY;

    matobborX = 1135;
    matobborExpression = "neutral";
    barekX = 1310;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S109.startSec) {
    // S108: Matobbor suspicious ("হাবইইল্লা দেখি ঘোঁৎ ঘোঁৎ করে!")
    showHabul = true;
    habulX = 655;
    habulGagged = true;
    habulExpression = "crying";
    habulGesture = "cough";
    habulTears = true;

    kalamX = 755;
    kalamLookX = 3;
    kalamExpression = "scared";
    kalamGesture = "handOnHeart";
    kalamSweat = true;

    matobborX = 1130;
    matobborExpression = "angry";
    matobborGesture = "idle";
    matobborHeadTilt = 6;
    barekX = 1310;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S111.startSec) {
    // S109-S110: Kalam hides gagged Habul behind him, bows & flatters Matobbor
    showHabul = true;
    habulX = 655;
    habulGagged = true;
    habulExpression = globalSec < SHOT_TIMES.S110.startSec ? "crying" : "sad";
    habulGesture = globalSec < SHOT_TIMES.S110.startSec ? "cough" : "idle";
    habulTears = globalSec < SHOT_TIMES.S110.startSec;

    kalamX = globalSec < SHOT_TIMES.S110.startSec ? 765 : 810;
    kalamLookX = 3;
    kalamExpression = "gentle";
    kalamGesture = "plead";
    kalamHeadTilt = globalSec < SHOT_TIMES.S110.startSec ? 14 : 16;
    kalamBodyLean = globalSec < SHOT_TIMES.S110.startSec ? 6 : 10;

    matobborX = 1135;
    matobborExpression = "relieved";
    matobborGesture = "handOnHeart";
    matobborHeadTilt = globalSec >= SHOT_TIMES.S110.startSec ? -6 : 0;
    barekX = 1310;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S112.startSec) {
    // S111: Laughing Matobbor slaps Barek's cheek (~125*scale px apart)
    showHabul = true;
    habulX = 650;
    habulGagged = true;
    habulExpression = "sad";

    kalamX = 805;
    kalamExpression = "gentle";
    kalamGesture = "handOnHeart";

    const afterSlap = frame >= slapFrame;
    matobborX = 1140; // 1275 - 1140 = 135px (~125 * 1.08)
    matobborLookX = 3;
    matobborExpression = "relieved";
    matobborGesture = afterSlap ? "comfortReach" : "handOnHeart";
    matobborSquashX = slapAntic.squashX;
    matobborSquashY = slapAntic.squashY;

    barekX = 1275;
    barekRedCheek = frame >= slapFrame + 2;
    barekExpression = afterSlap ? "crying" : "relieved";
    barekGesture = afterSlap ? "coverFace" : "idle";
    barekHeadTilt = afterSlap ? 16 : 0;
    barekSquashX = slapSquash.scaleX;
    barekSquashY = slapSquash.scaleY;
    barekFollow = slapFollow;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S113.startSec) {
    // S112: Barek nurses red slapped cheek CU
    showHabul = true;
    habulX = 650;
    habulGagged = true;
    habulExpression = "sad";

    kalamX = 805;
    kalamExpression = "gentle";

    matobborX = 1140;
    matobborLookX = 3;
    matobborExpression = "relieved";

    barekX = 1280;
    barekRedCheek = true;
    barekExpression = "crying";
    barekGesture = "coverFace";
    barekTears = true;
    barekHeadTilt = 10;
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S115.startSec) {
    // S113-S114: Matobbor orders 10,000 courtyard bricks at Fajr
    showHabul = true;
    habulX = 640;
    habulGagged = false;
    habulExpression = "relieved";
    habulGesture = "idle";

    kalamX = 775;
    kalamExpression = "gentle";
    kalamGesture = "handOnHeart";

    matobborX = 1120;
    matobborLookX = 3;
    matobborExpression = "angry";
    matobborGesture = "waveOff";
    matobborPointingRight = true;

    barekX = 1300;
    barekRedCheek = true;
    barekExpression = "scared";
    barekGesture = "idle";
    barekFanInHand = false;
  } else if (globalSec < SHOT_TIMES.S116.startSec) {
    // S115: Barek mentions Mokhles's chalk marks; Matobbor freezes & glares
    showHabul = true;
    habulX = 640;
    habulExpression = "gentle";

    kalamX = 775;
    kalamExpression = "gentle";

    matobborX = 1120;
    matobborLookX = 3;
    matobborExpression = "angry";
    matobborGesture = "idle";
    matobborMustacheTremble = true;

    barekX = 1300;
    barekRedCheek = true;
    barekExpression = "scared";
    barekGesture = "plead";
    barekSweat = true;
    barekHeadTilt = 8;
    barekFanInHand = false;
  } else {
    // S116-S117: Matobbor feints comic kick & proclaims "ইতিহাস সৃষ্টি করব!"
    showHabul = true;
    habulX = 640;
    habulExpression = "relieved";
    habulGesture = "handOnHeart";

    kalamX = 775;
    kalamExpression = "relieved";
    kalamGesture = "idle";

    const isWideRoar = globalSec >= SHOT_TIMES.S117.startSec;
    const afterKick = frame >= kickFrame;
    const kickBackT = afterKick
      ? interpolate(frame, [kickFrame, kickFrame + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : 0;
    const kickLunge =
      frame >= kickFrame && frame <= kickFrame + 18
        ? Math.sin(((frame - kickFrame) / 18) * Math.PI) * 34
        : 0;

    matobborX = 1135 + kickLunge;
    matobborLookX = !isWideRoar ? 3 : -3;
    matobborExpression = !isWideRoar ? "angry" : "relieved";
    matobborGesture = !isWideRoar ? "waveOff" : "armsOutPanic";
    matobborPointingRight = !isWideRoar;
    matobborMustacheTremble = !isWideRoar;
    matobborBodyLean = afterKick
      ? 10 * Math.max(0, 1 - kickBackT)
      : kickAntic.offset * -0.6;
    matobborHeadTilt = isWideRoar ? -6 : 0;
    matobborSquashX = afterKick ? kickSquash.scaleX : kickAntic.squashX;
    matobborSquashY = afterKick ? kickSquash.scaleY : kickAntic.squashY;

    barekX = 1300 + kickBackT * 115;
    barekRedCheek = true;
    barekExpression = "scared";
    barekGesture = !isWideRoar ? "armsOutPanic" : "plead";
    barekSweat = true;
    barekSquashX = afterKick ? kickSquash.scaleX : 1;
    barekSquashY = afterKick ? kickSquash.scaleY : 1;
    barekFanInHand = false;
  }

  // Vignette pulses subtly with clock tick before Eureka, softens in hopeful triumph
  const vignetteStrength = isBeforeEureka
    ? 0.28 + Math.abs(Math.sin(frame * 0.28)) * 0.08
    : 0.24;

  const habulNode = showHabul ? (
    <HabulCharacter
      x={habulX}
      y={habulY}
      pose={habulPose}
      flip={habulFlip}
      walkPhase={habulWalkPhase}
      lookX={habulLookX}
      expression={habulExpression}
      gesture={habulGesture}
      muddy={true}
      barefoot={true}
      gagged={habulGagged}
      tears={habulTears}
      sweatDrop={habulSweat}
      squashX={habulSquashX}
      squashY={habulSquashY}
      mouthOpen={habulMouth}
    />
  ) : null;

  const kalamNode = (
    <KalamCharacter
      x={kalamX}
      y={kalamY}
      walkPhase={kalamWalkPhase}
      lookX={kalamLookX}
      expression={kalamExpression}
      gesture={kalamGesture}
      bodyLean={kalamBodyLean}
      headTilt={kalamHeadTilt}
      sweatDrop={kalamSweat}
      squashX={kalamSquashX}
      squashY={kalamSquashY}
      followThroughLag={kalamFollow}
      mouthOpen={kalamMouth}
    />
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS} shakeEvents={shakeEvents}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <MatobborCourtyardBackdrop
            highNoon={true}
            showPacingShadow={true}
            showPortraitAndGun={true}
          />

          <AmbientSceneLayer
            {...ambient}
            mood={isBeforeEureka ? "tense" : "hopeful"}
            scatterAtFrames={[whackFrame]}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Unobstructed Takhtaposh Props (clear of Matobbor, Barek & veranda pillar) */}
          <BrassPaanBoxProp x={1375} y={628} scale={0.85} />
          <HookahProp x={1495} y={634} scale={0.8} smoking={false} />

          {/* Foreground Cast (Kalam always renders in front of Habul so gag arm/foot are clear) */}
          {habulNode}
          {kalamNode}

          <MatobborCharacter
            x={matobborX}
            y={matobborY}
            pose={matobborPose}
            flip={matobborFlip}
            walkPhase={matobborWalkPhase}
            lookX={matobborLookX}
            expression={matobborExpression}
            gesture={matobborGesture}
            pointingRight={matobborPointingRight}
            mustacheTremble={matobborMustacheTremble}
            bodyLean={matobborBodyLean}
            headTilt={matobborHeadTilt}
            paanStain={true}
            squashX={matobborSquashX}
            squashY={matobborSquashY}
            mouthOpen={matobborMouth}
          />

          <BarekCharacter
            x={barekX}
            y={barekY}
            lookX={barekLookX}
            expression={barekExpression}
            gesture={barekGesture}
            redSlappedCheek={barekRedCheek}
            tears={barekTears}
            sweatDrop={barekSweat}
            fanInHand={barekFanInHand}
            headTilt={barekHeadTilt}
            squashX={barekSquashX}
            squashY={barekSquashY}
            followThroughLag={barekFollow}
            mouthOpen={barekMouth}
          />

          {/* Giant Eureka Lightbulb popping above Matobbor's head on s4-lightbulb-ding */}
          {showLightbulb && bulbPop > 0.01 && (
            <g
              transform={`translate(${matobborX}, 318) scale(${(bulbPop * 1.15 * bulbSquash.scaleX).toFixed(3)}, ${(bulbPop * 1.15 * bulbSquash.scaleY).toFixed(3)})`}
            >
              <EurekaLightbulbProp x={0} y={0} scale={1} pulse={true} />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Action Smear SpeedLines */}
      <SpeedLines
        startFrame={whackFrame}
        durationFrames={6}
        direction="left"
        color="#fef08a"
        opacity={0.78}
      />
      <SpeedLines
        startFrame={stompFrame}
        durationFrames={6}
        direction="left"
        color="#f8fafc"
        opacity={0.76}
      />
      <SpeedLines
        startFrame={slapFrame}
        durationFrames={5}
        direction="right"
        color="#fca5a5"
        opacity={0.78}
      />
      <SpeedLines
        startFrame={kickFrame}
        durationFrames={6}
        direction="right"
        color="#fde047"
        opacity={0.75}
      />

      <DustMotes count={14} color="#fef9c3" />
      <CinematicVignette strength={vignetteStrength} />
    </AbsoluteFill>
  );
};
