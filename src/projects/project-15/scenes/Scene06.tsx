import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  AMBIENT_CONFIG,
  HandWithNoteOrDoll,
  LeatherDiaryProp,
  PROJECT15_COORDINATES,
  TrainInteriorBackdrop,
} from "../components/Backdrops";
import { MatureShuvroCharacter } from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s6Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s6Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s6Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s6Start).toFixed(3));

function getShotZoomAt(shots: CameraShot[], sec: number): number {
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

// Key segment timings (relative to s6Start = 646.21s)
const SEATED_X = PROJECT15_COORDINATES.interiorLeftBenchX; // 540
const SEATED_Y = PROJECT15_COORDINATES.interiorSeatedCharY; // 505

const DIARY_OPEN_SEC = localSecOf(seg(96).startSec + 1.2); // ~16.38s
const DIARY_INSERT_START = localSecOf(SHOT_TIMES["S182"].startSec); // ~27.45s
const DIARY_INSERT_END = localSecOf(SHOT_TIMES["S182"].endSec); // ~31.88s
const TOUCH_DOLL_START = localSecOf(seg(98).startSec); // ~32.15s
const TRAIN_SLOW_START = localSecOf(seg(99).startSec); // ~41.10s
const SIGN_APPEAR_SEC = localSecOf(seg(100).startSec + 0.6); // ~47.03s
const TRAIN_FULL_STOP_SEC = localSecOf(seg(100).endSec + 0.5); // ~54.53s

const SCENE6_SHOTS: CameraShot[] = [
  // Seg 94–96: Years pass; Mature Shuvro seated alone in golden twilight coach
  s6Shot("S175", { fromZoom: 1.03, toZoom: 1.1, focusX: 960, focusY: 460 }),
  s6Shot("S176", { fromZoom: 1.1, toZoom: 1.18, focusX: 780, focusY: 465 }),
  s6Shot("S177", { fromZoom: 1.48, toZoom: 1.56, focusX: SEATED_X, focusY: 465 }),
  s6Shot("S178", { fromZoom: 1.78, toZoom: 1.86, focusX: SEATED_X, focusY: 438 }),
  s6Shot("S179", { fromZoom: 1.42, toZoom: 1.5, focusX: 620, focusY: 490 }),
  s6Shot("S180", { fromZoom: 1.56, toZoom: 1.66, focusX: 590, focusY: 505 }),

  // Seg 97–98: Chipped clay doll in diary fold (S182 dedicated macro insert!) + stroking with trembling fingers
  s6Shot("S181", { fromZoom: 1.66, toZoom: 1.76, focusX: 590, focusY: 500 }),
  s6Shot("S182", { fromZoom: 1.02, toZoom: 1.08, focusX: 960, focusY: 470 }),
  s6Shot("S183", { fromZoom: 1.86, toZoom: 1.94, focusX: SEATED_X, focusY: 436 }),
  s6Shot("S184", { fromZoom: 1.52, toZoom: 1.6, focusX: 600, focusY: 475 }),

  // Seg 99–101: Train slows down outside window; weathered "শালবন" board & neem shadow emerge
  s6Shot("S185", { fromZoom: 1.12, toZoom: 1.2, focusX: 920, focusY: 420 }),
  s6Shot("S186", { fromZoom: 1.48, toZoom: 1.58, focusX: 1120, focusY: 360 }),
  s6Shot("S187", { fromZoom: 1.58, toZoom: 1.66, focusX: 1140, focusY: 355 }),
  s6Shot("S188", { fromZoom: 1.14, toZoom: 1.22, focusX: 940, focusY: 445 }),
  s6Shot("S189", { fromZoom: 1.8, toZoom: 1.88, focusX: SEATED_X, focusY: 442 }),

  // Seg 102–105: Quiet reflection on youth & timidity; no hurry today
  s6Shot("S190", { fromZoom: 1.88, toZoom: 1.96, focusX: SEATED_X, focusY: 438 }),
  s6Shot("S191", { fromZoom: 1.48, toZoom: 1.55, focusX: 640, focusY: 470 }),
  s6Shot("S192", { fromZoom: 1.72, toZoom: 1.82, focusX: 595, focusY: 495 }),
  s6Shot("S193", { fromZoom: 1.9, toZoom: 1.98, focusX: SEATED_X, focusY: 436 }),
  s6Shot("S194", { fromZoom: 1.46, toZoom: 1.52, focusX: 780, focusY: 460 }),
  s6Shot("S195", { fromZoom: 1.62, toZoom: 1.7, focusX: 1120, focusY: 365 }),
  s6Shot("S196", { fromZoom: 1.82, toZoom: 1.9, focusX: SEATED_X, focusY: 440 }),
  s6Shot("S197", { fromZoom: 1.24, toZoom: 1.12, focusX: 840, focusY: 465 }),
];

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;
  const currentZoom = getShotZoomAt(SCENE6_SHOTS, localSec);

  const matureShuvroMouth = getCharacterMouth("mature_shuvro", globalSec);

  // Mutually exclusive close-up insert cut on S182 for the chipped clay doll in the diary
  const isDiaryInsert =
    localSec >= DIARY_INSERT_START && localSec < DIARY_INSERT_END;

  // Outside scenery scroll decelerating smoothly to a complete stop at Shalbon
  const cruiseRate = 115;
  const baseCruiseOffset = Math.min(localSec, TRAIN_SLOW_START) * cruiseRate;
  const decelOffset = interpolate(
    localSec,
    [TRAIN_SLOW_START, TRAIN_FULL_STOP_SEC],
    [0, 740],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const scrollOffset = baseCruiseOffset + decelOffset;

  // Subtle coach sway while moving (fades to zero when train stops)
  const motionAmp = interpolate(
    localSec,
    [TRAIN_SLOW_START, TRAIN_FULL_STOP_SEC],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const coachRumbleY = Math.sin(frame * 0.42) * 1.4 * motionAmp;

  // Hand tremble during insert & gentle touching beat
  const insertFingerTrembleX = Math.sin(frame * 1.1) * 2.2;
  const insertFingerTrembleY = Math.cos(frame * 1.4) * 1.6;
  const insertProgress = interpolate(
    localSec,
    [DIARY_INSERT_START, DIARY_INSERT_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const handReachX = interpolate(insertProgress, [0, 0.65, 1], [665, 768, 760], {
    easing: Easing.out(Easing.cubic),
  });
  const handReachY = interpolate(insertProgress, [0, 0.65, 1], [545, 488, 492], {
    easing: Easing.out(Easing.cubic),
  });

  const lookingOutWindow = localSec >= TRAIN_SLOW_START;
  const shuvroExpression =
    localSec >= TOUCH_DOLL_START && localSec < TRAIN_SLOW_START
      ? "sad"
      : lookingOutWindow
        ? "gentle"
        : "sad";
  const shuvroGesture =
    localSec >= DIARY_OPEN_SEC && localSec < TRAIN_SLOW_START
      ? "handOnHeart"
      : lookingOutWindow
        ? "idle"
        : "handOnHeart";

  return (
    <AbsoluteFill style={{ backgroundColor: "#1c1917", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE6_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {!isDiaryInsert ? (
            <g transform={`translate(0, ${coachRumbleY.toFixed(2)})`}>
              {/* 1. Golden-Amber Twilight Train Coach Interior (fan stopped for winter) */}
              <TrainInteriorBackdrop
                landscapeMode="twilight_shalbon"
                shutterOpen={1}
                fanAngle={0}
                scrollOffset={scrollOffset}
                passingShalbonSign={localSec >= SIGN_APPEAR_SEC}
              />

              {/* 2. Ambient Layer (hide duplicate ceiling fan so stopped winter fan stays clean) */}
              <AmbientSceneLayer
                {...AMBIENT_CONFIG.trainInterior}
                mood="sad"
                fanPos={{ x: -400, y: -400 }}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* 3. Mature Shuvro seated alone on blue wooden bench */}
              <MatureShuvroCharacter
                x={SEATED_X}
                y={SEATED_Y}
                seated={true}
                facing="right"
                lookX={lookingOutWindow ? 3 : 2}
                lookY={lookingOutWindow ? -1 : 2}
                holdingDiary={localSec >= DIARY_OPEN_SEC}
                holdingDoll={true}
                expression={shuvroExpression}
                gesture={shuvroGesture}
                mouthOpen={matureShuvroMouth}
                tremble={
                  localSec >= TOUCH_DOLL_START && localSec < TRAIN_SLOW_START
                }
                headTilt={lookingOutWindow ? -4 : 9}
                bodyLean={lookingOutWindow ? 3 : 6}
                rimLightColor="#fb923c"
                rimLightOpacity={0.55}
              />
            </g>
          ) : (
            /* Dedicated Mutually-Exclusive Prop Insert Close-Up: Open Leather Diary + Chipped Clay Doll */
            <g>
              <defs>
                <linearGradient id="p15S6InsertBg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1e293b" />
                  <stop offset="55%" stopColor="#292524" />
                  <stop offset="100%" stopColor="#451a03" />
                </linearGradient>
              </defs>

              {/* Soft warm woolen shawl & blue bench surface below diary */}
              <rect x={0} y={0} width={1920} height={1080} fill="url(#p15S6InsertBg)" />
              <rect
                x={0}
                y={580}
                width={1920}
                height={500}
                fill="#1e3a8a"
                opacity={0.45}
              />
              {/* Twilight sunbeam glow falling across the open pages */}
              <ellipse
                cx={980}
                cy={430}
                rx={520}
                ry={260}
                fill="#fbbf24"
                opacity={0.14}
              />

              {/* Open weathered Leather Diary cradling chipped Clay Doll */}
              <LeatherDiaryProp
                x={980}
                y={465}
                scale={2.45}
                rotation={-3}
                includeDoll={true}
                chippedDoll={true}
                showShadow={true}
              />

              {/* Mature Shuvro's trembling fingers gently stroking near the chipped clay doll */}
              <HandWithNoteOrDoll
                x={handReachX + insertFingerTrembleX}
                y={handReachY + insertFingerTrembleY}
                scale={1.85}
                rotation={-12}
                mode="reaching"
                cuffColor="#1e293b"
                skinTone="#dba880"
                skinShadow="#c08962"
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Warm twilight amber wash & soft vignette */}
      <DramaticSpotlight
        xPct={isDiaryInsert ? 52 : 34}
        yPct={46}
        color="rgba(251, 146, 60, 0.14)"
        darkness={0.34}
      />
      <DustMotes count={22} color="#fde68a" />
      <CinematicVignette strength={0.38} />
    </AbsoluteFill>
  );
};
