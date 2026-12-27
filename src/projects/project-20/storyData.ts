import transcriptRaw from "./data/transcript.json";
import envelopeRaw from "./data/audio-envelope.json";
import { buildCaptionChunks, getEnvelopeMouthActivity } from "../../lib/captions";
import type {
  AudioEnvelopeJson,
  CaptionChunk,
  SpeakerBadgeStyle,
  TranscriptJson,
  WordTiming,
} from "../../types";

export const FPS = 30;

/**
 * Silent breathing gap inserted before Scene 3 dialogue so the HR promotion email cutaway
 * + ping SFX play cleanly before Sajib starts talking (zero overlap!).
 */
export const SCENE3_RAW_AUDIO_START_SEC = 44.3;
export const SCENE3_EMAIL_BEAT_SEC = 1.45;
export const ENDING_HOLD_SEC = 1.25;
export const RAW_AUDIO_DURATION_SEC = 66.19;

export const TOTAL_DURATION_SEC = Number(
  (RAW_AUDIO_DURATION_SEC + SCENE3_EMAIL_BEAT_SEC + ENDING_HOLD_SEC).toFixed(2)
); // 68.89s (~1 min sample with clean email beat + emotional ending hold)
export const TOTAL_FRAMES = Math.ceil(TOTAL_DURATION_SEC * FPS);

export const SCENE_TIMES = {
  scene1Start: 0,
  scene1End: 20.5,
  scene2Start: 20.5,
  scene2End: SCENE3_RAW_AUDIO_START_SEC,
  scene3Start: SCENE3_RAW_AUDIO_START_SEC,
  scene3DialogueStart: SCENE3_RAW_AUDIO_START_SEC + SCENE3_EMAIL_BEAT_SEC,
  scene3End: TOTAL_DURATION_SEC,
} as const;

export const SCENE_FRAMES = {
  scene1: {
    from: 0,
    duration: Math.round(SCENE_TIMES.scene1End * FPS),
  },
  scene2: {
    from: Math.round(SCENE_TIMES.scene2Start * FPS),
    duration: Math.round((SCENE_TIMES.scene2End - SCENE_TIMES.scene2Start) * FPS),
  },
  scene3: {
    from: Math.round(SCENE_TIMES.scene3Start * FPS),
    duration: TOTAL_FRAMES - Math.round(SCENE_TIMES.scene3Start * FPS),
  },
} as const;

/** Maps raw voiceover time (0..66.19s) -> final video timeline time (0..68.89s). */
export function audioTimeToVideoTime(rawSec: number): number {
  return rawSec >= SCENE3_RAW_AUDIO_START_SEC ? rawSec + SCENE3_EMAIL_BEAT_SEC : rawSec;
}

/** Maps final video timeline time -> raw voiceover time (or null inside silent gaps). */
export function videoTimeToAudioTime(videoSec: number): number | null {
  if (videoSec < SCENE3_RAW_AUDIO_START_SEC) return videoSec;
  if (videoSec < SCENE3_RAW_AUDIO_START_SEC + SCENE3_EMAIL_BEAT_SEC) return null;
  const raw = videoSec - SCENE3_EMAIL_BEAT_SEC;
  return raw <= RAW_AUDIO_DURATION_SEC ? raw : null;
}

const RAW_VOICE_SEGMENTS = [
  { speaker: "chairman", startSec: 0.0, endSec: 4.72 },
  { speaker: "kamal", startSec: 5.07, endSec: 10.99 },
  { speaker: "rayhan", startSec: 11.29, endSec: 19.93 },
  { speaker: "kamal", startSec: 20.78, endSec: 27.9 },
  { speaker: "rayhan", startSec: 28.35, endSec: 35.63 },
  { speaker: "kamal", startSec: 36.08, endSec: 43.84 },
  { speaker: "sajib", startSec: 44.54, endSec: 53.26 },
  { speaker: "rayhan", startSec: 53.71, endSec: 58.03 },
  { speaker: "sajib", startSec: 58.43, endSec: 66.19 },
] as const;

export const VOICE_SEGMENTS = RAW_VOICE_SEGMENTS.map((seg) => ({
  speaker: seg.speaker,
  startSec: Number(audioTimeToVideoTime(seg.startSec).toFixed(2)),
  endSec: Number(audioTimeToVideoTime(seg.endSec).toFixed(2)),
}));

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  chairman: { label: "চেয়ারম্যান", color: "#fbbf24" },
  kamal: { label: "কামাল সাহেব", color: "#93c5fd" },
  rayhan: { label: "রায়হান", color: "#38bdf8" },
  sajib: { label: "সজীব", color: "#86efac" },
};

const SINGLE_WORD_FIXES: Record<string, string> = {
  Project: "প্রজেক্ট",
  project: "প্রজেক্ট",
  "Project-টা": "প্রজেক্টটা",
};

const transcript = transcriptRaw as TranscriptJson;
const envelope = envelopeRaw as AudioEnvelopeJson;

const shiftedWords: WordTiming[] = transcript.words.map((w) => ({
  ...w,
  start: Number(audioTimeToVideoTime(w.start).toFixed(3)),
  end: Number(audioTimeToVideoTime(w.end).toFixed(3)),
}));

function detectSpeakerAt(timeSec: number): string {
  for (const seg of VOICE_SEGMENTS) {
    if (timeSec >= seg.startSec - 0.15 && timeSec <= seg.endSec + 0.15) {
      return seg.speaker;
    }
  }
  return "rayhan";
}

export const CAPTION_CHUNKS: CaptionChunk[] = buildCaptionChunks(shiftedWords, {
  maxWords: 4,
  transformWord: (word) => SINGLE_WORD_FIXES[word] ?? word,
  detectSpeaker: (_words, chunkStartSec) => detectSpeakerAt(chunkStartSec),
});

export function getCharacterMouth(
  speaker: "chairman" | "kamal" | "rayhan" | "sajib",
  globalTimeSec: number
): number {
  const rawSec = videoTimeToAudioTime(globalTimeSec);
  if (rawSec === null) return 0;

  for (const seg of RAW_VOICE_SEGMENTS) {
    if (seg.speaker === speaker && rawSec >= seg.startSec && rawSec <= seg.endSec) {
      return getEnvelopeMouthActivity(envelope, rawSec, seg.startSec, seg.endSec);
    }
  }
  return 0;
}

export function getActiveSpeaker(globalTimeSec: number): string | null {
  for (const seg of VOICE_SEGMENTS) {
    if (globalTimeSec >= seg.startSec - 0.08 && globalTimeSec <= seg.endSec + 0.08) {
      return seg.speaker;
    }
  }
  return null;
}
