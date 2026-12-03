import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BabluCharacter,
  HabibCharacter,
  KalachanGoat,
  MasterCharacter,
  MontuCharacter,
  NupurCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  TeaStallBackdrop,
} from "../components/Backdrops";
import {
  BiscuitProp,
  CoinProp,
  SparkleStars,
  TeaCupProp,
} from "../components/Props";
import {
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  getKalachanMouth,
} from "../storyData";

const S11_START = SCENE_TIMES.s11Start;
const localOf = (globalSec: number) => Number((globalSec - S11_START).toFixed(3));

function getActiveShotZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / duration));
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * t;
}

const TitlePill: React.FC<{ globalSec: number }> = ({ globalSec }) => {
  const frame = useCurrentFrame();
  const active = ON_SCREEN_TITLES.find(
    (t) => globalSec >= t.startSec && globalSec < t.endSec
  );
  if (!active) return null;

  const enterFrame = Math.max(
    0,
    Math.round((active.startSec - S11_START) * FPS)
  );
  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(
    globalSec,
    [active.endSec - 0.35, active.endSec],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 44,
        left: 56,
        padding: "10px 26px",
        borderRadius: 999,
        backgroundColor: "rgba(15, 23, 42, 0.86)",
        border: "2.5px solid #fbbf24",
        boxShadow: "0 12px 30px rgba(2, 6, 23, 0.55)",
        color: "#fef3c7",
        fontSize: 30,
        fontWeight: 700,
        fontFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
        transform: `scale(${0.86 + pop * 0.14})`,
        opacity: Math.min(1, pop) * fadeOut,
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      {active.text}
    </div>
  );
};

// Impact frame constants (local to Scene 11)
const MASTER_LAUGH_SHAKE_FRAME = Math.round((427.3 - S11_START) * FPS);
const MILK_BOIL_PANIC_FRAME = Math.round((434.52 - S11_START) * FPS);

