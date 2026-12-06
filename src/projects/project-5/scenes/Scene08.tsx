import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import {
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  groundYFor,
  HabibCharacter,
  KashemCharacter,
  MasterCharacter,
  MorjinaCharacter,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  FoldedPaperProp,
  TiffinCarrierProp,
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

const s41End = SHOT_TIMES.S41.endSec - SCENE_TIMES.s8Start; // 10.26
const s42End = SHOT_TIMES.S42.endSec - SCENE_TIMES.s8Start; // 17.10
const s43End = SHOT_TIMES.S43.endSec - SCENE_TIMES.s8Start; // 27.85
const s44End = SHOT_TIMES.S44.endSec - SCENE_TIMES.s8Start; // 32.02

const S43_STUFF_FRAME = Math.round(25.4 * FPS);

const SHOTS: CameraShot[] = [
  // S41a: Morning, Montu's spot empty — Morjina speaks quietly to Habib (0..4.85s)
  {
    startSec: 0,
    endSec: 4.85,
    fromZoom: 1.32,
    toZoom: 1.44,
    focusX: 625,
    focusY: 485,
  },
  // S41b: Two-shot push ("দোকানের নাম শুনলে আরো বাড়ে।") (4.85..10.26s)
  {
    startSec: 4.85,
    endSec: s41End,
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 615,
    focusY: 480,
  },
  // S42a: Morjina gone — Habib shrugs to Kashem ("মজা করলাম, এতে দোষ কী?") (10.26..13.65s)
  {
    startSec: s41End,
    endSec: 13.65,
    fromZoom: 1.24,
    toZoom: 1.34,
    focusX: 955,
    focusY: 485,
  },
  // S42b: Kashem shrugs back ("আমিও তো মজাই করলাম। মেডেল দিলাম!") (13.65..17.10s)
  {
    startSec: 13.65,
    endSec: s42End,
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 1015,
    focusY: 480,
  },
  // S43a: Master hands prize list paper to Habib (17.10..21.85s)
  {
    startSec: s42End,
    endSec: 21.85,
    fromZoom: 1.42,
    toZoom: 1.52,
    focusX: 620,
    focusY: 485,
  },
  // S43b: Habib excited ("আমি? মাইকে? দেখবেন কেমন জমাই!") (21.85..25.00s)
  {
    startSec: 21.85,
    endSec: 25.0,
    fromZoom: 1.54,
    toZoom: 1.64,
    focusX: 655,
    focusY: 480,
  },
  // S43c: Habib stuffs paper blindly into same vest pocket (25.00..27.85s)
  {
    startSec: 25.0,
    endSec: s43End,
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 720,
    focusY: 465,
  },
  // S44: Tight dramatic close-up on Habib's chest pocket with TWO identical folded papers (27.85..32.02s)
  {
    startSec: s43End,
    endSec: s44End,
    fromZoom: 1.94,
    toZoom: 2.04,
    focusX: 730,
    focusY: 430,
  },
];

export const Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s8Start + localSec;

  const morjinaMouth = getCharacterMouth("morjina", globalSec);
  const habibMouth = getCharacterMouth("habib", globalSec);
  const kashemMouth = getCharacterMouth("kashem", globalSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const zoom = computeActiveZoom(SHOTS, localSec);

  const isS41 = localSec < s41End;
  const isS42 = localSec >= s41End && localSec < s42End;
  const isS43 = localSec >= s42End && localSec < s43End;
  const isS44 = localSec >= s43End;

  const morjinaGroundY = groundYFor("morjina", 695);
  const habibGroundY = groundYFor("habib", 695);
  const kashemGroundY = groundYFor("kashem", 695);
  const masterGroundY = groundYFor("master", 695);

  // S43 paper handoff -> pocket stuffing
  const paperPassed = localSec >= 22.8;
  const paperStuffed = localSec >= 25.4;
  const passT = interpolate(localSec, [22.4, 23.4], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stuffT = interpolate(localSec, [24.5, 25.4], [0, 1], {
    easing: Easing.in(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const paperHandPos = computeArcPosition(
    passT,
    { x: 612, y: 522 },
    { x: 632, y: 528 },
    26
  );
  const paperPocketPos = computeArcPosition(
    stuffT,
    { x: 632, y: 528 },
    { x: 709, y: 524 },
    28
  );
  const activePaperPos = localSec < 24.5 ? paperHandPos : paperPocketPos;
  const habibStuffSquash = isS43
    ? computeSquashStretch(frame, S43_STUFF_FRAME, FPS, 0.08)
    : { scaleX: 1, scaleY: 1 };
  const habibStuffFollow = isS43
    ? computeFollowThrough(frame, S43_STUFF_FRAME, FPS, {
        delayFrames: 2,
        amplitude: 3,
      })
    : 0;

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
          <TwoStallsRoadBackdrop
            lighting="day"
            medalState="springOnly"
            montuTinUnderBench={true}
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG07_day}
            mood={isS41 ? "sad" : "calm"}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* S41: Morning — Morjina with TiffinCarrierProp speaks quietly to Habib */}
          {isS41 && (
            <g>
              <MorjinaCharacter
                x={515}
                y={morjinaGroundY}
                scale={1.0}
                lookX={-2}
                headTilt={10}
                expression="sad"
                gesture="idle"
                mouthOpen={morjinaMouth}
              />
              <TiffinCarrierProp
                x={465}
                y={morjinaGroundY + 92}
                scale={0.84}
              />
              <HabibCharacter
                x={730}
                y={habibGroundY}
                scale={1.0}
                flip={true}
                lookX={3}
                gamchaMode="shoulder"
                pocketPapers={1}
                expression="neutral"
                gesture={
                  localSec >= 4.9 && localSec < 6.9 ? "handOnHeart" : "idle"
                }
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S42: Morjina gone — Habib shrugs to Kashem */}
          {isS42 && (
            <g>
              <HabibCharacter
                x={760}
                y={habibGroundY}
                scale={1.0}
                flip={false}
                lookX={3}
                gamchaMode="shoulder"
                pocketPapers={1}
                expression="neutral"
                gesture="armsOutPanic"
                headTilt={-5}
                mouthOpen={habibMouth}
              />
              <KashemCharacter
                x={1160}
                y={kashemGroundY}
                scale={1.0}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="waveOff"
                headTilt={4}
                mouthOpen={kashemMouth}
              />
            </g>
          )}

          {/* S43 & S44: Master hands prize list to Habib; Habib stuffs it into vest pocket */}
          {(isS43 || isS44) && (
            <g>
              {isS43 && (
                <MasterCharacter
                  x={510}
                  y={masterGroundY}
                  scale={1.0}
                  lookX={3}
                  withUmbrella={true}
                  expression="gentle"
                  gesture={localSec < 22.8 ? "comfortReach" : "idle"}
                  headTilt={3}
                  mouthOpen={masterMouth}
                />
              )}
              <HabibCharacter
                x={730}
                y={habibGroundY}
                scale={1.0}
                flip={true}
                lookX={isS44 ? 2 : 3}
                gamchaMode="shoulder"
                pocketPapers={paperStuffed ? 2 : 1}
                expression="relieved"
                gesture={
                  isS44
                    ? "idle"
                    : paperStuffed
                      ? "handOnHeart"
                      : paperPassed
                        ? "comfortReach"
                        : "idle"
                }
                headTilt={isS44 ? 4 : 0}
                squashX={habibStuffSquash.scaleX}
                squashY={habibStuffSquash.scaleY}
                followThroughLag={habibStuffFollow}
                mouthOpen={isS44 ? 0 : habibMouth}
              />

              {isS43 && !paperStuffed && (
                <FoldedPaperProp
                  x={activePaperPos.x}
                  y={activePaperPos.y}
                  scale={0.86}
                  rot={localSec >= 24.5 ? -14 : 6}
                  opened={false}
                  variant="prizeList"
                />
              )}
            </g>
          )}
        </svg>

        <DustMotes count={12} color="#fef9c3" />
      </CameraShotRig>

      {isS44 && (
        <DramaticSpotlight
          xPct={48}
          yPct={54}
          color="rgba(254, 240, 138, 0.16)"
          darkness={0.56}
        />
      )}

      <CinematicVignette strength={isS44 ? 0.54 : 0.24} />

      <LocationPillOverlay
        globalSec={globalSec}
        sceneStartSec={SCENE_TIMES.s8Start}
      />
    </div>
  );
};
