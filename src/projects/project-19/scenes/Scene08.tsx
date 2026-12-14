import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { AmbientSceneLayer, SteamWisps } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  OldHomesteadCourtyard,
  PROJECT19_AMBIENT,
  PROJECT19_COORDINATES,
  RubelSmallHut,
} from "../components/Backdrops";
import {
  Rafiq,
  Rahima,
  Rubel,
  Rupa,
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

const s8Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s8Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s8Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s8Start).toFixed(3));

// Mutually exclusive sub-phase boundaries aligned to exact shot cuts
const PHASE_B_START = localSecOf(SHOT_TIMES["S106"].startSec); // 27.735s
const PHASE_C_START = localSecOf(SHOT_TIMES["S108"].startSec); // 34.585s

const RAHIMA_TEARS_START = localSecOf(seg(57).startSec); // 46.8s

const SCENE8_SHOTS: CameraShot[] = [
  // Phase A (segs 52–54): Brothers negotiating on homestead veranda while Ma listens
  s8Shot("S099", { fromZoom: 1.02, toZoom: 1.12, focusX: 860, focusY: 465 }),
  s8Shot("S100", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 680,
    focusY: 460,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s8Shot("S101", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 420,
    focusY: 465,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s8Shot("S102", {
    fromZoom: 1.78,
    toZoom: 1.9,
    focusX: 930,
    focusY: 455,
    screenTargetX: 1160,
    easing: "smooth",
  }),
  s8Shot("S103", { fromZoom: 1.06, toZoom: 1.18, focusX: 940, focusY: 465 }),
  s8Shot("S104", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: 1180,
    focusY: 455,
    screenTargetX: 1200,
    easing: "smooth",
  }),
  s8Shot("S105", { fromZoom: 1.12, toZoom: 1.04, focusX: 780, focusY: 460 }),

  // Phase B (seg 55): Rubel brings fresh koi/carp fish to Rupa on hut porch
  s8Shot("S106", { fromZoom: 1.44, toZoom: 1.56, focusX: 890, focusY: 465 }),
  s8Shot("S107", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 810,
    focusY: 455,
    screenTargetX: 740,
    easing: "smooth",
  }),

  // Phase C (segs 56–57): Golden late-afternoon nostalgia in courtyard
  s8Shot("S108", { fromZoom: 1.02, toZoom: 1.12, focusX: 1020, focusY: 465 }),
  s8Shot("S109", { fromZoom: 1.46, toZoom: 1.58, focusX: 980, focusY: 475 }),
  s8Shot("S110", {
    fromZoom: 1.78,
    toZoom: 1.9,
    focusX: 860,
    focusY: 465,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s8Shot("S111", {
    fromZoom: 1.88,
    toZoom: 2.0,
    focusX: 860,
    focusY: 458,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s8Shot("S112", {
    fromZoom: 1.94,
    toZoom: 2.04,
    focusX: 860,
    focusY: 455,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s8Shot("S113", {
    fromZoom: 1.65,
    toZoom: 1.06,
    focusX: 960,
    focusY: 470,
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

export const Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s8Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE8_SHOTS, localSec);

  const rafiqMouth = getCharacterMouth("rafiq", globalSec);
  const sohelMouth = getCharacterMouth("sohel", globalSec);
  const rubelMouth = getCharacterMouth("rubel", globalSec);
  const rahimaMouth = getCharacterMouth("rahima", globalSec);
  const rupaMouth = getCharacterMouth("rupa", globalSec);

  const isPhaseA = localSec < PHASE_B_START;
  const isPhaseB = localSec >= PHASE_B_START && localSec < PHASE_C_START;
  const isPhaseC = localSec >= PHASE_C_START;

  const rafiqTalking = isSpeakerActive("rafiq", globalSec);
  const sohelTalking = isSpeakerActive("sohel", globalSec);
  const rubelTalking = isSpeakerActive("rubel", globalSec);
  const rahimaCrying = localSec >= RAHIMA_TEARS_START;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE8_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* PHASE A: Brothers negotiating on homestead veranda while Rahima listens (segs 52–54) */}
          {isPhaseA && (
            <g>
              <OldHomesteadCourtyard timeOfDay="sunny" />
              <AmbientSceneLayer
                setting={PROJECT19_AMBIENT.scene8.setting}
                mood={PROJECT19_AMBIENT.scene8.mood}
                wind={PROJECT19_AMBIENT.scene8.wind}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* Rahima seated cleanly on the veranda bench while listening */}
              <Rahima
                x={PROJECT19_COORDINATES.homesteadVerandaBenchPos.x}
                y={seatedYFor(
                  "rahima",
                  PROJECT19_COORDINATES.homesteadVerandaSeatY
                )}
                seated={true}
                seatedStyle="chair"
                lookX={3}
                expression="sad"
                gesture="handOnHeart"
                headTilt={4}
                bodyLean={2}
                mouthOpen={rahimaMouth}
                showShadow={false}
              />

              <Rafiq
                x={680}
                y={groundYFor("rafiq", PROJECT19_COORDINATES.groundY)}
                lookX={3}
                expression={rafiqTalking ? "angry" : "neutral"}
                gesture={rafiqTalking ? "waveOff" : "idle"}
                headTilt={4}
                bodyLean={-3}
                mouthOpen={rafiqMouth}
              />

              <Sohel
                x={930}
                y={groundYFor("sohel", PROJECT19_COORDINATES.groundY)}
                flip={rafiqTalking}
                lookX={rafiqTalking ? -3 : 3}
                expression="gentle"
                gesture={sohelTalking ? "plead" : "handOnHeart"}
                headTilt={-3}
                bodyLean={2}
                mouthOpen={sohelMouth}
              />

              <Rubel
                x={1180}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                flip={true}
                lookX={-3}
                expression="sad"
                gesture={rubelTalking ? "plead" : "idle"}
                headTilt={-4}
                bodyLean={4}
                mouthOpen={rubelMouth}
              />
            </g>
          )}

          {/* PHASE B: Rubel hands fresh fish to Rupa on porch (seg 55) */}
          {isPhaseB && (
            <g>
              <RubelSmallHut variant="porchAfternoon" />
              <SteamWisps
                x={PROJECT19_COORDINATES.rubelChulaPos.x}
                y={615}
              />

              <Rubel
                x={760}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                prop="carpFish"
                propHand="right"
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                headTilt={-3}
                bodyLean={4}
                mouthOpen={rubelMouth}
              />

              <Rupa
                x={1020}
                y={groundYFor("rupa", PROJECT19_COORDINATES.groundY)}
                flip={true}
                lookX={-3}
                expression="gentle"
                gesture="reachLeft"
                headTilt={-4}
                bodyLean={-3}
                mouthOpen={rupaMouth}
              />
            </g>
          )}

          {/* PHASE C: Golden afternoon yard — Rahima on stool watching sparrows & kite (segs 56–57) */}
          {isPhaseC && (
            <g>
              <OldHomesteadCourtyard
                timeOfDay="lateAfternoon"
                showStool={true}
                showKiteField={true}
              />
              <AmbientSceneLayer
                setting={PROJECT19_AMBIENT.scene8.setting}
                mood={PROJECT19_AMBIENT.scene8.mood}
                wind={PROJECT19_AMBIENT.scene8.wind}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              <Rahima
                x={PROJECT19_COORDINATES.homesteadCourtyardStoolPos.x}
                y={seatedYFor(
                  "rahima",
                  PROJECT19_COORDINATES.homesteadCourtyardStoolSeatY
                )}
                seated={true}
                seatedStyle="chair"
                shawlWrapped={true}
                lookX={3}
                expression={rahimaCrying ? "crying" : "gentle"}
                tears={rahimaCrying}
                gesture={rahimaCrying ? "handOnHeart" : "idle"}
                headTilt={rahimaCrying ? 5 : -4}
                bodyLean={rahimaCrying ? 3 : -2}
                mouthOpen={rahimaMouth}
                showShadow={false}
              />

              {/* Happy village sparrows hopping & pecking in warm afternoon yard */}
              <VillageSparrow
                x={1085}
                y={694}
                scale={1.05}
                flip={true}
                hopping={true}
              />
              <VillageSparrow
                x={1165}
                y={691}
                scale={0.95}
                pecking={true}
              />
              <VillageSparrow
                x={1245}
                y={695}
                scale={1.0}
                flip={true}
                hopping={true}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Atmospheric lighting overlays */}
      {isPhaseA && <CinematicVignette strength={0.2} />}

      {isPhaseB && (
        <>
          <DustMotes count={14} color="#fef3c7" />
          <CinematicVignette strength={0.22} />
        </>
      )}

      {isPhaseC && (
        <>
          <DustMotes count={22} color="#fde68a" />
          <CinematicVignette strength={0.28} />
        </>
      )}
    </AbsoluteFill>
  );
};
