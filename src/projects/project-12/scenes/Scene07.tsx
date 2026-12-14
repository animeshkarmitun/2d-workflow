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
  DramaticSpotlight,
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
  PROJECT12_AMBIENT_MAP,
  PROJECT12_COORDINATES,
  TeaCupProp,
  TeaStallBackdrop,
  WrenchProp,
} from "../components/Backdrops";
import {
  DokandarCharacter,
  JulhasCharacter,
  KaderCharacter,
  MemberCharacter,
  MotiCharacter,
  TekkaCharacter,
  VillagerCharacter,
  groundYFor,
} from "../components/Cast";
import {
  END_CARD_TEXT,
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

const s7Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s7Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s7Start).toFixed(3)),
  ...extra,
});

// Key timed SFX & action beats (local seconds & frames)
const ENGINE_CLINK_SEC = Number(
  (seg(97).startSec + 0.8 - SCENE_TIMES.s7Start).toFixed(3)
); // ~1.10s
const ENGINE_CLINK_FRAME = Math.round(ENGINE_CLINK_SEC * FPS);

const KADER_WALK_START_SEC = Number(
  (seg(100).startSec - SCENE_TIMES.s7Start).toFixed(3)
); // ~20.14s
const KADER_PAT_SEC = Number(
  (seg(100).startSec + 1.85 - SCENE_TIMES.s7Start).toFixed(3)
); // ~21.99s
const KADER_PAT_FRAME = Math.round(KADER_PAT_SEC * FPS);

const MOTI_WALK_START_SEC = Number(
  (seg(103).startSec - SCENE_TIMES.s7Start).toFixed(3)
); // ~42.08s
const MOTI_ARRIVE_SEC = Number(
  (seg(103).endSec - 0.8 - SCENE_TIMES.s7Start).toFixed(3)
); // ~48.24s

const TEKKA_RUN_START_SEC = Number(
  (seg(107).startSec - SCENE_TIMES.s7Start).toFixed(3)
); // ~69.85s
const TEKKA_RUN_START_FRAME = Math.round(TEKKA_RUN_START_SEC * FPS);
const TEKKA_HANDOVER_SEC = Number(
  (seg(107).startSec + 2.8 - SCENE_TIMES.s7Start).toFixed(3)
); // ~72.65s
const TEKKA_HANDOVER_FRAME = Math.round(TEKKA_HANDOVER_SEC * FPS);
const HEARTY_LAUGH_FRAME = Math.round(
  (seg(107).startSec + 0.1 - SCENE_TIMES.s7Start) * FPS
);
const SEG109_START_SEC = Number(
  (seg(109).startSec - SCENE_TIMES.s7Start).toFixed(3)
); // ~82.85s
const SEG109_END_SEC = Number(
  (seg(109).endSec - SCENE_TIMES.s7Start).toFixed(3)
); // ~89.24s

const END_FADE_START_SEC = Number(
  (SHOT_TIMES.S204.startSec - SCENE_TIMES.s7Start).toFixed(3)
); // ~105.61s (right after seg 111 ends at 767.81s)
const END_CARD_START_SEC = END_FADE_START_SEC + 0.9; // ~106.51s
const END_CARD_START_FRAME = Math.round(END_CARD_START_SEC * FPS);

// Actor X anchors
const VILLAGER_X = 450;
const TEKKA_STALL_X = 635;
const TEKKA_HANDOVER_X = 1245; // 135px from Julhas (1380) — clean tea handover contact
const DOKANDAR_X = 795;
const MOTI_START_X = 160;
const MOTI_STOP_X = 950;
const MEMBER_X = 1105;
const KADER_ENGINE_RIGHT_X = 1585;
const KADER_PAT_X = 1255; // 125px from Julhas (1380) — real shoulder pat contact
const JULHAS_X = 1380;

