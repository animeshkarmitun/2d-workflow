import React from "react";
import { useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  AMBIENT_LOCATIONS,
  ChalkPieceProp,
  ClassroomBackdrop,
} from "../components/Backdrops";
import {
  BabluCharacter,
  KalachanGoat,
  MasterCharacter,
  NupurCharacter,
  ShaplaCharacter,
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
  getKalachanMouth,
} from "../storyData";

const S13_START = SCENE_TIMES.s13Start;
const localOf = (globalSec: number) =>
  Number((globalSec - S13_START).toFixed(3));

const SCENE13_SHOTS: CameraShot[] = [
  // S72: Empty chalk box, Kalachan at window with chalk muzzle, Nupur offers chalk
  {
    startSec: localOf(SHOT_TIMES.S72.startSec),
    endSec: localOf(SHOT_TIMES.S72.endSec),
    fromZoom: 1.06,
    toZoom: 1.18,
    focusX: 1220,
    focusY: 465,
  },
  // S73: Master writes 7x8=56 on board, then turns toward class with dignity
  {
    startSec: localOf(SHOT_TIMES.S73.startSec),
    endSec: localOf(SHOT_TIMES.S73.startSec) + 3.9,
    fromZoom: 1.38,
    toZoom: 1.46,
    focusX: 910,
    focusY: 420,
  },
  {
    startSec: localOf(SHOT_TIMES.S73.startSec) + 3.9,
    endSec: localOf(SHOT_TIMES.S73.endSec),
    fromZoom: 1.42,
    toZoom: 1.5,
    focusX: 840,
    focusY: 455,
  },
  // S74: Tight eye-contact shot on Nupur receiving Master's respectful nod
  {
    startSec: localOf(SHOT_TIMES.S74.startSec),
    endSec: localOf(SHOT_TIMES.S74.endSec),
    fromZoom: 1.74,
    toZoom: 1.84,
    focusX: 400,
    focusY: 485,
  },
  // S75: Bench three-shot — Bablu interrogates Shapla, Shapla deadpan, Nupur calm
  {
    startSec: localOf(SHOT_TIMES.S75.startSec),
    endSec: localOf(SHOT_TIMES.S75.startSec) + 4.7,
    fromZoom: 1.5,
    toZoom: 1.58,
    focusX: 520,
    focusY: 495,
  },
  {
    startSec: localOf(SHOT_TIMES.S75.startSec) + 4.7,
    endSec: localOf(SHOT_TIMES.S75.endSec),
    fromZoom: 1.55,
    toZoom: 1.64,
    focusX: 465,
    focusY: 495,
  },
];

