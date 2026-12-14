import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer, WindLeaves } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  AMBIENT_CONFIG,
  ShalbonAerialFinaleBackdrop,
  ShalbonDayPlatformBackdrop,
} from "../components/Backdrops";
import {
  KajolCharacter,
  MatureShuvroCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s7Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s7Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s7Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s7Start).toFixed(3));

function getShotZoomAt(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / duration));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

// Key segment timings (relative to s7Start = 736.835s)
const SHUVRO_WIN_X = 330;
const SHUVRO_WIN_Y = 460;
const KAJOL_VISION_X = 535;
const KAJOL_VISION_Y = groundYFor("kajol", 692); // 521

const VISION_FADE_IN_START = localSecOf(seg(109).startSec - 0.8); // ~18.38s
const VISION_FADE_IN_END = localSecOf(seg(110).startSec + 1.5); // ~28.22s
const KAJOL_SPEAK_START = localSecOf(seg(111).startSec); // ~35.14s
const KAJOL_SPEAK_END = localSecOf(seg(111).endSec); // ~38.98s

const SHUVRO_WIPE_TEAR_START = localSecOf(seg(112).startSec); // ~39.53s
const SHUVRO_SMILE_START = localSecOf(seg(113).startSec); // ~45.90s
const SHUVRO_WHISPER_START = localSecOf(seg(114).startSec); // ~52.14s
const SHUVRO_WHISPER_END = localSecOf(seg(114).endSec); // ~57.34s

const VISION_DISSOLVE_START = localSecOf(seg(115).startSec); // ~57.99s
const VISION_DISSOLVE_END = localSecOf(seg(115).endSec - 0.2); // ~64.83s
const TRAIN_DEPART_START = localSecOf(seg(116).startSec); // ~65.58s

// Exact boundary between S216 (Phase A) and S217 (Phase B)
const PHASE_B_START_SEC = localSecOf(SHOT_TIMES["S217"].startSec); // 72.225s
const ENDCARD_FADE_START = localSecOf(seg(118).startSec + 1.2); // ~81.22s
const ENDCARD_FADE_END = localSecOf(seg(118).endSec - 0.5); // ~86.88s
const SCENE_TOTAL_SEC = localSecOf(SCENE_TIMES.s7End); // 102.165s

