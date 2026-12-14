import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LAYER_MAP,
  PROJECT14_COORDINATES,
  ShikdarCourtyardBackdrop,
} from "../components/Backdrops";
import {
  AlamgirCharacter,
  CourtyardGoat,
  MakbulCharacter,
  RahelaCharacter,
  TekkaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s2Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s2Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s2Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s2Start).toFixed(3));

// Key timings relative to s2Start (134.74s)
const GOAT_BLEAT_SEC = localSecOf(seg(20).startSec + 0.1); // 7.71s
const GOAT_BLEAT_FRAME = Math.round(GOAT_BLEAT_SEC * FPS);
const SQUEAK_SEC = localSecOf(seg(21).startSec + 0.1); // 14.30s
const SQUEAK_FRAME = Math.round(SQUEAK_SEC * FPS);

const ALAMGIR_WALK_START = 7.6;
const ALAMGIR_STOP_SEC = 28.5;
const ALAMGIR_COMPLAIN_START = localSecOf(seg(23).startSec); // 29.01s
const ALAMGIR_COMPLAIN_END = localSecOf(seg(23).endSec); // 37.97s
const ALAMGIR_ORDER_START = localSecOf(seg(24).startSec); // 38.32s
const ALAMGIR_ORDER_END = localSecOf(seg(24).endSec); // 46.40s

const TEKKA_PEEK_START = localSecOf(seg(25).startSec) - 1.8; // 44.90s
const TEKKA_POP_SEC = localSecOf(seg(25).startSec + 1.5); // 48.20s
const TEKKA_POP_FRAME = Math.round(TEKKA_POP_SEC * FPS);

const DRUM_HIT_SEC = localSecOf(seg(25).endSec - 0.1); // 53.24s
const DRUM_HIT_FRAME = Math.round(DRUM_HIT_SEC * FPS);
const TEKKA_SHOUT_START = localSecOf(seg(26).startSec); // 53.64s
const TEKKA_SHOUT_END = localSecOf(seg(26).endSec); // 64.27s
const ALAMGIR_CONFUSED_START = localSecOf(seg(28).startSec); // 70.26s
const ALAMGIR_CONFUSED_END = localSecOf(seg(28).endSec); // 75.30s

const PARENTS_RUSH_START = localSecOf(seg(29).startSec); // 75.60s
const PARENTS_RUSH_FRAME = Math.round(PARENTS_RUSH_START * FPS);
const MAKBUL_WELCOME_START = localSecOf(seg(30).startSec); // 80.94s
const MAKBUL_WELCOME_END = localSecOf(seg(30).endSec); // 86.55s
const RAHELA_WELCOME_START = localSecOf(seg(31).startSec); // 86.85s
const RAHELA_WELCOME_END = localSecOf(seg(31).endSec); // 93.49s

const GRAB_START = localSecOf(seg(32).startSec); // 93.79s
const ALAMGIR_PROTEST_START = localSecOf(seg(33).startSec); // 98.94s
const ALAMGIR_PROTEST_END = localSecOf(seg(33).endSec); // 104.70s
const MAKBUL_POT_CMD_START = localSecOf(seg(34).startSec); // 104.95s
const MAKBUL_POT_CMD_END = localSecOf(seg(34).endSec); // 112.32s
const POT_SWAP_SEC = 107.2;
const ALAMGIR_AMAZED_START = localSecOf(seg(35).startSec); // 112.62s
const ALAMGIR_AMAZED_END = localSecOf(seg(35).endSec); // 119.74s

