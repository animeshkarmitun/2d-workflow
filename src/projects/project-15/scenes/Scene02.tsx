import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  AMBIENT_CONFIG,
  PROJECT15_COORDINATES,
  ShalbonDayPlatformBackdrop,
  TrainInteriorBackdrop,
} from "../components/Backdrops";
import {
  BadamwalaCharacter,
  KajolCharacter,
  PassengerCharacter,
  ShuvroCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s2Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s2Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s2Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s2Start).toFixed(3));

// Key beat timings in scene-local seconds (s2Start = 100.34s)
const BADAM_CALL_START = localSecOf(seg(18).startSec); // 24.73s
const BADAM_CALL_END = localSecOf(seg(18).endSec); // 32.01s
const SHUVRO_DECLINE_START = localSecOf(seg(19).startSec); // 32.46s
const SHUVRO_DECLINE_END = localSecOf(seg(19).endSec); // 34.69s
const NIGHT_CUT_SEC = localSecOf(SHOT_TIMES.S039.startSec); // 43.10s

const SHUVRO_SHUTTER_SPEAK_START = localSecOf(seg(24).startSec); // 66.40s
const SHUVRO_SHUTTER_SPEAK_END = localSecOf(seg(24).endSec); // 70.87s
const SHUTTER_OPEN_START = 67.5;
const SHUTTER_RATTLE_FRAME = Math.round(localSecOf(seg(24).endSec - 0.1) * FPS);

// Mutually exclusive Phase A (train interior) -> Phase B (dawn Shalbon arrival) cut
const PHASE_B_START_SEC = localSecOf(SHOT_TIMES.S046.startSec); // 71.045s
const KAJOL_ENTER_SEC = localSecOf(SHOT_TIMES.S048.startSec); // Seg 26: Kajol's introduction

const SHUVRO_WINDOW_SPEAK_START = localSecOf(seg(29).startSec); // 99.81s
const SHUVRO_WINDOW_SPEAK_END = localSecOf(seg(29).endSec); // 105.00s

const BADAMWALA_FLOOR_Y = groundYFor(
  "badamwala",
  PROJECT15_COORDINATES.groundY
); // 514
const KAJOL_PLATFORM_Y = groundYFor("kajol", PROJECT15_COORDINATES.groundY); // 521

