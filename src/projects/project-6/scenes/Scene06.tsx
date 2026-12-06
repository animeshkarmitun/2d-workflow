import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { AmbientSceneLayer, SteamWisps } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CARTOON_SPRINGS } from "../../../lib/cartoonMotion";
import {
  AMBIENT_LOCATIONS,
  PROJECT6_COORDINATES,
  TeaStallBackdrop,
} from "../components/Backdrops";
import {
  DokandarCharacter,
  HabulCharacter,
  KalamCharacter,
  TomizCharacter,
  groundYFor,
} from "../components/Cast";
import { TeacupProp } from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s6Start;
const toLocalSec = (globalSec: number) =>
  Number((globalSec - SCENE_START).toFixed(3));
const toLocalFrame = (globalSec: number) =>
  Math.max(0, Math.round((globalSec - SCENE_START) * FPS));

const SCENE06_SHOTS: CameraShot[] = [
  // S135: Wide establishing shot of Union Parishad junction tea stall
  {
    startSec: toLocalSec(SHOT_TIMES.S135.startSec),
    endSec: toLocalSec(SHOT_TIMES.S135.endSec),
    fromZoom: 1.02,
    toZoom: 1.12,
    focusX: 960,
    focusY: 495,
  },
  // S136: Medium push-in onto Tomiz Shikdar's election poster
  {
    startSec: toLocalSec(SHOT_TIMES.S136.startSec),
    endSec: toLocalSec(SHOT_TIMES.S136.endSec),
    fromZoom: 1.5,
    toZoom: 1.66,
    focusX: 430,
    focusY: 400,
  },
  // S137: Tomiz slurping tea & boasting smugly
  {
    startSec: toLocalSec(SHOT_TIMES.S137.startSec),
    endSec: toLocalSec(SHOT_TIMES.S137.endSec),
    fromZoom: 1.62,
    toZoom: 1.74,
    focusX: 1265,
    focusY: 460,
  },
  // S138: Two-shot Tomiz waving pompously ("সব ধান আমার আড়তেই নামাইবা!")
  {
    startSec: toLocalSec(SHOT_TIMES.S138.startSec),
    endSec: toLocalSec(SHOT_TIMES.S138.endSec),
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 1110,
    focusY: 475,
  },
  // S139: Reaction close-up on Dokandar bursting into laughter
  {
    startSec: toLocalSec(SHOT_TIMES.S139.startSec),
    endSec: toLocalSec(SHOT_TIMES.S139.endSec),
    fromZoom: 1.7,
    toZoom: 1.82,
    focusX: 955,
    focusY: 455,
  },
  // S140: Two-shot Dokandar teasing Tomiz ("খবরই রাখেন না!")
  {
    startSec: toLocalSec(SHOT_TIMES.S140.startSec),
    endSec: toLocalSec(SHOT_TIMES.S140.endSec),
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 1115,
    focusY: 475,
  },
  // S141: Close-up on Tomiz frowning ("কেন? কী হইছে আবার?")
  {
    startSec: toLocalSec(SHOT_TIMES.S141.startSec),
    endSec: toLocalSec(SHOT_TIMES.S141.endSec),
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 1280,
    focusY: 450,
  },
  // S142: Close-up on Dokandar revealing Matobbor's ten-thousand brick highway
  {
    startSec: toLocalSec(SHOT_TIMES.S142.startSec),
    endSec: toLocalSec(SHOT_TIMES.S142.endSec),
    fromZoom: 1.66,
    toZoom: 1.78,
    focusX: 955,
    focusY: 455,
  },
  // S143: Two-shot as news hits Tomiz ("সব গাড়ি ওনার হাটেই ঢুকতাছে!")
  {
    startSec: toLocalSec(SHOT_TIMES.S143.startSec),
    endSec: toLocalSec(SHOT_TIMES.S143.endSec),
    fromZoom: 1.45,
    toZoom: 1.55,
    focusX: 1105,
    focusY: 475,
  },
  // S144: Tight close-up on Tomiz panicking ("অ্যাঁ?! কী কইলা?!")
  {
    startSec: toLocalSec(SHOT_TIMES.S144.startSec),
    endSec: toLocalSec(SHOT_TIMES.S144.endSec),
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 1280,
    focusY: 435,
  },
  // S145: Jaw-drop close-up — sunglasses BOING down to nose tip!
  {
    startSec: toLocalSec(SHOT_TIMES.S145.startSec),
    endSec: toLocalSec(SHOT_TIMES.S145.endSec),
    fromZoom: 1.88,
    toZoom: 1.98,
    focusX: 1280,
    focusY: 435,
  },
  // S146: Close-up holding Tomiz's dangling sunglasses on nose tip
  {
    startSec: toLocalSec(SHOT_TIMES.S146.startSec),
    endSec: toLocalSec(SHOT_TIMES.S146.endSec),
    fromZoom: 1.9,
    toZoom: 1.96,
    focusX: 1280,
    focusY: 435,
  },
  // S147: Pullback/pan left as Kalam & Habul stroll past chewing sweet paan
  {
    startSec: toLocalSec(SHOT_TIMES.S147.startSec),
    endSec: toLocalSec(SHOT_TIMES.S147.endSec),
    fromZoom: 1.24,
    toZoom: 1.32,
    focusX: 860,
    focusY: 485,
  },
  // S148: Kalam gives Tomiz a cheeky salute & sly wink
  {
    startSec: toLocalSec(SHOT_TIMES.S148.startSec),
    endSec: toLocalSec(SHOT_TIMES.S148.endSec),
    fromZoom: 1.48,
    toZoom: 1.6,
    focusX: 585,
    focusY: 470,
  },
  // S149: Habul & Kalam laughing joyfully ("উড়োজাহাজের বেগে হাটে গেলাম ভাই!")
  {
    startSec: toLocalSec(SHOT_TIMES.S149.startSec),
    endSec: toLocalSec(SHOT_TIMES.S149.endSec),
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 520,
    focusY: 470,
  },
];

