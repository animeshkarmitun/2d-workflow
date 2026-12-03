import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  HabibCharacter,
  MasterCharacter,
  MontuCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  PocketRadioProp,
  SparkleStars,
  TeaCupProp,
  TeaStallBackdrop,
} from "../components/Backdrops";
import {
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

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
    Math.round((active.startSec - SCENE_TIMES.s5Start) * FPS)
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
        backgroundColor: "rgba(15, 23, 42, 0.84)",
        border: "2.5px solid #fbbf24",
        boxShadow: "0 12px 30px rgba(2, 6, 23, 0.45)",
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

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;

  const habibMouth = getCharacterMouth("villain", globalSec);
  const montuMouth = getCharacterMouth("young", globalSec);
  const masterMouth = getCharacterMouth("deep", globalSec);

  const s28End = SHOT_TIMES.S28.endSec - SCENE_TIMES.s5Start; // 3.43
  const s29End = SHOT_TIMES.S29.endSec - SCENE_TIMES.s5Start; // 11.25
  const s30End = SHOT_TIMES.S30.endSec - SCENE_TIMES.s5Start; // 15.305
  const s31End = SHOT_TIMES.S31.endSec - SCENE_TIMES.s5Start; // 22.08
  const s32End = SHOT_TIMES.S32.endSec - SCENE_TIMES.s5Start; // 24.66
  const s33End = SHOT_TIMES.S33.endSec - SCENE_TIMES.s5Start; // 28.52
  const s34End = SHOT_TIMES.S34.endSec - SCENE_TIMES.s5Start; // 34.80
  const s35End = SHOT_TIMES.S35.endSec - SCENE_TIMES.s5Start; // 38.55
  const s36End = SHOT_TIMES.S36.endSec - SCENE_TIMES.s5Start; // 47.79

  const shots: CameraShot[] = [
    // S28: Morning arrival — Montu enters hesitantly from left, Habib welcomes gently
    {
      startSec: 0,
      endSec: s28End,
      fromZoom: 1.12,
      toZoom: 1.22,
      focusX: 870,
      focusY: 475,
    },
    // S29a: Master orders tea (3-shot)
    {
      startSec: s28End,
      endSec: 6.0,
      fromZoom: 1.12,
      toZoom: 1.18,
      focusX: 860,
      focusY: 470,
    },
    // S29b: Montu & Master two-shot ("স্যার, এক চামচ চিনি, তাই না?")
    {
      startSec: 6.0,
      endSec: s29End,
      fromZoom: 1.48,
      toZoom: 1.56,
      focusX: 645,
      focusY: 465,
    },
    // S30: Tight reaction close-up on Habib
    {
      startSec: s29End,
      endSec: s30End,
      fromZoom: 1.88,
      toZoom: 2.02,
      focusX: 1320,
      focusY: 445,
    },
    // S31a: Two-shot — Habib places reassuring hand on Montu's shoulder
    {
      startSec: s30End,
      endSec: 18.8,
      fromZoom: 1.5,
      toZoom: 1.55,
      focusX: 942,
      focusY: 465,
    },
    // S31b: Slow push on Habib's praise
    {
      startSec: 18.8,
      endSec: s31End,
      fromZoom: 1.55,
      toZoom: 1.66,
      focusX: 942,
      focusY: 460,
    },
    // S32: Tight close-up on Montu happy jump
    {
      startSec: s31End,
      endSec: s32End,
      fromZoom: 1.92,
      toZoom: 2.06,
      focusX: 880,
      focusY: 472,
    },
    // S33: Medium pullback — Habib & Montu share warm pride
    {
      startSec: s32End,
      endSec: s33End,
      fromZoom: 1.55,
      toZoom: 1.18,
      focusX: 945,
      focusY: 470,
    },
    // S34a: Montu hands steaming tea cleanly to Master
    {
      startSec: s33End,
      endSec: 32.0,
      fromZoom: 1.48,
      toZoom: 1.56,
      focusX: 625,
      focusY: 465,
    },
    // S34b: Master laughs heartily ("হা হা! জব্বর হইছে!")
    {
      startSec: 32.0,
      endSec: s34End,
      fromZoom: 1.68,
      toZoom: 1.82,
      focusX: 515,
      focusY: 445,
      shakeEvents: [
        { startFrame: Math.round(32.2 * FPS), durationFrames: 10, intensity: 3.5 },
        { startFrame: Math.round(33.1 * FPS), durationFrames: 10, intensity: 3.0 },
      ],
    },
    // S35: Silent Dadu beat with radio on bench
    {
      startSec: s34End,
      endSec: s35End,
      fromZoom: 1.5,
      toZoom: 1.65,
      focusX: 575,
      focusY: 485,
    },
    // S36a: One week later — spotless stall & sparkling shelf cups
    {
      startSec: s35End,
      endSec: 42.1,
      fromZoom: 1.18,
      toZoom: 1.32,
      focusX: 1020,
      focusY: 440,
    },
    // S36b: Montu & Habib beam warmly ("আমি, চাচা!" / "শাবাশ, বাপ!")
    {
      startSec: 42.1,
      endSec: s36End,
      fromZoom: 1.48,
      toZoom: 1.56,
      focusX: 1015,
      focusY: 465,
    },
  ];

  const currentZoom = getActiveShotZoom(shots, localSec);
  const isS28 = localSec < s28End;
  const isS29orS30 = localSec >= s28End && localSec < s30End;
  const isS31 = localSec >= s30End && localSec < s31End;
  const isS32 = localSec >= s31End && localSec < s32End;
  const isS33 = localSec >= s32End && localSec < s33End;
  const isS34 = localSec >= s33End && localSec < s34End;
  const isS35 = localSec >= s34End && localSec < s35End;
  const isS36 = localSec >= s35End;

  // S28 Montu hesitant walk
  const s28WalkDone = localSec >= 2.25;
  const s28MontuX = interpolate(localSec, [0, 2.25], [340, 640], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // S29 Montu eager step toward Master
  const s29StepFrame = Math.round(6.1 * FPS);
  const s29StepAnt = computeAnticipation(frame, s29StepFrame, FPS, {
    windupFrames: 7,
    windupAmount: 14,
    squashAmount: 0.1,
  });
  const s29MontuX = 820 - Math.max(0, s29StepAnt.offset) * 2.2;

  // S30 Habib gentle nod
  const s30HabibNod = interpolate(
    localSec,
    [12.9, 13.4, 14.0],
    [0, 7, 2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // S31 Habib steps into exact 125px contact spacing beside Montu (880 vs 1005)
  const s31HabibX = interpolate(
    localSec,
    [s30End, s30End + 0.45],
    [1080, 1005],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s31ContactLag = computeFollowThrough(
    frame,
    Math.round((s30End + 0.45) * FPS),
    FPS,
    { amplitude: 7 }
  );

  // S32 Montu cartoon happy jump (anticipation + parabolic arc + landing squash)
  const s32JumpFrame = Math.round((s31End + 0.35) * FPS);
  const s32JumpDur = 14;
  const s32Ant = computeAnticipation(frame, s32JumpFrame, FPS, {
    windupFrames: 7,
    windupAmount: 5,
    squashAmount: 0.16,
  });
  const s32ArcT = interpolate(
    frame,
    [s32JumpFrame, s32JumpFrame + s32JumpDur],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const s32Pos = computeArcPosition(
    s32ArcT,
    { x: 880, y: groundYFor("montu") },
    { x: 880, y: groundYFor("montu") },
    48
  );
  const s32Land = computeSquashStretch(
    frame,
    s32JumpFrame + s32JumpDur,
    FPS,
    0.15
  );
  const s32SquashX =
    frame >= s32JumpFrame + s32JumpDur ? s32Land.scaleX : s32Ant.squashX;
  const s32SquashY =
    frame >= s32JumpFrame + s32JumpDur ? s32Land.scaleY : s32Ant.squashY;

  // S34 Tea cup handoff from Montu (x=755) to Master (x=500)
  const s34CupTransferred = localSec >= 31.75;
  const s34LaughBounce =
    localSec >= 32.0 ? Math.sin(frame * 0.65) * 4 : 0;
  const s34CupX = s34CupTransferred
    ? 604
    : interpolate(localSec, [s33End, 31.6], [670, 608], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const s34CupY = s34CupTransferred
    ? 524 + s34LaughBounce
    : interpolate(localSec, [s33End, 31.6], [556, 526], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <TeaStallBackdrop
            lighting="morningWarm"
            cleanStall={isS36}
            cupsOnShelf={isS36 ? 6 : 5}
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG01_day}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* S28: Montu enters hesitantly, Habib welcomes warmly */}
          {isS28 && (
            <g>
              <MontuCharacter
                x={s28MontuX}
                y={groundYFor("montu")}
                pose={s28WalkDone ? "front" : "sideWalk"}
                walkPhase={s28WalkDone ? 0 : frame * 0.24}
                expression="ashamed"
                headTilt={8}
                lookX={3}
                gesture="idle"
              />
              <HabibCharacter
                x={1250}
                y={groundYFor("habib")}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S29–S30: Master orders, Montu answers eagerly, Habib watches amazed */}
          {isS29orS30 && (
            <g>
              <MasterCharacter
                x={470}
                y={groundYFor("master")}
                withUmbrella={true}
                lookX={3}
                expression={localSec >= 8.8 ? "relieved" : "gentle"}
                gesture={localSec >= 8.8 ? "comfortReach" : "idle"}
                mouthOpen={masterMouth}
              />
              <MontuCharacter
                x={s29MontuX}
                y={groundYFor("montu")}
                flip={true}
                lookX={3}
                squashX={s29StepAnt.squashX}
                squashY={s29StepAnt.squashY}
                expression={localSec >= 6.0 ? "relieved" : "gentle"}
                gesture={localSec >= 6.0 ? "handOnHeart" : "idle"}
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={1320}
                y={groundYFor("habib")}
                flip={true}
                lookX={3}
                expression={localSec >= 12.6 ? "relieved" : "neutral"}
                headTilt={localSec >= s29End ? s30HabibNod : 0}
                gesture="idle"
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S31: Physical shoulder-pat contact (~125px apart: Montu 880, Habib 1005) */}
          {isS31 && (
            <g>
              <MontuCharacter
                x={880}
                y={groundYFor("montu")}
                lookX={3}
                expression={localSec >= 18.0 ? "relieved" : "shocked"}
                headTilt={localSec >= 18.0 ? -3 : 0}
                gesture="idle"
              />
              <HabibCharacter
                x={s31HabibX}
                y={groundYFor("habib")}
                flip={true}
                lookX={3}
                expression={localSec >= 18.0 ? "relieved" : "gentle"}
                gesture={localSec >= s30End + 0.35 ? "comfortReach" : "idle"}
                followThroughLag={s31ContactLag}
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S32: Montu happy jump close-up with SparkleStars */}
          {isS32 && (
            <g>
              <MontuCharacter
                x={s32Pos.x}
                y={s32Pos.y}
                squashX={s32SquashX}
                squashY={s32SquashY}
                expression="relieved"
                gesture="plead"
                lookX={3}
                animateOnTwos={true}
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={1045}
                y={groundYFor("habib")}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
              />
              <SparkleStars
                positions={[
                  { x: 805, y: 420, scale: 0.9, phase: 0.1 },
                  { x: 955, y: 405, scale: 1.0, phase: 1.2 },
                  { x: 845, y: 360, scale: 0.75, phase: 2.3 },
                ]}
              />
            </g>
          )}

          {/* S33: Warm medium pullback */}
          {isS33 && (
            <g>
              <MontuCharacter
                x={850}
                y={groundYFor("montu")}
                lookX={3}
                expression="relieved"
                gesture="plead"
                bodyLean={-3}
              />
              <HabibCharacter
                x={1045}
                y={groundYFor("habib")}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                headTilt={Math.sin(frame * 0.22) * 3}
                bodyLean={3}
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S34: Montu hands steaming tea cleanly to Master; Master laughs heartily */}
          {isS34 && (
            <g>
              <MasterCharacter
                x={500}
                y={groundYFor("master")}
                withUmbrella={true}
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                headTilt={localSec >= 32.0 ? -8 + Math.sin(frame * 0.65) * 3 : 0}
                bodyLean={localSec >= 32.0 ? -4 : 2}
                mouthOpen={masterMouth}
              />
              <MontuCharacter
                x={755}
                y={groundYFor("montu")}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture={s34CupTransferred ? "handOnHeart" : "comfortReach"}
                mouthOpen={montuMouth}
              />
              <TeaCupProp
                x={s34CupX}
                y={s34CupY}
                scale={0.95}
                hasTea={true}
                steam={true}
                heldByHand={s34CupTransferred ? "left" : "right"}
              />
            </g>
          )}

          {/* S35: Silent Dadu beat with pocket radio on bench */}
          {isS35 && (
            <g>
              <DaduCharacter
                x={540}
                y={536}
                withCane={true}
                withRadio={false}
                lookX={3}
                expression="gentle"
                gesture="handOnHeart"
                headTilt={Math.sin(frame * 0.25) * 6}
              />
              <PocketRadioProp
                x={640}
                y={608}
                scale={0.92}
                playing={true}
              />
            </g>
          )}

          {/* S36: One week later — clean stall, sparkling cups, proud Montu & Habib */}
          {isS36 && (
            <g>
              <MontuCharacter
                x={820}
                y={groundYFor("montu")}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                bodyLean={-3}
                mouthOpen={montuMouth}
              />
              <HabibCharacter
                x={1220}
                y={groundYFor("habib")}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                mouthOpen={habibMouth}
              />
              <SparkleStars
                positions={[
                  { x: 870, y: 332, scale: 0.95, phase: 0.4 },
                  { x: 980, y: 336, scale: 1.05, phase: 1.6 },
                  { x: 1105, y: 332, scale: 0.85, phase: 2.5 },
                  { x: 820, y: 422, scale: 0.7, phase: 0.8 },
                ]}
              />
            </g>
          )}
        </svg>
        <DustMotes count={20} color="#fef3c7" />
      </CameraShotRig>

      <CinematicVignette strength={0.18} />
      <TitlePill globalSec={globalSec} />
    </div>
  );
};
