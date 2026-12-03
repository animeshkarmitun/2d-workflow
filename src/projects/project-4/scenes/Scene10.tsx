import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
  MoonlightShaft,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  HabibCharacter,
  NupurCharacter,
  YoungDaduCharacter,
  YoungHabibCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  BedroomNightBackdrop,
  TeaStallBackdrop,
} from "../components/Backdrops";
import {
  CoinProp,
  DentedTinMugProp,
  SparkleStars,
} from "../components/Props";
import {
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const S10_START = SCENE_TIMES.s10Start;
const localOf = (globalSec: number) => Number((globalSec - S10_START).toFixed(3));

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
    Math.round((active.startSec - S10_START) * FPS)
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

const SCENE10_SHOTS: CameraShot[] = [
  // S50: Nupur enters night room showing 8-anna coin
  {
    startSec: localOf(SHOT_TIMES.S50.startSec),
    endSec: localOf(SHOT_TIMES.S50.startSec) + 3.4,
    fromZoom: 1.08,
    toZoom: 1.18,
    focusX: 675,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S50.startSec) + 3.4,
    endSec: localOf(SHOT_TIMES.S50.endSec),
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 670,
    focusY: 480,
  },
  // S51: Two-shot coin handoff ("মন্টু ভাই নেয় নাই, আব্বা।")
  {
    startSec: localOf(SHOT_TIMES.S51.startSec),
    endSec: localOf(SHOT_TIMES.S51.endSec),
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 685,
    focusY: 475,
  },
  // S52: Tight close-up on Habib's silent guilt
  {
    startSec: localOf(SHOT_TIMES.S52.startSec),
    endSec: localOf(SHOT_TIMES.S52.endSec),
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 765,
    focusY: 432,
  },
  // S53: Nupur sits beside Habib asking about dented mug (cut every 3-4s)
  {
    startSec: localOf(SHOT_TIMES.S53.startSec),
    endSec: localOf(SHOT_TIMES.S53.startSec) + 3.4,
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 700,
    focusY: 468,
  },
  {
    startSec: localOf(SHOT_TIMES.S53.startSec) + 3.4,
    endSec: localOf(SHOT_TIMES.S53.startSec) + 7.2,
    fromZoom: 1.72,
    toZoom: 1.82,
    focusX: 755,
    focusY: 435,
  },
  {
    startSec: localOf(SHOT_TIMES.S53.startSec) + 7.2,
    endSec: localOf(SHOT_TIMES.S53.startSec) + 10.2,
    fromZoom: 1.75,
    toZoom: 1.85,
    focusX: 635,
    focusY: 465,
  },
  {
    startSec: localOf(SHOT_TIMES.S53.startSec) + 10.2,
    endSec: localOf(SHOT_TIMES.S53.endSec),
    fromZoom: 1.6,
    toZoom: 1.76,
    focusX: 745,
    focusY: 435,
  },
  // S54: Sepia Flashback — Young Habib carries shiny un-dented tin mug to Young Dadu
  {
    startSec: localOf(SHOT_TIMES.S54.startSec),
    endSec: localOf(SHOT_TIMES.S54.startSec) + 4.3,
    fromZoom: 1.16,
    toZoom: 1.28,
    focusX: 785,
    focusY: 495,
  },
  {
    startSec: localOf(SHOT_TIMES.S54.startSec) + 4.3,
    endSec: localOf(SHOT_TIMES.S54.endSec),
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 760,
    focusY: 490,
  },
  // S55: Tight close-up on Young Dadu swallowing overly sweet tea
  {
    startSec: localOf(SHOT_TIMES.S55.startSec),
    endSec: localOf(SHOT_TIMES.S55.endSec),
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 620,
    focusY: 442,
  },
  // S56: Young Dadu praises Young Habib + happy jump
  {
    startSec: localOf(SHOT_TIMES.S56.startSec),
    endSec: localOf(SHOT_TIMES.S56.startSec) + 5.1,
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 690,
    focusY: 480,
  },
  {
    startSec: localOf(SHOT_TIMES.S56.startSec) + 5.1,
    endSec: localOf(SHOT_TIMES.S56.endSec),
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 755,
    focusY: 485,
  },
  // S57: Back to BG03 — Habib gazes fondly at dented mug; Nupur questions him
  {
    startSec: localOf(SHOT_TIMES.S57.startSec),
    endSec: localOf(SHOT_TIMES.S57.startSec) + 4.2,
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 705,
    focusY: 465,
  },
  {
    startSec: localOf(SHOT_TIMES.S57.startSec) + 4.2,
    endSec: localOf(SHOT_TIMES.S57.endSec),
    fromZoom: 1.75,
    toZoom: 1.85,
    focusX: 635,
    focusY: 465,
  },
  // S58: Tight close-up on Habib admitting he only scolds Montu
  {
    startSec: localOf(SHOT_TIMES.S58.startSec),
    endSec: localOf(SHOT_TIMES.S58.endSec),
    fromZoom: 1.9,
    toZoom: 2.02,
    focusX: 765,
    focusY: 432,
  },
  // S59: Nupur compares Montu & Kalachan; Habib laughs softly wiping eye
  {
    startSec: localOf(SHOT_TIMES.S59.startSec),
    endSec: localOf(SHOT_TIMES.S59.startSec) + 4.0,
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 695,
    focusY: 468,
  },
  {
    startSec: localOf(SHOT_TIMES.S59.startSec) + 4.0,
    endSec: localOf(SHOT_TIMES.S59.endSec),
    fromZoom: 1.72,
    toZoom: 1.82,
    focusX: 720,
    focusY: 452,
  },
  // S60: Pullback revealing Dadu standing warmly in open left doorway
  {
    startSec: localOf(SHOT_TIMES.S60.startSec),
    endSec: localOf(SHOT_TIMES.S60.endSec),
    fromZoom: 1.38,
    toZoom: 1.05,
    fromPanX: 190,
    toPanX: 0,
    fromPanY: 36,
    toPanY: 0,
  },
];

