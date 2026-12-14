import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

export interface ShakeEvent {
  startFrame: number;
  durationFrames: number;
  intensity: number;
}

export interface CameraState {
  zoom: number;
  panX: number;
  panY: number;
  rollDeg: number;
}

const CameraStateContext = React.createContext<CameraState>({
  zoom: 1,
  panX: 0,
  panY: 0,
  rollDeg: 0,
});

/**
 * Returns the active CameraRig transform values for parallax/DOF child layers.
 */
export const useCameraState = (): CameraState =>
  React.useContext(CameraStateContext);

export interface CameraRigProps {
  children: React.ReactNode;
  zoom?: number;
  panX?: number;
  panY?: number;
  rollDeg?: number;
  origin?: string;
  shakeEvents?: ShakeEvent[];
  handheldIntensity?: number;
}

export type CameraShotEasing = "outCubic" | "smooth" | "linear" | "snap";

export interface CameraShot {
  startSec: number;
  endSec: number;
  fromZoom?: number;
  toZoom?: number;
  fromPanX?: number;
  toPanX?: number;
  fromPanY?: number;
  toPanY?: number;
  fromRollDeg?: number;
  toRollDeg?: number;
  /** Optional target X (0..1920) to frame near screenTargetX when zoomed in */
  focusX?: number;
  /** Optional target Y (0..1080) to frame near screenTargetY (default 475) */
  focusY?: number;
  /** Screen X placement for focusX (default 960 center; use ~700 or ~1220 for rule-of-thirds look-room) */
  screenTargetX?: number;
  /** Screen Y placement for focusY (default 445) */
  screenTargetY?: number;
  /** Motion curve: outCubic (default), smooth (dolly), linear (pan/track), snap (crash-zoom) */
  easing?: CameraShotEasing;
  handheldIntensity?: number;
  shakeEvents?: ShakeEvent[];
}

/**
 * Computes safe clamped panX/panY so focusing on (targetX, targetY) at `zoom`
 * places the subject at (screenTargetX, screenTargetY) without exposing canvas borders.
 */
export function computeFocusPan(
  targetX: number,
  targetY: number,
  zoom: number,
  screenTargetY = 445,
  screenTargetX = 960
): { panX: number; panY: number } {
  const maxPanX = Math.max(0, 960 * (zoom - 1));
  const maxPanY = Math.max(0, 540 * (zoom - 1));
  const rawPanX = screenTargetX - 960 + (960 - targetX) * zoom;
  const rawPanY = screenTargetY - 540 + (540 - targetY) * zoom;
  return {
    panX: Math.max(-maxPanX, Math.min(maxPanX, rawPanX)),
    panY: Math.max(-maxPanY, Math.min(maxPanY, rawPanY)),
  };
}

function applyShotEasing(t: number, mode: CameraShotEasing): number {
  switch (mode) {
    case "linear":
      return t;
    case "smooth":
      return Easing.inOut(Easing.sin)(t);
    case "snap":
      return Easing.out(Easing.exp)(t);
    case "outCubic":
    default:
      return Easing.out(Easing.cubic)(t);
  }
}

/**
 * Wraps a 1920x1080 scene with smooth zoom/pan, Dutch tilt, organic handheld motion, and deterministic impact shake.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  children,
  zoom = 1,
  panX = 0,
  panY = 0,
  rollDeg = 0,
  origin = "center center",
  shakeEvents = [],
  handheldIntensity = 0,
}) => {
  const frame = useCurrentFrame();

  let shakeX =
    handheldIntensity > 0
      ? (Math.sin(frame * 0.23) * 0.72 + Math.sin(frame * 0.59) * 0.28) *
        handheldIntensity
      : 0;
  let shakeY =
    handheldIntensity > 0
      ? (Math.cos(frame * 0.29) * 0.72 + Math.cos(frame * 0.67) * 0.28) *
        handheldIntensity *
        0.6
      : 0;
  let shakeRot =
    handheldIntensity > 0
      ? (Math.sin(frame * 0.17) * 0.75 + Math.sin(frame * 0.43) * 0.25) *
        handheldIntensity *
        0.03
      : 0;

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

  const totalPanX = panX + shakeX;
  const totalPanY = panY + shakeY;
  const totalRoll = rollDeg + shakeRot;

  const cameraState = React.useMemo<CameraState>(
    () => ({
      zoom,
      panX: totalPanX,
      panY: totalPanY,
      rollDeg: totalRoll,
    }),
    [zoom, totalPanX, totalPanY, totalRoll]
  );

  return (
    <CameraStateContext.Provider value={cameraState}>
      <div
        style={{
          width: 1920,
          height: 1080,
          transform: `translate(${totalPanX}px, ${totalPanY}px) scale(${zoom}) rotate(${totalRoll}deg)`,
          transformOrigin: origin,
        }}
      >
        {children}
      </div>
    </CameraStateContext.Provider>
  );
};

/**
 * 2.5D multiplane parallax wrapper for SVG `<g>` layers inside `<CameraRig>` / `<CameraShotRig>`.
 * `depth < 1` (e.g. 0.35) moves slower for distant sky/trees (guaranteed border-safe for 0..1);
 * `depth = 1` is midground plane; `depth > 1` (e.g. 1.35) moves faster for foreground silhouettes.
 */
export const ParallaxLayer: React.FC<{
  depth?: number;
  blurPx?: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({ depth = 1, blurPx = 0, opacity, children }) => {
  const { zoom, panX, panY } = useCameraState();
  const safeZoom = Math.max(0.5, zoom);
  const offsetX = Number((((depth - 1) * panX) / safeZoom).toFixed(2));
  const offsetY = Number((((depth - 1) * panY) / safeZoom).toFixed(2));
  const filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(1)}px)` : undefined;

  return (
    <g
      transform={`translate(${offsetX}, ${offsetY})`}
      opacity={opacity}
      style={filter ? { filter } : undefined}
    >
      {children}
    </g>
  );
};

/**
 * Cuts cleanly between timed CameraShot cuts (wide, rule-of-thirds two-shot, snap crash-zoom, dolly push)
 * with selectable easing curves, optional Dutch tilt, and automatic border-safe framing.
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
  const eased = applyShotEasing(t, active.easing ?? "outCubic");

  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  const zoom = z0 + (z1 - z0) * eased;

  const r0 = active.fromRollDeg ?? 0;
  const r1 = active.toRollDeg ?? r0;
  const rollDeg = r0 + (r1 - r0) * eased;

  let panX = 0;
  let panY = 0;
  if (active.focusX !== undefined) {
    const focused = computeFocusPan(
      active.focusX,
      active.focusY ?? 475,
      zoom,
      active.screenTargetY ?? 445,
      active.screenTargetX ?? 960
    );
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
      rollDeg={rollDeg}
      handheldIntensity={active.handheldIntensity ?? 0}
      shakeEvents={[...shakeEvents, ...(active.shakeEvents ?? [])]}
    >
      {children}
    </CameraRig>
  );
};
