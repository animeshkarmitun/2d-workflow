import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  PROJECT19_AMBIENT,
  PROJECT19_COORDINATES,
  RafiqHouseInterior,
  SohelDhakaLiving,
} from "../components/Backdrops";
import {
  Mitu,
  Rafiq,
  Rahima,
  Sohel,
  Sumi,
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

const s4Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s4Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s4Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s4Start).toFixed(3));

// Exact mutually exclusive sub-phase boundaries aligned to shot cuts
const PHASE_B_START_SEC = localSecOf(SHOT_TIMES.S046.startSec); // 25.405s (SohelDhakaLiving)
const PHASE_C_START_SEC = localSecOf(SHOT_TIMES.S050.startSec); // 41.570s (RahimaCornerRoom)

// Segment cue windows (scene-local seconds)
const SEG19_START = localSecOf(seg(19).startSec);
const SEG19_END = localSecOf(seg(19).endSec);
const SEG20_START = localSecOf(seg(20).startSec);
const SEG20_END = localSecOf(seg(20).endSec);
const SEG21_START = localSecOf(seg(21).startSec);
const SEG21_END = localSecOf(seg(21).endSec);
const SEG22_START = localSecOf(seg(22).startSec);
const SEG22_END = localSecOf(seg(22).endSec);
const SEG23_START = localSecOf(seg(23).startSec);
const SEG23_END = localSecOf(seg(23).endSec);
const SEG24_START = localSecOf(seg(24).startSec);
const SEG24_END = localSecOf(seg(24).endSec);

// Stage coordinates
const RAHIMA_DINING_X = 510;
const SUMI_DINING_X = PROJECT19_COORDINATES.rafiqChairLeftPos.x; // 710
const RAFIQ_DINING_X = 1220;
const SOHEL_DHAKA_X = PROJECT19_COORDINATES.dhakaSofaPos.x; // 780
const MITU_DHAKA_BASE_X = 1280;
const RAHIMA_CHOWKI_X = PROJECT19_COORDINATES.rahimaChowkiPos.x; // 960

