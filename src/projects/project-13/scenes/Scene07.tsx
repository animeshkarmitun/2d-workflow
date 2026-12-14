import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { FlyingBirds } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  RainOverlay,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  PROJECT13_COORDINATES,
  WetAvenueOutroBackdrop,
} from "../components/Backdrops";
import { AkashCharacter, BhaluDog, groundYFor } from "../components/Cast";
import {
  END_CARD_TEXT,
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
  seg,
} from "../storyData";

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const s7Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s7Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s7Start).toFixed(3)),
  ...extra,
});

// Key scene-local timings
const STAND_TALL_SEC = Number(
  (seg(81).startSec - SCENE_TIMES.s7Start).toFixed(3)
); // ~17.245s
const STAND_TALL_FRAME = Math.round(STAND_TALL_SEC * FPS);

const WALK_START_SEC = Number(
  (seg(82).startSec - SCENE_TIMES.s7Start).toFixed(3)
); // ~23.995s

const PET_CONTACT_START_SEC = Number(
  (seg(84).startSec - SCENE_TIMES.s7Start).toFixed(3)
); // ~45.205s
const PET_CONTACT_FRAME = Math.round(PET_CONTACT_START_SEC * FPS);
const HORIZON_WALK_START_SEC = PET_CONTACT_START_SEC + 3.4; // ~48.605s

const END_FADE_START_SEC = Number(
  (SHOT_TIMES.S185.startSec - SCENE_TIMES.s7Start - 0.3).toFixed(3)
); // ~67.565s (~9.2s before 76.775s end)
const END_CARD_START_SEC = END_FADE_START_SEC + 1.1; // ~68.665s
const END_CARD_START_FRAME = Math.round(END_CARD_START_SEC * FPS);

// All 18 shots of Scene 7 (S169..S186) — max <= 5.4s per shot
const SCENE7_SHOTS: CameraShot[] = [
  // seg 80: pre-dawn stillness, mirror-like wet avenue
  s7Shot("S169", { fromZoom: 1.02, toZoom: 1.12, focusX: 920, focusY: 495 }),
  s7Shot("S170", { fromZoom: 1.38, toZoom: 1.48, focusX: 915, focusY: 530 }),
  s7Shot("S171", { fromZoom: 1.62, toZoom: 1.72, focusX: 915, focusY: 580 }),
  s7Shot("S172", { fromZoom: 1.88, toZoom: 1.98, focusX: 860, focusY: 455 }),
  // seg 81: Akash stands tall, squares shoulders, no fear left
  s7Shot("S173", { fromZoom: 1.48, toZoom: 1.56, focusX: 900, focusY: 520 }),
  s7Shot("S174", { fromZoom: 1.78, toZoom: 1.88, focusX: 965, focusY: 615 }),
  // seg 82: Akash walks forward firmly, Bhalu trotting joyfully alongside
  s7Shot("S175", { fromZoom: 1.45, toZoom: 1.54, focusX: 950, focusY: 540 }),
  s7Shot("S176", { fromZoom: 1.58, toZoom: 1.68, focusX: 1040, focusY: 560 }),
  // seg 83: "চল ভালু... ঘরে চল। আমরা দুজনেই দুজনের পৃথিবী!"
  s7Shot("S177", { fromZoom: 1.88, toZoom: 1.98, focusX: 1020, focusY: 465 }),
  s7Shot("S178", { fromZoom: 1.46, toZoom: 1.55, focusX: 1065, focusY: 545 }),
  s7Shot("S179", { fromZoom: 1.75, toZoom: 1.85, focusX: 1050, focusY: 530 }),
  // seg 84: gentle head-pat contact beat -> slow horizon walk begins
  s7Shot("S180", { fromZoom: 1.58, toZoom: 1.68, focusX: 1065, focusY: 560 }),
  s7Shot("S181", { fromZoom: 1.35, toZoom: 1.24, focusX: 980, focusY: 515 }),
  // seg 85 + tail: sweeping wide crane pull-back into glowing dawn + Moral End Card
  s7Shot("S182", { fromZoom: 1.24, toZoom: 1.15, focusX: 960, focusY: 505 }),
  s7Shot("S183", { fromZoom: 1.15, toZoom: 1.07, focusX: 960, focusY: 500 }),
  s7Shot("S184", { fromZoom: 1.07, toZoom: 1.0, focusX: 960, focusY: 495 }),
  s7Shot("S185", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 490 }),
  s7Shot("S186", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 490 }),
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