export const Scene13: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = S13_START + localSec;

  const zoom = computeActiveZoom(SCENE13_SHOTS, localSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const nupurMouth = getCharacterMouth("nupur", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const shaplaMouth = getCharacterMouth("shapla", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);

  const isS72 = globalSec < SHOT_TIMES.S72.endSec;
  const isS73 =
    globalSec >= SHOT_TIMES.S73.startSec && globalSec < SHOT_TIMES.S73.endSec;
  const isS74 =
    globalSec >= SHOT_TIMES.S74.startSec && globalSec < SHOT_TIMES.S74.endSec;
  const isS75 = globalSec >= SHOT_TIMES.S75.startSec;

  const boardFixed = globalSec >= SHOT_TIMES.S73.startSec;
  const masterWritingBoard =
    isS73 && globalSec < SHOT_TIMES.S73.startSec + 3.9;

  const morningRim = {
    rimLightColor: "#fef08a",
    rimLightOpacity: 0.3,
  } as const;

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#334155",
      }}
    >
      <CameraShotRig shots={SCENE13_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <defs>
            <clipPath id="p5-s72-window-clip">
              <rect x={1430} y={170} width={330} height={265} />
            </clipPath>
          </defs>
          <ClassroomBackdrop
            boardMode={boardFixed ? "fixed56" : "wrong54"}
            chalkBoxPresent={true}
            chalkBoxEmpty={true}
            lighting="morning"
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG08_morning}
            cameraZoom={zoom}
            scatterAtFrames={[Math.round((429.2 - S13_START) * FPS)]}
            fps={FPS}
          />

          {/* S72: Empty chalk box shock, Kalachan peeking at window, Nupur offers chalk */}
          {isS72 && (
            <g>
              <ShaplaCharacter
                x={470}
                y={groundYFor("shapla", 695)}
                lookX={3}
                expression="neutral"
                gesture="idle"
                {...morningRim}
              />
              <BabluCharacter
                x={625}
                y={groundYFor("bablu", 695)}
                lookX={3}
                expression="shocked"
                gesture="plead"
                {...morningRim}
              />
              <NupurCharacter
                x={960}
                y={groundYFor("nupur", 695)}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                {...morningRim}
              />
              <ChalkPieceProp x={1018} y={542} scale={0.9} rot={-18} />
              <MasterCharacter
                x={1210}
                y={groundYFor("master", 695)}
                flip={true}
                lookX={-3}
                glassesJump={4}
                expression="shocked"
                gesture="armsOutPanic"
                mouthOpen={masterMouth}
                {...morningRim}
              />
              <g clipPath="url(#p5-s72-window-clip)">
                <KalachanGoat
                  x={1575}
                  y={455}
                  flip={true}
                  pose="pokeHead"
                  chalkMuzzle={true}
                  expression="happy"
                  mouthOpen={kalachanMouth}
                  {...morningRim}
                />
              </g>
              <rect
                x={1425}
                y={430}
                width={340}
                height={12}
                rx={2}
                fill="#78350f"
                stroke="#0f172a"
                strokeWidth={3.5}
              />
            </g>
          )}

          {/* S73: Master writes 7x8=56 on board, then turns toward class with dignity */}
          {isS73 && (
            <g>
              <NupurCharacter
                x={340}
                y={groundYFor("nupur", 695)}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...morningRim}
              />
              <ShaplaCharacter
                x={495}
                y={groundYFor("shapla", 695)}
                lookX={3}
                expression="neutral"
                gesture="idle"
                {...morningRim}
              />
              <BabluCharacter
                x={650}
                y={groundYFor("bablu", 695)}
                lookX={3}
                expression="shocked"
                gesture="idle"
                {...morningRim}
              />
              <MasterCharacter
                x={890}
                y={groundYFor("master", 695)}
                flip={masterWritingBoard}
                lookX={masterWritingBoard ? -2 : -3}
                lookY={masterWritingBoard ? -3 : 0}
                headTilt={masterWritingBoard ? -4 : -3}
                expression="gentle"
                gesture={masterWritingBoard ? "comfortReach" : "handOnHeart"}
                mouthOpen={masterMouth}
                {...morningRim}
              />
              {masterWritingBoard && (
                <ChalkPieceProp
                  x={834}
                  y={452 + Math.sin(frame * 0.45) * 4}
                  scale={0.85}
                  rot={-28}
                />
              )}
            </g>
          )}

          {/* S74: Tight eye-contact shot on Nupur receiving Master's soft nod */}
          {isS74 && (
            <g>
              <NupurCharacter
                x={370}
                y={groundYFor("nupur", 695)}
                lookX={3}
                headTilt={4}
                expression="relieved"
                gesture="handOnHeart"
                mouthOpen={nupurMouth}
                {...morningRim}
              />
              <ShaplaCharacter
                x={535}
                y={groundYFor("shapla", 695)}
                lookX={3}
                expression="neutral"
                gesture="idle"
                {...morningRim}
              />
              <MasterCharacter
                x={890}
                y={groundYFor("master", 695)}
                flip={true}
                lookX={3}
                headTilt={5}
                expression="gentle"
                gesture="idle"
                {...morningRim}
              />
            </g>
          )}

          {/* S75: Bench three-shot — Bablu interrogates, Shapla deadpan, Nupur calm */}
          {isS75 && (
            <g>
              <NupurCharacter
                x={340}
                y={groundYFor("nupur", 695)}
                lookX={3}
                headTilt={globalSec >= 448.2 ? -3 : 0}
                expression="relieved"
                gesture={globalSec >= 448.2 ? "comfortReach" : "idle"}
                mouthOpen={nupurMouth}
                {...morningRim}
              />
              <ShaplaCharacter
                x={495}
                y={groundYFor("shapla", 695)}
                lookX={globalSec >= 448.2 ? -3 : 3}
                headTilt={3}
                expression="neutral"
                gesture="idle"
                mouthOpen={shaplaMouth}
                {...morningRim}
              />
              <BabluCharacter
                x={650}
                y={groundYFor("bablu", 695)}
                flip={true}
                lookX={3}
                bodyLean={globalSec < 448.2 ? -8 : -2}
                expression={globalSec < 448.2 ? "shocked" : "ashamed"}
                gesture={globalSec < 448.2 ? "plead" : "idle"}
                mouthOpen={babluMouth}
                {...morningRim}
              />
            </g>
          )}
        </svg>

        <DustMotes count={18} color="#fef9c3" />
      </CameraShotRig>

      <CinematicVignette strength={0.28} />
      <LocationPillOverlay globalSec={globalSec} sceneStartSec={S13_START} />
    </div>
  );
};
