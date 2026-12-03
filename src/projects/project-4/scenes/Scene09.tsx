import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BabluCharacter,
  KalachanGoat,
  NupurCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  CoinProp,
  TeaStallBackdrop,
} from "../components/Backdrops";
import {
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  getKalachanMouth,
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

const s45End = SHOT_TIMES.S45.endSec - SCENE_TIMES.s9Start; // 6.13
const s46End = SHOT_TIMES.S46.endSec - SCENE_TIMES.s9Start; // 17.47
const s47End = SHOT_TIMES.S47.endSec - SCENE_TIMES.s9Start; // 20.94
const s48End = SHOT_TIMES.S48.endSec - SCENE_TIMES.s9Start; // 23.19
const s49End = SHOT_TIMES.S49.endSec - SCENE_TIMES.s9Start; // 31.44

const S45_TITLE = ON_SCREEN_TITLES.find((t) => t.shotId === "S45");
const S48_TITLE = ON_SCREEN_TITLES.find((t) => t.shotId === "S48");

const SHOTS: CameraShot[] = [
  // S45a: Closed dim evening stall — Nupur & Bablu enter searching (0.00..3.40s)
  {
    startSec: 0,
    endSec: 3.4,
    fromZoom: 1.06,
    toZoom: 1.16,
    focusX: 820,
    focusY: 495,
  },
  // S45b: Kalachan peeks & steps out from behind bamboo bench (3.40..6.13s)
  {
    startSec: 3.4,
    endSec: s45End,
    fromZoom: 1.32,
    toZoom: 1.46,
    focusX: 930,
    focusY: 515,
  },
  // S46a: Bablu steps calmly toward Kalachan with sincere praise (6.13..10.50s)
  {
    startSec: s45End,
    endSec: 10.5,
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 960,
    focusY: 515,
  },
  // S46b: Kalachan walks happily two steps & bleats; Bablu cheers ("কাম করছে, নুপুর!") (10.50..17.47s)
  {
    startSec: 10.5,
    endSec: s46End,
    fromZoom: 1.45,
    toZoom: 1.55,
    focusX: 830,
    focusY: 515,
  },
  // S47: Kalachan sniffs bamboo bench leg; Nupur kneels & discovers 8 anna! (17.47..20.94s)
  {
    startSec: s46End,
    endSec: s47End,
    fromZoom: 1.52,
    toZoom: 1.66,
    focusX: 765,
    focusY: 550,
  },
  // S48: Tight prop close-up on Nupur's raised hand holding gleaming 8-anna coin (20.94..23.19s)
  {
    startSec: s47End,
    endSec: s48End,
    fromZoom: 1.9,
    toZoom: 2.06,
    focusX: 722,
    focusY: 560,
  },
  // S49a: Bablu slaps forehead realizing truth ("কালাচান তো সারাদিন...") (23.19..26.85s)
  {
    startSec: s48End,
    endSec: 26.85,
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 800,
    focusY: 505,
  },
  // S49b: Nupur & Bablu hurry out left ("তাইলে মন্টু ভাই চোর না! চল, আব্বারে কই!") (26.85..31.44s)
  {
    startSec: 26.85,
    endSec: s49End,
    fromZoom: 1.42,
    toZoom: 1.1,
    focusX: 640,
    focusY: 510,
  },
];

const TitlePill: React.FC<{
  text: string;
  startSecLocal: number;
  endSecLocal: number;
  localSec: number;
  frame: number;
}> = ({ text, startSecLocal, endSecLocal, localSec, frame }) => {
  if (localSec < startSecLocal || localSec > endSecLocal) return null;
  const pop = spring({
    frame: Math.max(0, frame - Math.round(startSecLocal * FPS)),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(
    localSec,
    [endSecLocal - 0.3, endSecLocal],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 48,
        left: 64,
        opacity: Math.min(1, pop) * fadeOut,
        transform: `translateY(${((1 - pop) * -14).toFixed(1)}px) scale(${(0.92 + pop * 0.08).toFixed(3)})`,
        padding: "10px 28px",
        borderRadius: 999,
        backgroundColor: "rgba(15, 23, 42, 0.86)",
        border: "2px solid rgba(251, 191, 36, 0.65)",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.55)",
        color: "#fef3c7",
        fontSize: 30,
        fontWeight: 700,
        fontFamily:
          '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
};

export const Scene09: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s9Start + localSec;

  const babluMouth = getCharacterMouth("bablu", globalSec);
  const nupurMouth = getCharacterMouth("nupur", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);
  const zoom = computeShotZoom(SHOTS, localSec);

  const isS45 = localSec < s45End;
  const isS46 = localSec >= s45End && localSec < s46End;
  const isS47 = localSec >= s46End && localSec < s47End;
  const isS48 = localSec >= s47End && localSec < s48End;
  const isS49 = localSec >= s48End;

  // Entry & exit timing
  const s45WalkDone = localSec >= 1.75;
  const dashLeftStart = 28.95;
  const isDashingLeft = isS49 && localSec >= dashLeftStart;

  // Nupur position & posture
  const nupurStandingY = groundYFor("nupur", 695);
  const nupurKneelY = 553;
  let nupurX = 540;
  let nupurY = nupurStandingY;
  let nupurPose: React.ComponentProps<typeof NupurCharacter>["pose"] = "front";
  let nupurFlip = false;
  if (isS45) {
    nupurX = s45WalkDone
      ? 540
      : interpolate(localSec, [0, 1.75], [240, 540], {
          easing: Easing.out(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
    nupurPose = s45WalkDone ? "front" : "sideWalk";
  } else if (isS46) {
    nupurX = 540;
  } else if (isS47 || isS48) {
    nupurX = 690;
    nupurY = nupurKneelY;
    nupurPose = "kneel";
  } else if (isS49) {
    nupurX = isDashingLeft
      ? interpolate(localSec, [dashLeftStart, s49End], [680, 110], {
          easing: Easing.in(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 680;
    nupurY = nupurStandingY;
    nupurPose = isDashingLeft ? "sideRun" : "front";
    nupurFlip = isDashingLeft;
  }

  // Bablu position & posture
  const babluGroundY = groundYFor("bablu", 695);
  let babluX = 790;
  let babluPose: React.ComponentProps<typeof BabluCharacter>["pose"] = "front";
  let babluFlip = false;
  if (isS45) {
    babluX = s45WalkDone
      ? 790
      : interpolate(localSec, [0, 1.75], [380, 790], {
          easing: Easing.out(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
    babluPose = s45WalkDone ? "front" : "sideWalk";
  } else if (isS46) {
    const stepDone = localSec >= s45End + 0.85;
    babluX = stepDone
      ? 860
      : interpolate(localSec, [s45End, s45End + 0.85], [790, 860], {
          easing: Easing.out(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
    babluPose = stepDone ? "front" : "sideWalk";
  } else if (isS47 || isS48) {
    // Steps gently right of Kalachan (x=820) so he looks left cleanly at Nupur & the coin
    babluX = 965;
    babluFlip = true;
  } else if (isS49) {
    babluX = isDashingLeft
      ? interpolate(localSec, [dashLeftStart, s49End], [940, 260], {
          easing: Easing.in(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 940;
    babluPose = isDashingLeft ? "sideRun" : "front";
    babluFlip = true;
  }

  // Kalachan position & acting
  let kalachanX = 1140;
  let kalachanY = 695;
  let kalachanPose: React.ComponentProps<typeof KalachanGoat>["pose"] = "stand";
  let kalachanExp: React.ComponentProps<typeof KalachanGoat>["expression"] =
    "neutral";
  let kalachanHeadTilt = 0;

  if (isS45) {
    if (localSec < 3.5) {
      kalachanX = 1210;
      kalachanPose = "pokeHead";
    } else if (localSec < 5.0) {
      kalachanX = interpolate(localSec, [3.5, 5.0], [1210, 1140], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      kalachanPose = "walk";
    } else {
      kalachanX = 1140;
      kalachanPose = "stand";
    }
  } else if (isS46) {
    const walkStart = 10.7;
    const walkEnd = 12.25;
    if (localSec < walkStart) {
      kalachanX = 1140;
      kalachanPose = "stand";
      kalachanExp = "happy";
    } else if (localSec < walkEnd) {
      kalachanX = interpolate(localSec, [walkStart, walkEnd], [1140, 1020], {
        easing: Easing.inOut(Easing.quad),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      kalachanPose = "walk";
      kalachanExp = "happy";
    } else {
      kalachanX = 1020;
      kalachanPose = "stand";
      kalachanExp = "happy";
    }
  } else if (isS47) {
    const sniffMoveEnd = s46End + 0.9;
    if (localSec < sniffMoveEnd) {
      kalachanX = interpolate(localSec, [s46End, sniffMoveEnd], [1020, 820], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      kalachanPose = "walk";
      kalachanExp = "sniffing";
    } else {
      kalachanX = 820;
      kalachanPose = "stand";
      kalachanExp = "sniffing";
      kalachanHeadTilt = 18;
      // Subtle hoof-tapping bounce while sniffing beside bench leg
      kalachanY = 695 - Math.abs(Math.sin(frame * 0.48)) * 3.5;
    }
  } else if (isS48) {
    kalachanX = 820;
    kalachanPose = "stand";
    kalachanExp = "happy";
  } else if (isS49) {
    if (isDashingLeft) {
      kalachanX = interpolate(localSec, [dashLeftStart, s49End], [860, 440], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      kalachanPose = "walk";
      kalachanExp = "happy";
    } else {
      kalachanX = 840;
      kalachanPose = "stand";
      kalachanExp = "happy";
    }
  }

  // Squash & follow-through beats
  const babluSlapSquash = computeSquashStretch(
    frame,
    Math.round((s48End + 0.15) * FPS),
    FPS,
    0.13
  );
  const nupurStandSquash = computeSquashStretch(
    frame,
    Math.round(s48End * FPS),
    FPS,
    0.09
  );
  const babluStopFollow = computeFollowThrough(
    frame,
    Math.round((s45End + 0.85) * FPS),
    FPS,
    { delayFrames: 2, amplitude: 5 }
  );

  // Expressions & gestures (strictly non-twin)
  let babluExpression: React.ComponentProps<typeof BabluCharacter>["expression"] =
    "shocked";
  let babluGesture: React.ComponentProps<typeof BabluCharacter>["gesture"] =
    "idle";
  let babluHeadTilt = 0;

  if (isS45) {
    babluExpression = "shocked";
    babluGesture = "idle";
    babluHeadTilt = -3;
  } else if (isS46) {
    babluExpression = localSec >= 13.8 ? "relieved" : "gentle";
    babluGesture = "handOnHeart";
    babluHeadTilt = 4;
  } else if (isS47 || isS48) {
    babluExpression = "shocked";
    babluGesture = "idle";
    babluHeadTilt = 6;
  } else if (isS49) {
    if (!isDashingLeft) {
      babluExpression = localSec < 26.2 ? "shocked" : "relieved";
      babluGesture = localSec < 26.2 ? "coverFace" : "handOnHeart";
      babluHeadTilt = localSec < 26.2 ? 6 : -3;
    } else {
      babluExpression = "relieved";
      babluGesture = "idle";
    }
  }

  let nupurExpression: React.ComponentProps<typeof NupurCharacter>["expression"] =
    "sad";
  let nupurGesture: React.ComponentProps<typeof NupurCharacter>["gesture"] =
    "idle";
  let nupurHeadTilt = 0;
  let nupurBodyLean = 0;

  if (isS45) {
    nupurExpression = "sad";
    nupurGesture = "idle";
    nupurHeadTilt = 3;
  } else if (isS46) {
    nupurExpression = "relieved";
    nupurGesture = "idle";
    nupurHeadTilt = -4;
    nupurBodyLean = -3;
  } else if (isS47) {
    nupurExpression = localSec >= 19.0 ? "relieved" : "shocked";
    nupurGesture = localSec >= 19.0 ? "plead" : "idle";
    nupurHeadTilt = localSec >= 19.0 ? -5 : 10;
  } else if (isS48) {
    nupurExpression = "relieved";
    nupurGesture = "plead";
    nupurHeadTilt = -4;
  } else if (isS49) {
    nupurExpression = "relieved";
    nupurGesture = isDashingLeft ? "idle" : "comfortReach";
    nupurBodyLean = isDashingLeft ? 0 : -3;
  }

  // Coin prop animation in S47 (glints beside bench leg at x=752, y=682 -> lifted up by Nupur at 19.0s)
  const coinPickT = interpolate(localSec, [18.95, 19.45], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s47CoinX = interpolate(coinPickT, [0, 1], [752, 712]);
  const s47CoinY = interpolate(coinPickT, [0, 1], [682, 594]);
  const s47CoinScale = interpolate(coinPickT, [0, 1], [0.58, 0.88]);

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
          <defs>
            <filter id="p4-s48-bg-blur">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          <g filter={isS48 ? "url(#p4-s48-bg-blur)" : undefined}>
            <TeaStallBackdrop
              lighting="evening"
              showDentedMugOnShelf={true}
              showRadio={false}
            />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG01_evening}
              cameraZoom={zoom}
              fps={FPS}
            />
          </g>
          {isS48 && (
            <rect
              width={1920}
              height={1080}
              fill="rgba(15, 23, 42, 0.32)"
              pointerEvents="none"
            />
          )}

          {!isS48 && (
            <>
              <NupurCharacter
                x={nupurX}
                y={nupurY}
                pose={nupurPose}
                walkPhase={
                  (isS45 && !s45WalkDone) || isDashingLeft ? frame * 0.34 : 0
                }
                flip={nupurFlip}
                missingRightRibbon={true}
                withSlate={!isS47}
                lookX={3}
                expression={nupurExpression}
                gesture={nupurGesture}
                headTilt={nupurHeadTilt}
                bodyLean={nupurBodyLean}
                squashX={isS49 ? nupurStandSquash.scaleX : 1}
                squashY={isS49 ? nupurStandSquash.scaleY : 1}
                mouthOpen={nupurMouth}
                rimLightColor="#fbbf24"
                rimLightOpacity={0.32}
              />

              <KalachanGoat
                x={kalachanX}
                y={kalachanY}
                flip={true}
                pose={kalachanPose}
                walkPhase={kalachanPose === "walk" ? frame * 0.32 : 0}
                expression={kalachanExp}
                headTilt={kalachanHeadTilt}
                mouthOpen={kalachanMouth}
                rimLightColor="#fbbf24"
                rimLightOpacity={0.32}
              />

              <BabluCharacter
                x={babluX}
                y={babluGroundY}
                pose={babluPose}
                walkPhase={
                  (isS45 && !s45WalkDone) ||
                  (isS46 && localSec < s45End + 0.85) ||
                  isDashingLeft
                    ? frame * 0.34
                    : 0
                }
                flip={babluFlip}
                holdingRope={false}
                lookX={3}
                expression={babluExpression}
                gesture={babluGesture}
                headTilt={babluHeadTilt}
                followThroughLag={isS46 ? babluStopFollow : 0}
                squashX={isS49 ? babluSlapSquash.scaleX : 1}
                squashY={isS49 ? babluSlapSquash.scaleY : 1}
                mouthOpen={babluMouth}
                rimLightColor="#fbbf24"
                rimLightOpacity={0.32}
              />
            </>
          )}

          {/* S47: Gleaming 8-anna coin discovered by bamboo bench leg & lifted by Nupur */}
          {isS47 && (
            <CoinProp
              x={s47CoinX}
              y={s47CoinY}
              scale={s47CoinScale}
              sparkling={true}
            />
          )}

          {/* S48: Clean prop-insert close-up — raised hand & yellow sleeve from lower edge gripping gleaming 8-anna coin */}
          {isS48 && (
            <g transform="translate(722, 565)">
              {/* Raised forearm extending cleanly below frame edge so it never floats */}
              <path
                d="M -68 158 L -14 14 L 12 24 L -36 168 Z"
                fill="#e8b892"
                stroke="#0f172a"
                strokeWidth={3.8}
                strokeLinejoin="round"
              />
              {/* Yellow frock sleeve & cuff */}
              <path
                d="M -135 310 L -74 132 L -24 150 L -82 325 Z"
                fill="#facc15"
                stroke="#0f172a"
                strokeWidth={4}
                strokeLinejoin="round"
              />
              <rect
                x={-72}
                y={128}
                width={54}
                height={18}
                rx={5}
                fill="#fef9c3"
                stroke="#0f172a"
                strokeWidth={3.2}
                transform="rotate(20 -45 137)"
              />
              {/* Palm & distinct thumb + curled fingers */}
              <ellipse
                cx={0}
                cy={14}
                rx={18}
                ry={16}
                fill="#e8b892"
                stroke="#0f172a"
                strokeWidth={3.5}
              />
              <CoinProp
                x={6}
                y={-18}
                scale={1.55}
                sparkling={true}
                label="৮ আনা"
              />
              {/* Thumb & fingertips gripping coin rim */}
              <path
                d="M -17 4 C -22 -10, -10 -20, -2 -10 C 1 -3, -4 9, -12 12 Z"
                fill="#e8b892"
                stroke="#0f172a"
                strokeWidth={3.2}
              />
              {[0, 1, 2].map((fi) => (
                <rect
                  key={fi}
                  x={12 - fi * 2.5}
                  y={-8 + fi * 7.5}
                  width={15}
                  height={6.8}
                  rx={3.2}
                  fill={fi === 1 ? "#e8b892" : "#d99b72"}
                  stroke="#0f172a"
                  strokeWidth={2.5}
                />
              ))}
            </g>
          )}
        </svg>
        <DustMotes count={14} color="#fde68a" />
        <SpeedLines
          startFrame={Math.round(dashLeftStart * FPS)}
          durationFrames={12}
          direction="right"
          color="#fef3c7"
          opacity={0.62}
        />
      </CameraShotRig>

      <DramaticSpotlight
        xPct={isS48 ? 46 : 50}
        yPct={48}
        color="rgba(251, 191, 36, 0.12)"
        darkness={isS48 ? 0.42 : 0.3}
      />
      <CinematicVignette strength={isS48 ? 0.36 : 0.28} />

      {S45_TITLE && (
        <TitlePill
          text={S45_TITLE.text}
          startSecLocal={S45_TITLE.startSec - SCENE_TIMES.s9Start}
          endSecLocal={S45_TITLE.endSec - SCENE_TIMES.s9Start}
          localSec={localSec}
          frame={frame}
        />
      )}
      {S48_TITLE && (
        <TitlePill
          text={S48_TITLE.text}
          startSecLocal={S48_TITLE.startSec - SCENE_TIMES.s9Start}
          endSecLocal={S48_TITLE.endSec - SCENE_TIMES.s9Start}
          localSec={localSec}
          frame={frame}
        />
      )}
    </div>
  );
};
