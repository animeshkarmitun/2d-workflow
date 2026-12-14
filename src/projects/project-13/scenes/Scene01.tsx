import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import {
  AmbientSceneLayer,
  SteamWisps,
} from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LAYER_MAP,
  AlleyMorningBackdrop,
  PROJECT13_COORDINATES,
  RedHeroHondaBike,
} from "../components/Backdrops";
import {
  AkashCharacter,
  BhaluDog,
  DokandarCharacter,
  GuardCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
  seg,
} from "../storyData";

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const s1Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s1Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s1Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s1Start).toFixed(3));

// Key local timings & frames (s1Start = 0)
const DOKANDAR_SPEAK_START = localSecOf(seg(2).startSec); // 22.13s
const DOKANDAR_SPEAK_END = localSecOf(seg(2).endSec); // 28.61s
const GUARD_GRUMBLE_START = localSecOf(seg(3).startSec); // 29.11s
const GUARD_GRUMBLE_END = localSecOf(seg(3).endSec); // 35.21s

const BIKE_ENTER_START = localSecOf(seg(4).startSec); // 35.71s
const BIKE_REV_IN_FRAME = Math.round(localSecOf(seg(4).endSec - 0.3) * FPS);
const BHALU_BURST_SEC = localSecOf(seg(6).startSec + 1.2); // 50.73s
const BHALU_BURST_FRAME = Math.round(BHALU_BURST_SEC * FPS);
const BARK_LOCAL_SEC = localSecOf(seg(6).endSec - 0.2); // 57.81s
const BARK_LOCAL_FRAME = Math.round(BARK_LOCAL_SEC * FPS);

const AKASH_CURSE_START = localSecOf(seg(8).startSec); // 65.90s
const AKASH_CURSE_END = localSecOf(seg(8).endSec); // 71.25s
const BRAKE_SEC = localSecOf(seg(9).startSec + 1.2); // 73.05s
const BRAKE_FRAME = Math.round(BRAKE_SEC * FPS);
const AKASH_SHOUT_START = localSecOf(seg(10).startSec); // 80.35s
const AKASH_SHOUT_END = localSecOf(seg(10).endSec); // 83.62s

const GUARD_SCOLD_START = localSecOf(seg(11).startSec); // 84.12s
const GUARD_SCOLD_END = localSecOf(seg(11).endSec); // 89.16s
const BHALU_RECOIL_START = localSecOf(seg(12).startSec); // 89.66s
const BIKE_REV_OUT_SEC = localSecOf(seg(12).startSec + 3.8); // 93.46s
const BIKE_REV_OUT_FRAME = Math.round(BIKE_REV_OUT_SEC * FPS);
const AKASH_MUTTER_START = localSecOf(seg(13).startSec); // 100.64s
const AKASH_MUTTER_END = localSecOf(seg(13).endSec); // 106.88s

// Stage anchors (ground horizon y = 695, clear of y = 780 subtitles)
const DOKANDAR_X = 615;
const GUARD_IDLE_X = 1480;
const GUARD_SCOLD_X = 1220;
const GARBAGE_HEAP_X = PROJECT13_COORDINATES.s1GarbageHeapPos.x; // 195
const BIKE_STOP_X = 740;
const BIKE_GATE_PAUSE_X = 1520;
const BHALU_CHASE_END_X = 560;
const BHALU_RECOIL_X = 320;

