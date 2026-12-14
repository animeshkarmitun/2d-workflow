import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer, Fireflies } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  OldHomesteadCourtyard,
  PROJECT19_AMBIENT,
  PROJECT19_COORDINATES,
  RafiqHouseInterior,
} from "../components/Backdrops";
import {
  Mashi,
  Mitu,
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
  getCharacterMouth,
  isSpeakerActive,
  seg,
} from "../storyData";

const s5Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s5Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s5Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s5Start).toFixed(3));

// Exact mutually exclusive sub-phase cut aligned to S058
const PHASE_B_START_SEC = localSecOf(SHOT_TIMES.S058.startSec); // 21.930s

// Segment cue windows (scene-local seconds)
const SEG26_START = localSecOf(seg(26).startSec);
const SEG26_END = localSecOf(seg(26).endSec);
const SEG27_START = localSecOf(seg(27).startSec);
const SEG27_END = localSecOf(seg(27).endSec);
const SEG28_START = localSecOf(seg(28).startSec);
const SEG28_END = localSecOf(seg(28).endSec);
const SEG29_START = localSecOf(seg(29).startSec);
const SEG29_END = localSecOf(seg(29).endSec);
const SEG30_START = localSecOf(seg(30).startSec);
const SEG30_END = localSecOf(seg(30).endSec);
const SEG31_START = localSecOf(seg(31).startSec);
const SEG31_END = localSecOf(seg(31).endSec);
const SEG32_START = localSecOf(seg(32).startSec);
const SEG32_END = localSecOf(seg(32).endSec);
const SEG33_START = localSecOf(seg(33).startSec);
const SEG33_END = localSecOf(seg(33).endSec);

// Phase A positions (Mashi moves to 840 -> 120px = 125 * 0.96 comfortReach to Rahima at 960)
const RAHIMA_CHOWKI_X = PROJECT19_COORDINATES.rahimaChowkiPos.x; // 960
const MASHI_DOOR_X = 430;
const MASHI_REACH_X = 840;

// Phase B positions (Veranda y=618 for seated Mitu on bench & standing Rafiq; Courtyard y=695 for Sohel & Rubel)
const MITU_VERANDA_X = 420;
const RAFIQ_VERANDA_X = 545;
const SOHEL_YARD_X = 820;
const RUBEL_YARD_X = 1040;

