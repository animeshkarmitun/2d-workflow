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
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { ImpactFlash } from "../../../components/SceneTransition";
import { CARTOON_SPRINGS } from "../../../lib/cartoonMotion";
import {
  OldHomesteadCourtyard,
  PROJECT19_AMBIENT,
  PROJECT19_COORDINATES,
} from "../components/Backdrops";
import {
  Rafiq,
  Rahima,
  Rubel,
  Sohel,
  groundYFor,
  seatedYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
  isSpeakerActive,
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

const SEG0_START = localSecOf(seg(0).startSec);
const SEG0_END = localSecOf(seg(0).endSec);
const SEG1_START = localSecOf(seg(1).startSec);
const SEG1_END = localSecOf(seg(1).endSec);
const SEG2_START = localSecOf(seg(2).startSec);
const SEG2_END = localSecOf(seg(2).endSec);
const SEG3_START = localSecOf(seg(3).startSec);
const SEG3_END = localSecOf(seg(3).endSec);
const SEG4_START = localSecOf(seg(4).startSec);

const RAHIMA_X = 420;
const RUBEL_X = 760;
const RAFIQ_X = 1110;
const SOHEL_X = 1290;

const SCENE1_SHOTS: CameraShot[] = [
  // Seg 0 (0..10.935s): Dusk veranda establishing -> brothers arguing near gate -> Rafiq tight CU
  s1Shot("S001", {
    fromZoom: 1.0,
    toZoom: 1.08,
    focusX: 890,
    focusY: 475,
    easing: "smooth",
  }),
  s1Shot("S002", {
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 1200,
    focusY: 470,
    screenTargetX: 1000,
    easing: "outCubic",
  }),
  s1Shot("S003", {
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: RAFIQ_X,
    focusY: 455,
    screenTargetX: 1120,
    easing: "smooth",
    handheldIntensity: 0.35,
  }),

  // Seg 1 (10.935..20.165s): Sohel snaps back -> reaction two-shot on Rahima & Rubel
  s1Shot("S004", {
    fromZoom: 1.82,
    toZoom: 1.92,
    focusX: SOHEL_X,
    focusY: 455,
    screenTargetX: 1200,
    easing: "outCubic",
    handheldIntensity: 0.3,
  }),
  s1Shot("S005", {
    fromZoom: 1.56,
    toZoom: 1.62,
    focusX: 590,
    focusY: 475,
    screenTargetX: 900,
    easing: "smooth",
  }),

  // Seg 2 (20.165..29.66s): Rubel pleads between brothers and veranda -> full wide reaction
  s1Shot("S006", {
    fromZoom: 1.78,
    toZoom: 1.84,
    focusX: RUBEL_X,
    focusY: 455,
    screenTargetX: 860,
    easing: "outCubic",
    handheldIntensity: 0.25,
  }),
  s1Shot("S007", {
    fromZoom: 1.04,
    toZoom: 1.1,
    focusX: 890,
    focusY: 475,
    easing: "smooth",
  }),

  // Seg 3 (29.66..39.47s): Rahima speaks softly from veranda bench -> guilty sons reaction
  s1Shot("S008", {
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: RAHIMA_X,
    focusY: 468,
    screenTargetX: 760,
    easing: "smooth",
  }),
  s1Shot("S009", {
    fromZoom: 1.62,
    toZoom: 1.72,
    focusX: 1200,
    focusY: 470,
    screenTargetX: 1120,
    easing: "outCubic",
  }),

  // Seg 4 (39.47..48.24s): Narrator cold-open hook -> tight emotional CU on Rahima gripping potala
  s1Shot("S010", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: RAHIMA_X,
    focusY: 465,
    screenTargetX: 760,
    fromRollDeg: 0,
    toRollDeg: -1.5,
    easing: "smooth",
  }),
  s1Shot("S011", {
    fromZoom: 1.96,
    toZoom: 2.02,
    focusX: RAHIMA_X,
    focusY: 455,
    screenTargetX: 760,
    fromRollDeg: -1.5,
    toRollDeg: -2.2,
    easing: "smooth",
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
  const fadeIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [Math.round(5.0 * FPS), Math.round(6.5 * FPS)],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const opacity = fadeIn * fadeOut;
  if (opacity <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: 20,
        pointerEvents: "none",
        opacity,
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          padding: "12px 40px",
          borderRadius: 18,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.72), rgba(30, 41, 59, 0.72))",
          border: "2.5px solid rgba(251, 191, 36, 0.75)",
          boxShadow: "0 10px 28px rgba(2, 6, 23, 0.4)",
          textAlign: "center",
          transform: `scale(${0.82 + pop * 0.18})`,
        }}
      >
        <div
          style={{
            fontSize: 38,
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
            fontSize: 19,
            fontWeight: 600,
            color: "#bae6fd",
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
  const totalFrames = Math.round(
    (SCENE_TIMES.s1End - SCENE_TIMES.s1Start) * FPS
  );
  const currentZoom = getCameraZoomAtFrame(SCENE1_SHOTS, localSec);

  const rahimaMouth = getCharacterMouth("rahima", globalSec);
  const rubelMouth = getCharacterMouth("rubel", globalSec);
  const rafiqMouth = getCharacterMouth("rafiq", globalSec);
  const sohelMouth = getCharacterMouth("sohel", globalSec);

  const rahimaSpeaking = isSpeakerActive("rahima", globalSec);
  const rubelSpeaking = isSpeakerActive("rubel", globalSec);
  const rafiqSpeaking = isSpeakerActive("rafiq", globalSec);
  const sohelSpeaking = isSpeakerActive("sohel", globalSec);

  const rahimaBenchY = seatedYFor(
    "rahima",
    PROJECT19_COORDINATES.homesteadVerandaSeatY
  );
  const rubelGroundY = groundYFor("rubel", PROJECT19_COORDINATES.groundY);
  const rafiqGroundY = groundYFor("rafiq", PROJECT19_COORDINATES.groundY);
  const sohelGroundY = groundYFor("sohel", PROJECT19_COORDINATES.groundY);

  const inSeg0 = localSec >= SEG0_START && localSec <= SEG0_END;
  const inSeg1 = localSec >= SEG1_START && localSec <= SEG1_END;
  const inSeg2 = localSec >= SEG2_START && localSec <= SEG2_END;
  const inSeg3 = localSec >= SEG3_START && localSec <= SEG3_END;
  const inSeg4 = localSec >= SEG4_START;

  // Rahima acting: seated shivering on veranda bench, tears & gripping potala
  const rahimaTears = localSec >= SEG2_START - 0.5;
  const rahimaExpression = inSeg3 || inSeg4 ? "crying" : "sad";
  const rahimaGesture = inSeg3
    ? "handOnHeart"
    : inSeg4
      ? "idle"
      : "idle";
  const rahimaHeadTilt = inSeg4 ? 9 : inSeg3 ? 4 : 7;

  // Rubel acting: standing between veranda & yard gate, turns back to Rahima during seg 3-4
  const rubelFacingRahima = inSeg3 || inSeg4;
  const rubelExpression = inSeg3 || inSeg4
    ? "crying"
    : rubelSpeaking || inSeg2
      ? "sad"
      : "scared";
  const rubelGesture = rubelSpeaking || inSeg2
    ? "plead"
    : inSeg3
      ? "comfortReach"
      : inSeg1
        ? "handOnHeart"
        : "idle";

  // Rafiq acting: near yard gate holding landDeed, distinct from Sohel (no twin acting)
  const rafiqExpression = rafiqSpeaking || inSeg0
    ? "angry"
    : inSeg3 || inSeg4
      ? "ashamed"
      : "neutral";
  const rafiqGesture = rafiqSpeaking || inSeg0
    ? "waveOff"
    : inSeg1
      ? "idle"
      : "idle";

  // Sohel acting: beside Rafiq, frustrated in seg 1, ashamed head-bow in seg 3-4
  const sohelExpression = sohelSpeaking || inSeg1
    ? "angry"
    : inSeg3 || inSeg4
      ? "sad"
      : "neutral";
  const sohelGesture = sohelSpeaking || inSeg1
    ? "armsOutPanic"
    : inSeg0
      ? "handOnHeart"
      : inSeg3
        ? "coverFace"
        : "idle";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <OldHomesteadCourtyard timeOfDay="dusk" />

          <AmbientSceneLayer
            {...PROJECT19_AMBIENT.scene1}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Rahima seated on veranda bench, shivering with bundle */}
          <Rahima
            x={RAHIMA_X}
            y={rahimaBenchY}
            seated={true}
            seatedStyle="chair"
            ghomta={true}
            shawlWrapped={true}
            prop="potala"
            propHand="left"
            flip={false}
            lookX={3}
            lookY={inSeg4 ? 1 : 0}
            tremble={true}
            tears={rahimaTears}
            expression={rahimaExpression}
            gesture={rahimaGesture}
            mouthOpen={rahimaMouth}
            headTilt={rahimaHeadTilt}
            bodyLean={inSeg4 ? 5 : 3}
          />

          {/* Rubel standing between veranda and yard gate */}
          <Rubel
            x={RUBEL_X}
            y={rubelGroundY}
            neckGamcha={true}
            mudHem={true}
            flip={rubelFacingRahima}
            lookX={3}
            lookY={0}
            expression={rubelExpression}
            gesture={rubelGesture}
            mouthOpen={rubelMouth}
            tears={inSeg3 || inSeg4}
            headTilt={inSeg2 ? -4 : inSeg3 ? 4 : 0}
            bodyLean={inSeg2 ? 5 : inSeg3 ? 4 : 1}
          />

          {/* Rafiq arguing near yard gate holding land deed */}
          <Rafiq
            x={RAFIQ_X}
            y={rafiqGroundY}
            showVest={true}
            prop="landDeed"
            propHand="left"
            flip={true}
            lookX={3}
            lookY={0}
            expression={rafiqExpression}
            gesture={rafiqGesture}
            mouthOpen={rafiqMouth}
            headTilt={inSeg3 || inSeg4 ? 8 : inSeg0 ? 3 : -2}
            bodyLean={inSeg0 ? 5 : -2}
          />

          {/* Sohel standing slightly behind Rafiq near yard gate */}
          <Sohel
            x={SOHEL_X}
            y={sohelGroundY}
            flip={true}
            lookX={3}
            lookY={0}
            expression={sohelExpression}
            gesture={sohelGesture}
            mouthOpen={sohelMouth}
            headTilt={inSeg3 || inSeg4 ? 7 : inSeg0 ? -3 : 2}
            bodyLean={inSeg1 ? 5 : inSeg0 ? -2 : 0}
          />
        </svg>
      </CameraShotRig>

      <DustMotes count={18} color="#fde68a" />
      <CinematicVignette strength={inSeg4 ? 0.44 : 0.32} />
      <OpeningTitleCard />

      {/* Warm flashback wipe flash at end of Scene 1 */}
      <ImpactFlash
        startFrame={totalFrames - 8}
        durationFrames={8}
        color="#fef3c7"
        peakOpacity={0.78}
      />
    </AbsoluteFill>
  );
};
