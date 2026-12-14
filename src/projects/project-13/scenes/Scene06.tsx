import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  Fireflies,
  LampMoths,
  SteamWisps,
} from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  PuddleRipples,
  RainOverlay,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  type CameraShot,
} from "../../../components/CameraRig";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BreadLoafProp,
  FlyoverRainBackdrop,
  PROJECT13_COORDINATES,
} from "../components/Backdrops";
import { AkashCharacter, BhaluDog, groundYFor } from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const OUTLINE = "#0f172a";

const s6Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s6Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s6Start).toFixed(3)),
  ...extra,
});

// Key scene-local seconds & frames
const BHALU_RETURN_START_SEC = Number(
  (seg(70).startSec - SCENE_TIMES.s6Start).toFixed(3)
); // ~11.805s
const BHALU_RETURN_FRAME = Math.round(BHALU_RETURN_START_SEC * FPS);

const BHALU_ARRIVE_SEC = Number(
  (seg(71).endSec - 0.6 - SCENE_TIMES.s6Start).toFixed(3)
); // ~30.675s

const BREAD_THUD_SEC = Number(
  (seg(72).startSec + 0.1 - SCENE_TIMES.s6Start).toFixed(3)
); // ~31.725s
const BREAD_THUD_FRAME = Math.round(BREAD_THUD_SEC * FPS);

const FLUTE_WARMTH_SEC = Number(
  (seg(73).startSec - SCENE_TIMES.s6Start).toFixed(3)
); // ~42.105s

const REBIRTH_TEARS_SEC = Number(
  (seg(75).startSec - SCENE_TIMES.s6Start).toFixed(3)
); // ~60.315s

const HUG_START_SEC = Number(
  (seg(76).startSec - SCENE_TIMES.s6Start).toFixed(3)
); // ~69.145s
const HUG_START_FRAME = Math.round(HUG_START_SEC * FPS);

const SHARE_BREAD_SEC = Number(
  (seg(79).startSec - SCENE_TIMES.s6Start).toFixed(3)
); // ~95.215s
const SHARE_BREAD_FRAME = Math.round(SHARE_BREAD_SEC * FPS);