const SCENE2_SHOTS: CameraShot[] = [
  // ---------------- Phase A: Local Train Interior (S027–S045) ----------------
  // Seg 14–15 (0..10.615s): Monsoon afternoon local train rushing toward North Bengal
  s2Shot("S027", {
    fromZoom: 1.0,
    toZoom: 1.08,
    focusX: 960,
    focusY: 440,
    handheldIntensity: 0.25,
  }),
  s2Shot("S028", {
    fromZoom: 1.45,
    toZoom: 1.54,
    focusX: 590,
    focusY: 480,
    handheldIntensity: 0.25,
  }),
  s2Shot("S029", {
    fromZoom: 1.08,
    toZoom: 1.16,
    focusX: 960,
    focusY: 410,
    handheldIntensity: 0.25,
  }),

  // Seg 16–17 (10.615..24.53s): Blue benches, creaking fan, sleeping passenger, vendor enters
  s2Shot("S030", {
    fromZoom: 1.28,
    toZoom: 1.38,
    focusX: 960,
    focusY: 360,
    handheldIntensity: 0.2,
  }),
  s2Shot("S031", {
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 620,
    focusY: 460,
    handheldIntensity: 0.2,
  }),
  s2Shot("S032", {
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 1380,
    focusY: 495,
    handheldIntensity: 0.2,
  }),
  s2Shot("S033", {
    fromZoom: 1.22,
    toZoom: 1.32,
    focusX: 1120,
    focusY: 495,
    handheldIntensity: 0.2,
  }),

  // Seg 18–19 (24.53..34.89s): Badamwala calls out; Shuvro politely declines
  s2Shot("S034", {
    fromZoom: 1.65,
    toZoom: 1.78,
    focusX: 980,
    focusY: 490,
    handheldIntensity: 0.2,
  }),
  s2Shot("S035", {
    fromZoom: 1.42,
    toZoom: 1.5,
    focusX: 760,
    focusY: 495,
    handheldIntensity: 0.2,
  }),
  s2Shot("S036", {
    fromZoom: 1.85,
    toZoom: 1.95,
    focusX: 540,
    focusY: 485,
    handheldIntensity: 0.15,
  }),

  // Seg 20 (34.89..43.10s): Shuvro holds novel, daydreaming out the window
  s2Shot("S037", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 580,
    focusY: 475,
    handheldIntensity: 0.2,
  }),
  s2Shot("S038", {
    fromZoom: 1.45,
    toZoom: 1.56,
    focusX: 780,
    focusY: 430,
    handheldIntensity: 0.2,
  }),

  // Seg 21–22 (43.10..58.98s): Evening turns to night; train slows & halts at Shalbon
  s2Shot("S039", {
    fromZoom: 1.04,
    toZoom: 1.12,
    focusX: 960,
    focusY: 440,
    handheldIntensity: 0.2,
  }),
  s2Shot("S040", {
    fromZoom: 1.35,
    toZoom: 1.44,
    focusX: 960,
    focusY: 485,
    handheldIntensity: 0.14,
  }),
  s2Shot("S041", {
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 560,
    focusY: 485,
    handheldIntensity: 0.08,
  }),
  s2Shot("S042", {
    fromZoom: 1.12,
    toZoom: 1.05,
    focusX: 960,
    focusY: 460,
  }),

  // Seg 23–24 (58.98..71.045s): Quiet stop; Shuvro lifts wooden shutter open
  s2Shot("S043", { fromZoom: 1.45, toZoom: 1.55, focusX: 840, focusY: 420 }),
  s2Shot("S044", { fromZoom: 1.85, toZoom: 1.94, focusX: 540, focusY: 480 }),
  s2Shot("S045", {
    fromZoom: 1.56,
    toZoom: 1.72,
    focusX: 740,
    focusY: 420,
    shakeEvents: [
      { startFrame: SHUTTER_RATTLE_FRAME, durationFrames: 8, intensity: 5.5 },
    ],
  }),

  // ---------------- Phase B: First Dawn Arrival at Shalbon (S046–S063) ----------------
  // Seg 25 (71.045..78.83s): Cool dawn air & Shuvro leaning at open train window
  s2Shot("S046", { fromZoom: 1.04, toZoom: 1.12, focusX: 960, focusY: 495 }),
  s2Shot("S047", { fromZoom: 1.58, toZoom: 1.68, focusX: 360, focusY: 430 }),

  // Seg 26–28 (78.83..99.56s): Barefoot Kajol arrives carrying shaji of nakshi hari & clay dolls
  s2Shot("S048", { fromZoom: 1.38, toZoom: 1.48, focusX: 1360, focusY: 530 }),
  s2Shot("S049", { fromZoom: 1.55, toZoom: 1.66, focusX: 1280, focusY: 585 }),
  s2Shot("S050", { fromZoom: 1.52, toZoom: 1.62, focusX: 1180, focusY: 485 }),
  s2Shot("S051", { fromZoom: 1.85, toZoom: 1.95, focusX: 1090, focusY: 410 }),
  s2Shot("S052", { fromZoom: 1.5, toZoom: 1.58, focusX: 990, focusY: 510 }),
  s2Shot("S053", { fromZoom: 1.88, toZoom: 1.98, focusX: 920, focusY: 525 }),

  // Seg 29–31 (99.56..119.165s): Shuvro speaks in wonder; Kajol checks closed windows
  s2Shot("S054", { fromZoom: 1.75, toZoom: 1.88, focusX: 347, focusY: 410 }),
  s2Shot("S055", { fromZoom: 1.22, toZoom: 1.32, focusX: 640, focusY: 495 }),
  s2Shot("S056", { fromZoom: 1.54, toZoom: 1.64, focusX: 740, focusY: 500 }),
  s2Shot("S057", { fromZoom: 1.05, toZoom: 1.14, focusX: 820, focusY: 495 }),
  s2Shot("S058", { fromZoom: 1.75, toZoom: 1.85, focusX: 347, focusY: 415 }),
  s2Shot("S059", { fromZoom: 1.45, toZoom: 1.56, focusX: 590, focusY: 515 }),

  // Seg 32–33 (119.165..135.595s): Dusty barefoot silhouette, doll in sun, mesmerized Shuvro close-up
  s2Shot("S060", { fromZoom: 1.55, toZoom: 1.65, focusX: 570, focusY: 585 }),
  s2Shot("S061", { fromZoom: 1.88, toZoom: 1.98, focusX: 550, focusY: 525 }),
  s2Shot("S062", { fromZoom: 1.38, toZoom: 1.48, focusX: 465, focusY: 485 }),
  s2Shot("S063", { fromZoom: 1.88, toZoom: 2.02, focusX: 347, focusY: 410 }),
];

