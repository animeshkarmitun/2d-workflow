import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import { buildCaptionChunks, getEnvelopeMouthActivity } from "../../lib/captions";
import type {
  AudioEnvelopeJson,
  CaptionChunk,
  SpeakerBadgeStyle,
  TranscriptJson,
} from "../../types";

const transcript = transcriptRaw as TranscriptJson;
const audioEnvelope = audioEnvelopeRaw as AudioEnvelopeJson;

export const FPS = 30;
export const TOTAL_DURATION_SEC = 61;
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const SCENE_FRAMES = {
  scene1Start: 0,
  scene1End: Math.round(10.18 * FPS),
  scene2Start: Math.round(10.18 * FPS),
  scene2End: Math.round(17.92 * FPS),
  scene3Start: Math.round(17.92 * FPS),
  scene3End: Math.round(22.48 * FPS),
  scene4Start: Math.round(22.48 * FPS),
  scene4End: Math.round(41.25 * FPS),
  scene5Start: Math.round(41.25 * FPS),
  scene5End: TOTAL_FRAMES,
} as const;

export const PROJECT1_SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  son: { label: "ছেলে", color: "#f87171" },
  letter: { label: "বাবার চিঠি", color: "#fde68a" },
  moral: { label: "শিক্ষা", color: "#38bdf8" },
};

const SPELLING_FIXES: Record<string, string> = {
  "পুরনো": "পুরোনো",
  "উপর": "ওপর",
  "দিও": "দিয়ো",
};

function fixWordSpelling(word: string, index: number): string {
  if (word === "তার" && index > 105) return "তাঁর";
  if (word === "তার") return word;
  for (const [wrong, right] of Object.entries(SPELLING_FIXES)) {
    if (word.includes(wrong)) return word.replace(wrong, right);
  }
  return word;
}

function detectSpeaker(words: string[], chunkStartSec: number): string {
  const joined = words.join(" ");
  if (chunkStartSec >= 2.2 && chunkStartSec <= 6.7) return "son";
  if (chunkStartSec >= 28.2 && chunkStartSec <= 38.2) return "letter";
  if (chunkStartSec >= 54.0 || joined.includes("হাঁটতে")) return "moral";
  return "narrator";
}

export const CAPTION_CHUNKS: CaptionChunk[] = buildCaptionChunks(transcript.words, {
  transformWord: fixWordSpelling,
  detectSpeaker,
});

export function getSpeechMouthActivity(
  timeSec: number,
  activeStartSec: number,
  activeEndSec: number
): number {
  return getEnvelopeMouthActivity(audioEnvelope, timeSec, activeStartSec, activeEndSec);
}
