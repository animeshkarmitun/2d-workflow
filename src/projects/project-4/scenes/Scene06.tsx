import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
  interpolatePoses,
} from "../../../lib/cartoonMotion";
import {
  groundYFor,
  HabibCharacter,
  MasterCharacter,
  RokeyaCharacter,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  TeaCupProp,
  TeaStallBackdrop,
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

const s30End = SHOT_TIMES.S30.endSec - SCENE_TIMES.s6Start; // 6.88
const s31End = SHOT_TIMES.S31.endSec - SCENE_TIMES.s6Start; // 10.82
const s32End = SHOT_TIMES.S32.endSec - SCENE_TIMES.s6Start; // 13.47
const s33End = SHOT_TIMES.S33.endSec - SCENE_TIMES.s6Start; // 20.745
const s34End = SHOT_TIMES.S34.endSec - SCENE_TIMES.s6Start; // 31.91

const S30_TITLE = ON_SCREEN_TITLES.find((t) => t.shotId === "S30");

const S31_SIP_SEC = 7.45;
const S31_SHOCK_FRAME = Math.round(S31_SIP_SEC * FPS);

const SHOTS: CameraShot[] = [
  // S30a: Afternoon stall — Master waits calmly while Habib rushes ("হাবিব, আমার চা কই?") (0..3.6s)
  {
    startSec: 0,
    endSec: 3.6,
    fromZoom: 1.24,
    toZoom: 1.38,
    focusX: 840,
    focusY: 485,
  },
  // S30b: Tighter push on panicking Habib scrambling between stove & jars (3.6..6.88s)
  {
    startSec: 3.6,
    endSec: s30End,
    fromZoom: 1.5,
    toZoom: 1.68,
    focusX: 1120,
    focusY: 485,
  },
  // S31: Tight close-up on Master tasting 5-spoon-sugar tea (6.88..10.82s)
  {
    startSec: s30End,
    endSec: s31End,
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 460,
    focusY: 468,
  },
  // S32: Close-up on Habib covering face in shame with gamcha (10.82..13.47s)
  {
    startSec: s31End,
    endSec: s32End,
    fromZoom: 1.75,
    toZoom: 1.92,
    focusX: 1160,
    focusY: 475,
  },
  // S33a: Rokeya enters from left with tiffin ("ভাত আনলাম। মন্টু কই?") (13.47..16.15s)
  {
    startSec: s32End,
    endSec: 16.15,
    fromZoom: 1.32,
    toZoom: 1.46,
    focusX: 870,
    focusY: 485,
  },
  // S33b: Two-shot confrontation — Rokeya vs defensive Habib (16.15..20.745s)
  {
    startSec: 16.15,
    endSec: s33End,
    fromZoom: 1.38,
    toZoom: 1.46,
    focusX: 880,
    focusY: 485,
  },
  // S34a: Two-shot push ("বকা খাইয়া কেউ কোনদিন শিখছে?") (20.745..25.00s)
  {
    startSec: s33End,
    endSec: 25.0,
    fromZoom: 1.32,
    toZoom: 1.42,
    focusX: 885,
    focusY: 480,
  },
  // S34b: Two-shot push as Rokeya drives home the truth (25.00..28.40s)
  {
    startSec: 25.0,
    endSec: 28.4,
    fromZoom: 1.42,
    toZoom: 1.5,
    focusX: 885,
    focusY: 478,
  },
  // S34c: Two-shot reaction — Habib drops gaze in quiet guilt (28.40..31.91s)
  {
    startSec: 28.4,
    endSec: s34End,
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 895,
    focusY: 480,
  },
];

const SHAKE_EVENTS: ShakeEvent[] = [
  { startFrame: S31_SHOCK_FRAME, durationFrames: 10, intensity: 9 },
];

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;

  const masterMouth = getCharacterMouth("master", globalSec);
  const habibMouth = getCharacterMouth("habib", globalSec);
  const rokeyaMouth = getCharacterMouth("rokeya", globalSec);
  const zoom = computeShotZoom(SHOTS, localSec);

  const isS30 = localSec < s30End;
  const isS31 = localSec >= s30End && localSec < s31End;
  const isS32 = localSec >= s31End && localSec < s32End;
  const isS33 = localSec >= s32End && localSec < s33End;
  const isS34 = localSec >= s33End;

  const masterGroundY = groundYFor("master", 695); // 509
  const habibGroundY = groundYFor("habib", 695); // 513
  const rokeyaGroundY = groundYFor("rokeya", 695); // 522

  // S30: Habib frantically shuffles between stove (x=1220) and identical jars (x=1015)
  const habibShufflePose = interpolatePoses(frame, [
    { frame: Math.round(2.1 * FPS), values: { x: 1180 } },
    { frame: Math.round(3.4 * FPS), values: { x: 1030 } },
    { frame: Math.round(4.9 * FPS), values: { x: 1210 } },
    { frame: Math.round(6.4 * FPS), values: { x: 1070 } },
  ]);

  const habibX = isS30
    ? habibShufflePose.x
    : isS32
      ? 1160
      : isS33
        ? 1120
        : 1080;

  let habibExpr: React.ComponentProps<typeof HabibCharacter>["expression"] =
    "shocked";
  let habibGesture: React.ComponentProps<typeof HabibCharacter>["gesture"] =
    "armsOutPanic";
  let habibGamcha: React.ComponentProps<typeof HabibCharacter>["gamchaMode"] =
    "shoulder";
  let habibHeadTilt = 0;
  let habibBodyLean = 0;
  let habibLookX = 3;
  let habibLookY = 0;
  let habibSweat = false;

  if (isS30) {
    habibExpr = "shocked";
    habibGesture = "armsOutPanic";
    habibGamcha = "shoulder";
    habibBodyLean = Math.sin(frame * 0.45) * 4;
    habibSweat = true;
  } else if (isS32) {
    habibExpr = "ashamed";
    habibGesture = "coverFace";
    habibGamcha = "coverFace";
    habibHeadTilt = 8;
    habibLookX = 1;
    habibLookY = 3;
  } else if (isS33) {
    habibExpr = "angry";
    habibGesture = "waveOff";
    habibGamcha = "inHand";
    habibBodyLean = -4;
  } else if (isS34) {
    const humbled = localSec >= 28.4;
    habibExpr = humbled ? "ashamed" : "neutral";
    habibGesture = "idle";
    habibGamcha = "inHand";
    habibHeadTilt = humbled ? 10 : 4;
    habibBodyLean = humbled ? 3 : 0;
    habibLookX = humbled ? 1 : 3;
    habibLookY = humbled ? 2 : 0;
  }

  // S31: Master sipping overly sweet tea & glasses jumping off his nose bridge
  const masterShocked = isS31 && localSec >= S31_SIP_SEC;
  const masterShockSpring = spring({
    frame: Math.max(0, frame - S31_SHOCK_FRAME),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const glassesJump = masterShocked
    ? Math.sin(Math.min(1, masterShockSpring) * Math.PI) * 18 +
      (1 - Math.min(1, masterShockSpring * 0.4)) * 4
    : 0;
  const masterSquash = masterShocked
    ? computeSquashStretch(frame, S31_SHOCK_FRAME, FPS, 0.14)
    : { scaleX: 1, scaleY: 1 };
  const masterFollow = masterShocked
    ? computeFollowThrough(frame, S31_SHOCK_FRAME, FPS, {
        delayFrames: 2,
        amplitude: 6,
      })
    : 0;

  // Rokeya enters from left (360 -> 640) in S33, then steps slightly closer (680) in S34
  const rokeyaWalkDone = s32End + 1.55;
  const rokeyaWalking = isS33 && localSec < rokeyaWalkDone;
  const rokeyaX = isS33
    ? rokeyaWalking
      ? interpolate(localSec, [s32End, rokeyaWalkDone], [360, 640], {
          easing: Easing.out(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 640
    : interpolate(localSec, [s33End, s33End + 0.8], [640, 680], {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  let rokeyaExpr: React.ComponentProps<typeof RokeyaCharacter>["expression"] =
    "neutral";
  let rokeyaGesture: React.ComponentProps<typeof RokeyaCharacter>["gesture"] =
    "idle";
  let rokeyaHeadTilt = 0;

  if (isS33) {
    if (localSec < 18.2) {
      rokeyaExpr = "sad";
      rokeyaGesture = "idle";
      rokeyaHeadTilt = 2;
    } else {
      rokeyaExpr = "angry";
      rokeyaGesture = "plead";
      rokeyaHeadTilt = -4;
    }
  } else if (isS34) {
    if (localSec < 25.5) {
      rokeyaExpr = "angry";
      rokeyaGesture = "handOnHeart";
      rokeyaHeadTilt = -2;
    } else {
      rokeyaExpr = "sad";
      rokeyaGesture = "plead";
      rokeyaHeadTilt = 4;
    }
  }

  // Title pill "দুপুর" (S30)
  const titleStartLocal = S30_TITLE
    ? S30_TITLE.startSec - SCENE_TIMES.s6Start
    : 0;
  const titleEndLocal = S30_TITLE
    ? S30_TITLE.endSec - SCENE_TIMES.s6Start
    : 2.0;
  const showTitle =
    Boolean(S30_TITLE) &&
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
      <CameraShotRig shots={SHOTS} fps={FPS} shakeEvents={SHAKE_EVENTS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <TeaStallBackdrop
            lighting="afternoon"
            showDentedMugOnShelf={true}
            radioOff={true}
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG01_day}
            mood={isS33 || isS34 ? "sad" : "calm"}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Master appears in S30 and S31 */}
          {(isS30 || isS31) && (
            <g>
              <MasterCharacter
                x={460}
                y={masterGroundY}
                scale={1.0}
                lookX={3}
                withUmbrella={true}
                expression={
                  isS31
                    ? masterShocked
                      ? "shocked"
                      : "neutral"
                    : "neutral"
                }
                gesture={
                  isS31
                    ? masterShocked
                      ? "waveOff"
                      : "cough"
                    : "idle"
                }
                glassesJump={glassesJump}
                headTilt={
                  isS31 ? (masterShocked ? -7 : 2) : localSec < 2.0 ? -3 : 2
                }
                bodyLean={isS31 ? (masterShocked ? -5 : 2) : 0}
                squashX={masterSquash.scaleX}
                squashY={masterSquash.scaleY}
                followThroughLag={masterFollow}
                mouthOpen={masterMouth}
              />
              {/* Sweet tea glass held in Master's right hand during S31 */}
              {isS31 && (
                <TeaCupProp
                  x={masterShocked ? 568 : 482}
                  y={masterShocked ? 484 : 467}
                  scale={0.92}
                  rot={masterShocked ? -18 : 6}
                  hasTea={true}
                  steam={true}
                  heldByHand="right"
                />
              )}
            </g>
          )}

          {/* Rokeya enters with steel tiffin carrier in S33–S34 */}
          {(isS33 || isS34) && (
            <RokeyaCharacter
              x={rokeyaX}
              y={rokeyaGroundY}
              scale={1.0}
              lookX={3}
              pose={rokeyaWalking ? "sideWalk" : "front"}
              walkPhase={rokeyaWalking ? frame * 0.28 : 0}
              withTiffin={true}
              expression={rokeyaExpr}
              gesture={rokeyaGesture}
              headTilt={rokeyaHeadTilt}
              mouthOpen={rokeyaMouth}
            />
          )}

          {/* Habib in S30, S32, S33, S34 */}
          {!isS31 && (
            <HabibCharacter
              x={habibX}
              y={habibGroundY}
              scale={1.0}
              flip={true}
              lookX={habibLookX}
              lookY={habibLookY}
              gamchaMode={habibGamcha}
              expression={habibExpr}
              gesture={habibGesture}
              headTilt={habibHeadTilt}
              bodyLean={habibBodyLean}
              sweatDrop={habibSweat}
              mouthOpen={habibMouth}
            />
          )}
        </svg>
        <DustMotes count={14} color="#fef3c7" />
      </CameraShotRig>

      {(isS32 || isS34) && (
        <DramaticSpotlight
          xPct={isS32 ? 56 : 48}
          yPct={46}
          color="rgba(254, 243, 199, 0.1)"
          darkness={isS32 ? 0.44 : 0.34}
        />
      )}
      <CinematicVignette strength={isS32 || isS34 ? 0.42 : 0.25} />

      {showTitle && S30_TITLE && (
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
          {S30_TITLE.text}
        </div>
      )}
    </div>
  );
};
