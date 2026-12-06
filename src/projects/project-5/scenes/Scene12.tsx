import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LOCATIONS,
  MasterWoodenRadioProp,
  MontuHomeBackdrop,
  NitaiCounterOverlay,
  NitaiShopBackdrop,
  SolderingIronProp,
  SpringProp,
  TweezersProp,
} from "../components/Backdrops";
import {
  HabibCharacter,
  MontuCharacter,
  NitaiCharacter,
  groundYFor,
} from "../components/Cast";
import {
  LocationPillOverlay,
  computeActiveZoom,
} from "../components/SceneOverlays";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const S12_START = SCENE_TIMES.s12Start;
const localOf = (globalSec: number) =>
  Number((globalSec - S12_START).toFixed(3));

const SCENE12_HOME_SHOTS: CameraShot[] = [
  // S62: Montu crouched sad by piri; Habib walks in holding Master's wooden radio
  {
    startSec: localOf(SHOT_TIMES.S62.startSec),
    endSec: localOf(SHOT_TIMES.S62.endSec),
    fromZoom: 1.08,
    toZoom: 1.24,
    focusX: 880,
    focusY: 515,
  },
  // S63: Habib kneels beside Montu, placing the wooden radio down
  {
    startSec: localOf(SHOT_TIMES.S63.startSec),
    endSec: localOf(SHOT_TIMES.S63.startSec) + 4.4,
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 830,
    focusY: 540,
  },
  {
    startSec: localOf(SHOT_TIMES.S63.startSec) + 4.4,
    endSec: localOf(SHOT_TIMES.S63.endSec),
    fromZoom: 1.54,
    toZoom: 1.66,
    focusX: 845,
    focusY: 535,
  },
  // S64: Tight close-up on Montu looking from radio to Habib, nodding slowly
  {
    startSec: localOf(SHOT_TIMES.S64.startSec),
    endSec: localOf(SHOT_TIMES.S64.endSec),
    fromZoom: 1.78,
    toZoom: 1.88,
    focusX: 710,
    focusY: 525,
  },
];

const SCENE12_SHOP_SHOTS: CameraShot[] = [
  // S65: Nitai inspects open wooden radio; Montu ashamed, Habib watchful
  {
    startSec: localOf(SHOT_TIMES.S65.startSec),
    endSec: localOf(SHOT_TIMES.S65.startSec) + 2.9,
    fromZoom: 1.14,
    toZoom: 1.26,
    focusX: 980,
    focusY: 490,
  },
  {
    startSec: localOf(SHOT_TIMES.S65.startSec) + 2.9,
    endSec: localOf(SHOT_TIMES.S65.endSec),
    fromZoom: 1.54,
    toZoom: 1.64,
    focusX: 935,
    focusY: 490,
  },
  // S66: Two-shot — Nitai holds worn spring in tweezers
  {
    startSec: localOf(SHOT_TIMES.S66.startSec),
    endSec: localOf(SHOT_TIMES.S66.startSec) + 4.2,
    fromZoom: 1.58,
    toZoom: 1.66,
    focusX: 1070,
    focusY: 475,
  },
  {
    startSec: localOf(SHOT_TIMES.S66.startSec) + 4.2,
    endSec: localOf(SHOT_TIMES.S66.endSec),
    fromZoom: 1.66,
    toZoom: 1.74,
    focusX: 1055,
    focusY: 485,
  },
  // S67: Habib leans in eager ("ওর হাতের দোষ নাই?"), Nitai calm
  {
    startSec: localOf(SHOT_TIMES.S67.startSec),
    endSec: localOf(SHOT_TIMES.S67.startSec) + 2.4,
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 830,
    focusY: 475,
  },
  {
    startSec: localOf(SHOT_TIMES.S67.startSec) + 2.4,
    endSec: localOf(SHOT_TIMES.S67.endSec),
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 1085,
    focusY: 475,
  },
  // S68: Tight close-up on Montu ("ঠিক জায়গায়?")
  {
    startSec: localOf(SHOT_TIMES.S68.startSec),
    endSec: localOf(SHOT_TIMES.S68.endSec),
    fromZoom: 1.86,
    toZoom: 1.95,
    focusX: 855,
    focusY: 485,
  },
  // S69: Counter work two-shot — Montu presses new spring into radio, Nitai guides with soldering iron
  {
    startSec: localOf(SHOT_TIMES.S69.startSec),
    endSec: localOf(SHOT_TIMES.S69.startSec) + 4.0,
    fromZoom: 1.56,
    toZoom: 1.64,
    focusX: 1005,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S69.startSec) + 4.0,
    endSec: localOf(SHOT_TIMES.S69.endSec),
    fromZoom: 1.64,
    toZoom: 1.74,
    focusX: 965,
    focusY: 485,
  },
  // S70: Three-shot — radio plays, Montu grins, Habib shines, Nitai nods
  {
    startSec: localOf(SHOT_TIMES.S70.startSec),
    endSec: localOf(SHOT_TIMES.S70.endSec),
    fromZoom: 1.32,
    toZoom: 1.4,
    focusX: 960,
    focusY: 485,
  },
  // S71: Nitai raises loupe ("শুক্রবার আইসো"), Montu looks to Habib, Habib nods warmly
  {
    startSec: localOf(SHOT_TIMES.S71.startSec),
    endSec: localOf(SHOT_TIMES.S71.startSec) + 3.8,
    fromZoom: 1.44,
    toZoom: 1.52,
    focusX: 1090,
    focusY: 475,
  },
  {
    startSec: localOf(SHOT_TIMES.S71.startSec) + 3.8,
    endSec: localOf(SHOT_TIMES.S71.endSec),
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 810,
    focusY: 485,
  },
];

