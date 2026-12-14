import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer, SteamWisps } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  PROJECT19_AMBIENT,
  PROJECT19_COORDINATES,
  RubelSmallHut,
} from "../components/Backdrops";
import {
  Mili,
  Rahima,
  Rubel,
  Rupa,
  StoryProp,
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

const s6Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s6Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s6Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s6Start).toFixed(3));

// Exact mutually exclusive phase boundaries aligned to shot cuts
const PHASE_B_START_SEC = localSecOf(SHOT_TIMES.S073.startSec); // 21.305s
const PHASE_C_START_SEC = localSecOf(SHOT_TIMES.S079.startSec); // 45.155s

// Segment cue windows (scene-local seconds)
const SEG34_START = localSecOf(seg(34).startSec);
const SEG34_END = localSecOf(seg(34).endSec);
const SEG35_START = localSecOf(seg(35).startSec);
const SEG35_END = localSecOf(seg(35).endSec);
const SEG36_START = localSecOf(seg(36).startSec);
const SEG36_END = localSecOf(seg(36).endSec);
const SEG37_START = localSecOf(seg(37).startSec);
const SEG37_END = localSecOf(seg(37).endSec);
const SEG38_START = localSecOf(seg(38).startSec);
const SEG38_END = localSecOf(seg(38).endSec);
const SEG39_START = localSecOf(seg(39).startSec);
const SEG39_END = localSecOf(seg(39).endSec);
const SEG40_START = localSecOf(seg(40).startSec);
const SEG40_END = localSecOf(seg(40).endSec);
const SEG41_START = localSecOf(seg(41).startSec);

// Stage coordinates
const RUPA_CHULA_X = 630;
const MILI_PORCH_X = 820;
const RUBEL_PORCH_TARGET_X = 1080;
const RAHIMA_EDGE_SEAT_X = 1280;
const RAHIMA_STAND_X = 1260;
const RUBEL_HOLD_X = 1114; // 1260 - 1114 = 146px (~152 * 0.96 holdHand contact!)
const MILI_HUG_X = 1338; // 1338 - 1260 = 78px (~95 * 0.80 hugRight contact!)
const RUBEL_LONELY_X = 520;

