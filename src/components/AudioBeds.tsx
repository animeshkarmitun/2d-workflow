import React from "react";
import { Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import type { AudioEnvelopeJson } from "../types";

/**
 * Computes a smooth voiceover-ducking gain multiplier in [duckFactor, 1]
 * by averaging RMS activity over a short +-0.28s window around `globalSec`.
 */
export function computeVoiceDuckMultiplier(
  envelope: AudioEnvelopeJson | undefined,
  globalSec: number,
  voiceoverOffsetSec = 0,
  duckFactor = 0.42,
  speechThreshold = 0.08
): number {
  if (!envelope || envelope.frames.length === 0) return 1;
  const relSec = globalSec - voiceoverOffsetSec;
  if (relSec < -0.2 || relSec > envelope.frames.length / envelope.fps + 0.2) {
    return 1;
  }
  const centerIdx = Math.round(relSec * envelope.fps);
  const radius = Math.max(2, Math.round(envelope.fps * 0.28));
  let peakAvg = 0;
  let count = 0;
  for (let i = centerIdx - radius; i <= centerIdx + radius; i++) {
    if (i >= 0 && i < envelope.frames.length) {
      peakAvg += envelope.frames[i];
      count++;
    }
  }
  const avgRms = count > 0 ? peakAvg / count : 0;
  if (avgRms <= speechThreshold * 0.45) return 1;
  return interpolate(
    avgRms,
    [speechThreshold * 0.45, speechThreshold * 2.2],
    [1, duckFactor],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
}

export const SfxHit: React.FC<{
  startSec: number;
  durationSec: number;
  file: string;
  volume?: number;
  fps?: number;
}> = ({ startSec, durationSec, file, volume = 0.55, fps: fpsProp }) => {
  const { fps: configFps } = useVideoConfig();
  const fps = fpsProp ?? configFps;
  const from = Math.max(0, Math.round(startSec * fps));
  const durationInFrames = Math.max(1, Math.round(durationSec * fps));

  return (
    <Sequence from={from} durationInFrames={durationInFrames}>
      <Audio src={staticFile(file)} volume={volume} />
    </Sequence>
  );
};

export const DuckingAudioBed: React.FC<{
  startSec: number;
  endSec: number;
  file: string;
  volume: number;
  loop?: boolean;
  fadeInSec?: number;
  fadeOutSec?: number;
  envelope?: AudioEnvelopeJson;
  voiceoverOffsetSec?: number;
  duckFactor?: number;
  fps?: number;
}> = ({
  startSec,
  endSec,
  file,
  volume,
  loop = true,
  fadeInSec = 0.6,
  fadeOutSec = 0.9,
  envelope,
  voiceoverOffsetSec = 0,
  duckFactor = 0.42,
  fps: fpsProp,
}) => {
  const { fps: configFps } = useVideoConfig();
  const fps = fpsProp ?? configFps;
  const from = Math.max(0, Math.round(startSec * fps));
  const durationInFrames = Math.max(2, Math.round((endSec - startSec) * fps));
  const fadeInFrames = Math.max(1, Math.round(fadeInSec * fps));
  const fadeOutFrames = Math.max(1, Math.round(fadeOutSec * fps));
  const fadeOutStart = Math.max(fadeInFrames + 1, durationInFrames - fadeOutFrames);

  return (
    <Sequence from={from} durationInFrames={durationInFrames}>
      <Audio
        src={staticFile(file)}
        loop={loop}
        volume={(f) => {
          const baseEnv = interpolate(
            f,
            [0, fadeInFrames, fadeOutStart, durationInFrames],
            [0, volume, volume, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          const globalSec = (from + f) / fps;
          const duck = computeVoiceDuckMultiplier(
            envelope,
            globalSec,
            voiceoverOffsetSec,
            duckFactor
          );
          return Number((baseEnv * duck).toFixed(4));
        }}
      />
    </Sequence>
  );
};
