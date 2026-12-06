import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BabluCharacter,
  groundYFor,
  MasterCharacter,
  NupurCharacter,
  ShaplaCharacter,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  BambooCaneProp,
  ClassroomBackdrop,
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

const s37End = SHOT_TIMES.S37.endSec - SCENE_TIMES.s7Start; // 3.78
const s38End = SHOT_TIMES.S38.endSec - SCENE_TIMES.s7Start; // 8.57
const s39End = SHOT_TIMES.S39.endSec - SCENE_TIMES.s7Start; // 10.09
const s40End = SHOT_TIMES.S40.endSec - SCENE_TIMES.s7Start; // 15.84

const S39_SNAP_FRAME = Math.round(s38End * FPS);

const SHOTS: CameraShot[] = [
  // S37: Wide establishing — Master conducts chorus, Bablu shouts "চুয়ান্ন!" (0..3.78s)
  {
    startSec: 0,
    endSec: s37End,
    fromZoom: 1.06,
    toZoom: 1.14,
    focusX: 760,
    focusY: 490,
  },
  // S38: Two-shot — Bablu counts fingers & spots 7x8=56 ("স্যার ভু—") (3.78..8.57s)
  {
    startSec: s37End,
    endSec: s38End,
    fromZoom: 1.58,
    toZoom: 1.68,
    focusX: 575,
    focusY: 505,
  },
  // S39: Sudden snap — Shapla clamps hand over Bablu's mouth ("ম্ম্…") (8.57..10.09s)
  {
    startSec: s38End,
    endSec: s39End,
    fromZoom: 1.76,
    toZoom: 1.82,
    focusX: 575,
    focusY: 505,
  },
  // S40: Three-shot — Nupur whispers "এইখানে না। পরে।", Bablu puzzled (10.09..15.84s)
  {
    startSec: s39End,
    endSec: s40End,
    fromZoom: 1.56,
    toZoom: 1.64,
    focusX: 495,
    focusY: 505,
  },
];

