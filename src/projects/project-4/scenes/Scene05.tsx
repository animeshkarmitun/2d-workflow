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
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  groundYFor,
  HabibCharacter,
  KalachanGoat,
  MasterCharacter,
  MontuCharacter,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  CoinProp,
  PocketRadioProp,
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

const s21End = SHOT_TIMES.S21.endSec - SCENE_TIMES.s5Start; // 4.15
const s22End = SHOT_TIMES.S22.endSec - SCENE_TIMES.s5Start; // 10.455
const s23End = SHOT_TIMES.S23.endSec - SCENE_TIMES.s5Start; // 15.76
const s24End = SHOT_TIMES.S24.endSec - SCENE_TIMES.s5Start; // 17.51
const s25End = SHOT_TIMES.S25.endSec - SCENE_TIMES.s5Start; // 30.89
const s26End = SHOT_TIMES.S26.endSec - SCENE_TIMES.s5Start; // 32.91
const s27End = SHOT_TIMES.S27.endSec - SCENE_TIMES.s5Start; // 39.03
const s28End = SHOT_TIMES.S28.endSec - SCENE_TIMES.s5Start; // 41.66
const s29End = SHOT_TIMES.S29.endSec - SCENE_TIMES.s5Start; // 44.76

const S21_TITLE = ON_SCREEN_TITLES.find((t) => t.shotId === "S21");
const S22_TITLE = ON_SCREEN_TITLES.find((t) => t.shotId === "S22");

const S25_DRUM_FRAME = Math.round(17.65 * FPS);
const S25_SNAP_FRAME = Math.round(27.45 * FPS);

const SHOTS: CameraShot[] = [
  // S21: Secret Clue (No humans) — tight push onto counter cashbox & Kalachan (0..4.15s)
  {
    startSec: 0,
    endSec: s21End,
    fromZoom: 1.45,
    toZoom: 1.82,
    focusX: 1030,
    focusY: 545,
  },
  // S22: Habib counting cashbox ("সকালে আছিল তিন টাকা… আট আনা কই গেলো?") (4.15..10.455s)
  {
    startSec: s21End,
    endSec: s22End,
    fromZoom: 1.42,
    toZoom: 1.62,
    focusX: 1020,
    focusY: 495,
  },
  // S23: Master reads paper; Habib turns sharply to accuse Montu (10.455..15.76s)
  {
    startSec: s22End,
    endSec: s23End,
    fromZoom: 1.24,
    toZoom: 1.38,
    focusX: 800,
    focusY: 485,
  },
  // S24: Master silent reaction — lowers newspaper, shocked (15.76..17.51s)
  {
    startSec: s23End,
    endSec: s24End,
    fromZoom: 1.85,
    toZoom: 1.94,
    focusX: 460,
    focusY: 465,
  },
  // S25a: Heated confrontation begins ("আট আনা কি পাখা মেইলা উইড়া গেলো?") (17.51..20.55s)
  {
    startSec: s24End,
    endSec: 20.55,
    fromZoom: 1.45,
    toZoom: 1.56,
    focusX: 995,
    focusY: 495,
  },
  // S25b: Montu pleading desperately (20.55..27.10s)
  {
    startSec: 20.55,
    endSec: 27.1,
    fromZoom: 1.56,
    toZoom: 1.72,
    focusX: 805,
    focusY: 505,
  },
  // S25c: Habib raises & snaps gamcha ("চুপ!") (27.10..30.89s)
  {
    startSec: 27.1,
    endSec: s25End,
    fromZoom: 1.6,
    toZoom: 1.74,
    focusX: 1120,
    focusY: 485,
  },
  // S26: Tight face close-up on Montu ("আমি চোর না…") (30.89..32.91s)
  {
    startSec: s25End,
    endSec: s26End,
    fromZoom: 1.92,
    toZoom: 2.06,
    focusX: 780,
    focusY: 485,
  },
  // S27: Master defends Montu; Habib waves him off (32.91..39.03s)
  {
    startSec: s26End,
    endSec: s27End,
    fromZoom: 1.4,
    toZoom: 1.55,
    focusX: 900,
    focusY: 485,
  },
  // S28: Montu pauses at right edge, looks back, and exits (39.03..41.66s)
  {
    startSec: s27End,
    endSec: s28End,
    fromZoom: 1.38,
    toZoom: 1.54,
    focusX: 1220,
    focusY: 495,
  },
  // S29: Close-up on Dadu reaching to turn off radio — heavy silence (41.66..44.76s)
  {
    startSec: s28End,
    endSec: s29End,
    fromZoom: 1.72,
    toZoom: 1.88,
    focusX: 605,
    focusY: 495,
  },
];