const SCENE2_SHOTS: CameraShot[] = [
  // Seg 19–20 (0..14.025s): Wide courtyard -> Goat by guava tree -> Alamgir enters gate
  s2Shot("S039", { fromZoom: 1.0, toZoom: 1.12, focusX: 960, focusY: 480 }),
  s2Shot("S040", { fromZoom: 1.48, toZoom: 1.58, focusX: 480, focusY: 545 }),
  s2Shot("S041", {
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 495,
    focusY: 560,
    shakeEvents: [{ startFrame: GOAT_BLEAT_FRAME, durationFrames: 7, intensity: 4.0 }],
  }),
  s2Shot("S042", { fromZoom: 1.15, toZoom: 1.32, focusX: 1480, focusY: 490 }),

  // Seg 21–22 (14.025..28.86s): Alamgir walks in crisp white panjabi, sweet pot, tape
  s2Shot("S043", {
    fromZoom: 1.48,
    toZoom: 1.60,
    focusX: 1460,
    focusY: 500,
    shakeEvents: [{ startFrame: SQUEAK_FRAME, durationFrames: 6, intensity: 4.0 }],
  }),
  s2Shot("S044", { fromZoom: 1.85, toZoom: 1.98, focusX: 1360, focusY: 460 }),
  s2Shot("S045", { fromZoom: 1.46, toZoom: 1.58, focusX: 1260, focusY: 485 }),
  s2Shot("S046", { fromZoom: 1.86, toZoom: 1.98, focusX: 1180, focusY: 455 }),

  // Seg 23–24 (28.86..46.55s): Alamgir winces at tight shoe & talks about teak order
  s2Shot("S047", { fromZoom: 1.88, toZoom: 2.02, focusX: 1180, focusY: 455 }),
  s2Shot("S048", { fromZoom: 1.50, toZoom: 1.62, focusX: 1180, focusY: 530 }),
  s2Shot("S049", { fromZoom: 1.48, toZoom: 1.58, focusX: 1120, focusY: 475 }),
  s2Shot("S050", { fromZoom: 1.86, toZoom: 1.98, focusX: 1180, focusY: 455 }),

  // Seg 25–26 (46.55..64.395s): Tekka peeks, eyes pop, shouts & sprints left!
  s2Shot("S051", { fromZoom: 1.52, toZoom: 1.64, focusX: 1300, focusY: 470 }),
  s2Shot("S052", {
    fromZoom: 1.90,
    toZoom: 2.06,
    focusX: 1380,
    focusY: 460,
    handheldIntensity: 0.45,
  }),
  s2Shot("S053", {
    fromZoom: 1.55,
    toZoom: 1.45,
    focusX: 1140,
    focusY: 480,
    handheldIntensity: 0.8,
    shakeEvents: [{ startFrame: DRUM_HIT_FRAME, durationFrames: 11, intensity: 9.0 }],
  }),
  s2Shot("S054", {
    fromZoom: 1.12,
    toZoom: 1.24,
    focusX: 840,
    focusY: 485,
    handheldIntensity: 0.7,
  }),
  s2Shot("S055", { fromZoom: 1.48, toZoom: 1.58, focusX: 540, focusY: 495 }),

  // Seg 27–28 (64.395..75.45s): Tekka dashes inside; Alamgir baffled
  s2Shot("S056", { fromZoom: 1.48, toZoom: 1.58, focusX: 460, focusY: 490 }),
  s2Shot("S057", { fromZoom: 1.88, toZoom: 2.00, focusX: 1180, focusY: 455 }),
  s2Shot("S058", { fromZoom: 1.48, toZoom: 1.58, focusX: 1120, focusY: 480 }),

  // Seg 29–31 (75.45..93.64s): Makbul & Rahela rush out from veranda!
  s2Shot("S059", {
    fromZoom: 1.08,
    toZoom: 1.22,
    focusX: 620,
    focusY: 485,
    handheldIntensity: 0.7,
  }),
  s2Shot("S060", { fromZoom: 1.86, toZoom: 1.98, focusX: 860, focusY: 455 }),
  s2Shot("S061", { fromZoom: 1.48, toZoom: 1.60, focusX: 980, focusY: 475 }),
  s2Shot("S062", { fromZoom: 1.88, toZoom: 2.00, focusX: 1165, focusY: 460 }),
  s2Shot("S063", { fromZoom: 1.48, toZoom: 1.58, focusX: 1012, focusY: 475 }),

  // Seg 32–36 (93.64..125.54s): Flanking contact pull + Tekka takes sweet pot + escort inside
  s2Shot("S064", {
    fromZoom: 1.48,
    toZoom: 1.60,
    focusX: 960,
    focusY: 475,
    handheldIntensity: 0.45,
  }),
  s2Shot("S065", { fromZoom: 1.86, toZoom: 1.98, focusX: 910, focusY: 455 }),
  s2Shot("S066", { fromZoom: 1.48, toZoom: 1.58, focusX: 820, focusY: 475 }),
  s2Shot("S067", { fromZoom: 1.50, toZoom: 1.62, focusX: 860, focusY: 475 }),
  s2Shot("S068", { fromZoom: 1.86, toZoom: 1.98, focusX: 900, focusY: 460 }),
  s2Shot("S069", { fromZoom: 1.86, toZoom: 2.00, focusX: 640, focusY: 455 }),
  s2Shot("S070", { fromZoom: 1.46, toZoom: 1.56, focusX: 540, focusY: 475 }),
  s2Shot("S071", { fromZoom: 1.12, toZoom: 1.05, focusX: 440, focusY: 485 }),
  s2Shot("S072", { fromZoom: 1.05, toZoom: 1.00, focusX: 520, focusY: 480 }),
];

