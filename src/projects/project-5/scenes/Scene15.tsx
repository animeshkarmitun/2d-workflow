import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LOCATIONS,
  MasterWoodenRadioProp,
  MontuToolTinProp,
  PocketRadioProp,
  TwoStallsRoadBackdrop,
  VillageRoadBackdrop,
} from "../components/Backdrops";
import {
  BabluCharacter,
  DaduCharacter,
  HabibCharacter,
  KalachanGoat,
  KashemCharacter,
  MasterCharacter,
  MontuCharacter,
  NupurCharacter,
  ShaplaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  EndCardOverlay,
  computeActiveZoom,
} from "../components/SceneOverlays";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  getKalachanMouth,
} from "../storyData";

const S15_START = SCENE_TIMES.s15Start;
const localOf = (globalSec: number) =>
  Number((globalSec - S15_START).toFixed(3));
const toLocalFrame = (globalSec: number) =>
  Math.max(0, Math.round((globalSec - S15_START) * FPS));

const SCENE15_SHOTS: CameraShot[] = [
  // S84: Dadu holds out pocket radio; Montu pulls open tool tin onto bench
  {
    startSec: localOf(SHOT_TIMES.S84.startSec),
    endSec: localOf(SHOT_TIMES.S84.startSec) + 3.8,
    fromZoom: 1.38,
    toZoom: 1.46,
    focusX: 640,
    focusY: 495,
  },
  {
    startSec: localOf(SHOT_TIMES.S84.startSec) + 3.8,
    endSec: localOf(SHOT_TIMES.S84.endSec),
    fromZoom: 1.32,
    toZoom: 1.4,
    focusX: 760,
    focusY: 505,
  },
  // S85: Nupur smiles & Bablu corrects himself proudly ("মিস্তিরি সাব!")
  {
    startSec: localOf(SHOT_TIMES.S85.startSec),
    endSec: localOf(SHOT_TIMES.S85.endSec),
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 1410,
    focusY: 495,
  },
  // S86: Kashem teases ("আর চিনি দুই সের সাব?") & Habib belly laughs
  {
    startSec: localOf(SHOT_TIMES.S86.startSec),
    endSec: localOf(SHOT_TIMES.S86.startSec) + 3.2,
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 1120,
    focusY: 480,
  },
  {
    startSec: localOf(SHOT_TIMES.S86.startSec) + 3.2,
    endSec: localOf(SHOT_TIMES.S86.endSec),
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 1060,
    focusY: 480,
  },
  // S87: Kalachan bolts right with spring in mouth; everyone laughs as camera pulls back to 1.0
  {
    startSec: localOf(SHOT_TIMES.S87.startSec),
    endSec: localOf(SHOT_TIMES.S87.startSec) + 3.2,
    fromZoom: 1.25,
    toZoom: 1.15,
    focusX: 960,
    focusY: 490,
  },
  {
    startSec: localOf(SHOT_TIMES.S87.startSec) + 3.2,
    endSec: localOf(SHOT_TIMES.S87.endSec),
    fromZoom: 1.15,
    toZoom: 1.0,
    focusX: 960,
    focusY: 540,
  },
];