// All 24 shots of Scene 6 (S145..S168) — max <= 5.4s per shot
const SCENE6_SHOTS: CameraShot[] = [
  // seg 69: drizzle softens, mist rises, exhausted Akash panting
  s6Shot("S145", { fromZoom: 1.02, toZoom: 1.12, focusX: 840, focusY: 520 }),
  s6Shot("S146", { fromZoom: 1.48, toZoom: 1.58, focusX: 790, focusY: 510 }),
  s6Shot("S147", { fromZoom: 1.88, toZoom: 1.98, focusX: 790, focusY: 485 }),
  // seg 70: Bhalu races back from dark alley with packaged bread loaf in jaws
  s6Shot("S148", {
    fromZoom: 1.08,
    toZoom: 1.24,
    focusX: 1300,
    focusY: 560,
    handheldIntensity: 1.4,
  }),
  s6Shot("S149", {
    fromZoom: 1.55,
    toZoom: 1.72,
    focusX: 1020,
    focusY: 590,
    handheldIntensity: 1.1,
  }),
  // seg 71: torn plastic wrapper corner close-up + Akash's disbelief
  s6Shot("S150", { fromZoom: 1.95, toZoom: 2.06, focusX: 890, focusY: 615 }),
  s6Shot("S151", { fromZoom: 1.50, toZoom: 1.58, focusX: 845, focusY: 545 }),
  // seg 72: bread placed gently on Akash's knees + Bhalu nudges chest
  s6Shot("S152", { fromZoom: 1.78, toZoom: 1.92, focusX: 850, focusY: 615 }),
  s6Shot("S153", { fromZoom: 1.62, toZoom: 1.72, focusX: 840, focusY: 550 }),
  // seg 73: magical bansuri flute — eyes darting between bread & Bhalu
  s6Shot("S154", { fromZoom: 1.92, toZoom: 2.04, focusX: 835, focusY: 610 }),
  s6Shot("S155", { fromZoom: 1.95, toZoom: 2.08, focusX: 795, focusY: 490 }),
  // seg 74: "তুই... তুই আমার জন্য খাবার চুরি করে নিয়ে আসলি, ভালু?"
  s6Shot("S156", { fromZoom: 1.90, toZoom: 2.02, focusX: 795, focusY: 490 }),
  s6Shot("S157", { fromZoom: 1.82, toZoom: 1.92, focusX: 895, focusY: 615 }),
  // seg 75: tears of rebirth & radiant smile
  s6Shot("S158", { fromZoom: 1.96, toZoom: 2.08, focusX: 795, focusY: 490 }),
  s6Shot("S159", { fromZoom: 1.48, toZoom: 1.58, focusX: 845, focusY: 555 }),
  // seg 76: tight two-arm embrace
  s6Shot("S160", { fromZoom: 1.65, toZoom: 1.82, focusX: 845, focusY: 565 }),
  s6Shot("S161", { fromZoom: 1.92, toZoom: 2.04, focusX: 845, focusY: 555 }),
  // seg 77: "কে বলেছে আমার কেউ নেই? আমার তো তুই আছিস রে!"
  s6Shot("S162", { fromZoom: 1.68, toZoom: 1.78, focusX: 845, focusY: 555 }),
  s6Shot("S163", { fromZoom: 1.90, toZoom: 2.02, focusX: 825, focusY: 525 }),
  s6Shot("S164", { fromZoom: 1.85, toZoom: 1.95, focusX: 880, focusY: 590 }),
  // seg 78: Bhalu whimpers happily & nestles deeper into Akash's chest
  s6Shot("S165", { fromZoom: 1.56, toZoom: 1.65, focusX: 845, focusY: 560 }),
  // seg 79: sharing the torn bread loaf together in the rain
  s6Shot("S166", { fromZoom: 1.60, toZoom: 1.72, focusX: 855, focusY: 585 }),
  s6Shot("S167", { fromZoom: 1.82, toZoom: 1.92, focusX: 865, focusY: 590 }),
  s6Shot("S168", { fromZoom: 1.45, toZoom: 1.15, focusX: 860, focusY: 540 }),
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

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;
  const currentZoom = getActiveZoom(SCENE6_SHOTS, localSec);

  const akashMouth = getCharacterMouth("akash", globalSec);
  const akashGroundY = groundYFor("akash", PROJECT13_COORDINATES.groundY);

  // Phases
  const isBhaluVisible = localSec >= BHALU_RETURN_START_SEC;
  const isBhaluRunning =
    localSec >= BHALU_RETURN_START_SEC && localSec < BHALU_ARRIVE_SEC;
  const isCarryingBread =
    localSec >= BHALU_RETURN_START_SEC && localSec < BREAD_THUD_SEC;
  const isBreadOnLap =
    localSec >= BREAD_THUD_SEC && localSec < HUG_START_SEC;
  const isHugging =
    localSec >= HUG_START_SEC && localSec < SHARE_BREAD_SEC;
  const isSharingBread = localSec >= SHARE_BREAD_SEC;

  // Bhalu X trajectory: sprints from 1850 -> 895, nudges to 885 for sit/hug, steps to 915 for eating
  const bhaluX = isBhaluRunning
    ? interpolate(
        localSec,
        [BHALU_RETURN_START_SEC, BHALU_ARRIVE_SEC],
        [1850, 895],
        {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      )
    : localSec < BREAD_THUD_SEC + 3.2
      ? 895
      : localSec < SHARE_BREAD_SEC
        ? interpolate(
            localSec,
            [BREAD_THUD_SEC + 3.2, BREAD_THUD_SEC + 4.4],
            [895, 885],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : interpolate(
            localSec,
            [SHARE_BREAD_SEC, SHARE_BREAD_SEC + 0.8],
            [885, 915],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

  const bhaluPose = isCarryingBread
    ? "carryBread"
    : localSec < BREAD_THUD_SEC + 3.2
      ? "stand"
      : isSharingBread
        ? localSec < SHARE_BREAD_SEC + 5.5
          ? "sit"
          : "eat"
        : "sit";

  const bhaluMood = isHugging
    ? "happy"
    : isSharingBread
      ? "happy"
      : localSec >= REBIRTH_TEARS_SEC
        ? "happy"
        : localSec >= BREAD_THUD_SEC
          ? "gentle"
          : "panting";

  // Akash slight X shift to lean tightly into hug (x=805) and share bread (x=800)
  const akashX = isHugging
    ? interpolate(localSec, [HUG_START_SEC, HUG_START_SEC + 0.6], [790, 822], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : isSharingBread
      ? interpolate(
          localSec,
          [SHARE_BREAD_SEC, SHARE_BREAD_SEC + 0.6],
          [822, 805],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 790;

  const breadSquash = computeSquashStretch(frame, BREAD_THUD_FRAME, FPS, 0.14);
  const hugSquash = computeSquashStretch(frame, HUG_START_FRAME, FPS, 0.12);
  const hugFollow = computeFollowThrough(frame, HUG_START_FRAME, FPS, {
    amplitude: 5,
  });
  const shareSquash = computeSquashStretch(
    frame,
    SHARE_BREAD_FRAME,
    FPS,
    0.09
  );

  // Akash facial expression & gesture progression
  const akashExpression =
    localSec < 22.0
      ? "sad"
      : localSec < REBIRTH_TEARS_SEC
        ? "shocked"
        : "relieved";

  const akashTears =
    localSec >= REBIRTH_TEARS_SEC && localSec < SHARE_BREAD_SEC;

  const akashGesture = isHugging
    ? "hugRight"
    : isSharingBread
      ? "holdHandRight"
      : localSec >= FLUTE_WARMTH_SEC && localSec < 52.0
        ? "handOnHeart"
        : localSec >= 52.0 && localSec < REBIRTH_TEARS_SEC
          ? "plead"
          : localSec >= REBIRTH_TEARS_SEC
            ? "handOnHeart"
            : "idle";

  const akashHeadTilt = isHugging
    ? 16
    : isSharingBread
      ? 8
      : localSec >= FLUTE_WARMTH_SEC && localSec < 48.0
        ? 10
        : 4;

  const akashBodyLean = isHugging
    ? 22
    : isSharingBread
      ? 10
      : 6;

  // Warm golden-amber spotlight expanding once Bhalu places bread & flute plays
  const goldenWarmth = interpolate(
    localSec,
    [BREAD_THUD_SEC, FLUTE_WARMTH_SEC + 4.0, HUG_START_SEC + 2.0],
    [0.12, 0.72, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Eye gaze darting between bread and Bhalu during seg 73
  const lookY =
    localSec >= FLUTE_WARMTH_SEC && localSec < 46.8
      ? 4
      : isSharingBread
        ? 3
        : 2;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE6_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Flyover under soft drizzle + ground mist */}
          <FlyoverRainBackdrop drizzleMode={true} />

          {/* Rippling wet puddles */}
          <PuddleRipples
            ripples={[
              { cx: 620, cy: 712, rx: 120, ry: 12, phase: 0.2 },
              { cx: 960, cy: 720, rx: 160, ry: 14, phase: 0.55 },
              { cx: 1360, cy: 714, rx: 108, ry: 11, phase: 0.85 },
            ]}
          />

          {/* Rising street mist wisps & moths */}
          <SteamWisps x={960} y={685} scale={1.15} opacity={0.42} />
          <SteamWisps x={720} y={692} scale={0.95} opacity={0.32} />
          <LampMoths x={960} y={230} radius={52} count={6} opacity={0.65} />

          {goldenWarmth > 0.35 && currentZoom < 1.8 && (
            <Fireflies
              count={6}
              area={{ x: 640, y: 470, w: 640, h: 210 }}
              color="#fde047"
              opacity={goldenWarmth * 0.52}
            />
          )}

          {/* Render Bhalu BEFORE Akash during the hug so Akash's foreground hugRight arm wraps cleanly in front */}
          {isBhaluVisible && (
            <BhaluDog
              x={bhaluX}
              y={PROJECT13_COORDINATES.groundY}
              scale={1.04}
              direction={-1}
              pose={bhaluPose}
              mood={bhaluMood}
              isThin={false}
              isWet={true}
              wagSpeed={isHugging ? 1.6 : isSharingBread ? 1.5 : 0.42}
            />
          )}

          {/* Wet Akash kneeling -> shocked/relieved -> warm two-arm embrace -> sharing bread */}
          {isHugging ? (
            <AkashCharacter
              x={akashX}
              y={akashGroundY}
              kneelHugBoth={true}
              isWet={true}
              hasTie={true}
              tieLoosened={true}
              tears={akashTears}
              expression={akashExpression}
              headTilt={14}
              lookX={2}
              lookY={2}
              mouthOpen={akashMouth}
            />
          ) : (
            <AkashCharacter
              x={akashX}
              y={akashGroundY}
              pose="kneel"
              isWet={true}
              hasTie={true}
              tieLoosened={true}
              tremble={false}
              tears={akashTears}
              expression={akashExpression}
              gesture={akashGesture}
              headTilt={akashHeadTilt}
              bodyLean={akashBodyLean}
              lookX={3}
              lookY={lookY}
              squashX={isSharingBread ? shareSquash.scaleX : 1}
              squashY={isSharingBread ? shareSquash.scaleY : 1}
              followThroughLag={0}
              rimLightColor="#fde68a"
              rimLightOpacity={0.22 + goldenWarmth * 0.24}
              mouthOpen={akashMouth}
            />
          )}

          {/* Whole packaged bread loaf placed gently on Akash's knees (seg 72..75) */}
          {isBreadOnLap && (
            <g
              transform={`translate(835, 672) scale(${breadSquash.scaleX}, ${breadSquash.scaleY}) translate(-835, -672)`}
            >
              <BreadLoafProp x={835} y={672} tornCorner={true} scale={0.96} />
            </g>
          )}

          {/* Half-eaten loaf shared between them + bread piece in Akash's hand (seg 79) */}
          {isSharingBread && (
            <g>
              <BreadLoafProp
                x={835}
                y={680}
                tornCorner={true}
                halfEaten={true}
                scale={0.94}
              />
              {/* Torn warm bread piece held in Akash's lowered holdHandRight hand (y ≈ 588) */}
              <g transform="translate(866, 588) rotate(-14)">
                <ellipse
                  cx={0}
                  cy={0}
                  rx={12}
                  ry={8}
                  fill="#fef3c7"
                  stroke={OUTLINE}
                  strokeWidth={2.6}
                />
                <path
                  d="M -10 -2 Q 0 -9 10 -2"
                  fill="none"
                  stroke="#d97706"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              </g>
            </g>
          )}
        </svg>

        {/* Soft drizzle */}
        <RainOverlay intensity={36} windAngleDeg={8} opacity={0.34} />

        {/* SpeedLines on Bhalu's fast return from alley */}
        <SpeedLines
          startFrame={BHALU_RETURN_FRAME}
          durationFrames={8}
          direction="left"
          color="#fde68a"
          opacity={0.62}
        />

        {/* Expanding golden-amber spotlight over the reunion */}
        <div style={{ opacity: 0.28 + goldenWarmth * 0.72, pointerEvents: "none" }}>
          <DramaticSpotlight
            xPct={45}
            yPct={55}
            color={`rgba(251, 191, 36, ${(0.16 + goldenWarmth * 0.16).toFixed(2)})`}
            darkness={0.36 - goldenWarmth * 0.14}
          />
        </div>
      </CameraShotRig>

      <CinematicVignette strength={0.38 - goldenWarmth * 0.12} />
    </AbsoluteFill>
  );
};
