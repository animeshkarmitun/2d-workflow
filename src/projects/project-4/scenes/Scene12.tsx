import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  HabibCharacter,
  KalachanGoat,
  MontuCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  TeaStallBackdrop,
  VillageRoadBackdrop,
} from "../components/Backdrops";
import {
  DentedTinMugProp,
  SparkleStars,
  TeaCupProp,
} from "../components/Props";
import {
  END_CARD_TEXT,
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  getKalachanMouth,
} from "../storyData";

const OUTLINE = "#0f172a";
const S12_START = SCENE_TIMES.s12Start;
const localOf = (globalSec: number) => Number((globalSec - S12_START).toFixed(3));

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
    Math.round((active.startSec - S12_START) * FPS)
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

/**
 * Seamless night bamboo bench extension at x=980..1270 so Habib & Montu sit firmly.
 */
const NightBenchExtension: React.FC = () => (
  <g>
    <ellipse cx={1128} cy={698} rx={155} ry={10} fill="rgba(2, 6, 23, 0.34)" />
    {[1035, 1215].map((lx) => (
      <g key={lx}>
        <line
          x1={lx}
          y1={642}
          x2={lx - 10}
          y2={695}
          stroke={OUTLINE}
          strokeWidth={12}
          strokeLinecap="round"
        />
        <line
          x1={lx}
          y1={642}
          x2={lx - 10}
          y2={695}
          stroke="#a16207"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <line
          x1={lx + 18}
          y1={642}
          x2={lx + 26}
          y2={695}
          stroke={OUTLINE}
          strokeWidth={12}
          strokeLinecap="round"
        />
        <line
          x1={lx + 18}
          y1={642}
          x2={lx + 26}
          y2={695}
          stroke="#854d0e"
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>
    ))}
    <rect
      x={980}
      y={628}
      width={290}
      height={18}
      rx={7}
      fill="#713f12"
      stroke={OUTLINE}
      strokeWidth={3.8}
    />
    <line
      x1={986}
      y1={636}
      x2={1262}
      y2={636}
      stroke={OUTLINE}
      strokeWidth={2.2}
      opacity={0.4}
    />
  </g>
);

const SCENE12_SHOTS: CameraShot[] = [
  // S75: Tired Habib rests on bench; Montu brings ginger-tea cup
  {
    startSec: localOf(SHOT_TIMES.S75.startSec),
    endSec: localOf(SHOT_TIMES.S75.endSec),
    fromZoom: 1.08,
    toZoom: 1.24,
    focusX: 940,
    focusY: 500,
  },
  // S76: Habib drinks amazed; Montu smiles ("আপনেরটাও তো মনে রাখি, চাচা।")
  {
    startSec: localOf(SHOT_TIMES.S76.startSec),
    endSec: localOf(SHOT_TIMES.S76.startSec) + 3.8,
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 1050,
    focusY: 505,
  },
  {
    startSec: localOf(SHOT_TIMES.S76.startSec) + 3.8,
    endSec: localOf(SHOT_TIMES.S76.endSec),
    fromZoom: 1.64,
    toZoom: 1.74,
    focusX: 1005,
    focusY: 505,
  },
  // S77: Mug Gift Climax — Habib takes dented tin mug off shelf & gives to Montu
  {
    startSec: localOf(SHOT_TIMES.S77.startSec),
    endSec: localOf(SHOT_TIMES.S77.startSec) + 3.2,
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 960,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S77.startSec) + 3.2,
    endSec: localOf(SHOT_TIMES.S77.endSec),
    fromZoom: 1.64,
    toZoom: 1.76,
    focusX: 950,
    focusY: 505,
  },
  // S78: Tight close-up on Montu clutching dented mug to his chest
  {
    startSec: localOf(SHOT_TIMES.S78.startSec),
    endSec: localOf(SHOT_TIMES.S78.endSec),
    fromZoom: 1.9,
    toZoom: 2.05,
    focusX: 840,
    focusY: 495,
  },
  // S79: Dadu enters from left delivering moral + Kalachan pokes head in from right
  {
    startSec: localOf(SHOT_TIMES.S79.startSec),
    endSec: localOf(SHOT_TIMES.S79.startSec) + 3.7,
    fromZoom: 1.36,
    toZoom: 1.46,
    focusX: 740,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S79.startSec) + 3.7,
    endSec: localOf(SHOT_TIMES.S79.endSec),
    fromZoom: 1.32,
    toZoom: 1.16,
    focusX: 980,
    focusY: 495,
  },
  // S80: Final warm laugh + smooth wide pullback
  {
    startSec: localOf(SHOT_TIMES.S80.startSec),
    endSec: localOf(SHOT_TIMES.S80.endSec),
    fromZoom: 1.38,
    toZoom: 1.0,
    focusX: 1020,
    focusY: 495,
  },
];