const SCENE11_SHOTS: CameraShot[] = [
  // S61: Morning stall — Habib waits nervously; Montu arrives shyly
  {
    startSec: localOf(SHOT_TIMES.S61.startSec),
    endSec: localOf(SHOT_TIMES.S61.startSec) + 3.2,
    fromZoom: 1.08,
    toZoom: 1.18,
    focusX: 880,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S61.startSec) + 3.2,
    endSec: localOf(SHOT_TIMES.S61.endSec),
    fromZoom: 1.44,
    toZoom: 1.52,
    focusX: 900,
    focusY: 495,
  },
  // S62: Habib walks to Montu (~160px apart), extends coin, bows & apologizes
  {
    startSec: localOf(SHOT_TIMES.S62.startSec),
    endSec: localOf(SHOT_TIMES.S62.startSec) + 4.4,
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 880,
    focusY: 490,
  },
  {
    startSec: localOf(SHOT_TIMES.S62.startSec) + 4.4,
    endSec: localOf(SHOT_TIMES.S62.startSec) + 8.6,
    fromZoom: 1.82,
    toZoom: 1.92,
    focusX: 955,
    focusY: 445,
  },
  {
    startSec: localOf(SHOT_TIMES.S62.startSec) + 8.6,
    endSec: localOf(SHOT_TIMES.S62.endSec),
    fromZoom: 1.76,
    toZoom: 1.84,
    focusX: 795,
    focusY: 495,
  },
  // S63: Silent happy jump close-up on Montu
  {
    startSec: localOf(SHOT_TIMES.S63.startSec),
    endSec: localOf(SHOT_TIMES.S63.endSec),
    fromZoom: 1.88,
    toZoom: 1.96,
    focusX: 800,
    focusY: 495,
  },
  // S64: Master orders tea; Montu remembers 1-spoon sugar
  {
    startSec: localOf(SHOT_TIMES.S64.startSec),
    endSec: localOf(SHOT_TIMES.S64.startSec) + 4.0,
    fromZoom: 1.16,
    toZoom: 1.25,
    focusX: 800,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S64.startSec) + 4.0,
    endSec: localOf(SHOT_TIMES.S64.endSec),
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 620,
    focusY: 485,
  },
  // S65: Habib moves beside Montu (~125px), hand on shoulder praising him
  {
    startSec: localOf(SHOT_TIMES.S65.startSec),
    endSec: localOf(SHOT_TIMES.S65.startSec) + 4.8,
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 840,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S65.startSec) + 4.8,
    endSec: localOf(SHOT_TIMES.S65.startSec) + 8.1,
    fromZoom: 1.75,
    toZoom: 1.85,
    focusX: 905,
    focusY: 452,
  },
  {
    startSec: localOf(SHOT_TIMES.S65.startSec) + 8.1,
    endSec: localOf(SHOT_TIMES.S65.endSec),
    fromZoom: 1.65,
    toZoom: 1.75,
    focusX: 480,
    focusY: 465,
  },
  // S66: Tight close-up on Montu ("আপনে… আমারে কইলেন?")
  {
    startSec: localOf(SHOT_TIMES.S66.startSec),
    endSec: localOf(SHOT_TIMES.S66.endSec),
    fromZoom: 1.9,
    toZoom: 1.98,
    focusX: 780,
    focusY: 495,
  },
  // S67: Pullback ("এক পয়সাও কাটুম না!")
  {
    startSec: localOf(SHOT_TIMES.S67.startSec),
    endSec: localOf(SHOT_TIMES.S67.startSec) + 3.6,
    fromZoom: 1.58,
    toZoom: 1.28,
    focusX: 820,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S67.startSec) + 3.6,
    endSec: localOf(SHOT_TIMES.S67.endSec),
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 840,
    focusY: 485,
  },
  // S68: Montu hands tea to Master -> Master laughs heartily
  {
    startSec: localOf(SHOT_TIMES.S68.startSec),
    endSec: localOf(SHOT_TIMES.S68.startSec) + 3.5,
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 555,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S68.startSec) + 3.5,
    endSec: localOf(SHOT_TIMES.S68.endSec),
    fromZoom: 1.8,
    toZoom: 1.9,
    focusX: 465,
    focusY: 465,
    shakeEvents: [
      {
        startFrame: MASTER_LAUGH_SHAKE_FRAME,
        durationFrames: 18,
        intensity: 6,
      },
    ],
  },
  // S69: Milk boils over! Habib raises gamcha reflexively
  {
    startSec: localOf(SHOT_TIMES.S69.startSec),
    endSec: localOf(SHOT_TIMES.S69.startSec) + 2.8,
    fromZoom: 1.15,
    toZoom: 1.26,
    focusX: 990,
    focusY: 490,
    handheldIntensity: 1.5,
  },
  {
    startSec: localOf(SHOT_TIMES.S69.startSec) + 2.8,
    endSec: localOf(SHOT_TIMES.S69.endSec),
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 1060,
    focusY: 470,
    shakeEvents: [
      {
        startFrame: MILK_BOIL_PANIC_FRAME,
        durationFrames: 12,
        intensity: 8,
      },
    ],
  },
  // S70: Tight close-up on Habib frozen mid-air with gamcha raised
  {
    startSec: localOf(SHOT_TIMES.S70.startSec),
    endSec: localOf(SHOT_TIMES.S70.endSec),
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 1100,
    focusY: 440,
  },
  // S71: Habib lowers gamcha & gently hands to Montu ("শিখতাছি, বাপ।")
  {
    startSec: localOf(SHOT_TIMES.S71.startSec),
    endSec: localOf(SHOT_TIMES.S71.startSec) + 4.4,
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 920,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S71.startSec) + 4.4,
    endSec: localOf(SHOT_TIMES.S71.endSec),
    fromZoom: 1.68,
    toZoom: 1.78,
    focusX: 900,
    focusY: 480,
  },
  // S72: 1 week later — Jar labels 'চিনি' / 'লবন'
  {
    startSec: localOf(SHOT_TIMES.S72.startSec),
    endSec: localOf(SHOT_TIMES.S72.startSec) + 3.9,
    fromZoom: 1.32,
    toZoom: 1.42,
    focusX: 790,
    focusY: 475,
  },
  {
    startSec: localOf(SHOT_TIMES.S72.startSec) + 3.9,
    endSec: localOf(SHOT_TIMES.S72.startSec) + 7.3,
    fromZoom: 1.24,
    toZoom: 1.34,
    focusX: 790,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S72.startSec) + 7.3,
    endSec: localOf(SHOT_TIMES.S72.endSec),
    fromZoom: 1.65,
    toZoom: 1.76,
    focusX: 540,
    focusY: 500,
  },
  // S73: Habib gives biscuit to Detective Kalachan Goat
  {
    startSec: localOf(SHOT_TIMES.S73.startSec),
    endSec: localOf(SHOT_TIMES.S73.startSec) + 4.2,
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 1035,
    focusY: 535,
  },
  {
    startSec: localOf(SHOT_TIMES.S73.startSec) + 4.2,
    endSec: localOf(SHOT_TIMES.S73.endSec),
    fromZoom: 1.62,
    toZoom: 1.72,
    focusX: 520,
    focusY: 475,
  },
  // S74: Master peers over lowered glasses at 'লবন' spelling; Nupur protests; both laugh
  {
    startSec: localOf(SHOT_TIMES.S74.startSec),
    endSec: localOf(SHOT_TIMES.S74.startSec) + 3.8,
    fromZoom: 1.78,
    toZoom: 1.88,
    focusX: 520,
    focusY: 465,
  },
  {
    startSec: localOf(SHOT_TIMES.S74.startSec) + 3.8,
    endSec: localOf(SHOT_TIMES.S74.startSec) + 6.9,
    fromZoom: 1.82,
    toZoom: 1.9,
    focusX: 780,
    focusY: 505,
  },
  {
    startSec: localOf(SHOT_TIMES.S74.startSec) + 6.9,
    endSec: localOf(SHOT_TIMES.S74.endSec),
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 640,
    focusY: 480,
  },
];