// All 31 shots of Scene 7 (S175..S205)
const SCENE7_SHOTS: CameraShot[] = [
  // seg 97: Bright morning Chawk Bazaar — tea stall & Kader Motors
  s7Shot("S175", { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 470 }),
  s7Shot("S176", {
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 1420,
    focusY: 465,
    shakeEvents: [
      { startFrame: ENGINE_CLINK_FRAME, durationFrames: 6, intensity: 3.5 },
    ],
  }),
  // seg 98: Julhas in cotton fatua & tucked lungi greasing tractor engine
  s7Shot("S177", { fromZoom: 1.52, toZoom: 1.64, focusX: 1475, focusY: 495 }),
  s7Shot("S178", { fromZoom: 1.82, toZoom: 1.92, focusX: 1380, focusY: 465 }),
  // seg 99: Julhas tightening diesel nozzle with wrench
  s7Shot("S179", { fromZoom: 1.86, toZoom: 1.96, focusX: 1380, focusY: 445 }),
  s7Shot("S180", { fromZoom: 1.72, toZoom: 1.84, focusX: 1475, focusY: 530 }),
  // seg 100: Kader steps beside Julhas and pats his back warmly
  s7Shot("S181", { fromZoom: 1.56, toZoom: 1.68, focusX: 1320, focusY: 470 }),
  // seg 101: Kader praising Julhas's grease-stained honest hands
  s7Shot("S182", { fromZoom: 1.84, toZoom: 1.94, focusX: 1255, focusY: 445 }),
  s7Shot("S183", { fromZoom: 1.54, toZoom: 1.64, focusX: 1320, focusY: 470 }),
  // seg 102: Julhas reflecting on honest skill & dignity
  s7Shot("S184", { fromZoom: 1.88, toZoom: 1.98, focusX: 1380, focusY: 445 }),
  s7Shot("S185", { fromZoom: 1.38, toZoom: 1.46, focusX: 1120, focusY: 475 }),
  // seg 103: Moti walks calmly into the bazaar with serene pride
  s7Shot("S186", { fromZoom: 1.44, toZoom: 1.54, focusX: 540, focusY: 475 }),
  s7Shot("S187", { fromZoom: 1.42, toZoom: 1.5, focusX: 930, focusY: 475 }),
  // seg 104: Member smiles warmly ("ছেলে দেখি মেকানিকের কামে নামছে!")
  s7Shot("S188", { fromZoom: 1.84, toZoom: 1.94, focusX: 1105, focusY: 445 }),
  s7Shot("S189", { fromZoom: 1.5, toZoom: 1.58, focusX: 1030, focusY: 465 }),
  // seg 105: Moti beams with quiet pride ("আমার পোলা আজ সত্যিকারের কারিগর হইছে!")
  s7Shot("S190", { fromZoom: 1.88, toZoom: 1.98, focusX: 950, focusY: 440 }),
  s7Shot("S191", { fromZoom: 1.42, toZoom: 1.5, focusX: 1160, focusY: 470 }),
  // seg 106: Dokandar calls Tekka for 2 cups of special malai tea
  s7Shot("S192", { fromZoom: 1.82, toZoom: 1.92, focusX: 795, focusY: 450 }),
  s7Shot("S193", { fromZoom: 1.44, toZoom: 1.54, focusX: 720, focusY: 475 }),
  // seg 107: Laughter at tea stall; Tekka brings 2 steaming cups to Julhas
  s7Shot("S194", { fromZoom: 1.42, toZoom: 1.52, focusX: 1040, focusY: 480 }),
  s7Shot("S195", { fromZoom: 1.66, toZoom: 1.76, focusX: 1310, focusY: 478 }),
  // seg 108: Tekka jokes about not dunking the biscuit this time
  s7Shot("S196", { fromZoom: 1.85, toZoom: 1.95, focusX: 1245, focusY: 450 }),
  s7Shot("S197", { fromZoom: 1.52, toZoom: 1.6, focusX: 1315, focusY: 470 }),
  // seg 109: Julhas laughs ("এই দেশি চায়ের স্বাদ লন্ডনের কফির চেয়েও মিষ্টি!")
  s7Shot("S198", { fromZoom: 1.86, toZoom: 1.96, focusX: 1380, focusY: 448 }),
  s7Shot("S199", { fromZoom: 1.46, toZoom: 1.54, focusX: 930, focusY: 470 }),
  // seg 110: Camera zooms out across sunny green path — father, son & villagers sharing tea
  s7Shot("S200", { fromZoom: 1.42, toZoom: 1.24, focusX: 1020, focusY: 480 }),
  s7Shot("S201", { fromZoom: 1.24, toZoom: 1.08, focusX: 960, focusY: 475 }),
  // seg 111 + END_TAIL_SEC: Pull back to 1.0 + Baul ektara outro + Moral End Card
  s7Shot("S202", { fromZoom: 1.08, toZoom: 1.0, focusX: 960, focusY: 470 }),
  s7Shot("S203", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 465 }),
  s7Shot("S204", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 465 }),
  s7Shot("S205", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 465 }),
];

