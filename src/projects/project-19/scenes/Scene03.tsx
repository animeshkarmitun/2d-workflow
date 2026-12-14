import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  OldHomesteadCourtyard,
  PROJECT19_AMBIENT,
  PROJECT19_COORDINATES,
} from "../components/Backdrops";
import {
  Murubbi,
  Rafiq,
  Rahima,
  Rubel,
  Sohel,
  VillageSparrow,
  groundYFor,
  seatedYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  isSpeakerActive,
  seg,
} from "../storyData";

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s3Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s3Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s3Start).toFixed(3));

const SEG12_END = localSecOf(seg(12).endSec);
const SEG13_START = localSecOf(seg(13).startSec);
const SEG14_START = localSecOf(seg(14).startSec);
const SEG15_START = localSecOf(seg(15).startSec);
const SEG16_START = localSecOf(seg(16).startSec);
const SEG17_START = localSecOf(seg(17).startSec);
const SEG18_START = localSecOf(seg(18).startSec);
const SEG18_END = localSecOf(seg(18).endSec);

// Staggered natural semicircle around the courtyard stool & mat (no flat mugshot row)
const MURUBBI_X = 640;
const RAHIMA_STOOL_X = PROJECT19_COORDINATES.homesteadCourtyardStoolPos.x; // 860
const RUBEL_MAT_X = 1040;
const RAFIQ_X = 1195;
const SOHEL_X = 1325;