export const Scene11: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = S11_START + localSec;

  const zoom = getActiveShotZoom(SCENE11_SHOTS, localSec);

  const habibMouth = getCharacterMouth("habib", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const nupurMouth = getCharacterMouth("nupur", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);

  // Mutually exclusive shot blocks
  const isS61 = globalSec < SHOT_TIMES.S61.endSec;
  const isS62 =
    globalSec >= SHOT_TIMES.S62.startSec && globalSec < SHOT_TIMES.S62.endSec;
  const isS63 =
    globalSec >= SHOT_TIMES.S63.startSec && globalSec < SHOT_TIMES.S63.endSec;

  const isS64 =
    globalSec >= SHOT_TIMES.S64.startSec && globalSec < SHOT_TIMES.S64.endSec;
  const isS65 =
    globalSec >= SHOT_TIMES.S65.startSec && globalSec < SHOT_TIMES.S65.endSec;
  const isS66 =
    globalSec >= SHOT_TIMES.S66.startSec && globalSec < SHOT_TIMES.S66.endSec;
  const isS67 =
    globalSec >= SHOT_TIMES.S67.startSec && globalSec < SHOT_TIMES.S67.endSec;
  const isS68 =
    globalSec >= SHOT_TIMES.S68.startSec && globalSec < SHOT_TIMES.S68.endSec;

  const isS69 =
    globalSec >= SHOT_TIMES.S69.startSec && globalSec < SHOT_TIMES.S69.endSec;
  const isS70 =
    globalSec >= SHOT_TIMES.S70.startSec && globalSec < SHOT_TIMES.S70.endSec;
  const isS71 =
    globalSec >= SHOT_TIMES.S71.startSec && globalSec < SHOT_TIMES.S71.endSec;

  const isS72 =
    globalSec >= SHOT_TIMES.S72.startSec && globalSec < SHOT_TIMES.S72.endSec;
  const isS73 =
    globalSec >= SHOT_TIMES.S73.startSec && globalSec < SHOT_TIMES.S73.endSec;
  const isS74 = globalSec >= SHOT_TIMES.S74.startSec;

  // Backdrop state flags
  const isCleanPhase = isS72 || isS73 || isS74;
  const isMorningWarm = isS61 || isS62 || isS63;
  const isMilkBoiling = isS69 || isS70;

  // S61 Montu walking from 520 -> 790 (stops 170px from Habib's S62 spot)
  const s61MontuWalkT = interpolate(localSec, [2.2, 4.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s61MontuX = interpolate(s61MontuWalkT, [0, 1], [520, 795]);
  const s61MontuWalking = localSec >= 2.2 && localSec < 4.4;

  // S62 Habib walks from 1180 -> 960 (~165px from Montu at 795)
  const s62Local = globalSec - SHOT_TIMES.S62.startSec;
  const s62HabibWalkT = interpolate(s62Local, [0, 1.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s62HabibX = interpolate(s62HabibWalkT, [0, 1], [1180, 960]);
  const s62HabibWalking = s62Local < 1.4;
  const s62ApologyBeat = s62Local >= 4.4;

  // S63 Montu happy jump
  const s63ActionFrame = Math.round(
    (SHOT_TIMES.S63.startSec + 0.45 - S11_START) * FPS
  );
  const s63LandFrame = s63ActionFrame + 14;
  const s63Ant = computeAnticipation(frame, s63ActionFrame, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.16,
  });
  const s63Sq = computeSquashStretch(frame, s63LandFrame, FPS, 0.14);
  const s63Follow = computeFollowThrough(frame, s63ActionFrame, FPS, {
    delayFrames: 3,
    amplitude: 5,
  });
  const s63JumpY =
    frame >= s63ActionFrame && frame < s63LandFrame
      ? Math.sin(
          ((frame - s63ActionFrame) / (s63LandFrame - s63ActionFrame)) * Math.PI
        ) * -46
      : 0;
  const s63SquashX =
    frame >= s63LandFrame ? s63Sq.scaleX : s63Ant.squashX;
  const s63SquashY =
    frame >= s63LandFrame ? s63Sq.scaleY : s63Ant.squashY;

  // S65 Habib walks from 1160 -> 905 (~125px from Montu at 780)
  const s65Local = globalSec - SHOT_TIMES.S65.startSec;
  const s65HabibWalkT = interpolate(s65Local, [0, 1.3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s65HabibX = interpolate(s65HabibWalkT, [0, 1], [1160, 905]);
  const s65HabibWalking = s65Local < 1.3;
  const s65MasterSpeaking = globalSec >= 411.5;

  // S68 Montu hands cup to Master -> Master laughs
  const s68Local = globalSec - SHOT_TIMES.S68.startSec;
  const s68MasterHasCup = s68Local >= 2.2;
  const s68MasterLaughing = globalSec >= 427.0;

  // S70 realization shift midway through frozen gamcha beat
  const s70Local = globalSec - SHOT_TIMES.S70.startSec;
  const s70Realized = s70Local >= 1.1;

  // S71 Habib steps to 980 handing gamcha gently toward Montu
  const s71Local = globalSec - SHOT_TIMES.S71.startSec;
  const s71StepT = interpolate(s71Local, [0, 1.1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s71HabibX = interpolate(s71StepT, [0, 1], [1100, 975]);
  const s71MontuRelieved = globalSec >= 443.4;

  // S74 Master lowered-glasses joke -> Nupur protest -> mutual laugh
  const s74LaughBeat = globalSec >= 471.2;
  const s74NupurProtest = globalSec >= 468.3 && globalSec < 471.4;

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0f172a",
      }}
    >
      <CameraShotRig shots={SCENE11_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <TeaStallBackdrop
            lighting={isMorningWarm ? "morningWarm" : "morning"}
            cleanStall={isCleanPhase}
            cupsOnShelf={isCleanPhase ? 6 : 5}
            showDentedMugOnShelf={true}
            jarLabels={isCleanPhase}
            showCashbox={true}
            milkBoiling={isMilkBoiling}
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG01_day}
            mood={isMilkBoiling ? "tense" : "hopeful"}
            scatterAtFrames={[MILK_BOIL_PANIC_FRAME, MASTER_LAUGH_SHAKE_FRAME]}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* S61: Habib waits nervously; Montu arrives shyly */}
          {isS61 && (
            <g>
              <MontuCharacter
                x={s61MontuX}
                y={groundYFor("montu", 695)}
                pose={s61MontuWalking ? "sideWalk" : "front"}
                walkPhase={s61MontuWalking ? frame * 0.22 : 0}
                lookX={3}
                expression="ashamed"
                headTilt={8}
                gesture="idle"
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={1180}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression={s61MontuWalking ? "sad" : "gentle"}
                gesture="handOnHeart"
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S62: Habib walks to Montu (~165px), extends 8-anna coin, bows & apologizes */}
          {isS62 && (
            <g>
              <MontuCharacter
                x={795}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression={s62ApologyBeat ? "gentle" : "ashamed"}
                gesture={s62Local >= 8.6 ? "plead" : "idle"}
                headTilt={s62ApologyBeat ? -3 : 7}
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={s62HabibX}
                y={groundYFor("habib", 695)}
                flip={true}
                pose={s62HabibWalking ? "sideWalk" : "front"}
                walkPhase={s62HabibWalking ? frame * 0.24 : 0}
                lookX={3}
                expression={s62ApologyBeat ? "gentle" : "ashamed"}
                gesture={s62HabibWalking ? "idle" : "comfortReach"}
                headTilt={s62ApologyBeat ? 6 : 3}
                bodyLean={s62ApologyBeat ? 4 : 0}
                mouthOpen={habibMouth}
              />
              {!s62HabibWalking && (
                <CoinProp
                  x={s62HabibX - 102}
                  y={groundYFor("habib", 695) + 15}
                  scale={0.85}
                  sparkling={true}
                />
              )}
            </g>
          )}

          {/* S63: Montu silent happy jump with sparkles */}
          {isS63 && (
            <g>
              <MontuCharacter
                x={795}
                y={groundYFor("montu", 695) + s63JumpY - Math.max(0, s63Ant.offset)}
                lookX={3}
                expression="relieved"
                gesture="armsOutPanic"
                squashX={s63SquashX}
                squashY={s63SquashY}
                followThroughLag={s63Follow}
              />
              <HabibCharacter
                x={960}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
              />
              {frame >= s63ActionFrame && (
                <SparkleStars
                  positions={[
                    { x: 745, y: 475, scale: 0.95, phase: 0.2 },
                    { x: 845, y: 485, scale: 0.85, phase: 1.4 },
                  ]}
                />
              )}
            </g>
          )}

          {/* S64: Master orders tea; Montu recalls 1-spoon sugar */}
          {isS64 && (
            <g>
              <MasterCharacter
                x={460}
                y={groundYFor("master", 695)}
                withUmbrella={true}
                lookX={3}
                expression={globalSec >= 401.3 ? "relieved" : "gentle"}
                gesture={globalSec >= 401.3 ? "comfortReach" : "idle"}
                mouthOpen={masterMouth}
              />
              <MontuCharacter
                x={780}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="plead"
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={1160}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S65: Habib steps beside Montu (~125px) & places hand on shoulder */}
          {isS65 && (
            <g>
              <MasterCharacter
                x={460}
                y={groundYFor("master", 695)}
                withUmbrella={true}
                lookX={3}
                expression="relieved"
                gesture={s65MasterSpeaking ? "handOnHeart" : "idle"}
                mouthOpen={masterMouth}
              />
              <MontuCharacter
                x={780}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={s65MasterSpeaking ? 3 : -3}
                expression={s65Local >= 2.2 ? "relieved" : "shocked"}
                gesture="idle"
                headTilt={s65Local >= 2.2 ? -4 : 0}
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={s65HabibX}
                y={groundYFor("habib", 695)}
                flip={true}
                pose={s65HabibWalking ? "sideWalk" : "front"}
                walkPhase={s65HabibWalking ? frame * 0.24 : 0}
                lookX={3}
                expression="gentle"
                gesture={s65HabibWalking ? "idle" : "comfortReach"}
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S66: Tight close-up on Montu ("আপনে… আমারে কইলেন?") */}
          {isS66 && (
            <g>
              <MasterCharacter
                x={460}
                y={groundYFor("master", 695)}
                withUmbrella={true}
                lookX={3}
                expression="relieved"
              />
              <MontuCharacter
                x={780}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={-3}
                expression={localSec - localOf(SHOT_TIMES.S66.startSec) >= 1.2 ? "relieved" : "shocked"}
                gesture="handOnHeart"
                tears={true}
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={905}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
              />
            </g>
          )}

          {/* S67: Pullback ("এক পয়সাও কাটুম না!") */}
          {isS67 && (
            <g>
              <MasterCharacter
                x={460}
                y={groundYFor("master", 695)}
                withUmbrella={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
              />
              <MontuCharacter
                x={780}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={-3}
                expression="relieved"
                gesture="plead"
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={905}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                mouthOpen={habibMouth}
              />
              <SparkleStars
                positions={[
                  { x: 740, y: 495, scale: 0.8, phase: 0.4 },
                  { x: 820, y: 485, scale: 0.75, phase: 1.5 },
                ]}
              />
            </g>
          )}

          {/* S68: Montu hands steaming tea to Master; Master laughs heartily */}
          {isS68 && (
            <g>
              <MasterCharacter
                x={460}
                y={groundYFor("master", 695)}
                withUmbrella={true}
                lookX={3}
                expression={s68MasterLaughing ? "relieved" : "gentle"}
                gesture="comfortReach"
                headTilt={s68MasterLaughing ? -8 : 0}
                mouthOpen={masterMouth}
              />
              <MontuCharacter
                x={645}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture={s68MasterHasCup ? "handOnHeart" : "comfortReach"}
                mouthOpen={montuMouth}
              />
              <TeaCupProp
                x={s68MasterHasCup ? 564 : 560}
                y={s68MasterHasCup ? groundYFor("master", 695) + 15 : groundYFor("montu", 695) + 12}
                scale={0.95}
                hasTea={true}
                steam={true}
                heldByHand={s68MasterHasCup ? "right" : "left"}
              />
              <HabibCharacter
                x={1080}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
              />
            </g>
          )}

          {/* S69: Milk boils over! Habib raises gamcha reflexively */}
          {isS69 && (
            <g>
              <MasterCharacter
                x={460}
                y={groundYFor("master", 695)}
                withUmbrella={true}
                lookX={3}
                expression="shocked"
                gesture="idle"
              />
              <MontuCharacter
                x={780}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="scared"
                gesture="armsOutPanic"
                sweatDrop={true}
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={1100}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                gamchaMode="raisedSnap"
                gesture="waveOff"
                expression="angry"
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S70: Tight close-up on Habib frozen mid-air with gamcha raised -> realization */}
          {isS70 && (
            <g>
              <MontuCharacter
                x={780}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="scared"
                gesture="armsOutPanic"
              />
              <HabibCharacter
                x={1100}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                gamchaMode="raisedSnap"
                gesture="waveOff"
                expression={s70Realized ? "gentle" : "shocked"}
                headTilt={s70Realized ? 5 : 0}
              />
            </g>
          )}

          {/* S71: Habib lowers gamcha & gently hands toward Montu */}
          {isS71 && (
            <g>
              <MontuCharacter
                x={800}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression={s71MontuRelieved ? "relieved" : "shocked"}
                gesture={s71MontuRelieved ? "handOnHeart" : "idle"}
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={s71HabibX}
                y={groundYFor("habib", 695)}
                flip={true}
                pose={s71Local < 1.1 ? "sideWalk" : "front"}
                walkPhase={s71Local < 1.1 ? frame * 0.22 : 0}
                lookX={3}
                gamchaMode="inHand"
                gesture="comfortReach"
                expression="relieved"
                headTilt={4}
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S72: 1 week later — Jar labels 'চিনি' / 'লবন' */}
          {isS72 && (
            <g>
              <NupurCharacter
                x={495}
                y={groundYFor("nupur", 695)}
                missingRightRibbon={true}
                lookX={3}
                expression="relieved"
                gesture="plead"
                mouthOpen={nupurMouth}
              />
              <BabluCharacter
                x={610}
                y={groundYFor("bablu", 695)}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                mouthOpen={babluMouth}
              />
              <HabibCharacter
                x={1040}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                mouthOpen={habibMouth}
              />
              <SparkleStars
                positions={[
                  { x: 706, y: 465, scale: 0.72, phase: 0.1 },
                  { x: 783, y: 465, scale: 0.72, phase: 1.3 },
                ]}
              />
            </g>
          )}

          {/* S73: Habib rewards Detective Kalachan Goat with a biscuit */}
          {isS73 && (
            <g>
              <MasterCharacter
                x={460}
                y={groundYFor("master", 695)}
                withUmbrella={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
                mouthOpen={masterMouth}
              />
              <NupurCharacter
                x={630}
                y={groundYFor("nupur", 695)}
                missingRightRibbon={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
              />
              <BabluCharacter
                x={765}
                y={groundYFor("bablu", 695)}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
              />
              <KalachanGoat
                x={960}
                y={groundYFor("kalachan", 695)}
                flip={false}
                pose="stand"
                expression="happy"
                mouthOpen={kalachanMouth}
              />
              <HabibCharacter
                x={1160}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                bodyLean={4}
                mouthOpen={habibMouth}
              />
              <BiscuitProp
                x={1054}
                y={groundYFor("habib", 695) + 22}
                scale={1.05}
                count={1}
              />
            </g>
          )}

          {/* S74: Master peers over lowered glasses at 'লবন' spelling; Nupur protests; laugh */}
          {isS74 && (
            <g>
              <MasterCharacter
                x={480}
                y={groundYFor("master", 695)}
                withUmbrella={true}
                glassesLowered={!s74LaughBeat}
                lookX={3}
                expression={s74LaughBeat ? "relieved" : "neutral"}
                gesture={s74LaughBeat ? "handOnHeart" : "waveOff"}
                headTilt={s74LaughBeat ? -5 : 4}
                mouthOpen={masterMouth}
              />
              <NupurCharacter
                x={780}
                y={groundYFor("nupur", 695)}
                missingRightRibbon={true}
                flip={true}
                lookX={3}
                expression={s74NupurProtest ? "angry" : "relieved"}
                gesture={s74NupurProtest ? "plead" : "idle"}
                bodyLean={s74NupurProtest ? 4 : 0}
                mouthOpen={nupurMouth}
              />
              <BabluCharacter
                x={960}
                y={groundYFor("bablu", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture={s74LaughBeat ? "handOnHeart" : "idle"}
                headTilt={s74LaughBeat ? -4 : 0}
                bodyLean={s74LaughBeat ? -3 : 0}
              />
              <HabibCharacter
                x={1160}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
              />
            </g>
          )}
        </svg>

        <DustMotes count={18} color="#fef3c7" />
        {frame >= s63ActionFrame && frame < s63ActionFrame + 6 && (
          <SpeedLines
            startFrame={s63ActionFrame}
            durationFrames={5}
            direction="radial"
            color="#fef08a"
            opacity={0.5}
          />
        )}
      </CameraShotRig>

      <CinematicVignette strength={0.28} />
      <TitlePill globalSec={globalSec} />
    </div>
  );
};