function getCameraZoomAtFrame(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

function computeTrainScrollOffset(localSec: number): number {
  const speed = 330;
  const decelStart = 51.0;
  const decelDur = 6.5;
  if (localSec < decelStart) {
    return localSec * speed;
  }
  const u = Math.min(decelDur, localSec - decelStart);
  return decelStart * speed + speed * u - (speed / (2 * decelDur)) * u * u;
}

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE2_SHOTS, localSec);

  const shuvroMouth = getCharacterMouth("shuvro", globalSec);
  const badamwalaMouth = getCharacterMouth("badamwala", globalSec);

  const isPhaseB = localSec >= PHASE_B_START_SEC;

  // ---------------- Phase A: Coach Interior State ----------------
  const landscapeMode = localSec < NIGHT_CUT_SEC ? "monsoon" : "night";
  const scrollOffset = computeTrainScrollOffset(localSec);
  const shutterOpen = interpolate(
    localSec,
    [SHUTTER_OPEN_START, PHASE_B_START_SEC - 0.15],
    [0.15, 1.0],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const shuvroDeclining =
    localSec >= SHUVRO_DECLINE_START && localSec <= SHUVRO_DECLINE_END;
  const shuvroLiftingShutter =
    localSec >= SHUVRO_SHUTTER_SPEAK_START && localSec < PHASE_B_START_SEC;

  // Badamwala aisle walk (enters 16.5s -> calls 24.5..35.5s -> exits cleanly before 43.1s night cut)
  const badamVisible = localSec >= 16.5 && localSec < 42.9;
  const badamEnterT = interpolate(localSec, [16.5, 23.5], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badamExitT = interpolate(localSec, [35.5, 42.6], [0, 1], {
    easing: Easing.in(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badamX = 1860 + (980 - 1860) * badamEnterT + (-180 - 980) * badamExitT;
  const badamWalking =
    (localSec >= 16.5 && localSec < 23.5) ||
    (localSec >= 35.5 && localSec < 42.9);
  const badamCalling =
    localSec >= BADAM_CALL_START && localSec <= BADAM_CALL_END;

  // ---------------- Phase B: Dawn Platform State ----------------
  const kajolVisible = localSec >= KAJOL_ENTER_SEC;
  const kajolWalkT = interpolate(
    localSec,
    [KAJOL_ENTER_SEC, 119.5],
    [0, 1],
    {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const kajolX = 1580 + (575 - 1580) * kajolWalkT;
  const kajolIsWalking = kajolVisible && localSec < 119.5;
  const shuvroWindowSpeaking =
    localSec >= SHUVRO_WINDOW_SPEAK_START &&
    localSec <= SHUVRO_WINDOW_SPEAK_END;

  return (
    <AbsoluteFill
      style={{ backgroundColor: isPhaseB ? "#1e293b" : "#0f172a" }}
    >
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {!isPhaseB ? (
            <g>
              <TrainInteriorBackdrop
                landscapeMode={landscapeMode}
                shutterOpen={shutterOpen}
                fanAngle={frame * 5.2}
                scrollOffset={scrollOffset}
              />

              {/* Ambient interior layer (fanPos offscreen since TrainInteriorBackdrop renders its own rotating fan) */}
              <AmbientSceneLayer
                {...AMBIENT_CONFIG.trainInterior}
                fanPos={{ x: -400, y: -400 }}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* Sleeping co-passenger on right blue wooden bench */}
              <PassengerCharacter
                x={PROJECT15_COORDINATES.interiorRightBenchX}
                y={PROJECT15_COORDINATES.interiorSeatedCharY}
                seated={true}
                sleeping={true}
                flipX={true}
                headTilt={15 + Math.sin(frame * 0.05) * 2.5}
                bodyLean={5}
                lookX={-2}
                lookY={2}
              />

              {/* Shuvro seated on left blue wooden bench with paperback novel */}
              <ShuvroCharacter
                x={PROJECT15_COORDINATES.interiorLeftBenchX}
                y={PROJECT15_COORDINATES.interiorSeatedCharY}
                seated={true}
                hasBag={true}
                holdingBook={!shuvroLiftingShutter}
                flipX={false}
                gesture={
                  shuvroLiftingShutter
                    ? "comfortReach"
                    : shuvroDeclining
                      ? "waveOff"
                      : "idle"
                }
                expression={
                  shuvroLiftingShutter
                    ? "relieved"
                    : shuvroDeclining
                      ? "gentle"
                      : "neutral"
                }
                mouthOpen={
                  shuvroDeclining || shuvroLiftingShutter ? shuvroMouth : 0
                }
                headTilt={
                  shuvroLiftingShutter ? -6 : shuvroDeclining ? 4 : -2
                }
                bodyLean={shuvroLiftingShutter ? 7 : -2}
                lookX={3}
                lookY={shuvroLiftingShutter ? -1 : 1}
              />

              {/* Peanut & jhalmuri vendor walking down the coach aisle */}
              {badamVisible && (
                <BadamwalaCharacter
                  x={badamX}
                  y={BADAMWALA_FLOOR_Y}
                  flipX={true}
                  pose={badamWalking ? "sideWalk" : "front"}
                  walkPhase={
                    localSec < 23.5
                      ? (localSec - 16.5) * 6.0
                      : (localSec - 35.5) * 6.0
                  }
                  animateOnTwos={badamWalking}
                  holdingBadamBasket={true}
                  gesture={badamCalling ? "comfortReach" : "idle"}
                  expression="gentle"
                  mouthOpen={badamCalling ? badamwalaMouth : 0}
                  headTilt={badamCalling ? -4 : 0}
                  bodyLean={badamCalling ? 5 : 2}
                  lookX={-3}
                  lookY={0}
                  showShadow={true}
                />
              )}
            </g>
          ) : (
            <g>
              <defs>
                <clipPath id="p15TrainWindowShuvroClip">
                  <rect x={264} y={368} width={132} height={76} rx={4} />
                </clipPath>
              </defs>

              <ShalbonDayPlatformBackdrop
                timeOfDay="dawn"
                showTrain={true}
                windowShutterOpen={true}
                showBench={true}
              />

              {/* Shuvro visible inside the open barred coach window (x=330, y=368..444) */}
              <g clipPath="url(#p15TrainWindowShuvroClip)">
                <rect x={264} y={368} width={132} height={76} fill="#1e293b" />
                <ShuvroCharacter
                  x={347}
                  y={454}
                  scale={0.68}
                  seated={true}
                  flipX={false}
                  pose="front"
                  gesture="idle"
                  expression={shuvroWindowSpeaking ? "shocked" : "gentle"}
                  mouthOpen={shuvroWindowSpeaking ? shuvroMouth : 0}
                  headTilt={shuvroWindowSpeaking ? -5 : 2}
                  bodyLean={4}
                  lookX={3}
                  lookY={1}
                />
                {/* Vertical steel safety bars over Shuvro inside the window frame */}
                {[296, 330, 364].map((bx) => (
                  <line
                    key={bx}
                    x1={bx}
                    y1={368}
                    x2={bx}
                    y2={444}
                    stroke="#334155"
                    strokeWidth={3.5}
                  />
                ))}
              </g>

              <AmbientSceneLayer
                {...AMBIENT_CONFIG.morningPlatform}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* Barefoot Kajol walking across red-earth sal-leaf platform */}
              {kajolVisible && (
                <KajolCharacter
                  x={kajolX}
                  y={KAJOL_PLATFORM_Y}
                  scale={1.0}
                  flipX={true}
                  pose={kajolIsWalking ? "sideWalk" : "front"}
                  walkPhase={
                    kajolIsWalking ? (localSec - KAJOL_ENTER_SEC) * 4.8 : 0
                  }
                  animateOnTwos={kajolIsWalking}
                  carryingShaji={true}
                  holdingDoll={true}
                  gesture="idle"
                  expression="gentle"
                  headTilt={kajolIsWalking ? 2 : -3}
                  bodyLean={kajolIsWalking ? 3 : 0}
                  lookX={3}
                  lookY={0}
                  showShadow={true}
                />
              )}
            </g>
          )}
        </svg>
      </CameraShotRig>

      {isPhaseB && <DustMotes count={22} color="#fef3c7" />}
      <CinematicVignette strength={isPhaseB ? 0.28 : 0.22} />
    </AbsoluteFill>
  );
};