function computeActiveZoom(localSec: number): number {
  const active =
    SCENE06_SHOTS.find(
      (s) => localSec >= s.startSec && localSec < s.endSec
    ) ?? SCENE06_SHOTS[SCENE06_SHOTS.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (localSec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;
  const activeZoom = computeActiveZoom(localSec);

  const tomizMouth = getCharacterMouth("tomiz", globalSec);
  const dokandarMouth = getCharacterMouth("dokandar", globalSec);
  const kalamMouth = getCharacterMouth("kalam", globalSec);
  const habulMouth = getCharacterMouth("habul", globalSec);

  // Beat flags across S135..S149
  const isTeaSipPhase = globalSec < SHOT_TIMES.S138.startSec;
  const isMidTalkPhase =
    globalSec >= SHOT_TIMES.S138.startSec &&
    globalSec < SHOT_TIMES.S144.startSec;
  const isShockPhase = globalSec >= SHOT_TIMES.S144.startSec;
  const isS139_143 =
    globalSec >= SHOT_TIMES.S139.startSec &&
    globalSec < SHOT_TIMES.S144.startSec;
  const isS141 =
    globalSec >= SHOT_TIMES.S141.startSec &&
    globalSec < SHOT_TIMES.S142.startSec;
  const isS144 =
    globalSec >= SHOT_TIMES.S144.startSec &&
    globalSec < SHOT_TIMES.S145.startSec;
  const isS144_145 =
    globalSec >= SHOT_TIMES.S144.startSec &&
    globalSec < SHOT_TIMES.S146.startSec;
  const isStrollPhase = globalSec >= SHOT_TIMES.S147.startSec;
  const isS147Walking =
    globalSec >= SHOT_TIMES.S147.startSec &&
    globalSec < SHOT_TIMES.S148.startSec;
  const isS148 =
    globalSec >= SHOT_TIMES.S148.startSec &&
    globalSec < SHOT_TIMES.S149.startSec;

  // Tomiz sunglasses spring-boing drop synced to S145 (`s6-sunglass-boing`)
  const sunglassDropFrame = toLocalFrame(SHOT_TIMES.S145.startSec) - 2;
  const sunglassSpring = spring({
    frame: Math.max(0, frame - sunglassDropFrame),
    fps: FPS,
    config: CARTOON_SPRINGS.followThrough,
  });
  const sunglassesOffsetY =
    frame >= sunglassDropFrame
      ? Number(Math.min(22, sunglassSpring * 20).toFixed(2))
      : 0;

  // Tomiz exact hand coordinates for TeacupProp when held in S135..S143
  const tomizX = 1280;
  const tomizY = groundYFor("tomiz", 695);
  const tomizBreath = Math.sin(frame * 0.09 + 59) * 1.6;
  const tomizHandOnHeartX = tomizX + 14;
  const tomizHandOnHeartY = tomizY + tomizBreath + 20;
  const tomizRightRestRad = (-12 * Math.PI) / 180;
  const tomizRestHandX = tomizX + (39 - Math.sin(tomizRightRestRad) * 77);
  const tomizRestHandY =
    tomizY + tomizBreath + (-10 + Math.cos(tomizRightRestRad) * 77) + 4;

  // Kalam & Habul strolling past in S147..S149
  const strollT = interpolate(
    globalSec,
    [SHOT_TIMES.S147.startSec, SHOT_TIMES.S148.startSec],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const habulX = 370 + strollT * 85; // 370 -> 455
  const kalamX = 500 + strollT * 85; // 500 -> 585

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0284c7",
      }}
    >
      <CameraShotRig shots={SCENE06_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <TeaStallBackdrop />

          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.Scene6_TeaStall}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Steaming kerosene stove kettle */}
          <SteamWisps
            x={PROJECT6_COORDINATES.teaStall.kettlePos.x}
            y={PROJECT6_COORDINATES.teaStall.kettlePos.y}
            scale={1.1}
            opacity={0.58}
          />

          {/* Spare steaming teacup on serving counter */}
          <TeacupProp x={765} y={558} scale={0.92} steam={true} variant="glass" />

          {/* Dokandar behind/beside counter laughing & spilling the news */}
          <DokandarCharacter
            x={955}
            y={groundYFor("dokandar", 695)}
            lookX={3}
            gamchaOnShoulder={true}
            expression={isS139_143 || isShockPhase ? "relieved" : "gentle"}
            gesture={
              isS139_143
                ? globalSec < SHOT_TIMES.S140.startSec
                  ? "armsOutPanic"
                  : "waveOff"
                : isShockPhase
                  ? "handOnHeart"
                  : "comfortReach"
            }
            headTilt={isS139_143 ? -5 : 2}
            mouthOpen={dokandarMouth}
            rimLightColor="#fde68a"
            rimLightOpacity={0.28}
          />

          {/* Tomiz Shikdar bragging then stunned as sunglasses drop down his nose */}
          <TomizCharacter
            x={tomizX}
            y={tomizY}
            sunglassesOffsetY={sunglassesOffsetY}
            lookX={-3}
            expression={
              isShockPhase
                ? "shocked"
                : isS141
                  ? "neutral"
                  : "relieved"
            }
            gesture={
              isTeaSipPhase
                ? "handOnHeart"
                : isMidTalkPhase
                  ? isS141
                    ? "plead"
                    : "reachLeft"
                  : isS144
                    ? "handsOnHead"
                    : "armsOutPanic"
            }
            headTilt={isS141 ? -6 : isShockPhase ? -8 : 0}
            bodyLean={isTeaSipPhase ? -2 : isShockPhase ? -4 : 2}
            sweatDrop={isShockPhase}
            tremble={isS144_145}
            mouthOpen={tomizMouth}
            rimLightColor="#fde68a"
            rimLightOpacity={0.28}
          />

          {/* Tomiz's teacup: held in hand during S135..S143, placed on bench during shock S144..S149 */}
          {isTeaSipPhase ? (
            <TeacupProp
              x={tomizHandOnHeartX}
              y={tomizHandOnHeartY}
              scale={0.88}
              steam={true}
              variant="ceramic"
            />
          ) : isMidTalkPhase ? (
            <TeacupProp
              x={tomizRestHandX}
              y={tomizRestHandY}
              scale={0.88}
              steam={true}
              variant="ceramic"
            />
          ) : (
            <TeacupProp
              x={1175}
              y={636}
              scale={0.9}
              steam={true}
              variant="ceramic"
            />
          )}

          {/* Kalam & Habul strolling past chewing sweet paan & teasing Tomiz (S147..S149) */}
          {isStrollPhase && (
            <g>
              <HabulCharacter
                x={habulX}
                y={groundYFor("habul", 695)}
                muddy={false}
                pose={isS147Walking ? "sideWalk" : "front"}
                walkPhase={isS147Walking ? frame * 0.3 : 0}
                lookX={3}
                expression="relieved"
                gesture={
                  isS147Walking
                    ? "idle"
                    : globalSec >= SHOT_TIMES.S149.startSec
                      ? "armsOutPanic"
                      : "handOnHeart"
                }
                headTilt={!isS147Walking ? -4 : 0}
                mouthOpen={habulMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.3}
              />

              <KalamCharacter
                x={kalamX}
                y={groundYFor("kalam", 695)}
                pose={isS147Walking ? "sideWalk" : "front"}
                walkPhase={isS147Walking ? frame * 0.3 + 0.9 : 0}
                lookX={3}
                wink={isS148}
                expression="gentle"
                gesture={
                  isS147Walking
                    ? "idle"
                    : globalSec >= SHOT_TIMES.S149.startSec
                      ? "comfortReach"
                      : "waveOff"
                }
                headTilt={-7}
                mouthOpen={kalamMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.3}
              />
            </g>
          )}
        </svg>

        <DustMotes count={18} color="#fef3c7" />
      </CameraShotRig>

      <CinematicVignette strength={0.22} />
    </div>
  );
};
