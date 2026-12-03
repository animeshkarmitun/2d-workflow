import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer, LampMoths } from "../../../components/AmbientLife";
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
import { DaduCharacter, HabibCharacter } from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  BambooCaneProp,
  BedroomNightBackdrop,
} from "../components/Backdrops";
import {
  FPS,
  getCharacterMouth,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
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

const s23End = SHOT_TIMES.S23.endSec - SCENE_TIMES.s4Start; // 4.55
const s24End = SHOT_TIMES.S24.endSec - SCENE_TIMES.s4Start; // 9.715
const s25End = SHOT_TIMES.S25.endSec - SCENE_TIMES.s4Start; // 15.135
const s26End = SHOT_TIMES.S26.endSec - SCENE_TIMES.s4Start; // 20.87
const s27End = SHOT_TIMES.S27.endSec - SCENE_TIMES.s4Start; // 25.42

const S23_TITLE = ON_SCREEN_TITLES.find((t) => t.shotId === "S23");

const SHOTS: CameraShot[] = [
  // S23: Night room establishing push on Habib seated on wooden chowki + Dadu entering (0.00..4.55s)
  {
    startSec: 0,
    endSec: s23End,
    fromZoom: 1.08,
    toZoom: 1.28,
    focusX: 685,
    focusY: 465,
  },
  // S24a: Two-shot — Habib waves defensively ("ভুলই তো করে, আব্বা!") (4.55..7.30s)
  {
    startSec: s23End,
    endSec: 7.3,
    fromZoom: 1.45,
    toZoom: 1.52,
    focusX: 675,
    focusY: 440,
  },
  // S24b: Dadu teases gently ("ছোটকালে তুইও হাঁড়ি ভাঙতি।"), Habib turns bashful (7.30..9.715s)
  {
    startSec: 7.3,
    endSec: s24End,
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 685,
    focusY: 435,
  },
  // S25a: Dadu sits beside Habib on the chowki ("তোর আব্বা যদি তোরে খালি বকতো…") (9.715..12.60s)
  {
    startSec: s24End,
    endSec: 12.6,
    fromZoom: 1.45,
    toZoom: 1.56,
    focusX: 695,
    focusY: 430,
  },
  // S25b: Slow emotional push ("তুই কি আইজ দোকান চালাইতে পারতি?") (12.60..15.135s)
  {
    startSec: 12.6,
    endSec: s25End,
    fromZoom: 1.56,
    toZoom: 1.65,
    focusX: 695,
    focusY: 425,
  },
  // S26a: Physical Contact Cue — Dadu rests hand on Habib's shoulder (15.135..18.00s)
  {
    startSec: s25End,
    endSec: 18.0,
    fromZoom: 1.55,
    toZoom: 1.66,
    focusX: 695,
    focusY: 425,
  },
  // S26b: Tighter emotional two-shot ("মিছা তারিফ না। সত্যি কথা।") (18.00..20.87s)
  {
    startSec: 18.0,
    endSec: s26End,
    fromZoom: 1.66,
    toZoom: 1.76,
    focusX: 705,
    focusY: 420,
  },
  // S27: Tight close-up on Habib looking toward the hurricane lantern (20.87..25.42s)
  {
    startSec: s26End,
    endSec: s27End,
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 760,
    focusY: 422,
  },
];

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;

  const daduMouth = getCharacterMouth("elder", globalSec);
  const habibMouth = getCharacterMouth("villain", globalSec);
  const zoom = computeShotZoom(SHOTS, localSec);

  const isS23 = localSec < s23End;
  const isS24 = localSec >= s23End && localSec < s24End;
  const isS25 = localSec >= s24End && localSec < s25End;
  const isS26 = localSec >= s25End && localSec < s26End;
  const isS27 = localSec >= s26End;

  // Chowki spans x: 230..870 with seat surface y ≈ 552..571.
  // Habib sits on the right side of the chowki (waist +74 at y=570 -> y=496, feet at y=670, head at y=422).
  const habibX = isS26 || isS27 ? 760 : 775;
  const habibY = 496;

  // Dadu enters on the floor in S23 (groundY=695 -> y=513), then sits beside Habib on the chowki in S25–S26
  const s23WalkDone = 1.65;
  const daduWalking = isS23 && localSec < s23WalkDone;
  const daduWalkX = interpolate(localSec, [0, s23WalkDone], [330, 560], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const daduSitSpring = spring({
    frame: Math.max(0, frame - Math.round(s24End * FPS)),
    fps: FPS,
    config: CARTOON_SPRINGS.gentleEmotion,
  });

  let daduX = 560;
  let daduY = 513;
  if (isS23) {
    daduX = daduWalking ? daduWalkX : 560;
    daduY = 513;
  } else if (isS24) {
    daduX = 565;
    daduY = 513;
  } else if (isS25) {
    daduX = 565 + daduSitSpring * (625 - 565);
    daduY = 513 - daduSitSpring * (513 - 498);
  } else if (isS26) {
    // 132px spacing (760 - 628) so comfortReach right hand rests cleanly on Habib's shoulder
    daduX = 628;
    daduY = 492;
  } else {
    daduX = 628;
    daduY = 492;
  }

  const daduHoldingCane = isS23 || isS24;
  const daduSquash = computeSquashStretch(
    frame,
    Math.round((s24End + 0.4) * FPS),
    FPS,
    0.08
  );
  const habibContactFollow = computeFollowThrough(
    frame,
    Math.round(s25End * FPS),
    FPS,
    { delayFrames: 4, amplitude: 3.5 }
  );

  // Habib acting states
  let habibExpression: React.ComponentProps<typeof HabibCharacter>["expression"] =
    "sad";
  let habibGesture: React.ComponentProps<typeof HabibCharacter>["gesture"] =
    "idle";
  let habibHeadTilt = 5;
  let habibBodyLean = 0;

  if (isS23) {
    habibExpression = "sad";
    habibGesture = "idle";
    habibHeadTilt = 5;
  } else if (isS24) {
    if (localSec < 7.3) {
      habibExpression = "angry";
      habibGesture = "waveOff";
      habibHeadTilt = -2;
      habibBodyLean = -4;
    } else {
      habibExpression = "ashamed";
      habibGesture = "idle";
      habibHeadTilt = 8;
      habibBodyLean = 2;
    }
  } else if (isS25) {
    habibExpression = "ashamed";
    habibGesture = "idle";
    habibHeadTilt = 6;
  } else if (isS26) {
    habibExpression = localSec < 18.4 ? "ashamed" : "sad";
    habibGesture = "idle";
    habibHeadTilt = 10;
  } else if (isS27) {
    habibExpression = localSec < 22.8 ? "sad" : "neutral";
    habibGesture = "idle";
    habibHeadTilt = 5;
  }

  // Because flip={true} mirrors CharacterRig horizontally, +lookX aims world-left (toward Dadu) and -lookX aims world-right (toward the hurricane lantern at x=1130)
  const habibLookX = isS27 ? -2 : 3;
  const habibLookY = isS27 ? -1 : 0;

  // Dadu acting states
  const daduGesture: React.ComponentProps<typeof DaduCharacter>["gesture"] =
    isS26
      ? "comfortReach"
      : isS25
        ? "handOnHeart"
        : "idle";
  const daduHeadTilt = isS24 ? -4 : isS26 ? 3 : 0;
  const daduBodyLean = isS26 ? 4 : 0;

  // Top-left title pill "রাইতে" (S23)
  const titleStartLocal = S23_TITLE
    ? S23_TITLE.startSec - SCENE_TIMES.s4Start
    : 0;
  const titleEndLocal = S23_TITLE
    ? S23_TITLE.endSec - SCENE_TIMES.s4Start
    : 2.2;
  const showTitle =
    Boolean(S23_TITLE) &&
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
          <BedroomNightBackdrop />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG03}
            cameraZoom={zoom}
            fps={FPS}
          />
          <LampMoths
            x={AMBIENT_LOCATIONS.BG03.lampPos.x}
            y={AMBIENT_LOCATIONS.BG03.lampPos.y}
            radius={42}
            count={5}
            opacity={zoom >= 1.65 ? 0.18 : 0.72}
          />

          {/* Cane leans beside the wooden chowki once Dadu sits down in S25–S27 */}
          {!daduHoldingCane && (
            <BambooCaneProp x={566} y={616} scale={0.95} rot={-14} />
          )}

          {/* Habib renders first so Dadu's shoulder hand in S26 rests visibly in front */}
          <HabibCharacter
            x={habibX}
            y={habibY}
            scale={1.0}
            flip={true}
            expression={habibExpression}
            gesture={habibGesture}
            headTilt={habibHeadTilt}
            bodyLean={habibBodyLean}
            followThroughLag={isS26 ? habibContactFollow : 0}
            lookX={habibLookX}
            lookY={habibLookY}
            mouthOpen={habibMouth}
            rimLightColor="#fbbf24"
            rimLightOpacity={0.38}
          />

          <DaduCharacter
            x={daduX}
            y={daduY}
            scale={1.0}
            pose={daduWalking ? "sideWalk" : "front"}
            walkPhase={daduWalking ? frame * 0.22 : 0}
            withCane={daduHoldingCane}
            expression="gentle"
            gesture={daduGesture}
            headTilt={daduHeadTilt}
            bodyLean={daduBodyLean}
            squashX={isS25 ? daduSquash.scaleX : 1}
            squashY={isS25 ? daduSquash.scaleY : 1}
            lookX={3}
            mouthOpen={daduMouth}
            rimLightColor="#fbbf24"
            rimLightOpacity={0.38}
          />
        </svg>
        <DustMotes count={16} color="#fde68a" />
      </CameraShotRig>

      {/* Subtle warm kerosene flicker around the hurricane lantern */}
      <FirelightPulse intensity={0.18} />
      <DramaticSpotlight
        xPct={54}
        yPct={38}
        color="rgba(253, 224, 71, 0.14)"
        darkness={0.44}
      />
      <CinematicVignette strength={0.42} />

      {/* Top-left scene time title pill ("রাইতে") */}
      {showTitle && S23_TITLE && (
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
            border: "2px solid rgba(251, 191, 36, 0.55)",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.55)",
            color: "#fef3c7",
            fontSize: 30,
            fontWeight: 700,
            fontFamily:
              '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
            pointerEvents: "none",
          }}
        >
          {S23_TITLE.text}
        </div>
      )}
    </div>
  );
};
