import React from "react";
import { useCurrentFrame } from "remotion";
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
  FirelightPulse,
} from "../../../components/Atmosphere";
import { computeArcPosition } from "../../../lib/cartoonMotion";
import {
  BabluCharacter,
  DaduCharacter,
  groundYFor,
  HabibCharacter,
  KashemCharacter,
  MasterCharacter,
  RokeyaCharacter,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  BambooMicProp,
  FoldedPaperProp,
  TwoStallsRoadBackdrop,
} from "../components/Backdrops";
import {
  computeActiveZoom,
  LocationPillOverlay,
} from "../components/SceneOverlays";
import {
  FPS,
  getCharacterMouth,
  SCENE_TIMES,
  SHOT_TIMES,
} from "../storyData";

const s45End = SHOT_TIMES.S45.endSec - SCENE_TIMES.s9Start; // 8.00
const s46End = SHOT_TIMES.S46.endSec - SCENE_TIMES.s9Start; // 12.01
const s47End = SHOT_TIMES.S47.endSec - SCENE_TIMES.s9Start; // 16.16
const s48End = SHOT_TIMES.S48.endSec - SCENE_TIMES.s9Start; // 22.50
const s49End = SHOT_TIMES.S49.endSec - SCENE_TIMES.s9Start; // 29.48
const s50End = SHOT_TIMES.S50.endSec - SCENE_TIMES.s9Start; // 33.66
const s51End = SHOT_TIMES.S51.endSec - SCENE_TIMES.s9Start; // 38.46

const S45_MIC_FRAME = Math.round(0.25 * FPS);
const S49_LAUGH_FRAME = Math.round(25.35 * FPS);

const SHOTS: CameraShot[] = [
  // S45a: Crowd gathered — Habib proud at BambooMicProp (0..3.80s)
  {
    startSec: 0,
    endSec: 3.8,
    fromZoom: 1.18,
    toZoom: 1.28,
    focusX: 890,
    focusY: 485,
  },
  // S45b: Closer push on Habib booming ("সবাই চুপ, মন দিয়া শোনেন!") (3.80..8.00s)
  {
    startSec: 3.8,
    endSec: s45End,
    fromZoom: 1.38,
    toZoom: 1.54,
    focusX: 895,
    focusY: 480,
  },
  // S46: Close-up on Habib reading market list ("প্রথম পুরস্কার… চিনি দুই সের!") (8.00..12.01s)
  {
    startSec: s45End,
    endSec: s46End,
    fromZoom: 1.7,
    toZoom: 1.8,
    focusX: 865,
    focusY: 480,
  },
  // S47: Stunned freeze reaction shot — Master, Bablu, Rokeya (12.01..16.16s)
  {
    startSec: s46End,
    endSec: s47End,
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 540,
    focusY: 485,
  },
  // S48a: Habib oblivious ("দ্বিতীয় পুরস্কার… আদা আধা সের!") (16.16..19.30s)
  {
    startSec: s47End,
    endSec: 19.3,
    fromZoom: 1.74,
    toZoom: 1.82,
    focusX: 865,
    focusY: 480,
  },
  // S48b: Tighter push as Habib reads "তৃতীয়… মুসুরির ডাইল…" (19.30..22.50s)
  {
    startSec: 19.3,
    endSec: s48End,
    fromZoom: 1.82,
    toZoom: 1.88,
    focusX: 875,
    focusY: 478,
  },
  // S49a: Rokeya protests ("ওইটা আমার হাটের ফর্দ!") (22.50..25.10s)
  {
    startSec: s48End,
    endSec: 25.1,
    fromZoom: 1.24,
    toZoom: 1.32,
    focusX: 740,
    focusY: 490,
  },
  // S49b: Wide crowd uproar ("আমার পোলা পুরা পাড়ারে বাজার করাইলো!") (25.10..29.48s)
  {
    startSec: 25.1,
    endSec: s49End,
    fromZoom: 1.22,
    toZoom: 1.28,
    focusX: 815,
    focusY: 490,
  },
  // S50: Kashem leans into mic ("চিনি দুই সের সাবরে একটা তালি!") (29.48..33.66s)
  {
    startSec: s49End,
    endSec: s50End,
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 1025,
    focusY: 485,
  },
  // S51: Tight close-up on trembling Habib with marketList paper (33.66..38.46s)
  {
    startSec: s50End,
    endSec: s51End,
    fromZoom: 1.88,
    toZoom: 1.96,
    focusX: 845,
    focusY: 478,
  },
];

