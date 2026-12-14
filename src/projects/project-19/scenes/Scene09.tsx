import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  PuddleRipples,
  RainOverlay,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  OldHomesteadCourtyard,
  PROJECT19_AMBIENT,
  PROJECT19_COORDINATES,
} from "../components/Backdrops";
import {
  Mili,
  Rafiq,
  Rahima,
  Rubel,
  Rupa,
  Sohel,
  groundYFor,
  seatedYFor,
} from "../components/Cast";
import {
  END_CARD_TEXT,
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_TITLE,
  getCharacterMouth,
  seg,
} from "../storyData";

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const s9Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s9Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s9Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s9Start).toFixed(3));

// Mutually exclusive phase boundary aligned cleanly on S117 -> S118
const PHASE_B_START = localSecOf(SHOT_TIMES["S118"].startSec); // 17.565s
const SOHEL_APOLOGY_START = localSecOf(seg(61).startSec); // 26.91s
const RUBEL_HAPPY_START = localSecOf(seg(62).startSec); // 33.63s
const RAHIMA_HAPPY_START = localSecOf(seg(63).startSec); // 39.39s
const NARRATOR_MORAL_END = localSecOf(seg(64).endSec); // 56.85s
const END_CARD_START_SEC = NARRATOR_MORAL_END + 0.35; // 57.20s (~5s tail)