const SCENE3_SHOTS: CameraShot[] = [
  // Seg 12 (S024..S025): Establishing courtyard -> Rahima & Murubbi
  s3Shot("S024", {
    fromZoom: 1.0,
    toZoom: 1.1,
    focusX: 960,
    focusY: 490,
    easing: "smooth",
  }),
  s3Shot("S025", {
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 750,
    focusY: 485,
    screenTargetX: 880,
    easing: "outCubic",
  }),

  // Seg 13 (S026..S027): Murubbi advises -> pan across sons
  s3Shot("S026", {
    fromZoom: 1.82,
    toZoom: 1.92,
    focusX: MURUBBI_X,
    focusY: 465,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S027", {
    fromZoom: 1.42,
    toZoom: 1.52,
    focusX: 1185,
    focusY: 485,
    screenTargetX: 1120,
    easing: "linear",
  }),

  // Seg 14 (S028..S029): Rafiq boasts confidently -> Rahima smiles hopefully
  s3Shot("S028", {
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: RAFIQ_X,
    focusY: 455,
    screenTargetX: 1220,
    easing: "outCubic",
  }),
  s3Shot("S029", {
    fromZoom: 1.82,
    toZoom: 1.9,
    focusX: RAHIMA_STOOL_X,
    focusY: 480,
    screenTargetX: 720,
    easing: "smooth",
  }),

  // Seg 15 (S030..S031): Sohel promises -> Murubbi & Rahima nodding
  s3Shot("S030", {
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: SOHEL_X,
    focusY: 455,
    screenTargetX: 1220,
    easing: "outCubic",
  }),
  s3Shot("S031", {
    fromZoom: 1.46,
    toZoom: 1.54,
    focusX: 750,
    focusY: 485,
    screenTargetX: 840,
    easing: "smooth",
  }),

  // Seg 16 (S032..S033): Sincere Rubel seated on mat -> group medium shot
  s3Shot("S032", {
    fromZoom: 1.82,
    toZoom: 1.92,
    focusX: RUBEL_MAT_X,
    focusY: 500,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s3Shot("S033", {
    fromZoom: 1.24,
    toZoom: 1.32,
    focusX: 980,
    focusY: 495,
    screenTargetX: 980,
    easing: "outCubic",
  }),

  // Seg 17 (S034..S035): Happy Rahima + landDeed thumbprint with Murubbi
  s3Shot("S034", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: RAHIMA_STOOL_X,
    focusY: 480,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s3Shot("S035", {
    fromZoom: 1.56,
    toZoom: 1.66,
    focusX: 750,
    focusY: 495,
    screenTargetX: 880,
    easing: "outCubic",
  }),

  // Seg 18 (S036..S037): Narrator — thumbprint cast, homestead cools into shadow
  s3Shot("S036", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: RAHIMA_STOOL_X,
    focusY: 485,
    screenTargetX: 720,
    fromRollDeg: 0,
    toRollDeg: -1.4,
    easing: "smooth",
  }),
  s3Shot("S037", {
    fromZoom: 1.35,
    toZoom: 1.06,
    focusX: 960,
    focusY: 490,
    fromRollDeg: -1.2,
    toRollDeg: 0,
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

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE3_SHOTS, localSec);

  const rahimaMouth = getCharacterMouth("rahima", globalSec);
  const murubbiMouth = getCharacterMouth("murubbi", globalSec);
  const rafiqMouth = getCharacterMouth("rafiq", globalSec);
  const sohelMouth = getCharacterMouth("sohel", globalSec);
  const rubelMouth = getCharacterMouth("rubel", globalSec);

  const rahimaSpeaking = isSpeakerActive("rahima", globalSec);
  const murubbiSpeaking = isSpeakerActive("murubbi", globalSec);
  const rafiqSpeaking = isSpeakerActive("rafiq", globalSec);
  const sohelSpeaking = isSpeakerActive("sohel", globalSec);
  const rubelSpeaking = isSpeakerActive("rubel", globalSec);

  const murubbiY = groundYFor("murubbi", PROJECT19_COORDINATES.groundY);
  const rahimaStoolY = seatedYFor(
    "rahima",
    PROJECT19_COORDINATES.homesteadCourtyardStoolSeatY
  );
  const rubelMatY = seatedYFor("rubel", 682);
  const rafiqY = groundYFor("rafiq", PROJECT19_COORDINATES.groundY);
  const sohelY = groundYFor("sohel", PROJECT19_COORDINATES.groundY);

  const inSeg12 = localSec <= SEG12_END + 0.2;
  const inDeedBeat = localSec >= SEG17_START;
  const inShadowBeat = localSec >= SEG18_START;

  const coolShadowProgress = interpolate(
    localSec,
    [SEG18_START, SEG18_END],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const vignetteStrength = 0.2 + coolShadowProgress * 0.36;

  // Rahima turns toward Murubbi in seg 12 & seg 17-18 thumbprint beat, faces sons in segs 13-16
  const rahimaFacingLeft = inSeg12 || inDeedBeat;
  const rahimaExpression = inShadowBeat
    ? "neutral"
    : localSec >= SEG17_START || localSec >= SEG14_START
      ? "relieved"
      : "gentle";
  const rahimaGesture = inDeedBeat
    ? "comfortReach"
    : rahimaSpeaking
      ? "handOnHeart"
      : "idle";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE3_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <OldHomesteadCourtyard
            timeOfDay="sunny"
            showMat={true}
            showStool={true}
          />

          <AmbientSceneLayer
            {...PROJECT19_AMBIENT.scene3}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Village sparrows hopping/pecking in yard background */}
          <VillageSparrow
            x={320}
            y={698}
            scale={0.9}
            hopping={frame % 48 < 18}
          />
          <VillageSparrow
            x={1565}
            y={702}
            scale={0.86}
            flip={true}
            pecking={frame % 54 < 28}
          />

          {/* Murubbi (Arun Chacha) standing on left of courtyard mat */}
          <Murubbi
            x={MURUBBI_X}
            y={murubbiY}
            shawl={true}
            prop={inDeedBeat ? "cane" : "landDeed"}
            propHand={inDeedBeat ? "left" : "right"}
            flip={false}
            lookX={4}
            lookY={0}
            expression={inShadowBeat ? "sad" : "gentle"}
            gesture={murubbiSpeaking ? "comfortReach" : "idle"}
            mouthOpen={murubbiMouth}
            headTilt={murubbiSpeaking ? -4 : 3}
            bodyLean={murubbiSpeaking ? 4 : 2}
          />

          {/* Rahima seated on low wooden courtyard stool */}
          <Rahima
            x={RAHIMA_STOOL_X}
            y={rahimaStoolY}
            seated={true}
            seatedStyle="chair"
            ghomta={true}
            shawlWrapped={true}
            prop={inDeedBeat ? "landDeed" : "cane"}
            propHand={rahimaFacingLeft ? "right" : "left"}
            flip={rahimaFacingLeft}
            lookX={rahimaFacingLeft ? 3 : 2}
            lookY={0}
            expression={rahimaExpression}
            gesture={rahimaGesture}
            mouthOpen={rahimaMouth}
            headTilt={rahimaSpeaking ? -4 : 2}
            bodyLean={inDeedBeat ? 4 : 1}
          />

          {/* Rubel seated humbly cross-legged on woven courtyard mat */}
          <Rubel
            x={RUBEL_MAT_X}
            y={rubelMatY}
            seated={true}
            seatedStyle="mat"
            neckGamcha={true}
            mudHem={false}
            flip={true}
            lookX={3}
            lookY={-1}
            expression={inShadowBeat ? "neutral" : "relieved"}
            gesture={rubelSpeaking ? "handOnHeart" : "idle"}
            mouthOpen={rubelMouth}
            headTilt={rubelSpeaking ? -5 : 2}
            bodyLean={rubelSpeaking ? 4 : 1}
          />

          {/* Rafiq standing staggered behind/right of mat (no twin acting) */}
          <Rafiq
            x={RAFIQ_X}
            y={rafiqY}
            showVest={true}
            flip={true}
            lookX={2}
            lookY={0}
            expression={
              rafiqSpeaking
                ? "relieved"
                : inShadowBeat
                  ? "neutral"
                  : "gentle"
            }
            gesture={
              rafiqSpeaking
                ? "comfortReach"
                : localSec >= SEG13_START && localSec < SEG14_START
                  ? "handOnHeart"
                  : "idle"
            }
            mouthOpen={rafiqMouth}
            headTilt={rafiqSpeaking ? -4 : 3}
            bodyLean={rafiqSpeaking ? 3 : -2}
          />

          {/* Sohel standing slightly further right, angled toward Rahima & Murubbi */}
          <Sohel
            x={SOHEL_X}
            y={sohelY}
            flip={true}
            lookX={4}
            lookY={1}
            expression={
              sohelSpeaking
                ? "relieved"
                : inShadowBeat
                  ? "neutral"
                  : "gentle"
            }
            gesture={
              sohelSpeaking
                ? "handOnHeart"
                : localSec >= SEG15_START && localSec < SEG16_START
                  ? "handOnHeart"
                  : "idle"
            }
            mouthOpen={sohelMouth}
            headTilt={sohelSpeaking ? -3 : 5}
            bodyLean={sohelSpeaking ? 4 : 2}
          />
        </svg>
      </CameraShotRig>

      {/* Gradual cooling / ominous shadow over the homestead during seg(18) */}
      {coolShadowProgress > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#0f172a",
            opacity: coolShadowProgress * 0.28,
            pointerEvents: "none",
          }}
        />
      )}

      <DustMotes count={18} color="#fef3c7" />
      <CinematicVignette strength={vignetteStrength} />
    </AbsoluteFill>
  );
};
