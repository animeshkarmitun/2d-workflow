import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import { CARTOON_SPRINGS } from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  HabibCharacter,
  MontuCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  TeaCupProp,
  TeaStallBackdrop,
  VillageRoadBackdrop,
} from "../components/Backdrops";
import {
  END_CARD_TEXT,
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const OUTLINE = "#0f172a";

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
    Math.round((active.startSec - SCENE_TIMES.s6Start) * FPS)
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
 * Seamless night bamboo bench extension at x=985..1270 (matching Backdrops.tsx)
 * so Habib (x=1180..1190) and Montu (x=1030) sit firmly on the bench.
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

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;

  // S42 (215.12s - 224.00s): Mutually exclusive End Card phase
  if (globalSec >= SHOT_TIMES.S42.startSec) {
    const s42StartFrame = Math.round(
      (SHOT_TIMES.S42.startSec - SCENE_TIMES.s6Start) * FPS
    );
    const cardRelFrame = Math.max(0, frame - s42StartFrame);
    const pop = spring({
      frame: cardRelFrame,
      fps: FPS,
      config: CARTOON_SPRINGS.popIn,
    });
    const bgFade = interpolate(cardRelFrame, [0, 12], [0, 1], {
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
          backgroundColor: "#0f172a",
        }}
      >
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ opacity: bgFade }}
        >
          <VillageRoadBackdrop blurred={true} showTeaSmoke={true} />
        </svg>

        {/* Soft dark translucent scrim */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            pointerEvents: "none",
          }}
        />

        <DustMotes count={24} color="#fef08a" />
        <CinematicVignette strength={0.42} />

        {/* Centered stylized Bangla End Card */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 180px",
            paddingBottom: 140,
            textAlign: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.84)",
              border: "3px solid rgba(251, 191, 36, 0.6)",
              borderRadius: 32,
              padding: "48px 70px",
              boxShadow: "0 28px 70px rgba(2, 6, 23, 0.72)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              maxWidth: 1320,
              transform: `scale(${0.84 + pop * 0.16})`,
              opacity: Math.min(1, pop),
            }}
          >
            <div
              style={{
                padding: "10px 30px",
                borderRadius: 999,
                backgroundColor: "rgba(251, 191, 36, 0.16)",
                border: "2.5px solid #fbbf24",
                color: "#fde047",
                fontSize: 30,
                fontWeight: 700,
                fontFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
                letterSpacing: "0.02em",
                marginBottom: 28,
              }}
            >
              সমাপ্ত • মন্টুর চা
            </div>

            <div
              style={{
                color: "#f8fafc",
                fontSize: 50,
                fontWeight: 700,
                lineHeight: 1.45,
                fontFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
                textShadow: "0 6px 22px rgba(2, 6, 23, 0.75)",
              }}
            >
              {END_CARD_TEXT}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // S37 - S41 (183.72s - 215.12s): BG01 Night Closing
  const habibMouth = getCharacterMouth("villain", globalSec);
  const montuMouth = getCharacterMouth("young", globalSec);
  const daduMouth = getCharacterMouth("elder", globalSec);

  const s37End = SHOT_TIMES.S37.endSec - SCENE_TIMES.s6Start; // 3.51
  const s38End = SHOT_TIMES.S38.endSec - SCENE_TIMES.s6Start; // 10.51
  const s39End = SHOT_TIMES.S39.endSec - SCENE_TIMES.s6Start; // 17.84
  const s40End = SHOT_TIMES.S40.endSec - SCENE_TIMES.s6Start; // 23.40
  const s41End = SHOT_TIMES.S41.endSec - SCENE_TIMES.s6Start; // 31.40

  const shots: CameraShot[] = [
    // S37: Closing time — Habib rests on bench, Montu brings steaming tea
    {
      startSec: 0,
      endSec: s37End,
      fromZoom: 1.12,
      toZoom: 1.24,
      focusX: 930,
      focusY: 480,
    },
    // S38a: Two-shot — Habib tastes tea, amazed ("আদা বেশি, চিনি কম…")
    {
      startSec: s37End,
      endSec: 7.4,
      fromZoom: 1.48,
      toZoom: 1.54,
      focusX: 1060,
      focusY: 470,
    },
    // S38b: Montu smiles warmly ("আপনেরটাও তো মনে রাখি, চাচা।")
    {
      startSec: 7.4,
      endSec: s38End,
      fromZoom: 1.54,
      toZoom: 1.62,
      focusX: 1040,
      focusY: 472,
    },
    // S39a: Tight close-up on Habib glistening eyes
    {
      startSec: s38End,
      endSec: 14.4,
      fromZoom: 1.9,
      toZoom: 2.0,
      focusX: 1180,
      focusY: 462,
    },
    // S39b: Deep emotional push on Habib
    {
      startSec: 14.4,
      endSec: s39End,
      fromZoom: 2.0,
      toZoom: 2.05,
      focusX: 1180,
      focusY: 460,
    },
    // S40: Dadu enters slowly from left with closing moral
    {
      startSec: s39End,
      endSec: s40End,
      fromZoom: 1.38,
      toZoom: 1.44,
      focusX: 880,
      focusY: 475,
    },
    // S41a: 8s silent warm family ending — all three smile under swaying lantern
    {
      startSec: s40End,
      endSec: 27.4,
      fromZoom: 1.38,
      toZoom: 1.18,
      focusX: 960,
      focusY: 480,
    },
    // S41b: Slow zoom out to 1.00 before gentle dissolve to End Card
    {
      startSec: 27.4,
      endSec: s41End,
      fromZoom: 1.18,
      toZoom: 1.0,
      focusX: 960,
      focusY: 495,
    },
  ];

  const currentZoom = getActiveShotZoom(shots, localSec);
  const isS37 = localSec < s37End;
  const isS38orS39 = localSec >= s37End && localSec < s39End;
  const isS40 = localSec >= s39End && localSec < s40End;
  const isS41 = localSec >= s40End;

  // S37 Montu walks carefully from 540 -> 920 holding steaming tea cup
  const s37WalkDone = localSec >= 2.15;
  const s37MontuX = interpolate(localSec, [0, 2.15], [540, 920], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // S40 Dadu slowly enters from left (380 -> 580)
  const s40WalkDone = localSec >= s39End + 1.55;
  const s40DaduX = interpolate(localSec, [s39End, s39End + 1.55], [380, 580], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gentle fade out at the very end of S41 toward End Card
  const endFadeToDark = interpolate(
    localSec,
    [s41End - 1.1, s41End],
    [0, 0.92],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const rimProps = {
    rimLightColor: "#fbbf24",
    rimLightOpacity: 0.42,
  } as const;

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
          <TeaStallBackdrop lighting="night" cleanStall={true} />
          <NightBenchExtension />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG01_night}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* S37: Habib rests tiredly on bench; Montu walks over carefully with steaming tea */}
          {isS37 && (
            <g>
              <HabibCharacter
                x={1180}
                y={536}
                flip={true}
                lookX={3}
                expression="sad"
                bodyLean={4}
                gesture="idle"
                {...rimProps}
              />
              <MontuCharacter
                x={s37MontuX}
                y={groundYFor("montu")}
                pose={s37WalkDone ? "front" : "sideWalk"}
                walkPhase={s37WalkDone ? 0 : frame * 0.22}
                lookX={3}
                expression="gentle"
                gesture={s37WalkDone ? "comfortReach" : "idle"}
                mouthOpen={montuMouth}
                {...rimProps}
              />
              <TeaCupProp
                x={s37WalkDone ? 1004 : s37MontuX + 28}
                y={s37WalkDone ? 555 : 582}
                scale={0.92}
                hasTea={true}
                steam={true}
              />
            </g>
          )}

          {/* S38–S39: Habib sips cup amazed & tears up; Montu smiles warmly */}
          {isS38orS39 && (
            <g>
              <MontuCharacter
                x={940}
                y={groundYFor("montu")}
                lookX={3}
                expression={localSec >= s38End ? "gentle" : "relieved"}
                gesture={localSec >= s38End ? "idle" : "handOnHeart"}
                bodyLean={localSec >= s38End ? -3 : 0}
                mouthOpen={montuMouth}
                {...rimProps}
              />
              <HabibCharacter
                x={1180}
                y={536}
                flip={true}
                lookX={3}
                expression={
                  localSec >= s38End
                    ? "relieved"
                    : localSec < 5.0
                      ? "shocked"
                      : "relieved"
                }
                gesture={localSec >= s38End ? "handOnHeart" : "comfortReach"}
                tears={localSec >= s38End}
                headTilt={localSec >= s38End ? 4 : 0}
                mouthOpen={habibMouth}
                {...rimProps}
              />
              {/* Cup in Habib's hand in S38, resting on bench beside him in S39 */}
              <TeaCupProp
                x={localSec >= s38End ? 1245 : 1078}
                y={localSec >= s38End ? 612 : 550}
                scale={0.92}
                hasTea={true}
                steam={true}
                heldByHand={localSec >= s38End ? "none" : "left"}
              />
            </g>
          )}

          {/* S40: Dadu enters slowly from left & delivers closing moral */}
          {isS40 && (
            <g>
              <DaduCharacter
                x={s40DaduX}
                y={groundYFor("dadu")}
                withCane={true}
                pose={s40WalkDone ? "front" : "sideWalk"}
                walkPhase={s40WalkDone ? 0 : frame * 0.18}
                lookX={3}
                expression="gentle"
                gesture={s40WalkDone ? "handOnHeart" : "idle"}
                mouthOpen={daduMouth}
                {...rimProps}
              />
              <MontuCharacter
                x={940}
                y={groundYFor("montu")}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                headTilt={-3}
                {...rimProps}
              />
              <HabibCharacter
                x={1180}
                y={536}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                tears={true}
                {...rimProps}
              />
              <TeaCupProp x={1245} y={612} scale={0.9} hasTea={true} steam={true} />
            </g>
          )}

          {/* S41: 8s silent warm family ending — three varied postures, NO twin acting */}
          {isS41 && (
            <g>
              <DaduCharacter
                x={730}
                y={groundYFor("dadu")}
                withCane={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                bodyLean={3}
                {...rimProps}
              />
              <MontuCharacter
                x={1030}
                y={566}
                lookX={-3}
                expression="relieved"
                gesture="idle"
                headTilt={-4}
                bodyLean={-2}
                {...rimProps}
              />
              <HabibCharacter
                x={1190}
                y={536}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                headTilt={3}
                bodyLean={-3}
                {...rimProps}
              />
              <TeaCupProp x={1250} y={612} scale={0.9} hasTea={true} steam={true} />
            </g>
          )}
        </svg>

        <FirelightPulse intensity={0.18} />
        <DustMotes count={18} color="#fde68a" />
      </CameraShotRig>

      <CinematicVignette strength={0.48} />
      <TitlePill globalSec={globalSec} />

      {endFadeToDark > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#0f172a",
            opacity: endFadeToDark,
            pointerEvents: "none",
            zIndex: 40,
          }}
        />
      )}
    </div>
  );
};