function getCameraZoomAtFrame(shots: CameraShot[], sec: number): number {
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

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE2_SHOTS, localSec);

  const alamgirMouth = getCharacterMouth("alamgir", globalSec);
  const tekkaMouth = getCharacterMouth("tekka", globalSec);
  const makbulMouth = getCharacterMouth("makbul", globalSec);
  const rahelaMouth = getCharacterMouth("rahela", globalSec);

  const alamgirBaseY = groundYFor("alamgir", PROJECT14_COORDINATES.groundY);
  const tekkaBaseY = groundYFor("tekka", PROJECT14_COORDINATES.groundY);
  const makbulBaseY = groundYFor("makbul", PROJECT14_COORDINATES.groundY);
  const rahelaBaseY = groundYFor("rahela", PROJECT14_COORDINATES.groundY);

  // ---------------- Goat Choreography ----------------
  const goatStartled =
    (localSec >= GOAT_BLEAT_SEC - 0.1 && localSec <= GOAT_BLEAT_SEC + 1.8) ||
    (localSec >= DRUM_HIT_SEC && localSec <= TEKKA_SHOUT_END) ||
    (localSec >= PARENTS_RUSH_START && localSec <= PARENTS_RUSH_START + 4.5);
  const goatMunching = !goatStartled;

  // ---------------- Alamgir Choreography (Gate 1720 -> 1180 -> 1012 -> pulled inside) ----------------
  const showAlamgir = localSec >= ALAMGIR_WALK_START - 0.3 && localSec <= 125.0;
  const walkInT = interpolate(
    localSec,
    [ALAMGIR_WALK_START, ALAMGIR_STOP_SEC],
    [0, 1],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const shiftToCenterT = interpolate(localSec, [88.0, 93.4], [0, 1], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pullLeftDelta = interpolate(localSec, [96.5, 123.5], [0, -680], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const alamgirX =
    localSec < 88.0
      ? 1720 + (1180 - 1720) * walkInT
      : 1180 + (1012 - 1180) * shiftToCenterT + pullLeftDelta;

  const alamgirWalkingIn =
    localSec >= ALAMGIR_WALK_START && localSec < ALAMGIR_STOP_SEC;
  const alamgirSteppingCenter = localSec >= 88.0 && localSec < 93.4;
  const alamgirBeingPulled = localSec >= 96.5 && localSec < 123.5;

  const squeakSquash = computeSquashStretch(frame, SQUEAK_FRAME, FPS, 0.12);
  const alamgirWinces =
    (localSec >= SQUEAK_SEC && localSec <= SQUEAK_SEC + 1.6) ||
    (localSec >= ALAMGIR_COMPLAIN_START && localSec <= ALAMGIR_COMPLAIN_END);

  const alamgirGrabbed = localSec >= GRAB_START;
  const alamgirFlip = !alamgirGrabbed;
  const alamgirPose = alamgirWalkingIn || alamgirSteppingCenter
    ? "sideWalk"
    : "front";

  const alamgirExpression =
    localSec >= ALAMGIR_CONFUSED_START && localSec <= ALAMGIR_CONFUSED_END
      ? "shocked"
      : alamgirGrabbed && localSec < ALAMGIR_AMAZED_START
        ? "shocked"
        : localSec >= ALAMGIR_AMAZED_START
          ? "relieved"
          : alamgirWinces
            ? "sad"
            : "gentle";

  const alamgirGesture = alamgirWalkingIn || alamgirSteppingCenter
    ? "idle"
    : alamgirGrabbed && localSec < ALAMGIR_AMAZED_START
      ? "idle"
      : localSec >= ALAMGIR_AMAZED_START
        ? "handOnHeart"
        : localSec >= ALAMGIR_ORDER_START && localSec <= ALAMGIR_ORDER_END
          ? "handOnHeart"
          : localSec >= ALAMGIR_CONFUSED_START && localSec <= ALAMGIR_CONFUSED_END
            ? "armsOutPanic"
            : "idle";

  const alamgirHasPot = localSec < POT_SWAP_SEC;

  // ---------------- Makbul & Rahela Choreography (Rush out -> Exact Physical Contact) ----------------
  const showParents = localSec >= PARENTS_RUSH_START - 0.2;
  const makbulRushT = interpolate(localSec, [PARENTS_RUSH_START, 79.4], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rahelaRushT = interpolate(localSec, [PARENTS_RUSH_START + 0.2, 86.2], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Exact physical contact spacing at ~152*scale around alamgirX (1012 + pullLeftDelta)
  const makbulTargetX = 860 + pullLeftDelta;
  const rahelaTargetX = 1164 + pullLeftDelta;

  const makbulX =
    localSec < 79.4
      ? 170 + (860 - 170) * makbulRushT
      : makbulTargetX;
  const rahelaX =
    localSec < 86.2
      ? 110 + (1164 - 110) * rahelaRushT
      : rahelaTargetX;

  const makbulRushing = localSec >= PARENTS_RUSH_START && localSec < 79.4;
  const rahelaRushing = localSec >= PARENTS_RUSH_START + 0.2 && localSec < 86.2;
  const pullWalkBob = alamgirBeingPulled
    ? -Math.abs(Math.sin((frame - 96.5 * FPS) * 0.28)) * 5
    : 0;

  // ---------------- Tekka Choreography (Peeks at 1380 -> pops -> sprints left -> trails behind Rahela) ----------------
  const showTekka = localSec >= TEKKA_PEEK_START;
  const tekkaAnt = computeAnticipation(frame, TEKKA_POP_FRAME, FPS, {
    windupFrames: 6,
    windupAmount: 10,
    squashAmount: 0.15,
  });
  const tekkaPopSquash = computeSquashStretch(frame, DRUM_HIT_FRAME, FPS, 0.17);
  const tekkaFollow = computeFollowThrough(frame, DRUM_HIT_FRAME, FPS, {
    amplitude: 9,
  });

  const tekkaSprintLeftT = interpolate(localSec, [53.8, 65.5], [0, 1], {
    easing: Easing.in(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tekkaReturnRightT = interpolate(localSec, [104.2, 107.0], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tekkaHoldPos = rahelaX + 165;
  const tekkaX =
    localSec < 53.8
      ? 1380 + tekkaAnt.offset
      : localSec < 104.2
        ? 1380 + (235 - 1380) * tekkaSprintLeftT
        : localSec < 107.0
          ? 235 + (tekkaHoldPos - 235) * tekkaReturnRightT
          : tekkaHoldPos;

  const tekkaSprintingLeft = localSec >= 53.8 && localSec < 65.5;
  const tekkaReturningRight = localSec >= 104.2 && localSec < 107.0;
  const tekkaFollowingLeft = localSec >= 112.0 && localSec < 123.5;

  const tekkaPose =
    tekkaSprintingLeft || tekkaReturningRight
      ? "sideRun"
      : tekkaFollowingLeft
        ? "sideWalk"
        : "front";
  const tekkaFlip = tekkaReturningRight ? false : true;
  const tekkaHasPot = localSec >= POT_SWAP_SEC;

  const tekkaNode = showTekka ? (
    <TekkaCharacter
      x={tekkaX}
      y={tekkaBaseY}
      flipX={tekkaFlip}
      pose={tekkaPose}
      walkPhase={
        tekkaSprintingLeft
          ? (frame - 53.8 * FPS) * 0.52
          : tekkaReturningRight
            ? (frame - 104.2 * FPS) * 0.45
            : tekkaFollowingLeft
              ? (frame - 112.0 * FPS) * 0.32
              : 0
      }
      animateOnTwos={tekkaSprintingLeft || tekkaReturningRight}
      holdingSweetPot={tekkaHasPot}
      expression={
        localSec >= TEKKA_PEEK_START && localSec <= TEKKA_SHOUT_END
          ? "shocked"
          : tekkaHasPot
            ? "relieved"
            : "gentle"
      }
      gesture={
        localSec >= TEKKA_POP_SEC && localSec < 53.8
          ? "armsOutPanic"
          : tekkaHasPot
            ? "handOnHeart"
            : "idle"
      }
      mouthOpen={tekkaMouth}
      squashX={
        frame >= DRUM_HIT_FRAME && frame < DRUM_HIT_FRAME + 16
          ? tekkaPopSquash.scaleX
          : tekkaAnt.squashX
      }
      squashY={
        frame >= DRUM_HIT_FRAME && frame < DRUM_HIT_FRAME + 16
          ? tekkaPopSquash.scaleY
          : tekkaAnt.squashY
      }
      followThroughLag={tekkaFollow}
      lookX={3}
      lookY={0}
      showShadow={true}
    />
  ) : null;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Morning Shikdar Courtyard & Gate Backdrop */}
          <ShikdarCourtyardBackdrop weatherMode="morning" />

          {/* 2. Living Ambient Layer (birds scatter on goat bleat & Tekka shout) */}
          <AmbientSceneLayer
            setting={AMBIENT_LAYER_MAP.scene2.setting}
            mood={AMBIENT_LAYER_MAP.scene2.mood}
            wind={AMBIENT_LAYER_MAP.scene2.wind}
            wallY={AMBIENT_LAYER_MAP.scene2.wallY}
            groundY={AMBIENT_LAYER_MAP.scene2.groundY}
            scatterAtFrames={[GOAT_BLEAT_FRAME, DRUM_HIT_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* 3. Courtyard Goat tethered to wooden stake */}
          <CourtyardGoat
            x={PROJECT14_COORDINATES.courtyardGoatPos.x}
            y={PROJECT14_COORDINATES.courtyardGoatPos.y}
            ropeToX={PROJECT14_COORDINATES.courtyardGoatStakePos.x}
            ropeToY={PROJECT14_COORDINATES.courtyardGoatStakePos.y}
            munching={goatMunching}
            startled={goatStartled}
            showShadow={true}
          />

          {/* Tekka renders behind group while scurrying to trailing spot */}
          {tekkaReturningRight && tekkaNode}

          {/* 4. Rahela Begum (rushes past to flank Alamgir's right at 1164) */}
          {showParents && (
            <RahelaCharacter
              x={rahelaX}
              y={rahelaBaseY + (rahelaRushing ? 0 : pullWalkBob)}
              flipX={false}
              pose={rahelaRushing ? "sideRun" : "front"}
              walkPhase={
                rahelaRushing ? (frame - PARENTS_RUSH_FRAME) * 0.44 : 0
              }
              animateOnTwos={rahelaRushing}
              expression={
                localSec >= RAHELA_WELCOME_START && localSec <= RAHELA_WELCOME_END
                  ? "relieved"
                  : "gentle"
              }
              gesture={
                alamgirGrabbed
                  ? "holdHandLeft"
                  : localSec >= RAHELA_WELCOME_START
                    ? "comfortReach"
                    : "idle"
              }
              mouthOpen={rahelaMouth}
              bodyLean={alamgirGrabbed ? -5 : 4}
              headTilt={-4}
              lookX={rahelaRushing ? 2 : -3}
              lookY={0}
              showShadow={true}
            />
          )}

          {/* 5. Alamgir (Honest Carpenter entering with white panjabi, sweet pot & tape) */}
          {showAlamgir && (
            <AlamgirCharacter
              x={alamgirX}
              y={alamgirBaseY + (alamgirWalkingIn || alamgirSteppingCenter ? 0 : pullWalkBob * 0.85)}
              flipX={alamgirFlip}
              pose={alamgirPose}
              walkPhase={
                alamgirWalkingIn
                  ? (frame - ALAMGIR_WALK_START * FPS) * 0.34
                  : alamgirSteppingCenter
                    ? (frame - 88.0 * FPS) * 0.28
                    : 0
              }
              holdingSweetPot={alamgirHasPot}
              tapeMode={alamgirWalkingIn ? "none" : "tuckedUnderArm"}
              expression={alamgirExpression}
              gesture={alamgirGesture}
              mouthOpen={alamgirMouth}
              sweatDrop={
                (alamgirGrabbed && localSec < ALAMGIR_AMAZED_START) ||
                (localSec >= ALAMGIR_CONFUSED_START &&
                  localSec <= ALAMGIR_CONFUSED_END)
              }
              squashX={squeakSquash.scaleX}
              squashY={squeakSquash.scaleY}
              headTilt={alamgirWinces ? 6 : alamgirGrabbed ? -4 : 0}
              bodyLean={alamgirWinces ? 4 : alamgirGrabbed ? 2 : 0}
              lookX={alamgirGrabbed ? -2 : 3}
              lookY={alamgirWinces ? 3 : 0}
              showShadow={true}
            />
          )}

          {/* 6. Makbul Shikdar (rushes out & flanks Alamgir's left at 860) */}
          {showParents && (
            <MakbulCharacter
              x={makbulX}
              y={makbulBaseY + (makbulRushing ? 0 : pullWalkBob)}
              flipX={false}
              pose={makbulRushing ? "sideRun" : "front"}
              walkPhase={
                makbulRushing ? (frame - PARENTS_RUSH_FRAME) * 0.44 : 0
              }
              animateOnTwos={makbulRushing}
              expression={
                localSec >= MAKBUL_POT_CMD_START && localSec <= MAKBUL_POT_CMD_END
                  ? "relieved"
                  : localSec >= MAKBUL_WELCOME_START
                    ? "gentle"
                    : "neutral"
              }
              gesture={
                alamgirGrabbed
                  ? "holdHandRight"
                  : localSec >= MAKBUL_WELCOME_START
                    ? "handOnHeart"
                    : "idle"
              }
              mouthOpen={makbulMouth}
              bodyLean={alamgirGrabbed ? 5 : 2}
              headTilt={4}
              lookX={3}
              lookY={0}
              showShadow={true}
            />
          )}

          {/* 7. Tekka (peeks at gate -> pops -> sprints left -> trails behind Rahela with sweet pot) */}
          {!tekkaReturningRight && tekkaNode}
        </svg>
      </CameraShotRig>

      {/* SpeedLines on Tekka's shock pop, sprint left & parents rushing out */}
      <SpeedLines
        startFrame={TEKKA_POP_FRAME}
        durationFrames={5}
        direction="radial"
        color="#fef08a"
        opacity={0.62}
      />
      <SpeedLines
        startFrame={DRUM_HIT_FRAME}
        durationFrames={8}
        direction="left"
        opacity={0.68}
      />
      <SpeedLines
        startFrame={PARENTS_RUSH_FRAME}
        durationFrames={8}
        direction="right"
        opacity={0.62}
      />

      <DustMotes count={16} color="#fef3c7" />
      <CinematicVignette strength={0.16} />
    </AbsoluteFill>
  );
};