export const Scene12: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = S12_START + localSec;

  const isEndCard = globalSec >= SHOT_TIMES.S81.startSec;

  // Mutually Exclusive End Card (S81)
  if (isEndCard) {
    const endCardEnterFrame = Math.round(
      (SHOT_TIMES.S81.startSec - S12_START) * FPS
    );
    const cardPop = spring({
      frame: Math.max(0, frame - endCardEnterFrame),
      fps: FPS,
      config: CARTOON_SPRINGS.popIn,
    });
    const fadeOutEnd = interpolate(
      globalSec,
      [SHOT_TIMES.S81.endSec - 0.8, SHOT_TIMES.S81.endSec],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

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
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <VillageRoadBackdrop blurred={true} showTeaSmoke={true} />
        </svg>
        <DustMotes count={22} color="#fef3c7" />
        <CinematicVignette strength={0.5} />

        {/* Centered End Card */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 140px",
            opacity: Math.min(1, cardPop) * fadeOutEnd,
            transform: `scale(${0.92 + cardPop * 0.08})`,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: "3px solid #fbbf24",
              borderRadius: 32,
              padding: "46px 68px",
              boxShadow: "0 24px 60px rgba(2, 6, 23, 0.72)",
              textAlign: "center",
              maxWidth: 1180,
            }}
          >
            <div
              style={{
                color: "#fbbf24",
                fontSize: 54,
                fontWeight: 800,
                fontFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
                marginBottom: 20,
                letterSpacing: "0.01em",
              }}
            >
              সমাপ্ত • মন্টুর চা
            </div>
            <div
              style={{
                height: 2,
                width: 240,
                backgroundColor: "rgba(251, 191, 36, 0.45)",
                margin: "0 auto 24px",
              }}
            />
            <div
              style={{
                color: "#fef3c7",
                fontSize: 34,
                fontWeight: 600,
                lineHeight: 1.5,
                fontFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
              }}
            >
              {END_CARD_TEXT}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Night Stall Shots (S75–S80)
  const zoom = getActiveShotZoom(SCENE12_SHOTS, localSec);

  const habibMouth = getCharacterMouth("habib", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const daduMouth = getCharacterMouth("dadu", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);

  const isS75 = globalSec < SHOT_TIMES.S75.endSec;
  const isS76 =
    globalSec >= SHOT_TIMES.S76.startSec && globalSec < SHOT_TIMES.S76.endSec;
  const isS77 =
    globalSec >= SHOT_TIMES.S77.startSec && globalSec < SHOT_TIMES.S77.endSec;
  const isS78 =
    globalSec >= SHOT_TIMES.S78.startSec && globalSec < SHOT_TIMES.S78.endSec;
  const isS79 =
    globalSec >= SHOT_TIMES.S79.startSec && globalSec < SHOT_TIMES.S79.endSec;
  const isS80 = globalSec >= SHOT_TIMES.S80.startSec;

  const isMugTaken = globalSec >= SHOT_TIMES.S77.startSec;

  const nightRim = {
    rimLightColor: "#fbbf24",
    rimLightOpacity: 0.42,
  } as const;

  // S75 Montu walk from 600 -> 920 carrying steaming teacup + arrival settle
  const s75WalkT = interpolate(localSec, [0, 1.8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s75MontuX = interpolate(s75WalkT, [0, 1], [600, 920]);
  const s75MontuWalking = localSec < 1.8;
  const s75ArriveFrame = Math.round(1.8 * FPS);
  const s75MontuSq = computeSquashStretch(frame, s75ArriveFrame, FPS, 0.08);
  const s75MontuFollow = computeFollowThrough(frame, s75ArriveFrame, FPS, {
    delayFrames: 2,
    amplitude: 3.5,
  });

  // S76 Habib stunned -> relieved after tasting extra ginger / less sugar
  const s76Local = globalSec - SHOT_TIMES.S76.startSec;
  const s76HabibRelieved = s76Local >= 2.8;

  // S77-S78 Mug gift & Montu clutch squash/follow-through
  const s77GiftFrame = Math.round((489.92 - S12_START) * FPS);
  const s77HabibSq = computeSquashStretch(frame, s77GiftFrame, FPS, 0.07);
  const s77HabibFollow = computeFollowThrough(frame, s77GiftFrame, FPS, {
    delayFrames: 2,
    amplitude: 3.2,
  });
  const s77MontuSq = computeSquashStretch(frame, s77GiftFrame + 4, FPS, 0.08);
  const s77MontuFollow = computeFollowThrough(frame, s77GiftFrame + 4, FPS, {
    delayFrames: 2,
    amplitude: 3.8,
  });

  const s78ClutchFrame = Math.round(
    (SHOT_TIMES.S78.startSec + 0.15 - S12_START) * FPS
  );
  const s78MontuSq = computeSquashStretch(frame, s78ClutchFrame, FPS, 0.09);
  const s78MontuFollow = computeFollowThrough(frame, s78ClutchFrame, FPS, {
    delayFrames: 2,
    amplitude: 3.5,
  });

  // S79 Dadu entrance from left (360 -> 560) & Kalachan pokeHead from right (1600 -> 1440)
  const s79Local = globalSec - SHOT_TIMES.S79.startSec;
  const s79DaduWalkT = interpolate(s79Local, [0, 1.8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s79DaduX = interpolate(s79DaduWalkT, [0, 1], [360, 560]);
  const s79DaduWalking = s79Local < 1.8;
  const s79DaduArriveFrame = Math.round(
    (SHOT_TIMES.S79.startSec + 1.8 - S12_START) * FPS
  );
  const s79DaduSq = computeSquashStretch(frame, s79DaduArriveFrame, FPS, 0.07);
  const s79DaduFollow = computeFollowThrough(frame, s79DaduArriveFrame, FPS, {
    delayFrames: 3,
    amplitude: 3.0,
  });

  const showKalachanInS79 = globalSec >= 501.5;
  const kalachanPokeT = interpolate(globalSec, [501.5, 502.3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s79KalachanX = interpolate(kalachanPokeT, [0, 1], [1640, 1440]);

  // S80 gentle fade into End Card over final 0.7s
  const endTransitionOpacity = interpolate(
    globalSec,
    [SHOT_TIMES.S80.endSec - 0.7, SHOT_TIMES.S80.endSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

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
      <CameraShotRig shots={SCENE12_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <TeaStallBackdrop
            lighting="night"
            cleanStall={true}
            cupsOnShelf={6}
            showDentedMugOnShelf={!isMugTaken}
            jarLabels={true}
            showCashbox={true}
          />
          <NightBenchExtension />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG01_night}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* S75: Tired Habib on bench; Montu walks in carrying steaming tea */}
          {isS75 && (
            <g>
              <MontuCharacter
                x={s75MontuX}
                y={groundYFor("montu", 695)}
                pose={s75MontuWalking ? "sideWalk" : "front"}
                walkPhase={s75MontuWalking ? frame * 0.22 : 0}
                lookX={3}
                expression="gentle"
                gesture={s75MontuWalking ? "idle" : "comfortReach"}
                squashX={s75MontuSq.scaleX}
                squashY={s75MontuSq.scaleY}
                followThroughLag={s75MontuFollow}
                mouthOpen={montuMouth}
                {...nightRim}
              />
              <TeaCupProp
                x={s75MontuWalking ? s75MontuX + 42 : 998}
                y={s75MontuWalking ? 592 : groundYFor("montu", 695) + 12}
                scale={0.94}
                hasTea={true}
                steam={true}
                heldByHand="right"
              />
              <HabibCharacter
                x={1180}
                y={536}
                flip={true}
                lookX={3}
                expression="sad"
                headTilt={7}
                gesture="idle"
                mouthOpen={habibMouth}
                {...nightRim}
              />
            </g>
          )}

          {/* S76: Habib drinks amazed; Montu smiles warmly */}
          {isS76 && (
            <g>
              <MontuCharacter
                x={920}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="gentle"
                gesture="handOnHeart"
                bodyLean={-2}
                mouthOpen={montuMouth}
                {...nightRim}
              />
              <HabibCharacter
                x={1180}
                y={536}
                flip={true}
                lookX={3}
                expression={s76HabibRelieved ? "relieved" : "shocked"}
                gesture="comfortReach"
                headTilt={s76HabibRelieved ? 4 : 0}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              <TeaCupProp
                x={1078}
                y={551}
                scale={0.94}
                hasTea={true}
                steam={true}
                heldByHand="left"
              />
            </g>
          )}

          {/* S77: Mug Gift Climax — Habib extends dented tin mug to amazed Montu */}
          {isS77 && (
            <g>
              <MontuCharacter
                x={840}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="shocked"
                gesture="plead"
                squashX={s77MontuSq.scaleX}
                squashY={s77MontuSq.scaleY}
                followThroughLag={s77MontuFollow}
                mouthOpen={montuMouth}
                {...nightRim}
              />
              <HabibCharacter
                x={1080}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                headTilt={4}
                squashX={s77HabibSq.scaleX}
                squashY={s77HabibSq.scaleY}
                followThroughLag={s77HabibFollow}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              <DentedTinMugProp
                x={978}
                y={groundYFor("habib", 695) + 15}
                scale={0.96}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
              {/* Tea cup resting on night bench */}
              <TeaCupProp x={1225} y={612} scale={0.9} hasTea={true} steam={true} />
            </g>
          )}

          {/* S78: Tight close-up on Montu clutching dented mug to his chest with tears */}
          {isS78 && (
            <g>
              <MontuCharacter
                x={840}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                tears={true}
                headTilt={-4}
                squashX={s78MontuSq.scaleX}
                squashY={s78MontuSq.scaleY}
                followThroughLag={s78MontuFollow}
                mouthOpen={montuMouth}
                {...nightRim}
              />
              <DentedTinMugProp
                x={856}
                y={groundYFor("montu", 695) + 14}
                scale={0.94}
                dented={true}
                hasTea={false}
                heldByHand="right"
              />
              <HabibCharacter
                x={1080}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...nightRim}
              />
              <SparkleStars
                positions={[
                  { x: 805, y: 515, scale: 0.78, phase: 0.2 },
                  { x: 895, y: 525, scale: 0.72, phase: 1.4 },
                ]}
              />
              <TeaCupProp x={1225} y={612} scale={0.9} hasTea={true} steam={true} />
            </g>
          )}

          {/* S79: Dadu delivers closing moral from left + Kalachan pokes head in from right */}
          {isS79 && (
            <g>
              <DaduCharacter
                x={s79DaduX}
                y={groundYFor("dadu", 695)}
                withCane={true}
                pose={s79DaduWalking ? "sideWalk" : "front"}
                walkPhase={s79DaduWalking ? frame * 0.2 : 0}
                lookX={3}
                expression="gentle"
                gesture={s79DaduWalking ? "idle" : "handOnHeart"}
                squashX={s79DaduSq.scaleX}
                squashY={s79DaduSq.scaleY}
                followThroughLag={s79DaduFollow}
                mouthOpen={daduMouth}
                {...nightRim}
              />
              <MontuCharacter
                x={840}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="handOnHeart"
                mouthOpen={montuMouth}
                {...nightRim}
              />
              <DentedTinMugProp
                x={824}
                y={groundYFor("montu", 695) + 14}
                scale={0.92}
                dented={true}
                hasTea={false}
                heldByHand="left"
              />
              <HabibCharacter
                x={1080}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
                {...nightRim}
              />
              <TeaCupProp x={1225} y={612} scale={0.9} hasTea={true} steam={true} />
              {showKalachanInS79 && (
                <KalachanGoat
                  x={s79KalachanX}
                  y={groundYFor("kalachan", 695)}
                  flip={true}
                  pose="pokeHead"
                  expression="happy"
                  mouthOpen={kalachanMouth}
                  {...nightRim}
                />
              )}
            </g>
          )}

          {/* S80: Final warm laugh — Dadu, Montu & Habib on bench, Kalachan poking head in! */}
          {isS80 && (
            <g>
              <DaduCharacter
                x={730}
                y={groundYFor("dadu", 695)}
                withCane={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                bodyLean={3}
                {...nightRim}
              />
              <MontuCharacter
                x={1030}
                y={560}
                lookX={-3}
                expression="relieved"
                gesture="handOnHeart"
                headTilt={-4}
                bodyLean={-2}
                {...nightRim}
              />
              <DentedTinMugProp
                x={1044}
                y={574}
                scale={0.88}
                dented={true}
                hasTea={false}
                heldByHand="right"
              />
              <HabibCharacter
                x={1190}
                y={536}
                flip={true}
                lookX={globalSec >= 503.8 ? -3 : 3}
                expression="relieved"
                gesture="idle"
                headTilt={3}
                bodyLean={-3}
                mouthOpen={habibMouth}
                {...nightRim}
              />
              <TeaCupProp x={1248} y={612} scale={0.9} hasTea={true} steam={true} />
              <KalachanGoat
                x={1440}
                y={groundYFor("kalachan", 695)}
                flip={true}
                pose="pokeHead"
                expression="happy"
                mouthOpen={kalachanMouth}
                {...nightRim}
              />
            </g>
          )}
        </svg>

        <FirelightPulse intensity={0.18} />
        <DustMotes count={16} color="#fde68a" />
      </CameraShotRig>

      <CinematicVignette strength={0.44} />
      <TitlePill globalSec={globalSec} />

      {endTransitionOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#0f172a",
            opacity: endTransitionOpacity,
            pointerEvents: "none",
            zIndex: 40,
          }}
        />
      )}
    </div>
  );
};
