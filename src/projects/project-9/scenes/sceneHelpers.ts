import { Easing } from "remotion";
import type { CameraShot, ShakeEvent } from "../../../components/CameraRig";
import { GLOBAL_VOICE_SEGMENTS, SHOT_TIMES } from "../storyData";

export interface ShotSpec {
  fromZoom: number;
  toZoom: number;
  focusX: number;
  focusY: number;
  handheldIntensity?: number;
  shakeEvents?: ShakeEvent[];
}

export function computeActiveZoom(shots: CameraShot[], sec: number): number {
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

/**
 * Returns global seconds for voice segment `idx` (0..96).
 */
export const seg = (idx: number) => GLOBAL_VOICE_SEGMENTS[idx];

/**
 * True if globalSec falls inside voice segment `idx` (with optional padding).
 */
export const isSegActive = (idx: number, globalSec: number, pad = 0.08): boolean => {
  const s = GLOBAL_VOICE_SEGMENTS[idx];
  return Boolean(s && globalSec >= s.startSec - pad && globalSec <= s.endSec + pad);
};

/**
 * True if globalSec falls between the start of `startIdx` and end of `endIdx`.
 */
export const inSegRange = (
  startIdx: number,
  endIdx: number,
  globalSec: number
): boolean => {
  const a = GLOBAL_VOICE_SEGMENTS[startIdx];
  const b = GLOBAL_VOICE_SEGMENTS[endIdx];
  return Boolean(a && b && globalSec >= a.startSec && globalSec <= b.endSec);
};

/**
 * Maps every deterministic SHOT_TIMES entry overlapping `[sceneStart, sceneEnd]`
 * to an explicit camera preset via `resolveShotSpec(shotKey, globalMidSec, indexInScene)`.
 */
export function buildSceneShots(
  sceneStartSec: number,
  sceneEndSec: number,
  resolveShotSpec: (
    shotKey: string,
    globalMidSec: number,
    indexInScene: number
  ) => ShotSpec
): CameraShot[] {
  const keys = Object.keys(SHOT_TIMES).filter((k) => {
    const t = SHOT_TIMES[k];
    const mid = (t.startSec + t.endSec) / 2;
    return mid >= sceneStartSec && mid <= sceneEndSec;
  });

  return keys.map((key, idx) => {
    const span = SHOT_TIMES[key];
    const globalMid = (span.startSec + span.endSec) / 2;
    const spec = resolveShotSpec(key, globalMid, idx);
    return {
      startSec: Number((span.startSec - sceneStartSec).toFixed(3)),
      endSec: Number((span.endSec - sceneStartSec).toFixed(3)),
      fromZoom: spec.fromZoom,
      toZoom: spec.toZoom,
      focusX: spec.focusX,
      focusY: spec.focusY,
      handheldIntensity: spec.handheldIntensity,
      shakeEvents: spec.shakeEvents,
    };
  });
}