const SCENE4_SHOTS: CameraShot[] = [
  // Phase A (segs 19..22): Rafiq dining room tension
  s4Shot("S038", {
    fromZoom: 1.0,
    toZoom: 1.12,
    focusX: 880,
    focusY: 470,
    easing: "smooth",
  }),
  s4Shot("S039", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: RAHIMA_DINING_X,
    focusY: 460,
    screenTargetX: 700,
    easing: "outCubic",
  }),
  s4Shot("S040", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 620,
    focusY: 470,
    screenTargetX: 960,
    easing: "outCubic",
  }),
  s4Shot("S041", {
    fromZoom: 1.85,
    toZoom: 1.98,
    focusX: SUMI_DINING_X,
    focusY: 455,
    screenTargetX: 1200,
    easing: "smooth",
  }),
  s4Shot("S042", {
    fromZoom: 1.80,
    toZoom: 1.92,
    focusX: RAHIMA_DINING_X,
    focusY: 460,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s4Shot("S043", {
    fromZoom: 1.44,
    toZoom: 1.55,
    focusX: 980,
    focusY: 465,
    screenTargetX: 960,
    easing: "outCubic",
  }),
  s4Shot("S044", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: RAFIQ_DINING_X,
    focusY: 450,
    screenTargetX: 1220,
    easing: "outCubic",
  }),
  s4Shot("S045", {
    fromZoom: 1.88,
    toZoom: 2.0,
    focusX: SUMI_DINING_X,
    focusY: 455,
    screenTargetX: 720,
    easing: "snap",
  }),

  // Phase B (segs 23..24): Sohel & Mitu Dhaka living room cut
  s4Shot("S046", {
    fromZoom: 1.04,
    toZoom: 1.14,
    focusX: 980,
    focusY: 470,
    easing: "smooth",
  }),
  s4Shot("S047", {
    fromZoom: 1.84,
    toZoom: 1.98,
    focusX: MITU_DHAKA_BASE_X,
    focusY: 455,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s4Shot("S048", {
    fromZoom: 1.45,
    toZoom: 1.56,
    focusX: 960,
    focusY: 470,
    screenTargetX: 960,
    easing: "outCubic",
  }),
  s4Shot("S049", {
    fromZoom: 1.86,
    toZoom: 1.96,
    focusX: SOHEL_DHAKA_X,
    focusY: 450,
    screenTargetX: 700,
    easing: "smooth",
  }),

  // Phase C (seg 25): Rahima eating quietly alone on chowki
  s4Shot("S050", {
    fromZoom: 1.12,
    toZoom: 1.46,
    focusX: RAHIMA_CHOWKI_X,
    focusY: 470,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s4Shot("S051", {
    fromZoom: 1.62,
    toZoom: 1.98,
    focusX: RAHIMA_CHOWKI_X,
    focusY: 455,
    screenTargetX: 960,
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

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE4_SHOTS, localSec);

  const isPhaseA = localSec < PHASE_B_START_SEC;
  const isPhaseB =
    localSec >= PHASE_B_START_SEC && localSec < PHASE_C_START_SEC;
  const isPhaseC = localSec >= PHASE_C_START_SEC;

  // Lip-sync & active speaker detection
  const rahimaMouth = getCharacterMouth("rahima", globalSec);
  const sumiMouth = getCharacterMouth("sumi", globalSec);
  const rafiqMouth = getCharacterMouth("rafiq", globalSec);
  const mituMouth = getCharacterMouth("mitu", globalSec);
  const sohelMouth = getCharacterMouth("sohel", globalSec);

  const rahimaSpeaking = isSpeakerActive("rahima", globalSec);
  const sumiSpeaking = isSpeakerActive("sumi", globalSec);
  const rafiqSpeaking = isSpeakerActive("rafiq", globalSec);
  const mituSpeaking = isSpeakerActive("mitu", globalSec);
  const sohelSpeaking = isSpeakerActive("sohel", globalSec);

  // ---------------- Phase A: Rafiq Dining Room Acting ----------------
  const sumiSnapping =
    (localSec >= SEG20_START && localSec <= SEG20_END) ||
    (localSec >= SEG22_START && localSec <= SEG22_END);
  const rafiqHushing = localSec >= SEG21_START && localSec <= SEG21_END;
  const rahimaAsking = localSec >= SEG19_START && localSec <= SEG19_END;

  // ---------------- Phase B: Sohel Dhaka Living Acting ----------------
  const mituPacing = localSec >= SEG23_START && localSec <= SEG23_END;
  const mituX = mituPacing
    ? MITU_DHAKA_BASE_X + Math.sin((localSec - SEG23_START) * 2.2) * 22
    : MITU_DHAKA_BASE_X;
  const sohelSighing = localSec >= SEG24_START && localSec <= SEG24_END;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* PHASE A: Rafiq's Dining Room (segs 19..22) */}
          {isPhaseA && (
            <g>
              <RafiqHouseInterior view="diningRoom" billsOnTable={true} />
              <AmbientSceneLayer
                setting={PROJECT19_AMBIENT.scene4Rafiq.setting}
                mood={PROJECT19_AMBIENT.scene4Rafiq.mood}
                wind={PROJECT19_AMBIENT.scene4Rafiq.wind}
                wallY={PROJECT19_AMBIENT.scene4Rafiq.wallY}
                groundY={PROJECT19_AMBIENT.scene4Rafiq.groundY}
                lampPos={PROJECT19_AMBIENT.scene4Rafiq.lampPos}
                fanPos={PROJECT19_AMBIENT.scene4Rafiq.fanPos}
                steamPos={PROJECT19_AMBIENT.scene4Rafiq.steamPos}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* Sumi seated at dining table counting bills & notebooks */}
              <Sumi
                x={SUMI_DINING_X}
                y={seatedYFor("sumi", PROJECT19_COORDINATES.rafiqChairSeatY)}
                seated={true}
                seatedStyle="chair"
                flip={sumiSnapping}
                lookX={sumiSnapping ? 3 : -1}
                lookY={sumiSnapping ? 0 : 2}
                expression={
                  sumiSnapping
                    ? "angry"
                    : rafiqHushing
                      ? "neutral"
                      : "angry"
                }
                gesture={
                  localSec >= SEG22_START && localSec <= SEG22_END
                    ? "waveOff"
                    : sumiSnapping
                      ? "armsOutPanic"
                      : "idle"
                }
                headTilt={sumiSpeaking ? -5 : 4}
                bodyLean={sumiSnapping ? 4 : -2}
                mouthOpen={sumiMouth}
              />

              {/* Rafiq right of table trying to hush Sumi */}
              <Rafiq
                x={RAFIQ_DINING_X}
                y={groundYFor("rafiq", PROJECT19_COORDINATES.groundY)}
                flip={true}
                lookX={3}
                expression={rafiqHushing ? "gentle" : "sad"}
                gesture={
                  rafiqHushing
                    ? "plead"
                    : sumiSnapping
                      ? "comfortReach"
                      : "idle"
                }
                headTilt={rafiqHushing ? 6 : 2}
                bodyLean={rafiqHushing ? 4 : 0}
                mouthOpen={rafiqMouth}
              />

              {/* Rahima standing near left holding tea cup, hesitating */}
              <Rahima
                x={RAHIMA_DINING_X}
                y={groundYFor("rahima", PROJECT19_COORDINATES.groundY)}
                flip={false}
                lookX={3}
                prop="teaCup"
                propHand="left"
                expression={
                  rahimaAsking
                    ? "sad"
                    : sumiSnapping
                      ? "scared"
                      : "sad"
                }
                gesture={
                  rahimaAsking
                    ? "handOnHeart"
                    : sumiSnapping
                      ? "idle"
                      : "handOnHeart"
                }
                headTilt={sumiSnapping ? 9 : rahimaSpeaking ? 4 : 6}
                bodyLean={rahimaAsking ? 3 : -2}
                mouthOpen={rahimaMouth}
              />
            </g>
          )}

          {/* PHASE B: Sohel's Dhaka Apartment (segs 23..24) */}
          {isPhaseB && (
            <g>
              <SohelDhakaLiving />

              {/* Sohel seated tiredly on Dhaka sofa */}
              <Sohel
                x={SOHEL_DHAKA_X}
                y={seatedYFor("sohel", PROJECT19_COORDINATES.dhakaSofaSeatY)}
                seated={true}
                seatedStyle="chair"
                tieLoose={true}
                flip={false}
                lookX={3}
                expression={sohelSighing ? "sad" : "ashamed"}
                gesture={sohelSighing ? "plead" : "handOnHeart"}
                headTilt={sohelSighing ? 4 : 9}
                bodyLean={sohelSighing ? 2 : -4}
                mouthOpen={sohelMouth}
              />

              {/* Mitu pacing right complaining with medicine bottle */}
              <Mitu
                x={mituX}
                y={groundYFor("mitu", PROJECT19_COORDINATES.groundY)}
                flip={true}
                lookX={3}
                prop="medicineBottle"
                propHand="left"
                pose={mituPacing ? "sideWalk" : "front"}
                walkPhase={mituPacing ? frame * 0.34 : 0}
                expression={mituPacing ? "angry" : "sad"}
                gesture={
                  mituSpeaking
                    ? localSec < SEG23_START + 4.5
                      ? "armsOutPanic"
                      : "waveOff"
                    : "idle"
                }
                headTilt={mituPacing ? -6 : 3}
                bodyLean={mituPacing ? 5 : 0}
                mouthOpen={mituMouth}
              />
            </g>
          )}

          {/* PHASE C: Rahima Alone in Dim Corner Room (seg 25) */}
          {isPhaseC && (
            <g>
              <RafiqHouseInterior view="rahimaCornerRoom" />
              <Rahima
                x={RAHIMA_CHOWKI_X}
                y={seatedYFor(
                  "rahima",
                  PROJECT19_COORDINATES.rahimaChowkiSeatY
                )}
                seated={true}
                seatedStyle="chair"
                flip={false}
                lookX={-2}
                lookY={2}
                prop="ricePlate"
                propHand="right"
                expression="sad"
                gesture="handOnHeart"
                headTilt={8}
                bodyLean={5}
                tears={true}
                mouthOpen={rahimaMouth}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Atmospheric mood overlays per sub-phase */}
      {isPhaseA && (
        <>
          <DustMotes count={14} color="#fef3c7" />
          <DramaticSpotlight
            xPct={42}
            yPct={52}
            color="rgba(254, 243, 199, 0.14)"
            darkness={0.34}
          />
          <CinematicVignette strength={0.28} />
        </>
      )}

      {isPhaseB && (
        <>
          <DramaticSpotlight
            xPct={58}
            yPct={44}
            color="rgba(254, 240, 138, 0.16)"
            darkness={0.38}
          />
          <CinematicVignette strength={0.26} />
        </>
      )}

      {isPhaseC && (
        <>
          <DustMotes count={16} color="#cbd5e1" />
          <DramaticSpotlight
            xPct={50}
            yPct={48}
            color="rgba(254, 243, 199, 0.18)"
            darkness={0.58}
          />
          <CinematicVignette strength={0.38} />
        </>
      )}
    </AbsoluteFill>
  );
};
