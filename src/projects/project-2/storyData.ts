import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import voiceSegmentsRaw from "../../../app-data/project-2/voice-segments.json";
import { buildCaptionChunks, getEnvelopeMouthActivity } from "../../lib/captions";
import type {
  AudioEnvelopeJson,
  CaptionChunk,
  SpeakerBadgeStyle,
  TranscriptJson,
} from "../../types";

interface VoiceSegment {
  speaker: string;
  text: string;
  startSec: number;
  endSec: number;
}

const transcript = transcriptRaw as TranscriptJson;
const audioEnvelope = audioEnvelopeRaw as AudioEnvelopeJson;
export const VOICE_SEGMENTS: VoiceSegment[] = (
  voiceSegmentsRaw as { segments: VoiceSegment[] }
).segments;

export const FPS = 24;
export const TOTAL_DURATION_SEC = 895;
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const SCENE_TIMES = {
  s1Start: 0,
  s1End: 101.32,
  s2Start: 101.32,
  s2End: 225.41,
  s3Start: 225.41,
  s3End: 302.46,
  s4Start: 302.46,
  s4End: 359.91,
  s5Start: 359.91,
  s5End: 442.43,
  s6Start: 442.43,
  s6End: 600.91,
  s7Start: 600.91,
  s7End: 670.25,
  s8Start: 670.25,
  s8End: 751.62,
  s9Start: 751.62,
  s9End: 818.64,
  s10Start: 818.64,
  s10End: TOTAL_DURATION_SEC,
} as const;

export const SCENE_FRAMES = {
  s1Start: 0,
  s1End: Math.round(SCENE_TIMES.s1End * FPS),
  s2Start: Math.round(SCENE_TIMES.s2Start * FPS),
  s2End: Math.round(SCENE_TIMES.s2End * FPS),
  s3Start: Math.round(SCENE_TIMES.s3Start * FPS),
  s3End: Math.round(SCENE_TIMES.s3End * FPS),
  s4Start: Math.round(SCENE_TIMES.s4Start * FPS),
  s4End: Math.round(SCENE_TIMES.s4End * FPS),
  s5Start: Math.round(SCENE_TIMES.s5Start * FPS),
  s5End: Math.round(SCENE_TIMES.s5End * FPS),
  s6Start: Math.round(SCENE_TIMES.s6Start * FPS),
  s6End: Math.round(SCENE_TIMES.s6End * FPS),
  s7Start: Math.round(SCENE_TIMES.s7Start * FPS),
  s7End: Math.round(SCENE_TIMES.s7End * FPS),
  s8Start: Math.round(SCENE_TIMES.s8Start * FPS),
  s8End: Math.round(SCENE_TIMES.s8End * FPS),
  s9Start: Math.round(SCENE_TIMES.s9Start * FPS),
  s9End: Math.round(SCENE_TIMES.s9End * FPS),
  s10Start: Math.round(SCENE_TIMES.s10Start * FPS),
  s10End: TOTAL_FRAMES,
} as const;

export const PROJECT2_SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  rakib: { label: "রাকিব", color: "#2dd4bf" },
  karim: { label: "করিম সাহেব", color: "#f87171" },
  amena: { label: "আমেনা", color: "#c084fc" },
  sajal: { label: "সজল", color: "#38bdf8" },
  darowan: { label: "দারোয়ান", color: "#fbbf24" },
  rahim: { label: "রহিম চাচা", color: "#fbbf24" },
  worker: { label: "কর্মচারী", color: "#fb923c" },
  moral: { label: "মূল শিক্ষা", color: "#facc15" },
};

function mapSegmentSpeaker(rawSpeaker: string, sec: number): string {
  if (sec >= 861.5) return "moral";
  switch (rawSpeaker) {
    case "male":
      return "rakib";
    case "villain":
      return "karim";
    case "female":
      return "amena";
    case "deep":
      return "sajal";
    case "elder":
      if (sec >= 101 && sec <= 225) return "darowan";
      if (sec >= 442 && sec <= 601) return "worker";
      return "rahim";
    default:
      return "narrator";
  }
}

function detectSpeaker(_words: string[], chunkStartSec: number): string {
  const seg = VOICE_SEGMENTS.find(
    (s) => chunkStartSec >= s.startSec - 0.15 && chunkStartSec <= s.endSec + 0.15
  );
  if (!seg) return chunkStartSec >= 861.5 ? "moral" : "narrator";
  return mapSegmentSpeaker(seg.speaker, chunkStartSec);
}

export const CAPTION_CHUNKS: CaptionChunk[] = buildCaptionChunks(transcript.words, {
  detectSpeaker,
});

/**
 * Returns smoothed 0..1 mouth openness for a given raw speaker key ("male", "villain", etc.)
 * at global composition time `globalTimeSec`.
 */
export function getCharacterMouth(rawSpeaker: string, globalTimeSec: number): number {
  const active = VOICE_SEGMENTS.find(
    (s) =>
      s.speaker === rawSpeaker &&
      globalTimeSec >= s.startSec - 0.05 &&
      globalTimeSec <= s.endSec + 0.05
  );
  if (!active) return 0;
  return getEnvelopeMouthActivity(audioEnvelope, globalTimeSec, active.startSec, active.endSec);
}
