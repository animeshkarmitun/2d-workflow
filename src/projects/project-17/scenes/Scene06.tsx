import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import { DipToBlack, ImpactFlash } from "../../../components/SceneTransition";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  PROJECT17_AMBIENT_CONFIG,
  PROJECT17_COORDINATES,
  TwilightLaneBackdrop,
} from "../components/Backdrops";
import {
  Anirban,
  BlackDog,
  ChocolatePacketProp,
  MiniCat,
  Mita,
  RatanKaka,
  Rimi,
  Thamma,
  groundYFor,
  type AnirbanExpression,
  type AnirbanGesture,
  type BlackDogState,
  type MiniPose,
  type MitaExpression,
  type MitaGesture,
  type RatanKakaExpression,
  type RatanKakaGesture,
  type RimiExpression,
  type RimiGesture,
  type RimiPose,
  type ThammaExpression,
  type ThammaGesture,
} from "../components/Cast";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const S6_START = SCENE_TIMES.s6Start;
const TOTAL_FRAMES = SCENE_FRAMES.s6End - SCENE_FRAMES.s6Start;

const localSec = (globalSec: number): number =>
  Number((globalSec - S6_START).toFixed(3));

const s6Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSec(SHOT_TIMES[key].startSec),
  endSec: localSec(SHOT_TIMES[key].endSec),
  ...extra,
});

// Segment timing anchors (scene-local seconds) for segs 44..55
const SEG44_END = localSec(seg(44).endSec); // 18.56
const SEG45_START = localSec(seg(45).startSec); // 19.11
const SEG46_START = localSec(seg(46).startSec); // 29.28
const SEG46_END = localSec(seg(46).endSec); // 42.88
const SEG47_START = localSec(seg(47).startSec); // 43.08
const SEG47_END = localSec(seg(47).endSec); // 49.00
const SEG48_START = localSec(seg(48).startSec); // 49.35
const SEG48_END = localSec(seg(48).endSec); // 73.59
const SEG49_START = localSec(seg(49).startSec); // 74.19
const SEG50_START = localSec(seg(50).startSec); // 81.48
const SEG51_START = localSec(seg(51).startSec); // 87.41
const SEG52_START = localSec(seg(52).startSec); // 102.74
const SEG53_START = localSec(seg(53).startSec); // 114.82
const SEG54_START = localSec(seg(54).startSec); // 126.49
const SEG55_START = localSec(seg(55).startSec); // 138.73

// Key action beats
const RIMI_WALK_END = SEG44_END - 0.3; // 18.26
const DOG_BURST_SEC = SEG44_END + 0.25; // 18.81 (matches s6-dog-bark-1)
const RIMI_TRIP_SEC = SEG46_START + 0.7; // 29.98
const RIMI_LAND_SEC = SEG46_START + 1.25; // 30.53
const MINI_SHIELD_SEC = SEG46_START + 9.2; // 38.48 (in S148)
const MINI_LEAP_START_SEC = SEG46_END - 1.35; // 41.53
const MINI_STRIKE_SEC = SEG46_END - 0.1; // 42.78 (matches s6-shock-sting & s6-cat-hiss-1)
const MINI_SLAM_START_SEC = SEG48_START + 2.2; // 51.55
const MINI_SLAM_LAND_SEC = SEG48_START + 4.2; // 53.55 (matches s6-heavy-impact-thud)
const MINI_RISE_SEC = MINI_SLAM_LAND_SEC + 5.6; // 59.15 (in S153)
const DOG_FLEE_START_SEC = SEG48_END - 1.2; // 72.39 (leads into s6-dog-yelp-flee)
const DOG_FLEE_END_SEC = SEG48_END + 1.0; // 74.59
const BANDAGE_TIE_SEC = SEG54_START + 4.2; // 130.69

// Frame anchors for ImpactFlash, SpeedLines, shakes, and scatter
const DOG_BURST_FRAME = Math.round(DOG_BURST_SEC * FPS);
const RIMI_LAND_FRAME = Math.round(RIMI_LAND_SEC * FPS);
const MINI_SHIELD_FRAME = Math.round(MINI_SHIELD_SEC * FPS);
const MINI_LEAP_FRAME = Math.round(MINI_LEAP_START_SEC * FPS);
const MINI_STRIKE_FRAME = Math.round(MINI_STRIKE_SEC * FPS);
const MINI_SLAM_LAND_FRAME = Math.round(MINI_SLAM_LAND_SEC * FPS);
const DOG_FLEE_FRAME = Math.round(DOG_FLEE_START_SEC * FPS);

