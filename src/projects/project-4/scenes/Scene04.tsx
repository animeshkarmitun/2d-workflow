import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BabluCharacter,
  groundYFor,
  KalachanGoat,
  NupurCharacter,
} from "../components/Cast";
import { AMBIENT_LOCATIONS, VillageRoadBackdrop } from "../components/Backdrops";
import {
  FPS,
  getCharacterMouth,
  getKalachanMouth,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
} from "../storyData";

const OUTLINE = "#0f172a";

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

const s16End = SHOT_TIMES.S16.endSec - SCENE_TIMES.s4Start; // 9.065
const s17End = SHOT_TIMES.S17.endSec - SCENE_TIMES.s4Start; // 16.975
const s18End = SHOT_TIMES.S18.endSec - SCENE_TIMES.s4Start; // 24.40
const s19End = SHOT_TIMES.S19.endSec - SCENE_TIMES.s4Start; // 31.98
const s20End = SHOT_TIMES.S20.endSec - SCENE_TIMES.s4Start; // 35.04

const S16_TITLE = ON_SCREEN_TITLES.find((t) => t.shotId === "S16");

const SHOTS: CameraShot[] = [
  // S16a: Establishing village road tug-of-war (0..4.8s)
  {
    startSec: 0,
    endSec: 4.8,
    fromZoom: 1.06,
    toZoom: 1.15,
    focusX: 955,
    focusY: 530,
  },
  // S16b: Medium two-shot as Nupur warns Bablu about school (4.8..9.065s)
  {
    startSec: 4.8,
    endSec: s16End,
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 910,
    focusY: 535,
  },
  // S17a: Nupur kneels beside Kalachan praising his curved horns (9.065..14.75s)
  {
    startSec: s16End,
    endSec: 14.75,
    fromZoom: 1.48,
    toZoom: 1.64,
    focusX: 865,
    focusY: 540,
  },
  // S17b: Tight reaction cut on stunned Bablu ("অ্যাঁ? এইডা কী হইলো?") (14.75..16.975s)
  {
    startSec: 14.75,
    endSec: s17End,
    fromZoom: 1.76,
    toZoom: 1.9,
    focusX: 1175,
    focusY: 505,
  },
  // S18a: Bablu steps in with theatrical flattery (16.975..21.15s)
  {
    startSec: s17End,
    endSec: 21.15,
    fromZoom: 1.45,
    toZoom: 1.56,
    focusX: 1035,
    focusY: 525,
  },
  // S18b: Kalachan snorts and turns his back ("আবার পিঠ দেখায়!") (21.15..24.40s)
  {
    startSec: 21.15,
    endSec: s18End,
    fromZoom: 1.58,
    toZoom: 1.72,
    focusX: 1020,
    focusY: 530,
  },
  // S19a: Two-shot Nupur teaching Bablu ("মিছা কথা ছাগলেও বোঝে।") (24.40..28.80s)
  {
    startSec: s18End,
    endSec: 28.8,
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 940,
    focusY: 515,
  },
  // S19b: Tighter push on Nupur ("সত্যি যা ভালো, তাই ক।") (28.80..31.98s)
  {
    startSec: 28.8,
    endSec: s19End,
    fromZoom: 1.6,
    toZoom: 1.68,
    focusX: 860,
    focusY: 515,
  },
  // S20: Tight close-up on perplexed Bablu ("সত্যি ভালো? ও তো খালি খায়!") (31.98..35.04s)
  {
    startSec: s19End,
    endSec: s20End,
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 1120,
    focusY: 495,
  },
];

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;

  const nupurMouth = getCharacterMouth("nupur", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);
  const zoom = computeShotZoom(SHOTS, localSec);

  const isS16 = localSec < s16End;
  const isS17 = localSec >= s16End && localSec < s17End;
  const isS18 = localSec >= s17End && localSec < s18End;
  const isS19 = localSec >= s18End && localSec < s19End;
  const isS20 = localSec >= s19End;

  const nupurGroundY = groundYFor("nupur", 695); // 564
  const babluGroundY = groundYFor("bablu", 695); // 553

  // Kalachan sits down stubbornly at 2.4s in S16 (with squash/stretch bounce)
  const goatSitFrame = Math.round(2.4 * FPS);
  const goatSitBounce = computeSquashStretch(frame, goatSitFrame, FPS, 0.14);
  const goatStandingUpFrame = Math.round((s16End + 0.3) * FPS);
  const goatStandBounce = computeSquashStretch(
    frame,
    goatStandingUpFrame,
    FPS,
    0.12
  );

  // Kalachan position & pose across S16-S20
  let goatX = 960;
  let goatPose: React.ComponentProps<typeof KalachanGoat>["pose"] = "sit";
  let goatExpr: React.ComponentProps<typeof KalachanGoat>["expression"] =
    "annoyed";
  let goatWalkPhase = 0;
  let goatHeadTilt = 0;

  if (isS16) {
    goatX = 960;
    goatPose = localSec < 2.4 ? "stand" : "sit";
    goatExpr = "annoyed";
    goatHeadTilt = localSec < 2.4 ? -4 : 6;
  } else if (isS17) {
    const walkStart = s16End + 1.9;
    const walkEnd = s16End + 5.1;
    const walking = localSec >= walkStart && localSec < walkEnd;
    goatX = interpolate(localSec, [walkStart, walkEnd], [960, 898], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    goatPose = localSec < walkStart ? "stand" : walking ? "walk" : "stand";
    goatWalkPhase = walking ? frame * 0.3 : 0;
    goatExpr = "happy";
    goatHeadTilt = -6;
  } else if (isS18) {
    const turnedBack = localSec >= 21.15;
    goatX = 920;
    goatPose = turnedBack ? "turnBack" : "stand";
    goatExpr = turnedBack ? "annoyed" : "neutral";
    goatHeadTilt = turnedBack ? 8 : 0;
  } else {
    goatX = 925;
    goatPose = "turnBack";
    goatExpr = "annoyed";
    goatHeadTilt = 8;
  }

  // Nupur position & acting
  const nupurKneelMove = interpolate(
    localSec,
    [s16End, s16End + 0.7],
    [720, 810],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const nupurX = isS16 ? 720 : isS17 ? nupurKneelMove : 760;
  const nupurPose: React.ComponentProps<typeof NupurCharacter>["pose"] = isS17
    ? "kneel"
    : "front";
  const nupurExpr: React.ComponentProps<typeof NupurCharacter>["expression"] =
    isS16 ? "sad" : isS17 || isS19 ? "gentle" : "neutral";
  const nupurGesture: React.ComponentProps<typeof NupurCharacter>["gesture"] =
    isS16
      ? "handOnHeart"
      : isS17
        ? "comfortReach"
        : isS19
          ? "waveOff"
          : "idle";
  const nupurHeadTilt = isS16 ? 4 : isS17 ? 5 : isS19 ? -3 : -4;

  // Bablu position & acting
  const babluStepIn = interpolate(
    localSec,
    [s17End, s17End + 0.75],
    [1190, 1140],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const babluX = isS16 || isS17 ? 1190 : isS18 ? babluStepIn : 1120;

  let babluExpr: React.ComponentProps<typeof BabluCharacter>["expression"] =
    "angry";
  let babluGesture: React.ComponentProps<typeof BabluCharacter>["gesture"] =
    "plead";
  let babluBodyLean = 0;
  let babluHeadTilt = 0;
  let babluSweat = false;

  if (isS16) {
    babluExpr = "angry";
    babluGesture = "plead";
    babluBodyLean = -7; // Leaning back right to tug rope
    babluHeadTilt = -3;
  } else if (isS17) {
    const stunned = localSec >= s16End + 5.1;
    babluExpr = stunned ? "shocked" : "neutral";
    babluGesture = stunned ? "armsOutPanic" : "idle";
    babluBodyLean = stunned ? -3 : 2;
    babluSweat = stunned;
  } else if (isS18) {
    const rejected = localSec >= 21.15;
    babluExpr = rejected ? "angry" : "relieved";
    babluGesture = rejected ? "waveOff" : "armsOutPanic";
    babluBodyLean = rejected ? 3 : -4;
    babluHeadTilt = rejected ? 5 : -5;
    babluSweat = rejected;
  } else if (isS19) {
    babluExpr = "sad";
    babluGesture = "idle";
    babluHeadTilt = 6;
    babluBodyLean = 2;
  } else if (isS20) {
    babluExpr = "shocked";
    babluGesture = "handsOnHead";
    babluHeadTilt = -8;
    babluSweat = true;
  }

  const babluFollowThrough = isS18
    ? computeFollowThrough(frame, Math.round(21.15 * FPS), FPS, {
        delayFrames: 3,
        amplitude: 5,
      })
    : 0;

  // Rope path between Bablu's gripping hand (at x=1190, flip=true, plead) and Kalachan's collar in S16
  const tugPulse = isS16 && localSec < 2.4 ? Math.sin(frame * 0.45) * 3 : 0;
  const ropeStartX = 1190 - 27 * 0.78 + tugPulse; // ~1169
  const ropeStartY = babluGroundY + 19 * 0.78; // ~568
  const goatIsSitting = goatPose === "sit";
  const ropeEndX = goatX - (goatIsSitting ? 42 : 40); // world-left collar side
  const ropeEndY = 695 - (goatIsSitting ? 42 : 64);
  const ropeSlackY = goatIsSitting ? 635 : 605 + tugPulse * 1.5;

  // Title pill "স্কুলের পথে" (S16)
  const titleStartLocal = S16_TITLE
    ? S16_TITLE.startSec - SCENE_TIMES.s4Start
    : 0;
  const titleEndLocal = S16_TITLE
    ? S16_TITLE.endSec - SCENE_TIMES.s4Start
    : 2.2;
  const showTitle =
    Boolean(S16_TITLE) &&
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
          <VillageRoadBackdrop showTeaSmoke={true} />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG05}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Visible red tether rope connecting Bablu's hand to Kalachan's collar in S16 */}
          {isS16 && (
            <g>
              <path
                d={`M ${ropeStartX.toFixed(1)} ${ropeStartY.toFixed(1)} Q ${((ropeStartX + ropeEndX) / 2).toFixed(1)} ${ropeSlackY.toFixed(1)} ${ropeEndX} ${ropeEndY}`}
                fill="none"
                stroke={OUTLINE}
                strokeWidth={7}
                strokeLinecap="round"
              />
              <path
                d={`M ${ropeStartX.toFixed(1)} ${ropeStartY.toFixed(1)} Q ${((ropeStartX + ropeEndX) / 2).toFixed(1)} ${ropeSlackY.toFixed(1)} ${ropeEndX} ${ropeEndY}`}
                fill="none"
                stroke="#dc2626"
                strokeWidth={3.6}
                strokeLinecap="round"
              />
            </g>
          )}

          <NupurCharacter
            x={nupurX}
            y={nupurGroundY}
            scale={1.0}
            flip={false}
            lookX={3}
            pose={nupurPose}
            expression={nupurExpr}
            gesture={nupurGesture}
            headTilt={nupurHeadTilt}
            withSlate={true}
            missingRightRibbon={true}
            mouthOpen={nupurMouth}
          />

          <g
            transform={`translate(${goatX}, 695) scale(${
              isS16
                ? goatSitBounce.scaleX
                : isS17
                  ? goatStandBounce.scaleX
                  : 1
            }, ${
              isS16
                ? goatSitBounce.scaleY
                : isS17
                  ? goatStandBounce.scaleY
                  : 1
            }) translate(${-goatX}, -695)`}
          >
            <KalachanGoat
              x={goatX}
              y={695}
              scale={1.0}
              flip={true}
              pose={goatPose}
              expression={goatExpr}
              headTilt={goatHeadTilt}
              walkPhase={goatWalkPhase}
              mouthOpen={kalachanMouth}
            />
          </g>

          <BabluCharacter
            x={babluX}
            y={babluGroundY}
            scale={1.0}
            flip={true}
            lookX={3}
            holdingRope={false}
            expression={babluExpr}
            gesture={babluGesture}
            bodyLean={babluBodyLean}
            headTilt={babluHeadTilt}
            followThroughLag={babluFollowThrough}
            sweatDrop={babluSweat}
            mouthOpen={babluMouth}
          />
        </svg>
        <DustMotes count={12} color="#fef9c3" />
      </CameraShotRig>

      <CinematicVignette strength={0.22} />

      {showTitle && S16_TITLE && (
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
          {S16_TITLE.text}
        </div>
      )}
    </div>
  );
};
