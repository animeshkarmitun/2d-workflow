import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LOCATIONS,
  ClassroomBackdrop,
  NotebookWithTallyProp,
} from "../components/Backdrops";
import {
  MasterCharacter,
  NupurCharacter,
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

const OUTLINE = "#0f172a";
const S11_START = SCENE_TIMES.s11Start;
const localOf = (globalSec: number) =>
  Number((globalSec - S11_START).toFixed(3));

const SCENE11_SHOTS: CameraShot[] = [
  // S58: Empty classroom after school; Nupur approaches Master's table with notebook
  {
    startSec: localOf(SHOT_TIMES.S58.startSec),
    endSec: localOf(SHOT_TIMES.S58.endSec),
    fromZoom: 1.04,
    toZoom: 1.2,
    focusX: 1060,
    focusY: 475,
  },
  // S59: Medium two-shot — Nupur holds open tally notebook pointing at 8x7=56
  {
    startSec: localOf(SHOT_TIMES.S59.startSec),
    endSec: localOf(SHOT_TIMES.S59.startSec) + 3.2,
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 1060,
    focusY: 485,
  },
  {
    startSec: localOf(SHOT_TIMES.S59.startSec) + 3.2,
    endSec: localOf(SHOT_TIMES.S59.endSec),
    fromZoom: 1.56,
    toZoom: 1.64,
    focusX: 1045,
    focusY: 495,
  },
  // S60: Tight close-up on Master counting silently on fingers, then looking up at board
  {
    startSec: localOf(SHOT_TIMES.S60.startSec),
    endSec: localOf(SHOT_TIMES.S60.startSec) + 4.0,
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 1190,
    focusY: 430,
  },
  {
    startSec: localOf(SHOT_TIMES.S60.startSec) + 4.0,
    endSec: localOf(SHOT_TIMES.S60.endSec),
    fromZoom: 1.92,
    toZoom: 1.8,
    focusX: 1140,
    focusY: 420,
  },
  // S61: Warm two-shot — Master gentle & Nupur relieved shy smile
  {
    startSec: localOf(SHOT_TIMES.S61.startSec),
    endSec: localOf(SHOT_TIMES.S61.startSec) + 3.7,
    fromZoom: 1.5,
    toZoom: 1.58,
    focusX: 1065,
    focusY: 470,
  },
  {
    startSec: localOf(SHOT_TIMES.S61.startSec) + 3.7,
    endSec: localOf(SHOT_TIMES.S61.endSec),
    fromZoom: 1.62,
    toZoom: 1.7,
    focusX: 1005,
    focusY: 495,
  },
];

export const Scene11: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = S11_START + localSec;

  const zoom = computeActiveZoom(SCENE11_SHOTS, localSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const nupurMouth = getCharacterMouth("nupur", globalSec);

  const isS58 = globalSec < SHOT_TIMES.S58.endSec;
  const isS59 =
    globalSec >= SHOT_TIMES.S59.startSec && globalSec < SHOT_TIMES.S59.endSec;
  const isS60 =
    globalSec >= SHOT_TIMES.S60.startSec && globalSec < SHOT_TIMES.S60.endSec;
  const isS61 = globalSec >= SHOT_TIMES.S61.startSec;

  const afternoonRim = {
    rimLightColor: "#fdba74",
    rimLightOpacity: 0.36,
  } as const;

  // S58 Nupur slow approach (830 -> 940) with gentle settle
  const s58WalkT = interpolate(localSec, [0, 1.9], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s58NupurX = interpolate(s58WalkT, [0, 1], [830, 940]);
  const s58NupurWalking = localSec < 1.9;
  const s58ArriveFrame = Math.round(1.9 * FPS);
  const s58NupurSq = computeSquashStretch(frame, s58ArriveFrame, FPS, 0.06);
  const s58NupurFollow = computeFollowThrough(frame, s58ArriveFrame, FPS, {
    delayFrames: 2,
    amplitude: 2.8,
  });

  // S58 Master looks up from papers once Nupur speaks
  const s58MasterLooksUp = globalSec >= 341.2;

  // S60 Master counting finger ticks ("সাত… চোদ্দ… একুশ… ছাপ্পান্ন। হুম।")
  const s60Local = globalSec - SHOT_TIMES.S60.startSec;
  const s60Counting = s60Local < 3.9;
  const s60LookingAtBoard = s60Local >= 3.9 && s60Local < 5.7;
  const s60WarmSmile = s60Local >= 5.7;

  const countPulse = s60Counting
    ? Math.sin(Math.max(0, s60Local - 0.3) * Math.PI * 1.9) * 3.5
    : 0;
  const s60HeadTilt = s60Counting
    ? 5 + countPulse
    : s60LookingAtBoard
      ? -7
      : -4;

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#451a03",
      }}
    >
      <CameraShotRig shots={SCENE11_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <ClassroomBackdrop
            boardMode="wrong54"
            chalkBoxPresent={true}
            chalkBoxEmpty={false}
            lighting="afternoon"
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG08_afternoon}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* Loose answer papers resting on Master's table (y = 514, clears y=780) */}
          <g transform="translate(1335, 514)">
            <rect
              x={-36}
              y={-4}
              width={66}
              height={10}
              rx={2}
              fill="#f8fafc"
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
            <rect
              x={-30}
              y={-9}
              width={62}
              height={9}
              rx={2}
              fill="#fefce8"
              stroke={OUTLINE}
              strokeWidth={2.4}
              transform="rotate(-3)"
            />
          </g>

          {/* S58: Nupur approaches Master at teacher's table */}
          {isS58 && (
            <g>
              <NupurCharacter
                x={s58NupurX}
                y={groundYFor("nupur", 695)}
                pose={s58NupurWalking ? "sideWalk" : "front"}
                walkPhase={s58NupurWalking ? frame * 0.2 : 0}
                lookX={3}
                expression="gentle"
                gesture={s58NupurWalking ? "idle" : "plead"}
                headTilt={-3}
                squashX={s58NupurSq.scaleX}
                squashY={s58NupurSq.scaleY}
                followThroughLag={s58NupurFollow}
                mouthOpen={nupurMouth}
                {...afternoonRim}
              />
              <NotebookWithTallyProp
                x={s58NupurWalking ? s58NupurX + 36 : 990}
                y={s58NupurWalking ? 590 : 582}
                scale={0.56}
                rot={s58NupurWalking ? -8 : 10}
              />
              <MasterCharacter
                x={1190}
                y={groundYFor("master", 695)}
                flip={true}
                lookX={s58MasterLooksUp ? 3 : 2}
                lookY={s58MasterLooksUp ? 0 : 3}
                glassesLowered={true}
                headTilt={s58MasterLooksUp ? 2 : 6}
                expression={s58MasterLooksUp ? "gentle" : "neutral"}
                gesture="idle"
                mouthOpen={masterMouth}
                {...afternoonRim}
              />
            </g>
          )}

          {/* S59: Medium two-shot — Nupur holds open tally notebook between them */}
          {isS59 && (
            <g>
              <NupurCharacter
                x={940}
                y={groundYFor("nupur", 695)}
                lookX={3}
                headTilt={-5}
                expression="gentle"
                gesture="comfortReach"
                mouthOpen={nupurMouth}
                {...afternoonRim}
              />
              <NotebookWithTallyProp
                x={1030}
                y={565}
                scale={0.78}
                rot={-6}
              />
              <MasterCharacter
                x={1190}
                y={groundYFor("master", 695)}
                flip={true}
                lookX={3}
                lookY={2}
                glassesLowered={true}
                headTilt={5}
                expression="neutral"
                gesture="idle"
                mouthOpen={masterMouth}
                {...afternoonRim}
              />
            </g>
          )}

          {/* S60: Tight close-up on Master counting on fingers, then glancing up at board */}
          {isS60 && (
            <g>
              <NupurCharacter
                x={940}
                y={groundYFor("nupur", 695)}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
              <NotebookWithTallyProp x={1020} y={580} scale={0.7} rot={-4} />
              <MasterCharacter
                x={1190}
                y={groundYFor("master", 695)}
                flip={true}
                lookX={s60LookingAtBoard ? 3 : 3}
                lookY={s60LookingAtBoard ? -3 : 2}
                glassesLowered={s60Counting}
                headTilt={s60HeadTilt}
                expression={
                  s60WarmSmile
                    ? "gentle"
                    : s60LookingAtBoard
                      ? "ashamed"
                      : "neutral"
                }
                gesture={s60Counting ? "plead" : "handOnHeart"}
                mouthOpen={masterMouth}
                {...afternoonRim}
              />
            </g>
          )}

          {/* S61: Warm two-shot — Master reassures Nupur; Nupur gives shy relieved smile */}
          {isS61 && (
            <g>
              <NupurCharacter
                x={940}
                y={groundYFor("nupur", 695)}
                lookX={3}
                headTilt={globalSec >= 361.4 ? 5 : -2}
                expression="relieved"
                gesture={globalSec >= 361.4 ? "plead" : "idle"}
                mouthOpen={nupurMouth}
                {...afternoonRim}
              />
              <NotebookWithTallyProp
                x={896}
                y={592}
                scale={0.54}
                rot={18}
              />
              <MasterCharacter
                x={1190}
                y={groundYFor("master", 695)}
                flip={true}
                lookX={3}
                headTilt={-4}
                glassesLowered={false}
                expression="gentle"
                gesture="handOnHeart"
                mouthOpen={masterMouth}
                {...afternoonRim}
              />
            </g>
          )}
        </svg>

        <DustMotes count={22} color="#fde68a" />
      </CameraShotRig>

      <CinematicVignette strength={0.32} />
      <LocationPillOverlay globalSec={globalSec} sceneStartSec={S11_START} />
    </div>
  );
};
