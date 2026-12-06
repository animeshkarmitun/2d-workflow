import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  ChutuCharacter,
  KarimCharacter,
  MotiCharacter,
  groundYFor,
} from "../components/Cast";
import {
  PROJECT7_COORDINATES,
  SCENE_AMBIENT_MAP,
  WorkshopInteriorBackdrop,
} from "../components/Backdrops";
import {
  BrokenPotteryShards,
  PottersWheelWithVase,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SFX_TIMED_CUES,
  SHOT_TIMES,
  WORKSHOP_SIGN_TEXT,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s6Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) =>
  Math.max(0, Math.round((gSec - SCENE_START) * FPS));

const GROUND_Y = PROJECT7_COORDINATES.groundY;
const WHEEL_POS = PROJECT7_COORDINATES.workshopWheelPos;
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const WHEEL_SPIN_START_SEC =
  SFX_TIMED_CUES.find((c) => c.id === "s6-potters-wheel")?.startSec ?? 440.2;

const SCENE06_SHOTS: CameraShot[] = [
  // S91: Workshop establishing — Moti places plate of broken shards beside potter's wheel
  {
    startSec: toLocalSec(SHOT_TIMES.S91.startSec),
    endSec: toLocalSec(SHOT_TIMES.S91.endSec),
    fromZoom: 1.05,
    toZoom: 1.16,
    focusX: 860,
    focusY: 485,
  },
  // S92: Karim worriedly asks about 7 days left before Boishakhi fair
  {
    startSec: toLocalSec(SHOT_TIMES.S92.startSec),
    endSec: toLocalSec(SHOT_TIMES.S92.endSec),
    fromZoom: 1.56,
    toZoom: 1.68,
    focusX: 1265,
    focusY: 462,
  },
  // S93: Two-shot reaction across workshop — Karim worried, Moti & Chutu listening
  {
    startSec: toLocalSec(SHOT_TIMES.S93.startSec),
    endSec: toLocalSec(SHOT_TIMES.S93.endSec),
    fromZoom: 1.32,
    toZoom: 1.42,
    focusX: 1000,
    focusY: 472,
  },
  // S94: Moti smiling reassuringly ("যে মাটি একবার ভাইঙা যায়...")
  {
    startSec: toLocalSec(SHOT_TIMES.S94.startSec),
    endSec: toLocalSec(SHOT_TIMES.S94.endSec),
    fromZoom: 1.78,
    toZoom: 1.88,
    focusX: 635,
    focusY: 455,
  },
  // S95: Chutu wipes tears and stands tall with hope beside Moti
  {
    startSec: toLocalSec(SHOT_TIMES.S95.startSec),
    endSec: toLocalSec(SHOT_TIMES.S95.endSec),
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 745,
    focusY: 470,
  },
  // S96: Moti & Chutu crush/mix shards and begin spinning the wheel
  {
    startSec: toLocalSec(SHOT_TIMES.S96.startSec),
    endSec: toLocalSec(SHOT_TIMES.S96.endSec),
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 725,
    focusY: 485,
  },
  // S97: Tight wheel insert — mosaic clay spinning into Khoma Kolosh
  {
    startSec: toLocalSec(SHOT_TIMES.S97.startSec),
    endSec: toLocalSec(SHOT_TIMES.S97.endSec),
    fromZoom: 1.76,
    toZoom: 1.9,
    focusX: 720,
    focusY: 545,
  },
  // S98: Moti close-up declaring the motto while shaping rim
  {
    startSec: toLocalSec(SHOT_TIMES.S98.startSec),
    endSec: toLocalSec(SHOT_TIMES.S98.endSec),
    fromZoom: 1.72,
    toZoom: 1.82,
    focusX: 645,
    focusY: 458,
  },
  // S99: Clean workshop sign plaque framing over spinning Khoma Kolosh
  {
    startSec: toLocalSec(SHOT_TIMES.S99.startSec),
    endSec: toLocalSec(SHOT_TIMES.S99.endSec),
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 820,
    focusY: 472,
  },
  // S100: Karim clapping joyfully ("সাব্বাশ মতি! অসাধারণ!")
  {
    startSec: toLocalSec(SHOT_TIMES.S100.startSec),
    endSec: toLocalSec(SHOT_TIMES.S100.endSec),
    fromZoom: 1.68,
    toZoom: 1.8,
    focusX: 1265,
    focusY: 460,
  },
  // S101: Group medium shot — Karim promises 10,000 taka!
  {
    startSec: toLocalSec(SHOT_TIMES.S101.startSec),
    endSec: toLocalSec(SHOT_TIMES.S101.endSec),
    fromZoom: 1.3,
    toZoom: 1.4,
    focusX: 960,
    focusY: 475,
  },
  // S102: Tight close-up on ecstatic Chutu ("দশ হাজার টাকা?!")
  {
    startSec: toLocalSec(SHOT_TIMES.S102.startSec),
    endSec: toLocalSec(SHOT_TIMES.S102.endSec),
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 845,
    focusY: 456,
  },
  // S103: Two-shot Moti & Chutu beaming over future new roof
  {
    startSec: toLocalSec(SHOT_TIMES.S103.startSec),
    endSec: toLocalSec(SHOT_TIMES.S103.endSec),
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 745,
    focusY: 470,
  },
  // S104: Moti gives Chutu an affectionate pat on the head (~122px contact)
  {
    startSec: toLocalSec(SHOT_TIMES.S104.startSec),
    endSec: toLocalSec(SHOT_TIMES.S104.endSec),
    fromZoom: 1.66,
    toZoom: 1.76,
    focusX: 702,
    focusY: 464,
  },
  // S105: Joyful closing workshop shot — both spin the wheel fast
  {
    startSec: toLocalSec(SHOT_TIMES.S105.startSec),
    endSec: toLocalSec(SHOT_TIMES.S105.endSec),
    fromZoom: 1.42,
    toZoom: 1.24,
    focusX: 820,
    focusY: 485,
  },
];

