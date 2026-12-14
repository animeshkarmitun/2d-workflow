import { useCurrentFrame } from "remotion";

export type BespokeCharacterPose =
  | "threeQuarter"
  | "front"
  | "sideWalk"
  | "sideRun"
  | "seated"
  | "kneel";

export interface UseCharacterMotionOptions {
  x?: number;
  y?: number;
  scale?: number;
  /** Default facing direction of the bespoke SVG artwork (e.g. "right" means flipX=false faces right) */
  facing?: "left" | "right";
  flipX?: boolean;
  pose?: BespokeCharacterPose;
  mouthOpen?: number;
  walkPhase?: number;
  tremble?: boolean;
  headTilt?: number;
  bodyLean?: number;
  squashX?: number;
  squashY?: number;
  followThroughLag?: number;
  animateOnTwos?: boolean;
  blinkOffset?: number;
  /** Local Y coordinate of the character's feet baseline (0 when drawn feet-at-origin). */
  footAnchorY?: number;
}

export interface CharacterMotionState {
  frame: number;
  rootTransform: string;
  bodyTransform: string;
  headTransform: string;
  breathY: number;
  talkBobY: number;
  headRotation: number;
  hairLagDeg: number;
  bodyRotation: number;
  isBlinking: boolean;
  eyeScaleY: number;
  leftLegDeg: number;
  rightLegDeg: number;
  leftArmDeg: number;
  rightArmDeg: number;
  walkBounceY: number;
  shakeX: number;
  shakeY: number;
  mouthOpenNorm: number;
}

/**
 * Shared animation, lip-sync, blink, breathing, and walk-cycle hook for bespoke per-story
 * SVG characters in `src/projects/<id>/components/Cast.tsx`.
 * Contains zero visual templates so each story's cast has completely unique hand-crafted art.
 */
export function useCharacterMotion(
  opts: UseCharacterMotionOptions = {}
): CharacterMotionState {
  const rawFrame = useCurrentFrame();
  const {
    x = 0,
    y = 0,
    scale = 1,
    facing = "right",
    flipX,
    pose = "threeQuarter",
    mouthOpen = 0,
    walkPhase = 0,
    tremble = false,
    headTilt = 0,
    bodyLean = 0,
    squashX = 1,
    squashY = 1,
    followThroughLag = 0,
    animateOnTwos = false,
    blinkOffset = 12,
    footAnchorY = 0,
  } = opts;

  const frame = animateOnTwos ? Math.floor(rawFrame / 2) * 2 : rawFrame;
  const mouthOpenNorm = Math.max(0, Math.min(1, mouthOpen));

  // Blink cycle every ~105 frames
  const blinkCycle = (frame + blinkOffset) % 105;
  const isBlinking = blinkCycle >= 99 && blinkCycle <= 103;
  const eyeScaleY = isBlinking ? 0.1 : 1;

  // Breathing, speech bounce, and emotional tremble
  const breathY = Number((Math.sin(frame * 0.09 + blinkOffset) * 1.5).toFixed(2));
  const talkBobY = Number((-mouthOpenNorm * 3.0).toFixed(2));
  const shakeX = tremble ? Number((Math.sin(frame * 1.9) * 2.8).toFixed(2)) : 0;
  const shakeY = tremble ? Number((Math.cos(frame * 2.3) * 1.4).toFixed(2)) : 0;

  // Walk / Run kinematics
  const isMoving = pose === "sideWalk" || pose === "sideRun" || walkPhase !== 0;
  const isRun = pose === "sideRun";
  const strideAmp = isRun ? 36 : pose === "sideWalk" ? 26 : 18;
  const stride = isMoving ? Math.sin(walkPhase) * strideAmp : 0;
  const walkBounceY =
    pose === "sideWalk" || pose === "sideRun"
      ? Number((Math.abs(Math.cos(walkPhase)) * (isRun ? 7 : 4)).toFixed(2))
      : 0;

  const leftLegDeg = Number((-stride).toFixed(2));
  const rightLegDeg = Number(stride.toFixed(2));
  const armFactor = isRun ? 0.95 : 0.68;
  const leftArmDeg = Number((stride * armFactor).toFixed(2));
  const rightArmDeg = Number((-stride * armFactor).toFixed(2));

  const poseLean = isRun ? 13 : pose === "sideWalk" ? 5 : pose === "kneel" ? 6 : 0;
  const bodyRotation = Number((bodyLean + poseLean).toFixed(2));
  const headRotation = Number(
    (headTilt + mouthOpenNorm * 2.1 + followThroughLag * 0.55).toFixed(2)
  );
  const hairLagDeg = Number((followThroughLag - bodyRotation * 0.25).toFixed(2));

  const resolvedFlip = flipX ?? facing === "left";
  const sx = resolvedFlip ? -scale : scale;

  const rootTransform = `translate(${x + shakeX}, ${y - walkBounceY + shakeY}) scale(${sx}, ${scale}) translate(0, ${footAnchorY}) scale(${squashX}, ${squashY}) translate(0, ${-footAnchorY})`;
  const bodyTransform = `translate(0, ${breathY}) rotate(${bodyRotation})`;
  const headTransform = `translate(0, ${talkBobY}) rotate(${headRotation})`;

  return {
    frame,
    rootTransform,
    bodyTransform,
    headTransform,
    breathY,
    talkBobY,
    headRotation,
    hairLagDeg,
    bodyRotation,
    isBlinking,
    eyeScaleY,
    leftLegDeg,
    rightLegDeg,
    leftArmDeg,
    rightArmDeg,
    walkBounceY,
    shakeX,
    shakeY,
    mouthOpenNorm,
  };
}
