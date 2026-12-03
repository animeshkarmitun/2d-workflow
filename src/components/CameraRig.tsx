import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

export interface ShakeEvent {
  startFrame: number;
  durationFrames: number;
  intensity: number;
}

export interface CameraRigProps {
  children: React.ReactNode;
  zoom?: number;
  panX?: number;
  panY?: number;
  origin?: string;
  shakeEvents?: ShakeEvent[];
  handheldIntensity?: number;
}

export interface CameraShot {
  startSec: number;
  endSec: number;
  fromZoom?: number;
  toZoom?: number;
  fromPanX?: number;
  toPanX?: number;
  fromPanY?: number;
  toPanY?: number;
  /** Optional target X (0..1920) to frame near screen center when zoomed in */
  focusX?: number;
  /** Optional target Y (0..1080) to frame near upper-center (default 470) */
  focusY?: number;
  handheldIntensity?: number;
  shakeEvents?: ShakeEvent[];
}

/**
 * Computes safe clamped panX/panY so focusing on (targetX, targetY) at `zoom`
 * never exposes black borders outside the 1920x1080 canvas.
 */
export function computeFocusPan(
  targetX: number,
  targetY: number,
  zoom: number,
  screenTargetY = 445
): { panX: number; panY: number } {
  const maxPanX = Math.max(0, 960 * (zoom - 1));
  const maxPanY = Math.max(0, 540 * (zoom - 1));
  const rawPanX = (960 - targetX) * zoom;
  const rawPanY = screenTargetY - 540 + (540 - targetY) * zoom;
  return {
    panX: Math.max(-maxPanX, Math.min(maxPanX, rawPanX)),
    panY: Math.max(-maxPanY, Math.min(maxPanY, rawPanY)),
  };
}

/**
 * Wraps a 1920x1080 scene with smooth zoom/pan, optional handheld motion, and deterministic impact shake.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  children,
  zoom = 1,
  panX = 0,
  panY = 0,
  origin = "center center",
  shakeEvents = [],
  handheldIntensity = 0,
}) => {
  const frame = useCurrentFrame();

  let shakeX = handheldIntensity > 0 ? Math.sin(frame * 0.27) * handheldIntensity : 0;
  let shakeY = handheldIntensity > 0 ? Math.cos(frame * 0.34) * handheldIntensity * 0.6 : 0;
  let shakeRot = handheldIntensity > 0 ? Math.sin(frame * 0.19) * handheldIntensity * 0.03 : 0;

  for (const ev of shakeEvents) {
    const rel = frame - ev.startFrame;
    if (rel >= 0 && rel <= ev.durationFrames) {
      const decay = interpolate(rel, [0, ev.durationFrames], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      shakeX += Math.sin(rel * 2.7) * ev.intensity * decay;
      shakeY += Math.cos(rel * 3.3) * ev.intensity * 0.65 * decay;
      shakeRot += Math.sin(rel * 2.1) * ev.intensity * 0.04 * decay;
    }
  }

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        transform: `translate(${panX + shakeX}px, ${panY + shakeY}px) scale(${zoom}) rotate(${shakeRot}deg)`,
        transformOrigin: origin,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Cuts cleanly between timed CameraShot cuts (wide, reaction close-up, slow push, handheld action)
 * with smooth cubic easing and automatic border-safe framing.
 */
export const CameraShotRig: React.FC<{
  shots: CameraShot[];
  fps?: number;
  shakeEvents?: ShakeEvent[];
  children: React.ReactNode;
}> = ({ shots, fps = 24, shakeEvents = [], children }) => {
  const frame = useCurrentFrame();
  const sec = frame / fps;

  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ?? shots[shots.length - 1];

  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / duration));
  const eased = Easing.out(Easing.cubic)(t);

  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  const zoom = z0 + (z1 - z0) * eased;

  let panX = 0;
  let panY = 0;
  if (active.focusX !== undefined) {
    const focused = computeFocusPan(active.focusX, active.focusY ?? 475, zoom);
    panX = focused.panX;
    panY = focused.panY;
  } else {
    const px0 = active.fromPanX ?? 0;
    const px1 = active.toPanX ?? px0;
    const py0 = active.fromPanY ?? 0;
    const py1 = active.toPanY ?? py0;
    panX = px0 + (px1 - px0) * eased;
    panY = py0 + (py1 - py0) * eased;
  }

  return (
    <CameraRig
      zoom={zoom}
      panX={panX}
      panY={panY}
      handheldIntensity={active.handheldIntensity ?? 0}
      shakeEvents={[...shakeEvents, ...(active.shakeEvents ?? [])]}
    >
      {children}
    </CameraRig>
  );
};
