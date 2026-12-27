import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

/**
 * Smooth dip-to-black curtain.
 * - `mode="scene"` (default): sits across a full scene (`fadeInFrames` at start 1->0, `fadeOutFrames` at end 0->1).
 * - `mode="bridge"`: sits centered across a scene cut (0->1 fadeOut, brief solid-black hold, 1->0 fadeIn)
 *   so the cut happens invisibly inside solid black with smooth sine easing.
 */
export const DipToBlack: React.FC<{
  totalFrames: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  color?: string;
  mode?: "scene" | "bridge";
}> = ({
  totalFrames,
  fadeInFrames = 0,
  fadeOutFrames = 0,
  color = "#020617",
  mode = "scene",
}) => {
  const frame = useCurrentFrame();
  let opacity = 0;

  if (mode === "bridge") {
    const outEnd = Math.max(0, Math.min(totalFrames, fadeOutFrames));
    const inStart = Math.max(outEnd, totalFrames - Math.max(0, fadeInFrames));
    if (outEnd > 0 && frame < outEnd) {
      const p = interpolate(frame, [0, outEnd], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      opacity = 0.5 - 0.5 * Math.cos(Math.PI * p);
    } else if (frame <= inStart) {
      opacity = 1;
    } else if (inStart < totalFrames) {
      const p = interpolate(frame, [inStart, totalFrames], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      opacity = 0.5 - 0.5 * Math.cos(Math.PI * p);
    }
  } else if (fadeInFrames > 0 && frame < fadeInFrames) {
    opacity = interpolate(frame, [0, fadeInFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (fadeOutFrames > 0 && frame > totalFrames - fadeOutFrames) {
    opacity = interpolate(
      frame,
      [totalFrames - fadeOutFrames, totalFrames],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
  }

  if (opacity <= 0.005) return null;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        opacity,
        pointerEvents: "none",
        zIndex: 45,
      }}
    />
  );
};

/**
 * Brief warm golden-sepia radial pulse for jumping between Hook (present) and Flashback (past).
 */
export const FlashbackTransition: React.FC<{
  startFrame?: number;
  durationFrames?: number;
  direction?: "toPast" | "toPresent";
}> = ({ startFrame = 0, durationFrames = 18, direction = "toPast" }) => {
  const frame = useCurrentFrame();
  const rel = frame - startFrame;
  if (rel < 0 || rel > durationFrames) return null;

  const mid = durationFrames * 0.4;
  const opacity = interpolate(
    rel,
    [0, mid, durationFrames],
    [0, 0.72, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const tint =
    direction === "toPast"
      ? "radial-gradient(circle at center, rgba(254, 240, 138, 0.52) 0%, rgba(180, 83, 9, 0.45) 75%, rgba(15, 23, 42, 0.7) 100%)"
      : "radial-gradient(circle at center, rgba(226, 232, 240, 0.65) 0%, rgba(30, 41, 59, 0.55) 85%, rgba(2, 6, 23, 0.8) 100%)";

  return (
    <AbsoluteFill
      style={{
        background: tint,
        opacity,
        pointerEvents: "none",
        zIndex: 44,
      }}
    />
  );
};

/**
 * Crisp 4-8 frame impact flash on loud physical hits (shutter slam, paper tear, shock beat).
 */
export const ImpactFlash: React.FC<{
  startFrame: number;
  durationFrames?: number;
  color?: string;
  peakOpacity?: number;
}> = ({
  startFrame,
  durationFrames = 6,
  color = "#fef2f2",
  peakOpacity = 0.58,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - startFrame;
  if (rel < 0 || rel > durationFrames) return null;

  const opacity = interpolate(
    rel,
    [0, 1, durationFrames],
    [peakOpacity, peakOpacity * 0.85, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        opacity,
        pointerEvents: "none",
        zIndex: 44,
      }}
    />
  );
};