const SCENE9_SHOTS: CameraShot[] = [
  // Phase A (segs 58–59): Rainy leaking roof & Rafiq's shocked shame
  s9Shot("S114", { fromZoom: 1.02, toZoom: 1.12, focusX: 740, focusY: 465 }),
  s9Shot("S115", {
    fromZoom: 1.82,
    toZoom: 1.96,
    focusX: 1080,
    focusY: 455,
    screenTargetX: 1200,
    easing: "snap",
    fromRollDeg: -1.8,
    toRollDeg: 0,
  }),
  s9Shot("S116", { fromZoom: 1.46, toZoom: 1.56, focusX: 540, focusY: 470 }),
  s9Shot("S117", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: 640,
    focusY: 460,
    screenTargetX: 720,
    easing: "smooth",
  }),

  // Phase B (segs 60–64 + end tail): Repaired bright morning & family reunion
  s9Shot("S118", { fromZoom: 1.02, toZoom: 1.12, focusX: 900, focusY: 445 }),
  s9Shot("S119", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 625,
    focusY: 465,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s9Shot("S120", {
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 1145,
    focusY: 460,
    screenTargetX: 1200,
    easing: "smooth",
  }),
  s9Shot("S121", { fromZoom: 1.44, toZoom: 1.54, focusX: 960, focusY: 475 }),
  s9Shot("S122", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 1305,
    focusY: 460,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s9Shot("S123", { fromZoom: 1.5, toZoom: 1.62, focusX: 885, focusY: 495 }),
  s9Shot("S124", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 930,
    focusY: 490,
    screenTargetX: 1140,
    easing: "smooth",
  }),
  s9Shot("S125", {
    fromZoom: 1.45,
    toZoom: 1.12,
    focusX: 900,
    focusY: 475,
    easing: "smooth",
  }),
  s9Shot("S126", {
    fromZoom: 1.12,
    toZoom: 1.04,
    focusX: 900,
    focusY: 445,
    easing: "smooth",
  }),
  s9Shot("S127", {
    fromZoom: 1.0,
    toZoom: 1.06,
    focusX: 900,
    focusY: 460,
    easing: "smooth",
  }),
  s9Shot("S128", {
    fromZoom: 1.06,
    toZoom: 1.0,
    focusX: 900,
    focusY: 455,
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

export const Scene09: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s9Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE9_SHOTS, localSec);

  const rafiqMouth = getCharacterMouth("rafiq", globalSec);
  const rubelMouth = getCharacterMouth("rubel", globalSec);
  const sohelMouth = getCharacterMouth("sohel", globalSec);
  const rahimaMouth = getCharacterMouth("rahima", globalSec);
  const rupaMouth = getCharacterMouth("rupa", globalSec);
  const miliMouth = getCharacterMouth("mili", globalSec);

  const isPhaseA = localSec < PHASE_B_START;
  const isPhaseB = localSec >= PHASE_B_START;

  // Smooth dip-to-black / dawn transition across PHASE_B_START (17.21s -> 18.02s)
  const transitionCurtainOpacity =
    localSec >= PHASE_B_START - 0.35 && localSec <= PHASE_B_START + 0.45
      ? localSec < PHASE_B_START
        ? interpolate(
            localSec,
            [PHASE_B_START - 0.35, PHASE_B_START],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : interpolate(
            localSec,
            [PHASE_B_START, PHASE_B_START + 0.45],
            [1, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
      : 0;

  // End-Card fade during final 4.5s tail after seg 64 ends
  const endCardOpacity =
    localSec >= END_CARD_START_SEC
      ? interpolate(
          localSec,
          [END_CARD_START_SEC, END_CARD_START_SEC + 1.2],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  const endCardScale =
    localSec >= END_CARD_START_SEC
      ? interpolate(
          localSec,
          [END_CARD_START_SEC, END_CARD_START_SEC + 1.2],
          [0.95, 1],
          {
            easing: Easing.out(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }
        )
      : 0.95;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE9_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* PHASE A: Rainy leaking roof & Rafiq's realization (segs 58–59) */}
          {isPhaseA && (
            <g>
              <OldHomesteadCourtyard timeOfDay="rainyLeak" showLeakPot={true} />
              <PuddleRipples
                ripples={[
                  { cx: 820, cy: 718, rx: 64, ry: 12 },
                  { cx: 1210, cy: 714, rx: 52, ry: 10, phase: 0.4 },
                ]}
              />
              <AmbientSceneLayer
                setting={PROJECT19_AMBIENT.scene9Rain.setting}
                mood={PROJECT19_AMBIENT.scene9Rain.mood}
                wind={PROJECT19_AMBIENT.scene9Rain.wind}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* Rahima shivering on veranda bench */}
              <Rahima
                x={PROJECT19_COORDINATES.homesteadVerandaBenchPos.x}
                y={seatedYFor(
                  "rahima",
                  PROJECT19_COORDINATES.homesteadVerandaSeatY
                )}
                seated={true}
                seatedStyle="chair"
                shawlWrapped={true}
                tremble={true}
                lookX={3}
                expression="sick"
                gesture="cough"
                headTilt={6}
                bodyLean={5}
                mouthOpen={rahimaMouth}
                showShadow={false}
              />

              {/* Rubel wiping damp floor near earthen leak pot */}
              <Rubel
                x={640}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                prop="wetCloth"
                propHand="right"
                lookX={3}
                expression="sad"
                gesture="comfortReach"
                headTilt={4}
                bodyLean={9}
                mouthOpen={rubelMouth}
              />

              {/* Rafiq shocked & ashamed seeing leaking tin roof */}
              <Rafiq
                x={1080}
                y={groundYFor("rafiq", PROJECT19_COORDINATES.groundY)}
                flip={true}
                lookX={-3}
                expression="ashamed"
                gesture={localSec < 4.5 ? "handsOnHead" : "coverFace"}
                sweatDrop={true}
                headTilt={-4}
                bodyLean={-4}
                mouthOpen={rafiqMouth}
              />
            </g>
          )}

          {/* PHASE B: Repaired gleaming tin roof & united family morning (segs 60–64) */}
          {isPhaseB && (
            <g>
              <OldHomesteadCourtyard
                timeOfDay="repairedMorning"
                showMat={true}
              />
              <AmbientSceneLayer
                setting={PROJECT19_AMBIENT.scene9Morning.setting}
                mood={PROJECT19_AMBIENT.scene9Morning.mood}
                wind={PROJECT19_AMBIENT.scene9Morning.wind}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* Rupa carrying warm tea tray */}
              <Rupa
                x={420}
                y={groundYFor("rupa", PROJECT19_COORDINATES.groundY)}
                prop="teaTray"
                propHand="left"
                lookX={3}
                expression="relieved"
                gesture="idle"
                headTilt={-3}
                bodyLean={2}
                mouthOpen={rupaMouth}
              />

              {/* Rafiq remorseful at first, then gently relieved */}
              <Rafiq
                x={625}
                y={groundYFor("rafiq", PROJECT19_COORDINATES.groundY)}
                lookX={3}
                expression={
                  localSec < SOHEL_APOLOGY_START ? "ashamed" : "gentle"
                }
                gesture={
                  localSec < SOHEL_APOLOGY_START ? "plead" : "handOnHeart"
                }
                headTilt={localSec < SOHEL_APOLOGY_START ? 5 : -2}
                bodyLean={3}
                mouthOpen={rafiqMouth}
              />

              {/* Mili (x=845, red hair ribbon) leaning joyfully to hug Rahima (x=930) */}
              <Mili
                x={845}
                y={seatedYFor("mili", 678)}
                seated={true}
                seatedStyle="mat"
                hairRibbon={true}
                lookX={3}
                expression="relieved"
                gesture="hugRight"
                headTilt={-4}
                bodyLean={6}
                mouthOpen={miliMouth}
                showShadow={false}
              />

              {/* Rahima seated center on woven courtyard pati mat */}
              <Rahima
                x={930}
                y={seatedYFor("rahima", 678)}
                seated={true}
                seatedStyle="mat"
                shawlWrapped={false}
                lookX={-3}
                expression={
                  localSec >= RAHIMA_HAPPY_START ? "relieved" : "gentle"
                }
                gesture="hugLeft"
                headTilt={3}
                bodyLean={-4}
                mouthOpen={rahimaMouth}
                showShadow={false}
              />

              {/* Sohel with fruit & medicine bag */}
              <Sohel
                x={1145}
                y={groundYFor("sohel", PROJECT19_COORDINATES.groundY)}
                flip={true}
                prop="fruitBag"
                propHand="right"
                lookX={-3}
                expression={
                  localSec >= SOHEL_APOLOGY_START &&
                  localSec < RUBEL_HAPPY_START
                    ? "ashamed"
                    : "relieved"
                }
                gesture="handOnHeart"
                headTilt={-3}
                bodyLean={-2}
                mouthOpen={sohelMouth}
              />

              {/* Rubel smiling brightly beside his brothers */}
              <Rubel
                x={1305}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                flip={true}
                lookX={-3}
                expression="relieved"
                gesture="handOnHeart"
                headTilt={-5}
                bodyLean={-3}
                mouthOpen={rubelMouth}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Phase A rain & dramatic spotlight */}
      {isPhaseA && (
        <>
          <RainOverlay intensity={64} windAngleDeg={12} opacity={0.56} />
          <DramaticSpotlight
            xPct={48}
            yPct={48}
            color="rgba(186, 230, 253, 0.12)"
            darkness={0.44}
          />
          <CinematicVignette strength={0.34} />
        </>
      )}

      {/* Phase B golden morning dust motes & gentle vignette */}
      {isPhaseB && (
        <>
          <DustMotes count={22} color="#fef3c7" />
          <CinematicVignette strength={0.18} />
        </>
      )}

      {/* Clean chapter break dip between rainy night and repaired morning */}
      {transitionCurtainOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#020617",
            opacity: transitionCurtainOpacity,
            pointerEvents: "none",
            zIndex: 45,
          }}
        />
      )}

      {/* Refined End-Card Overlay during final 4.5s tail */}
      {endCardOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: "flex-end",
            alignItems: "center",
            paddingBottom: 92,
            pointerEvents: "none",
            opacity: endCardOpacity,
            fontFamily: FONT_STACK,
            zIndex: 46,
          }}
        >
          <div
            style={{
              maxWidth: 1240,
              padding: "28px 54px",
              borderRadius: 24,
              background:
                "linear-gradient(155deg, rgba(15, 23, 42, 0.88), rgba(2, 6, 23, 0.92))",
              border: "2.5px solid rgba(251, 191, 36, 0.72)",
              boxShadow: "0 20px 48px rgba(2, 6, 23, 0.6)",
              textAlign: "center",
              transform: `scale(${endCardScale})`,
            }}
          >
            <div
              style={{
                width: 120,
                height: 4,
                borderRadius: 99,
                backgroundColor: "#fbbf24",
                margin: "0 auto 18px auto",
              }}
            />
            <div
              style={{
                fontSize: 40,
                fontWeight: 700,
                color: "#fef3c7",
                lineHeight: 1.4,
              }}
            >
              {END_CARD_TEXT}
            </div>
            <div
              style={{
                marginTop: 14,
                fontSize: 22,
                fontWeight: 600,
                color: "#fde047",
                letterSpacing: "0.02em",
                opacity: 0.9,
              }}
            >
              {STORY_TITLE}
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
