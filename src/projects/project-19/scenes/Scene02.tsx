import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
  RainOverlay,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { FlashbackTransition } from "../../../components/SceneTransition";
import {
  OldHomesteadCourtyard,
  PROJECT19_AMBIENT,
  PROJECT19_COORDINATES,
  PastTinRoomInterior,
} from "../components/Backdrops";
import {
  ChildRubel,
  CourtyardDuck,
  Mashi,
  Rafiq,
  RahimaYoung,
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

const s2Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s2Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s2Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s2Start).toFixed(3));

// Exact shot-aligned phase cut points (mutually exclusive -> zero ghosting)
const PHASE_B_START = Number(
  (SHOT_TIMES["S016"].startSec - SCENE_TIMES.s2Start).toFixed(3)
); // 16.615s (between seg 6 & seg 7)
const PHASE_C_START = Number(
  (SHOT_TIMES["S020"].startSec - SCENE_TIMES.s2Start).toFixed(3)
); // 29.95s (between seg 8 & seg 9)

const SEG6_START = localSecOf(seg(6).startSec);
const SEG8_START = localSecOf(seg(8).startSec);
const SEG10_START = localSecOf(seg(10).startSec);
const SEG11_START = localSecOf(seg(11).startSec);

// Phase A positions (reclining toward pillow at x=915, Rahima clear of water bowl at x=735)
const CHILD_RUBEL_X = 985;
const RAHIMA_KNEEL_X = 865;

// Phase B positions (veranda bench + teenage Rafiq with widened plate clearance)
const VERANDA_RAHIMA_X = 395;
const YOUNG_RAFIQ_X = 605;
const YOUNG_RAFIQ_HAND_X = 545;

// Phase C positions (sunny courtyard with ducks & Mashi)
const COURTYARD_RAHIMA_X = 960;
const MASHI_X = 1220;