const SHAKE_EVENTS: ShakeEvent[] = [
  { startFrame: S39_SNAP_FRAME, durationFrames: 6, intensity: 4 },
];

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s7Start + localSec;

  const masterMouth = getCharacterMouth("master", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const nupurMouth = getCharacterMouth("nupur", globalSec);
  const zoom = computeActiveZoom(SHOTS, localSec);

  const isS37 = localSec < s37End;
  const isS38 = localSec >= s37End && localSec < s38End;
  const isS39 = localSec >= s38End && localSec < s39End;
  const isS40 = localSec >= s39End;

  const masterGroundY = groundYFor("master", 695);
  const nupurGroundY = groundYFor("nupur", 695);
  const shaplaGroundY = groundYFor("shapla", 695);
  const babluGroundY = groundYFor("bablu", 695);

  const babluRealized = isS38 && localSec >= 6.4;
  const babluSquash = isS39
    ? computeSquashStretch(frame, S39_SNAP_FRAME, FPS, 0.1)
    : { scaleX: 1, scaleY: 1 };
  const nupurHeadShake = isS40
    ? computeFollowThrough(frame, Math.round((s39End + 0.2) * FPS), FPS, {
        delayFrames: 2,
        amplitude: 5,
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
      <CameraShotRig shots={SHOTS} fps={FPS} shakeEvents={SHAKE_EVENTS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <ClassroomBackdrop
            boardMode="wrong54"
            chalkBoxPresent={true}
            chalkBoxEmpty={false}
            lighting="morning"
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG08_morning}
            mood={isS39 ? "tense" : "calm"}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Master visible in S37 wide establishing shot */}
          {isS37 && (
            <g>
              <MasterCharacter
                x={1160}
                y={masterGroundY}
                scale={1.0}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                headTilt={-3}
                mouthOpen={masterMouth}
              />
              <BambooCaneProp
                x={1055}
                y={496}
                scale={0.86}
                rot={-36 + Math.sin(frame * 0.24) * 5}
              />
            </g>
          )}

          {/* Nupur */}
          <NupurCharacter
            x={isS40 ? 355 : 340}
            y={nupurGroundY}
            scale={1.0}
            lookX={3}
            withSlate={true}
            expression="sad"
            gesture={isS40 ? "handOnHeart" : "idle"}
            headTilt={isS40 ? -8 + nupurHeadShake : 6}
            bodyLean={isS40 ? 6 : 0}
            mouthOpen={isS40 ? nupurMouth : 0}
          />

          {/* S39: Render Bablu BEFORE Shapla + explicit foreground reaching hand covering Bablu's mouth */}
          {isS39 ? (
            <g>
              <g
                transform={`translate(635, ${babluGroundY + 142}) scale(${babluSquash.scaleX}, ${babluSquash.scaleY}) translate(-635, ${-(babluGroundY + 142)})`}
              >
                <BabluCharacter
                  x={635}
                  y={babluGroundY}
                  scale={1.0}
                  flip={false}
                  lookX={3}
                  expression="scared"
                  gesture="plead"
                  headTilt={10}
                  tremble={true}
                  mouthOpen={Math.min(0.14, babluMouth)}
                />
              </g>
              <ShaplaCharacter
                x={532}
                y={shaplaGroundY}
                scale={1.0}
                lookX={3}
                expression="angry"
                gesture="comfortReach"
                bodyLean={7}
                headTilt={-2}
                mouthOpen={0}
              />
              {/* Explicit foreground reaching sleeve, forearm & palm clamping over Bablu's mouth at (635, 515) */}
              <g>
                <path
                  d="M 564 547 Q 584 544 600 536"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth={22}
                  strokeLinecap="round"
                />
                <path
                  d="M 564 547 Q 584 544 600 536"
                  fill="none"
                  stroke="#7EC8E3"
                  strokeWidth={14}
                  strokeLinecap="round"
                />
                <path
                  d="M 598 537 L 628 520"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth={16}
                  strokeLinecap="round"
                />
                <path
                  d="M 598 537 L 628 520"
                  fill="none"
                  stroke="#e2ad84"
                  strokeWidth={9}
                  strokeLinecap="round"
                />
                <g transform="translate(635, 515) rotate(-14)">
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={12}
                    ry={10}
                    fill="#e2ad84"
                    stroke="#0f172a"
                    strokeWidth={4}
                  />
                  <line
                    x1={-5}
                    y1={-4}
                    x2={6}
                    y2={-4}
                    stroke="#0f172a"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  <line
                    x1={-5}
                    y1={2}
                    x2={6}
                    y2={2}
                    stroke="#0f172a"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                </g>
              </g>
            </g>
          ) : (
            <g>
              {/* Shapla — deadpan default */}
              <ShaplaCharacter
                x={isS40 ? 505 : 495}
                y={shaplaGroundY}
                scale={1.0}
                lookX={3}
                expression="neutral"
                gesture="idle"
                bodyLean={0}
                headTilt={isS40 ? -3 : 0}
                mouthOpen={0}
              />

              {/* Bablu */}
              <BabluCharacter
                x={isS40 ? 650 : 660}
                y={babluGroundY}
                scale={1.0}
                flip={isS40}
                lookX={3}
                expression={
                  babluRealized
                    ? "shocked"
                    : isS37
                      ? "relieved"
                      : "neutral"
                }
                gesture={
                  isS37
                    ? "handOnHeart"
                    : babluRealized
                      ? "comfortReach"
                      : isS38 || isS40
                        ? "plead"
                        : "idle"
                }
                headTilt={
                  isS38 && !babluRealized ? -6 : isS40 ? 8 : 0
                }
                bodyLean={babluRealized ? 6 : 0}
                mouthOpen={babluMouth}
              />
            </g>
          )}
        </svg>

        <DustMotes count={14} color="#fef3c7" />
      </CameraShotRig>

      <CinematicVignette strength={isS39 ? 0.34 : 0.22} />

      <LocationPillOverlay
        globalSec={globalSec}
        sceneStartSec={SCENE_TIMES.s7Start}
      />
    </div>
  );
};
