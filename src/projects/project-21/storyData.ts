import transcriptRaw from "./data/transcript.json";
import envelopeRaw from "./data/audio-envelope.json";
import voiceSegmentsRaw from "../../../app-data/project-21/voice-segments.json";
import { buildCaptionChunks, getEnvelopeMouthActivity } from "../../lib/captions";
import type {
  AudioEnvelopeJson,
  CaptionChunk,
  SpeakerBadgeStyle,
  TranscriptJson,
  WordTiming,
} from "../../types";

export const FPS = 24;
export const RAW_AUDIO_DURATION_SEC = 510.06;

export type SpeakerId = "rayhan" | "kamal" | "sajib" | "chairman" | "nabil" | "baba";

export interface SilentAudioGap {
  id: string;
  rawSec: number;
  durationSec: number;
}

/**
 * Silent breathing gaps inserted cleanly between raw voiceover slices so title cards,
 * in-world phone/laptop cutaways, and phone-ring beats play with zero overlapping dialogue.
 */
export const AUDIO_GAPS: readonly SilentAudioGap[] = [
  { id: "title-3weeks", rawSec: 27.93, durationSec: 1.8 },
  { id: "title-fewdays", rawSec: 102.0, durationSec: 1.5 },
  { id: "cutaway-groupchat", rawSec: 134.32, durationSec: 2.0 },
  { id: "cutaway-email", rawSec: 271.15, durationSec: 2.0 },
  { id: "cutaway-report", rawSec: 342.25, durationSec: 1.8 },
  { id: "sfx-phonering", rawSec: 374.94, durationSec: 2.0 },
  { id: "title-months", rawSec: 482.54, durationSec: 1.8 },
] as const;

export const TOTAL_GAPS_SEC = AUDIO_GAPS.reduce((s, g) => s + g.durationSec, 0); // 12.90s
export const END_BOARDROOM_HOLD_SEC = 1.25;
export const MORAL_CARD_SEC = 4.6;
export const TOTAL_DURATION_SEC = Number(
  (RAW_AUDIO_DURATION_SEC + TOTAL_GAPS_SEC + END_BOARDROOM_HOLD_SEC + MORAL_CARD_SEC).toFixed(2)
); // 528.81s (8m 48.8s)
export const TOTAL_FRAMES = Math.ceil(TOTAL_DURATION_SEC * FPS);

/** Maps raw voiceover timestamp -> shifted final video timeline timestamp. */
export function rawToVideoSec(rawSec: number): number {
  let offset = 0;
  for (const g of AUDIO_GAPS) {
    if (rawSec >= g.rawSec) offset += g.durationSec;
  }
  return Number((rawSec + offset).toFixed(3));
}

/** Maps final video timestamp -> raw voiceover timestamp (null inside silent gaps/outro). */
export function videoToRawSec(videoSec: number): number | null {
  let offset = 0;
  for (const g of AUDIO_GAPS) {
    const gapStart = g.rawSec + offset;
    const gapEnd = gapStart + g.durationSec;
    if (videoSec < gapStart) {
      return videoSec - offset;
    }
    if (videoSec < gapEnd) {
      return null;
    }
    offset += g.durationSec;
  }
  const raw = videoSec - offset;
  return raw <= RAW_AUDIO_DURATION_SEC ? raw : null;
}

export interface AudioSliceDef {
  videoStartSec: number;
  rawStartSec: number;
  rawEndSec: number;
}

export const AUDIO_SLICES: AudioSliceDef[] = (() => {
  const out: AudioSliceDef[] = [];
  let prevRaw = 0;
  let offset = 0;
  for (const g of AUDIO_GAPS) {
    out.push({
      videoStartSec: Number((prevRaw + offset).toFixed(3)),
      rawStartSec: prevRaw,
      rawEndSec: g.rawSec,
    });
    prevRaw = g.rawSec;
    offset += g.durationSec;
  }
  out.push({
    videoStartSec: Number((prevRaw + offset).toFixed(3)),
    rawStartSec: prevRaw,
    rawEndSec: RAW_AUDIO_DURATION_SEC,
  });
  return out;
})();

