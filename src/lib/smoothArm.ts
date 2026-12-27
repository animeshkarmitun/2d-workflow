import { spring, useCurrentFrame } from "remotion";

export interface ArmJointPose {
  elbowX: number;
  elbowY: number;
  wristX: number;
  wristY: number;
  handRotate: number;
  /** Whether to draw the hand at the wrist (false when arm rests below desk/table). */
  showHand: boolean;
  handVariant?: "open" | "point";
}

export interface GestureKeyframe<G extends string = string> {
  startSec: number;
  gesture: G;
}

export interface SmoothArmResult {
  elbowX: number;
  elbowY: number;
  wristX: number;
  wristY: number;
  handRotate: number;
  handOpacity: number;
  handVariant: "open" | "point";
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Pure 2-bone arm-pose interpolator (shoulder-relative elbow -> wrist + hand angle).
 * Smoothly blends between timed gesture keyframes using spring easing (~12-16 frames)
 * plus slow, weighted organic sway — eliminating binary teleporting arms and syllable jitter.
 */
export function useSmoothArmPose<G extends string>(opts: {
  keyframes?: readonly GestureKeyframe<G>[];
  fallbackGesture: G;
  poses: Record<G, ArmJointPose>;
  timeSec: number;
  fps?: number;
  swayAmp?: number;
  swayPhaseOffset?: number;
}): SmoothArmResult {
  const frame = useCurrentFrame();
  const {
    keyframes,
    fallbackGesture,
    poses,
    timeSec,
    fps = 30,
    swayAmp = 4.5,
    swayPhaseOffset = 0,
  } = opts;

  let prevPose = poses[fallbackGesture];
  let currPose = poses[fallbackGesture];
  let blend = 1;

  if (keyframes && keyframes.length > 0) {
    let activeIdx = -1;
    for (let i = 0; i < keyframes.length; i++) {
      if (timeSec >= keyframes[i].startSec) {
        activeIdx = i;
      }
    }

    if (activeIdx === -1) {
      prevPose = poses[fallbackGesture];
      currPose = poses[fallbackGesture];
      blend = 1;
    } else {
      const currKf = keyframes[activeIdx];
      const prevKf = activeIdx > 0 ? keyframes[activeIdx - 1] : undefined;
      prevPose = prevKf ? poses[prevKf.gesture] : poses[fallbackGesture];
      currPose = poses[currKf.gesture];

      const elapsedFrames = Math.max(0, (timeSec - currKf.startSec) * fps);
      blend = spring({
        frame: elapsedFrames,
        fps,
        config: { damping: 16, stiffness: 125, mass: 0.9 },
      });
    }
  }

  // Slow weighted organic sway (decoupled from mouthOpen so hands never twitch per syllable)
  const isRaised = currPose.showHand || prevPose.showHand;
  const amp = isRaised ? swayAmp : swayAmp * 0.35;
  const swayX = Math.cos(frame * 0.052 + swayPhaseOffset) * amp * 0.55;
  const swayY = Math.sin(frame * 0.068 + swayPhaseOffset) * amp;
  const swayRot = Math.sin(frame * 0.068 + swayPhaseOffset) * (isRaised ? 2.8 : 0.8);

  const elbowX = Number((lerp(prevPose.elbowX, currPose.elbowX, blend) + swayX * 0.35).toFixed(2));
  const elbowY = Number((lerp(prevPose.elbowY, currPose.elbowY, blend) + swayY * 0.45).toFixed(2));
  const wristX = Number((lerp(prevPose.wristX, currPose.wristX, blend) + swayX).toFixed(2));
  const wristY = Number((lerp(prevPose.wristY, currPose.wristY, blend) + swayY).toFixed(2));
  const handRotate = Number((lerp(prevPose.handRotate, currPose.handRotate, blend) + swayRot).toFixed(2));

  const prevVis = prevPose.showHand ? 1 : 0;
  const currVis = currPose.showHand ? 1 : 0;
  const handOpacity = Number(Math.max(0, Math.min(1, lerp(prevVis, currVis, blend))).toFixed(3));

  const handVariant =
    blend >= 0.45
      ? (currPose.handVariant ?? "open")
      : (prevPose.handVariant ?? currPose.handVariant ?? "open");

  return {
    elbowX,
    elbowY,
    wristX,
    wristY,
    handRotate,
    handOpacity,
    handVariant,
  };
}