const MoralEndCardOverlay: React.FC<{ startFrame: number }> = ({
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, frame - startFrame);

  const cardPop = spring({
    frame: rel,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const textReveal = interpolate(rel, [8, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgePop = spring({
    frame: Math.max(0, rel - 16),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 110, // Clears y = 780 subtitle zone
        fontFamily: FONT_STACK,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          padding: "46px 72px",
          borderRadius: 32,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.94), rgba(30, 58, 138, 0.88))",
          border: "4px solid #fbbf24",
          boxShadow: "0 28px 68px rgba(2, 6, 23, 0.85)",
          textAlign: "center",
          transform: `scale(${0.86 + cardPop * 0.14})`,
          opacity: Math.min(1, cardPop * 1.25),
        }}
      >
        <div
          style={{
            fontSize: 58,
            fontWeight: 700,
            color: "#fbbf24",
            letterSpacing: "0.01em",
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            color: "#fde68a",
            marginTop: 6,
            marginBottom: 22,
            opacity: textReveal,
          }}
        >
          {STORY_SUBTITLE}
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            color: "#fef9c3",
            lineHeight: 1.54,
            marginBottom: 32,
            opacity: textReveal,
            transform: `translateY(${(1 - textReveal) * 14}px)`,
          }}
        >
          {END_CARD_TEXT}
        </div>
        <div
          style={{
            display: "inline-block",
            padding: "11px 56px",
            borderRadius: 999,
            backgroundColor: "#fbbf24",
            color: "#0f172a",
            fontSize: 30,
            fontWeight: 700,
            border: "3px solid #fef3c7",
            transform: `scale(${0.75 + badgePop * 0.25})`,
            opacity: Math.min(1, badgePop * 1.3),
          }}
        >
          সমাপ্ত
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s7Start + localSec;
  const currentZoom = getActiveZoom(SCENE7_SHOTS, localSec);

  const akashMouth = getCharacterMouth("akash", globalSec);

  // Phase 1: Standing still in peaceful pre-dawn (0..WALK_START_SEC)
  // Phase 2: Walking side-by-side forward-right (WALK_START_SEC..PET_CONTACT_START_SEC)
  // Phase 3: Gentle head-pat contact beat (PET_CONTACT_START_SEC..HORIZON_WALK_START_SEC)
  // Phase 4: Walking together toward glowing dawn horizon, shrinking 1.0 -> 0.56 (HORIZON_WALK_START_SEC..end)
  const isStandingStill = localSec < WALK_START_SEC;
  const isWalkingRight =
    localSec >= WALK_START_SEC && localSec < PET_CONTACT_START_SEC;
  const isPettingBeat =
    localSec >= PET_CONTACT_START_SEC && localSec < HORIZON_WALK_START_SEC;
  const isHorizonWalk = localSec >= HORIZON_WALK_START_SEC;

  const horizonProgress = isHorizonWalk
    ? interpolate(localSec, [HORIZON_WALK_START_SEC, 68.5], [0, 1], {
        easing: Easing.inOut(Easing.quad),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const actorScale = isHorizonWalk
    ? interpolate(horizonProgress, [0, 1], [1.0, 0.56])
    : 1.0;

  const groundY = isHorizonWalk
    ? interpolate(
        horizonProgress,
        [0, 1],
        [PROJECT13_COORDINATES.groundY, 558]
      )
    : PROJECT13_COORDINATES.groundY;

  const akashX = isStandingStill
    ? 860
    : isWalkingRight
      ? interpolate(localSec, [WALK_START_SEC, PET_CONTACT_START_SEC], [860, 1020], {
          easing: Easing.inOut(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : isPettingBeat
        ? 1040
        : interpolate(horizonProgress, [0, 1], [1040, 938]);

  const bhaluX = isStandingStill
    ? 970
    : isWalkingRight
      ? interpolate(localSec, [WALK_START_SEC, PET_CONTACT_START_SEC], [970, 1130], {
          easing: Easing.inOut(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : isPettingBeat
        ? interpolate(
            localSec,
            [PET_CONTACT_START_SEC, PET_CONTACT_START_SEC + 0.5],
            [1130, 1118],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : interpolate(horizonProgress, [0, 1], [1118, 998]);

  const akashY = groundYFor("akash", groundY, actorScale);

  const standTallSquash = computeSquashStretch(
    frame,
    STAND_TALL_FRAME,
    FPS,
    0.08
  );
  const standTallFollow = computeFollowThrough(frame, STAND_TALL_FRAME, FPS, {
    amplitude: 3,
  });
  const petSquash = computeSquashStretch(frame, PET_CONTACT_FRAME, FPS, 0.09);

  const akashPose = isPettingBeat
    ? "kneel"
    : isWalkingRight || isHorizonWalk
      ? "sideWalk"
      : "front";
  const akashWalkPhase = isWalkingRight
    ? frame * 0.22
    : isHorizonWalk
      ? (localSec - HORIZON_WALK_START_SEC) * 4.8
      : 0;

  const akashGesture = isStandingStill
    ? localSec < STAND_TALL_SEC
      ? "handOnHeart"
      : "idle"
    : isPettingBeat
      ? "holdHandRight"
      : "idle";

  const akashExpression = isStandingStill ? "relieved" : "gentle";

  const bhaluPose = isStandingStill || isPettingBeat ? "sit" : "walk";
  const bhaluDirection: 1 | -1 =
    isStandingStill || isPettingBeat || isHorizonWalk ? -1 : 1;

  // Light lingering mist fading away smoothly as dawn breaks
  const mistOpacity = interpolate(localSec, [0, 22.0], [0.16, 0.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Warm dark overlay fade before Moral End Card
  const endFadeOpacity =
    localSec >= END_FADE_START_SEC
      ? interpolate(
          localSec,
          [END_FADE_START_SEC, END_FADE_START_SEC + 1.5],
          [0, 0.88],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE7_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Wide pre-dawn wet avenue receding to glowing horizon */}
          <WetAvenueOutroBackdrop />

          {/* Distant dawn birds gliding peacefully across the sky */}
          {currentZoom < 1.6 && (
            <FlyingBirds
              count={4}
              y={170}
              startX={-80}
              endX={2020}
              variant="flock"
              scale={0.82}
              opacity={0.48}
              durationFrames={900}
              fps={FPS}
            />
          )}

          {/* Akash: dried/neatened look, standing tall -> walking alongside Bhalu -> horizon walk */}
          <AkashCharacter
            x={akashX}
            y={akashY}
            scale={actorScale}
            flip={isHorizonWalk}
            pose={akashPose}
            walkPhase={akashWalkPhase}
            isWet={false}
            hasTie={true}
            tieLoosened={true}
            expression={akashExpression}
            gesture={akashGesture}
            headTilt={isPettingBeat ? 9 : 0}
            bodyLean={isPettingBeat ? 14 : 0}
            lookX={2}
            lookY={isWalkingRight || isPettingBeat ? 2 : 1}
            squashX={
              isPettingBeat ? petSquash.scaleX : standTallSquash.scaleX
            }
            squashY={
              isPettingBeat ? petSquash.scaleY : standTallSquash.scaleY
            }
            followThroughLag={standTallFollow}
            rimLightColor="#fde68a"
            rimLightOpacity={0.34}
            mouthOpen={akashMouth}
          />

          {/* Bhalu: sitting loyally -> trotting joyfully beside Akash -> horizon walk */}
          <BhaluDog
            x={bhaluX}
            y={groundY}
            scale={actorScale}
            direction={bhaluDirection}
            pose={bhaluPose}
            mood="happy"
            isThin={false}
            isWet={false}
            wagSpeed={isStandingStill ? 1.3 : 1.6}
          />
        </svg>

        {/* Subtle lingering pre-dawn mist fading out */}
        {mistOpacity > 0.01 && (
          <RainOverlay intensity={16} windAngleDeg={6} opacity={mistOpacity} />
        )}

        {/* Golden dust motes catching warm streetlight & dawn reflections */}
        <DustMotes count={26} color="#fef08a" />

        <DramaticSpotlight
          xPct={50}
          yPct={48}
          color="rgba(254, 240, 138, 0.2)"
          darkness={0.14}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.22} />

      {/* Warm dark overlay fade before Moral End Card */}
      {endFadeOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(2, 6, 23, 0.88)",
            opacity: endFadeOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Moral End Card in Hind Siliguri */}
      {localSec >= END_CARD_START_SEC && (
        <MoralEndCardOverlay startFrame={END_CARD_START_FRAME} />
      )}
    </AbsoluteFill>
  );
};