const SCENE6_SHOTS: CameraShot[] = [
  // Phase A (segs 34..37): Rupa at chula, Mili asks about hair ribbon, Rubel returns tired
  s6Shot("S067", {
    fromZoom: 1.0,
    toZoom: 1.12,
    focusX: 860,
    focusY: 475,
    easing: "smooth",
  }),
  s6Shot("S068", {
    fromZoom: 1.48,
    toZoom: 1.60,
    focusX: 730,
    focusY: 500,
    easing: "outCubic",
  }),
  s6Shot("S069", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: RUBEL_PORCH_TARGET_X,
    focusY: 460,
    screenTargetX: 1200,
    easing: "outCubic",
  }),
  s6Shot("S070", {
    fromZoom: 1.44,
    toZoom: 1.56,
    focusX: 880,
    focusY: 475,
    easing: "outCubic",
  }),
  s6Shot("S071", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: MILI_PORCH_X,
    focusY: 505,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s6Shot("S072", {
    fromZoom: 1.50,
    toZoom: 1.62,
    focusX: 960,
    focusY: 485,
    easing: "outCubic",
  }),

  // Phase B (segs 38..41): Rubel spots Rahima with potala; Mili hugs her, Rubel guides her inside
  s6Shot("S073", {
    fromZoom: 1.42,
    toZoom: 1.56,
    focusX: 1180,
    focusY: 485,
    easing: "snap",
  }),
  s6Shot("S074", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: RAHIMA_EDGE_SEAT_X,
    focusY: 500,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s6Shot("S075", {
    fromZoom: 1.90,
    toZoom: 2.02,
    focusX: RAHIMA_EDGE_SEAT_X,
    focusY: 500,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s6Shot("S076", {
    fromZoom: 1.48,
    toZoom: 1.60,
    focusX: 1240,
    focusY: 485,
    easing: "outCubic",
  }),
  s6Shot("S077", {
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 1200,
    focusY: 480,
    easing: "smooth",
  }),
  s6Shot("S078", {
    fromZoom: 1.12,
    toZoom: 1.04,
    focusX: 1120,
    focusY: 475,
    easing: "smooth",
  }),

  // Phase C (seg 42): Rubel alone on dim porch staring at crumpled cash notes
  s6Shot("S079", {
    fromZoom: 1.44,
    toZoom: 1.62,
    focusX: RUBEL_LONELY_X,
    focusY: 475,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s6Shot("S080", {
    fromZoom: 1.82,
    toZoom: 1.98,
    focusX: RUBEL_LONELY_X,
    focusY: 465,
    screenTargetX: 700,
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

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE6_SHOTS, localSec);

  const isPhaseA = localSec < PHASE_B_START_SEC;
  const isPhaseB =
    localSec >= PHASE_B_START_SEC && localSec < PHASE_C_START_SEC;
  const isPhaseC = localSec >= PHASE_C_START_SEC;

  const rupaMouth = getCharacterMouth("rupa", globalSec);
  const rubelMouth = getCharacterMouth("rubel", globalSec);
  const miliMouth = getCharacterMouth("mili", globalSec);
  const rahimaMouth = getCharacterMouth("rahima", globalSec);

  const rupaSpeaking = isSpeakerActive("rupa", globalSec);
  const miliSpeaking = isSpeakerActive("mili", globalSec);

  // ---------------- Phase A: Rubel enters tiredly from right ----------------
  const rubelEnterT = interpolate(localSec, [0.2, 3.8], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rubelPhaseAX = 1320 + (RUBEL_PORCH_TARGET_X - 1320) * rubelEnterT;
  const rubelWalkingA = localSec >= 0.2 && localSec < 3.8;
  const rubelPromising = localSec >= SEG37_START && localSec <= SEG37_END;

  // ---------------- Phase B: Mili hugs Rahima; Rubel holds Rahima's hand ----------------
  const rahimaSeatedB = localSec < SEG40_START - 0.2;
  const miliRunT = interpolate(
    localSec,
    [SEG40_START - 0.6, SEG40_START + 1.0],
    [0, 1],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const miliPhaseBX = 860 + (MILI_HUG_X - 860) * miliRunT;
  const miliRunningB =
    localSec >= SEG40_START - 0.6 && localSec < SEG40_START + 1.0;

  const rubelStepT = interpolate(
    localSec,
    [SEG40_START + 0.2, SEG41_START - 0.1],
    [0, 1],
    {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const rubelPhaseBX = 1040 + (RUBEL_HOLD_X - 1040) * rubelStepT;
  const rubelHoldingHand = localSec >= SEG41_START;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE6_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* Shared Rural Hut Porch Backdrop + Ambient Life + Chula Steam */}
          <RubelSmallHut variant="porchAfternoon" />
          <AmbientSceneLayer
            setting={PROJECT19_AMBIENT.scene6.setting}
            mood={PROJECT19_AMBIENT.scene6.mood}
            wind={PROJECT19_AMBIENT.scene6.wind}
            wallY={PROJECT19_AMBIENT.scene6.wallY}
            groundY={PROJECT19_AMBIENT.scene6.groundY}
            lampPos={PROJECT19_AMBIENT.scene6.lampPos}
            fanPos={PROJECT19_AMBIENT.scene6.fanPos}
            steamPos={PROJECT19_AMBIENT.scene6.steamPos}
            cameraZoom={currentZoom}
            fps={FPS}
          />
          <SteamWisps
            x={545}
            y={600}
            opacity={currentZoom >= 1.65 ? 0.25 : 0.72}
          />

          {/* PHASE A: Rupa cooking, Mili asks for ribbon, Rubel enters */}
          {isPhaseA && (
            <g>
              <Rupa
                x={RUPA_CHULA_X}
                y={groundYFor("rupa", PROJECT19_COORDINATES.groundY)}
                pose="kneel"
                flip={false}
                lookX={3}
                expression={
                  localSec >= SEG34_START && localSec <= SEG34_END
                    ? "sad"
                    : "gentle"
                }
                gesture={rupaSpeaking ? "handOnHeart" : "idle"}
                headTilt={rupaSpeaking ? -4 : 4}
                mouthOpen={rupaMouth}
              />

              {/* Mili without hairRibbon since she asks why he didn't bring one */}
              <Mili
                x={MILI_PORCH_X}
                y={groundYFor("mili", PROJECT19_COORDINATES.groundY)}
                hairRibbon={false}
                flip={false}
                lookX={3}
                expression={
                  localSec >= SEG36_START && localSec <= SEG36_END
                    ? "sad"
                    : rubelPromising
                      ? "relieved"
                      : "neutral"
                }
                gesture={
                  miliSpeaking
                    ? "plead"
                    : rubelPromising
                      ? "handOnHeart"
                      : "idle"
                }
                headTilt={miliSpeaking ? -7 : 0}
                mouthOpen={miliMouth}
              />

              <Rubel
                x={rubelPhaseAX}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                flip={true}
                pose={rubelWalkingA ? "sideWalk" : "front"}
                walkPhase={rubelWalkingA ? frame * 0.34 : 0}
                sweaty={true}
                prop="medicineBottle"
                propHand="right"
                lookX={3}
                expression={
                  rubelPromising
                    ? "relieved"
                    : localSec >= SEG35_START && localSec <= SEG35_END
                      ? "gentle"
                      : "sad"
                }
                gesture={
                  rubelWalkingA
                    ? "idle"
                    : rubelPromising
                      ? "idle"
                      : "handOnHeart"
                }
                headTilt={rubelPromising ? 6 : 3}
                bodyLean={rubelWalkingA ? 4 : 2}
                mouthOpen={rubelMouth}
              />
            </g>
          )}

          {/* PHASE B: Rahima arrives with potala -> Mili hugs -> Rubel guides her inside */}
          {isPhaseB && (
            <g>
              {/* Small woven sitting bundle/mat under Rahima while seated at courtyard edge */}
              {rahimaSeatedB && (
                <ellipse
                  cx={RAHIMA_EDGE_SEAT_X}
                  cy={695}
                  rx={56}
                  ry={12}
                  fill="#a16207"
                  stroke="#0f172a"
                  strokeWidth={3.2}
                />
              )}

              <Rupa
                x={RUPA_CHULA_X}
                y={groundYFor("rupa", PROJECT19_COORDINATES.groundY)}
                flip={false}
                lookX={3}
                expression={rubelHoldingHand ? "gentle" : "sad"}
                gesture={rubelHoldingHand ? "handOnHeart" : "idle"}
              />

              {/* Rahima at courtyard edge: seated pale -> stands to hold Rubel's hand */}
              <Rahima
                x={rahimaSeatedB ? RAHIMA_EDGE_SEAT_X : RAHIMA_STAND_X}
                y={
                  rahimaSeatedB
                    ? seatedYFor("rahima", 662)
                    : groundYFor("rahima", PROJECT19_COORDINATES.groundY)
                }
                seated={rahimaSeatedB}
                seatedStyle="chair"
                flip={rahimaSeatedB}
                lookX={rahimaSeatedB ? 3 : -3}
                prop={rahimaSeatedB ? "potala" : "none"}
                propHand={rahimaSeatedB ? "left" : "right"}
                expression={rubelHoldingHand ? "relieved" : "sad"}
                gesture={
                  rubelHoldingHand
                    ? "holdHandLeft"
                    : localSec >= SEG39_START && localSec <= SEG39_END
                      ? "handOnHeart"
                      : "idle"
                }
                headTilt={rahimaSeatedB ? 8 : 4}
                tears={true}
                mouthOpen={rahimaMouth}
              />

              {/* Drop potala onto the yard once Rahima stands up */}
              {!rahimaSeatedB && <StoryProp name="potala" x={1255} y={690} />}

              {/* Rubel moves to Rahima's left side and holds her hand gently */}
              <Rubel
                x={rubelPhaseBX}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                flip={false}
                lookX={3}
                sweaty={true}
                expression={
                  localSec >= SEG38_START && localSec <= SEG38_END
                    ? "shocked"
                    : rubelHoldingHand
                      ? "relieved"
                      : "sad"
                }
                gesture={
                  rubelHoldingHand
                    ? "holdHandRight"
                    : localSec >= SEG38_START && localSec <= SEG38_END
                      ? "armsOutPanic"
                      : "plead"
                }
                headTilt={rubelHoldingHand ? 5 : -3}
                bodyLean={rubelHoldingHand ? 4 : 3}
                mouthOpen={rubelMouth}
              />

              {/* Mili runs up beside Rahima's right side & hugs grandma */}
              <Mili
                x={miliPhaseBX}
                y={groundYFor("mili", PROJECT19_COORDINATES.groundY)}
                hairRibbon={false}
                flip={true}
                pose={miliRunningB ? "sideRun" : "front"}
                walkPhase={miliRunningB ? frame * 0.45 : 0}
                lookX={3}
                expression={
                  localSec >= SEG40_START
                    ? "relieved"
                    : "shocked"
                }
                gesture={
                  miliRunningB
                    ? "idle"
                    : localSec >= SEG40_START
                      ? "hugRight"
                      : "idle"
                }
                mouthOpen={miliMouth}
              />
            </g>
          )}

          {/* PHASE C: Rubel alone on dim porch staring at crumpled cash notes (seg 42) */}
          {isPhaseC && (
            <g>
              <Rubel
                x={RUBEL_LONELY_X}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                flip={false}
                lookX={1}
                lookY={2}
                sweaty={true}
                prop="cashNotes"
                propHand="right"
                expression="sad"
                gesture="plead"
                headTilt={11}
                bodyLean={6}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Warm clay chula firelight & emotional lighting */}
      <FirelightPulse intensity={isPhaseC ? 0.16 : 0.14} />
      <DustMotes count={16} color={isPhaseC ? "#cbd5e1" : "#fde68a"} />

      {isPhaseC ? (
        <>
          <DramaticSpotlight
            xPct={30}
            yPct={54}
            color="rgba(251, 146, 60, 0.16)"
            darkness={0.58}
          />
          <CinematicVignette strength={0.40} />
        </>
      ) : (
        <CinematicVignette strength={0.26} />
      )}
    </AbsoluteFill>
  );
};