const SCENE7_SHOTS: CameraShot[] = [
  // Phase A (S198–S216): Crimson sunset over Shalbon, Kajol vision, tear & whisper, gentle departure
  s7Shot("S198", { fromZoom: 1.04, toZoom: 1.12, focusX: 960, focusY: 460 }),
  s7Shot("S199", { fromZoom: 1.12, toZoom: 1.22, focusX: 820, focusY: 515 }),
  s7Shot("S200", { fromZoom: 1.24, toZoom: 1.32, focusX: 1080, focusY: 500 }),
  s7Shot("S201", { fromZoom: 1.56, toZoom: 1.66, focusX: SHUVRO_WIN_X, focusY: 405 }),
  s7Shot("S202", { fromZoom: 1.52, toZoom: 1.6, focusX: 460, focusY: 445 }),
  s7Shot("S203", { fromZoom: 1.48, toZoom: 1.56, focusX: KAJOL_VISION_X, focusY: 460 }),
  s7Shot("S204", { fromZoom: 1.58, toZoom: 1.68, focusX: KAJOL_VISION_X, focusY: 450 }),
  s7Shot("S205", { fromZoom: 1.72, toZoom: 1.8, focusX: KAJOL_VISION_X, focusY: 440 }),
  s7Shot("S206", { fromZoom: 1.8, toZoom: 1.88, focusX: KAJOL_VISION_X, focusY: 438 }),
  s7Shot("S207", { fromZoom: 1.88, toZoom: 1.96, focusX: SHUVRO_WIN_X, focusY: 405 }),
  s7Shot("S208", { fromZoom: 1.92, toZoom: 1.98, focusX: SHUVRO_WIN_X, focusY: 405 }),
  s7Shot("S209", { fromZoom: 1.88, toZoom: 1.95, focusX: SHUVRO_WIN_X, focusY: 405 }),
  s7Shot("S210", { fromZoom: 1.54, toZoom: 1.62, focusX: 435, focusY: 440 }),
  s7Shot("S211", { fromZoom: 1.92, toZoom: 1.98, focusX: SHUVRO_WIN_X, focusY: 405 }),
  s7Shot("S212", { fromZoom: 1.9, toZoom: 1.84, focusX: SHUVRO_WIN_X, focusY: 410 }),
  s7Shot("S213", { fromZoom: 1.58, toZoom: 1.64, focusX: KAJOL_VISION_X, focusY: 455 }),
  s7Shot("S214", { fromZoom: 1.46, toZoom: 1.38, focusX: 480, focusY: 465 }),
  s7Shot("S215", { fromZoom: 1.32, toZoom: 1.22, focusX: 620, focusY: 475 }),
  s7Shot("S216", { fromZoom: 1.22, toZoom: 1.12, focusX: 780, focusY: 485 }),

  // Phase B (S217–S223): Aerial receding rails & calm golden end card
  s7Shot("S217", { fromZoom: 1.12, toZoom: 1.06, focusX: 920, focusY: 490 }),
  s7Shot("S218", { fromZoom: 1.06, toZoom: 1.0, focusX: 960, focusY: 470 }),
  s7Shot("S219", { fromZoom: 1.0, toZoom: 1.16, focusX: 760, focusY: 530 }),
  s7Shot("S220", { fromZoom: 1.08, toZoom: 1.04, focusX: 960, focusY: 445 }),
  s7Shot("S221", { fromZoom: 1.04, toZoom: 1.01, focusX: 960, focusY: 450 }),
  s7Shot("S222", { fromZoom: 1.01, toZoom: 1.0, focusX: 960, focusY: 460 }),
  s7Shot("S223", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 460 }),
];

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s7Start + localSec;
  const currentZoom = getShotZoomAt(SCENE7_SHOTS, localSec);

  const isPhaseA = localSec < PHASE_B_START_SEC;

  const kajolMouth = getCharacterMouth("kajol", globalSec);
  const matureShuvroMouth = getCharacterMouth("mature_shuvro", globalSec);

  // Phase A train glides forward peacefully at seg 116
  const phaseATrainX = interpolate(
    localSec,
    [TRAIN_DEPART_START, PHASE_B_START_SEC],
    [0, -460],
    {
      easing: Easing.in(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Kajol sunset apparition fade-in -> hold -> smooth dissolve into golden particles
  const visionFadeIn = interpolate(
    localSec,
    [VISION_FADE_IN_START, VISION_FADE_IN_END],
    [0, 0.86],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const visionFadeOut = interpolate(
    localSec,
    [VISION_DISSOLVE_START, VISION_DISSOLVE_END],
    [0.86, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const kajolVisionOpacity =
    localSec < VISION_DISSOLVE_START ? visionFadeIn : visionFadeOut;
  const showKajolVision = isPhaseA && kajolVisionOpacity > 0.01;
  const kajolFloatY = Math.sin(frame * 0.05) * 3.5;

  const dissolveRatio = interpolate(
    localSec,
    [VISION_DISSOLVE_START, VISION_DISSOLVE_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Mature Shuvro window expressions & tear-wipe beat
  const isWipingTear =
    localSec >= SHUVRO_WIPE_TEAR_START && localSec < SHUVRO_SMILE_START;
  const isSmilingPeacefully = localSec >= SHUVRO_SMILE_START;
  const isWhispering =
    localSec >= SHUVRO_WHISPER_START && localSec <= SHUVRO_WHISPER_END;

  // Phase B aerial train progress & calm golden end card
  const aerialTrainProgress = interpolate(
    localSec,
    [PHASE_B_START_SEC, ENDCARD_FADE_END],
    [0.14, 1.0],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const endCardOpacity = interpolate(
    localSec,
    [ENDCARD_FADE_START, ENDCARD_FADE_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Gentle fade to black over the final 1.5s
  const fadeToBlack = interpolate(
    localSec,
    [SCENE_TOTAL_SEC - 1.5, SCENE_TOTAL_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE7_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {isPhaseA ? (
            <g>
              <defs>
                {/* Clips Mature Shuvro cleanly inside the train's open window */}
                <clipPath id="p15S7WindowPeekClip">
                  <rect x={266} y={366} width={128} height={80} rx={4} />
                </clipPath>
              </defs>

              {/* 1. Crimson Sunset Shalbon Platform + Weathered Sign & Neem Shadow */}
              <ShalbonDayPlatformBackdrop
                timeOfDay="sunset"
                weathered={true}
                showTrain={true}
                trainX={phaseATrainX}
                windowShutterOpen={true}
                showNeemShadow={true}
                showBench={true}
              />

              {/* 2. Sunset Ambient Layer (auto-suppressed on close-ups) */}
              <AmbientSceneLayer
                {...AMBIENT_CONFIG.sunsetPlatform}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              {/* 3. Mature Shuvro visible inside the open train window behind steel bars */}
              <g transform={`translate(${phaseATrainX.toFixed(1)}, 0)`}>
                <g clipPath="url(#p15S7WindowPeekClip)">
                  <MatureShuvroCharacter
                    x={SHUVRO_WIN_X}
                    y={SHUVRO_WIN_Y}
                    scale={0.78}
                    seated={true}
                    showShadow={false}
                    facing="right"
                    lookX={3}
                    lookY={0}
                    expression={
                      isSmilingPeacefully
                        ? "relieved"
                        : isWipingTear
                          ? "sad"
                          : "gentle"
                    }
                    gesture={
                      isWipingTear || isSmilingPeacefully
                        ? "handOnHeart"
                        : "idle"
                    }
                    mouthOpen={isWhispering ? matureShuvroMouth : 0}
                    tears={
                      localSec >= SHUVRO_WIPE_TEAR_START &&
                      localSec < SHUVRO_SMILE_START + 1.2
                    }
                    headTilt={isWipingTear ? 5 : isSmilingPeacefully ? -3 : 0}
                    bodyLean={2}
                    rimLightColor="#fbbf24"
                    rimLightOpacity={0.58}
                  />
                </g>

                {/* Redraw vertical steel safety window bars over Shuvro */}
                {[296, 330, 364].map((bx) => (
                  <line
                    key={bx}
                    x1={bx}
                    y1={368}
                    x2={bx}
                    y2={444}
                    stroke="#334155"
                    strokeWidth={3.5}
                  />
                ))}
              </g>

              {/* 4. Kajol's Golden-Backlit Translucent Sunset Apparition */}
              {showKajolVision && (
                <g opacity={kajolVisionOpacity}>
                  <KajolCharacter
                    x={KAJOL_VISION_X}
                    y={KAJOL_VISION_Y + kajolFloatY}
                    facing="left"
                    lookX={3}
                    lookY={0}
                    isVision={true}
                    holdingDoll={true}
                    gesture="comfortReach"
                    expression="gentle"
                    mouthOpen={
                      localSec >= KAJOL_SPEAK_START &&
                      localSec <= KAJOL_SPEAK_END
                        ? kajolMouth
                        : 0
                    }
                    headTilt={-4}
                    bodyLean={3}
                    rimLightColor="#fde047"
                    rimLightOpacity={0.85}
                  />
                </g>
              )}

              {/* Golden wind particles drifting upward as Kajol's vision dissolves */}
              {localSec >= VISION_DISSOLVE_START &&
                localSec <= VISION_DISSOLVE_END + 1.5 && (
                  <g opacity={Math.sin(Math.min(1, dissolveRatio) * Math.PI)}>
                    {Array.from({ length: 14 }, (_, i) => {
                      const px =
                        KAJOL_VISION_X -
                        45 +
                        (i % 5) * 22 +
                        Math.sin(frame * 0.12 + i) * 14 +
                        dissolveRatio * (60 + (i % 3) * 25);
                      const py =
                        KAJOL_VISION_Y +
                        110 -
                        (i % 4) * 38 -
                        dissolveRatio * (85 + i * 7);
                      return (
                        <circle
                          key={i}
                          cx={px}
                          cy={py}
                          r={3 + (i % 3) * 1.4}
                          fill="#fef08a"
                          opacity={0.78}
                        />
                      );
                    })}
                  </g>
                )}

              {/* Swirling dry golden sal leaves across the sunset platform */}
              <WindLeaves
                count={18}
                color="#f59e0b"
                windStrength={0.72}
                opacity={0.82}
              />
            </g>
          ) : (
            /* Phase B: Aerial Receding Tracks & Calm Golden End Card */
            <ShalbonAerialFinaleBackdrop
              trainProgress={aerialTrainProgress}
              endCardOpacity={endCardOpacity}
            />
          )}
        </svg>
      </CameraShotRig>

      {/* Warm golden spotlight illuminating Kajol's sunset vision */}
      {showKajolVision && (
        <DramaticSpotlight
          xPct={30}
          yPct={47}
          color="rgba(253, 224, 71, 0.18)"
          darkness={0.28}
        />
      )}

      <DustMotes count={24} color="#fef08a" />
      <CinematicVignette strength={isPhaseA ? 0.32 : 0.42} />

      {/* Gentle final fade to black over the last 1.5s */}
      {fadeToBlack > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#020617",
            opacity: fadeToBlack,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