const SCENE1_SHOTS: CameraShot[] = [
  // Seg 0–1 (0..21.88s): Dhaka morning narrow alley establishing & tong stall
  s1Shot("S001", { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 470 }),
  s1Shot("S002", { fromZoom: 1.22, toZoom: 1.32, focusX: 540, focusY: 440 }),
  s1Shot("S003", { fromZoom: 1.38, toZoom: 1.48, focusX: 390, focusY: 515 }),
  s1Shot("S004", { fromZoom: 1.5, toZoom: 1.6, focusX: 545, focusY: 495 }),
  s1Shot("S005", { fromZoom: 1.45, toZoom: 1.55, focusX: 1460, focusY: 485 }),

  // Seg 2–3 (21.88..35.46s): Dokandar & Guard chatting
  s1Shot("S006", { fromZoom: 1.85, toZoom: 1.96, focusX: DOKANDAR_X, focusY: 455 }),
  s1Shot("S007", { fromZoom: 1.48, toZoom: 1.58, focusX: 720, focusY: 485 }),
  s1Shot("S008", { fromZoom: 1.88, toZoom: 1.98, focusX: GUARD_IDLE_X, focusY: 455 }),
  s1Shot("S009", { fromZoom: 1.3, toZoom: 1.42, focusX: 1080, focusY: 475 }),

  // Seg 4–5 (35.46..49.355s): Akash rides in on Red Hero Honda
  s1Shot("S010", {
    fromZoom: 1.04,
    toZoom: 1.15,
    focusX: 480,
    focusY: 495,
    handheldIntensity: 0.45,
    shakeEvents: [{ startFrame: BIKE_REV_IN_FRAME, durationFrames: 9, intensity: 4.5 }],
  }),
  s1Shot("S011", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 480,
    focusY: 485,
    handheldIntensity: 0.55,
  }),
  s1Shot("S012", {
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 645,
    focusY: 445,
    handheldIntensity: 0.55,
  }),

  // Seg 6–7 (49.355..65.65s): Scrawny Bhalu bursts out & chases rear tire
  s1Shot("S013", {
    fromZoom: 1.54,
    toZoom: 1.64,
    focusX: 320,
    focusY: 545,
    handheldIntensity: 0.75,
    shakeEvents: [{ startFrame: BHALU_BURST_FRAME, durationFrames: 8, intensity: 5.0 }],
  }),
  s1Shot("S014", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 545,
    focusY: 530,
    handheldIntensity: 0.9,
    shakeEvents: [{ startFrame: BARK_LOCAL_FRAME, durationFrames: 12, intensity: 8.5 }],
  }),
  s1Shot("S015", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 585,
    focusY: 565,
    handheldIntensity: 1.05,
  }),
  s1Shot("S016", {
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 625,
    focusY: 525,
    handheldIntensity: 0.9,
  }),

  // Seg 8–10 (65.65..83.87s): Akash brakes sharply & shouts at Bhalu
  s1Shot("S017", {
    fromZoom: 1.9,
    toZoom: 2.04,
    focusX: 698,
    focusY: 445,
    handheldIntensity: 0.55,
  }),
  s1Shot("S018", {
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 620,
    focusY: 500,
  }),
  s1Shot("S019", {
    fromZoom: 1.62,
    toZoom: 1.76,
    focusX: 685,
    focusY: 490,
    handheldIntensity: 0.5,
    shakeEvents: [{ startFrame: BRAKE_FRAME, durationFrames: 10, intensity: 8.0 }],
  }),
  s1Shot("S020", { fromZoom: 1.54, toZoom: 1.64, focusX: 610, focusY: 525 }),
  s1Shot("S021", { fromZoom: 1.9, toZoom: 2.02, focusX: 698, focusY: 445 }),

  // Seg 11–13 (83.87..107.13s): Guard scolds Bhalu; Akash revs into basement parking
  s1Shot("S022", { fromZoom: 1.5, toZoom: 1.62, focusX: 1280, focusY: 475 }),
  s1Shot("S023", { fromZoom: 1.86, toZoom: 1.96, focusX: GUARD_SCOLD_X, focusY: 455 }),
  s1Shot("S024", {
    fromZoom: 1.64,
    toZoom: 1.78,
    focusX: 410,
    focusY: 560,
    handheldIntensity: 0.45,
  }),
  s1Shot("S025", {
    fromZoom: 1.12,
    toZoom: 1.24,
    focusX: 980,
    focusY: 490,
    handheldIntensity: 0.6,
    shakeEvents: [{ startFrame: BIKE_REV_OUT_FRAME, durationFrames: 9, intensity: 6.0 }],
  }),
  s1Shot("S026", {
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 1410,
    focusY: 495,
    handheldIntensity: 0.5,
  }),
  s1Shot("S027", { fromZoom: 1.88, toZoom: 2.0, focusX: 1450, focusY: 445 }),
  s1Shot("S028", { fromZoom: 1.28, toZoom: 1.05, focusX: 1180, focusY: 480 }),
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

const OpeningTitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = spring({
    frame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(frame, [96, 128], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (fadeOut <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: 42,
        pointerEvents: "none",
        opacity: fadeOut,
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          padding: "16px 48px",
          borderRadius: 22,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.90), rgba(30, 41, 59, 0.90))",
          border: "4px solid #fbbf24",
          boxShadow: "0 16px 38px rgba(2, 6, 23, 0.48)",
          textAlign: "center",
          transform: `scale(${0.76 + pop * 0.24})`,
        }}
      >
        <div
          style={{
            fontSize: 50,
            fontWeight: 700,
            color: "#fef08a",
            lineHeight: 1.15,
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            marginTop: 4,
            fontSize: 22,
            fontWeight: 600,
            color: "#7dd3fc",
            letterSpacing: "0.04em",
          }}
        >
          {STORY_SUBTITLE}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s1Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE1_SHOTS, localSec);

  const dokandarMouth = getCharacterMouth("dokandar", globalSec);
  const guardMouth = getCharacterMouth("guard", globalSec);
  const akashMouth = getCharacterMouth("akash", globalSec);

  const dokandarY = groundYFor("dokandar", PROJECT13_COORDINATES.groundY);
  const guardY = groundYFor("guard", PROJECT13_COORDINATES.groundY);
  const akashGroundY = groundYFor("akash", PROJECT13_COORDINATES.groundY);

  // ---------------- Dokandar Acting (x ≈ 615, facing right toward Guard) ----------------
  const dokandarSpeaking =
    localSec >= DOKANDAR_SPEAK_START && localSec <= DOKANDAR_SPEAK_END;
  const dokandarShocked = localSec >= 56.0 && localSec <= 86.0;
  const dokandarGesture = dokandarSpeaking
    ? "comfortReach"
    : dokandarShocked
      ? "handOnHeart"
      : localSec >= GUARD_GRUMBLE_START && localSec <= GUARD_GRUMBLE_END
        ? "idle"
        : "reachLeft";
  const dokandarExpression = dokandarSpeaking
    ? "relieved"
    : dokandarShocked
      ? "shocked"
      : localSec >= GUARD_GRUMBLE_START && localSec <= GUARD_GRUMBLE_END
        ? "sad"
        : "gentle";

  // ---------------- Guard Acting (strides from 1480 -> 1265 at seg 11) ----------------
  const guardStrideProgress = interpolate(
    localSec,
    [GUARD_SCOLD_START, GUARD_SCOLD_START + 1.4],
    [0, 1],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const guardX = GUARD_IDLE_X + (GUARD_SCOLD_X - GUARD_IDLE_X) * guardStrideProgress;
  const guardIsWalking =
    localSec >= GUARD_SCOLD_START && localSec < GUARD_SCOLD_START + 1.4;
  const guardSpeakingIdle =
    localSec >= GUARD_GRUMBLE_START && localSec <= GUARD_GRUMBLE_END;
  const guardScolding =
    localSec >= GUARD_SCOLD_START && localSec <= GUARD_SCOLD_END + 1.0;

  // ---------------- Motorcycle & Akash Choreography ----------------
  const showBikeAndAkash = localSec >= BIKE_ENTER_START - 0.3;

  // Phase 1: Ride in (-180 -> 740), Phase 2: Stopped (740), Phase 3: Rev to gate (740 -> 1490 -> 1860)
  const bikeEnterX = interpolate(
    localSec,
    [BIKE_ENTER_START, 49.0],
    [-180, BIKE_STOP_X],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const bikeExitPauseX = interpolate(
    localSec,
    [BIKE_REV_OUT_SEC, 96.6],
    [BIKE_STOP_X, BIKE_GATE_PAUSE_X],
    {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const bikeGateFinalX = interpolate(
    localSec,
    [105.0, 107.13],
    [BIKE_GATE_PAUSE_X, 1860],
    {
      easing: Easing.in(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const bikeX =
    localSec < BIKE_REV_OUT_SEC
      ? bikeEnterX
      : localSec < 105.0
        ? bikeExitPauseX
        : bikeGateFinalX;

  const isRidingIn = localSec >= BIKE_ENTER_START && localSec < 49.0;
  const isRidingOut =
    (localSec >= BIKE_REV_OUT_SEC && localSec < 100.3) || localSec >= 105.0;
  const wheelSpin = isRidingIn
    ? (localSec - BIKE_ENTER_START) * FPS * 14
    : isRidingOut
      ? (49.0 - BIKE_ENTER_START) * FPS * 14 +
        (localSec - BIKE_REV_OUT_SEC) * FPS * 16
      : (49.0 - BIKE_ENTER_START) * FPS * 14;

  // Braking squash-and-stretch + follow-through when Akash brakes sharply at seg 9
  const brakeSquash = computeSquashStretch(frame, BRAKE_FRAME, FPS, 0.14);
  const brakeFollow = computeFollowThrough(frame, BRAKE_FRAME, FPS, {
    amplitude: 6,
  });

  // Mutually exclusive Akash pose: seated on bike during riding vs foot-down glare during seg 7..12.1
  const akashFootDownGlare = localSec >= 64.5 && localSec < BIKE_REV_OUT_SEC - 0.8;
  const footShakeOffset =
    localSec >= BRAKE_SEC && localSec <= AKASH_SHOUT_END
      ? Math.sin(frame * 0.9) * 5
      : 0;

  // ---------------- Bhalu Dog Choreography (hidden behind heap until seg 6) ----------------
  const showBhalu = localSec >= BHALU_BURST_SEC - 0.3;
  const bhaluBurstAnticipation = computeAnticipation(
    frame,
    BHALU_BURST_FRAME,
    FPS,
    { windupFrames: 7, windupAmount: 18, squashAmount: 0.14 }
  );

  const bhaluChaseX = interpolate(
    localSec,
    [BHALU_BURST_SEC, 60.5],
    [GARBAGE_HEAP_X + 15, BHALU_CHASE_END_X],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const bhaluRecoilX = interpolate(
    localSec,
    [BHALU_RECOIL_START, BHALU_RECOIL_START + 3.2],
    [BHALU_CHASE_END_X, BHALU_RECOIL_X],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const bhaluX =
    localSec < BHALU_RECOIL_START
      ? bhaluChaseX + bhaluBurstAnticipation.offset
      : bhaluRecoilX;

  const bhaluPose =
    localSec < 60.5
      ? "run"
      : localSec < BHALU_RECOIL_START
        ? "bark"
        : localSec < BHALU_RECOIL_START + 3.3
          ? "crouch"
          : localSec < 98.5
            ? "bark"
            : "crouch";
  const bhaluMood =
    localSec < BHALU_RECOIL_START
      ? "fierce"
      : localSec < BHALU_RECOIL_START + 3.3
        ? "scared"
        : localSec < 98.5
          ? "fierce"
          : "alert";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Dhaka Narrow Alley Morning Backdrop */}
          <AlleyMorningBackdrop />

          {/* 2. Situation-Aware Ambient Layer (no competing StrayDogs) */}
          <AmbientSceneLayer
            setting={AMBIENT_LAYER_MAP.scene1.setting}
            mood={AMBIENT_LAYER_MAP.scene1.mood}
            wind={AMBIENT_LAYER_MAP.scene1.wind}
            wallY={AMBIENT_LAYER_MAP.scene1.wallY}
            groundY={AMBIENT_LAYER_MAP.scene1.groundY}
            scatterAtFrames={[BARK_LOCAL_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />
          <SteamWisps
            x={PROJECT13_COORDINATES.s1KettleSteamPos.x}
            y={PROJECT13_COORDINATES.s1KettleSteamPos.y}
          />

          {/* 3. Cast Layer: Dokandar & Guard */}
          <DokandarCharacter
            x={DOKANDAR_X}
            y={dokandarY}
            expression={dokandarExpression}
            gesture={dokandarGesture}
            mouthOpen={dokandarMouth}
            headTilt={dokandarSpeaking ? -4 : dokandarShocked ? 5 : 2}
            bodyLean={dokandarSpeaking ? 4 : -2}
            lookX={3}
            lookY={1}
          />

          <GuardCharacter
            x={guardX}
            y={guardY}
            flipX={true}
            pose={guardIsWalking ? "sideWalk" : "front"}
            walkPhase={guardIsWalking ? (frame - GUARD_SCOLD_START * FPS) * 0.35 : 0}
            expression={
              guardSpeakingIdle || guardScolding
                ? "angry"
                : localSec >= 58 && localSec < GUARD_SCOLD_START
                  ? "shocked"
                  : "neutral"
            }
            gesture={
              guardSpeakingIdle || guardScolding
                ? "waveOff"
                : localSec >= 58 && localSec < GUARD_SCOLD_START
                  ? "reachLeft"
                  : "idle"
            }
            mouthOpen={guardMouth}
            headTilt={guardSpeakingIdle ? 5 : guardScolding ? -4 : 0}
            bodyLean={guardScolding ? 6 : guardSpeakingIdle ? -3 : 0}
            lookX={3}
            lookY={1}
          />

          {/* 4. Hero Bhalu (scrawny with visible ribs, chasing rear wheel) */}
          {showBhalu && (
            <BhaluDog
              x={bhaluX}
              y={PROJECT13_COORDINATES.groundY}
              scale={1.04}
              direction={1}
              pose={bhaluPose}
              mood={bhaluMood}
              isThin={true}
              headTilt={bhaluPose === "crouch" ? 8 : 0}
            />
          )}

          {/* 5. Akash & Red Hero Honda Motorcycle */}
          {showBikeAndAkash && (
            <g>
              <RedHeroHondaBike
                x={bikeX}
                y={PROJECT13_COORDINATES.groundY}
                wheelSpin={wheelSpin}
                headlightOn={true}
                kickstand={false}
                direction={1}
              />

              {akashFootDownGlare ? (
                <AkashCharacter
                  x={bikeX - 42 + footShakeOffset}
                  y={akashGroundY}
                  flipX={true}
                  pose="front"
                  helmetOn={true}
                  hasLaptopBag={true}
                  hasTie={true}
                  expression="angry"
                  gesture={
                    localSec >= AKASH_CURSE_START && localSec <= AKASH_SHOUT_END + 0.5
                      ? "waveOff"
                      : "armsOutPanic"
                  }
                  mouthOpen={akashMouth}
                  bodyLean={localSec >= BRAKE_SEC ? 6 : -3}
                  headTilt={localSec >= BRAKE_SEC ? 5 : -3}
                  squashX={brakeSquash.scaleX}
                  squashY={brakeSquash.scaleY}
                  followThroughLag={brakeFollow}
                  lookX={3}
                  lookY={3}
                  showShadow={false}
                />
              ) : (
                <AkashCharacter
                  x={bikeX}
                  y={PROJECT13_COORDINATES.groundY}
                  seatedBike={true}
                  helmetOn={true}
                  hasLaptopBag={true}
                  hasTie={true}
                  expression={
                    localSec >= AKASH_MUTTER_START
                      ? "angry"
                      : localSec >= 56.0
                        ? "shocked"
                        : "neutral"
                  }
                  mouthOpen={
                    localSec >= AKASH_MUTTER_START && localSec <= AKASH_MUTTER_END
                      ? akashMouth
                      : 0
                  }
                  lookX={2}
                  lookY={1}
                  showShadow={false}
                />
              )}
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Speed lines on Bhalu's sudden burst, sharp brake & bike rev-out */}
      <SpeedLines
        startFrame={BHALU_BURST_FRAME}
        durationFrames={7}
        direction="right"
        opacity={0.55}
      />
      <SpeedLines
        startFrame={BRAKE_FRAME}
        durationFrames={6}
        direction="radial"
        color="#fef08a"
        opacity={0.6}
      />
      <SpeedLines
        startFrame={BIKE_REV_OUT_FRAME}
        durationFrames={8}
        direction="right"
        opacity={0.62}
      />

      <DustMotes count={18} color="#fef3c7" />
      <CinematicVignette strength={0.18} />
      <OpeningTitleCard />
    </AbsoluteFill>
  );
};
