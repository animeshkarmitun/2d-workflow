import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { AmbientSceneLayer, Fireflies } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CARTOON_SPRINGS,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LOCATIONS,
  SunsetBrickRoadBackdrop,
} from "../components/Backdrops";
import {
  BarekCharacter,
  HabulCharacter,
  KalamCharacter,
  MatobborCharacter,
  RohimChachaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  PushcartProp,
  SignboardProp,
  TarBucketBrushProp,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_TITLE,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s7Start;
const toLocalSec = (globalSec: number) =>
  Number((globalSec - SCENE_START).toFixed(3));
const toLocalFrame = (globalSec: number) =>
  Math.max(0, Math.round((globalSec - SCENE_START) * FPS));

const SIGNBOARD_X = 360;

const SCENE07_SHOTS: CameraShot[] = [
  // S150: Golden sunset reveal of gleaming red-brick road & signboard
  {
    startSec: toLocalSec(SHOT_TIMES.S150.startSec),
    endSec: toLocalSec(SHOT_TIMES.S150.endSec),
    fromZoom: 1.02,
    toZoom: 1.12,
    focusX: 900,
    focusY: 495,
  },
  // S151: Gentle pan framing banyan-shaded signboard and sunset road
  {
    startSec: toLocalSec(SHOT_TIMES.S151.startSec),
    endSec: toLocalSec(SHOT_TIMES.S151.endSec),
    fromZoom: 1.18,
    toZoom: 1.28,
    focusX: 660,
    focusY: 490,
  },
  // S152: Medium tracking shot on Rohim Chacha pushing brinjal & jute cart
  {
    startSec: toLocalSec(SHOT_TIMES.S152.startSec),
    endSec: toLocalSec(SHOT_TIMES.S152.endSec),
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 910,
    focusY: 495,
  },
  // S153: Tighter tracking shot on Rohim Chacha singing & puffing biri
  {
    startSec: toLocalSec(SHOT_TIMES.S153.startSec),
    endSec: toLocalSec(SHOT_TIMES.S153.endSec),
    fromZoom: 1.56,
    toZoom: 1.68,
    focusX: 1080,
    focusY: 485,
  },
  // S154: Habul leaping barefoot joyfully on clean red bricks
  {
    startSec: toLocalSec(SHOT_TIMES.S154.startSec),
    endSec: toLocalSec(SHOT_TIMES.S154.endSec),
    fromZoom: 1.42,
    toZoom: 1.52,
    focusX: 915,
    focusY: 480,
  },
  // S155: Close-up on Habul frowning over his "খচখচানি"
  {
    startSec: toLocalSec(SHOT_TIMES.S155.startSec),
    endSec: toLocalSec(SHOT_TIMES.S155.endSec),
    fromZoom: 1.72,
    toZoom: 1.86,
    focusX: 790,
    focusY: 455,
  },
  // S156: Reaction close-up on Kalam asking what is bothering him
  {
    startSec: toLocalSec(SHOT_TIMES.S156.startSec),
    endSec: toLocalSec(SHOT_TIMES.S156.endSec),
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 1055,
    focusY: 450,
  },
  // S157: Habul pointing left toward Matobbor's signboard
  {
    startSec: toLocalSec(SHOT_TIMES.S157.startSec),
    endSec: toLocalSec(SHOT_TIMES.S157.endSec),
    fromZoom: 1.36,
    toZoom: 1.48,
    focusX: 620,
    focusY: 475,
  },
  // S158: Signboard Insert Close-Up clearly reading Matobbor's boastful text
  {
    startSec: toLocalSec(SHOT_TIMES.S158.startSec),
    endSec: toLocalSec(SHOT_TIMES.S158.endSec),
    fromZoom: 1.9,
    toZoom: 2.02,
    focusX: SIGNBOARD_X,
    focusY: 450,
  },
  // S159: Two-shot Habul grumbling to Kalam
  {
    startSec: toLocalSec(SHOT_TIMES.S159.startSec),
    endSec: toLocalSec(SHOT_TIMES.S159.endSec),
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 925,
    focusY: 475,
  },
  // S160: Close-up on Habul ("আমাগো নাম তো কোথাও নাই!")
  {
    startSec: toLocalSec(SHOT_TIMES.S160.startSec),
    endSec: toLocalSec(SHOT_TIMES.S160.endSec),
    fromZoom: 1.78,
    toZoom: 1.9,
    focusX: 800,
    focusY: 450,
  },
  // S161: Kalam steps close & rests a warm hand on Habul's shoulder
  {
    startSec: toLocalSec(SHOT_TIMES.S161.startSec),
    endSec: toLocalSec(SHOT_TIMES.S161.endSec),
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 905,
    focusY: 470,
  },
  // S162: Close-up on Kalam delivering moral wisdom
  {
    startSec: toLocalSec(SHOT_TIMES.S162.startSec),
    endSec: toLocalSec(SHOT_TIMES.S162.endSec),
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 965,
    focusY: 450,
  },
  // S163: Habul puzzled ("অ্যাঁ? বুঝলাম না ভাই!")
  {
    startSec: toLocalSec(SHOT_TIMES.S163.startSec),
    endSec: toLocalSec(SHOT_TIMES.S163.endSec),
    fromZoom: 1.8,
    toZoom: 1.92,
    focusX: 840,
    focusY: 450,
  },
  // S164: Two-shot Kalam explaining Matobbor's pride
  {
    startSec: toLocalSec(SHOT_TIMES.S164.startSec),
    endSec: toLocalSec(SHOT_TIMES.S164.endSec),
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 915,
    focusY: 465,
  },
  // S165: Close-up on Kalam ("নিজের টাকা খরচ কইরা রাস্তা বানাইয়া দিল!")
  {
    startSec: toLocalSec(SHOT_TIMES.S165.startSec),
    endSec: toLocalSec(SHOT_TIMES.S165.endSec),
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 985,
    focusY: 445,
  },
  // S166: Close-up on Habul's realization pop & huge grin
  {
    startSec: toLocalSec(SHOT_TIMES.S166.startSec),
    endSec: toLocalSec(SHOT_TIMES.S166.endSec),
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 830,
    focusY: 445,
  },
  // S167: Two-shot Kalam's final moral
  {
    startSec: toLocalSec(SHOT_TIMES.S167.startSec),
    endSec: toLocalSec(SHOT_TIMES.S167.endSec),
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 920,
    focusY: 465,
  },
  // S168: Tight close-up on Kalam's knowing smile
  {
    startSec: toLocalSec(SHOT_TIMES.S168.startSec),
    endSec: toLocalSec(SHOT_TIMES.S168.endSec),
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 965,
    focusY: 445,
  },
  // S169: Medium two-shot Kalam & Habul nodding eagerly
  {
    startSec: toLocalSec(SHOT_TIMES.S169.startSec),
    endSec: toLocalSec(SHOT_TIMES.S169.endSec),
    fromZoom: 1.5,
    toZoom: 1.58,
    focusX: 915,
    focusY: 468,
  },
  // S170: Cutaway to Matobbor pointing proudly at Signboard while Barek paints tar
  {
    startSec: toLocalSec(SHOT_TIMES.S170.startSec),
    endSec: toLocalSec(SHOT_TIMES.S170.endSec),
    fromZoom: 1.48,
    toZoom: 1.64,
    focusX: 520,
    focusY: 468,
  },
  // S171: Cut back to Habul & Kalam bursting into belly laughs
  {
    startSec: toLocalSec(SHOT_TIMES.S171.startSec),
    endSec: toLocalSec(SHOT_TIMES.S171.endSec),
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 945,
    focusY: 475,
  },
  // S172: Walking together down the sunset brick road toward the haat
  {
    startSec: toLocalSec(SHOT_TIMES.S172.startSec),
    endSec: toLocalSec(SHOT_TIMES.S172.endSec),
    fromZoom: 1.42,
    toZoom: 1.24,
    focusX: 990,
    focusY: 510,
  },
  // S173: Wide golden sunset pullback before End Card
  {
    startSec: toLocalSec(SHOT_TIMES.S173.startSec),
    endSec: toLocalSec(SHOT_TIMES.S173.endSec),
    fromZoom: 1.24,
    toZoom: 1.0,
    focusX: 960,
    focusY: 540,
  },
];

function computeActiveZoom(localSec: number): number {
  const active =
    SCENE07_SHOTS.find(
      (s) => localSec >= s.startSec && localSec < s.endSec
    ) ?? SCENE07_SHOTS[SCENE07_SHOTS.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (localSec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;
  const activeZoom = computeActiveZoom(localSec);

  const rohimMouth = getCharacterMouth("rohim", globalSec);
  const habulMouth = getCharacterMouth("habul", globalSec);
  const kalamMouth = getCharacterMouth("kalam", globalSec);
  const matobborMouth = getCharacterMouth("matobbor", globalSec);

  // Mutually exclusive phases (zero cross-fade bleed)
  const isEndCard = globalSec >= SHOT_TIMES.S174.startSec;
  const isEstablishing = globalSec < SHOT_TIMES.S152.startSec;
  const isRohimPhase =
    globalSec >= SHOT_TIMES.S152.startSec &&
    globalSec < SHOT_TIMES.S154.startSec;
  const isMainDialogue =
    globalSec >= SHOT_TIMES.S154.startSec &&
    globalSec < SHOT_TIMES.S170.startSec;
  const isS170Cutaway =
    globalSec >= SHOT_TIMES.S170.startSec &&
    globalSec < SHOT_TIMES.S171.startSec;
  const isOutroPhase =
    globalSec >= SHOT_TIMES.S171.startSec &&
    globalSec < SHOT_TIMES.S174.startSec;

  // S152-S153: Rohim Chacha pushing PushcartProp left-to-right cleanly on brick road (clear of signboard)
  const cartX = interpolate(
    globalSec,
    [SHOT_TIMES.S152.startSec, SHOT_TIMES.S153.endSec],
    [790, 1280],
    {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const rohimX = cartX - 175;

  // S154-S169 sub-beat flags
  const isS154 =
    globalSec >= SHOT_TIMES.S154.startSec &&
    globalSec < SHOT_TIMES.S155.startSec;
  const isS155 =
    globalSec >= SHOT_TIMES.S155.startSec &&
    globalSec < SHOT_TIMES.S156.startSec;
  const isS156 =
    globalSec >= SHOT_TIMES.S156.startSec &&
    globalSec < SHOT_TIMES.S157.startSec;
  const isS157 =
    globalSec >= SHOT_TIMES.S157.startSec &&
    globalSec < SHOT_TIMES.S158.startSec;
  const isS158 =
    globalSec >= SHOT_TIMES.S158.startSec &&
    globalSec < SHOT_TIMES.S159.startSec;
  const isS161 =
    globalSec >= SHOT_TIMES.S161.startSec &&
    globalSec < SHOT_TIMES.S162.startSec;
  const isS162 =
    globalSec >= SHOT_TIMES.S162.startSec &&
    globalSec < SHOT_TIMES.S163.startSec;
  const isS163 =
    globalSec >= SHOT_TIMES.S163.startSec &&
    globalSec < SHOT_TIMES.S164.startSec;
  const isS164 =
    globalSec >= SHOT_TIMES.S164.startSec &&
    globalSec < SHOT_TIMES.S165.startSec;
  const isS165 =
    globalSec >= SHOT_TIMES.S165.startSec &&
    globalSec < SHOT_TIMES.S166.startSec;
  const isS166 =
    globalSec >= SHOT_TIMES.S166.startSec &&
    globalSec < SHOT_TIMES.S167.startSec;
  const isS167 =
    globalSec >= SHOT_TIMES.S167.startSec &&
    globalSec < SHOT_TIMES.S168.startSec;
  const isS168Plus =
    globalSec >= SHOT_TIMES.S168.startSec &&
    globalSec < SHOT_TIMES.S170.startSec;

  // S154 Habul barefoot joyful leap on clean bricks
  const habulBarefootHopY = isS154
    ? Math.abs(Math.sin(frame * 0.42)) * 22
    : 0;

  // S161 Kalam steps smoothly within ~125*scale px of Habul to rest hand on shoulder
  const s161StepProgress = interpolate(
    globalSec,
    [SHOT_TIMES.S161.startSec, SHOT_TIMES.S161.startSec + 0.75],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const kalamMainX =
    globalSec < SHOT_TIMES.S161.startSec
      ? 1055
      : globalSec < SHOT_TIMES.S164.startSec
        ? 1055 - 90 * s161StepProgress // 965px -> 125px from Habul at 840
        : globalSec >= SHOT_TIMES.S167.startSec
          ? 965
          : 990;
  const isKalamStepping = isS161 && s161StepProgress < 0.96;

  const habulMainX =
    globalSec < SHOT_TIMES.S157.startSec
      ? 790
      : globalSec < SHOT_TIMES.S161.startSec
        ? 780
        : 840;

  // S166 Habul enlightenment pop!
  const s166PopSquash = computeSquashStretch(
    frame,
    toLocalFrame(SHOT_TIMES.S166.startSec) + 3,
    FPS,
    0.16
  );

  // S170 Tar overpaint progression & Barek waveOff hand coordinates (flip=true, x=615)
  const s170TarCoverage = isS170Cutaway
    ? interpolate(
        globalSec,
        [SHOT_TIMES.S170.startSec, SHOT_TIMES.S170.endSec - 0.6],
        [0.15, 1.0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;
  const barekX = 615;
  const barekY = groundYFor("barek", 695);
  const barekWaveDeg = -102 + Math.sin(frame * 0.35) * 14;
  const barekWaveRad = (barekWaveDeg * Math.PI) / 180;
  const barekLeanRad = (6 * Math.PI) / 180;
  const barekBreathY = Math.sin(frame * 0.09 + 53) * 1.6;
  const barekRawWx = 39 - Math.sin(barekWaveRad) * 77;
  const barekRawWy = -10 + Math.cos(barekWaveRad) * 77;
  const barekHandX =
    barekX -
    0.92 *
      (barekRawWx * Math.cos(barekLeanRad) - barekRawWy * Math.sin(barekLeanRad));
  const barekHandY =
    barekY +
    0.92 *
      (barekBreathY +
        barekRawWx * Math.sin(barekLeanRad) +
        barekRawWy * Math.cos(barekLeanRad));

  // S171-S173 Belly laugh bounce & final walk down sunset brick road
  const isOutroWalking = globalSec >= SHOT_TIMES.S172.startSec;
  const outroWalkOffset = isOutroWalking
    ? interpolate(
        globalSec,
        [SHOT_TIMES.S172.startSec, SHOT_TIMES.S173.endSec],
        [0, 260],
        {
          easing: Easing.inOut(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      )
    : 0;
  const laughBounceH = !isOutroWalking
    ? Math.abs(Math.sin(frame * 0.52)) * 5.5
    : 0;
  const laughBounceK = !isOutroWalking
    ? Math.abs(Math.cos(frame * 0.52)) * 4.5
    : 0;

  // Smooth 10-frame dip to deep warm dusk at the very end of S173 so S174 mounts cleanly
  const outroCurtain = isOutroPhase
    ? interpolate(
        globalSec,
        [SHOT_TIMES.S173.endSec - 0.45, SHOT_TIMES.S173.endSec],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;

  // Mutually exclusive End Card rendering for S174
  if (isEndCard) {
    const endFrame = frame - toLocalFrame(SHOT_TIMES.S174.startSec);
    const cardReveal = spring({
      frame: endFrame,
      fps: FPS,
      config: CARTOON_SPRINGS.popIn,
    });
    const moralReveal = spring({
      frame: Math.max(0, endFrame - 12),
      fps: FPS,
      config: CARTOON_SPRINGS.gentleEmotion,
    });
    const somaptoReveal = spring({
      frame: Math.max(0, endFrame - 24),
      fps: FPS,
      config: CARTOON_SPRINGS.popIn,
    });

    return (
      <div
        style={{
          width: 1920,
          height: 1080,
          position: "relative",
          overflow: "hidden",
          background:
            "radial-gradient(ellipse at 50% 38%, #7c2d12 0%, #451a03 48%, #1e1b4b 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Hind Siliguri', sans-serif",
        }}
      >
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <Fireflies
            count={18}
            area={{ x: 120, y: 120, w: 1680, h: 800 }}
            color="#fde047"
            opacity={0.78}
          />
        </svg>
        <DustMotes count={24} color="#fef08a" />

        <div
          style={{
            position: "relative",
            zIndex: 10,
            maxWidth: 1320,
            padding: "64px 86px",
            borderRadius: 32,
            background: "rgba(15, 23, 42, 0.78)",
            border: "5px solid #fbbf24",
            boxShadow: "0 24px 64px rgba(2, 6, 23, 0.7)",
            textAlign: "center",
            transform: `scale(${0.86 + cardReveal * 0.14})`,
            opacity: Math.min(1, cardReveal * 1.4),
          }}
        >
          <div
            style={{
              fontSize: 78,
              fontWeight: 700,
              color: "#fde047",
              letterSpacing: "0.02em",
              textShadow: "0 4px 18px rgba(2, 6, 23, 0.85)",
              marginBottom: 28,
            }}
          >
            {STORY_TITLE}
          </div>

          <div
            style={{
              width: 340,
              height: 4,
              margin: "0 auto 30px auto",
              borderRadius: 4,
              background:
                "linear-gradient(90deg, transparent, #fbbf24, transparent)",
            }}
          />

          <div
            style={{
              fontSize: 44,
              fontWeight: 600,
              color: "#fef9c3",
              lineHeight: 1.45,
              opacity: moralReveal,
              transform: `translateY(${(1 - moralReveal) * 18}px)`,
              marginBottom: 42,
            }}
          >
            বুদ্ধি দিয়ে কাজ আদায় — অহংকার নয়, ফায়দাই আসল
          </div>

          <div
            style={{
              display: "inline-block",
              padding: "12px 44px",
              borderRadius: 999,
              backgroundColor: "#b45309",
              border: "3px solid #fde047",
              fontSize: 36,
              fontWeight: 700,
              color: "#ffffff",
              opacity: Math.min(1, somaptoReveal * 1.3),
              transform: `scale(${0.82 + somaptoReveal * 0.18})`,
            }}
          >
            সমাপ্ত
          </div>
        </div>

        <CinematicVignette strength={0.36} />
      </div>
    );
  }

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#4c1d95",
      }}
    >
      <CameraShotRig shots={SCENE07_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <SunsetBrickRoadBackdrop />

          {/* Signboard under Banyan Shade on left verge (readable in S150-S169, brushed with tar in S170) */}
          <SignboardProp
            x={SIGNBOARD_X}
            y={695}
            scale={1.0}
            tarCoverage={s170TarCoverage}
          />

          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.Scene7_SunsetRoad}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Dusk fireflies glow softly in final outro */}
          {isOutroPhase && <Fireflies count={14} opacity={0.75} />}

          {/* Phase 1 (S150-S151): Quiet sunset reveal with distant Habul & Kalam arriving on road */}
          {isEstablishing && (
            <g>
              <HabulCharacter
                x={820}
                y={groundYFor("habul", 695)}
                barefoot={true}
                muddy={false}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                rimLightColor="#fb923c"
                rimLightOpacity={0.34}
              />
              <KalamCharacter
                x={1040}
                y={groundYFor("kalam", 695)}
                lookX={-3}
                expression="gentle"
                gesture="comfortReach"
                rimLightColor="#fb923c"
                rimLightOpacity={0.34}
              />
            </g>
          )}

          {/* Phase 2 (S152-S153): Rohim Chacha cruising happily with brinjal & jute pushcart */}
          {isRohimPhase && (
            <g>
              <RohimChachaCharacter
                x={rohimX}
                y={groundYFor("rohim", 695)}
                pose="sideWalk"
                walkPhase={frame * 0.42}
                biriInMouth={true}
                expression="relieved"
                mouthOpen={rohimMouth}
                rimLightColor="#fb923c"
                rimLightOpacity={0.35}
              />
              <PushcartProp
                x={cartX}
                y={695}
                scale={1.0}
                rolling={true}
              />
            </g>
          )}

          {/* Phase 3 (S154-S169): Habul & Kalam on the sunset brick road */}
          {isMainDialogue && !isS158 && (
            <g>
              <HabulCharacter
                x={habulMainX}
                y={groundYFor("habul", 695) - habulBarefootHopY}
                barefoot={true}
                muddy={false}
                flip={isS157}
                pointingRight={isS157}
                lookX={3}
                expression={
                  isS155 ||
                  isS157 ||
                  (globalSec >= SHOT_TIMES.S159.startSec &&
                    globalSec < SHOT_TIMES.S163.startSec)
                    ? "sad"
                    : isS163
                      ? "shocked"
                      : isS164 || isS165
                        ? "neutral"
                        : "relieved"
                }
                gesture={
                  isS155
                    ? "handOnHeart"
                    : isS157
                      ? "idle"
                      : isS163 || isS164 || isS165
                        ? "plead"
                        : isS166
                          ? "armsOutPanic"
                          : isS167 || isS168Plus
                            ? "handOnHeart"
                            : "armsOutPanic"
                }
                headTilt={
                  isS155
                    ? -8
                    : isS163
                      ? -10
                      : isS166
                        ? Math.sin(frame * 0.35) * 6
                        : isS168Plus
                          ? Math.sin(frame * 0.22) * 4
                          : 0
                }
                bodyLean={isS157 ? 5 : isS161 || isS162 ? -2 : 0}
                squashX={isS166 ? s166PopSquash.scaleX : 1}
                squashY={isS166 ? s166PopSquash.scaleY : 1}
                mouthOpen={habulMouth}
                rimLightColor="#fb923c"
                rimLightOpacity={0.32}
              />

              <KalamCharacter
                x={kalamMainX}
                y={groundYFor("kalam", 695)}
                pose={isKalamStepping ? "sideWalk" : "front"}
                walkPhase={isKalamStepping ? frame * 0.36 : 0}
                lookX={-3}
                expression={isS156 ? "shocked" : "gentle"}
                gesture={
                  isS161 || isS162
                    ? "reachLeft"
                    : isS167 || isS168Plus
                      ? isS168Plus
                        ? "reachLeft"
                        : "handOnHeart"
                      : isS156
                        ? "reachLeft"
                        : isS164
                          ? "waveOff"
                          : "handOnHeart"
                }
                headTilt={isS156 ? 6 : isS161 || isS162 ? -4 : 4}
                bodyLean={isS161 || isS162 ? -5 : -2}
                mouthOpen={kalamMouth}
                rimLightColor="#fb923c"
                rimLightOpacity={0.32}
              />
            </g>
          )}

          {/* Phase 4 (S170 Cutaway): Matobbor pointing proudly while Barek brushes tar on signboard */}
          {isS170Cutaway && (
            <g>
              <TarBucketBrushProp
                x={545}
                y={695}
                scale={1.08}
                hasBrush={false}
              />

              <BarekCharacter
                x={barekX}
                y={barekY}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="waveOff"
                bodyLean={6}
                rimLightColor="#fb923c"
                rimLightOpacity={0.34}
              />

              {/* Active tar brush grip pixel-locked directly in Barek's raised hand */}
              <g
                transform={`translate(${barekHandX}, ${barekHandY}) rotate(${-42 + Math.sin(frame * 0.35) * 12})`}
              >
                <rect
                  x={-4}
                  y={-34}
                  width={8}
                  height={40}
                  rx={3}
                  fill="#92400e"
                  stroke="#0f172a"
                  strokeWidth={2.8}
                />
                <rect
                  x={-13}
                  y={-50}
                  width={26}
                  height={18}
                  rx={3}
                  fill="#020617"
                  stroke="#0f172a"
                  strokeWidth={3}
                />
              </g>

              <MatobborCharacter
                x={790}
                y={groundYFor("matobbor", 695)}
                flip={true}
                pointingRight={true}
                lookX={3}
                expression="relieved"
                paanStain={true}
                bodyLean={4}
                mouthOpen={matobborMouth}
                rimLightColor="#fb923c"
                rimLightOpacity={0.34}
              />
            </g>
          )}

          {/* Phase 5 (S171-S173): Belly laughs then walking together down sunset brick road */}
          {isOutroPhase && (
            <g>
              <HabulCharacter
                x={860 + outroWalkOffset}
                y={groundYFor("habul", 695) - laughBounceH}
                barefoot={true}
                muddy={false}
                pose={isOutroWalking ? "sideWalk" : "front"}
                walkPhase={isOutroWalking ? frame * 0.34 : 0}
                lookX={3}
                expression="relieved"
                gesture={isOutroWalking ? "idle" : "armsOutPanic"}
                headTilt={!isOutroWalking ? -5 : 0}
                mouthOpen={habulMouth}
                rimLightColor="#fb923c"
                rimLightOpacity={0.35}
              />

              <KalamCharacter
                x={1030 + outroWalkOffset}
                y={groundYFor("kalam", 695) - laughBounceK}
                pose={isOutroWalking ? "sideWalk" : "front"}
                walkPhase={isOutroWalking ? frame * 0.34 + 1.1 : 0}
                lookX={isOutroWalking ? 3 : -3}
                expression="relieved"
                gesture={isOutroWalking ? "idle" : "handOnHeart"}
                headTilt={!isOutroWalking ? 5 : 0}
                mouthOpen={kalamMouth}
                rimLightColor="#fb923c"
                rimLightOpacity={0.35}
              />
            </g>
          )}
        </svg>

        <DustMotes count={20} color="#fde68a" />
      </CameraShotRig>

      <CinematicVignette strength={0.26} />

      {outroCurtain > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#1e1b4b",
            opacity: outroCurtain,
            pointerEvents: "none",
            zIndex: 30,
          }}
        />
      )}
    </div>
  );
};
