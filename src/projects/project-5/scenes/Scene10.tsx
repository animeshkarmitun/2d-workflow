import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import {
  BabluCharacter,
  groundYFor,
  HabibCharacter,
  KashemCharacter,
  MasterCharacter,
  NupurCharacter,
  RokeyaCharacter,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  CourtyardBackdrop,
  TeaCupProp,
  TwoStallsRoadBackdrop,
  VillageRoadBackdrop,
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

const s52End = SHOT_TIMES.S52.endSec - SCENE_TIMES.s10Start; // 13.78
const s53End = SHOT_TIMES.S53.endSec - SCENE_TIMES.s10Start; // 19.30
const s54End = SHOT_TIMES.S54.endSec - SCENE_TIMES.s10Start; // 23.49
const s55End = SHOT_TIMES.S55.endSec - SCENE_TIMES.s10Start; // 31.92
const s56End = SHOT_TIMES.S56.endSec - SCENE_TIMES.s10Start; // 36.54
const s57End = SHOT_TIMES.S57.endSec - SCENE_TIMES.s10Start; // 42.12

const SHOTS: CameraShot[] = [
  // S52a: Next morning — Kashem mimics Habib's mic blunder ("মাইক ধরছে, অমনি কুঁই—!") (0..6.90s -> split 0..3.6s & 3.6..7.0s)
  {
    startSec: 0,
    endSec: 3.6,
    fromZoom: 1.4,
    toZoom: 1.48,
    focusX: 1340,
    focusY: 485,
  },
  {
    startSec: 3.6,
    endSec: 7.0,
    fromZoom: 1.46,
    toZoom: 1.54,
    focusX: 1310,
    focusY: 480,
  },
  // S52b: Master gently stops Kashem ("থাক, কাশেম, একবার শুনছি।") (7.00..10.20s)
  {
    startSec: 7.0,
    endSec: 10.2,
    fromZoom: 1.44,
    toZoom: 1.52,
    focusX: 1230,
    focusY: 485,
  },
  // S52c: Kashem needles Habib ("হাবিব, তুমিই কও!") (10.20..13.78s)
  {
    startSec: 10.2,
    endSec: s52End,
    fromZoom: 1.45,
    toZoom: 1.52,
    focusX: 1295,
    focusY: 485,
  },
  // S53: Village road — Bablu walks right singing ("মাইক ধরলে চাচা গাধা!") (13.78..19.30s)
  {
    startSec: s52End,
    endSec: s53End,
    fromZoom: 1.2,
    toZoom: 1.34,
    focusX: 880,
    focusY: 515,
  },
  // S54: Habib's forced smile melts into sadness ("হে… ছোট মানুষ…") (19.30..23.49s)
  {
    startSec: s53End,
    endSec: s54End,
    fromZoom: 1.6,
    toZoom: 1.7,
    focusX: 680,
    focusY: 480,
  },
  // S55: Quiet slow push-in on Habib staring at the two nails side-by-side (23.49..31.92s)
  {
    startSec: s54End,
    endSec: s55End,
    fromZoom: 1.45,
    toZoom: 1.75,
    focusX: 960,
    focusY: 468,
  },
  // S56: Nupur stopped on road edge looking at Habib & empty stall spot (31.92..36.54s)
  {
    startSec: s55End,
    endSec: s56End,
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 460,
    focusY: 505,
  },
  // S57: Courtyard night — Rokeya offers cold tea, Habib motionless ("আইজ দোকানে গল্প নাই?") (36.54..42.12s)
  {
    startSec: s56End,
    endSec: s57End,
    fromZoom: 1.36,
    toZoom: 1.5,
    focusX: 860,
    focusY: 495,
  },
];

export const Scene10: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s10Start + localSec;

  const kashemMouth = getCharacterMouth("kashem", globalSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const habibMouth = getCharacterMouth("habib", globalSec);
  const rokeyaMouth = getCharacterMouth("rokeya", globalSec);
  const zoom = computeActiveZoom(SHOTS, localSec);

  const isS52 = localSec < s52End;
  const isS53 = localSec >= s52End && localSec < s53End;
  const isS54 = localSec >= s53End && localSec < s54End;
  const isS55 = localSec >= s54End && localSec < s55End;
  const isS56 = localSec >= s55End && localSec < s56End;
  const isS57 = localSec >= s56End;

  const isBG07 = isS52 || isS54 || isS55 || isS56;

  const habibGroundY = groundYFor("habib", 695);
  const kashemGroundY = groundYFor("kashem", 695);
  const masterGroundY = groundYFor("master", 695);
  const nupurGroundY = groundYFor("nupur", 695);
  const rokeyaGroundY = groundYFor("rokeya", 695);
  const babluRoadY = groundYFor("bablu", 720);

  // S53: Bablu walking right along BG05 village road
  const babluWalkX = interpolate(localSec, [s52End, s53End], [740, 1020], {
    easing: Easing.linear,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // S54: Habib's forced smile melts into sadness
  const habibMelted = isS54 && localSec >= 21.0;

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <CameraShotRig shots={SHOTS} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Phase 1 (BG07_day): S52, S54, S55, S56 */}
          {isBG07 && (
            <g>
              <TwoStallsRoadBackdrop
                lighting="day"
                medalState={isS55 || isS56 ? "both" : "springOnly"}
                montuTinUnderBench={true}
              />
              <AmbientSceneLayer
                {...AMBIENT_LOCATIONS.BG07_day}
                mood={isS55 || isS56 ? "sad" : "calm"}
                cameraZoom={zoom}
                fps={FPS}
              />

              {isS52 && (
                <g>
                  <HabibCharacter
                    x={680}
                    y={habibGroundY}
                    scale={1.0}
                    lookX={3}
                    gamchaMode="shoulder"
                    pocketPapers={1}
                    expression="neutral"
                    headTilt={4}
                    gesture="idle"
                    mouthOpen={0}
                  />
                  <MasterCharacter
                    x={1140}
                    y={masterGroundY}
                    scale={1.0}
                    lookX={3}
                    withUmbrella={true}
                    expression="sad"
                    headTilt={5}
                    gesture={
                      localSec >= 7.0 && localSec < 10.2
                        ? "handOnHeart"
                        : "idle"
                    }
                    mouthOpen={masterMouth}
                  />
                  <KashemCharacter
                    x={1360}
                    y={kashemGroundY}
                    scale={1.0}
                    flip={true}
                    lookX={3}
                    expression="relieved"
                    gesture={localSec < 7.0 ? "waveOff" : "comfortReach"}
                    bodyLean={localSec < 7.0 ? 8 : 4}
                    headTilt={localSec < 7.0 ? -4 : 0}
                    mouthOpen={kashemMouth}
                  />
                </g>
              )}

              {(isS54 || isS55 || isS56) && (
                <g>
                  {isS56 && (
                    <NupurCharacter
                      x={420}
                      y={nupurGroundY}
                      scale={1.0}
                      lookX={3}
                      withSlate={true}
                      expression="sad"
                      gesture="idle"
                      headTilt={6}
                      mouthOpen={0}
                    />
                  )}
                  <HabibCharacter
                    x={isS54 ? 660 : 680}
                    y={habibGroundY}
                    scale={1.0}
                    lookX={3}
                    gamchaMode="shoulder"
                    pocketPapers={isS54 ? 1 : 0}
                    expression={
                      isS54 ? (habibMelted ? "sad" : "relieved") : "sad"
                    }
                    headTilt={
                      isS54
                        ? habibMelted
                          ? 8
                          : 2
                        : isS55
                          ? 4
                          : 10
                    }
                    gesture="idle"
                    mouthOpen={isS54 ? habibMouth : 0}
                  />
                </g>
              )}
            </g>
          )}

          {/* Phase 2 (BG05 VillageRoadBackdrop): S53 */}
          {isS53 && (
            <g>
              <VillageRoadBackdrop showTeaSmoke={true} />
              <AmbientSceneLayer
                {...AMBIENT_LOCATIONS.BG05}
                mood="hopeful"
                cameraZoom={zoom}
                fps={FPS}
              />
              <BabluCharacter
                x={babluWalkX}
                y={babluRoadY}
                scale={1.0}
                pose="sideWalk"
                walkPhase={frame * 0.3}
                expression="relieved"
                mouthOpen={babluMouth}
              />
            </g>
          )}

          {/* Phase 3 (BG02 CourtyardBackdrop): S57 */}
          {isS57 && (
            <g>
              <CourtyardBackdrop showWovenMat={true} />
              <rect
                width={1920}
                height={1080}
                fill="rgba(15, 23, 42, 0.34)"
                pointerEvents="none"
              />
              <AmbientSceneLayer
                {...AMBIENT_LOCATIONS.BG02}
                mood="sad"
                cameraZoom={zoom}
                fps={FPS}
              />
              <RokeyaCharacter
                x={760}
                y={rokeyaGroundY}
                scale={1.0}
                lookX={3}
                expression="sad"
                gesture="comfortReach"
                headTilt={4}
                rimLightColor="#fb923c"
                rimLightOpacity={0.38}
                mouthOpen={rokeyaMouth}
              />
              <TeaCupProp
                x={860}
                y={537}
                scale={0.82}
                hasTea={true}
                steam={false}
                heldByHand="left"
              />
              <HabibCharacter
                x={960}
                y={habibGroundY}
                scale={1.0}
                flip={true}
                lookX={3}
                gamchaMode="shoulder"
                pocketPapers={0}
                expression="sad"
                gesture="plead"
                headTilt={12}
                rimLightColor="#fb923c"
                rimLightOpacity={0.38}
                mouthOpen={0}
              />
              <TeaCupProp
                x={931}
                y={532}
                scale={0.82}
                hasTea={true}
                steam={false}
                heldByHand="right"
              />
            </g>
          )}
        </svg>

        <DustMotes
          count={isS57 ? 18 : 12}
          color={isS57 ? "#fde68a" : "#fef9c3"}
        />
      </CameraShotRig>

      {isS57 && (
        <>
          <FirelightPulse intensity={0.14} />
          <DramaticSpotlight
            xPct={45}
            yPct={48}
            color="rgba(251, 146, 60, 0.1)"
            darkness={0.44}
          />
        </>
      )}

      <CinematicVignette strength={isS57 ? 0.56 : isS55 || isS56 ? 0.32 : 0.22} />

      <LocationPillOverlay
        globalSec={globalSec}
        sceneStartSec={SCENE_TIMES.s10Start}
      />
    </div>
  );
};
