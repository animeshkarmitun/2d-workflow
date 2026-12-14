import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  PROJECT10_AMBIENT_MAP,
  PROJECT10_COORDINATES,
  VillageBrickHomeBackdrop,
} from "../components/Backdrops";
import {
  MatiurCharacter,
  MemberCharacter,
  ShimulCharacter,
  SufiyaCharacter,
  groundYFor,
} from "../components/Cast";
import { SweetBoxProp, VillageCycleVanProp } from "../components/StoryProps";
import {
  FPS,
  GLOBAL_VOICE_SEGMENTS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s6Start;
const SCENE_END = SCENE_TIMES.s6End;
const GROUND_Y = PROJECT10_COORDINATES.groundY;

const seg = (idx: number) => GLOBAL_VOICE_SEGMENTS[idx];
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

interface ShotSpec {
  fromZoom: number;
  toZoom: number;
  focusX: number;
  focusY: number;
  handheldIntensity?: number;
  shakeEvents?: ShakeEvent[];
}

function buildSceneShots(
  resolveShotSpec: (globalMidSec: number, idx: number) => ShotSpec
): CameraShot[] {
  const keys = Object.keys(SHOT_TIMES).filter((k) => {
    const t = SHOT_TIMES[k];
    const mid = (t.startSec + t.endSec) / 2;
    return mid >= SCENE_START && mid <= SCENE_END;
  });

  return keys.map((key, idx) => {
    const span = SHOT_TIMES[key];
    const globalMid = (span.startSec + span.endSec) / 2;
    const spec = resolveShotSpec(globalMid, idx);
    return {
      startSec: Number((span.startSec - SCENE_START).toFixed(3)),
      endSec: Number((span.endSec - SCENE_START).toFixed(3)),
      fromZoom: spec.fromZoom,
      toZoom: spec.toZoom,
      focusX: spec.focusX,
      focusY: spec.focusY,
      handheldIntensity: spec.handheldIntensity,
      shakeEvents: spec.shakeEvents,
    };
  });
}

function computeActiveZoom(shots: CameraShot[], sec: number): number {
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

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const matiurMouth = getCharacterMouth("matiur", globalSec);
  const shimulMouth = getCharacterMouth("shimul", globalSec);
  const memberMouth = getCharacterMouth("member", globalSec);

  const matiurY = groundYFor("matiur", GROUND_Y);
  const shimulY = groundYFor("shimul", GROUND_Y);
  const memberY = groundYFor("member", GROUND_Y);
  const sufiyaY = groundYFor("sufiya", PROJECT10_COORDINATES.verandahFloorY);

  // Story beat timestamps (segs 58..65)
  const vanArriveEndSec = 556.0;
  const matiurWalkStartSec = seg(60).startSec; // ~572.07
  const matiurWalkEndSec = 576.8;
  const matiurSpeakStartSec = seg(61).startSec; // ~579.01
  const shimulStepStartSec = seg(62).startSec; // ~591.28
  const shimulStepEndSec = 595.4;
  const memberStunStartSec = seg(64).startSec; // ~609.99
  const hugStartSec = seg(65).startSec; // ~614.73
  const hugContactSec = 616.5;

  const hugContactFrame = toLocalFrame(hugContactSec);
  const vanScatterFrame = Math.round((556 - SCENE_START) * FPS);

  // Camera shots (<= 5.4s per shot)
  const shots = React.useMemo(
    () =>
      buildSceneShots((midSec, idx) => {
        // Seg 58..59: Cycle van rolls in & Member greets smugly with sweet box
        if (midSec < matiurWalkStartSec) {
          if (midSec < 556.5) {
            return { fromZoom: 1.02, toZoom: 1.12, focusX: 1120, focusY: 475 };
          }
          if (midSec < seg(59).startSec) {
            return { fromZoom: 1.44, toZoom: 1.56, focusX: 1470, focusY: 470 };
          }
          return idx % 2 === 0
            ? { fromZoom: 1.5, toZoom: 1.64, focusX: 1380, focusY: 460 }
            : { fromZoom: 1.15, toZoom: 1.28, focusX: 1120, focusY: 475 };
        }
        // Seg 60..61: Matiur walks slowly down, bows humbly & refuses sweets/bike
        if (midSec < shimulStepStartSec) {
          if (midSec < matiurSpeakStartSec) {
            return { fromZoom: 1.44, toZoom: 1.56, focusX: 920, focusY: 475 };
          }
          return idx % 2 === 0
            ? { fromZoom: 1.88, toZoom: 1.98, focusX: 1020, focusY: 445 }
            : { fromZoom: 1.48, toZoom: 1.6, focusX: 1220, focusY: 470 };
        }
        // Seg 62..64: Shimul wipes tears, steps beside Matiur, Member stunned
        if (midSec < hugStartSec) {
          if (midSec < seg(63).startSec) {
            return { fromZoom: 1.48, toZoom: 1.6, focusX: 1080, focusY: 465 };
          }
          if (midSec < memberStunStartSec) {
            return idx % 2 === 0
              ? { fromZoom: 1.86, toZoom: 1.96, focusX: 1140, focusY: 445 }
              : { fromZoom: 1.48, toZoom: 1.6, focusX: 1250, focusY: 465 };
          }
          return { fromZoom: 1.86, toZoom: 1.98, focusX: 1470, focusY: 445 };
        }
        // Seg 65: Emotional hug between Matiur & Shimul
        return {
          fromZoom: 1.54,
          toZoom: 1.72,
          focusX: 942,
          focusY: 465,
        };
      }),
    [hugStartSec, matiurSpeakStartSec, matiurWalkStartSec, memberStunStartSec, shimulStepStartSec]
  );

  const currentZoom = computeActiveZoom(shots, localSec);

  // Cycle van arrival from right (x=1960 -> 1620)
  const vanT = interpolate(
    globalSec,
    [SCENE_START, vanArriveEndSec],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const vanX = interpolate(vanT, [0, 1], [1960, 1620]);
  const vanWheelSpin = vanT < 1 ? (1 - vanT) * -1080 : 0;

  // Member entrance & pose
  const memberX = interpolate(
    globalSec,
    [555.0, 560.5],
    [1600, 1470],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const memberWalking = globalSec >= 555.0 && globalSec < 560.5;
  const memberWalkPhase = memberWalking ? frame * 0.34 : 0;
  const memberStunned = globalSec >= memberStunStartSec;
  const memberStopSq = computeSquashStretch(
    frame,
    toLocalFrame(560.5),
    FPS,
    0.1
  );
  const memberRecoilFollow = computeFollowThrough(
    frame,
    toLocalFrame(memberStunStartSec),
    FPS,
    { amplitude: 8 }
  );
  const memberGesture = memberStunned
    ? globalSec < hugStartSec
      ? "armsOutPanic"
      : "idle"
    : globalSec >= 560.5 && globalSec < shimulStepStartSec
      ? "comfortReach"
      : "plead";
  const sweetBoxPos = (() => {
    if (memberGesture === "comfortReach") {
      return { x: memberX - 114, y: memberY + 20, rot: 4 };
    }
    if (memberGesture === "plead") {
      return { x: memberX - 30, y: memberY + 19, rot: 2 };
    }
    if (memberGesture === "armsOutPanic") {
      return { x: memberX - 102, y: memberY + 39, rot: -14 };
    }
    return { x: memberX - 57, y: memberY + 68, rot: -6 };
  })();

  // Gentle emotion spring for hug convergence
  const hugProgress = spring({
    frame: Math.max(0, frame - toLocalFrame(hugStartSec)),
    fps: FPS,
    config: CARTOON_SPRINGS.gentleEmotion,
  });
  const hugSquash = computeSquashStretch(frame, hugContactFrame, FPS, 0.11);
  const hugFollow = computeFollowThrough(frame, hugContactFrame, FPS, {
    amplitude: 5,
  });

  // Matiur walk (760 -> 1020) then step to hug (1020 -> 895)
  const matiurWalkingDown =
    globalSec >= matiurWalkStartSec && globalSec < matiurWalkEndSec;
  const matiurWalkPhase = matiurWalkingDown ? frame * 0.32 : 0;
  const matiurMidX = interpolate(
    globalSec,
    [matiurWalkStartSec, matiurWalkEndSec],
    [760, 1020],
    {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const matiurX =
    globalSec < hugStartSec
      ? matiurMidX
      : interpolate(hugProgress, [0, 1], [1020, 895]);

  // Shimul step beside Matiur (960 -> 1140) then step to hug (1140 -> 990)
  const shimulWiping =
    globalSec >= shimulStepStartSec && globalSec < shimulStepStartSec + 1.4;
  const shimulWalking =
    globalSec >= shimulStepStartSec + 1.4 && globalSec < shimulStepEndSec;
  const shimulWalkPhase = shimulWalking ? frame * 0.35 : 0;
  const shimulMidX = interpolate(
    globalSec,
    [shimulStepStartSec + 1.4, shimulStepEndSec],
    [960, 1140],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const shimulX =
    globalSec < hugStartSec
      ? shimulMidX
      : interpolate(hugProgress, [0, 1], [1140, 990]);

  const isHugging = globalSec >= hugContactSec - 0.3;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <VillageBrickHomeBackdrop timeOfDay="lateAfternoon" />
          <AmbientSceneLayer
            setting={PROJECT10_AMBIENT_MAP.scene6.setting}
            mood={PROJECT10_AMBIENT_MAP.scene6.mood}
            wallY={PROJECT10_AMBIENT_MAP.scene6.wallY}
            groundY={PROJECT10_AMBIENT_MAP.scene6.groundY}
            lampPos={PROJECT10_AMBIENT_MAP.scene6.lampPos}
            steamPos={PROJECT10_AMBIENT_MAP.scene6.steamPos}
            fanPos={PROJECT10_AMBIENT_MAP.scene6.fanPos}
            scatterAtFrames={[vanScatterFrame]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Sufiya watching quietly from verandah doorway */}
          <SufiyaCharacter
            x={580}
            y={sufiyaY}
            lookX={3}
            expression={isHugging ? "crying" : "sad"}
            gesture={isHugging ? "handOnHeart" : "idle"}
            tears={isHugging}
            headTilt={isHugging ? -4 : 3}
            bodyLean={2}
          />

          {/* Cycle van parked on right courtyard edge */}
          <VillageCycleVanProp
            x={vanX}
            y={GROUND_Y}
            scale={1.0}
            flip={true}
            wheelSpinDeg={vanWheelSpin}
          />

          {/* Matiur Rahman */}
          <MatiurCharacter
            x={matiurX}
            y={matiurY}
            lookX={3}
            pose={matiurWalkingDown ? "sideWalk" : "front"}
            walkPhase={matiurWalkPhase}
            expression={
              isHugging
                ? "crying"
                : globalSec >= matiurSpeakStartSec
                  ? "sad"
                  : globalSec >= matiurWalkStartSec
                    ? "ashamed"
                    : "sad"
            }
            gesture={
              isHugging
                ? "hugRight"
                : globalSec >= matiurSpeakStartSec && globalSec < shimulStepStartSec
                  ? "waveOff"
                  : "idle"
            }
            tears={isHugging}
            headTilt={
              isHugging
                ? 6
                : globalSec >= matiurWalkStartSec && globalSec < shimulStepStartSec
                  ? 10
                  : 4
            }
            bodyLean={isHugging ? 6 : 2}
            squashX={isHugging ? hugSquash.scaleX : 1}
            squashY={isHugging ? hugSquash.scaleY : 1}
            followThroughLag={isHugging ? hugFollow : 0}
            mouthOpen={matiurMouth}
          />

          {/* Shimul (humble attire) */}
          <ShimulCharacter
            variant="humble"
            x={shimulX}
            y={shimulY}
            flip={isHugging}
            lookX={isHugging ? -3 : 3}
            pose={shimulWalking ? "sideWalk" : "front"}
            walkPhase={shimulWalkPhase}
            expression={
              isHugging
                ? "crying"
                : globalSec >= shimulStepStartSec + 1.4
                  ? "gentle"
                  : "sad"
            }
            gesture={
              isHugging
                ? "hugRight"
                : shimulWiping
                  ? "coverFace"
                  : globalSec >= shimulStepStartSec + 1.4
                    ? "handOnHeart"
                    : "idle"
            }
            tears={isHugging || shimulWiping}
            headTilt={isHugging ? 4 : -2}
            bodyLean={isHugging ? 6 : 0}
            squashX={isHugging ? hugSquash.scaleX : 1}
            squashY={isHugging ? hugSquash.scaleY : 1}
            followThroughLag={isHugging ? -hugFollow : 0}
            mouthOpen={shimulMouth}
          />

          {/* Village Member on right looking left */}
          <MemberCharacter
            x={memberX}
            y={memberY}
            flip
            lookX={-3}
            pose={memberWalking ? "sideWalk" : "front"}
            walkPhase={memberWalkPhase}
            expression={memberStunned ? "shocked" : "gentle"}
            gesture={memberGesture}
            bodyLean={memberStunned ? -5 : 3}
            headTilt={memberStunned ? -6 : 2}
            squashX={memberWalking ? 1 : memberStopSq.scaleX}
            squashY={memberWalking ? 1 : memberStopSq.scaleY}
            followThroughLag={memberStunned ? memberRecoilFollow : 0}
            mouthOpen={memberMouth}
          />

          {/* Sweet box held by Member */}
          {!memberWalking && (
            <SweetBoxProp
              x={sweetBoxPos.x}
              y={sweetBoxPos.y}
              scale={0.96}
              rot={sweetBoxPos.rot}
            />
          )}
        </svg>

        <DustMotes count={20} color="#fef08a" />
        <CinematicVignette strength={0.18} />
      </CameraShotRig>
    </AbsoluteFill>
  );
};