export const Scene12: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = S12_START + localSec;

  const isHomeBeat = globalSec < SHOT_TIMES.S65.startSec;
  const habibMouth = getCharacterMouth("habib", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const nitaiMouth = getCharacterMouth("nitai", globalSec);

  // =========================================================================
  // PART A: S62–S64 (Montu's Hut, BG06)
  // =========================================================================
  if (isHomeBeat) {
    const zoom = computeActiveZoom(SCENE12_HOME_SHOTS, localSec);
    const isS62 = globalSec < SHOT_TIMES.S62.endSec;
    const isS63 =
      globalSec >= SHOT_TIMES.S63.startSec && globalSec < SHOT_TIMES.S63.endSec;
    const isS64 = globalSec >= SHOT_TIMES.S64.startSec;

    const homeRim = {
      rimLightColor: "#fb923c",
      rimLightOpacity: 0.44,
    } as const;

    // S62 Habib walks in carrying wooden radio (1145 -> 1040)
    const s62WalkT = interpolate(localSec, [0, 1.5], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const s62HabibX = interpolate(s62WalkT, [0, 1], [1145, 1040]);
    const s62Walking = localSec < 1.5;
    const s62ArriveFrame = Math.round(1.5 * FPS);
    const s62HabibSq = computeSquashStretch(frame, s62ArriveFrame, FPS, 0.07);
    const s62HabibFollow = computeFollowThrough(frame, s62ArriveFrame, FPS, {
      delayFrames: 2,
      amplitude: 3.0,
    });

    // S63 Habib kneel squash
    const s63KneelFrame = Math.round(
      (SHOT_TIMES.S63.startSec + 0.15 - S12_START) * FPS
    );
    const s63HabibSq = computeSquashStretch(frame, s63KneelFrame, FPS, 0.08);
    const s63HabibFollow = computeFollowThrough(frame, s63KneelFrame, FPS, {
      delayFrames: 2,
      amplitude: 3.2,
    });

    // S64 Montu looks from radio up to Habib and nods gently
    const s64Local = globalSec - SHOT_TIMES.S64.startSec;
    const s64Nod =
      s64Local >= 0.8 ? Math.sin((s64Local - 0.8) * Math.PI * 2.1) * 5.5 : 0;

    return (
      <div
        style={{
          width: 1920,
          height: 1080,
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#1c120c",
        }}
      >
        <CameraShotRig shots={SCENE12_HOME_SHOTS} fps={FPS}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ display: "block" }}
          >
            <MontuHomeBackdrop />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG06}
              cameraZoom={zoom}
              fps={FPS}
            />

            {/* S62: Montu crouched by piri; Habib enters holding wooden radio */}
            {isS62 && (
              <g>
                <MontuCharacter
                  x={735}
                  y={555}
                  pose="kneel"
                  lookX={globalSec >= 367.2 ? 3 : 0}
                  lookY={globalSec >= 367.2 ? 0 : 3}
                  expression="sad"
                  headTilt={10}
                  gesture="idle"
                  mouthOpen={montuMouth}
                  {...homeRim}
                />
                <HabibCharacter
                  x={s62HabibX}
                  y={groundYFor("habib", 695)}
                  flip={true}
                  pose={s62Walking ? "sideWalk" : "front"}
                  walkPhase={s62Walking ? frame * 0.22 : 0}
                  lookX={3}
                  expression="neutral"
                  gesture={s62Walking ? "idle" : "plead"}
                  gamchaMode="shoulder"
                  pocketPapers={0}
                  squashX={s62HabibSq.scaleX}
                  squashY={s62HabibSq.scaleY}
                  followThroughLag={s62HabibFollow}
                  mouthOpen={habibMouth}
                  {...homeRim}
                />
                <MasterWoodenRadioProp
                  x={s62Walking ? s62HabibX - 36 : 1008}
                  y={555}
                  scale={0.76}
                  openShell={false}
                  springState="worn"
                />
              </g>
            )}

            {/* S63: Habib kneels placing MasterWoodenRadioProp grounded beside Montu */}
            {isS63 && (
              <g>
                <MontuCharacter
                  x={710}
                  y={555}
                  pose="kneel"
                  lookX={3}
                  expression={globalSec >= 375.5 ? "gentle" : "sad"}
                  headTilt={4}
                  gesture="idle"
                  mouthOpen={montuMouth}
                  {...homeRim}
                />
                <MasterWoodenRadioProp
                  x={815}
                  y={662}
                  scale={0.86}
                  openShell={false}
                  springState="worn"
                />
                <HabibCharacter
                  x={925}
                  y={groundYFor("habib", 695)}
                  flip={true}
                  pose="kneel"
                  lookX={3}
                  expression="gentle"
                  gesture="comfortReach"
                  gamchaMode="shoulder"
                  pocketPapers={0}
                  headTilt={4}
                  squashX={s63HabibSq.scaleX}
                  squashY={s63HabibSq.scaleY}
                  followThroughLag={s63HabibFollow}
                  mouthOpen={habibMouth}
                  {...homeRim}
                />
              </g>
            )}

            {/* S64: Tight close-up on Montu looking from radio to Habib, nodding */}
            {isS64 && (
              <g>
                <MontuCharacter
                  x={710}
                  y={555}
                  pose="kneel"
                  lookX={3}
                  lookY={s64Local < 0.8 ? 3 : 0}
                  expression="relieved"
                  headTilt={4 + s64Nod}
                  gesture="handOnHeart"
                  mouthOpen={montuMouth}
                  {...homeRim}
                />
                <MasterWoodenRadioProp
                  x={815}
                  y={662}
                  scale={0.86}
                  openShell={false}
                  springState="worn"
                />
                <HabibCharacter
                  x={925}
                  y={groundYFor("habib", 695)}
                  flip={true}
                  pose="kneel"
                  lookX={3}
                  expression="gentle"
                  gesture="idle"
                  gamchaMode="shoulder"
                  pocketPapers={0}
                  {...homeRim}
                />
              </g>
            )}
          </svg>

          <FirelightPulse intensity={0.22} />
          <DustMotes count={18} color="#fde68a" />
        </CameraShotRig>

        <CinematicVignette strength={0.44} />
        <LocationPillOverlay globalSec={globalSec} sceneStartSec={S12_START} />
      </div>
    );
  }

  // =========================================================================
  // PART B: S65–S71 (Nitai Mistri's Town Shop, BG09)
  // =========================================================================
  const zoom = computeActiveZoom(SCENE12_SHOP_SHOTS, localSec);
  const isS65 =
    globalSec >= SHOT_TIMES.S65.startSec && globalSec < SHOT_TIMES.S65.endSec;
  const isS66 =
    globalSec >= SHOT_TIMES.S66.startSec && globalSec < SHOT_TIMES.S66.endSec;
  const isS67 =
    globalSec >= SHOT_TIMES.S67.startSec && globalSec < SHOT_TIMES.S67.endSec;
  const isS68 =
    globalSec >= SHOT_TIMES.S68.startSec && globalSec < SHOT_TIMES.S68.endSec;
  const isS69 =
    globalSec >= SHOT_TIMES.S69.startSec && globalSec < SHOT_TIMES.S69.endSec;
  const isS70 =
    globalSec >= SHOT_TIMES.S70.startSec && globalSec < SHOT_TIMES.S70.endSec;
  const isS71 = globalSec >= SHOT_TIMES.S71.startSec;

  const shopRim = {
    rimLightColor: "#fde68a",
    rimLightOpacity: 0.34,
  } as const;

  const s69SpringSeated = globalSec >= 409.5;
  const s69SnapFrame = Math.round((409.5 - S12_START) * FPS);
  const s69MontuSq = computeSquashStretch(frame, s69SnapFrame, FPS, 0.08);
  const s69MontuFollow = computeFollowThrough(frame, s69SnapFrame, FPS, {
    delayFrames: 2,
    amplitude: 3.2,
  });

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#2d1c11",
      }}
    >
      <CameraShotRig shots={SCENE12_SHOP_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <NitaiShopBackdrop />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG09}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* S65: Nitai leans over open radio behind counter; Montu ashamed, Habib watchful */}
          {isS65 && (
            <g>
              <HabibCharacter
                x={620}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression="neutral"
                gesture="handOnHeart"
                gamchaMode="shoulder"
                pocketPapers={0}
                mouthOpen={habibMouth}
                {...shopRim}
              />
              <MontuCharacter
                x={855}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="ashamed"
                headTilt={8}
                gesture={globalSec >= 385.6 ? "plead" : "idle"}
                mouthOpen={montuMouth}
                {...shopRim}
              />
              <NitaiCharacter
                x={1150}
                y={groundYFor("nitai", 695)}
                flip={true}
                lookX={3}
                loupeDown={true}
                bodyLean={-8}
                expression="neutral"
                gesture="plead"
                mouthOpen={nitaiMouth}
                {...shopRim}
              />
              <NitaiCounterOverlay showRestingTools={false} />
              <MasterWoodenRadioProp
                x={985}
                y={474}
                scale={0.86}
                openShell={true}
                springState="worn"
              />
            </g>
          )}

          {/* S66: Two-shot — Nitai holds worn spring up in tweezers */}
          {isS66 && (
            <g>
              <HabibCharacter
                x={620}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression="neutral"
                gesture="idle"
                gamchaMode="shoulder"
                pocketPapers={0}
                {...shopRim}
              />
              <MontuCharacter
                x={855}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression={globalSec >= 393.0 ? "sad" : "shocked"}
                headTilt={-4}
                gesture="idle"
                mouthOpen={montuMouth}
                {...shopRim}
              />
              <NitaiCharacter
                x={1150}
                y={groundYFor("nitai", 695)}
                flip={true}
                lookX={3}
                loupeDown={true}
                expression="gentle"
                gesture="comfortReach"
                mouthOpen={nitaiMouth}
                {...shopRim}
              />
              <NitaiCounterOverlay showRestingTools={false} />
              <MasterWoodenRadioProp
                x={985}
                y={474}
                scale={0.86}
                openShell={true}
                springState="missing"
              />
              <TweezersProp x={1085} y={492} scale={0.95} rot={-18} />
              <SpringProp
                x={1055}
                y={482}
                scale={0.78}
                rot={12}
                worn={true}
              />
            </g>
          )}

          {/* S67: Habib leans in eager ("ওর হাতের দোষ নাই?"), Nitai calm */}
          {isS67 && (
            <g>
              <HabibCharacter
                x={620}
                y={groundYFor("habib", 695)}
                lookX={3}
                bodyLean={6}
                expression="shocked"
                gesture="plead"
                gamchaMode="shoulder"
                pocketPapers={0}
                mouthOpen={habibMouth}
                {...shopRim}
              />
              <MontuCharacter
                x={855}
                y={groundYFor("montu", 695)}
                lookX={globalSec < 399.3 ? -3 : 3}
                expression="sad"
                headTilt={2}
                gesture="idle"
                {...shopRim}
              />
              <NitaiCharacter
                x={1150}
                y={groundYFor("nitai", 695)}
                flip={true}
                lookX={3}
                loupeDown={true}
                expression="gentle"
                gesture="waveOff"
                mouthOpen={nitaiMouth}
                {...shopRim}
              />
              <NitaiCounterOverlay showRestingTools={false} />
              <MasterWoodenRadioProp
                x={985}
                y={474}
                scale={0.86}
                openShell={true}
                springState="missing"
              />
            </g>
          )}

          {/* S68: Tight close-up on Montu ("ঠিক জায়গায়?") */}
          {isS68 && (
            <g>
              <HabibCharacter
                x={620}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression="gentle"
                gesture="idle"
                gamchaMode="shoulder"
                pocketPapers={0}
                {...shopRim}
              />
              <MontuCharacter
                x={855}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="relieved"
                headTilt={-5}
                gesture="handOnHeart"
                mouthOpen={montuMouth}
                {...shopRim}
              />
              <NitaiCharacter
                x={1150}
                y={groundYFor("nitai", 695)}
                flip={true}
                lookX={3}
                loupeDown={true}
                expression="gentle"
                gesture="idle"
                {...shopRim}
              />
              <NitaiCounterOverlay showRestingTools={false} />
              <MasterWoodenRadioProp
                x={985}
                y={474}
                scale={0.86}
                openShell={true}
                springState="missing"
              />
            </g>
          )}

          {/* S69: Counter work two-shot — Montu seats new spring, Nitai touches hot soldering iron */}
          {isS69 && (
            <g>
              <HabibCharacter
                x={620}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression={s69SpringSeated ? "relieved" : "gentle"}
                gesture="idle"
                gamchaMode="shoulder"
                pocketPapers={0}
                {...shopRim}
              />
              <MontuCharacter
                x={855}
                y={groundYFor("montu", 695)}
                lookX={3}
                bodyLean={6}
                expression={s69SpringSeated ? "relieved" : "neutral"}
                gesture={s69SpringSeated ? "plead" : "comfortReach"}
                squashX={s69MontuSq.scaleX}
                squashY={s69MontuSq.scaleY}
                followThroughLag={s69MontuFollow}
                mouthOpen={montuMouth}
                {...shopRim}
              />
              <NitaiCharacter
                x={1150}
                y={groundYFor("nitai", 695)}
                flip={true}
                lookX={3}
                loupeDown={true}
                expression="gentle"
                gesture="comfortReach"
                mouthOpen={nitaiMouth}
                {...shopRim}
              />
              <NitaiCounterOverlay showRestingTools={false} />
              <MasterWoodenRadioProp
                x={985}
                y={474}
                scale={0.86}
                openShell={true}
                springState={s69SpringSeated ? "new" : "missing"}
              />
              {!s69SpringSeated && (
                <SpringProp x={950} y={472} scale={0.62} rot={-12} />
              )}
              <SolderingIronProp
                x={1075}
                y={498}
                scale={0.78}
                rot={158}
                hot={true}
              />
            </g>
          )}

          {/* S70: Three-shot — radio plays cleanly, everyone beams */}
          {isS70 && (
            <g>
              <HabibCharacter
                x={620}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                gamchaMode="shoulder"
                pocketPapers={0}
                {...shopRim}
              />
              <MontuCharacter
                x={855}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                headTilt={-4}
                {...shopRim}
              />
              <NitaiCharacter
                x={1150}
                y={groundYFor("nitai", 695)}
                flip={true}
                lookX={3}
                loupeDown={true}
                expression="gentle"
                headTilt={4}
                gesture="idle"
                mouthOpen={nitaiMouth}
                {...shopRim}
              />
              <NitaiCounterOverlay showRestingTools={false} />
              <MasterWoodenRadioProp
                x={985}
                y={474}
                scale={0.86}
                openShell={false}
                springState="new"
                playing={true}
              />
            </g>
          )}

          {/* S71: Nitai raises loupe ("শুক্রবার আইসো"); Montu asks Habib; Habib nods warmly */}
          {isS71 && (
            <g>
              <HabibCharacter
                x={620}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression="gentle"
                headTilt={globalSec >= 423.0 ? 5 : 0}
                gesture="handOnHeart"
                gamchaMode="shoulder"
                pocketPapers={0}
                mouthOpen={habibMouth}
                {...shopRim}
              />
              <MontuCharacter
                x={855}
                y={groundYFor("montu", 695)}
                flip={globalSec >= 420.4}
                lookX={3}
                expression="relieved"
                headTilt={globalSec >= 420.4 ? -4 : 0}
                gesture={globalSec >= 420.4 ? "plead" : "idle"}
                mouthOpen={montuMouth}
                {...shopRim}
              />
              <NitaiCharacter
                x={1150}
                y={groundYFor("nitai", 695)}
                flip={true}
                lookX={3}
                loupeDown={false}
                expression="gentle"
                gesture="comfortReach"
                mouthOpen={nitaiMouth}
                {...shopRim}
              />
              <NitaiCounterOverlay showRestingTools={false} />
              <MasterWoodenRadioProp
                x={985}
                y={474}
                scale={0.86}
                openShell={false}
                springState="new"
                playing={false}
              />
            </g>
          )}
        </svg>

        <DustMotes count={18} color="#fef3c7" />
      </CameraShotRig>

      <CinematicVignette strength={0.38} />
      <LocationPillOverlay globalSec={globalSec} sceneStartSec={S12_START} />
    </div>
  );
};