export const Scene10: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = S10_START + localSec;

  const zoom = getActiveShotZoom(SCENE10_SHOTS, localSec);

  const habibMouth = getCharacterMouth("habib", globalSec);
  const nupurMouth = getCharacterMouth("nupur", globalSec);
  const daduMouth = getCharacterMouth("dadu", globalSec);
  const youngHabibMouth = getCharacterMouth("habib_young", globalSec);
  const youngDaduMouth = getCharacterMouth("dadu_young", globalSec);

  // Mutually exclusive sub-phase flags
  const isS50 = globalSec < SHOT_TIMES.S50.endSec;
  const isS51 =
    globalSec >= SHOT_TIMES.S51.startSec && globalSec < SHOT_TIMES.S51.endSec;
  const isS52 =
    globalSec >= SHOT_TIMES.S52.startSec && globalSec < SHOT_TIMES.S52.endSec;
  const isS53 =
    globalSec >= SHOT_TIMES.S53.startSec && globalSec < SHOT_TIMES.S53.endSec;

  const isS54 =
    globalSec >= SHOT_TIMES.S54.startSec && globalSec < SHOT_TIMES.S54.endSec;
  const isS55 =
    globalSec >= SHOT_TIMES.S55.startSec && globalSec < SHOT_TIMES.S55.endSec;
  const isS56 =
    globalSec >= SHOT_TIMES.S56.startSec && globalSec < SHOT_TIMES.S56.endSec;
  const isFlashback = isS54 || isS55 || isS56;

  const isS57 =
    globalSec >= SHOT_TIMES.S57.startSec && globalSec < SHOT_TIMES.S57.endSec;
  const isS58 =
    globalSec >= SHOT_TIMES.S58.startSec && globalSec < SHOT_TIMES.S58.endSec;
  const isS59 =
    globalSec >= SHOT_TIMES.S59.startSec && globalSec < SHOT_TIMES.S59.endSec;
  const isS60 = globalSec >= SHOT_TIMES.S60.startSec;

  const nightRim = {
    rimLightColor: "#fbbf24",
    rimLightOpacity: 0.38,
  } as const;

  // S50 Nupur entrance walk from left to x=590
  const nupurWalkT = interpolate(localSec, [0, 1.35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s50NupurX = interpolate(nupurWalkT, [0, 1], [320, 590]);
  const s50NupurWalking = localSec < 1.35;

  // S51 Coin handoff travel from Nupur (663, 558) -> Habib (663, 511)
  const s51Local = globalSec - SHOT_TIMES.S51.startSec;
  const handoffT = interpolate(s51Local, [0.35, 1.15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const coinX = interpolate(handoffT, [0, 1], [663, 663]);
  const coinY = interpolate(handoffT, [0, 1], [575, 511]);
  const habibTookCoin = s51Local >= 1.1;

  // S54 Young Habib walk from 1060 -> 960 carrying shiny mug
  const s54Local = globalSec - SHOT_TIMES.S54.startSec;
  const yhWalkT = interpolate(s54Local, [0, 1.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s54YoungHabibX = interpolate(yhWalkT, [0, 1], [1080, 960]);
  const s54YoungHabibWalking = s54Local < 1.6;

  // S56 Young Habib happy jump at 348.41s ("সত্যি, আব্বা?")
  const jumpActionFrame = Math.round((348.41 - S10_START) * FPS);
  const jumpLandingFrame = jumpActionFrame + 14;
  const jumpAnt = computeAnticipation(frame, jumpActionFrame, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.16,
  });
  const jumpSq = computeSquashStretch(frame, jumpLandingFrame, FPS, 0.14);
  const jumpFollow = computeFollowThrough(frame, jumpActionFrame, FPS, {
    delayFrames: 3,
    amplitude: 5,
  });
  const jumpArcY =
    frame >= jumpActionFrame && frame < jumpLandingFrame
      ? Math.sin(
          ((frame - jumpActionFrame) / (jumpLandingFrame - jumpActionFrame)) *
            Math.PI
        ) * -48
      : 0;
  const jumpSquashX =
    frame >= jumpLandingFrame
      ? jumpSq.scaleX
      : jumpAnt.squashX;
  const jumpSquashY =
    frame >= jumpLandingFrame
      ? jumpSq.scaleY
      : jumpAnt.squashY;

  // S59 Habib wiping eye & soft laugh in second half
  const s59Local = globalSec - SHOT_TIMES.S59.startSec;
  const s59LaughPhase = s59Local >= 4.0;

  // S53-S60 seated mug placement
  const s53MugX = 818;
  const s53MugY = 552;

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
      <CameraShotRig shots={SCENE10_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{
            display: "block",
            filter: isFlashback ? "sepia(0.45) contrast(1.04)" : undefined,
          }}
        >
          {/* Mutually Exclusive Backdrop + Ambient Layer */}
          {isFlashback ? (
            <>
              <TeaStallBackdrop
                lighting="sepia"
                showDentedMugOnShelf={false}
                showCashbox={false}
                showRadio={false}
              />
              <AmbientSceneLayer
                {...AMBIENT_LOCATIONS.BG01_sepia}
                cameraZoom={zoom}
                fps={FPS}
              />
            </>
          ) : (
            <>
              <BedroomNightBackdrop />
              <AmbientSceneLayer
                {...AMBIENT_LOCATIONS.BG03}
                cameraZoom={zoom}
                fps={FPS}
              />
            </>
          )}

          {/* S50: Nupur walks in showing 8-anna coin; Habib holds dented mug on chowki */}
          {isS50 && (
            <g>
              <NupurCharacter
                x={s50NupurX}
                y={groundYFor("nupur", 695)}
                missingRightRibbon={true}
                pose={s50NupurWalking ? "sideWalk" : "front"}
                walkPhase={s50NupurWalking ? frame * 0.24 : 0}
                lookX={3}
                expression="gentle"
                gesture={s50NupurWalking ? "idle" : "comfortReach"}
                mouthOpen={nupurMouth}
                {...nightRim}
              />
              <HabibCharacter
                x={765}
                y={496}
                flip={true}
                lookX={3}
                expression="sad"
                gesture="idle"
                headTilt={4}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              {/* Dented mug in Habib's left hand (world x=818, y=552) */}
              <DentedTinMugProp
                x={818}
                y={552}
                scale={0.94}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
              {/* Sparkling 8-anna coin held out by Nupur */}
              <CoinProp
                x={s50NupurWalking ? s50NupurX + 26 : 663}
                y={s50NupurWalking ? 604 : 575}
                scale={0.85}
                sparkling={true}
              />
            </g>
          )}

          {/* S51: Nupur hands 8-anna coin to Habib; Habib shocked -> ashamed */}
          {isS51 && (
            <g>
              <NupurCharacter
                x={590}
                y={groundYFor("nupur", 695)}
                missingRightRibbon={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                bodyLean={2}
                mouthOpen={nupurMouth}
                {...nightRim}
              />
              <HabibCharacter
                x={765}
                y={496}
                flip={true}
                lookX={3}
                expression={habibTookCoin ? "ashamed" : "shocked"}
                gesture="comfortReach"
                headTilt={habibTookCoin ? 10 : 0}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              <DentedTinMugProp
                x={818}
                y={552}
                scale={0.94}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
              <CoinProp x={coinX} y={coinY} scale={0.88} sparkling={true} />
            </g>
          )}

          {/* S52: Tight close-up on Habib's silent guilt (tears, bowed head) */}
          {isS52 && (
            <g>
              <NupurCharacter
                x={590}
                y={groundYFor("nupur", 695)}
                missingRightRibbon={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...nightRim}
              />
              <HabibCharacter
                x={765}
                y={496}
                flip={true}
                lookX={3}
                lookY={4}
                expression="ashamed"
                gesture="handOnHeart"
                headTilt={11}
                bodyLean={4}
                tears={true}
                {...nightRim}
              />
              <DentedTinMugProp
                x={818}
                y={552}
                scale={0.94}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
              <CoinProp x={745} y={511} scale={0.86} sparkling={true} />
            </g>
          )}

          {/* S53: Nupur sits beside Habib on chowki pointing at dented mug */}
          {isS53 && (
            <g>
              <NupurCharacter
                x={635}
                y={506}
                missingRightRibbon={true}
                lookX={3}
                expression="gentle"
                gesture={localSec - localOf(SHOT_TIMES.S53.startSec) < 7.2 ? "plead" : "idle"}
                headTilt={localSec - localOf(SHOT_TIMES.S53.startSec) >= 7.2 ? -5 : 0}
                mouthOpen={nupurMouth}
                {...nightRim}
              />
              <HabibCharacter
                x={765}
                y={496}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture={
                  localSec - localOf(SHOT_TIMES.S53.startSec) >= 10.2
                    ? "handOnHeart"
                    : "idle"
                }
                headTilt={4}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              <DentedTinMugProp
                x={s53MugX}
                y={s53MugY}
                scale={0.96}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
            </g>
          )}

          {/* S54: Sepia Flashback — Young Habib proudly brings shiny un-dented mug to Young Dadu */}
          {isS54 && (
            <g>
              <YoungDaduCharacter
                x={620}
                y={groundYFor("youngDadu", 695)}
                lookX={3}
                expression="gentle"
                gesture={s54Local >= 5.2 ? "comfortReach" : "idle"}
                mouthOpen={youngDaduMouth}
              />
              <YoungHabibCharacter
                x={s54YoungHabibX}
                y={groundYFor("youngHabib", 695)}
                flip={true}
                pose={s54YoungHabibWalking ? "sideWalk" : "front"}
                walkPhase={s54YoungHabibWalking ? frame * 0.24 : 0}
                lookX={3}
                expression="relieved"
                gesture={s54YoungHabibWalking ? "idle" : "comfortReach"}
                mouthOpen={youngHabibMouth}
              />
              {/* Shiny un-dented tin mug with steaming tea */}
              <DentedTinMugProp
                x={s54YoungHabibWalking ? s54YoungHabibX - 42 : 878}
                y={s54YoungHabibWalking ? 598 : 562}
                scale={0.92}
                dented={false}
                hasTea={true}
                steam={true}
                heldByHand="right"
              />
            </g>
          )}

          {/* S55: Tight close-up on Young Dadu swallowing overly sweet tea */}
          {isS55 && (
            <g>
              <YoungDaduCharacter
                x={620}
                y={groundYFor("youngDadu", 695)}
                lookX={3}
                expression="shocked"
                gesture="handOnHeart"
                sweatDrop={true}
                headTilt={-4}
              />
              {/* Puffed cheeks detail during comical sweet-tea gulp */}
              <g transform="translate(620, 442)">
                <ellipse
                  cx={-22}
                  cy={14}
                  rx={12}
                  ry={9}
                  fill="#e6b08a"
                  stroke="#0f172a"
                  strokeWidth={2.5}
                />
                <ellipse
                  cx={22}
                  cy={14}
                  rx={12}
                  ry={9}
                  fill="#e6b08a"
                  stroke="#0f172a"
                  strokeWidth={2.5}
                />
              </g>
              <DentedTinMugProp
                x={642}
                y={526}
                scale={0.95}
                dented={false}
                hasTea={true}
                steam={true}
                heldByHand="right"
              />
              <YoungHabibCharacter
                x={920}
                y={groundYFor("youngHabib", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="plead"
              />
            </g>
          )}

          {/* S56: Young Dadu smiles warmly & praises Young Habib; Young Habib happy jump */}
          {isS56 && (
            <g>
              <YoungDaduCharacter
                x={620}
                y={groundYFor("youngDadu", 695)}
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                bodyLean={4}
                mouthOpen={youngDaduMouth}
              />
              <DentedTinMugProp
                x={565}
                y={565}
                scale={0.9}
                dented={false}
                hasTea={true}
                steam={true}
                heldByHand="left"
              />
              <YoungHabibCharacter
                x={760}
                y={groundYFor("youngHabib", 695) + jumpArcY - Math.max(0, jumpAnt.offset)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                squashX={jumpSquashX}
                squashY={jumpSquashY}
                followThroughLag={jumpFollow}
                mouthOpen={youngHabibMouth}
              />
              {frame >= jumpActionFrame && (
                <SparkleStars
                  positions={[
                    { x: 705, y: 455, scale: 0.9, phase: 0.1 },
                    { x: 815, y: 470, scale: 0.8, phase: 1.2 },
                  ]}
                />
              )}
            </g>
          )}

          {/* S57: Back to BG03 — Habib turns dented mug fondly; Nupur asks earnestly */}
          {isS57 && (
            <g>
              <NupurCharacter
                x={635}
                y={506}
                missingRightRibbon={true}
                lookX={3}
                expression="gentle"
                gesture="plead"
                bodyLean={3}
                mouthOpen={nupurMouth}
                {...nightRim}
              />
              <HabibCharacter
                x={765}
                y={496}
                flip={true}
                lookX={3}
                expression="sad"
                gesture="idle"
                headTilt={6}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              <DentedTinMugProp
                x={818}
                y={552}
                scale={0.95}
                rot={Math.sin(frame * 0.08) * 6}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
            </g>
          )}

          {/* S58: Tight close-up on Habib's remorseful admission ("খালি বকা দেই…") */}
          {isS58 && (
            <g>
              <NupurCharacter
                x={635}
                y={506}
                missingRightRibbon={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...nightRim}
              />
              <HabibCharacter
                x={765}
                y={496}
                flip={true}
                lookX={3}
                lookY={3}
                expression="sad"
                gesture="handOnHeart"
                headTilt={10}
                tears={true}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              <DentedTinMugProp
                x={818}
                y={552}
                scale={0.95}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
            </g>
          )}

          {/* S59: Nupur compares Kalachan & Montu; Habib wipes eye & laughs softly */}
          {isS59 && (
            <g>
              <NupurCharacter
                x={635}
                y={506}
                missingRightRibbon={true}
                lookX={3}
                expression={s59LaughPhase ? "relieved" : "gentle"}
                gesture={s59LaughPhase ? "idle" : "plead"}
                headTilt={s59LaughPhase ? -5 : 0}
                mouthOpen={nupurMouth}
                {...nightRim}
              />
              <HabibCharacter
                x={765}
                y={496}
                flip={true}
                lookX={3}
                expression={s59LaughPhase ? "relieved" : "gentle"}
                gamchaMode={s59LaughPhase ? "inHand" : "shoulder"}
                gesture={s59LaughPhase ? "cough" : "handOnHeart"}
                headTilt={s59LaughPhase ? -3 : 4}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              <DentedTinMugProp
                x={818}
                y={552}
                scale={0.94}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
            </g>
          )}

          {/* S60: Pullback revealing Dadu standing warmly in open left doorway */}
          {isS60 && (
            <g>
              <DaduCharacter
                x={135}
                y={groundYFor("dadu", 695)}
                withCane={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                mouthOpen={daduMouth}
                {...nightRim}
              />
              <NupurCharacter
                x={635}
                y={506}
                missingRightRibbon={true}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
                headTilt={-4}
                {...nightRim}
              />
              <HabibCharacter
                x={765}
                y={496}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="handOnHeart"
                headTilt={3}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              <DentedTinMugProp
                x={818}
                y={552}
                scale={0.94}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
            </g>
          )}
        </svg>

        {/* Flashback warm golden dust vs Night interior lantern pulse + moonlight */}
        {isFlashback ? (
          <>
            <DustMotes count={22} color="#fef3c7" />
            {frame >= jumpActionFrame && frame < jumpActionFrame + 6 && (
              <SpeedLines
                startFrame={jumpActionFrame}
                durationFrames={5}
                direction="radial"
                color="#fef08a"
                opacity={0.55}
              />
            )}
          </>
        ) : (
          <>
            <FirelightPulse intensity={0.18} />
            <MoonlightShaft opacity={0.18} />
            <DustMotes count={14} color="#fde68a" />
          </>
        )}
      </CameraShotRig>

      {/* Warm nostalgic sepia border vignette during S54-S56 */}
      {isFlashback ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            boxShadow: "inset 0 0 110px rgba(180, 83, 9, 0.55)",
            border: "10px solid rgba(245, 158, 11, 0.35)",
          }}
        />
      ) : (
        <CinematicVignette strength={0.44} />
      )}

      <TitlePill globalSec={globalSec} />
    </div>
  );
};