export const Scene15: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = S15_START + localSec;

  const isS88 = globalSec >= SHOT_TIMES.S88.startSec;

  // Mutually Exclusive End Card (S88)
  if (isS88) {
    const fadeOutEnd = interpolate(
      globalSec,
      [SHOT_TIMES.S88.endSec - 0.8, SHOT_TIMES.S88.endSec],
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
          opacity: fadeOutEnd,
        }}
      >
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <VillageRoadBackdrop blurred={true} showTeaSmoke={true} />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG05}
            cameraZoom={1}
            fps={FPS}
          />
        </svg>
        <DustMotes count={22} color="#fef3c7" />
        <CinematicVignette strength={0.5} />
        <EndCardOverlay enterFrame={toLocalFrame(SHOT_TIMES.S88.startSec)} />
      </div>
    );
  }

  // S84–S87 Daylight Stall Finale
  const zoom = computeActiveZoom(SCENE15_SHOTS, localSec);
  const daduMouth = getCharacterMouth("dadu", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const kashemMouth = getCharacterMouth("kashem", globalSec);
  const habibMouth = getCharacterMouth("habib", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);

  const isS84 = globalSec < SHOT_TIMES.S84.endSec;
  const isS85 =
    globalSec >= SHOT_TIMES.S85.startSec && globalSec < SHOT_TIMES.S85.endSec;
  const isS86 =
    globalSec >= SHOT_TIMES.S86.startSec && globalSec < SHOT_TIMES.S86.endSec;
  const isS87 = globalSec >= SHOT_TIMES.S87.startSec;

  const tinPulledOut = globalSec >= 503.0;

  const dayRim = {
    rimLightColor: "#fef08a",
    rimLightOpacity: 0.28,
  } as const;

  // S84 Tin pull squash/follow-through
  const tinPopFrame = toLocalFrame(503.0);
  const s84MontuSq = computeSquashStretch(frame, tinPopFrame, FPS, 0.08);
  const s84MontuFollow = computeFollowThrough(frame, tinPopFrame, FPS, {
    delayFrames: 2,
    amplitude: 3.0,
  });

  // S87 Kalachan 6-frame anticipation dip before bolting right + Montu alarm squash
  const s87BoltFrame = toLocalFrame(SHOT_TIMES.S87.startSec) + 6;
  const s87BoltSec = SHOT_TIMES.S87.startSec + 6 / FPS;
  const s87GoatAntic = computeAnticipation(frame, s87BoltFrame, FPS, {
    windupFrames: 6,
    windupAmount: 10,
    squashAmount: 0.14,
  });
  const s87GoatX = interpolate(globalSec, [s87BoltSec, 523.8], [890, 1280], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s87GoatY = groundYFor("kalachan", 695);
  const s87MontuAlarmFrame = toLocalFrame(519.0);
  const s87MontuSq = computeSquashStretch(frame, s87MontuAlarmFrame, FPS, 0.1);

  // Smooth fade into S88 End Card over final 0.55s of S87
  const endTransitionOpacity = interpolate(
    globalSec,
    [SHOT_TIMES.S87.endSec - 0.55, SHOT_TIMES.S87.endSec],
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
      <CameraShotRig shots={SCENE15_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <TwoStallsRoadBackdrop
            lighting="day"
            victoryDay={true}
            medalState="removed"
            montuTinUnderBench={!tinPulledOut}
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG07_day}
            cameraZoom={zoom}
            scatterAtFrames={[toLocalFrame(518.8)]}
            fps={FPS}
          />

          {/* S84: Dadu holds out pocket radio; Montu pulls open tool tin onto bench */}
          {isS84 && (
            <g>
              <DaduCharacter
                x={480}
                y={groundYFor("dadu", 695)}
                withCane={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                mouthOpen={daduMouth}
                {...dayRim}
              />
              <PocketRadioProp
                x={548}
                y={554}
                scale={0.86}
                rot={-8}
                playing={false}
              />
              <MontuCharacter
                x={760}
                y={groundYFor("montu", 695)}
                flip={!tinPulledOut}
                lookX={tinPulledOut ? 3 : 3}
                expression="relieved"
                gesture={tinPulledOut ? "comfortReach" : "plead"}
                squashX={s84MontuSq.scaleX}
                squashY={s84MontuSq.scaleY}
                followThroughLag={s84MontuFollow}
                mouthOpen={montuMouth}
                {...dayRim}
              />
              {tinPulledOut && (
                <MontuToolTinProp x={880} y={608} scale={0.88} open={true} />
              )}
              <HabibCharacter
                x={1060}
                y={groundYFor("habib", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                gamchaMode="shoulder"
                pocketPapers={1}
                {...dayRim}
              />
            </g>
          )}

          {/* S85: Nupur smiles & Bablu corrects himself ("মিস্তিরি সাব!") */}
          {isS85 && (
            <g>
              <MontuToolTinProp x={880} y={608} scale={0.88} open={true} />
              <MontuCharacter
                x={760}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="relieved"
                gesture="idle"
                {...dayRim}
              />
              <HabibCharacter
                x={1060}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression="gentle"
                gesture="idle"
                gamchaMode="shoulder"
                pocketPapers={1}
                {...dayRim}
              />
              <BabluCharacter
                x={1340}
                y={groundYFor("bablu", 695)}
                flip={true}
                lookX={3}
                expression={globalSec >= 509.0 ? "relieved" : "shocked"}
                gesture="handOnHeart"
                mouthOpen={babluMouth}
                {...dayRim}
              />
              <NupurCharacter
                x={1470}
                y={groundYFor("nupur", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                headTilt={-4}
                gesture="idle"
                {...dayRim}
              />
              <ShaplaCharacter
                x={1590}
                y={groundYFor("shapla", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...dayRim}
              />
            </g>
          )}

          {/* S86: Kashem winks/chuckles & Habib belly laughs */}
          {isS86 && (
            <g>
              <MontuToolTinProp x={880} y={608} scale={0.88} open={true} />
              <MontuCharacter
                x={760}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="relieved"
                gesture="idle"
                {...dayRim}
              />
              <HabibCharacter
                x={1010}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression="relieved"
                gesture="waveOff"
                headTilt={-5}
                gamchaMode="shoulder"
                pocketPapers={1}
                mouthOpen={habibMouth}
                {...dayRim}
              />
              <KashemCharacter
                x={1220}
                y={groundYFor("kashem", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                headTilt={-6}
                gesture="comfortReach"
                mouthOpen={kashemMouth}
                {...dayRim}
              />
            </g>
          )}

          {/* S87: Kalachan bolts with spring from open tin; everyone laughs & pulls back */}
          {isS87 && (
            <g>
              <DaduCharacter
                x={380}
                y={groundYFor("dadu", 695)}
                withCane={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
                {...dayRim}
              />
              <MasterCharacter
                x={510}
                y={groundYFor("master", 695)}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                {...dayRim}
              />
              <MasterWoodenRadioProp
                x={534}
                y={574}
                scale={0.72}
                openShell={false}
                springState="new"
                playing={true}
              />
              <MontuCharacter
                x={730}
                y={groundYFor("montu", 695)}
                lookX={3}
                pointingRight={true}
                expression="shocked"
                gesture="reachLeft"
                squashX={s87MontuSq.scaleX}
                squashY={s87MontuSq.scaleY}
                mouthOpen={montuMouth}
                {...dayRim}
              />
              <MontuToolTinProp x={880} y={608} scale={0.88} open={true} />
              <HabibCharacter
                x={1010}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression="relieved"
                gesture="waveOff"
                gamchaMode="shoulder"
                pocketPapers={1}
                {...dayRim}
              />
              <KashemCharacter
                x={1280}
                y={groundYFor("kashem", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                {...dayRim}
              />
              <BabluCharacter
                x={1410}
                y={groundYFor("bablu", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="plead"
                {...dayRim}
              />
              <NupurCharacter
                x={1520}
                y={groundYFor("nupur", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
                {...dayRim}
              />
              <g
                transform={`translate(${s87GoatX}, ${s87GoatY}) scale(${s87GoatAntic.squashX}, ${s87GoatAntic.squashY}) translate(${-s87GoatX}, ${-s87GoatY})`}
              >
                <KalachanGoat
                  x={s87GoatX}
                  y={s87GoatY}
                  pose={globalSec >= s87BoltSec ? "walk" : "stand"}
                  walkPhase={globalSec >= s87BoltSec ? frame * 0.44 : 0}
                  springInMouth={true}
                  expression="happy"
                  mouthOpen={kalachanMouth}
                  {...dayRim}
                />
              </g>
            </g>
          )}
        </svg>

        {isS87 && (
          <SpeedLines
            startFrame={s87BoltFrame}
            durationFrames={10}
            direction="right"
            color="#fef9c3"
            opacity={0.7}
          />
        )}
        <DustMotes count={14} color="#fef9c3" />
      </CameraShotRig>

      <CinematicVignette strength={0.24} />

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