function computeActiveZoom(sec: number): number {
  const active =
    SCENE06_SHOTS.find((s) => sec >= s.startSec && sec < s.endSec) ??
    SCENE06_SHOTS[SCENE06_SHOTS.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

const WorkshopSignPlaqueOverlay: React.FC<{ globalSec: number }> = ({
  globalSec,
}) => {
  const frame = useCurrentFrame();
  if (
    globalSec < SHOT_TIMES.S98.startSec ||
    globalSec >= SHOT_TIMES.S99.endSec
  ) {
    return null;
  }

  const enterFrame = Math.max(0, frame - toLocalFrame(SHOT_TIMES.S98.startSec));
  const pop = spring({
    frame: enterFrame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(
    globalSec,
    [SHOT_TIMES.S99.endSec - 0.35, SHOT_TIMES.S99.endSec],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const scale = interpolate(pop, [0, 1], [0.85, 1]);

  return (
    <div
      style={{
        position: "absolute",
        top: 66,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      <div
        style={{
          maxWidth: 1120,
          padding: "20px 44px",
          borderRadius: 18,
          backgroundColor: "rgba(120, 53, 15, 0.94)",
          border: "4.5px solid #0f172a",
          boxShadow: "0 16px 40px rgba(2, 6, 23, 0.55)",
          transform: `scale(${scale})`,
          opacity: Math.min(1, pop) * fadeOut,
        }}
      >
        <div
          style={{
            padding: "14px 28px",
            borderRadius: 12,
            backgroundColor: "#fef3c7",
            border: "2.5px solid #b45309",
            color: "#451a03",
            fontSize: 30,
            fontWeight: 700,
            lineHeight: 1.38,
            textAlign: "center",
            fontFamily: FONT_STACK,
          }}
        >
          “{WORKSHOP_SIGN_TEXT}”
        </div>
      </div>
    </div>
  );
};

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;
  const activeZoom = computeActiveZoom(localSec);

  const motiMouth = getCharacterMouth("moti", globalSec);
  const chutuMouth = getCharacterMouth("chutu", globalSec);
  const karimMouth = getCharacterMouth("karim", globalSec);

  const motiY = groundYFor("moti", GROUND_Y);
  const chutuY = groundYFor("chutu", GROUND_Y);
  const karimY = groundYFor("karim", GROUND_Y);

  const isBeforeCraft = globalSec < SHOT_TIMES.S96.startSec;
  const isCrafting =
    globalSec >= SHOT_TIMES.S96.startSec &&
    globalSec < SHOT_TIMES.S100.startSec;
  const isCelebration =
    globalSec >= SHOT_TIMES.S100.startSec &&
    globalSec < SHOT_TIMES.S104.startSec;
  const isHeadPat =
    globalSec >= SHOT_TIMES.S104.startSec &&
    globalSec < SHOT_TIMES.S105.startSec;
  const isFinalSpin = globalSec >= SHOT_TIMES.S105.startSec;

  const isWheelSpinning =
    globalSec >= WHEEL_SPIN_START_SEC || isCelebration || isHeadPat || isFinalSpin;
  const vaseProgress = isBeforeCraft
    ? 0.28
    : interpolate(
        globalSec,
        [SHOT_TIMES.S96.startSec, SHOT_TIMES.S100.startSec],
        [0.3, 0.96],
        {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      );

  const chutuHopY =
    globalSec >= SHOT_TIMES.S102.startSec &&
    globalSec < SHOT_TIMES.S104.startSec
      ? Math.abs(Math.sin(frame * 0.44)) * 12
      : 0;

  const patBounce = isHeadPat ? Math.sin(frame * 0.45) * 3 : 0;
  const karimClapBounce =
    globalSec >= SHOT_TIMES.S100.startSec &&
    globalSec < SHOT_TIMES.S102.startSec
      ? Math.abs(Math.sin(frame * 0.5)) * 7
      : 0;

  const chutuPopSquash = computeSquashStretch(
    frame,
    toLocalFrame(SHOT_TIMES.S102.startSec) + 2,
    FPS,
    0.12
  );

  // Character positions cleanly phased across beats
  const motiX = isHeadPat ? 640 : isCrafting || isFinalSpin ? 615 : 620;
  const chutuX = isHeadPat ? 754 : isCrafting || isFinalSpin ? 825 : 850;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE06_SHOTS} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <WorkshopInteriorBackdrop />

          {SCENE_AMBIENT_MAP.Scene6_WorkshopInterior.enableAmbient !== false && (
            <AmbientSceneLayer
              {...SCENE_AMBIENT_MAP.Scene6_WorkshopInterior}
              mood="hopeful"
              cameraZoom={activeZoom}
              fps={FPS}
            />
          )}

          {/* Potter's Wheel with Mosaic Khoma Kolosh in progress */}
          <PottersWheelWithVase
            x={WHEEL_POS.x}
            y={WHEEL_POS.y}
            spinning={isWheelSpinning}
            spinSpeed={isFinalSpin ? 24 : 15}
            khomaMode={true}
            showVase={!isBeforeCraft}
            vaseProgress={vaseProgress}
            potterHands={
              globalSec >= SHOT_TIMES.S97.startSec &&
              globalSec < SHOT_TIMES.S98.startSec
            }
          />

          {/* Plate of 20 Shards placed carefully beside wheel before mixing */}
          {isBeforeCraft && (
            <BrokenPotteryShards
              x={525}
              y={GROUND_Y}
              scale={0.92}
              onPlate={true}
            />
          )}

          {/* Phase 1 (S91–S95): Discussion — Karim worried, Moti confident, Chutu wipes tears */}
          {isBeforeCraft && (
            <g>
              <MotiCharacter
                x={motiX}
                y={motiY}
                lookX={3}
                expression={
                  globalSec < SHOT_TIMES.S94.startSec ? "gentle" : "relieved"
                }
                gesture={
                  globalSec < SHOT_TIMES.S94.startSec
                    ? "handOnHeart"
                    : "comfortReach"
                }
                bodyLean={4}
                mouthOpen={motiMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.28}
              />

              <ChutuCharacter
                x={chutuX}
                y={chutuY}
                lookX={globalSec < SHOT_TIMES.S94.startSec ? 3 : -3}
                barefoot={true}
                expression={
                  globalSec < SHOT_TIMES.S94.startSec
                    ? "sad"
                    : globalSec < SHOT_TIMES.S95.startSec
                      ? "gentle"
                      : "relieved"
                }
                gesture={
                  globalSec >= SHOT_TIMES.S94.startSec &&
                  globalSec < SHOT_TIMES.S95.startSec
                    ? "coverFace"
                    : globalSec < SHOT_TIMES.S94.startSec
                      ? "plead"
                      : "idle"
                }
                headTilt={globalSec < SHOT_TIMES.S94.startSec ? 6 : 0}
                tears={globalSec < SHOT_TIMES.S95.startSec}
                bodyLean={-2}
                rimLightColor="#fde047"
                rimLightOpacity={0.28}
              />

              <KarimCharacter
                x={1280}
                y={karimY}
                lookX={-3}
                expression={
                  globalSec < SHOT_TIMES.S94.startSec ? "sad" : "gentle"
                }
                gesture={
                  globalSec < SHOT_TIMES.S93.startSec
                    ? "waveOff"
                    : globalSec < SHOT_TIMES.S94.startSec
                      ? "plead"
                      : "idle"
                }
                sweatDrop={globalSec < SHOT_TIMES.S94.startSec}
                bodyLean={-3}
                mouthOpen={karimMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.24}
              />
            </g>
          )}

          {/* Phase 2 (S96–S99): Crushing shards into fresh clay & shaping Khoma Kolosh */}
          {isCrafting && (
            <g>
              <MotiCharacter
                x={motiX}
                y={motiY}
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                bodyLean={8}
                headTilt={6}
                mouthOpen={motiMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.34}
              />

              <ChutuCharacter
                x={chutuX}
                y={chutuY}
                lookX={-3}
                barefoot={true}
                expression="gentle"
                gesture="reachLeft"
                bodyLean={-8}
                headTilt={6}
                rimLightColor="#fde047"
                rimLightOpacity={0.34}
              />

              <KarimCharacter
                x={1280}
                y={karimY}
                lookX={-3}
                expression="gentle"
                gesture="handOnHeart"
                bodyLean={-2}
                rimLightColor="#fde047"
                rimLightOpacity={0.28}
              />
            </g>
          )}

          {/* Phase 3 (S100–S103): Karim claps & offers 10,000 taka; Chutu ecstatic */}
          {isCelebration && (
            <g>
              <MotiCharacter
                x={motiX}
                y={motiY}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                bodyLean={3}
                rimLightColor="#fde047"
                rimLightOpacity={0.34}
              />

              <ChutuCharacter
                x={chutuX}
                y={chutuY - chutuHopY}
                lookX={globalSec < SHOT_TIMES.S103.startSec ? 3 : -3}
                barefoot={true}
                expression="relieved"
                gesture={
                  globalSec >= SHOT_TIMES.S102.startSec
                    ? "armsOutPanic"
                    : "plead"
                }
                headTilt={-4}
                bodyLean={-3}
                squashX={chutuPopSquash.scaleX}
                squashY={chutuPopSquash.scaleY}
                mouthOpen={chutuMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.36}
              />

              <KarimCharacter
                x={1280}
                y={karimY - karimClapBounce}
                lookX={-3}
                expression="relieved"
                gesture={
                  globalSec < SHOT_TIMES.S101.startSec ? "plead" : "handOnHeart"
                }
                bodyLean={-4}
                mouthOpen={karimMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.34}
              />
            </g>
          )}

          {/* Phase 4 (S104): Moti gives Chutu an affectionate pat on the head (kneeling Chutu x=754) */}
          {isHeadPat && (
            <g>
              <MotiCharacter
                x={640}
                y={motiY}
                lookX={3}
                expression="gentle"
                gesture="waveOff"
                bodyLean={4}
                headTilt={Math.round(patBounce)}
                rimLightColor="#fde047"
                rimLightOpacity={0.38}
              />

              <ChutuCharacter
                x={754}
                y={chutuY}
                pose="kneel"
                lookX={-3}
                barefoot={true}
                expression="relieved"
                gesture="plead"
                headTilt={6 + patBounce * 0.6}
                bodyLean={4}
                rimLightColor="#fde047"
                rimLightOpacity={0.38}
              />

              <KarimCharacter
                x={1280}
                y={karimY}
                lookX={-3}
                expression="gentle"
                gesture="idle"
                rimLightColor="#fde047"
                rimLightOpacity={0.28}
              />
            </g>
          )}

          {/* Phase 5 (S105): Both joyfully spin the potter's wheel together */}
          {isFinalSpin && (
            <g>
              <MotiCharacter
                x={615}
                y={motiY}
                lookX={3}
                expression="relieved"
                gesture="comfortReach"
                bodyLean={7}
                rimLightColor="#fde047"
                rimLightOpacity={0.38}
              />

              <ChutuCharacter
                x={825}
                y={chutuY}
                lookX={-3}
                barefoot={true}
                expression="relieved"
                gesture="reachLeft"
                bodyLean={-7}
                headTilt={-4}
                rimLightColor="#fde047"
                rimLightOpacity={0.38}
              />

              <KarimCharacter
                x={1280}
                y={karimY}
                lookX={-3}
                expression="relieved"
                gesture="handOnHeart"
                bodyLean={-3}
                rimLightColor="#fde047"
                rimLightOpacity={0.32}
              />
            </g>
          )}
        </svg>

        <DustMotes count={26} color="#fef08a" />
      </CameraShotRig>

      {/* Subtle Warm Sun-Glow inside Workshop */}
      <FirelightPulse intensity={0.14} />

      {/* Crisp Workshop Sign Plaque Overlay in S98–S99 (cleanly above y=760) */}
      <WorkshopSignPlaqueOverlay globalSec={globalSec} />

      <CinematicVignette strength={0.22} />
    </AbsoluteFill>
  );
};
