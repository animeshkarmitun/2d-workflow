import React from "react";
import {
  AbsoluteFill,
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
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import {
  FlashbackTransition,
  ImpactFlash,
} from "../../../components/SceneTransition";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BazaarShopExteriorBackdrop,
  PROJECT16_AMBIENT_CONFIG,
  type Project16AmbientKey,
} from "../components/Backdrops";
import {
  Jabbar,
  Kader,
  Mahmud,
  Rupa,
  type JabbarGesture,
  type KaderGesture,
  type MahmudGesture,
  type RupaGesture,
} from "../components/Cast";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
  seg,
} from "../storyData";

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s1Start).toFixed(3));

const s1Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Key timing anchors in scene-local seconds
const SHUTTER_IMPACT_FRAME = 3;
const PADLOCK_SNAP_FRAME = 26;
const SEG0_START = localSecOf(seg(0).startSec);
const SEG1_START = localSecOf(seg(1).startSec);
const SEG2_START = localSecOf(seg(2).startSec);
const SEG3_START = localSecOf(seg(3).startSec);
const SEG4_START = localSecOf(seg(4).startSec);
const SEG4_END = localSecOf(seg(4).endSec);
const SEG5_START = localSecOf(seg(5).startSec);
const SEG6_START = localSecOf(seg(6).startSec);

const RUPA_RUSH_START = SEG3_START - 1.3;
const RUPA_RUSH_END = SEG3_START + 0.35;
const RUPA_CLING_FRAME = Math.round(RUPA_RUSH_END * FPS);

