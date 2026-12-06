import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  ChutuCharacter,
  MoynaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  PROJECT7_COORDINATES,
  PotterCourtyardBackdrop,
  SCENE_AMBIENT_MAP,
} from "../components/Backdrops";
import {
  BambooMacha,
  BrokenPotteryShards,
  MudPuddle,
  PottersWheelWithVase,
  RedSaluCloth,
  StrawBundleAndKiln,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  TIMED_SFX_CUES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s3Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const GROUND_Y = PROJECT7_COORDINATES.groundY;
const VERANDA_Y = PROJECT7_COORDINATES.verandaPlinthTopY;
const OUTLINE = "#0f172a";

const CANE_ENTER_SEC =
  TIMED_SFX_CUES.find((c) => c.id === "s3-cane-tap-enter")?.startSec ?? 158.52;
const CANE_EXIT_SEC =
  TIMED_SFX_CUES.find((c) => c.id === "s3-cane-tap-exit")?.startSec ?? 223.09;

function computeActiveZoom(shots: CameraShot[], sec: number): number {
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

/**
 * Woven bamboo basket (`ঝুড়ি`) placed near the macha edge where Chutu frantically
 * tries to tuck away the broken Shanti Kolosh shards in S35.
 */
const WovenHideBasket: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={3} rx={48} ry={9} fill="rgba(2, 6, 23, 0.28)" />
    <path
      d="M -44 -40 L 44 -40 L 32 0 C 16 5, -16 5, -32 0 Z"
      fill="#b45309"
      stroke={OUTLINE}
      strokeWidth={3.8}
      strokeLinejoin="round"
    />
    {[-24, -8, 8, 24].map((wx) => (
      <line
        key={wx}
        x1={wx}
        y1={-40}
        x2={wx * 0.72}
        y2={0}
        stroke="#451a03"
        strokeWidth={2.4}
      />
    ))}
    <line
      x1={-39}
      y1={-20}
      x2={39}
      y2={-20}
      stroke="#78350f"
      strokeWidth={2.6}
    />
    <rect
      x={-48}
      y={-46}
      width={96}
      height={10}
      rx={4}
      fill="#d97706"
      stroke={OUTLINE}
      strokeWidth={3.4}
    />
  </g>
);

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const chutuMouth = getCharacterMouth("chutu", globalSec);
  const moynaMouth = getCharacterMouth("moyna", globalSec);

  const chutuCourtyardY = groundYFor("chutu", GROUND_Y);
  const chutuVerandaY = groundYFor("chutu", VERANDA_Y);
  const moynaY = groundYFor("moyna", GROUND_Y);

  const shockDiscoveryFrame = toLocalFrame(SHOT_TIMES.S38.startSec);
  const resolveSnapFrame = toLocalFrame(SHOT_TIMES.S53.startSec);

  const shakeEvents: ShakeEvent[] = [
    { startFrame: shockDiscoveryFrame, durationFrames: 8, intensity: 6 },
  ];

  const shots: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S35.startSec),
      endSec: toLocalSec(SHOT_TIMES.S35.endSec),
      fromZoom: 1.34,
      toZoom: 1.48,
      focusX: 830,
      focusY: 560,
      handheldIntensity: 0.9,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S36.startSec),
      endSec: toLocalSec(SHOT_TIMES.S36.endSec),
      fromZoom: 1.02,
      toZoom: 1.12,
      focusX: 1120,
      focusY: 510,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S37.startSec),
      endSec: toLocalSec(SHOT_TIMES.S37.endSec),
      fromZoom: 1.46,
      toZoom: 1.56,
      focusX: 995,
      focusY: 485,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S38.startSec),
      endSec: toLocalSec(SHOT_TIMES.S38.endSec),
      fromZoom: 1.68,
      toZoom: 1.84,
      focusX: 985,
      focusY: 535,
      handheldIntensity: 1.2,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S39.startSec),
      endSec: toLocalSec(SHOT_TIMES.S39.endSec),
      fromZoom: 1.86,
      toZoom: 1.98,
      focusX: 1135,
      focusY: 455,
      handheldIntensity: 0.9,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S40.startSec),
      endSec: toLocalSec(SHOT_TIMES.S40.endSec),
      fromZoom: 1.48,
      toZoom: 1.6,
      focusX: 995,
      focusY: 480,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S41.startSec),
      endSec: toLocalSec(SHOT_TIMES.S41.endSec),
      fromZoom: 1.86,
      toZoom: 1.98,
      focusX: 850,
      focusY: 465,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S42.startSec),
      endSec: toLocalSec(SHOT_TIMES.S42.endSec),
      fromZoom: 1.56,
      toZoom: 1.65,
      focusX: 920,
      focusY: 478,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S43.startSec),
      endSec: toLocalSec(SHOT_TIMES.S43.endSec),
      fromZoom: 1.88,
      toZoom: 2.02,
      focusX: 985,
      focusY: 462,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S44.startSec),
      endSec: toLocalSec(SHOT_TIMES.S44.endSec),
      fromZoom: 1.52,
      toZoom: 1.62,
      focusX: 918,
      focusY: 480,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S45.startSec),
      endSec: toLocalSec(SHOT_TIMES.S45.endSec),
      fromZoom: 1.88,
      toZoom: 1.98,
      focusX: 850,
      focusY: 468,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S46.startSec),
      endSec: toLocalSec(SHOT_TIMES.S46.endSec),
      fromZoom: 1.54,
      toZoom: 1.64,
      focusX: 918,
      focusY: 478,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S47.startSec),
      endSec: toLocalSec(SHOT_TIMES.S47.endSec),
      fromZoom: 1.86,
      toZoom: 1.96,
      focusX: 985,
      focusY: 462,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S48.startSec),
      endSec: toLocalSec(SHOT_TIMES.S48.endSec),
      fromZoom: 1.12,
      toZoom: 1.04,
      focusX: 1120,
      focusY: 510,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S49.startSec),
      endSec: toLocalSec(SHOT_TIMES.S49.endSec),
      fromZoom: 1.24,
      toZoom: 1.38,
      focusX: 640,
      focusY: 530,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S50.startSec),
      endSec: toLocalSec(SHOT_TIMES.S50.endSec),
      fromZoom: 1.5,
      toZoom: 1.66,
      focusX: 600,
      focusY: 500,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S51.startSec),
      endSec: toLocalSec(SHOT_TIMES.S51.endSec),
      fromZoom: 1.72,
      toZoom: 1.84,
      focusX: 598,
      focusY: 486,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S52.startSec),
      endSec: toLocalSec(SHOT_TIMES.S52.endSec),
      fromZoom: 1.84,
      toZoom: 1.92,
      focusX: 596,
      focusY: 480,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S53.startSec),
      endSec: toLocalSec(SHOT_TIMES.S53.endSec),
      fromZoom: 1.9,
      toZoom: 1.96,
      focusX: 596,
      focusY: 474,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S54.startSec),
      endSec: toLocalSec(SHOT_TIMES.S54.endSec),
      fromZoom: 1.92,
      toZoom: 2.04,
      focusX: 596,
      focusY: 472,
    },
  ];

  const zoom = computeActiveZoom(shots, localSec);

  // Mutually exclusive story phases (zero cross-fade ghosting)
  const isS35 = globalSec < SHOT_TIMES.S35.endSec;
  const isS36 =
    globalSec >= SHOT_TIMES.S36.startSec && globalSec < SHOT_TIMES.S36.endSec;
  const isS37to41 =
    globalSec >= SHOT_TIMES.S37.startSec && globalSec < SHOT_TIMES.S42.startSec;
  const isS42to47 =
    globalSec >= SHOT_TIMES.S42.startSec && globalSec < SHOT_TIMES.S48.startSec;
  const isS48 =
    globalSec >= SHOT_TIMES.S48.startSec && globalSec < SHOT_TIMES.S49.startSec;
  const isDilemma = globalSec >= SHOT_TIMES.S49.startSec;

  // Shards shift from scattered to hidden pile mid-S35 as Chutu frantically scoops
  const shardsHidden = !isS35 || globalSec >= SHOT_TIMES.S35.startSec + 2.8;
  const shardGatherX = interpolate(
    globalSec,
    [SHOT_TIMES.S35.startSec, SHOT_TIMES.S35.startSec + 2.75],
    [838, 788],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Moyna's hobble bob synced to cane tap SFX
  const caneTapActive =
    (globalSec >= CANE_ENTER_SEC && globalSec <= CANE_ENTER_SEC + 2.5) ||
    (globalSec >= CANE_EXIT_SEC && globalSec <= CANE_EXIT_SEC + 2.5);
  const moynaWalkBob = caneTapActive ? Math.abs(Math.sin(frame * 0.42)) * 5 : 0;

  // S36 Moyna walks in from right (1620 -> 1140)
  const moynaEnterX = interpolate(
    globalSec,
    [SHOT_TIMES.S36.startSec, SHOT_TIMES.S36.endSec - 0.35],
    [1620, 1140],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // S42 Moyna steps closer for conspiratorial whisper (1140 -> 985, ~135px from Chutu at 850)
  const moynaWhisperX = interpolate(
    globalSec,
    [SHOT_TIMES.S42.startSec, SHOT_TIMES.S42.startSec + 1.4],
    [1140, 985],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // S48 Moyna exits right (1140 -> 1750)
  const moynaExitX = interpolate(
    globalSec,
    [SHOT_TIMES.S48.startSec, SHOT_TIMES.S48.endSec],
    [1140, 1750],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // S35 Chutu kneel squash on frantic scoop
  const scoopBounce = isS35 ? Math.sin(frame * 0.48) * 4 : 0;
  const shockSquash = computeSquashStretch(
    frame,
    shockDiscoveryFrame,
    FPS,
    0.1
  );
  const resolveSquash = computeSquashStretch(
    frame,
    resolveSnapFrame,
    FPS,
    0.12
  );
  const resolveFollow = computeFollowThrough(frame, resolveSnapFrame, FPS, {
    amplitude: 5,
  });

  // S49-S54 moral dilemma spotlight & vignette tightening
  const isResolve = globalSec >= SHOT_TIMES.S53.startSec;
  const dilemmaDarkness = isDilemma
    ? isResolve
      ? interpolate(
          globalSec,
          [SHOT_TIMES.S53.startSec, SHOT_TIMES.S54.endSec],
          [0.48, 0.3],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : interpolate(
          globalSec,
          [SHOT_TIMES.S49.startSec, SHOT_TIMES.S52.endSec],
          [0.34, 0.66],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
    : 0;
  const vignetteStrength = isDilemma
    ? isResolve
      ? interpolate(
          globalSec,
          [SHOT_TIMES.S53.startSec, SHOT_TIMES.S54.endSec],
          [0.46, 0.28],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : interpolate(
          globalSec,
          [SHOT_TIMES.S49.startSec, SHOT_TIMES.S52.endSec],
          [0.34, 0.68],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
    : 0.24;

  const ambientPreset = SCENE_AMBIENT_MAP.Scene3_CourtyardLateMorning;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS} shakeEvents={shakeEvents}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <PotterCourtyardBackdrop timeOfDay="lateMorning" />
          <AmbientSceneLayer
            {...ambientPreset}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Persistent Courtyard Props */}
          <PottersWheelWithVase
            x={PROJECT7_COORDINATES.wheelPos.x}
            y={PROJECT7_COORDINATES.wheelPos.y}
            spinning={false}
            showVase={true}
            vaseProgress={0.85}
          />
          <BambooMacha
            x={PROJECT7_COORDINATES.machaPos.x}
            y={PROJECT7_COORDINATES.machaPos.y}
            showSidePots={true}
          />
          <RedSaluCloth x={680} y={697} variant="crumpled" />
          <MudPuddle
            x={PROJECT7_COORDINATES.puddlePos.x}
            y={PROJECT7_COORDINATES.puddlePos.y}
          />
          <StrawBundleAndKiln
            x={PROJECT7_COORDINATES.kilnPos.x}
            y={PROJECT7_COORDINATES.kilnPos.y}
            lit={false}
            strawAmount={0.45}
          />

          {/* Shards & Woven Hiding Basket (S35 scattered -> hidden pile behind basket) */}
          {!shardsHidden ? (
            <BrokenPotteryShards
              x={shardGatherX}
              y={700}
              scale={0.95}
              variant="scattered"
            />
          ) : (
            <BrokenPotteryShards
              x={786}
              y={696}
              scale={0.9}
              variant="pile"
            />
          )}
          <WovenHideBasket x={802} y={699} scale={0.95} />

          {/* PHASE 1: S35 — Chutu frantically scooping shards behind basket */}
          {isS35 && (
            <ChutuCharacter
              x={865 + scoopBounce * 0.6}
              y={chutuCourtyardY}
              pose="kneel"
              flip={true}
              lookX={3}
              mudSplatter={true}
              sweatDrop={true}
              tremble={true}
              expression="scared"
              gesture="comfortReach"
              headTilt={8}
            />
          )}

          {/* PHASE 2: S36 — Moyna hobbles in from right, Chutu freezes guilty */}
          {isS36 && (
            <>
              <ChutuCharacter
                x={850}
                y={chutuCourtyardY}
                pose="front"
                lookX={3}
                mudSplatter={true}
                sweatDrop={true}
                tremble={true}
                expression="shocked"
                gesture="handOnHeart"
                bodyLean={-3}
              />
              <MoynaCharacter
                x={moynaEnterX}
                y={moynaY - moynaWalkBob}
                pose="sideWalk"
                flip={true}
                walkPhase={frame * 0.24}
                cane={true}
                paanCheek={true}
                expression="neutral"
              />
            </>
          )}

          {/* PHASE 3: S37–S41 — Moyna discovers broken shards & warns Chutu */}
          {isS37to41 && (
            <>
              <ChutuCharacter
                x={850}
                y={chutuCourtyardY}
                pose="front"
                lookX={3}
                mudSplatter={true}
                sweatDrop={true}
                tremble={globalSec >= SHOT_TIMES.S40.startSec}
                tears={globalSec >= SHOT_TIMES.S41.startSec}
                expression={
                  globalSec >= SHOT_TIMES.S41.startSec
                    ? "crying"
                    : globalSec >= SHOT_TIMES.S40.startSec
                      ? "scared"
                      : "ashamed"
                }
                gesture={
                  globalSec >= SHOT_TIMES.S40.startSec
                    ? "handsOnHead"
                    : globalSec >= SHOT_TIMES.S39.startSec
                      ? "plead"
                      : globalSec >= SHOT_TIMES.S38.startSec
                        ? "coverFace"
                        : "handOnHeart"
                }
                bodyLean={globalSec >= SHOT_TIMES.S40.startSec ? -5 : -3}
                headTilt={globalSec >= SHOT_TIMES.S41.startSec ? 6 : 2}
                mouthOpen={chutuMouth}
              />
              <MoynaCharacter
                x={1140}
                y={moynaY}
                pose="front"
                flip={true}
                lookX={3}
                cane={true}
                paanCheek={true}
                sweatDrop={
                  globalSec >= SHOT_TIMES.S39.startSec &&
                  globalSec < SHOT_TIMES.S40.startSec
                }
                squashX={shockSquash.scaleX}
                squashY={shockSquash.scaleY}
                expression={
                  globalSec >= SHOT_TIMES.S40.startSec
                    ? "angry"
                    : globalSec >= SHOT_TIMES.S39.startSec
                      ? "scared"
                      : globalSec >= SHOT_TIMES.S38.startSec
                        ? "shocked"
                        : "neutral"
                }
                gesture={
                  globalSec >= SHOT_TIMES.S40.startSec
                    ? "plead"
                    : globalSec >= SHOT_TIMES.S39.startSec
                      ? "armsOutPanic"
                      : globalSec >= SHOT_TIMES.S38.startSec
                        ? "waveOff"
                        : "comfortReach"
                }
                bodyLean={globalSec >= SHOT_TIMES.S39.startSec ? 5 : 2}
                headTilt={globalSec >= SHOT_TIMES.S40.startSec ? 6 : 0}
                mouthOpen={moynaMouth}
              />
            </>
          )}

          {/* PHASE 4: S42–S47 — Moyna leans in conspiratorially (~135px proximity) */}
          {isS42to47 && (
            <>
              <ChutuCharacter
                x={850}
                y={chutuCourtyardY}
                pose="front"
                lookX={3}
                lookY={globalSec >= SHOT_TIMES.S44.startSec ? 3 : 0}
                mudSplatter={true}
                sweatDrop={true}
                expression={
                  globalSec >= SHOT_TIMES.S46.startSec
                    ? "sad"
                    : globalSec >= SHOT_TIMES.S44.startSec
                      ? "ashamed"
                      : "shocked"
                }
                gesture={
                  globalSec >= SHOT_TIMES.S45.startSec
                    ? "plead"
                    : globalSec >= SHOT_TIMES.S44.startSec
                      ? "handOnHeart"
                      : "idle"
                }
                headTilt={globalSec >= SHOT_TIMES.S44.startSec ? 8 : -4}
                mouthOpen={chutuMouth}
              />
              <MoynaCharacter
                x={moynaWhisperX}
                y={moynaY}
                pose="front"
                flip={true}
                lookX={3}
                cane={true}
                paanCheek={true}
                bodyLean={7}
                headTilt={
                  globalSec >= SHOT_TIMES.S47.startSec
                    ? -4
                    : globalSec >= SHOT_TIMES.S43.startSec
                      ? 6
                      : 4
                }
                expression={
                  globalSec >= SHOT_TIMES.S47.startSec
                    ? "angry"
                    : globalSec >= SHOT_TIMES.S44.startSec &&
                        globalSec < SHOT_TIMES.S46.startSec
                      ? "gentle"
                      : "creepy"
                }
                gesture={
                  globalSec >= SHOT_TIMES.S47.startSec ||
                  (globalSec >= SHOT_TIMES.S44.startSec &&
                    globalSec < SHOT_TIMES.S45.startSec)
                    ? "waveOff"
                    : "comfortReach"
                }
                mouthOpen={moynaMouth}
              />
            </>
          )}

          {/* PHASE 5: S48 — Moyna taps cane & exits right */}
          {isS48 && (
            <>
              <ChutuCharacter
                x={850}
                y={chutuCourtyardY}
                pose="front"
                lookX={3}
                lookY={3}
                mudSplatter={true}
                expression="ashamed"
                gesture="handOnHeart"
                headTilt={10}
              />
              <MoynaCharacter
                x={moynaExitX}
                y={moynaY - moynaWalkBob}
                pose="sideWalk"
                flip={false}
                walkPhase={frame * 0.24}
                cane={true}
                paanCheek={true}
                expression="gentle"
                mouthOpen={moynaMouth}
              />
            </>
          )}

          {/* PHASE 6: S49–S54 — Chutu sits alone on veranda edge; dilemma -> resolve */}
          {isDilemma && (
            <ChutuCharacter
              x={595}
              y={chutuVerandaY}
              pose={isResolve ? "front" : "kneel"}
              lookX={isResolve ? 3 : 2}
              lookY={isResolve ? 0 : 3}
              mudSplatter={true}
              tears={
                globalSec >= SHOT_TIMES.S51.startSec &&
                globalSec < SHOT_TIMES.S53.startSec
              }
              tremble={
                globalSec >= SHOT_TIMES.S50.startSec &&
                globalSec < SHOT_TIMES.S52.endSec
              }
              expression={
                isResolve
                  ? "gentle"
                  : globalSec >= SHOT_TIMES.S52.startSec
                    ? "crying"
                    : globalSec >= SHOT_TIMES.S50.startSec
                      ? "ashamed"
                      : "sad"
              }
              gesture={
                isResolve || globalSec >= SHOT_TIMES.S52.startSec
                  ? "handOnHeart"
                  : globalSec >= SHOT_TIMES.S51.startSec
                    ? "plead"
                    : globalSec >= SHOT_TIMES.S50.startSec
                      ? "coverFace"
                      : "idle"
              }
              headTilt={
                isResolve
                  ? -2
                  : globalSec >= SHOT_TIMES.S50.startSec
                    ? 12
                    : 8
              }
              squashX={resolveSquash.scaleX}
              squashY={resolveSquash.scaleY}
              followThroughLag={isResolve ? resolveFollow : 0}
              mouthOpen={chutuMouth}
            />
          )}
        </svg>
      </CameraShotRig>

      <DustMotes count={isDilemma ? 14 : 20} color="#fef3c7" />
      {isDilemma && (
        <DramaticSpotlight
          xPct={50}
          yPct={46}
          color={
            isResolve
              ? "rgba(254, 240, 138, 0.24)"
              : "rgba(254, 243, 199, 0.12)"
          }
          darkness={dilemmaDarkness}
        />
      )}
      <CinematicVignette strength={vignetteStrength} />
    </AbsoluteFill>
  );
};