/** Convenience lookup for exact shifted video range of any gap ID. */
export function getGapRange(id: string): { startSec: number; endSec: number } {
  let offset = 0;
  for (const g of AUDIO_GAPS) {
    const startSec = Number((g.rawSec + offset).toFixed(3));
    const endSec = Number((startSec + g.durationSec).toFixed(3));
    if (g.id === id) return { startSec, endSec };
    offset += g.durationSec;
  }
  return { startSec: 0, endSec: 0 };
}

/**
 * 10 Scene Boundaries (exact video timeline seconds, cut cleanly inside pauses).
 */
export const SCENE_TIMES = {
  s1Start: 0,
  s1End: getGapRange("title-3weeks").startSec, // 27.93

  s2Start: getGapRange("title-3weeks").startSec, // 27.93 (includes 1.8s title card)
  s2End: rawToVideoSec(72.11), // 73.91

  s3Start: rawToVideoSec(72.11), // 73.91
  s3End: getGapRange("cutaway-groupchat").startSec, // 137.62

  s4Start: getGapRange("cutaway-groupchat").startSec, // 137.62 (includes 2.0s group chat)
  s4End: rawToVideoSec(184.18), // 189.48

  s5Start: rawToVideoSec(184.18), // 189.48
  s5End: rawToVideoSec(230.24), // 235.54

  s6Start: rawToVideoSec(230.24), // 235.54
  s6End: getGapRange("cutaway-email").startSec, // 276.45

  s7Start: getGapRange("cutaway-email").startSec, // 276.45 (includes 2.0s email cutaway)
  s7End: rawToVideoSec(328.21), // 335.51

  s8Start: rawToVideoSec(328.21), // 335.51 (includes 1.8s report error cutaway)
  s8End: getGapRange("sfx-phonering").startSec, // 384.04

  s9Start: getGapRange("sfx-phonering").startSec, // 384.04 (includes 2.0s ringtone)
  s9End: rawToVideoSec(438.45), // 449.55

  s10Start: rawToVideoSec(438.45), // 449.55 (includes 1.8s 'কয়েক মাস পর...' + Moral card)
  s10End: TOTAL_DURATION_SEC, // 528.81
} as const;

function makeSceneFrame(startSec: number, endSec: number) {
  const from = Math.round(startSec * FPS);
  const to = Math.round(endSec * FPS);
  return { from, duration: Math.max(1, to - from) };
}

export const SCENE_FRAMES = {
  s1: makeSceneFrame(SCENE_TIMES.s1Start, SCENE_TIMES.s1End),
  s2: makeSceneFrame(SCENE_TIMES.s2Start, SCENE_TIMES.s2End),
  s3: makeSceneFrame(SCENE_TIMES.s3Start, SCENE_TIMES.s3End),
  s4: makeSceneFrame(SCENE_TIMES.s4Start, SCENE_TIMES.s4End),
  s5: makeSceneFrame(SCENE_TIMES.s5Start, SCENE_TIMES.s5End),
  s6: makeSceneFrame(SCENE_TIMES.s6Start, SCENE_TIMES.s6End),
  s7: makeSceneFrame(SCENE_TIMES.s7Start, SCENE_TIMES.s7End),
  s8: makeSceneFrame(SCENE_TIMES.s8Start, SCENE_TIMES.s8End),
  s9: makeSceneFrame(SCENE_TIMES.s9Start, SCENE_TIMES.s9End),
  s10: {
    from: Math.round(SCENE_TIMES.s10Start * FPS),
    duration: TOTAL_FRAMES - Math.round(SCENE_TIMES.s10Start * FPS),
  },
} as const;

interface RawSeg {
  speaker: SpeakerId;
  text: string;
  startSec: number;
  endSec: number;
}

const RAW_VOICE_SEGMENTS = (voiceSegmentsRaw as { segments: RawSeg[] }).segments;