const SHAKE_EVENTS: ShakeEvent[] = [
  { startFrame: S25_DRUM_FRAME, durationFrames: 10, intensity: 7 },
  { startFrame: S25_SNAP_FRAME, durationFrames: 9, intensity: 8 },
];

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;

  const habibMouth = getCharacterMouth("habib", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const zoom = computeShotZoom(SHOTS, localSec);

  const isS21 = localSec < s21End;
  const isS22 = localSec >= s21End && localSec < s22End;
  const isS23 = localSec >= s22End && localSec < s23End;
  const isS24 = localSec >= s23End && localSec < s24End;
  const isS25 = localSec >= s24End && localSec < s25End;
  const isS26 = localSec >= s25End && localSec < s26End;
  const isS27 = localSec >= s26End && localSec < s27End;
  const isS28 = localSec >= s27End && localSec < s28End;
  const isS29 = localSec >= s28End;

  const habibGroundY = groundYFor("habib", 695); // 513
  const montuGroundY = groundYFor("montu", 695); // 544
  const masterGroundY = groundYFor("master", 695); // 509

  // S21: Kalachan hops onto right edge of bamboo bench (x=958, y=628, flip=false) to poke snout into cashbox (1102, 486)
  // then trots off left before Habib enters in S22.
  const goatTrottingOut = isS21 && localSec >= 2.85;
  const goatX = isS21
    ? goatTrottingOut
      ? interpolate(localSec, [2.85, s21End], [958, 340], {
          easing: Easing.in(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 958
    : 340;
  const goatY = goatTrottingOut ? 695 : 628;

  // Parabolic CoinProp drop from open cashbox (1098, 488) down under the bamboo bench (855, 682) -> rolls to 828
  const coinArcT = interpolate(localSec, [1.55, 2.55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const coinPos = computeArcPosition(
    coinArcT,
    { x: 1098, y: 488 },
    { x: 855, y: 682 },
    65
  );
  const coinRollX =
    localSec >= 2.55
      ? interpolate(localSec, [2.55, 3.25], [855, 825], {
          easing: Easing.out(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : coinPos.x;
  const coinRot =
    localSec < 1.55
      ? 0
      : localSec < 2.55
        ? coinArcT * 360
        : 360 +
          interpolate(localSec, [2.55, 3.25], [0, 140], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
  const showDroppedCoin = localSec >= 1.55 && !isS29;

  // Habib acting & position
  const habibAccuseStep = interpolate(
    localSec,
    [s22End, s22End + 0.55],
    [1160, 1020],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const habibX = isS22
    ? 1160
    : isS23 || isS24
      ? habibAccuseStep
      : isS25 || isS26
        ? 1210
        : 1180;

  let habibExpr: React.ComponentProps<typeof HabibCharacter>["expression"] =
    "angry";
  let habibGesture: React.ComponentProps<typeof HabibCharacter>["gesture"] =
    "idle";
  let habibGamcha: React.ComponentProps<typeof HabibCharacter>["gamchaMode"] =
    "shoulder";
  let habibPointing = false;
  let habibHeadTilt = 0;
  let habibBodyLean = 0;
  let habibSweat = false;
  let habibLookX = 3;

  if (isS22) {
    const realizedMissing = localSec >= 6.8;
    habibExpr = realizedMissing ? "angry" : "neutral";
    habibGesture = realizedMissing ? "plead" : "idle";
    habibHeadTilt = 8;
    habibBodyLean = 4;
    habibSweat = realizedMissing;
  } else if (isS23 || isS24) {
    habibExpr = "angry";
    habibGesture = "idle";
    habibPointing = true; // flip=true makes pointingRight point world-LEFT at Montu!
    habibGamcha = "inHand";
  } else if (isS25 || isS26) {
    habibExpr = "angry";
    habibGesture = "waveOff";
    habibGamcha = localSec >= 27.1 ? "raisedSnap" : "inHand";
    habibBodyLean = -4;
  } else if (isS27) {
    habibExpr = "angry";
    habibGesture = "waveOff";
    habibGamcha = "inHand";
  } else if (isS28) {
    habibExpr = localSec < 40.6 ? "angry" : "neutral";
    habibGesture = "idle";
    habibGamcha = "inHand";
    habibLookX = localSec >= 39.7 ? -3 : 3;
  }

  // Montu acting & position
  const montuWalkingOut = isS28 && localSec < 40.15;
  const montuPausedAtExit = isS28 && localSec >= 40.15 && localSec < 41.15;
  const montuExiting = isS28 && localSec >= 41.15;

  let montuX = 780;
  if (isS22) montuX = 805;
  else if (isS28) {
    if (montuWalkingOut) {
      montuX = interpolate(localSec, [s27End, 40.15], [780, 1360], {
        easing: Easing.out(Easing.quad),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (montuPausedAtExit) {
      montuX = 1360;
    } else {
      montuX = interpolate(localSec, [41.15, s28End], [1360, 1740], {
        easing: Easing.in(Easing.quad),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  const montuPose: React.ComponentProps<typeof MontuCharacter>["pose"] =
    montuWalkingOut || montuExiting ? "sideWalk" : "front";
  const montuFlip = montuPausedAtExit; // turns back left toward Habib before exiting right
  const montuLookX = 3; // forward when walking, world-left toward Habib when flip=true

  let montuExpr: React.ComponentProps<typeof MontuCharacter>["expression"] =
    "neutral";
  let montuGesture: React.ComponentProps<typeof MontuCharacter>["gesture"] =
    "idle";
  let montuHeadTilt = -3;
  let montuTears = false;
  let montuTremble = false;

  if (isS23 || isS24) {
    montuExpr = "scared";
    montuGesture = "idle";
    montuHeadTilt = 4;
  } else if (isS25) {
    montuExpr = localSec < 27.1 ? "scared" : "crying";
    montuGesture = "plead";
    montuHeadTilt = 4;
    montuTremble = true;
    montuTears = localSec >= 27.1;
  } else if (isS26) {
    montuExpr = "crying";
    montuGesture = "handOnHeart";
    montuHeadTilt = 10;
    montuTears = true;
    montuTremble = true;
  } else if (isS27) {
    montuExpr = "crying";
    montuGesture = "idle";
    montuHeadTilt = 8;
    montuTears = true;
  } else if (isS28) {
    montuExpr = "crying";
    montuGesture = "idle";
    montuHeadTilt = 12;
    montuTears = true;
  }

  // Master acting & position
  const masterX = isS27 || isS28 ? 650 : 460; // 130px from Montu (780) in S27 so comfortReach touches Montu's shoulder
  const masterExpr: React.ComponentProps<typeof MasterCharacter>["expression"] =
    isS24
      ? "shocked"
      : isS25 || isS26 || isS27 || isS28
        ? "sad"
        : "neutral";
  const masterGesture: React.ComponentProps<typeof MasterCharacter>["gesture"] =
    isS23 ? "handOnHeart" : isS27 ? "comfortReach" : "idle";
  const masterHeadTilt = isS23 ? 6 : isS24 ? -4 : 0;
  const masterSquash = isS24
    ? computeSquashStretch(frame, Math.round(s23End * FPS), FPS, 0.08)
    : { scaleX: 1, scaleY: 1 };

  // S29: Dadu reaching to click PocketRadioProp off
  const radioClickedOff = localSec >= 42.9;
  const daduFollow = isS29
    ? computeFollowThrough(frame, Math.round(42.9 * FPS), FPS, {
        delayFrames: 2,
        amplitude: 3,
      })
    : 0;

  // Title pills ("হাটবার" in S21, "৮ আনা কম!" in S22)
  const renderTitlePill = (
    titleItem: (typeof ON_SCREEN_TITLES)[number] | undefined
  ) => {
    if (!titleItem) return null;
    const startL = titleItem.startSec - SCENE_TIMES.s5Start;
    const endL = titleItem.endSec - SCENE_TIMES.s5Start;
    if (localSec < startL || localSec > endL) return null;
    const pop = spring({
      frame: Math.max(0, frame - Math.round(startL * FPS)),
      fps: FPS,
      config: CARTOON_SPRINGS.popIn,
    });
    const opacity = interpolate(
      localSec,
      [startL, startL + 0.25, endL - 0.35, endL],
      [0, 1, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    return (
      <div
        key={titleItem.shotId}
        style={{
          position: "absolute",
          top: 48,
          left: 64,
          opacity,
          transform: `translateY(${((1 - pop) * -14).toFixed(1)}px) scale(${(0.92 + pop * 0.08).toFixed(3)})`,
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
        {titleItem.text}
      </div>
    );
  };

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
            showCashbox={true}
            cashboxOpen={isS21 || isS22}
            showRadio={true}
            radioOff={radioClickedOff}
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG01_day}
            mood={isS25 || isS26 ? "tense" : "calm"}
            scatterAtFrames={[S25_DRUM_FRAME]}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Dropped 8-anna coin from S21 resting quietly under the bamboo bench */}
          {showDroppedCoin && (
            <CoinProp
              x={coinRollX}
              y={coinPos.y}
              scale={0.56}
              rot={coinRot}
              sparkling={isS21 && localSec >= 2.5}
            />
          )}

          {/* S21: Secret Clue — Kalachan sniffing open cashbox (no humans present) */}
          {isS21 && (
            <KalachanGoat
              x={goatX}
              y={goatY}
              scale={1.08}
              flip={goatTrottingOut}
              pose={goatTrottingOut ? "walk" : "pokeHead"}
              walkPhase={goatTrottingOut ? frame * 0.34 : 0}
              expression={goatTrottingOut ? "neutral" : "sniffing"}
              headTilt={goatTrottingOut ? 0 : -12}
            />
          )}

          {/* S22–S28: Humans at tea stall */}
          {!isS21 && !isS29 && (
            <g>
              {!isS22 && (
                <MasterCharacter
                  x={masterX}
                  y={masterGroundY}
                  scale={1.0}
                  lookX={3}
                  withUmbrella={true}
                  withNewspaper={!isS27 && !isS28}
                  expression={masterExpr}
                  gesture={masterGesture}
                  headTilt={masterHeadTilt}
                  squashX={masterSquash.scaleX}
                  squashY={masterSquash.scaleY}
                  mouthOpen={masterMouth}
                />
              )}

              <MontuCharacter
                x={montuX}
                y={montuGroundY}
                scale={1.0}
                flip={montuFlip}
                lookX={montuLookX}
                pose={montuPose}
                walkPhase={montuWalkingOut || montuExiting ? frame * 0.28 : 0}
                expression={montuExpr}
                gesture={montuGesture}
                headTilt={montuHeadTilt}
                tears={montuTears}
                tremble={montuTremble}
                mouthOpen={montuMouth}
              />

              <HabibCharacter
                x={habibX}
                y={habibGroundY}
                scale={1.0}
                flip={true}
                lookX={habibLookX}
                gamchaMode={habibGamcha}
                pointingRight={habibPointing}
                expression={habibExpr}
                gesture={habibGesture}
                headTilt={habibHeadTilt}
                bodyLean={habibBodyLean}
                sweatDrop={habibSweat}
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S29: Close-up on Dadu reaching to click PocketRadioProp off — heavy silence */}
          {isS29 && (
            <g>
              <DaduCharacter
                x={565}
                y={536}
                scale={1.0}
                lookX={3}
                withCane={false}
                expression="sad"
                gesture={
                  localSec >= 42.0 && localSec < 43.1 ? "comfortReach" : "idle"
                }
                headTilt={localSec < 43.1 ? 6 : 11}
                bodyLean={localSec < 43.1 ? 6 : 2}
                followThroughLag={daduFollow}
              />
              <PocketRadioProp
                x={652}
                y={612}
                scale={0.86}
                playing={!radioClickedOff}
              />
            </g>
          )}
        </svg>
        <DustMotes
          count={isS25 || isS26 ? 18 : 12}
          color={isS26 || isS29 ? "#cbd5e1" : "#fef3c7"}
        />
      </CameraShotRig>

      {(isS25 || isS26 || isS29) && (
        <DramaticSpotlight
          xPct={isS26 ? 48 : isS29 ? 42 : 52}
          yPct={45}
          color={
            isS25
              ? "rgba(254, 240, 138, 0.1)"
              : "rgba(148, 163, 184, 0.08)"
          }
          darkness={isS26 ? 0.52 : isS29 ? 0.44 : 0.36}
        />
      )}
      <CinematicVignette
        strength={isS26 || isS29 ? 0.48 : isS25 ? 0.36 : 0.24}
      />

      {renderTitlePill(S21_TITLE)}
      {renderTitlePill(S22_TITLE)}
    </div>
  );
};
