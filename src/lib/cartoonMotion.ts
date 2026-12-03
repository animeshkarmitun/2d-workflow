import { Easing, interpolate, spring } from "remotion";

export const CARTOON_SPRINGS = {
  /** Quick expressive pop for props, gestures, and sudden turns */
  snappy: { damping: 12, stiffness: 210, mass: 0.7 },
  /** Heavy impact settle for slams, crate drops, and falls */
  heavyImpact: { damping: 14, stiffness: 160, mass: 1.2 },
  /** Slow emotional push / gentle kneeling or comforting motion */
  gentleEmotion: { damping: 20, stiffness: 85, mass: 1.0 },
  /** Cartoon overshoot pop-in for badges, speech inserts, and titles */
  popIn: { damping: 10, stiffness: 260, mass: 0.6 },
  /** Loose overlapping spring for trailing hair, cloth, and arm follow-through */
  followThrough: { damping: 7, stiffness: 140, mass: 0.85 },
} as const;

/**
 * Quantizes frame count to "twos" (12fps cadence inside 24fps) for classic 2D cartoon feel.
 */
export function onTwos(frame: number, enabled = true): number {
  return enabled ? Math.floor(frame / 2) * 2 : frame;
}

/**
 * Volume-preserving squash-and-stretch curve triggered at `impactFrame`.
 */
export function computeSquashStretch(
  frame: number,
  impactFrame: number,
  fps: number,
  amount = 0.14
): { scaleX: number; scaleY: number } {
  if (frame < impactFrame) return { scaleX: 1, scaleY: 1 };
  const s = spring({
    frame: frame - impactFrame,
    fps,
    config: CARTOON_SPRINGS.snappy,
  });
  // Peaks in squash right after impact, then settles smoothly back to 1
  const pulse = Math.sin(s * Math.PI) * (1 - s) * amount * 2.4;
  const scaleY = Math.max(0.75, 1 - pulse);
  const scaleX = 1 / scaleY;
  return {
    scaleX: Number(scaleX.toFixed(4)),
    scaleY: Number(scaleY.toFixed(4)),
  };
}

/**
 * Anticipation wind-up before `actionFrame` (crouch / lean back), followed by fast spring snap & settle.
 */
export function computeAnticipation(
  frame: number,
  actionFrame: number,
  fps: number,
  options: {
    windupFrames?: number;
    windupAmount?: number;
    squashAmount?: number;
  } = {}
): {
  offset: number;
  squashX: number;
  squashY: number;
  phase: "idle" | "windup" | "action" | "settle";
} {
  const windupFrames = options.windupFrames ?? 8;
  const windupAmount = options.windupAmount ?? 1;
  const squashAmount = options.squashAmount ?? 0.16;

  const windupStart = actionFrame - windupFrames;
  if (frame < windupStart) {
    return { offset: 0, squashX: 1, squashY: 1, phase: "idle" };
  }

  if (frame < actionFrame) {
    const progress = interpolate(frame, [windupStart, actionFrame], [0, 1], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const squashY = Math.max(0.75, 1 - progress * squashAmount);
    return {
      offset: Number((-progress * windupAmount).toFixed(4)),
      squashX: Number((1 / squashY).toFixed(4)),
      squashY: Number(squashY.toFixed(4)),
      phase: "windup",
    };
  }

  const s = spring({
    frame: frame - actionFrame,
    fps,
    config: CARTOON_SPRINGS.snappy,
  });
  const stretchPulse = Math.sin(Math.min(1, s) * Math.PI) * (1 - s) * squashAmount * 1.4;
  const squashY = Math.min(1.24, 1 + stretchPulse);
  return {
    offset: Number((s * windupAmount).toFixed(4)),
    squashX: Number((1 / squashY).toFixed(4)),
    squashY: Number(squashY.toFixed(4)),
    phase: s > 0.96 ? "settle" : "action",
  };
}

/**
 * Delayed overlapping spring response for loose secondary parts (hair, cloth, arms) after `triggerFrame`.
 */
export function computeFollowThrough(
  frame: number,
  triggerFrame: number,
  fps: number,
  options: {
    delayFrames?: number;
    amplitude?: number;
    damping?: number;
    stiffness?: number;
  } = {}
): number {
  const delayFrames = options.delayFrames ?? 3;
  const amplitude = options.amplitude ?? 1;
  const rel = frame - (triggerFrame + delayFrames);
  if (rel <= 0) return 0;

  const s = spring({
    frame: rel,
    fps,
    config: {
      damping: options.damping ?? CARTOON_SPRINGS.followThrough.damping,
      stiffness: options.stiffness ?? CARTOON_SPRINGS.followThrough.stiffness,
      mass: CARTOON_SPRINGS.followThrough.mass,
    },
  });
  // Decaying damped impulse wave that overshoots once and settles at 0
  const decay = Math.exp(-rel * 0.14);
  return Number((Math.sin(s * Math.PI * 1.6) * decay * amplitude).toFixed(4));
}

export interface KeyPose<T extends Record<string, number>> {
  frame: number;
  values: T;
  easing?: (t: number) => number;
}

/**
 * Pose-to-pose keyframe interpolator with per-segment easing (defaults to Easing.inOut(Easing.cubic)).
 */
export function interpolatePoses<T extends Record<string, number>>(
  frame: number,
  poses: KeyPose<T>[]
): T {
  if (poses.length === 0) {
    throw new Error("interpolatePoses requires at least one key pose.");
  }
  if (poses.length === 1 || frame <= poses[0].frame) {
    return { ...poses[0].values };
  }
  const last = poses[poses.length - 1];
  if (frame >= last.frame) {
    return { ...last.values };
  }

  let segIdx = 0;
  for (let i = 0; i < poses.length - 1; i++) {
    if (frame >= poses[i].frame && frame <= poses[i + 1].frame) {
      segIdx = i;
      break;
    }
  }

  const fromPose = poses[segIdx];
  const toPose = poses[segIdx + 1];
  const easing = toPose.easing ?? fromPose.easing ?? Easing.inOut(Easing.cubic);
  const t = interpolate(frame, [fromPose.frame, toPose.frame], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const out = {} as T;
  for (const key of Object.keys(fromPose.values) as Array<keyof T>) {
    const a = fromPose.values[key];
    const b = toPose.values[key] ?? a;
    out[key] = Number((a + (b - a) * t).toFixed(4)) as T[keyof T];
  }
  return out;
}

/**
 * Parabolic arc position for jumps, throws, and prop drops (t in 0..1).
 */
export function computeArcPosition(
  t: number,
  start: { x: number; y: number },
  end: { x: number; y: number },
  arcHeight: number
): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(1, t));
  const x = start.x + (end.x - start.x) * clamped;
  const linearY = start.y + (end.y - start.y) * clamped;
  // Parabola peaking at t = 0.5 with height `arcHeight`
  const parabola = 4 * clamped * (1 - clamped) * arcHeight;
  return {
    x: Number(x.toFixed(2)),
    y: Number((linearY - parabola).toFixed(2)),
  };
}