const SCENE2_SHOTS: CameraShot[] = [
  // Phase A (S012..S015, segs 5..6): Rainy night PastTinRoomInterior
  s2Shot("S012", {
    fromZoom: 1.04,
    toZoom: 1.14,
    focusX: 900,
    focusY: 485,
    easing: "smooth",
  }),
  s2Shot("S013", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 915,
    focusY: 505,
    screenTargetX: 960,
    easing: "outCubic",
  }),
  s2Shot("S014", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: RAHIMA_KNEEL_X + 20,
    focusY: 485,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s2Shot("S015", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 930,
    focusY: 500,
    screenTargetX: 980,
    easing: "smooth",
  }),

  // Phase B (S016..S019, segs 7..8): Sunny morning veranda — rice & exam money
  s2Shot("S016", {
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 500,
    focusY: 485,
    screenTargetX: 900,
    easing: "outCubic",
  }),
  s2Shot("S017", {
    fromZoom: 1.8,
    toZoom: 1.9,
    focusX: YOUNG_RAFIQ_X,
    focusY: 495,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s2Shot("S018", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: VERANDA_RAHIMA_X,
    focusY: 475,
    screenTargetX: 740,
    easing: "smooth",
  }),
  s2Shot("S019", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 470,
    focusY: 490,
    screenTargetX: 960,
    easing: "outCubic",
  }),

  // Phase C (S020..S023, segs 9..11): Sunny courtyard harvest, Mashi & ducks
  s2Shot("S020", {
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 1090,
    focusY: 485,
    screenTargetX: 960,
    easing: "outCubic",
  }),
  s2Shot("S021", {
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: COURTYARD_RAHIMA_X,
    focusY: 470,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s2Shot("S022", {
    fromZoom: 1.24,
    toZoom: 1.12,
    focusX: 920,
    focusY: 510,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s2Shot("S023", {
    fromZoom: 1.74,
    toZoom: 1.92,
    focusX: COURTYARD_RAHIMA_X,
    focusY: 465,
    screenTargetX: 840,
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

const CutFadePulse: React.FC<{ cutSec: number; halfWindowFrames?: number }> = ({
  cutSec,
  halfWindowFrames = 4,
}) => {
  const frame = useCurrentFrame();
  const cutFrame = Math.round(cutSec * FPS);
  const rel = Math.abs(frame - cutFrame);
  if (rel > halfWindowFrames) return null;

  const opacity = interpolate(rel, [0, halfWindowFrames], [0.92, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#020617",
        opacity,
        pointerEvents: "none",
        zIndex: 42,
      }}
    />
  );
};

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;
  const totalFrames = Math.round(
    (SCENE_TIMES.s2End - SCENE_TIMES.s2Start) * FPS
  );
  const currentZoom = getCameraZoomAtFrame(SCENE2_SHOTS, localSec);

  const phase: "A" | "B" | "C" =
    localSec < PHASE_B_START ? "A" : localSec < PHASE_C_START ? "B" : "C";

  const childRubelMouth = getCharacterMouth("child_rubel", globalSec);
  const rahimaYoungMouth = getCharacterMouth("rahima_young", globalSec);
  const rafiqMouth = getCharacterMouth("rafiq", globalSec);
  const mashiMouth = getCharacterMouth("mashi", globalSec);

  const childRubelSpeaking = isSpeakerActive("child_rubel", globalSec);
  const rahimaYoungSpeaking = isSpeakerActive("rahima_young", globalSec);
  const mashiSpeaking = isSpeakerActive("mashi", globalSec);

  const childRubelMatY = seatedYFor(
    "child_rubel",
    PROJECT19_COORDINATES.pastMatSurfaceY
  );
  const verandaRahimaY = seatedYFor(
    "rahima_young",
    PROJECT19_COORDINATES.homesteadVerandaSeatY
  );
  const youngRafiqY = groundYFor(
    "rafiq",
    PROJECT19_COORDINATES.groundY,
    0.88
  );
  const courtyardRahimaY = groundYFor(
    "rahima_young",
    PROJECT19_COORDINATES.groundY
  );
  const mashiY = groundYFor("mashi", PROJECT19_COORDINATES.groundY);

  const inSeg6 = localSec >= SEG6_START;
  const handingExamMoney = localSec >= SEG8_START;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* PHASE A: Rainy night in old tin room (segs 5..6) */}
          {phase === "A" && (
            <g>
              <PastTinRoomInterior trunkOpen={false} />

              <ChildRubel
                x={CHILD_RUBEL_X}
                y={childRubelMatY}
                seated={true}
                seatedStyle="mat"
                feverFlush={true}
                foreheadCompress={true}
                flip={true}
                lookX={3}
                lookY={-1}
                tremble={childRubelSpeaking || !inSeg6}
                expression={inSeg6 ? "sad" : "sick"}
                gesture={childRubelSpeaking ? "handOnHeart" : "idle"}
                mouthOpen={childRubelMouth}
                headTilt={10}
                bodyLean={18}
                rimLightColor="#f59e0b"
                rimLightOpacity={0.26}
              />

              {/* Kneeling RahimaYoung gently reaching to Rubel's forehead, clear of water bowl (x=735) */}
              <RahimaYoung
                x={RAHIMA_KNEEL_X}
                y={510}
                pose="kneel"
                ghomta={false}
                floralSari={true}
                prop="none"
                flip={false}
                lookX={3}
                lookY={1}
                expression={rahimaYoungSpeaking ? "gentle" : "sad"}
                gesture="comfortReach"
                mouthOpen={rahimaYoungMouth}
                headTilt={7}
                bodyLean={4}
                rimLightColor="#f59e0b"
                rimLightOpacity={0.28}
              />
            </g>
          )}

          {/* PHASE B: Sunny morning veranda — simple rice & exam fee money (segs 7..8) */}
          {phase === "B" && (
            <g>
              <OldHomesteadCourtyard timeOfDay="sunny" />

              <AmbientSceneLayer
                {...PROJECT19_AMBIENT.scene2Morning}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* Red sari gift box resting empty/beside her on veranda bench */}
              <StoryProp name="redSariBox" x={300} y={604} scale={0.86} />

              <RahimaYoung
                x={VERANDA_RAHIMA_X}
                y={verandaRahimaY}
                seated={true}
                seatedStyle="chair"
                ghomta={true}
                floralSari={true}
                prop={handingExamMoney ? "cashNotes" : "ricePlate"}
                propHand={handingExamMoney ? "right" : "left"}
                flip={false}
                lookX={3}
                lookY={0}
                expression={handingExamMoney ? "relieved" : "gentle"}
                gesture={handingExamMoney ? "comfortReach" : "idle"}
                mouthOpen={rahimaYoungMouth}
                headTilt={handingExamMoney ? -4 : 3}
                bodyLean={handingExamMoney ? 4 : 0}
              />

              {/* Teenage/Young Rafiq standing beside veranda bench (no mustache/vest/receding hair) */}
              <Rafiq
                x={handingExamMoney ? YOUNG_RAFIQ_HAND_X : YOUNG_RAFIQ_X}
                y={youngRafiqY}
                scale={0.88}
                youngStudent={true}
                showVest={false}
                flip={true}
                lookX={3}
                lookY={1}
                expression={handingExamMoney ? "relieved" : "sad"}
                gesture="plead"
                mouthOpen={rafiqMouth}
                headTilt={handingExamMoney ? 4 : -4}
                bodyLean={handingExamMoney ? 4 : 2}
              />
            </g>
          )}

          {/* PHASE C: Sunny courtyard harvest, ducks & Mashi (segs 9..11) */}
          {phase === "C" && (
            <g>
              <OldHomesteadCourtyard timeOfDay="sunny" />

              <AmbientSceneLayer
                {...PROJECT19_AMBIENT.scene2Morning}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* Courtyard ducks pecking in the yard above y=780 */}
              <CourtyardDuck
                x={710}
                y={704}
                scale={0.94}
                pecking={frame % 72 < 46}
                waddlePhase={frame * 0.12}
              />
              <CourtyardDuck
                x={812}
                y={712}
                scale={0.86}
                flip={true}
                pecking={(frame + 24) % 72 < 42}
                waddlePhase={frame * 0.12 + 1.4}
              />

              <RahimaYoung
                x={COURTYARD_RAHIMA_X}
                y={courtyardRahimaY}
                ghomta={true}
                floralSari={true}
                flip={false}
                lookX={3}
                lookY={0}
                expression={
                  localSec >= SEG11_START
                    ? "relieved"
                    : localSec >= SEG10_START
                      ? "gentle"
                      : "gentle"
                }
                gesture={
                  localSec >= SEG11_START
                    ? "handOnHeart"
                    : rahimaYoungSpeaking
                      ? "comfortReach"
                      : "idle"
                }
                mouthOpen={rahimaYoungMouth}
                headTilt={localSec >= SEG10_START ? -4 : 2}
                bodyLean={rahimaYoungSpeaking ? 3 : 0}
              />

              <Mashi
                x={MASHI_X}
                y={mashiY}
                ghomta={false}
                prop="handFan"
                propHand="left"
                flip={true}
                lookX={3}
                lookY={0}
                expression={mashiSpeaking ? "sad" : "relieved"}
                gesture={mashiSpeaking ? "comfortReach" : "idle"}
                mouthOpen={mashiMouth}
                headTilt={mashiSpeaking ? -5 : 3}
                bodyLean={mashiSpeaking ? 3 : -1}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Sub-phase specific atmospheric overlays (mutually exclusive) */}
      {phase === "A" && (
        <>
          <RainOverlay intensity={36} windAngleDeg={12} opacity={0.26} />
          <FirelightPulse intensity={0.22} />
          <DustMotes count={14} color="#fef08a" />
          <CinematicVignette strength={0.38} />
        </>
      )}
      {phase !== "A" && (
        <>
          <DustMotes count={18} color="#fef9c3" />
          <CinematicVignette strength={0.18} />
        </>
      )}

      {/* Clean sub-phase transition curtains at cut points */}
      <FlashbackTransition startFrame={0} durationFrames={14} direction="toPast" />
      <CutFadePulse cutSec={PHASE_B_START} />
      <CutFadePulse cutSec={PHASE_C_START} />
      <FlashbackTransition
        startFrame={totalFrames - 12}
        durationFrames={12}
        direction="toPresent"
      />
    </AbsoluteFill>
  );
};