const SHAKE_EVENTS: ShakeEvent[] = [
  { startFrame: S45_MIC_FRAME, durationFrames: 8, intensity: 5 },
  { startFrame: S49_LAUGH_FRAME, durationFrames: 12, intensity: 6 },
];

export const Scene09: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s9Start + localSec;

  const habibMouth = getCharacterMouth("habib", globalSec);
  const rokeyaMouth = getCharacterMouth("rokeya", globalSec);
  const daduMouth = getCharacterMouth("dadu", globalSec);
  const kashemMouth = getCharacterMouth("kashem", globalSec);
  const zoom = computeActiveZoom(SHOTS, localSec);

  const isS45 = localSec < s45End;
  const isS46 = localSec >= s45End && localSec < s46End;
  const isS47 = localSec >= s46End && localSec < s47End;
  const isS48 = localSec >= s47End && localSec < s48End;
  const isS49 = localSec >= s48End && localSec < s49End;
  const isS50 = localSec >= s49End && localSec < s50End;
  const isS51 = localSec >= s50End;

  const habibGroundY = groundYFor("habib", 695);
  const kashemGroundY = groundYFor("kashem", 695);
  const masterGroundY = groundYFor("master", 695);
  const babluGroundY = groundYFor("bablu", 695);
  const rokeyaGroundY = groundYFor("rokeya", 695);
  const daduGroundY = groundYFor("dadu", 695);

  const micFeedback = isS45 || isS46 || isS48 || isS50;

  // S49 Bablu jumping laugh cycle
  const babluJumpPhase =
    isS49 && localSec >= 25.1 ? ((localSec - 25.1) * 2.4) % 1 : 0;
  const babluJumpPos = computeArcPosition(
    babluJumpPhase,
    { x: 560, y: babluGroundY },
    { x: 560, y: babluGroundY },
    44
  );

  // S51 trembling market list offset
  const paperTrembleX = isS51 ? Math.sin(frame * 1.9) * 3 : 0;
  const paperTrembleY = isS51 ? Math.cos(frame * 2.3) * 1.5 : 0;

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
          <TwoStallsRoadBackdrop
            lighting="evening"
            victoryDay={true}
            medalState="springOnly"
            montuTinUnderBench={true}
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG07_evening}
            mood={isS47 || isS51 ? "tense" : "calm"}
            scatterAtFrames={[S45_MIC_FRAME, S49_LAUGH_FRAME]}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* S47: Stunned freeze reaction shot on Master, Bablu, Rokeya */}
          {isS47 && (
            <g>
              <MasterCharacter
                x={420}
                y={masterGroundY}
                scale={1.0}
                lookX={3}
                withUmbrella={true}
                glassesJump={8}
                expression="shocked"
                gesture="idle"
                rimLightColor="#fb923c"
                rimLightOpacity={0.42}
                mouthOpen={0}
              />
              <BabluCharacter
                x={590}
                y={babluGroundY}
                scale={1.0}
                lookX={3}
                expression="shocked"
                gesture="plead"
                rimLightColor="#fb923c"
                rimLightOpacity={0.42}
                mouthOpen={0}
              />
              <RokeyaCharacter
                x={750}
                y={rokeyaGroundY}
                scale={1.0}
                lookX={3}
                expression="scared"
                gesture="handOnHeart"
                rimLightColor="#fb923c"
                rimLightOpacity={0.42}
                mouthOpen={0}
              />
            </g>
          )}

          {/* S45, S46, S48, S49, S50, S51 */}
          {!isS47 && (
            <g>
              {/* Crowd members visible in S45 & S49 */}
              {(isS45 || isS49) && (
                <g>
                  <DaduCharacter
                    x={isS49 ? 390 : 285}
                    y={daduGroundY}
                    scale={1.0}
                    lookX={3}
                    withCane={true}
                    expression={isS49 && localSec >= 25.1 ? "relieved" : "gentle"}
                    gesture={isS49 && localSec >= 25.1 ? "waveOff" : "idle"}
                    rimLightColor="#fb923c"
                    rimLightOpacity={0.42}
                    mouthOpen={isS49 ? daduMouth : 0}
                  />
                  <BabluCharacter
                    x={560}
                    y={isS49 && localSec >= 25.1 ? babluJumpPos.y : babluGroundY}
                    scale={1.0}
                    lookX={3}
                    expression={isS49 && localSec >= 25.1 ? "relieved" : "neutral"}
                    gesture={
                      isS49 && localSec >= 25.1 ? "armsOutPanic" : "idle"
                    }
                    rimLightColor="#fb923c"
                    rimLightOpacity={0.42}
                    mouthOpen={0}
                  />
                  <RokeyaCharacter
                    x={720}
                    y={rokeyaGroundY}
                    scale={1.0}
                    lookX={3}
                    expression={isS49 ? "ashamed" : "gentle"}
                    gesture={
                      isS49
                        ? localSec < 25.1
                          ? "armsOutPanic"
                          : "coverFace"
                        : "idle"
                    }
                    rimLightColor="#fb923c"
                    rimLightOpacity={0.42}
                    mouthOpen={isS49 ? rokeyaMouth : 0}
                  />
                </g>
              )}

              {/* Habib standing clear of signboard & middle bench at x=845 */}
              <HabibCharacter
                x={845}
                y={habibGroundY}
                scale={1.0}
                lookX={3}
                gamchaMode="shoulder"
                pocketPapers={isS45 ? 2 : 1}
                expression={
                  isS49
                    ? "shocked"
                    : isS51
                      ? "ashamed"
                      : isS50
                        ? "sad"
                        : "relieved"
                }
                gesture={
                  isS45
                    ? "handOnHeart"
                    : isS46 || isS48 || isS51
                      ? "reachLeft"
                      : "idle"
                }
                headTilt={isS51 ? 6 : isS49 ? 5 : -2}
                tremble={isS51}
                sweatDrop={isS51}
                rimLightColor="#fb923c"
                rimLightOpacity={0.42}
                mouthOpen={
                  isS45 || isS46 || isS48 || isS51 ? habibMouth : 0
                }
              />

              {/* Opened marketList paper held in Habib's left hand (S46, S48, S51) */}
              {(isS46 || isS48 || isS51) && (
                <FoldedPaperProp
                  x={800 + paperTrembleX}
                  y={535 + paperTrembleY}
                  scale={0.95}
                  rot={-6}
                  opened={true}
                  variant="marketList"
                />
              )}

              {/* BambooMicProp at x=985, y=555 flipped toward Habib */}
              <g transform="translate(985, 555) scale(-1, 1)">
                <BambooMicProp
                  x={0}
                  y={0}
                  scale={1.0}
                  feedbackWaves={micFeedback}
                />
              </g>

              {/* Kashem in S45, S49, S50 */}
              {(isS45 || isS49 || isS50) && (
                <KashemCharacter
                  x={isS50 ? 1075 : 1220}
                  y={kashemGroundY}
                  scale={1.0}
                  flip={true}
                  lookX={3}
                  expression="relieved"
                  gesture={
                    isS50
                      ? "comfortReach"
                      : isS49
                        ? "handOnHeart"
                        : "idle"
                  }
                  bodyLean={isS50 ? 8 : isS49 ? -6 : 0}
                  rimLightColor="#fb923c"
                  rimLightOpacity={0.42}
                  mouthOpen={isS50 ? kashemMouth : 0}
                />
              )}
            </g>
          )}
        </svg>

        <DustMotes count={18} color="#fde68a" />
      </CameraShotRig>

      <FirelightPulse intensity={0.14} />

      {(isS47 || isS51) && (
        <DramaticSpotlight
          xPct={isS51 ? 46 : 42}
          yPct={45}
          color="rgba(251, 146, 60, 0.1)"
          darkness={isS51 ? 0.46 : 0.36}
        />
      )}

      <CinematicVignette strength={isS51 ? 0.48 : 0.32} />

      <LocationPillOverlay
        globalSec={globalSec}
        sceneStartSec={SCENE_TIMES.s9Start}
      />
    </div>
  );
};