const SCENE5_SHOTS: CameraShot[] = [
  // Phase A (segs 26..28): Corner room, wall clock 3:15, Mashi comforts dizzy Rahima
  s5Shot("S052", {
    fromZoom: 1.0,
    toZoom: 1.12,
    focusX: 760,
    focusY: 465,
    easing: "smooth",
  }),
  s5Shot("S053", {
    fromZoom: 1.44,
    toZoom: 1.56,
    focusX: 840,
    focusY: 470,
    easing: "outCubic",
  }),
  s5Shot("S054", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: RAHIMA_CHOWKI_X,
    focusY: 455,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s5Shot("S055", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 890,
    focusY: 470,
    easing: "outCubic",
  }),
  s5Shot("S056", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: MASHI_REACH_X,
    focusY: 450,
    screenTargetX: 720,
    easing: "snap",
  }),
  s5Shot("S057", {
    fromZoom: 1.50,
    toZoom: 1.64,
    focusX: 900,
    focusY: 468,
    screenTargetX: 960,
    easing: "smooth",
  }),

  // Phase B (segs 29..33): Dusk courtyard "1 month each" argument
  s5Shot("S058", {
    fromZoom: 1.0,
    toZoom: 1.12,
    focusX: 840,
    focusY: 465,
    easing: "smooth",
  }),
  s5Shot("S059", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 500,
    focusY: 430,
    easing: "outCubic",
  }),
  s5Shot("S060", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: SOHEL_YARD_X,
    focusY: 455,
    screenTargetX: 1180,
    easing: "outCubic",
  }),
  s5Shot("S061", {
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 685,
    focusY: 455,
    easing: "outCubic",
  }),
  s5Shot("S062", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: RUBEL_YARD_X,
    focusY: 455,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s5Shot("S063", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 930,
    focusY: 465,
    easing: "outCubic",
  }),
  s5Shot("S064", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: SOHEL_YARD_X,
    focusY: 455,
    screenTargetX: 720,
    easing: "snap",
  }),
  s5Shot("S065", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: RAFIQ_VERANDA_X,
    focusY: 425,
    screenTargetX: 700,
    easing: "outCubic",
  }),
  s5Shot("S066", {
    fromZoom: 1.12,
    toZoom: 1.0,
    focusX: 840,
    focusY: 465,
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

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE5_SHOTS, localSec);

  const isPhaseA = localSec < PHASE_B_START_SEC;
  const isPhaseB = localSec >= PHASE_B_START_SEC;

  const mashiMouth = getCharacterMouth("mashi", globalSec);
  const rahimaMouth = getCharacterMouth("rahima", globalSec);
  const rafiqMouth = getCharacterMouth("rafiq", globalSec);
  const sohelMouth = getCharacterMouth("sohel", globalSec);
  const rubelMouth = getCharacterMouth("rubel", globalSec);

  const mashiSpeaking = isSpeakerActive("mashi", globalSec);
  const rahimaSpeaking = isSpeakerActive("rahima", globalSec);
  const rafiqSpeaking = isSpeakerActive("rafiq", globalSec);
  const sohelSpeaking = isSpeakerActive("sohel", globalSec);
  const rubelSpeaking = isSpeakerActive("rubel", globalSec);

  // ---------------- Phase A: Mashi enters -> reaches Rahima at 840 ----------------
  const mashiWalkT = interpolate(localSec, [0.4, 5.2], [0, 1], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mashiStepCloseT = interpolate(
    localSec,
    [SEG27_END - 1.2, SEG28_START + 1.2],
    [0, 1],
    {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const mashiX =
    MASHI_DOOR_X +
    (730 - MASHI_DOOR_X) * mashiWalkT +
    (MASHI_REACH_X - 730) * mashiStepCloseT;
  const mashiWalking =
    (localSec >= 0.4 && localSec < 5.2) ||
    (localSec >= SEG27_END - 1.2 && localSec < SEG28_START + 1.2);
  const mashiComforting = localSec >= SEG28_START + 0.6;

  // ---------------- Phase B: Brothers argue in dusk courtyard ----------------
  const rafiqTalking =
    (localSec >= SEG29_START && localSec <= SEG29_END) ||
    (localSec >= SEG33_START && localSec <= SEG33_END);
  const sohelTalking =
    (localSec >= SEG30_START && localSec <= SEG30_END) ||
    (localSec >= SEG32_START && localSec <= SEG32_END);
  const rubelTalking = localSec >= SEG31_START && localSec <= SEG31_END;
  const sohelFacingRafiq = localSec < SEG31_START;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE5_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* PHASE A: Afternoon Corner Room (wall clock 3:15, Mashi + dizzy Rahima) */}
          {isPhaseA && (
            <g>
              <RafiqHouseInterior view="rahimaCornerRoom" />
              <AmbientSceneLayer
                setting={PROJECT19_AMBIENT.scene5.setting}
                mood={PROJECT19_AMBIENT.scene5.mood}
                wind={PROJECT19_AMBIENT.scene5.wind}
                wallY={PROJECT19_AMBIENT.scene5.wallY}
                groundY={PROJECT19_AMBIENT.scene5.groundY}
                lampPos={PROJECT19_AMBIENT.scene5.lampPos}
                fanPos={PROJECT19_AMBIENT.scene5.fanPos}
                steamPos={PROJECT19_AMBIENT.scene5.steamPos}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* Rahima pale & dizzy on chowki */}
              <Rahima
                x={RAHIMA_CHOWKI_X}
                y={seatedYFor(
                  "rahima",
                  PROJECT19_COORDINATES.rahimaChowkiSeatY
                )}
                seated={true}
                seatedStyle="chair"
                flip={true}
                lookX={3}
                expression={
                  mashiComforting
                    ? "relieved"
                    : localSec >= SEG27_START
                      ? "sick"
                      : "sick"
                }
                gesture={mashiComforting ? "handOnHeart" : "idle"}
                headTilt={mashiComforting ? 6 : 10}
                bodyLean={mashiComforting ? 3 : 7}
                tears={localSec >= SEG27_START && !mashiComforting}
                mouthOpen={rahimaMouth}
              />

              {/* Mashi carrying warm dal-rice steelBowl & patting Rahima's shoulder */}
              <Mashi
                x={mashiX}
                y={groundYFor("mashi", PROJECT19_COORDINATES.groundY)}
                flip={false}
                pose={mashiWalking ? "sideWalk" : "front"}
                walkPhase={mashiWalking ? frame * 0.32 : 0}
                prop="steelBowl"
                propHand="left"
                lookX={3}
                lookY={localSec >= SEG28_START && localSec < SEG28_START + 2.2 ? -2 : 0}
                expression={
                  mashiComforting
                    ? "gentle"
                    : localSec >= SEG26_START && localSec <= SEG26_END
                      ? "sad"
                      : "gentle"
                }
                gesture={
                  mashiWalking
                    ? "idle"
                    : mashiComforting
                      ? "comfortReach"
                      : mashiSpeaking
                        ? "handOnHeart"
                        : "idle"
                }
                headTilt={mashiComforting ? 5 : -4}
                bodyLean={mashiComforting ? 6 : 2}
                mouthOpen={mashiMouth}
              />
            </g>
          )}

          {/* PHASE B: Evening Dusk Old Homestead Courtyard (segs 29..33) */}
          {isPhaseB && (
            <g>
              <OldHomesteadCourtyard timeOfDay="dusk" />
              <Fireflies count={10} opacity={0.65} />

              {/* Mitu seated on veranda bench */}
              <Mitu
                x={MITU_VERANDA_X}
                y={seatedYFor("mitu", PROJECT19_COORDINATES.homesteadVerandaSeatY)}
                seated={true}
                seatedStyle="chair"
                flip={false}
                lookX={3}
                expression={localSec >= SEG33_START ? "relieved" : "neutral"}
                gesture={localSec >= SEG33_START ? "handOnHeart" : "idle"}
                headTilt={-3}
                bodyLean={2}
              />

              {/* Rafiq on veranda */}
              <Rafiq
                x={RAFIQ_VERANDA_X}
                y={groundYFor(
                  "rafiq",
                  PROJECT19_COORDINATES.homesteadVerandaSeatY
                )}
                flip={false}
                lookX={3}
                expression={
                  localSec >= SEG33_START
                    ? "relieved"
                    : rafiqTalking
                      ? "sad"
                      : "neutral"
                }
                gesture={
                  localSec >= SEG33_START
                    ? "waveOff"
                    : rafiqTalking
                      ? "plead"
                      : "idle"
                }
                headTilt={rafiqSpeaking ? 4 : 0}
                bodyLean={rafiqTalking ? 4 : 1}
                mouthOpen={rafiqMouth}
              />

              {/* Sohel in courtyard */}
              <Sohel
                x={SOHEL_YARD_X}
                y={groundYFor("sohel", PROJECT19_COORDINATES.groundY)}
                flip={sohelFacingRafiq}
                lookX={3}
                expression={
                  localSec >= SEG32_START && localSec <= SEG32_END
                    ? "angry"
                    : sohelTalking
                      ? "neutral"
                      : rubelTalking
                        ? "angry"
                        : "neutral"
                }
                gesture={
                  localSec >= SEG32_START && localSec <= SEG32_END
                    ? "waveOff"
                    : localSec >= SEG30_START && localSec <= SEG30_END
                      ? "plead"
                      : "idle"
                }
                headTilt={sohelSpeaking ? -4 : 3}
                bodyLean={sohelTalking ? 5 : 0}
                mouthOpen={sohelMouth}
              />

              {/* Rubel protesting the 1-month split */}
              <Rubel
                x={RUBEL_YARD_X}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                flip={true}
                lookX={3}
                expression={
                  rubelTalking
                    ? "sad"
                    : localSec >= SEG33_START
                      ? "ashamed"
                      : "sad"
                }
                gesture={
                  rubelTalking
                    ? "plead"
                    : localSec >= SEG32_START && localSec <= SEG32_END
                      ? "armsOutPanic"
                      : "handOnHeart"
                }
                headTilt={localSec >= SEG33_START ? 10 : rubelSpeaking ? -5 : 4}
                bodyLean={rubelTalking ? 6 : 2}
                tears={localSec >= SEG33_START}
                mouthOpen={rubelMouth}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Atmospheric mood layers */}
      {isPhaseA && (
        <>
          <DustMotes count={14} color="#fef3c7" />
          <DramaticSpotlight
            xPct={48}
            yPct={48}
            color="rgba(254, 243, 199, 0.16)"
            darkness={0.42}
          />
          <CinematicVignette strength={0.32} />
        </>
      )}

      {isPhaseB && (
        <>
          <DustMotes count={12} color="#fde68a" />
          <CinematicVignette strength={0.34} />
        </>
      )}
    </AbsoluteFill>
  );
};
