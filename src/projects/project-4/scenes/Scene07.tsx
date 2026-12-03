import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  MontuCharacter,
  MorjinaCharacter,
  groundYFor,
} from "../components/Cast";
import { AMBIENT_LOCATIONS, MontuHomeBackdrop } from "../components/Backdrops";
import {
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

function computeShotZoom(shots: CameraShot[], sec: number): number {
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

const s35End = SHOT_TIMES.S35.endSec - SCENE_TIMES.s7Start; // 7.20
const s36End = SHOT_TIMES.S36.endSec - SCENE_TIMES.s7Start; // 17.39
const s37End = SHOT_TIMES.S37.endSec - SCENE_TIMES.s7Start; // 20.09
const s38End = SHOT_TIMES.S38.endSec - SCENE_TIMES.s7Start; // 25.47

const S35_TITLE = ON_SCREEN_TITLES.find((t) => t.shotId === "S35");

const SHOTS: CameraShot[] = [
  // S35a: Wide establishing interior — Morjina on wooden piri, Montu enters quietly (0.00..3.75s)
  {
    startSec: 0,
    endSec: 3.75,
    fromZoom: 1.04,
    toZoom: 1.14,
    focusX: 840,
    focusY: 485,
  },
  // S35b: Medium two-shot — Montu answers quietly ("চাচা… আইজ ছুটি দিছে, মা।") (3.75..7.20s)
  {
    startSec: 3.75,
    endSec: s35End,
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 900,
    focusY: 475,
  },
  // S36a: Two-shot — Morjina gentle hope ("ভালো। কাইল বেতন দিলে চাল আনিস।") (7.20..10.75s)
  {
    startSec: s35End,
    endSec: 10.75,
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 760,
    focusY: 485,
  },
  // S36b: Frame clay stove + upside-down empty rice pot + Morjina ("হাঁড়ি তো খালি, বাপ।") (10.75..13.50s)
  {
    startSec: 10.75,
    endSec: 13.5,
    fromZoom: 1.44,
    toZoom: 1.56,
    focusX: 590,
    focusY: 530,
  },
  // S36c: Two-shot reaction — Montu stunned & trembling as Morjina reassures (13.50..17.39s)
  {
    startSec: 13.5,
    endSec: s36End,
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 915,
    focusY: 475,
  },
  // S37: Tight face close-up on Montu's silent trembling lip (17.39..20.09s)
  {
    startSec: s36End,
    endSec: s37End,
    fromZoom: 1.92,
    toZoom: 2.06,
    focusX: 1040,
    focusY: 468,
  },
  // S38a: Medium two-shot — Montu turns & walks out ("আমি একটু পুকুরপাড়ে যাই, মা।") (20.09..22.50s)
  {
    startSec: s37End,
    endSec: 22.5,
    fromZoom: 1.48,
    toZoom: 1.54,
    focusX: 920,
    focusY: 480,
  },
  // S38b: Pullback as Morjina watches worriedly ("কী হইছে রে তোর?") (22.50..25.47s)
  {
    startSec: 22.5,
    endSec: s38End,
    fromZoom: 1.38,
    toZoom: 1.12,
    focusX: 960,
    focusY: 480,
  },
];

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s7Start + localSec;

  const morjinaMouth = getCharacterMouth("morjina", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const zoom = computeShotZoom(SHOTS, localSec);

  const isS35 = localSec < s35End;
  const isS36 = localSec >= s35End && localSec < s36End;
  const isS37 = localSec >= s36End && localSec < s37End;
  const isS38 = localSec >= s37End;

  // Montu walks quietly from right (1380 -> 1040) in S35, stands at 1040 in S36-S37, walks out right in S38
  const s35WalkDone = localSec >= 2.1;
  const s35MontuX = interpolate(localSec, [0, 2.1], [1380, 1040], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s38MontuX = interpolate(localSec, [s37End, s38End], [1040, 1560], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const montuX = isS35 ? s35MontuX : isS38 ? s38MontuX : 1040;
  const montuY = groundYFor("montu", 695);
  const montuWalking = (isS35 && !s35WalkDone) || isS38;

  // Subtle shock flinch when Morjina mentions the empty rice pot ("হাঁড়ি তো খালি, বাপ।")
  const montuFlinchSquash = computeSquashStretch(
    frame,
    Math.round(11.2 * FPS),
    FPS,
    0.1
  );
  const montuStopFollow = computeFollowThrough(
    frame,
    Math.round(2.1 * FPS),
    FPS,
    { delayFrames: 3, amplitude: 5 }
  );

  let montuExpression: React.ComponentProps<typeof MontuCharacter>["expression"] =
    "ashamed";
  let montuHeadTilt = 8;
  let montuTears = false;
  let montuTremble = false;
  let montuSweat = false;
  if (isS35) {
    montuExpression = "ashamed";
    montuHeadTilt = 8;
  } else if (isS36) {
    const stunned = localSec >= 11.1;
    montuExpression = stunned ? "scared" : "sad";
    montuHeadTilt = stunned ? 3 : 8;
    montuTremble = stunned;
    montuSweat = stunned && localSec < 16.5;
  } else if (isS37) {
    montuExpression = "crying";
    montuHeadTilt = 10;
    montuTears = true;
    montuTremble = true;
  } else {
    montuExpression = "sad";
    montuHeadTilt = 8;
    montuTears = true;
  }

  // Morjina kneels squarely on the wooden piri (x=745, top y=672 -> kneel y=502) in S35-S37, stands worried in S38
  const morjinaX = 745;
  const morjinaY = isS38 ? groundYFor("morjina", 695) : 502;
  const morjinaStandSquash = computeSquashStretch(
    frame,
    Math.round(s37End * FPS),
    FPS,
    0.09
  );

  let morjinaFlip = false;
  let morjinaExpression: React.ComponentProps<typeof MorjinaCharacter>["expression"] =
    "gentle";
  let morjinaGesture: React.ComponentProps<typeof MorjinaCharacter>["gesture"] =
    "idle";
  let morjinaHeadTilt = 0;
  let morjinaBodyLean = 0;

  if (isS35) {
    morjinaExpression = localSec < 5.0 ? "gentle" : "sad";
    morjinaHeadTilt = localSec < 5.0 ? -2 : 4;
  } else if (isS36) {
    if (localSec < 10.75) {
      morjinaExpression = "gentle";
      morjinaGesture = "plead";
      morjinaHeadTilt = 2;
    } else if (localSec < 13.5) {
      // Turns toward upside-down empty rice pot (x=465) to gesture at it
      morjinaFlip = true;
      morjinaExpression = "sad";
      morjinaGesture = "plead";
      morjinaHeadTilt = 6;
    } else {
      morjinaFlip = false;
      morjinaExpression = "gentle";
      morjinaGesture = "plead";
      morjinaHeadTilt = 2;
    }
  } else if (isS37) {
    morjinaExpression = "sad";
    morjinaGesture = "idle";
    morjinaHeadTilt = 4;
  } else {
    morjinaExpression = "sad";
    morjinaGesture = localSec < 22.5 ? "handOnHeart" : "comfortReach";
    morjinaBodyLean = 3;
    morjinaHeadTilt = 4;
  }

  // Title pill ("সন্ধ্যা")
  const titleStartLocal = S35_TITLE
    ? S35_TITLE.startSec - SCENE_TIMES.s7Start
    : 0;
  const titleEndLocal = S35_TITLE
    ? S35_TITLE.endSec - SCENE_TIMES.s7Start
    : 2.4;
  const showTitle =
    Boolean(S35_TITLE) &&
    localSec >= titleStartLocal &&
    localSec <= titleEndLocal;
  const titlePop = spring({
    frame: Math.max(0, frame - Math.round(titleStartLocal * FPS)),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const titleOpacity = showTitle
    ? interpolate(
        localSec,
        [
          titleStartLocal,
          titleStartLocal + 0.25,
          titleEndLocal - 0.35,
          titleEndLocal,
        ],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <CameraShotRig shots={SHOTS} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <MontuHomeBackdrop />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG06}
            cameraZoom={zoom}
            fps={FPS}
          />

          <MorjinaCharacter
            x={morjinaX}
            y={morjinaY}
            pose={isS38 ? "front" : "kneel"}
            flip={morjinaFlip}
            lookX={3}
            expression={morjinaExpression}
            gesture={morjinaGesture}
            headTilt={morjinaHeadTilt}
            bodyLean={morjinaBodyLean}
            squashX={isS38 ? morjinaStandSquash.scaleX : 1}
            squashY={isS38 ? morjinaStandSquash.scaleY : 1}
            mouthOpen={morjinaMouth}
            rimLightColor="#fb923c"
            rimLightOpacity={0.28}
          />

          <MontuCharacter
            x={montuX}
            y={montuY}
            pose={montuWalking ? "sideWalk" : "front"}
            walkPhase={montuWalking ? frame * 0.24 : 0}
            flip={!isS38}
            lookX={3}
            lookY={isS37 ? 3 : 0}
            expression={montuExpression}
            gesture="idle"
            tears={montuTears}
            tremble={montuTremble}
            sweatDrop={montuSweat}
            headTilt={montuHeadTilt}
            followThroughLag={isS35 ? montuStopFollow : 0}
            squashX={isS36 ? montuFlinchSquash.scaleX : 1}
            squashY={isS36 ? montuFlinchSquash.scaleY : 1}
            mouthOpen={montuMouth}
            rimLightColor="#fb923c"
            rimLightOpacity={0.28}
          />
        </svg>
        <DustMotes count={14} color="#fed7aa" />
      </CameraShotRig>

      <FirelightPulse intensity={0.14} />
      <DramaticSpotlight
        xPct={42}
        yPct={52}
        color="rgba(251, 146, 60, 0.14)"
        darkness={0.42}
      />
      <CinematicVignette strength={0.38} />

      {showTitle && S35_TITLE && (
        <div
          style={{
            position: "absolute",
            top: 48,
            left: 64,
            opacity: titleOpacity,
            transform: `translateY(${((1 - titlePop) * -14).toFixed(1)}px) scale(${(0.92 + titlePop * 0.08).toFixed(3)})`,
            padding: "10px 28px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.84)",
            border: "2px solid rgba(251, 146, 60, 0.65)",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.55)",
            color: "#fef3c7",
            fontSize: 30,
            fontWeight: 700,
            fontFamily:
              '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
            pointerEvents: "none",
          }}
        >
          {S35_TITLE.text}
        </div>
      )}
    </div>
  );
};