export const VOICE_SEGMENTS = RAW_VOICE_SEGMENTS.map((seg) => ({
  speaker: seg.speaker,
  text: seg.text,
  rawStartSec: seg.startSec,
  rawEndSec: seg.endSec,
  startSec: rawToVideoSec(seg.startSec),
  endSec: rawToVideoSec(seg.endSec),
}));

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  chairman: { label: "চেয়ারম্যান", color: "#fbbf24" },
  kamal: { label: "কামাল সাহেব", color: "#93c5fd" },
  rayhan: { label: "রায়হান", color: "#38bdf8" },
  sajib: { label: "সজীব", color: "#86efac" },
  nabil: { label: "নাবিল", color: "#fcd34d" },
  baba: { label: "বাবা", color: "#fde68a" },
};

const SINGLE_WORD_FIXES: Record<string, string> = {
  Project: "প্রজেক্ট",
  project: "প্রজেক্ট",
  "Projectের": "প্রজেক্টের",
  "Projectটার": "প্রজেক্টটার",
  Team: "টিম",
  "Teamকে": "টিমকে",
  Corporate: "কর্পোরেট",
  Career: "ক্যারিয়ার",
  Presentationটা: "প্রেজেন্টেশনটা",
  presentation: "প্রেজেন্টেশন",
  Senior: "সিনিয়র",
  Executive: "এক্সিকিউটিভ",
  "Executiveের": "এক্সিকিউটিভের",
};

const transcript = transcriptRaw as TranscriptJson;
const rawEnvelope = envelopeRaw as AudioEnvelopeJson;

/** Builds an RMS envelope aligned identically to the shifted video timeline (with zeros inside silent gaps). */
export const SHIFTED_ENVELOPE: AudioEnvelopeJson = (() => {
  const frames: number[] = [];
  let prevIdx = 0;
  for (const g of AUDIO_GAPS) {
    const cutIdx = Math.min(rawEnvelope.frames.length, Math.round(g.rawSec * rawEnvelope.fps));
    frames.push(...rawEnvelope.frames.slice(prevIdx, cutIdx));
    frames.push(...new Array<number>(Math.round(g.durationSec * rawEnvelope.fps)).fill(0));
    prevIdx = cutIdx;
  }
  frames.push(...rawEnvelope.frames.slice(prevIdx));
  const outroZeros = Math.round((END_BOARDROOM_HOLD_SEC + MORAL_CARD_SEC + 1) * rawEnvelope.fps);
  frames.push(...new Array<number>(outroZeros).fill(0));
  return { ...rawEnvelope, frames };
})();

const shiftedWords: WordTiming[] = transcript.words.map((w) => ({
  ...w,
  start: rawToVideoSec(w.start),
  end: rawToVideoSec(w.end),
}));

function detectSpeakerAt(videoStartSec: number): string {
  for (const seg of VOICE_SEGMENTS) {
    if (videoStartSec >= seg.startSec - 0.15 && videoStartSec <= seg.endSec + 0.15) {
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

export function getCharacterMouth(speaker: SpeakerId, videoTimeSec: number): number {
  const rawSec = videoToRawSec(videoTimeSec);
  if (rawSec === null) return 0;
  for (const seg of RAW_VOICE_SEGMENTS) {
    if (seg.speaker === speaker && rawSec >= seg.startSec && rawSec <= seg.endSec) {
      return getEnvelopeMouthActivity(rawEnvelope, rawSec, seg.startSec, seg.endSec);
    }
  }
  return 0;
}

export function getActiveSpeaker(videoTimeSec: number): SpeakerId | null {
  for (const seg of VOICE_SEGMENTS) {
    if (videoTimeSec >= seg.startSec - 0.08 && videoTimeSec <= seg.endSec + 0.08) {
      return seg.speaker;
    }
  }
  return null;
}

export const MORAL_CARD_START_SEC = Number(
  (RAW_AUDIO_DURATION_SEC + TOTAL_GAPS_SEC + END_BOARDROOM_HOLD_SEC).toFixed(2)
); // 524.21
