import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import voiceSegmentsRaw from "../../../app-data/project-3/voice-segments.json";
import { buildCaptionChunks, getEnvelopeMouthActivity } from "../../lib/captions";
import type {
  AudioEnvelopeJson,
  CaptionChunk,
  SpeakerBadgeStyle,
  TranscriptJson,
} from "../../types";

export interface VoiceSegment {
  speaker: string;
  text: string;
  startSec: number;
  endSec: number;
}

export interface TimeSpan {
  startSec: number;
  endSec: number;
}

export interface FrameSpan {
  startFrame: number;
  endFrame: number;
}

const transcript = transcriptRaw as TranscriptJson;
const audioEnvelope = audioEnvelopeRaw as AudioEnvelopeJson;
const voiceFile = voiceSegmentsRaw as {
  totalDurationSec: number;
  segments: VoiceSegment[];
};

export const FPS = 24;
export const VOICEOVER_OFFSET_SEC = 6.0;
export const END_TAIL_SEC = 16.0; // 8s silent smile (S41) + 8s end card (S42)

export const VOICE_SEGMENTS: VoiceSegment[] = voiceFile.segments;
export const GLOBAL_VOICE_SEGMENTS: VoiceSegment[] = VOICE_SEGMENTS.map((seg) => ({
  ...seg,
  startSec: Number((seg.startSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
  endSec: Number((seg.endSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

const voiceTotalSec = voiceFile.totalDurationSec;
export const TOTAL_DURATION_SEC = Math.ceil(
  VOICEOVER_OFFSET_SEC + voiceTotalSec + END_TAIL_SEC
);
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];
const midGap = (idxA: number, idxB: number): number =>
  Number(((seg(idxA).endSec + seg(idxB).startSec) / 2).toFixed(3));

// Exact global boundaries for all 42 shots (S01..S42) derived from GLOBAL_VOICE_SEGMENTS
const s01End = seg(0).startSec; // 6.00
const s02End = midGap(1, 2); // 13.15
const s03End = midGap(2, 3); // 15.65
const s04End = Number((seg(3).endSec + 0.25).toFixed(3)); // 19.67
const s05End = Number((seg(4).startSec - 0.1).toFixed(3)); // 21.82
const s06End = midGap(6, 7); // 31.75 (Act 1 -> Act 2)

const s07End = Number((seg(9).endSec + 0.02).toFixed(3)); // 39.12 (0.33s lead-in for cup slip before S08 shatter)
const s08End = midGap(10, 11); // 42.74
const s09End = Number((seg(11).endSec + 1.0).toFixed(3)); // 45.83
const s10End = midGap(13, 14); // 51.50
const s11End = midGap(15, 16); // 56.06
const s12End = midGap(17, 18); // 61.82
const s13End = midGap(18, 19); // 66.08
const s14End = midGap(20, 21); // 71.00
const s15End = Number((seg(21).endSec + 1.0).toFixed(3)); // 74.73 (Act 2 -> Act 3)

const s16End = Number((seg(22).startSec - 0.1).toFixed(3)); // 78.13 (silent pond ghat arrival)
const s17End = midGap(23, 24); // 84.34
const s18End = midGap(25, 26); // 89.10
const s19End = midGap(28, 29); // 98.53
const s20End = midGap(30, 31); // 103.78
const s21End = midGap(31, 32); // 106.12
const s22End = midGap(32, 33); // 110.51 (Act 3 -> Act 4)

const s23End = midGap(33, 34); // 115.06
const s24End = midGap(35, 36); // 120.225
const s25End = midGap(37, 38); // 125.645
const s26End = midGap(39, 40); // 131.38
const s27End = midGap(40, 41); // 135.93 (Act 4 -> Act 5)

const s28End = midGap(41, 42); // 139.36
const s29End = midGap(44, 45); // 147.18
const s30End = midGap(46, 47); // 151.235
const s31End = midGap(48, 49); // 158.01
const s32End = midGap(49, 50); // 160.59
const s33End = midGap(50, 51); // 164.45
const s34End = Number((seg(52).endSec + 0.25).toFixed(3)); // 170.73
const s35End = Number((seg(53).startSec - 0.5).toFixed(3)); // 174.48 (silent Dadu w/ radio)
const s36End = midGap(55, 56); // 183.72 (Act 5 -> Act 6)

const s37End = midGap(56, 57); // 187.23
const s38End = midGap(58, 59); // 194.23
const s39End = midGap(60, 61); // 201.56
const s40End = seg(62).endSec; // 207.12
const s41End = Number((s40End + 8.0).toFixed(3)); // 215.12 (8s silent warm smile)

export const SHOT_TIMES = {
  S01: { startSec: 0, endSec: s01End },
  S02: { startSec: s01End, endSec: s02End },
  S03: { startSec: s02End, endSec: s03End },
  S04: { startSec: s03End, endSec: s04End },
  S05: { startSec: s04End, endSec: s05End },
  S06: { startSec: s05End, endSec: s06End },

  S07: { startSec: s06End, endSec: s07End },
  S08: { startSec: s07End, endSec: s08End },
  S09: { startSec: s08End, endSec: s09End },
  S10: { startSec: s09End, endSec: s10End },
  S11: { startSec: s10End, endSec: s11End },
  S12: { startSec: s11End, endSec: s12End },
  S13: { startSec: s12End, endSec: s13End },
  S14: { startSec: s13End, endSec: s14End },
  S15: { startSec: s14End, endSec: s15End },

  S16: { startSec: s15End, endSec: s16End },
  S17: { startSec: s16End, endSec: s17End },
  S18: { startSec: s17End, endSec: s18End },
  S19: { startSec: s18End, endSec: s19End },
  S20: { startSec: s19End, endSec: s20End },
  S21: { startSec: s20End, endSec: s21End },
  S22: { startSec: s21End, endSec: s22End },

  S23: { startSec: s22End, endSec: s23End },
  S24: { startSec: s23End, endSec: s24End },
  S25: { startSec: s24End, endSec: s25End },
  S26: { startSec: s25End, endSec: s26End },
  S27: { startSec: s26End, endSec: s27End },

  S28: { startSec: s27End, endSec: s28End },
  S29: { startSec: s28End, endSec: s29End },
  S30: { startSec: s29End, endSec: s30End },
  S31: { startSec: s30End, endSec: s31End },
  S32: { startSec: s31End, endSec: s32End },
  S33: { startSec: s32End, endSec: s33End },
  S34: { startSec: s33End, endSec: s34End },
  S35: { startSec: s34End, endSec: s35End },
  S36: { startSec: s35End, endSec: s36End },

  S37: { startSec: s36End, endSec: s37End },
  S38: { startSec: s37End, endSec: s38End },
  S39: { startSec: s38End, endSec: s39End },
  S40: { startSec: s39End, endSec: s40End },
  S41: { startSec: s40End, endSec: s41End },
  S42: { startSec: s41End, endSec: TOTAL_DURATION_SEC },
} as const satisfies Record<string, TimeSpan>;

export type ShotId = keyof typeof SHOT_TIMES;

export const SHOT_FRAMES: Record<ShotId, FrameSpan> = (
  Object.keys(SHOT_TIMES) as ShotId[]
).reduce(
  (acc, key) => {
    const span = SHOT_TIMES[key];
    acc[key] = {
      startFrame: Math.round(span.startSec * FPS),
      endFrame:
        key === "S42" ? TOTAL_FRAMES : Math.round(span.endSec * FPS),
    };
    return acc;
  },
  {} as Record<ShotId, FrameSpan>
);

export const SCENE_TIMES = {
  s1Start: SHOT_TIMES.S01.startSec,
  s1End: SHOT_TIMES.S06.endSec,
  s2Start: SHOT_TIMES.S07.startSec,
  s2End: SHOT_TIMES.S15.endSec,
  s3Start: SHOT_TIMES.S16.startSec,
  s3End: SHOT_TIMES.S22.endSec,
  s4Start: SHOT_TIMES.S23.startSec,
  s4End: SHOT_TIMES.S27.endSec,
  s5Start: SHOT_TIMES.S28.startSec,
  s5End: SHOT_TIMES.S36.endSec,
  s6Start: SHOT_TIMES.S37.startSec,
  s6End: TOTAL_DURATION_SEC,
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
  s6End: TOTAL_FRAMES,
} as const;

export interface OnScreenTitle {
  shotId: ShotId;
  text: string;
  startSec: number;
  endSec: number;
}

export const ON_SCREEN_TITLES: readonly OnScreenTitle[] = [
  {
    shotId: "S01",
    text: "হাবিবের চা-দোকান, সকাল",
    startSec: SHOT_TIMES.S01.startSec,
    endSec: SHOT_TIMES.S01.endSec,
  },
  {
    shotId: "S07",
    text: "পরের দিন",
    startSec: SHOT_TIMES.S07.startSec,
    endSec: SHOT_TIMES.S07.startSec + 2.4,
  },
  {
    shotId: "S12",
    text: "সন্ধ্যা",
    startSec: SHOT_TIMES.S12.startSec,
    endSec: SHOT_TIMES.S12.startSec + 2.2,
  },
  {
    shotId: "S23",
    text: "রাইতে",
    startSec: SHOT_TIMES.S23.startSec,
    endSec: SHOT_TIMES.S23.startSec + 2.2,
  },
  {
    shotId: "S28",
    text: "পরের দিন সকাল",
    startSec: SHOT_TIMES.S28.startSec,
    endSec: SHOT_TIMES.S28.startSec + 2.4,
  },
  {
    shotId: "S36",
    text: "এক সপ্তাহ পর",
    startSec: SHOT_TIMES.S36.startSec,
    endSec: SHOT_TIMES.S36.startSec + 2.4,
  },
  {
    shotId: "S37",
    text: "রাইতে, দোকান বন্ধের আগে",
    startSec: SHOT_TIMES.S37.startSec,
    endSec: SHOT_TIMES.S37.startSec + 2.6,
  },
];

export const END_CARD_TEXT =
  "পরের পর্ব: নুপুরের ক্লাসে নতুন মেয়ে — কেউ তার নামটাই মনে রাখে না!";

export const PROJECT3_SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  habib: { label: "হাবিব", color: "#fb923c" },
  montu: { label: "মন্টু", color: "#2dd4bf" },
  dadu: { label: "রহিম দাদু", color: "#fbbf24" },
  rokeya: { label: "রোকেয়া", color: "#c084fc" },
  nupur: { label: "নুপুর", color: "#f472b6" },
  master: { label: "জালাল মাস্টার", color: "#38bdf8" },
  narrator: { label: "কথক", color: "#94a3b8" },
};

function mapSegmentSpeaker(rawSpeaker: string): string {
  switch (rawSpeaker) {
    case "villain":
      return "habib";
    case "young":
    case "male":
      return "montu";
    case "elder":
      return "dadu";
    case "female":
      return "rokeya";
    case "ghost":
      return "nupur";
    case "deep":
      return "master";
    default:
      return "narrator";
  }
}

const shiftedWords = transcript.words.map((w) => ({
  ...w,
  start: Number((w.start + VOICEOVER_OFFSET_SEC).toFixed(3)),
  end: Number((w.end + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

function findVoiceSegmentIndex(globalSec: number): number {
  const exact = GLOBAL_VOICE_SEGMENTS.findIndex(
    (s) => globalSec >= s.startSec - 0.12 && globalSec <= s.endSec + 0.12
  );
  if (exact !== -1) return exact;
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < GLOBAL_VOICE_SEGMENTS.length; i++) {
    const s = GLOBAL_VOICE_SEGMENTS[i];
    const dist =
      globalSec < s.startSec
        ? s.startSec - globalSec
        : globalSec > s.endSec
          ? globalSec - s.endSec
          : 0;
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export const CAPTION_CHUNKS: CaptionChunk[] = (() => {
  const buckets = GLOBAL_VOICE_SEGMENTS.map(() => [] as typeof shiftedWords);
  for (const w of shiftedWords) {
    if (w.type !== "word") continue;
    buckets[findVoiceSegmentIndex(w.start)].push(w);
  }

  const chunks: CaptionChunk[] = [];
  let nextId = 0;
  for (let i = 0; i < GLOBAL_VOICE_SEGMENTS.length; i++) {
    const segItem = GLOBAL_VOICE_SEGMENTS[i];
    const speaker = mapSegmentSpeaker(segItem.speaker);
    const built = buildCaptionChunks(buckets[i], {
      transformWord: (word) => {
        if (word === "ওলাডা") return "পোলাডা";
        if (word === "সাব্বাস") return "শাবাশ,";
        if ((i === 16 || i === 37) && word === "আইস") return "আইজ";
        if (i === 40 && word === "ভালো।") return "ভালো…";
        if (i === 40 && word === "কি") return "কী";
        return word;
      },
      detectSpeaker: () => speaker,
    });
    const merged: CaptionChunk[] = [];
    for (const chunk of built) {
      const prev = merged[merged.length - 1];
      if (chunk.words.length === 1 && prev && prev.words.length <= 7) {
        prev.words.push(...chunk.words);
        prev.endSec = chunk.endSec;
      } else {
        merged.push(chunk);
      }
    }
    for (const chunk of merged) {
      chunks.push({ ...chunk, id: nextId++ });
    }
  }
  return chunks;
})();

/**
 * Returns smoothed 0..1 mouth openness for a given raw speaker key ("villain", "young", "elder", "female", "ghost", "deep")
 * at global composition time `globalTimeSec`.
 */
export function getCharacterMouth(
  rawSpeaker: string,
  globalTimeSec: number
): number {
  const active = GLOBAL_VOICE_SEGMENTS.find(
    (s) =>
      s.speaker === rawSpeaker &&
      globalTimeSec >= s.startSec - 0.05 &&
      globalTimeSec <= s.endSec + 0.05
  );
  if (!active) return 0;
  return getEnvelopeMouthActivity(
    audioEnvelope,
    globalTimeSec - VOICEOVER_OFFSET_SEC,
    active.startSec - VOICEOVER_OFFSET_SEC,
    active.endSec - VOICEOVER_OFFSET_SEC
  );
}