const SCENE06_SHOTS: CameraShot[] = [
  // Seg 44 (S140-S143): Dusk brick lane; Rimi walks home with chocolate while grown Mini tiptoes behind
  s6Shot("S140", {
    fromZoom: 1.04,
    toZoom: 1.14,
    focusX: 620,
    focusY: 500,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s6Shot("S141", {
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 680,
    focusY: 525,
    screenTargetX: 960,
    easing: "linear",
  }),
  s6Shot("S142", {
    fromZoom: 1.54,
    toZoom: 1.64,
    focusX: 760,
    focusY: 545,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s6Shot("S143", {
    fromZoom: 1.22,
    toZoom: 1.34,
    focusX: 920,
    focusY: 535,
    screenTargetX: 960,
    easing: "smooth",
  }),

  // Seg 45 (S144-S145): Rabid black dog bursts from right bushes; Rimi panics
  s6Shot("S144", {
    fromZoom: 1.18,
    toZoom: 1.44,
    focusX: 1180,
    focusY: 540,
    screenTargetX: 1200,
    easing: "snap",
    fromRollDeg: 2.6,
    toRollDeg: 0.8,
    handheldIntensity: 0.55,
    shakeEvents: [{ startFrame: DOG_BURST_FRAME, durationFrames: 12, intensity: 11 }],
  }),
  s6Shot("S145", {
    fromZoom: 1.7,
    toZoom: 1.86,
    focusX: 825,
    focusY: 485,
    screenTargetX: 700,
    easing: "smooth",
    fromRollDeg: -1.4,
    toRollDeg: 0,
    handheldIntensity: 0.45,
  }),

  // Seg 46 (S146-S148): Rimi trips and drops chocolate; dog coils & lunges; Mini leaps onto dog's muzzle!
  s6Shot("S146", {
    fromZoom: 1.38,
    toZoom: 1.56,
    focusX: 870,
    focusY: 560,
    screenTargetX: 740,
    easing: "snap",
    fromRollDeg: -2.4,
    toRollDeg: 0,
    handheldIntensity: 0.5,
    shakeEvents: [{ startFrame: RIMI_LAND_FRAME, durationFrames: 14, intensity: 13 }],
  }),
  s6Shot("S147", {
    fromZoom: 1.62,
    toZoom: 1.86,
    focusX: 1170,
    focusY: 540,
    screenTargetX: 1220,
    easing: "smooth",
    fromRollDeg: 1.8,
    toRollDeg: 2.4,
    handheldIntensity: 0.65,
  }),
  s6Shot("S148", {
    fromZoom: 1.48,
    toZoom: 1.72,
    focusX: 1050,
    focusY: 555,
    screenTargetX: 960,
    easing: "snap",
    fromRollDeg: -2.2,
    toRollDeg: 1.5,
    handheldIntensity: 0.72,
    shakeEvents: [
      { startFrame: MINI_SHIELD_FRAME, durationFrames: 8, intensity: 8 },
      { startFrame: MINI_STRIKE_FRAME, durationFrames: 12, intensity: 14 },
    ],
  }),

  // Seg 47 (S149-S150): Rimi warns Mini to run away as Mini squares off against the snarling dog
  s6Shot("S149", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 865,
    focusY: 540,
    screenTargetX: 700,
    easing: "smooth",
    handheldIntensity: 0.4,
  }),
  s6Shot("S150", {
    fromZoom: 1.46,
    toZoom: 1.6,
    focusX: 1070,
    focusY: 560,
    screenTargetX: 960,
    easing: "smooth",
    handheldIntensity: 0.45,
  }),

  // Seg 48 (S151-S155): Dog slams Mini -> injured crouch -> Mini rises fierce shield -> stare-down -> dog flees!
  s6Shot("S151", {
    fromZoom: 1.48,
    toZoom: 1.7,
    focusX: 1060,
    focusY: 565,
    screenTargetX: 960,
    easing: "snap",
    fromRollDeg: 2.2,
    toRollDeg: 0,
    handheldIntensity: 0.65,
    shakeEvents: [{ startFrame: MINI_SLAM_LAND_FRAME, durationFrames: 15, intensity: 14 }],
  }),
  s6Shot("S152", {
    fromZoom: 1.78,
    toZoom: 1.92,
    focusX: 970,
    focusY: 600,
    screenTargetX: 740,
    easing: "smooth",
    handheldIntensity: 0.4,
  }),
  s6Shot("S153", {
    fromZoom: 1.84,
    toZoom: 2.0,
    focusX: 975,
    focusY: 595,
    screenTargetX: 960,
    easing: "smooth",
    handheldIntensity: 0.35,
  }),
  s6Shot("S154", {
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 1090,
    focusY: 555,
    screenTargetX: 960,
    easing: "linear",
    handheldIntensity: 0.4,
  }),
  s6Shot("S155", {
    fromZoom: 1.28,
    toZoom: 1.12,
    focusX: 1220,
    focusY: 540,
    screenTargetX: 960,
    easing: "outCubic",
    handheldIntensity: 0.45,
  }),

  // Seg 49 (S156-S157): Ratan Kaka rushes in shouting with glowing hurricane lantern
  s6Shot("S156", {
    fromZoom: 1.24,
    toZoom: 1.38,
    focusX: 1260,
    focusY: 520,
    screenTargetX: 1180,
    easing: "linear",
  }),
  s6Shot("S157", {
    fromZoom: 1.58,
    toZoom: 1.7,
    focusX: 1320,
    focusY: 485,
    screenTargetX: 1220,
    easing: "smooth",
  }),

  // Seg 50 (S158-S159): Anirban panicking runs in calling for Rimi & asking Ratan Kaka
  s6Shot("S158", {
    fromZoom: 1.24,
    toZoom: 1.38,
    focusX: 1280,
    focusY: 515,
    screenTargetX: 1180,
    easing: "linear",
  }),
  s6Shot("S159", {
    fromZoom: 1.54,
    toZoom: 1.68,
    focusX: 1160,
    focusY: 495,
    screenTargetX: 1200,
    easing: "smooth",
  }),

  // Seg 51 (S160-S162): Ratan Kaka amazedly recounts Mini's tiger-like battle
  s6Shot("S160", {
    fromZoom: 1.66,
    toZoom: 1.76,
    focusX: 1380,
    focusY: 480,
    screenTargetX: 1240,
    easing: "smooth",
  }),
  s6Shot("S161", {
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 940,
    focusY: 575,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s6Shot("S162", {
    fromZoom: 1.2,
    toZoom: 1.28,
    focusX: 1120,
    focusY: 520,
    screenTargetX: 960,
    easing: "outCubic",
  }),

  // Seg 52 (S163-S165): Rimi kneels beside injured Mini hugging her in tears
  s6Shot("S163", {
    fromZoom: 1.62,
    toZoom: 1.76,
    focusX: 880,
    focusY: 575,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s6Shot("S164", {
    fromZoom: 1.82,
    toZoom: 1.92,
    focusX: 885,
    focusY: 565,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s6Shot("S165", {
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 980,
    focusY: 545,
    screenTargetX: 960,
    easing: "smooth",
  }),

  // Seg 53 (S166-S168): Mita kneels weeping in remorse & hugs injured Mini
  s6Shot("S166", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 1055,
    focusY: 545,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s6Shot("S167", {
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 960,
    focusY: 575,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s6Shot("S168", {
    fromZoom: 1.8,
    toZoom: 1.9,
    focusX: 1055,
    focusY: 540,
    screenTargetX: 1220,
    easing: "smooth",
  }),

  // Seg 54 (S169-S171): Anirban tends bandage with handkerchief & urges taking Mini to the vet
  s6Shot("S169", {
    fromZoom: 1.56,
    toZoom: 1.68,
    focusX: 1015,
    focusY: 565,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s6Shot("S170", {
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 950,
    focusY: 605,
    screenTargetX: 760,
    easing: "smooth",
  }),
  s6Shot("S171", {
    fromZoom: 1.4,
    toZoom: 1.32,
    focusX: 1125,
    focusY: 525,
    screenTargetX: 960,
    easing: "smooth",
  }),

  // Seg 55 (S172-S174): Thamma arrives tearfully proud; wide warm lantern family circle
  s6Shot("S172", {
    fromZoom: 1.32,
    toZoom: 1.42,
    focusX: 1320,
    focusY: 505,
    screenTargetX: 1200,
    easing: "linear",
  }),
  s6Shot("S173", {
    fromZoom: 1.64,
    toZoom: 1.74,
    focusX: 1390,
    focusY: 485,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s6Shot("S174", {
    fromZoom: 1.18,
    toZoom: 1.06,
    focusX: 1120,
    focusY: 535,
    screenTargetX: 960,
    easing: "smooth",
  }),
];

const Scene06Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const { zoom } = useCameraState();
  const sec = frame / FPS;
  const globalSec = S6_START + sec;

  const rimiMouth = getCharacterMouth("rimi", globalSec);
  const ratanMouth = getCharacterMouth("ratan", globalSec);
  const anirbanMouth = getCharacterMouth("anirban", globalSec);
  const mitaMouth = getCharacterMouth("mita", globalSec);
  const thammaMouth = getCharacterMouth("thamma", globalSec);

  const lanternLit = sec >= SEG49_START - 0.6;
  const timeOfDay = sec >= SEG51_START ? "nightLantern" : "dusk";

  // -------------------------------------------------------------------------
  // 1. RIMI CHOREOGRAPHY
  // -------------------------------------------------------------------------
  const hasFallen = sec >= RIMI_LAND_SEC;
  let rimiX: number = PROJECT17_COORDINATES.laneRimiFallX;
  let rimiFeetY: number = PROJECT17_COORDINATES.groundY;
  let rimiPose: RimiPose = "threeQuarter";
  let rimiExpression: RimiExpression = "happyInnocent";
  let rimiGesture: RimiGesture = "idle";
  let rimiWalkPhase = 0;
  let rimiTears = false;
  let rimiTremble = false;
  let rimiScraped = false;
  let rimiHeadTilt = 0;
  let rimiSquashX = 1;
  let rimiSquashY = 1;
  let rimiCradleCat = false;

  if (sec < RIMI_WALK_END) {
    rimiX = interpolate(sec, [0, RIMI_WALK_END], [360, 815], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    rimiPose = "sideWalk";
    rimiWalkPhase = sec * 5.2;
    rimiExpression = "happyInnocent";
  } else if (sec < RIMI_TRIP_SEC) {
    rimiX = 815;
    rimiPose = "threeQuarter";
    rimiExpression = "terrifiedCrying";
    rimiGesture = "handsUpPanic";
    rimiTears = true;
    rimiTremble = true;
    rimiHeadTilt = -4;
  } else if (sec < RIMI_LAND_SEC) {
    const tripT = interpolate(sec, [RIMI_TRIP_SEC, RIMI_LAND_SEC], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const arc = computeArcPosition(
      tripT,
      { x: 815, y: 695 },
      { x: 855, y: 695 },
      28
    );
    rimiX = arc.x;
    rimiFeetY = arc.y;
    rimiPose = "fallen";
    rimiExpression = "terrifiedCrying";
    rimiTears = true;
    rimiScraped = true;
  } else if (sec < SEG52_START - 1.5) {
    // Fallen on brick road behind Mini's shield
    rimiX = 855;
    rimiFeetY = 695;
    rimiPose = "fallen";
    rimiScraped = true;
    rimiExpression = sec >= SEG49_START ? "pleading" : "terrifiedCrying";
    rimiTears = sec < SEG51_START + 8.0;
    rimiTremble = sec < SEG48_END;
    const sq = computeSquashStretch(frame, RIMI_LAND_FRAME, FPS, 0.14);
    rimiSquashX = sq.scaleX;
    rimiSquashY = sq.scaleY;
  } else {
    // Kneels at x=825 (115px clean hugging contact with Mini at x=940)
    rimiX = interpolate(sec, [SEG52_START - 1.5, SEG52_START], [855, 825], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    rimiFeetY = 695;
    rimiPose = "kneel";
    rimiScraped = true;
    rimiExpression = sec < SEG53_START ? "crying" : "tender";
    rimiCradleCat = sec < SEG54_START + 1.5;
    rimiGesture = rimiCradleCat ? "hugMini" : "comfortReach";
    rimiTears = sec < SEG54_START;
    rimiHeadTilt = 5;
  }

  // -------------------------------------------------------------------------
  // 2. MINICAT CHOREOGRAPHY (Tiptoe -> Shield -> Parabolic Leap -> Slam -> Fierce Stand -> Injured -> Bandaged)
  // -------------------------------------------------------------------------
  let miniX = 520;
  let miniY: number = PROJECT17_COORDINATES.groundY;
  let miniFacing: "left" | "right" = "right";
  let miniPose: MiniPose = "tiptoe";
  let miniWalkPhase = 0;
  let miniTailAngle = 14;
  let miniEarFlatten = 0;
  let miniTremble = false;
  let miniSquashX = 1;
  let miniSquashY = 1;
  const miniHasBandage = sec >= BANDAGE_TIE_SEC;
  let miniMouth = 0;
  let showRawBackScratch = false;

  if (sec < MINI_SHIELD_SEC) {
    // Quietly trailing Rimi at a distance
    miniX = interpolate(sec, [0, RIMI_WALK_END], [210, 675], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    miniPose = sec < RIMI_WALK_END ? "tiptoe" : "crouchedShiver";
    miniWalkPhase = sec < RIMI_WALK_END ? sec * 5.8 : 0;
    miniEarFlatten = sec >= SEG45_START ? 0.55 : 0.1;
    miniTailAngle = sec >= SEG45_START ? 35 : 10;
  } else if (sec < MINI_LEAP_START_SEC) {
    // Darts between fallen Rimi (855) and BlackDog (1220)
    miniX = interpolate(sec, [MINI_SHIELD_SEC, MINI_SHIELD_SEC + 0.65], [700, 960], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    miniPose = "fierceArch";
    miniTailAngle = 44;
    miniEarFlatten = 0.85;
    miniMouth = 0.4;
  } else if (sec < MINI_STRIKE_SEC) {
    // Parabolic fierce leap straight into the dog's muzzle!
    const leapT = interpolate(
      sec,
      [MINI_LEAP_START_SEC, MINI_STRIKE_SEC],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const ant = computeAnticipation(frame, MINI_LEAP_FRAME, FPS, {
      windupFrames: 6,
      squashAmount: 0.16,
    });
    const arc = computeArcPosition(
      leapT,
      { x: 960, y: 695 },
      { x: 1125, y: 625 },
      115
    );
    miniX = arc.x;
    miniY = arc.y;
    miniPose = "midAirLeap";
    miniTailAngle = 46;
    miniEarFlatten = 0.9;
    miniMouth = 0.85;
    miniSquashX = ant.squashX;
    miniSquashY = ant.squashY;
  } else if (sec < MINI_SLAM_START_SEC) {
    // Claws across dog's nose/eyes then drops into guard stance as Rimi warns Mini
    const dropT = interpolate(
      sec,
      [MINI_STRIKE_SEC + 0.6, SEG47_START + 1.4],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    miniX = interpolate(dropT, [0, 1], [1125, 995]);
    miniY = interpolate(dropT, [0, 1], [625, 695]);
    miniPose = dropT < 0.7 ? "midAirLeap" : "fierceArch";
    miniEarFlatten = 0.92;
    miniTailAngle = 45;
    miniMouth = sec >= SEG47_END - 0.5 ? 0.7 : 0.35;
  } else if (sec < MINI_SLAM_LAND_SEC) {
    // Thrown back onto the dusty lane by the dog's violent shake
    const slamT = interpolate(
      sec,
      [MINI_SLAM_START_SEC, MINI_SLAM_LAND_SEC],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const arc = computeArcPosition(
      slamT,
      { x: 995, y: 695 },
      { x: 970, y: 695 },
      92
    );
    miniX = arc.x;
    miniY = arc.y;
    miniPose = "injuredCrouch";
    miniEarFlatten = 0.8;
    showRawBackScratch = true;
  } else if (sec < MINI_RISE_SEC) {
    // Impact squash & injured crouch on dust
    miniX = 970;
    miniY = 695;
    miniPose = "injuredCrouch";
    miniTremble = true;
    miniEarFlatten = 0.7;
    showRawBackScratch = true;
    const sq = computeSquashStretch(frame, MINI_SLAM_LAND_FRAME, FPS, 0.22);
    miniSquashX = sq.scaleX;
    miniSquashY = sq.scaleY;
  } else if (sec < SEG49_START + 1.5) {
    // Heroic stand! Rises trembling on all fours as a tiny shield in front of Rimi
    miniX = 970;
    miniY = 695;
    miniPose = "fierceArch";
    miniTremble = true;
    miniTailAngle = 45;
    miniEarFlatten = 0.9;
    miniMouth = sec >= SEG48_END - 2.0 ? 0.65 : 0.25;
    showRawBackScratch = true;
  } else if (sec < SEG52_START - 1.2) {
    // Guarding Rimi while panting/exhausted
    miniX = 970;
    miniY = 695;
    miniFacing = "right";
    miniPose = "injuredCrouch";
    miniTremble = sec < SEG51_START + 4.0;
    miniEarFlatten = 0.45;
    showRawBackScratch = true;
  } else {
    // Being hugged, comforted & bandaged at x=940
    miniX = interpolate(sec, [SEG52_START - 1.2, SEG52_START], [970, 940], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    miniY = 695;
    miniFacing = sec >= SEG54_START + 1.5 ? "right" : "left";
    miniPose = sec >= BANDAGE_TIE_SEC ? "sitting" : "injuredCrouch";
    miniEarFlatten = sec >= BANDAGE_TIE_SEC ? 0.1 : 0.35;
    miniTailAngle = sec >= BANDAGE_TIE_SEC ? 28 : 8;
    showRawBackScratch = !miniHasBandage;
  }

  // -------------------------------------------------------------------------
  // 3. BLACKDOG CHOREOGRAPHY
  // -------------------------------------------------------------------------
  const showDog = sec >= DOG_BURST_SEC - 0.15 && sec <= DOG_FLEE_END_SEC;
  let dogX = 1600;
  const dogY: number = PROJECT17_COORDINATES.groundY;
  let dogFacing: "left" | "right" = "left";
  let dogState: BlackDogState = "growlingCrouch";
  let dogWalkPhase = 0;

  if (sec < SEG46_START + 3.5) {
    // Bursts from right kochu bushes
    dogX = interpolate(sec, [DOG_BURST_SEC, DOG_BURST_SEC + 1.2], [1600, 1245], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    dogState = "growlingCrouch";
    dogWalkPhase = sec < DOG_BURST_SEC + 1.2 ? sec * 10 : 0;
  } else if (sec < MINI_SHIELD_SEC) {
    // Coils & lunges toward fallen Rimi
    const lungeT = interpolate(sec, [SEG46_START + 5.2, MINI_SHIELD_SEC - 0.15], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    dogX = 1245 - lungeT * 65;
    dogState = lungeT > 0.35 ? "midAirLunge" : "growlingCrouch";
  } else if (sec < DOG_FLEE_START_SEC) {
    // Recoiling / snapping during fight, intimidated during Mini's fierce stand
    const recoil =
      sec >= MINI_STRIKE_SEC && sec < MINI_SLAM_START_SEC
        ? interpolate(sec, [MINI_STRIKE_SEC, MINI_STRIKE_SEC + 0.45], [0, 48], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : sec >= MINI_RISE_SEC
          ? interpolate(sec, [MINI_RISE_SEC, DOG_FLEE_START_SEC - 1.0], [0, 65], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 0;
    dogX = 1220 + recoil;
    dogState =
      sec >= MINI_SLAM_START_SEC && sec < MINI_SLAM_LAND_SEC
        ? "midAirLunge"
        : "growlingCrouch";
  } else {
    // Panicked retreat with tucked tail & muzzle scratch offscreen right!
    dogFacing = "right";
    dogState = "scaredRetreat";
    dogX = interpolate(sec, [DOG_FLEE_START_SEC, DOG_FLEE_END_SEC], [1285, 2080], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    dogWalkPhase = (sec - DOG_FLEE_START_SEC) * 14;
  }

  // -------------------------------------------------------------------------
  // 4. RATAN KAKA, ANIRBAN, MITA & THAMMA CHOREOGRAPHY
  // -------------------------------------------------------------------------
  const showRatan = sec >= SEG49_START - 0.3;
  const ratanRunEnd = SEG49_START + 1.4;
  const ratanX =
    sec < SEG50_START + 1.5
      ? interpolate(sec, [SEG49_START - 0.3, ratanRunEnd], [1760, 1345], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : sec < SEG54_START
        ? interpolate(sec, [SEG50_START + 1.5, SEG51_START], [1345, 1435], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : interpolate(sec, [SEG54_START, SEG54_START + 1.1], [1435, 1580], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
  const ratanRunning = sec >= SEG49_START - 0.3 && sec < ratanRunEnd;
  const ratanGesture: RatanKakaGesture =
    sec >= SEG51_START && sec < SEG52_START ? "scoldPoint" : "comfortReach";
  const ratanExpression: RatanKakaExpression =
    sec < SEG50_START ? "panicked" : sec < SEG52_START ? "amazed" : "concerned";

  const showAnirban = sec >= SEG50_START - 0.5;
  const anirbanRunEnd = SEG50_START + 1.3;
  let anirbanX = interpolate(sec, [SEG50_START - 0.5, anirbanRunEnd], [1820, 1145], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  let anirbanPose: "sideRun" | "threeQuarter" | "kneel" = "threeQuarter";
  let anirbanGesture: AnirbanGesture = "comfortReach";
  let anirbanExpression: AnirbanExpression = "panicked";
  let anirbanWalkPhase = 0;
  let anirbanHeadTilt = -3;
  const anirbanHoldingHandkerchief = sec >= SEG54_START && sec < BANDAGE_TIE_SEC;

  if (sec < anirbanRunEnd) {
    anirbanPose = "sideRun";
    anirbanWalkPhase = (sec - (SEG50_START - 0.5)) * 11;
    anirbanExpression = "panicked";
  } else if (sec < SEG54_START) {
    anirbanPose = "threeQuarter";
    anirbanGesture = sec >= SEG52_START ? "handOnHeart" : "comfortReach";
    anirbanExpression =
      sec >= SEG52_START ? "proudSmile" : sec >= SEG51_START ? "concerned" : "panicked";
    anirbanHeadTilt = sec >= SEG52_START ? 4 : -3;
  } else if (sec < SEG54_START + 7.5) {
    // Kneels at x=1055 (115px clean contact with Mini at 940) & ties white handkerchief
    anirbanX = interpolate(sec, [SEG54_START, SEG54_START + 1.0], [1145, 1055], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    anirbanPose = "kneel";
    anirbanGesture = "comfortReach";
    anirbanExpression = "tender";
    anirbanHeadTilt = 5;
  } else {
    // Stands cleanly at x=1090 (155px clear of Mita at x=1245)
    anirbanX = interpolate(sec, [SEG54_START + 7.5, SEG54_START + 8.8], [1055, 1090], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    anirbanPose = "threeQuarter";
    anirbanGesture = "comfortReach";
    anirbanExpression = "proudSmile";
    anirbanHeadTilt = 2;
  }

  const showMita = sec >= SEG50_START + 0.35;
  const mitaRunEnd = SEG50_START + 2.0;
  let mitaX = interpolate(sec, [SEG50_START + 0.35, mitaRunEnd], [1860, 1265], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  let mitaPose: "sideRun" | "threeQuarter" | "kneel" = "threeQuarter";
  let mitaGesture: MitaGesture = "idle";
  let mitaExpression: MitaExpression = "crying";
  let mitaTears = true;
  let mitaWalkPhase = 0;

  if (sec < mitaRunEnd) {
    mitaPose = "sideRun";
    mitaWalkPhase = (sec - (SEG50_START + 0.35)) * 10;
    mitaExpression = "panicked";
  } else if (sec < SEG52_START + 6.0) {
    mitaX = 1265;
    mitaPose = "threeQuarter";
    mitaGesture = "handOnHeart";
    mitaExpression = "crying";
  } else if (sec < SEG54_START) {
    // Mita kneels beside Mini at x=1055 (115px clean contact hugging/stroking Mini at x=940)
    mitaX = interpolate(sec, [SEG52_START + 6.0, SEG53_START], [1265, 1055], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    mitaPose = "kneel";
    mitaGesture = "hugLeft";
    mitaExpression = "crying";
    mitaTears = true;
  } else {
    // Steps cleanly right to x=1245 (155px clear of Anirban at 1090)
    mitaX = interpolate(sec, [SEG54_START, SEG54_START + 1.4], [1055, 1245], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    mitaPose = "threeQuarter";
    mitaGesture = "comfortReach";
    mitaExpression = "tenderCry";
    mitaTears = sec < SEG55_START;
  }

  const showThamma = sec >= SEG55_START - 1.2;
  const thammaWalkEnd = SEG55_START + 0.9;
  const thammaX = interpolate(sec, [SEG55_START - 1.2, thammaWalkEnd], [1830, 1405], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const thammaWalking = sec >= SEG55_START - 1.2 && sec < thammaWalkEnd;
  const thammaExpression: ThammaExpression =
    sec >= SEG55_START + 5.0 ? "proudSmile" : "tender";
  const thammaGesture: ThammaGesture =
    sec >= SEG55_START + 4.5 ? "handOnHeart" : "comfortReach";

  const miniFollowLag = computeFollowThrough(frame, MINI_SLAM_LAND_FRAME, FPS, {
    amplitude: 6,
  });

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ display: "block" }}
    >
      <TwilightLaneBackdrop timeOfDay={timeOfDay} showLanternGlow={lanternLit} />

      <AmbientSceneLayer
        {...PROJECT17_AMBIENT_CONFIG.twilightLane}
        cameraZoom={zoom}
        fps={FPS}
        scatterAtFrames={[DOG_BURST_FRAME, MINI_STRIKE_FRAME, MINI_SLAM_LAND_FRAME]}
      />

      {/* Dropped chocolate packet on the brick lane after Rimi trips and falls */}
      {hasFallen && <ChocolatePacketProp x={rimiX + 45} y={688} scale={0.92} />}

      {/* Ratan Kaka (far right anchor in lantern reunion) */}
      {showRatan && (
        <RatanKaka
          x={ratanX}
          y={groundYFor("ratan", PROJECT17_COORDINATES.groundY, 0.98)}
          scale={0.98}
          facing="left"
          pose={ratanRunning ? "sideRun" : "threeQuarter"}
          walkPhase={ratanRunning ? (sec - (SEG49_START - 0.3)) * 11 : 0}
          expression={ratanExpression}
          gesture={ratanGesture}
          holdingLantern={true}
          mouthOpen={ratanMouth}
          lookX={-2}
          animateOnTwos={true}
        />
      )}

      {/* Mita (rushes in, kneels weeping beside Mini at 1055, steps right to 1245) */}
      {showMita && (
        <Mita
          x={mitaX}
          y={groundYFor("mita", PROJECT17_COORDINATES.groundY)}
          facing="left"
          outfit="homeTeal"
          pose={mitaPose}
          walkPhase={mitaWalkPhase}
          expression={mitaExpression}
          gesture={mitaGesture}
          mouthOpen={mitaMouth}
          tears={mitaTears}
          headTilt={-6}
          lookX={-2}
          animateOnTwos={true}
        />
      )}

      {/* Anirban (rushes in panicking, kneels with handkerchief to bandage Mini, stands proud) */}
      {showAnirban && (
        <Anirban
          x={anirbanX}
          y={groundYFor("anirban", PROJECT17_COORDINATES.groundY)}
          facing="left"
          outfit="homePanjabi"
          pose={anirbanPose}
          walkPhase={anirbanWalkPhase}
          expression={anirbanExpression}
          gesture={anirbanGesture}
          holdingHandkerchief={anirbanHoldingHandkerchief}
          mouthOpen={anirbanMouth}
          headTilt={anirbanHeadTilt}
          sweatDrop={sec < SEG52_START}
          lookX={-2}
          animateOnTwos={true}
        />
      )}

      {/* Thamma arriving in seg 55 */}
      {showThamma && (
        <Thamma
          x={thammaX}
          y={groundYFor("thamma", PROJECT17_COORDINATES.groundY)}
          facing="left"
          pose={thammaWalking ? "sideWalk" : "threeQuarter"}
          walkPhase={thammaWalking ? (sec - (SEG55_START - 1.2)) * 5 : 0}
          expression={thammaExpression}
          gesture={thammaGesture}
          chewingPaan={false}
          mouthOpen={thammaMouth}
          tears={true}
          headTilt={-4}
          lookX={-2}
          animateOnTwos={true}
        />
      )}

      {/* Rimi (walking with chocolate -> panicked -> fallen on bricks -> kneeling hugging Mini) */}
      <Rimi
        x={rimiX}
        y={groundYFor("rimi", rimiFeetY)}
        facing="right"
        outfit="school"
        hasBackpack={true}
        hasScrapedKnee={rimiScraped}
        holdingChocolate={!hasFallen}
        cradleCat={rimiCradleCat}
        pose={rimiPose}
        walkPhase={rimiWalkPhase}
        expression={rimiExpression}
        gesture={rimiGesture}
        mouthOpen={rimiMouth}
        tears={rimiTears}
        tremble={rimiTremble}
        headTilt={rimiHeadTilt}
        squashX={rimiSquashX}
        squashY={rimiSquashY}
        lookX={3}
        animateOnTwos={true}
      />

      {/* BlackDog antagonist (bursts right -> lunges -> scratched -> bolts offscreen right) */}
      {showDog && (
        <BlackDog
          x={dogX}
          y={dogY}
          scale={1.16}
          facing={dogFacing}
          state={dogState}
          walkPhase={dogWalkPhase}
          mouthOpen={dogState === "scaredRetreat" ? 0.2 : 0.85}
        />
      )}

      {/* Visible muzzle scratch on BlackDog right after Mini's strike before retreat state kicks in */}
      {showDog && sec >= MINI_STRIKE_SEC && dogState !== "scaredRetreat" && (
        <g transform={`translate(${dogX - 102}, ${dogY - 122})`}>
          <path
            d="M -10 -8 L 12 8 M -4 -12 L 18 4 M -14 -2 L 8 12"
            stroke="#ef4444"
            strokeWidth={3.8}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* MiniCat Hero (tiptoe -> fierce shield -> parabolic leap -> injured -> bandaged) */}
      <MiniCat
        x={miniX}
        y={miniY}
        scale={0.96}
        facing={miniFacing}
        stage="youngCat"
        pose={miniPose}
        walkPhase={miniWalkPhase}
        tailAngle={miniTailAngle}
        earFlatten={miniEarFlatten}
        tremble={miniTremble}
        hasBandage={miniHasBandage}
        mouthOpen={miniMouth}
        squashX={miniSquashX}
        squashY={miniSquashY}
        bodyLean={miniFollowLag * 0.4}
        lookX={2}
      />

      {/* Raw back scratch + tiny blood droplets after dog slam before Anirban ties handkerchief */}
      {showRawBackScratch && (
        <g transform={`translate(${miniX - 4}, ${miniY - 40})`}>
          <path
            d="M -12 -6 L 8 6 M -8 -11 L 11 1"
            stroke="#dc2626"
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <circle cx={-10} cy={14} r={3.2} fill="#dc2626" />
          <circle cx={4} cy={18} r={2.6} fill="#dc2626" />
        </g>
      )}

      {/* Dusty impact puff when Rimi falls or Mini is slammed onto the brick lane */}
      {((sec >= RIMI_LAND_SEC && sec <= RIMI_LAND_SEC + 0.6) ||
        (sec >= MINI_SLAM_LAND_SEC && sec <= MINI_SLAM_LAND_SEC + 0.7)) && (
        <g
          transform={`translate(${sec < MINI_SLAM_LAND_SEC ? 855 : 970}, 690)`}
          opacity={0.72}
        >
          <ellipse cx={-28} cy={0} rx={22} ry={10} fill="#d6d3d1" />
          <ellipse cx={26} cy={-2} rx={24} ry={11} fill="#e7e5e4" />
        </g>
      )}
    </svg>
  );
};

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;

  const isHeroStandSpotlight = sec >= MINI_RISE_SEC && sec < SEG49_START;
  const vignetteStrength =
    sec < SEG49_START ? 0.56 : sec < SEG52_START ? 0.38 : 0.3;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE06_SHOTS} fps={FPS}>
        <Scene06Stage />
      </CameraShotRig>

      {/* Motion exaggeration SpeedLines for bursts, leaps, and panic retreat */}
      <SpeedLines
        startFrame={DOG_BURST_FRAME}
        durationFrames={7}
        direction="left"
        color="#fecaca"
        opacity={0.68}
      />
      <SpeedLines
        startFrame={MINI_LEAP_FRAME}
        durationFrames={8}
        direction="right"
        color="#fef08a"
        opacity={0.74}
      />
      <SpeedLines
        startFrame={MINI_SLAM_LAND_FRAME - 4}
        durationFrames={6}
        direction="left"
        color="#f8fafc"
        opacity={0.62}
      />
      <SpeedLines
        startFrame={DOG_FLEE_FRAME}
        durationFrames={12}
        direction="right"
        color="#e2e8f0"
        opacity={0.7}
      />

      {/* Heroic spotlight tightening on Mini standing trembling as Rimi's tiny shield */}
      {isHeroStandSpotlight && (
        <DramaticSpotlight
          xPct={50}
          yPct={58}
          color="rgba(253, 224, 71, 0.16)"
          darkness={0.56}
        />
      )}

      {sec >= SEG52_START && <DustMotes count={18} color="#fde68a" />}
      <CinematicVignette strength={vignetteStrength} />

      {/* Crisp impact flashes */}
      <ImpactFlash
        startFrame={MINI_SHIELD_FRAME}
        durationFrames={6}
        color="#fef08a"
        peakOpacity={0.55}
      />
      <ImpactFlash
        startFrame={MINI_STRIKE_FRAME}
        durationFrames={7}
        color="#fee2e2"
        peakOpacity={0.72}
      />
      <ImpactFlash
        startFrame={MINI_SLAM_LAND_FRAME}
        durationFrames={6}
        color="#fef2f2"
        peakOpacity={0.52}
      />

      <DipToBlack
        totalFrames={TOTAL_FRAMES}
        fadeInFrames={10}
        fadeOutFrames={14}
      />
    </AbsoluteFill>
  );
};