function getActiveZoom(shots: CameraShot[], sec: number): number {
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

const MoralEndCardOverlay: React.FC<{ startFrame: number }> = ({
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, frame - startFrame);

  const cardPop = spring({
    frame: rel,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const textReveal = interpolate(rel, [8, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgePop = spring({
    frame: Math.max(0, rel - 16),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 110, // Safely above y = 780 subtitle zone
        fontFamily: FONT_STACK,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          padding: "46px 72px",
          borderRadius: 32,
          background:
            "linear-gradient(155deg, rgba(41, 22, 12, 0.96), rgba(15, 23, 42, 0.98))",
          border: "4px solid #fbbf24",
          boxShadow: "0 28px 68px rgba(2, 6, 23, 0.82)",
          textAlign: "center",
          transform: `scale(${0.86 + cardPop * 0.14})`,
          opacity: Math.min(1, cardPop * 1.25),
        }}
      >
        <div
          style={{
            fontSize: 56,
            fontWeight: 700,
            color: "#fbbf24",
            letterSpacing: "0.01em",
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            color: "#fde68a",
            marginTop: 6,
            marginBottom: 22,
            opacity: textReveal,
          }}
        >
          {STORY_SUBTITLE}
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            color: "#fef9c3",
            lineHeight: 1.52,
            marginBottom: 32,
            opacity: textReveal,
            transform: `translateY(${(1 - textReveal) * 14}px)`,
          }}
        >
          {END_CARD_TEXT}
        </div>
        <div
          style={{
            display: "inline-block",
            padding: "11px 54px",
            borderRadius: 999,
            backgroundColor: "#fbbf24",
            color: "#0f172a",
            fontSize: 30,
            fontWeight: 700,
            border: "3px solid #fef3c7",
            transform: `scale(${0.75 + badgePop * 0.25})`,
            opacity: Math.min(1, badgePop * 1.3),
          }}
        >
          সমাপ্ত
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s7Start + localSec;
  const currentZoom = getActiveZoom(SCENE7_SHOTS, localSec);

  const julhasMouth = getCharacterMouth("julhas", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);
  const motiMouth = getCharacterMouth("moti", globalSec);
  const memberMouth = getCharacterMouth("member", globalSec);
  const dokandarMouth = getCharacterMouth("dokandar", globalSec);
  const tekkaMouth = getCharacterMouth("tekka", globalSec);

  const villagerY = groundYFor("bystander", PROJECT12_COORDINATES.groundY);
  const tekkaY = groundYFor("tekka", PROJECT12_COORDINATES.groundY);
  const dokandarY = groundYFor("dokandar", PROJECT12_COORDINATES.groundY);
  const motiY = groundYFor("moti", PROJECT12_COORDINATES.groundY);
  const memberY = groundYFor("member", PROJECT12_COORDINATES.groundY);
  const kaderY = groundYFor("kader", PROJECT12_COORDINATES.groundY);
  const julhasY = groundYFor("julhas", PROJECT12_COORDINATES.groundY);

  // Phase 1: Julhas working with wrench on diesel engine (0..20.14s)
  // Phase 2: Kader steps beside Julhas (125px) & pats shoulder (20.14..42.08s)
  // Phase 3: Moti walks in calmly & chats with Member (42.08..69.85s)
  // Phase 4: Tekka brings 2 steaming cups of malai tea to Julhas (69.85s..end)
  const isEngineWorkBeat = localSec < KADER_WALK_START_SEC;
  const isKaderBesideJulhas =
    localSec >= KADER_WALK_START_SEC && localSec < 56.0;
  const isKaderSteppingToJulhas =
    localSec >= KADER_WALK_START_SEC && localSec < KADER_PAT_SEC;
  const isKaderReturningToEngine = localSec >= 56.0 && localSec < 58.2;

  const kaderX =
    localSec < KADER_WALK_START_SEC
      ? KADER_ENGINE_RIGHT_X
      : isKaderSteppingToJulhas
        ? interpolate(
            localSec,
            [KADER_WALK_START_SEC, KADER_PAT_SEC],
            [KADER_ENGINE_RIGHT_X, KADER_PAT_X],
            {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }
          )
        : localSec < 56.0
          ? KADER_PAT_X
          : isKaderReturningToEngine
            ? interpolate(
                localSec,
                [56.0, 58.2],
                [KADER_PAT_X, KADER_ENGINE_RIGHT_X],
                {
                  easing: Easing.out(Easing.cubic),
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }
              )
            : KADER_ENGINE_RIGHT_X;

  const kaderWalkPhase = isKaderSteppingToJulhas
    ? (localSec - KADER_WALK_START_SEC) * 6.8
    : isKaderReturningToEngine
      ? (localSec - 56.0) * 6.8
      : 0;
  const kaderFlip =
    localSec < KADER_WALK_START_SEC || localSec >= 56.0;

  const patSquash = computeSquashStretch(frame, KADER_PAT_FRAME, FPS, 0.1);
  const patFollow = computeFollowThrough(frame, KADER_PAT_FRAME, FPS, {
    amplitude: 4,
  });

  // Moti peaceful walk-in during seg 103 (42.08 -> 48.24s)
  const hasMotiEntered = localSec >= MOTI_WALK_START_SEC;
  const isMotiWalking =
    localSec >= MOTI_WALK_START_SEC && localSec < MOTI_ARRIVE_SEC;
  const motiX = isMotiWalking
    ? interpolate(
        localSec,
        [MOTI_WALK_START_SEC, MOTI_ARRIVE_SEC],
        [MOTI_START_X, MOTI_STOP_X],
        {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      )
    : MOTI_STOP_X;
  const motiWalkPhase = isMotiWalking
    ? (localSec - MOTI_WALK_START_SEC) * 5.2
    : 0;

  // Tekka dashes happily from tea stall (635) to Julhas (1245) with steaming cups
  const isTekkaRunning =
    localSec >= TEKKA_RUN_START_SEC && localSec < TEKKA_HANDOVER_SEC;
  const hasTekkaArrived = localSec >= TEKKA_HANDOVER_SEC;
  const tekkaX =
    localSec < TEKKA_RUN_START_SEC
      ? TEKKA_STALL_X
      : isTekkaRunning
        ? interpolate(
            localSec,
            [TEKKA_RUN_START_SEC, TEKKA_HANDOVER_SEC],
            [TEKKA_STALL_X, TEKKA_HANDOVER_X],
            {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }
          )
        : TEKKA_HANDOVER_X;
  const tekkaWalkPhase = isTekkaRunning
    ? (localSec - TEKKA_RUN_START_SEC) * 8.4
    : 0;

  const tekkaAntic = computeAnticipation(frame, TEKKA_RUN_START_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const handoverSquash = computeSquashStretch(
    frame,
    TEKKA_HANDOVER_FRAME,
    FPS,
    0.1
  );
  const handoverFollow = computeFollowThrough(frame, TEKKA_HANDOVER_FRAME, FPS, {
    amplitude: 4,
  });

  // Wrench oscillation while Julhas tightens diesel engine nozzle (seg 97..99)
  const wrenchRot = isEngineWorkBeat
    ? -20 + Math.sin(frame * 0.42) * 16
    : -10;
  const wrenchBob = isEngineWorkBeat ? Math.sin(frame * 0.16) * 2.5 : 0;

  // Cheerful cup-toast lift (-10px) during seg 109 when Julhas laughs over local malai tea
  const toastLiftY =
    localSec >= SEG109_START_SEC && localSec <= SEG109_END_SEC + 0.4
      ? interpolate(
          localSec,
          [
            SEG109_START_SEC,
            SEG109_START_SEC + 0.35,
            SEG109_END_SEC,
            SEG109_END_SEC + 0.4,
          ],
          [0, -10, -10, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  // Steaming malai tea cup coordinates synced to Tekka -> Julhas handover
  const isTeaVisible = localSec >= 66.5;
  const cup1Pos = !hasTekkaArrived
    ? { x: tekkaX + 34, y: 542 }
    : localSec < 75.5
      ? { x: 1318, y: 548 } // exact midpoint between Tekka comfortReach & Julhas holdHandRight
      : { x: JULHAS_X - 18, y: 525 + toastLiftY }; // held cheerfully at chest + toast lift in seg 109
  const cup2Pos = !hasTekkaArrived
    ? { x: tekkaX - 24, y: 548 }
    : localSec < 75.5
      ? { x: TEKKA_HANDOVER_X + 20, y: 530 }
      : { x: TEKKA_HANDOVER_X + 54, y: 576 }; // held in Tekka's relaxed right hand

  // Smooth fade before Moral End Card
  const endFadeOpacity =
    localSec >= END_FADE_START_SEC
      ? interpolate(
          localSec,
          [END_FADE_START_SEC, END_FADE_START_SEC + 0.9],
          [0, 0.88],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#38bdf8", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE7_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Bright morning Chawk Bazaar + Kader Motors & Diesel Tractor Engine */}
          <TeaStallBackdrop variant="garageMorning" />

          {/* Living morning birds, drifting clouds & wind leaves (auto-suppressed above zoom 1.65) */}
          <AmbientSceneLayer
            {...PROJECT12_AMBIENT_MAP.scene7}
            scatterAtFrames={[HEARTY_LAUGH_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Villager smiling warmly by the banyan tree */}
          <VillagerCharacter
            x={VILLAGER_X}
            y={villagerY}
            variant={0}
            lookX={3}
            expression="gentle"
            gesture="idle"
            headTilt={localSec >= 69.8 ? 3 : 1}
            bodyLean={0}
          />

          {/* Dokandar cheering from tea stall counter */}
          <DokandarCharacter
            x={DOKANDAR_X}
            y={dokandarY}
            lookX={localSec >= 63.3 && localSec < 69.7 ? -3 : 3}
            expression={localSec >= 63.3 ? "relieved" : "gentle"}
            gesture={
              localSec >= 63.3 ? "waveOff" : "idle"
            }
            headTilt={localSec >= 63.3 ? -4 : 2}
            bodyLean={3}
            mouthOpen={dokandarMouth}
          />

          {/* Member watching approvingly & teasing Moti kindly */}
          <MemberCharacter
            x={MEMBER_X}
            y={memberY}
            withCane={true}
            flip={true}
            lookX={localSec >= 49.0 && localSec < 63.5 ? 3 : -3}
            expression={localSec >= 73.0 ? "relieved" : "gentle"}
            gesture="idle"
            headTilt={localSec >= 55 ? 4 : -2}
            bodyLean={-1}
            mouthOpen={memberMouth}
          />

          {/* Moti walking calmly into the bazaar (seg 103+) with genuine quiet pride */}
          {hasMotiEntered && (
            <MotiCharacter
              x={motiX}
              y={motiY}
              withShawl={true}
              pose={isMotiWalking ? "sideWalk" : "front"}
              walkPhase={motiWalkPhase}
              lookX={3}
              expression="gentle"
              gesture={
                localSec >= 54.9 && localSec < 63.3
                  ? "handOnHeart"
                  : localSec >= 75.0
                    ? "handOnHeart"
                    : "idle"
              }
              headTilt={localSec >= 54.9 ? 2 : 0}
              bodyLean={localSec >= 54.9 ? 1 : 0}
              mouthOpen={motiMouth}
            />
          )}

          {/* Kader stepping beside Julhas (125px) for shoulder pat, then returning right */}
          <KaderCharacter
            x={kaderX}
            y={kaderY}
            flip={kaderFlip}
            pose={
              isKaderSteppingToJulhas || isKaderReturningToEngine
                ? "sideWalk"
                : "front"
            }
            walkPhase={kaderWalkPhase}
            lookX={kaderFlip ? 3 : localSec >= 42.0 ? -3 : 3}
            expression={isKaderBesideJulhas ? "relieved" : "gentle"}
            gesture={
              localSec >= KADER_PAT_SEC && localSec < 32.8
                ? "comfortReach"
                : localSec >= 32.8 && localSec < 56.0
                  ? "handOnHeart"
                  : "idle"
            }
            headTilt={isKaderBesideJulhas ? 3 : -2}
            bodyLean={localSec >= KADER_PAT_SEC && localSec < 32.8 ? 4 : 1}
            squashX={isKaderBesideJulhas ? patSquash.scaleX : 1}
            squashY={isKaderBesideJulhas ? patSquash.scaleY : 1}
            mouthOpen={kaderMouth}
          />

          {/* Julhas in humble cotton fatua & tucked lungi + grease smudges */}
          <JulhasCharacter
            x={JULHAS_X}
            y={julhasY}
            variant="garageWorker"
            greaseSmudges={true}
            flip={localSec >= TEKKA_RUN_START_SEC}
            lookX={
              localSec >= TEKKA_RUN_START_SEC
                ? 3
                : isKaderBesideJulhas && localSec >= 24.8 && localSec < 37.5
                  ? -3
                  : 3
            }
            expression={
              localSec >= 24.8 ? "relieved" : "gentle"
            }
            gesture={
              isEngineWorkBeat
                ? "comfortReach"
                : localSec >= TEKKA_HANDOVER_SEC && localSec < 75.5
                  ? "holdHandRight"
                  : localSec >= 32.7 && localSec < 42.0
                    ? "handOnHeart"
                    : localSec >= 75.5
                      ? "handOnHeart"
                      : "idle"
            }
            headTilt={localSec >= 28.8 ? -3 : 3}
            bodyLean={isEngineWorkBeat ? 4 : 2}
            squashX={
              localSec >= TEKKA_HANDOVER_SEC
                ? handoverSquash.scaleX
                : patSquash.scaleX
            }
            squashY={
              localSec >= TEKKA_HANDOVER_SEC
                ? handoverSquash.scaleY
                : patSquash.scaleY
            }
            followThroughLag={
              localSec >= TEKKA_HANDOVER_SEC ? handoverFollow : patFollow
            }
            mouthOpen={julhasMouth}
          />

          {/* Wrench held at Julhas's hand on the tractor engine nozzle (seg 97..99) */}
          {isEngineWorkBeat && (
            <WrenchProp
              x={1476}
              y={530 + wrenchBob}
              scale={1.08}
              rotation={wrenchRot}
            />
          )}

          {/* Tekka dashing up with 2 steaming cups of malai tea */}
          <TekkaCharacter
            x={tekkaX}
            y={tekkaY}
            pose={isTekkaRunning ? "sideRun" : "front"}
            walkPhase={tekkaWalkPhase}
            lookX={3}
            expression="relieved"
            gesture={
              localSec >= TEKKA_HANDOVER_SEC && localSec < 75.5
                ? "comfortReach"
                : "idle"
            }
            headTilt={hasTekkaArrived ? -4 : 2}
            bodyLean={hasTekkaArrived ? 3 : 0}
            squashX={
              hasTekkaArrived
                ? handoverSquash.scaleX
                : tekkaAntic.squashX
            }
            squashY={
              hasTekkaArrived
                ? handoverSquash.scaleY
                : tekkaAntic.squashY
            }
            mouthOpen={tekkaMouth}
          />

          {/* Steaming malai tea cups transferred cleanly between Tekka & Julhas */}
          {isTeaVisible && (
            <g>
              <TeaCupProp
                x={cup1Pos.x}
                y={cup1Pos.y}
                scale={0.95}
                hasSteam={true}
                malaiFoam={true}
              />
              <TeaCupProp
                x={cup2Pos.x}
                y={cup2Pos.y}
                scale={0.95}
                hasSteam={true}
                malaiFoam={true}
              />
            </g>
          )}
        </svg>

        <SpeedLines
          startFrame={TEKKA_RUN_START_FRAME}
          durationFrames={5}
          direction="right"
          color="#fef08a"
          opacity={0.62}
        />

        <DustMotes count={24} color="#fef08a" />
        <DramaticSpotlight
          xPct={78}
          yPct={24}
          color="rgba(254, 240, 138, 0.24)"
          darkness={0.14}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.22} />

      {/* Warm dusk fade before Moral End Card */}
      {endFadeOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at center, rgba(67, 20, 7, 0.92), rgba(2, 6, 23, 0.98))",
            opacity: endFadeOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Moral End Card animated cleanly with spring() */}
      {localSec >= END_CARD_START_SEC && (
        <MoralEndCardOverlay startFrame={END_CARD_START_FRAME} />
      )}
    </AbsoluteFill>
  );
};
