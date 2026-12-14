import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  FirelightPulse,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_CONFIG,
  PROJECT15_COORDINATES,
  ShalbonNightPlatformBackdrop,
} from "../components/Backdrops";
import {
  KajolCharacter,
  ShuvroCharacter,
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

// Key beat timings in scene-local seconds (s1Start = 0)
const SHUVRO_INTRO_START = localSecOf(seg(4).startSec); // 29.82s
const KAJOL_EMERGE_START = localSecOf(seg(5).startSec) - 1.4; // 38.25s
const KAJOL_ARRIVE_MID_SEC = 49.5;
const SHUVRO_CALL_START = localSecOf(seg(7).startSec); // 60.37s
const SHUVRO_CALL_END = localSecOf(seg(7).endSec); // 65.00s
const KAJOL_REPLY_START = localSecOf(seg(8).startSec); // 65.45s
const KAJOL_REPLY_END = localSecOf(seg(8).endSec); // 69.13s
const KAJOL_APPROACH_START = localSecOf(seg(9).startSec); // 69.58s
const KAJOL_APPROACH_END = 72.1;

// Peak hook beat: train horn + iron coupling jerk (matches s1-train-siren-jerk SFX)
const SIREN_SEC = localSecOf(seg(9).endSec - 0.1); // 75.80s
const SIREN_FRAME = Math.round(SIREN_SEC * FPS);
const SHUVRO_SHOUT_START = localSecOf(seg(11).startSec); // 83.15s
const SHUVRO_SHOUT_END = localSecOf(seg(11).endSec); // 85.63s
const TRAIN_DEPART_START = 84.5;

const SHUVRO_DOOR_BASE_X = 560;
const SHUVRO_FOOTBOARD_Y = groundYFor(
  "shuvro",
  PROJECT15_COORDINATES.trainFootboardY
); // 468
const KAJOL_PLATFORM_Y = groundYFor("kajol", PROJECT15_COORDINATES.groundY); // 521

const SCENE1_SHOTS: CameraShot[] = [
  // Seg 0 (0..8.555s): 3:15 AM white fog establishing Shalbon flag station
  s1Shot("S001", { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 465 }),
  s1Shot("S002", { fromZoom: 1.15, toZoom: 1.28, focusX: 1120, focusY: 440 }),

  // Seg 1 (8.555..14.76s): Dripping dew from corrugated tin roof eaves
  s1Shot("S003", { fromZoom: 1.48, toZoom: 1.56, focusX: 1200, focusY: 380 }),
  s1Shot("S004", { fromZoom: 1.6, toZoom: 1.72, focusX: 1180, focusY: 450 }),

  // Seg 2 (14.76..23.045s): Flickering hurricane lantern casting yellow sheen on wet platform
  s1Shot("S005", { fromZoom: 1.75, toZoom: 1.92, focusX: 1460, focusY: 420 }),
  s1Shot("S006", { fromZoom: 1.35, toZoom: 1.22, focusX: 1260, focusY: 530 }),

  // Seg 3 (23.045..29.57s): Solitary red-green local train idling on iron rails
  s1Shot("S007", { fromZoom: 1.06, toZoom: 1.16, focusX: 560, focusY: 485 }),
  s1Shot("S008", { fromZoom: 1.45, toZoom: 1.56, focusX: 540, focusY: 500 }),

  // Seg 4 (29.57..39.375s): 22-year-old Shuvro gripping open doorway rail, scanning fog
  s1Shot("S009", { fromZoom: 1.52, toZoom: 1.64, focusX: 560, focusY: 485 }),
  s1Shot("S010", { fromZoom: 1.88, toZoom: 2.02, focusX: 560, focusY: 420 }),

  // Seg 5 (39.375..50.19s): Barefoot Kajol emerges out of mist holding terracotta clay doll
  s1Shot("S011", { fromZoom: 1.12, toZoom: 1.24, focusX: 1080, focusY: 500 }),
  s1Shot("S012", { fromZoom: 1.52, toZoom: 1.62, focusX: 1040, focusY: 550 }),
  s1Shot("S013", { fromZoom: 1.85, toZoom: 1.96, focusX: 960, focusY: 490 }),

  // Seg 6 (50.19..60.07s): Two-shot across mist & stunned Shuvro close-up
  s1Shot("S014", { fromZoom: 1.14, toZoom: 1.24, focusX: 740, focusY: 485 }),
  s1Shot("S015", { fromZoom: 1.86, toZoom: 1.98, focusX: 560, focusY: 420 }),

  // Seg 7 (60.07..65.225s): Shuvro calls out "কাজল! এই যে... শুনছ?"
  s1Shot("S016", { fromZoom: 1.9, toZoom: 2.04, focusX: 560, focusY: 425 }),

  // Seg 8 (65.225..69.355s): Kajol replies gently "মাটির পুতুলটা যে পড়ে ছিল..."
  s1Shot("S017", { fromZoom: 1.88, toZoom: 2.0, focusX: 890, focusY: 480 }),

  // Seg 9 (69.355..76.1s): Kajol steps close to footboard; both hands reach nearly touching
  s1Shot("S018", { fromZoom: 1.48, toZoom: 1.58, focusX: 675, focusY: 495 }),
  s1Shot("S019", { fromZoom: 1.86, toZoom: 1.98, focusX: 675, focusY: 500 }),

  // Seg 10 (76.1..82.925s): Harsh train horn + violent iron coupling jerk!
  s1Shot("S020", {
    fromZoom: 1.5,
    toZoom: 1.42,
    focusX: 675,
    focusY: 495,
    handheldIntensity: 0.72,
    shakeEvents: [{ startFrame: SIREN_FRAME, durationFrames: 18, intensity: 14 }],
  }),
  s1Shot("S021", {
    fromZoom: 1.88,
    toZoom: 2.0,
    focusX: 540,
    focusY: 425,
    handheldIntensity: 0.52,
  }),

  // Seg 11 (82.925..85.805s): Shuvro shouts "কাজল—হাত ধরো! কাজল!"
  s1Shot("S022", {
    fromZoom: 1.76,
    toZoom: 1.9,
    focusX: 550,
    focusY: 450,
    handheldIntensity: 0.48,
  }),

  // Seg 12 (85.805..91.935s): Fingertips miss by a hair's breadth as train pulls left
  s1Shot("S023", {
    fromZoom: 1.54,
    toZoom: 1.44,
    focusX: 690,
    focusY: 495,
    handheldIntensity: 0.35,
  }),
  s1Shot("S024", { fromZoom: 1.86, toZoom: 1.98, focusX: 785, focusY: 485 }),

  // Seg 13 (91.935..100.34s): Train speeds into darkness; Kajol fades into white fog
  s1Shot("S025", { fromZoom: 1.24, toZoom: 1.06, focusX: 760, focusY: 495 }),
  s1Shot("S026", { fromZoom: 1.06, toZoom: 1.0, focusX: 960, focusY: 490 }),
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
  const fadeOut = interpolate(frame, [78, 102], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (fadeOut <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: 44,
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

  const shuvroMouth = getCharacterMouth("shuvro", globalSec);
  const kajolMouth = getCharacterMouth("kajol", globalSec);

  // Train lurch at siren impact followed by smooth acceleration leftward off-screen
  const jerkShift =
    localSec >= SIREN_SEC
      ? interpolate(localSec, [SIREN_SEC, SIREN_SEC + 0.35], [0, -18], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const departShift =
    localSec >= TRAIN_DEPART_START
      ? interpolate(localSec, [TRAIN_DEPART_START, 100.34], [0, -860], {
          easing: Easing.in(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const trainX = jerkShift + departShift;

  // Shuvro squash-and-stretch + follow-through on iron coupling jolt
  const shuvroSquash =
    frame >= SIREN_FRAME && frame < SIREN_FRAME + 22
      ? computeSquashStretch(frame, SIREN_FRAME, FPS, 0.15)
      : { scaleX: 1, scaleY: 1 };
  const shuvroFollow = computeFollowThrough(frame, SIREN_FRAME, FPS, {
    amplitude: 11,
  });

  const shuvroSpeakingCall =
    localSec >= SHUVRO_CALL_START && localSec <= SHUVRO_CALL_END;
  const shuvroSpeakingShout =
    localSec >= SHUVRO_SHOUT_START && localSec <= SHUVRO_SHOUT_END;
  const shuvroReaching = localSec >= 71.5;

  const shuvroExpression =
    localSec >= SIREN_SEC
      ? "crying"
      : shuvroSpeakingCall
        ? "sad"
        : localSec >= KAJOL_EMERGE_START + 4
          ? "shocked"
          : localSec >= SHUVRO_INTRO_START
            ? "sad"
            : "neutral";

  const shuvroGesture = shuvroReaching
    ? "comfortReach"
    : shuvroSpeakingCall
      ? "plead"
      : localSec >= 52.0
        ? "handOnHeart"
        : "holdHandLeft";

  const shuvroScanLookX =
    localSec < KAJOL_EMERGE_START
      ? Math.round(Math.sin(localSec * 1.4) * 2.5)
      : 3;

  // Kajol emergence from fog -> steady stop -> final step toward footboard -> mist dissolve
  const kajolVisible = localSec >= KAJOL_EMERGE_START && localSec < 99.0;
  const kajolEmergeWalkT = interpolate(
    localSec,
    [KAJOL_EMERGE_START, KAJOL_ARRIVE_MID_SEC],
    [0, 1],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const kajolApproachWalkT = interpolate(
    localSec,
    [KAJOL_APPROACH_START, KAJOL_APPROACH_END],
    [0, 1],
    {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const kajolX =
    1290 +
    (890 - 1290) * kajolEmergeWalkT +
    (785 - 890) * kajolApproachWalkT;

  const kajolWalking1 =
    localSec >= KAJOL_EMERGE_START && localSec < KAJOL_ARRIVE_MID_SEC;
  const kajolWalking2 =
    localSec >= KAJOL_APPROACH_START && localSec < KAJOL_APPROACH_END;
  const kajolIsWalking = kajolWalking1 || kajolWalking2;

  const kajolEmergeAlpha = interpolate(
    localSec,
    [KAJOL_EMERGE_START, KAJOL_EMERGE_START + 4.2],
    [0, 0.96],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const kajolDissolveAlpha = interpolate(localSec, [92.2, 98.4], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const kajolOpacity = kajolEmergeAlpha * kajolDissolveAlpha;

  const kajolSpeaking =
    localSec >= KAJOL_REPLY_START && localSec <= KAJOL_REPLY_END;
  const kajolReaching = localSec >= 72.1 && localSec < 87.5;
  const kajolExpression =
    localSec >= SIREN_SEC && localSec < 87.0
      ? "shocked"
      : localSec >= 87.0
        ? "sad"
        : "gentle";
  const kajolGesture = kajolIsWalking
    ? "idle"
    : kajolReaching
      ? "comfortReach"
      : localSec >= 87.5
        ? "handOnHeart"
        : "idle";

  const fogThickening = interpolate(localSec, [88, 99], [0, 0.34], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <ShalbonNightPlatformBackdrop
            showTrain={true}
            trainX={trainX}
            showBench={true}
          />

          {/* Shuvro anchored to train footboard so he lurches and departs with coach */}
          {trainX > -720 && (
            <ShuvroCharacter
              x={SHUVRO_DOOR_BASE_X + trainX}
              y={SHUVRO_FOOTBOARD_Y}
              scale={1.0}
              hasBag={true}
              pose="front"
              flipX={false}
              gesture={shuvroGesture}
              expression={shuvroExpression}
              mouthOpen={
                shuvroSpeakingCall || shuvroSpeakingShout ? shuvroMouth : 0
              }
              tears={localSec >= SIREN_SEC}
              sweatDrop={localSec >= SIREN_SEC && localSec < 88}
              squashX={shuvroSquash.scaleX}
              squashY={shuvroSquash.scaleY}
              followThroughLag={shuvroFollow}
              headTilt={
                shuvroSpeakingCall
                  ? -4
                  : localSec >= SIREN_SEC
                    ? 6
                    : Math.sin(localSec * 1.1) * 2
              }
              bodyLean={
                shuvroReaching
                  ? localSec >= SIREN_SEC
                    ? 13
                    : 10
                  : 5
              }
              lookX={shuvroScanLookX}
              lookY={0}
              rimLightColor="#93c5fd"
              rimLightOpacity={0.35}
              showShadow={false}
            />
          )}

          {/* Living night atmosphere behind platform foreground actor */}
          <AmbientSceneLayer
            {...AMBIENT_CONFIG.nightPlatform}
            groundY={716}
            cameraZoom={currentZoom}
            scatterAtFrames={[SIREN_FRAME]}
            fps={FPS}
          />

          {/* Barefoot Kajol emerging out of and dissolving back into white mist */}
          {kajolVisible && kajolOpacity > 0.01 && (
            <g opacity={kajolOpacity}>
              <KajolCharacter
                x={kajolX}
                y={KAJOL_PLATFORM_Y}
                scale={1.0}
                flipX={true}
                pose={kajolIsWalking ? "sideWalk" : "front"}
                walkPhase={
                  kajolWalking1
                    ? (localSec - KAJOL_EMERGE_START) * 6.4
                    : kajolWalking2
                      ? (localSec - KAJOL_APPROACH_START) * 6.4
                      : 0
                }
                animateOnTwos={kajolIsWalking}
                holdingDoll={true}
                gesture={kajolGesture}
                expression={kajolExpression}
                mouthOpen={kajolSpeaking ? kajolMouth : 0}
                headTilt={localSec >= 87.5 ? 5 : kajolSpeaking ? -3 : 0}
                bodyLean={kajolReaching ? 8 : kajolIsWalking ? 3 : 0}
                lookX={3}
                lookY={0}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.35}
                showShadow={true}
              />
            </g>
          )}

          {/* Soft drifting 3:15 AM white fog wisps (0px stroke) */}
          <g pointerEvents="none">
            <ellipse
              cx={((frame * 1.4) % 2400) - 240}
              cy={615}
              rx={440}
              ry={72}
              fill="#e2e8f0"
              opacity={0.14 + fogThickening * 0.45}
            />
            <ellipse
              cx={1920 - ((frame * 1.1) % 2400) + 220}
              cy={560}
              rx={520}
              ry={84}
              fill="#f1f5f9"
              opacity={0.11 + fogThickening * 0.55}
            />
            <ellipse
              cx={820}
              cy={650}
              rx={460}
              ry={68}
              fill="#f8fafc"
              opacity={fogThickening}
            />
          </g>
        </svg>
      </CameraShotRig>

      {/* Speed lines on sudden train horn & iron coupling jerk */}
      <SpeedLines
        startFrame={SIREN_FRAME}
        durationFrames={8}
        direction="left"
        color="#e2e8f0"
        opacity={0.68}
      />

      {/* Warm lantern flicker aura & atmospheric night vignette */}
      <FirelightPulse intensity={0.14} />
      <CinematicVignette strength={0.56} />
      <OpeningTitleCard />
    </AbsoluteFill>
  );
};
