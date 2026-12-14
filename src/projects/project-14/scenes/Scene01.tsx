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
  CurtainForegroundStrip,
  DrawingRoomBackdrop,
  PROJECT14_COORDINATES,
} from "../components/Backdrops";
import {
  LatifaCharacter,
  MakbulCharacter,
  RahelaCharacter,
  TekkaCharacter,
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

// Key segment & SFX timings (s1Start = 0)
const MAKBUL_CALL_START = localSecOf(seg(2).startSec); // 13.93s
const MAKBUL_CALL_END = localSecOf(seg(2).endSec); // 20.90s
const TEKKA_WIPE_REPLY_START = localSecOf(seg(3).startSec); // 21.20s
const TEKKA_WIPE_REPLY_END = localSecOf(seg(3).endSec); // 28.48s

const RAHELA_INTRO_START = localSecOf(seg(4).startSec); // 28.78s
const RAHELA_SCOLD_START = localSecOf(seg(5).startSec); // 35.77s
const RAHELA_SCOLD_END = localSecOf(seg(5).endSec); // 44.01s
const TEKKA_PLEAD_START = localSecOf(seg(6).startSec); // 44.31s
const TEKKA_PLEAD_END = localSecOf(seg(6).endSec); // 52.07s

const CLINK_SEC = localSecOf(seg(7).startSec - 0.05); // 52.32s
const CLINK_FRAME = Math.round(CLINK_SEC * FPS);
const RAHELA_GLARE_END = localSecOf(seg(7).endSec); // 58.77s

const RAHELA_BOAST_START = localSecOf(seg(8).startSec); // 59.07s
const RAHELA_BOAST_END = localSecOf(seg(9).endSec); // 70.41s
const MAKBUL_STRUT_START = localSecOf(seg(10).startSec); // 70.71s
const MAKBUL_STRUT_END = localSecOf(seg(10).endSec); // 78.40s
const TEKKA_BSC_START = localSecOf(seg(11).startSec); // 78.70s
const TEKKA_BSC_END = localSecOf(seg(11).endSec); // 86.21s
const MAKBUL_SCOLD_START = localSecOf(seg(12).startSec); // 86.51s
const MAKBUL_SCOLD_END = localSecOf(seg(12).endSec); // 92.43s

const LATIFA_PEEK_START = localSecOf(seg(13).startSec); // 92.73s
const LATIFA_ROAST_START = localSecOf(seg(14).startSec); // 98.28s
const LATIFA_ROAST_END = localSecOf(seg(14).endSec); // 108.28s
const RAHELA_SNAP_START = localSecOf(seg(15).startSec); // 108.58s
const RAHELA_SNAP_END = localSecOf(seg(15).endSec); // 114.26s
const LATIFA_QUIP_START = localSecOf(seg(16).startSec); // 114.56s
const LATIFA_QUIP_END = localSecOf(seg(16).endSec); // 121.76s

const MAKBUL_ORDER_START = localSecOf(seg(17).startSec); // 122.06s
const MAKBUL_ORDER_END = localSecOf(seg(17).endSec); // 128.23s
const TEKKA_SALUTE_START = localSecOf(seg(18).startSec); // 128.53s
const TEKKA_DASH_START = 131.6;
const TEKKA_DASH_FRAME = Math.round(TEKKA_DASH_START * FPS);

// Stage anchors (Makbul inward at 440; Tekka <= 690 left of sofa; Rahela >= 1215..1255 right of sofa/table)
const MAKBUL_MIRROR_X = 440;
const MAKBUL_ROOM_X = 540;
const TEKKA_MIRROR_X = 565;
const TEKKA_TABLE_X = 690;
const RAHELA_TABLE_X = 1215;
const RAHELA_ROOM_X = 1255;
const LATIFA_X = 1545;

const SCENE1_SHOTS: CameraShot[] = [
  // Seg 0–1 (0..13.78s): Wide establishing -> Makbul & Tekka at mirror
  s1Shot("S001", { fromZoom: 1.0, toZoom: 1.12, focusX: 960, focusY: 470 }),
  s1Shot("S002", { fromZoom: 1.15, toZoom: 1.45, focusX: 540, focusY: 470 }),
  s1Shot("S003", { fromZoom: 1.48, toZoom: 1.60, focusX: 495, focusY: 465 }),
  s1Shot("S004", { fromZoom: 1.85, toZoom: 1.98, focusX: MAKBUL_MIRROR_X, focusY: 445 }),

  // Seg 2–3 (13.78..28.63s): Makbul orders mirror polish; Tekka boasts
  s1Shot("S005", { fromZoom: 1.90, toZoom: 2.02, focusX: MAKBUL_MIRROR_X, focusY: 445 }),
  s1Shot("S006", { fromZoom: 1.48, toZoom: 1.60, focusX: 505, focusY: 465 }),
  s1Shot("S007", { fromZoom: 1.88, toZoom: 2.00, focusX: TEKKA_MIRROR_X, focusY: 455 }),
  s1Shot("S008", { fromZoom: 1.45, toZoom: 1.56, focusX: 495, focusY: 465 }),

  // Seg 4–5 (28.63..44.16s): Rahela guarding sweets; Tekka sneaks & gets caught
  s1Shot("S009", { fromZoom: 1.62, toZoom: 1.72, focusX: 1120, focusY: 485 }),
  s1Shot("S010", { fromZoom: 1.86, toZoom: 1.98, focusX: RAHELA_TABLE_X, focusY: 460 }),
  s1Shot("S011", { fromZoom: 1.44, toZoom: 1.54, focusX: 950, focusY: 480 }),
  s1Shot("S012", { fromZoom: 1.90, toZoom: 2.02, focusX: RAHELA_TABLE_X, focusY: 455 }),

  // Seg 6–7 (44.16..58.92s): Tekka pleads, clinks cup & jumps!
  s1Shot("S013", { fromZoom: 1.88, toZoom: 2.00, focusX: TEKKA_TABLE_X, focusY: 460 }),
  s1Shot("S014", { fromZoom: 1.46, toZoom: 1.56, focusX: 950, focusY: 485 }),
  s1Shot("S015", {
    fromZoom: 1.50,
    toZoom: 1.60,
    focusX: 830,
    focusY: 495,
    handheldIntensity: 0.45,
    shakeEvents: [{ startFrame: CLINK_FRAME, durationFrames: 8, intensity: 7.0 }],
  }),
  s1Shot("S016", { fromZoom: 1.88, toZoom: 2.02, focusX: RAHELA_TABLE_X, focusY: 455 }),

  // Seg 8–10 (58.92..78.55s): Rahela & Makbul boast about Masum BSc
  s1Shot("S017", { fromZoom: 1.92, toZoom: 2.05, focusX: RAHELA_ROOM_X, focusY: 455 }),
  s1Shot("S018", { fromZoom: 1.85, toZoom: 1.95, focusX: TEKKA_TABLE_X, focusY: 465 }),
  s1Shot("S019", { fromZoom: 1.06, toZoom: 1.14, focusX: 860, focusY: 475 }),
  s1Shot("S020", { fromZoom: 1.50, toZoom: 1.62, focusX: 1120, focusY: 475 }),
  s1Shot("S021", { fromZoom: 1.90, toZoom: 2.04, focusX: MAKBUL_ROOM_X, focusY: 450 }),
  s1Shot("S022", { fromZoom: 1.44, toZoom: 1.54, focusX: 895, focusY: 475 }),

  // Seg 11–12 (78.55..92.58s): Tekka asks what BSc is; Makbul scolds him
  s1Shot("S023", { fromZoom: 1.88, toZoom: 2.00, focusX: TEKKA_TABLE_X, focusY: 460 }),
  s1Shot("S024", { fromZoom: 1.48, toZoom: 1.60, focusX: 620, focusY: 475 }),
  s1Shot("S025", { fromZoom: 1.92, toZoom: 2.05, focusX: MAKBUL_ROOM_X, focusY: 450 }),
  s1Shot("S026", { fromZoom: 1.08, toZoom: 1.15, focusX: 880, focusY: 470 }),

  // Seg 13–16 (92.58..121.91s): Latifa peeks behind bead curtain at x=1520
  s1Shot("S027", { fromZoom: 1.45, toZoom: 1.58, focusX: 1410, focusY: 470 }),
  s1Shot("S028", { fromZoom: 1.88, toZoom: 2.02, focusX: LATIFA_X, focusY: 458 }),
  s1Shot("S029", { fromZoom: 1.92, toZoom: 2.06, focusX: LATIFA_X, focusY: 455 }),
  s1Shot("S030", { fromZoom: 1.12, toZoom: 1.15, focusX: 1080, focusY: 475 }),
  s1Shot("S031", { fromZoom: 1.88, toZoom: 2.00, focusX: RAHELA_ROOM_X, focusY: 455 }),
  s1Shot("S032", { fromZoom: 1.48, toZoom: 1.58, focusX: 1380, focusY: 470 }),
  s1Shot("S033", { fromZoom: 1.90, toZoom: 2.04, focusX: LATIFA_X, focusY: 455 }),
  s1Shot("S034", { fromZoom: 1.44, toZoom: 1.54, focusX: 895, focusY: 475 }),

  // Seg 17–18 (121.91..134.74s): Makbul orders Tekka to watch the gate; Tekka dashes
  s1Shot("S035", { fromZoom: 1.88, toZoom: 2.00, focusX: MAKBUL_ROOM_X, focusY: 450 }),
  s1Shot("S036", { fromZoom: 1.48, toZoom: 1.58, focusX: 620, focusY: 470 }),
  s1Shot("S037", { fromZoom: 1.90, toZoom: 2.04, focusX: TEKKA_TABLE_X, focusY: 460 }),
  s1Shot("S038", {
    fromZoom: 1.12,
    toZoom: 1.02,
    focusX: 1120,
    focusY: 475,
    handheldIntensity: 0.45,
  }),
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
  const fadeOut = interpolate(frame, [84, 108], [1, 0], {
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

  const makbulMouth = getCharacterMouth("makbul", globalSec);
  const tekkaMouth = getCharacterMouth("tekka", globalSec);
  const rahelaMouth = getCharacterMouth("rahela", globalSec);
  const latifaMouth = getCharacterMouth("latifa", globalSec);

  const makbulBaseY = groundYFor("makbul", PROJECT14_COORDINATES.groundY);
  const tekkaBaseY = groundYFor("tekka", PROJECT14_COORDINATES.groundY);
  const rahelaBaseY = groundYFor("rahela", PROJECT14_COORDINATES.groundY);
  const latifaBaseY = groundYFor("latifa", PROJECT14_COORDINATES.groundY);

  // ---------------- Makbul Acting (Mirror at 290 -> walks to 560 at seg 10) ----------------
  const makbulWalkT = interpolate(localSec, [68.8, 70.5], [0, 1], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const makbulX =
    MAKBUL_MIRROR_X + (MAKBUL_ROOM_X - MAKBUL_MIRROR_X) * makbulWalkT;
  const makbulWalking = localSec >= 68.8 && localSec < 70.5;
  const makbulAtMirror = localSec < MAKBUL_CALL_START;
  const makbulCalling =
    localSec >= MAKBUL_CALL_START && localSec <= MAKBUL_CALL_END;
  const makbulStrut =
    localSec >= MAKBUL_STRUT_START && localSec <= MAKBUL_STRUT_END;
  const makbulScold =
    localSec >= MAKBUL_SCOLD_START && localSec <= MAKBUL_SCOLD_END;
  const makbulOrder =
    localSec >= MAKBUL_ORDER_START && localSec <= MAKBUL_ORDER_END;

  const makbulFlip = makbulAtMirror;
  const makbulGesture = makbulWalking
    ? "idle"
    : makbulAtMirror
      ? "handOnHeart"
      : makbulCalling
        ? "comfortReach"
        : makbulStrut
          ? "handOnHeart"
          : makbulScold
            ? "waveOff"
            : makbulOrder
              ? "comfortReach"
              : localSec >= LATIFA_ROAST_START && localSec <= LATIFA_ROAST_END
                ? "armsOutPanic"
                : "idle";
  const makbulExpression = makbulAtMirror
    ? "relieved"
    : makbulCalling
      ? "angry"
      : makbulStrut
        ? "relieved"
        : makbulScold || makbulOrder
          ? "angry"
          : localSec >= LATIFA_ROAST_START && localSec <= LATIFA_ROAST_END
            ? "shocked"
            : "gentle";

  // ---------------- Tekka Acting (Wipes mirror -> sneaks to table -> clink jump -> dashes right) ----------------
  const tekkaSneakT = interpolate(localSec, [34.8, 36.8], [0, 1], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tekkaDashT = interpolate(localSec, [TEKKA_DASH_START, 134.7], [0, 1], {
    easing: Easing.in(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tekkaSneaking = localSec >= 34.8 && localSec < 36.8;
  const tekkaDashing = localSec >= TEKKA_DASH_START;
  const tekkaX = tekkaDashing
    ? TEKKA_TABLE_X + (1530 - TEKKA_TABLE_X) * tekkaDashT
    : TEKKA_MIRROR_X + (TEKKA_TABLE_X - TEKKA_MIRROR_X) * tekkaSneakT;

  const tekkaWipingMirror = localSec < 34.8;
  const wipeImpactFrame = Math.floor(frame / 14) * 14;
  const wipeSquash = tekkaWipingMirror
    ? computeSquashStretch(frame, wipeImpactFrame, FPS, 0.08)
    : { scaleX: 1, scaleY: 1 };

  // Clink startled hop (seg 7)
  const clinkAnt = computeAnticipation(frame, CLINK_FRAME, FPS, {
    windupFrames: 5,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const clinkSquash = computeSquashStretch(frame, CLINK_FRAME, FPS, 0.16);
  const clinkFollow = computeFollowThrough(frame, CLINK_FRAME, FPS, {
    amplitude: 9,
  });
  const clinkHopOffset =
    frame >= CLINK_FRAME && frame <= CLINK_FRAME + 14
      ? -Math.sin(((frame - CLINK_FRAME) / 14) * Math.PI) * 24
      : 0;
  const clinkShockWindow = localSec >= CLINK_SEC - 0.1 && localSec <= RAHELA_GLARE_END;

  const tekkaSquashX = tekkaWipingMirror
    ? wipeSquash.scaleX
    : frame >= CLINK_FRAME && frame < CLINK_FRAME + 18
      ? clinkSquash.scaleX
      : clinkAnt.squashX;
  const tekkaSquashY = tekkaWipingMirror
    ? wipeSquash.scaleY
    : frame >= CLINK_FRAME && frame < CLINK_FRAME + 18
      ? clinkSquash.scaleY
      : clinkAnt.squashY;

  const tekkaPose = tekkaDashing
    ? "sideRun"
    : tekkaSneaking
      ? "sideWalk"
      : "front";
  const tekkaFlip = tekkaWipingMirror;
  const tekkaGesture = tekkaWipingMirror
    ? "waveOff"
    : clinkShockWindow
      ? "armsOutPanic"
      : localSec >= RAHELA_SCOLD_START && localSec <= RAHELA_SCOLD_END
        ? "plead"
        : localSec >= TEKKA_PLEAD_START && localSec <= TEKKA_PLEAD_END
          ? "handOnHeart"
          : localSec >= RAHELA_BOAST_START && localSec <= RAHELA_BOAST_END
            ? "coverFace"
            : localSec >= TEKKA_BSC_START && localSec <= TEKKA_BSC_END
              ? "handsOnHead"
              : localSec >= TEKKA_SALUTE_START
                ? "handOnHeart"
                : "idle";
  const tekkaExpression = tekkaWipingMirror
    ? localSec >= TEKKA_WIPE_REPLY_START && localSec <= TEKKA_WIPE_REPLY_END
      ? "relieved"
      : "gentle"
    : clinkShockWindow
      ? "shocked"
      : localSec >= RAHELA_SCOLD_START && localSec <= RAHELA_SCOLD_END
        ? "scared"
        : localSec >= TEKKA_PLEAD_START && localSec <= TEKKA_PLEAD_END
          ? "sad"
          : localSec >= TEKKA_BSC_START && localSec <= TEKKA_BSC_END
            ? "shocked"
            : localSec >= TEKKA_SALUTE_START
              ? "relieved"
              : "neutral";

  // ---------------- Rahela Acting (x = 1215 near table -> 1255 clear of sofa) ----------------
  const rahelaStepBackT = interpolate(
    localSec,
    [RAHELA_BOAST_START - 0.8, RAHELA_BOAST_START + 0.6],
    [0, 1],
    {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const rahelaX =
    RAHELA_TABLE_X + (RAHELA_ROOM_X - RAHELA_TABLE_X) * rahelaStepBackT;
  const rahelaLookingRightAtLatifa =
    localSec >= RAHELA_SNAP_START && localSec <= RAHELA_SNAP_END;
  const rahelaGlancingAtLatifa =
    localSec >= LATIFA_PEEK_START && localSec < RAHELA_SNAP_START;
  const rahelaFlip = !rahelaLookingRightAtLatifa;
  const rahelaLookX = rahelaFlip && rahelaGlancingAtLatifa ? -3 : 3;
  const rahelaShooingFlies =
    localSec >= RAHELA_INTRO_START && localSec < RAHELA_SCOLD_START;
  const rahelaScolding =
    (localSec >= RAHELA_SCOLD_START && localSec <= RAHELA_SCOLD_END) ||
    (localSec >= CLINK_SEC && localSec <= RAHELA_GLARE_END) ||
    rahelaLookingRightAtLatifa;
  const rahelaBoasting =
    localSec >= RAHELA_BOAST_START && localSec <= RAHELA_BOAST_END;

  const rahelaGesture = rahelaShooingFlies
    ? "waveOff"
    : rahelaScolding
      ? "waveOff"
      : rahelaBoasting
        ? "comfortReach"
        : localSec >= LATIFA_ROAST_START && localSec <= LATIFA_ROAST_END
          ? "handsOnHead"
          : "idle";
  const rahelaExpression = rahelaScolding
    ? "angry"
    : rahelaBoasting
      ? "relieved"
      : localSec >= LATIFA_ROAST_START && localSec <= LATIFA_ROAST_END
        ? "shocked"
        : "gentle";

  // ---------------- Latifa & Bead Curtain (x = 1520..1555, seg 13..16) ----------------
  const curtainOpenProgress = interpolate(
    localSec,
    [LATIFA_PEEK_START - 0.1, LATIFA_PEEK_START + 1.1],
    [0, 0.56],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const curtainCloseProgress = interpolate(
    localSec,
    [LATIFA_QUIP_END + 0.6, LATIFA_QUIP_END + 2.2],
    [0.56, 0.08],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const curtainParted =
    localSec <= LATIFA_QUIP_END + 0.6
      ? curtainOpenProgress
      : curtainCloseProgress;
  const showLatifa =
    localSec >= LATIFA_PEEK_START - 0.3 && localSec <= MAKBUL_ORDER_START + 1.5;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Shikdar Drawing Room Morning Backdrop */}
          <DrawingRoomBackdrop
            curtainParted={curtainParted}
            hideCurtain={showLatifa}
          />

          {/* 2. Ambient Layer (ceiling fan & warm tea steam, auto-suppressed on close-ups) */}
          <AmbientSceneLayer
            setting={AMBIENT_LAYER_MAP.scene1.setting}
            mood={AMBIENT_LAYER_MAP.scene1.mood}
            wind={AMBIENT_LAYER_MAP.scene1.wind}
            wallY={AMBIENT_LAYER_MAP.scene1.wallY}
            groundY={AMBIENT_LAYER_MAP.scene1.groundY}
            lampPos={AMBIENT_LAYER_MAP.scene1.lampPos}
            steamPos={AMBIENT_LAYER_MAP.scene1.steamPos}
            fanPos={AMBIENT_LAYER_MAP.scene1.fanPos}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* 3. Latifa peeking behind doorway beads (mounted BEFORE CurtainForegroundStrip) */}
          {showLatifa && (
            <LatifaCharacter
              x={LATIFA_X}
              y={latifaBaseY}
              flipX={true}
              lookX={3}
              lookY={0}
              expression={
                localSec >= LATIFA_ROAST_START && localSec <= LATIFA_ROAST_END
                  ? "angry"
                  : "neutral"
              }
              gesture={
                localSec >= LATIFA_QUIP_START && localSec <= LATIFA_QUIP_END
                  ? "waveOff"
                  : localSec >= LATIFA_ROAST_START && localSec <= LATIFA_ROAST_END
                    ? "handOnHeart"
                    : "idle"
              }
              mouthOpen={latifaMouth}
              headTilt={
                localSec >= LATIFA_ROAST_START && localSec <= LATIFA_ROAST_END
                  ? -7
                  : localSec >= LATIFA_QUIP_START && localSec <= LATIFA_QUIP_END
                    ? 6
                    : -3
              }
              bodyLean={6}
              showShadow={false}
            />
          )}

          {/* Foreground glass-bead curtain strip frames Latifa's peeking face */}
          {showLatifa && <CurtainForegroundStrip curtainParted={curtainParted} />}

          {/* 4. Makbul Shikdar */}
          <MakbulCharacter
            x={makbulX}
            y={makbulBaseY}
            flipX={makbulFlip}
            pose={makbulWalking ? "sideWalk" : "front"}
            walkPhase={makbulWalking ? (frame - 68.8 * FPS) * 0.34 : 0}
            pointingRight={makbulOrder}
            expression={makbulExpression}
            gesture={makbulGesture}
            mouthOpen={makbulMouth}
            headTilt={
              makbulAtMirror
                ? -4
                : makbulStrut
                  ? -5
                  : makbulScold
                    ? 5
                    : 0
            }
            bodyLean={makbulAtMirror ? -3 : makbulStrut ? -4 : makbulCalling ? 5 : 2}
            lookX={3}
            lookY={0}
            showShadow={true}
          />

          {/* 5. Rahela Begum (right of sofa/table) */}
          <RahelaCharacter
            x={rahelaX}
            y={rahelaBaseY}
            flipX={rahelaFlip}
            expression={rahelaExpression}
            gesture={rahelaGesture}
            mouthOpen={rahelaMouth}
            headTilt={rahelaScolding ? 5 : rahelaBoasting ? -4 : 0}
            bodyLean={rahelaScolding ? 4 : -2}
            lookX={rahelaLookX}
            lookY={rahelaShooingFlies ? 2 : 0}
            showShadow={true}
          />

          {/* 6. Tekka (mirror wiper -> sneaky sweet-watcher -> dashing scout) */}
          <TekkaCharacter
            x={tekkaX}
            y={tekkaBaseY + clinkHopOffset}
            flipX={tekkaFlip}
            pose={tekkaPose}
            walkPhase={
              tekkaDashing
                ? (frame - TEKKA_DASH_FRAME) * 0.48
                : tekkaSneaking
                  ? (frame - 34.8 * FPS) * 0.32
                  : 0
            }
            holdingGamcha={tekkaWipingMirror}
            animateOnTwos={tekkaWipingMirror || tekkaDashing}
            expression={tekkaExpression}
            gesture={tekkaGesture}
            mouthOpen={tekkaMouth}
            sweatDrop={clinkShockWindow}
            squashX={tekkaSquashX}
            squashY={tekkaSquashY}
            followThroughLag={clinkFollow}
            headTilt={
              localSec >= TEKKA_PLEAD_START && localSec <= TEKKA_PLEAD_END
                ? -7
                : localSec >= TEKKA_BSC_START && localSec <= TEKKA_BSC_END
                  ? -8
                  : 0
            }
            bodyLean={
              tekkaWipingMirror
                ? 7
                : localSec >= TEKKA_PLEAD_START && localSec <= TEKKA_PLEAD_END
                  ? 5
                  : 0
            }
            lookX={3}
            lookY={tekkaWipingMirror ? -1 : 0}
            showShadow={true}
          />
        </svg>
      </CameraShotRig>

      {/* Speed lines on startled cup-clink hop & Tekka's gate dash */}
      <SpeedLines
        startFrame={CLINK_FRAME}
        durationFrames={5}
        direction="radial"
        color="#fef08a"
        opacity={0.55}
      />
      <SpeedLines
        startFrame={TEKKA_DASH_FRAME}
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