const SCENE1_SHOTS: CameraShot[] = [
  // Cold open: Shutter slam + heavy padlock snap + Jabbar confronts Mahmud
  s1Shot("S001", {
    fromZoom: 1.22,
    toZoom: 1.06,
    focusX: 960,
    focusY: 505,
    easing: "snap",
    fromRollDeg: 2.2,
    toRollDeg: 0,
    handheldIntensity: 0.45,
    shakeEvents: [
      { startFrame: 2, durationFrames: 12, intensity: 12 },
      { startFrame: 25, durationFrames: 8, intensity: 6 },
    ],
  }),
  s1Shot("S002", {
    fromZoom: 1.72,
    toZoom: 1.9,
    focusX: 1090,
    focusY: 430,
    screenTargetX: 1220,
    easing: "smooth",
  }),

  // Seg 1: Kader pleads with Jabbar while Mahmud stands numb
  s1Shot("S003", {
    fromZoom: 1.66,
    toZoom: 1.8,
    focusX: 590,
    focusY: 455,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s1Shot("S004", {
    fromZoom: 1.36,
    toZoom: 1.46,
    focusX: 730,
    focusY: 465,
    easing: "smooth",
  }),

  // Seg 2: Jabbar shouts down Kader; Mahmud takes the blow silently
  s1Shot("S005", {
    fromZoom: 1.54,
    toZoom: 1.96,
    focusX: 1090,
    focusY: 430,
    screenTargetX: 1220,
    easing: "snap",
    fromRollDeg: -2.0,
    toRollDeg: -1.4,
    handheldIntensity: 0.4,
  }),
  s1Shot("S006", {
    fromZoom: 1.66,
    toZoom: 1.84,
    focusX: 820,
    focusY: 445,
    screenTargetX: 960,
    easing: "smooth",
  }),

  // Seg 3: Rupa rushes in weeping and clings to Mahmud's arm
  s1Shot("S007", {
    fromZoom: 1.36,
    toZoom: 1.5,
    focusX: 740,
    focusY: 475,
    easing: "linear",
  }),
  s1Shot("S008", {
    fromZoom: 1.88,
    toZoom: 1.98,
    focusX: 685,
    focusY: 450,
    screenTargetX: 720,
    easing: "smooth",
    handheldIntensity: 0.38,
  }),
  s1Shot("S009", {
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 755,
    focusY: 470,
    easing: "smooth",
  }),

  // Seg 4: Wide bazaar establishing signboard & locked shutter, then Mahmud stone-still
  s1Shot("S010", {
    fromZoom: 1.0,
    toZoom: 1.08,
    focusX: 960,
    focusY: 425,
    easing: "smooth",
  }),
  s1Shot("S011", {
    fromZoom: 1.38,
    toZoom: 1.5,
    focusX: 960,
    focusY: 540,
    easing: "smooth",
  }),
  s1Shot("S012", {
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 765,
    focusY: 465,
    easing: "smooth",
  }),
  s1Shot("S013", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 820,
    focusY: 440,
    screenTargetX: 740,
    easing: "smooth",
  }),

  // Segs 5-6: Dusk settles as crowd clears; Mahmud VO reflection into 6-month flashback
  s1Shot("S014", {
    fromZoom: 1.72,
    toZoom: 1.86,
    focusX: 820,
    focusY: 445,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s1Shot("S015", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 685,
    focusY: 450,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s1Shot("S016", {
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 960,
    focusY: 530,
    easing: "smooth",
  }),
  s1Shot("S017", {
    fromZoom: 1.42,
    toZoom: 1.52,
    focusX: 760,
    focusY: 465,
    easing: "smooth",
  }),
  s1Shot("S018", {
    fromZoom: 1.86,
    toZoom: 1.96,
    focusX: 820,
    focusY: 440,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s1Shot("S019", {
    fromZoom: 1.48,
    toZoom: 1.38,
    focusX: 780,
    focusY: 470,
    easing: "smooth",
  }),
  s1Shot("S020", {
    fromZoom: 1.34,
    toZoom: 1.2,
    focusX: 860,
    focusY: 460,
    easing: "smooth",
  }),
  s1Shot("S021", {
    fromZoom: 1.18,
    toZoom: 1.05,
    focusX: 960,
    focusY: 455,
    easing: "smooth",
  }),
];

const AmbientWithZoom: React.FC<{
  configKey: Project16AmbientKey;
  scatterAtFrames: number[];
}> = ({ configKey, scatterAtFrames }) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT16_AMBIENT_CONFIG[configKey]}
      cameraZoom={zoom}
      scatterAtFrames={scatterAtFrames}
      fps={FPS}
    />
  );
};

const SceneTitleCornerCard: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 42 || frame > 124) return null;

  const pop = spring({
    frame: frame - 45,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeIn = interpolate(frame, [45, 55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [106, 120], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);
  if (opacity <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "flex-start",
        paddingTop: 34,
        paddingLeft: 42,
        pointerEvents: "none",
        opacity,
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          padding: "12px 28px",
          borderRadius: 16,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.90), rgba(30, 41, 59, 0.90))",
          border: "3px solid #fbbf24",
          boxShadow: "0 12px 28px rgba(2, 6, 23, 0.45)",
          transform: `scale(${0.82 + pop * 0.18})`,
          transformOrigin: "top left",
        }}
      >
        <div
          style={{
            fontSize: 34,
            fontWeight: 700,
            color: "#fef08a",
            lineHeight: 1.15,
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            marginTop: 2,
            fontSize: 16,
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
  const totalFrames = SCENE_FRAMES.s1End - SCENE_FRAMES.s1Start;

  const jabbarMouth = getCharacterMouth("jabbar", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);
  const rupaMouth = getCharacterMouth("rupa", globalSec);

  // Cold-open shutter slam with anticipation & rebound settle
  const shutterAntic = computeAnticipation(frame, SHUTTER_IMPACT_FRAME, FPS, {
    windupFrames: 3,
    windupAmount: 0.06,
    squashAmount: 0.1,
  });
  const shutterDrop = interpolate(frame, [0, 2, 6, 10], [0.45, 0.43, 1.0, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shutterBounce =
    frame >= 6 && frame < 12
      ? Math.sin((frame - 6) * 1.1) * 0.018 * (1 - (frame - 6) / 6)
      : 0;
  const shutterProgress = Math.max(
    0.4,
    Math.min(1, shutterDrop - shutterBounce + (frame < 3 ? shutterAntic.offset * 0.3 : 0))
  );

  // Dusk mood shift for Segs 5-6 VO
  const isDusk = localSec >= SEG4_END;
  const duskFade = interpolate(localSec, [SEG4_END - 1.2, SEG5_START + 1.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Impact squash on shutter slam & padlock snap
  const slamSquash =
    frame >= SHUTTER_IMPACT_FRAME && frame < SHUTTER_IMPACT_FRAME + 16
      ? computeSquashStretch(frame, SHUTTER_IMPACT_FRAME, FPS, 0.12)
      : { scaleX: 1, scaleY: 1 };

  // Bystander crowd presence (steps away in Seg 5 dusk)
  const crowdExitShift =
    localSec >= SEG4_END
      ? interpolate(localSec, [SEG4_END, SEG5_START + 2.5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Kader acting & exit in dusk (shifted left to x=515 so armsOutPanic never overlaps Rupa)
  const kaderLeaving = localSec >= SEG4_END + 0.5;
  const kaderX = kaderLeaving
    ? interpolate(localSec, [SEG4_END + 0.5, SEG5_START + 3.2], [515, 140], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 515;
  const kaderVisible = kaderX > 160;
  const kaderWalkPhase = kaderLeaving ? (localSec - (SEG4_END + 0.5)) * 8.5 : 0;
  const kaderGesture: KaderGesture = kaderLeaving
    ? "idle"
    : localSec >= SEG1_START && localSec < SEG2_START
      ? "plead"
      : localSec < SEG4_START
        ? "armsOutPanic"
        : "plead";

  // Jabbar acting & exit in dusk
  const jabbarLeaving = localSec >= SEG4_START + 2.0;
  const jabbarX = jabbarLeaving
    ? interpolate(localSec, [SEG4_START + 2.0, SEG4_END], [1135, 1680], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1135;
  const jabbarVisible = jabbarX < 1640;
  const jabbarWalkPhase = jabbarLeaving ? (localSec - (SEG4_START + 2.0)) * 8.0 : 0;
  const jabbarGesture: JabbarGesture = jabbarLeaving
    ? "idle"
    : frame < 34
      ? "holdingLock"
      : (localSec >= SEG0_START && localSec < SEG1_START) ||
          (localSec >= SEG2_START && localSec < SEG3_START)
        ? "pointing"
        : "armsCrossed";

  // Rupa rushing in to cling to Mahmud (155px contact distance: 685 vs 840)
  const isRupaRushing = localSec >= RUPA_RUSH_START && localSec < RUPA_RUSH_END;
  const rupaX =
    localSec < RUPA_RUSH_START
      ? 375
      : isRupaRushing
        ? interpolate(localSec, [RUPA_RUSH_START, RUPA_RUSH_END], [375, 685], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 685;
  const rupaWalkPhase = isRupaRushing ? (localSec - RUPA_RUSH_START) * 12 : 0;
  const rupaFollow = computeFollowThrough(frame, RUPA_CLING_FRAME, FPS, {
    amplitude: 12,
  });
  const rupaSquash =
    frame >= RUPA_CLING_FRAME && frame < RUPA_CLING_FRAME + 16
      ? computeSquashStretch(frame, RUPA_CLING_FRAME, FPS, 0.11)
      : { scaleX: 1, scaleY: 1 };

  const rupaClinging = localSec >= RUPA_RUSH_END;
  const rupaGesture: RupaGesture =
    localSec < RUPA_RUSH_START
      ? "coveringMouth"
      : isRupaRushing
        ? "idle"
        : localSec < SEG3_START + 3.4
          ? "coveringMouth"
          : "holdHandRight";

  // Mahmud remains stone-still facing right; accepts Rupa's clinging hand during Seg 3-4
  const mahmudGesture: MahmudGesture = rupaClinging ? "holdHandLeft" : "idle";
  const mahmudFollow = computeFollowThrough(frame, PADLOCK_SNAP_FRAME, FPS, {
    amplitude: 7,
  });

  const vignetteStrength = interpolate(duskFade, [0, 1], [0.24, 0.56]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <BazaarShopExteriorBackdrop
            shutterProgress={shutterProgress}
            isPadlocked={frame >= PADLOCK_SNAP_FRAME}
            timeOfDay={isDusk ? "dusk" : "lateAfternoon"}
          />

          <AmbientWithZoom
            configKey={isDusk ? "bazaarDusk" : "bazaarExterior"}
            scatterAtFrames={[2, 25]}
          />

          {/* Subtle curious bazaar onlookers along sidewalk, clearing out as dusk arrives */}
          {crowdExitShift < 0.98 && (
            <g opacity={1 - crowdExitShift}>
              {[
                { bx: 295 - crowdExitShift * 220, h: 175, c: "#475569" },
                { bx: 375 - crowdExitShift * 260, h: 168, c: "#64748b" },
                { bx: 1410 + crowdExitShift * 240, h: 176, c: "#475569" },
                { bx: 1495 + crowdExitShift * 280, h: 166, c: "#334155" },
              ].map((b, idx) => (
                <g
                  key={idx}
                  transform={`translate(${b.bx}, 695)`}
                  opacity={0.55}
                >
                  <ellipse cx={0} cy={0} rx={24} ry={5} fill="rgba(2,6,23,0.28)" />
                  <path
                    d={`M -22 0 L -18 ${-b.h + 44} Q 0 ${-b.h + 36} 18 ${-b.h + 44} L 22 0 Z`}
                    fill={b.c}
                    stroke="#0f172a"
                    strokeWidth={2.4}
                  />
                  <circle
                    cx={0}
                    cy={-b.h + 18}
                    r={17}
                    fill={b.c}
                    stroke="#0f172a"
                    strokeWidth={2.4}
                  />
                </g>
              ))}
            </g>
          )}

          {/* Kader on left-side pleading */}
          {kaderVisible && (
            <Kader
              x={kaderX}
              y={695}
              facing="right"
              pose={kaderLeaving ? "sideWalk" : "threeQuarter"}
              walkPhase={kaderWalkPhase}
              gesture={kaderGesture}
              expression="helplessSad"
              mouthOpen={kaderMouth}
              sweatDrop={!kaderLeaving && localSec < SEG4_START}
              bodyLean={kaderLeaving ? 3 : 6}
              headTilt={kaderLeaving ? 4 : -4}
              lookX={kaderLeaving ? -2 : 2}
              squashX={slamSquash.scaleX}
              squashY={slamSquash.scaleY}
            />
          )}

          {/* Rupa weeping & rushing to cling to Mahmud's left hand */}
          <Rupa
            x={rupaX}
            y={695}
            facing="right"
            pose={isRupaRushing ? "sideRun" : "threeQuarter"}
            walkPhase={rupaWalkPhase}
            costume="loud"
            gesture={rupaGesture}
            expression={localSec < RUPA_RUSH_START ? "shockedGasp" : "cryingSob"}
            mouthOpen={rupaMouth}
            tears={localSec >= SEG2_START}
            tremble={localSec >= SEG3_START && localSec <= SEG5_START}
            bodyLean={rupaClinging ? 7 : 3}
            headTilt={rupaClinging ? 8 : 2}
            lookX={2}
            squashX={rupaSquash.scaleX}
            squashY={rupaSquash.scaleY}
            followThroughLag={rupaFollow}
          />

          {/* Mahmud frozen stone-still beside his sealed shop */}
          <Mahmud
            x={840}
            y={695}
            facing="right"
            pose="threeQuarter"
            gesture={mahmudGesture}
            expression="heartbrokenBlank"
            mouthOpen={0}
            sweatDrop={localSec < SEG3_START}
            bodyLean={4}
            headTilt={localSec >= SEG5_START ? 9 : 4}
            lookX={2}
            squashX={slamSquash.scaleX}
            squashY={slamSquash.scaleY}
            followThroughLag={mahmudFollow}
          />

          {/* Jabbar facing left (180-deg eyeline) snapping lock & shouting */}
          {jabbarVisible && (
            <Jabbar
              x={jabbarX}
              y={695}
              flipX={!jabbarLeaving}
              pose={jabbarLeaving ? "sideWalk" : "threeQuarter"}
              walkPhase={jabbarWalkPhase}
              gesture={jabbarGesture}
              expression="furiousGlare"
              mouthOpen={jabbarMouth}
              bodyLean={jabbarLeaving ? 3 : 6}
              headTilt={-3}
              lookX={jabbarLeaving ? 2 : -2}
              squashX={slamSquash.scaleX}
              squashY={slamSquash.scaleY}
            />
          )}
        </svg>
      </CameraShotRig>

      {/* Cold-open shutter slam speed lines & impact flash */}
      <SpeedLines
        startFrame={2}
        durationFrames={5}
        direction="radial"
        color="#fef08a"
        opacity={0.58}
      />
      <ImpactFlash startFrame={2} durationFrames={6} peakOpacity={0.55} />

      {/* Dusk dust motes during reflective VO */}
      {isDusk && <DustMotes count={20} color="#fde68a" />}
      <CinematicVignette strength={vignetteStrength} />

      {/* Non-intrusive upper-corner title card (F: 45-120) */}
      <SceneTitleCornerCard />

      {/* Flashback transition jumping 6 months back */}
      <FlashbackTransition
        startFrame={Math.max(0, totalFrames - 20)}
        durationFrames={20}
        direction="toPast"
      />
    </AbsoluteFill>
  );
};
