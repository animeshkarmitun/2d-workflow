import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-9/voice-segments.json";
import { buildCaptionChunks, getEnvelopeMouthActivity } from "../../lib/captions";
import type {
  AudioEnvelopeJson,
  CaptionChunk,
  SpeakerBadgeStyle,
  TranscriptJson,
  WordTiming,
} from "../../types";

export interface VoiceSegment {
  speaker: SpeakerId;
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

export type CharacterId =
  | "fazlu"
  | "mokbul"
  | "sujon"
  | "nurbanu"
  | "rohmat"
  | "villager";
export type SpeakerId = CharacterId | "narrator";

export interface ScriptSfxCueRaw {
  file: string;
  name: string;
  prompt: string;
  durationSeconds: number;
  loop: boolean;
  lineIndex: number;
  afterText: string;
}

export interface TimedSfxCue {
  id: string;
  file: string;
  name: string;
  startSec: number;
  endSec: number;
  loop: boolean;
  volume: number;
}

const RAW_TO_SEMANTIC_SPEAKER: Record<string, SpeakerId> = {
  sabbir_narrator: "narrator",
  narrator: "narrator",
  rohim: "fazlu",
  fazlu: "fazlu",
  malek: "mokbul",
  mokbul: "mokbul",
  ratan: "sujon",
  sujon: "sujon",
  female: "nurbanu",
  nurbanu: "nurbanu",
  mokhles: "rohmat",
  rohmat: "rohmat",
  bystander: "villager",
  villager: "villager",
};

const toSemanticSpeaker = (raw: string): SpeakerId =>
  RAW_TO_SEMANTIC_SPEAKER[raw] ?? "narrator";

const transcript = transcriptRaw as TranscriptJson;
const audioEnvelope = audioEnvelopeRaw as AudioEnvelopeJson;
export const RAW_SFX_CUES = sfxCuesRaw as ScriptSfxCueRaw[];
const voiceFile = voiceSegmentsRaw as {
  totalDurationSec: number;
  segments: Array<{
    speaker: string;
    text: string;
    startSec: number;
    endSec: number;
  }>;
};

export const FPS = 24;
export const VOICEOVER_OFFSET_SEC = 2.0; // 2s Sonapur morning canal establishing beat
export const END_TAIL_SEC = 8.5; // Starry sky pullback + Baul ektara/flute outro + moral end card

export const VOICE_SEGMENTS: VoiceSegment[] = voiceFile.segments.map((seg) => ({
  ...seg,
  speaker: toSemanticSpeaker(seg.speaker),
}));

export const GLOBAL_VOICE_SEGMENTS: VoiceSegment[] = VOICE_SEGMENTS.map((seg) => ({
  ...seg,
  startSec: Number((seg.startSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
  endSec: Number((seg.endSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

const voiceTotalSec = voiceFile.totalDurationSec;
export const TOTAL_DURATION_SEC = Math.ceil(
  VOICEOVER_OFFSET_SEC + voiceTotalSec + END_TAIL_SEC
); // 745s (12m 25s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS; // 17880 frames

const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 14], // Scene 1: খালের পাড় ও সেচ নালা — সকাল
  [15, 32], // Scene 2: মকবুল ডাক্তারের মাটির ডিসপেনসারি — সকালের শেষ ভাগ
  [33, 48], // Scene 3: ফজলু মিয়ার উঠান ও বারান্দা — দুপুর
  [49, 61], // Scene 4: ফজলুর নিচু জমির সীমানা — দুপুরের শেষ ভাগ
  [62, 72], // Scene 5: জমির সীমানা — নিজের তাগিদে ভুল সংশোধন
  [73, 81], // Scene 6: সেচ নালার বাঁধ — বিকেল
  [82, 96], // Scene 7: ডিসপেনসারির বারান্দা — সন্ধ্যা
];

// Deterministic dynamic shot cuts (max <= 5.4s hold per shot across all scenes)
const { boundaries: BOUNDARIES, sceneRanges: SCENE_SHOT_INDICES } = (() => {
  const b: number[] = [];
  const ranges: Array<{ startIdx: number; endIdx: number }> = [];
  let prevT = 0;
  let shotCursor = 0;

  for (const [sStart, sEnd] of SCENE_SEG_RANGES) {
    const firstShotIdx = shotCursor;
    for (let i = sStart; i <= sEnd; i++) {
      const isLastInStory = i === GLOBAL_VOICE_SEGMENTS.length - 1;
      const endT = isLastInStory
        ? TOTAL_DURATION_SEC
        : Number(((seg(i).endSec + seg(i + 1).startSec) / 2).toFixed(3));
      const span = endT - prevT;
      const parts = Math.max(1, Math.ceil(span / 5.4));
      for (let p = 1; p < parts; p++) {
        b.push(Number((prevT + (span * p) / parts).toFixed(3)));
        shotCursor++;
      }
      if (!isLastInStory) {
        b.push(endT);
      }
      shotCursor++;
      prevT = endT;
    }
    ranges.push({ startIdx: firstShotIdx, endIdx: shotCursor - 1 });
  }

  return { boundaries: b, sceneRanges: ranges };
})();

const spanAt = (idx: number): TimeSpan => ({
  startSec: idx === 0 ? 0 : BOUNDARIES[idx - 1],
  endSec: idx === BOUNDARIES.length ? TOTAL_DURATION_SEC : BOUNDARIES[idx],
});

const formatShotKey = (n: number): string => `S${String(n).padStart(2, "0")}`;

export const SHOT_TIMES: Record<string, TimeSpan> = Array.from(
  { length: BOUNDARIES.length + 1 },
  (_, idx) => idx
).reduce(
  (acc, idx) => {
    acc[formatShotKey(idx + 1)] = spanAt(idx);
    return acc;
  },
  {} as Record<string, TimeSpan>
);

export type ShotId = string;

export const SHOT_FRAMES: Record<ShotId, FrameSpan> = Object.keys(
  SHOT_TIMES
).reduce(
  (acc, key, idx, all) => {
    const span = SHOT_TIMES[key];
    acc[key] = {
      startFrame: Math.round(span.startSec * FPS),
      endFrame: idx === all.length - 1 ? TOTAL_FRAMES : Math.round(span.endSec * FPS),
    };
    return acc;
  },
  {} as Record<ShotId, FrameSpan>
);

const sceneSpan = (sceneIdx: number): { startShot: string; endShot: string } => {
  const r = SCENE_SHOT_INDICES[sceneIdx];
  return {
    startShot: formatShotKey(r.startIdx + 1),
    endShot: formatShotKey(r.endIdx + 1),
  };
};

export const SCENE_SHOT_RANGES = SCENE_SHOT_INDICES.map((r, idx) => ({
  scene: idx + 1,
  startShot: formatShotKey(r.startIdx + 1),
  endShot: formatShotKey(r.endIdx + 1),
  shotCount: r.endIdx - r.startIdx + 1,
  startIdx: r.startIdx,
  endIdx: r.endIdx,
}));

const S1 = sceneSpan(0);
const S2 = sceneSpan(1);
const S3 = sceneSpan(2);
const S4 = sceneSpan(3);
const S5 = sceneSpan(4);
const S6 = sceneSpan(5);
const S7 = sceneSpan(6);

export const SCENE_TIMES = {
  s1Start: SHOT_TIMES[S1.startShot].startSec,
  s1End: SHOT_TIMES[S1.endShot].endSec,
  s2Start: SHOT_TIMES[S2.startShot].startSec,
  s2End: SHOT_TIMES[S2.endShot].endSec,
  s3Start: SHOT_TIMES[S3.startShot].startSec,
  s3End: SHOT_TIMES[S3.endShot].endSec,
  s4Start: SHOT_TIMES[S4.startShot].startSec,
  s4End: SHOT_TIMES[S4.endShot].endSec,
  s5Start: SHOT_TIMES[S5.startShot].startSec,
  s5End: SHOT_TIMES[S5.endShot].endSec,
  s6Start: SHOT_TIMES[S6.startShot].startSec,
  s6End: SHOT_TIMES[S6.endShot].endSec,
  s7Start: SHOT_TIMES[S7.startShot].startSec,
  s7End: SHOT_TIMES[S7.endShot].endSec,
} as const;

export const SCENE_FRAMES = {
  s1Start: SHOT_FRAMES[S1.startShot].startFrame,
  s1End: SHOT_FRAMES[S1.endShot].endFrame,
  s2Start: SHOT_FRAMES[S2.startShot].startFrame,
  s2End: SHOT_FRAMES[S2.endShot].endFrame,
  s3Start: SHOT_FRAMES[S3.startShot].startFrame,
  s3End: SHOT_FRAMES[S3.endShot].endFrame,
  s4Start: SHOT_FRAMES[S4.startShot].startFrame,
  s4End: SHOT_FRAMES[S4.endShot].endFrame,
  s5Start: SHOT_FRAMES[S5.startShot].startFrame,
  s5End: SHOT_FRAMES[S5.endShot].endFrame,
  s6Start: SHOT_FRAMES[S6.startShot].startFrame,
  s6End: SHOT_FRAMES[S6.endShot].endFrame,
  s7Start: SHOT_FRAMES[S7.startShot].startFrame,
  s7End: SHOT_FRAMES[S7.endShot].endFrame,
} as const;

export const STORY_TITLE = "বেইজ্জতির দাওয়াই";
export const STORY_SUBTITLE = "The Medicine of Dignity";
export const SIGNBOARD_TEXT = "মকবুল দাতব্য ডিসপেনসারি — সোনাপুর";
export const END_CARD_TEXT =
  "নীতিবাক্য: মানুষের ভুল হইলো তার চোখের ধুলার মতো — সম্মান বাঁচাইয়া আকারে-ইঙ্গিতে শুধরাইয়া দিলেই মানুষ নিজেই ভুল সারায়া নেয়!";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  fazlu: { label: "ফজলু মিয়া", color: "#f59e0b" },
  mokbul: { label: "মকবুল ডাক্তার", color: "#38bdf8" },
  sujon: { label: "সুজন", color: "#fb923c" },
  nurbanu: { label: "নূরবানু", color: "#f472b6" },
  rohmat: { label: "রহমত চাষী", color: "#a3e635" },
  villager: { label: "গ্রামবাসী", color: "#2dd4bf" },
};

export const PROJECT9_SPEAKER_STYLES = SPEAKER_STYLES;

/**
 * Explicit segment-index -> semantic SpeakerId mapping for all 97 spoken segments (0..96).
 */
export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

/**
 * Timed sound effects aligned to global composition seconds (`VOICEOVER_OFFSET_SEC`-shifted).
 */
export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: খালের পাড় ও সেচ নালা — সকাল
  {
    id: "s1-village-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s1Start,
    endSec: Number(seg(9).startSec.toFixed(3)),
    loop: true,
    volume: 0.16,
  },
  {
    id: "s1-water-gush",
    file: "audio/sfx-water-gush.mp3",
    name: "water-gush",
    startSec: Number((seg(1).startSec + 1.2).toFixed(3)),
    endSec: Number((seg(1).startSec + 4.2).toFixed(3)),
    loop: false,
    volume: 0.45,
  },
  {
    id: "s1-bicycle-skid",
    file: "audio/sfx-bicycle-skid.mp3",
    name: "bicycle-skid",
    startSec: Number((seg(5).startSec - 0.1).toFixed(3)),
    endSec: Number((seg(5).startSec + 1.9).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s1-comic-drum-hit",
    file: "audio/sfx-comic-drum-hit.mp3",
    name: "comic-drum-hit",
    startSec: Number((seg(8).endSec - 0.05).toFixed(3)),
    endSec: Number((seg(8).endSec + 1.45).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s1-bird-flap-scatter",
    file: "audio/sfx-bird-flap-scatter.mp3",
    name: "bird-flap-scatter",
    startSec: Number((seg(9).startSec + 0.25).toFixed(3)),
    endSec: Number((seg(9).startSec + 2.45).toFixed(3)),
    loop: false,
    volume: 0.56,
  },

  // Scene 2: মকবুল ডাক্তারের মাটির ডিসপেনসারি — সকালের শেষ ভাগ
  {
    id: "s2-village-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number(seg(21).startSec.toFixed(3)),
    loop: true,
    volume: 0.15,
  },
  {
    id: "s2-bottle-clink",
    file: "audio/sfx-bottle-clink.mp3",
    name: "bottle-clink",
    startSec: Number((seg(15).startSec + 3.4).toFixed(3)),
    endSec: Number((seg(15).startSec + 5.4).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s2-curtain-rustle",
    file: "audio/sfx-curtain-rustle.mp3",
    name: "curtain-rustle",
    startSec: Number((seg(21).startSec + 0.5).toFixed(3)),
    endSec: Number((seg(21).startSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s2-soft-ektara-tension",
    file: "audio/sfx-soft-ektara-tension.mp3",
    name: "soft-ektara-tension",
    startSec: Number((seg(21).startSec + 1.2).toFixed(3)),
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.22,
  },

  // Scene 3: ফজলু মিয়ার উঠান ও বারান্দা — দুপুর
  {
    id: "s3-noon-cicadas",
    file: "audio/sfx-noon-cicadas.mp3",
    name: "noon-cicadas",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s3-dove-coo",
    file: "audio/sfx-dove-coo.mp3",
    name: "dove-coo",
    startSec: Number((seg(33).startSec + 5.5).toFixed(3)),
    endSec: Number((seg(33).startSec + 8.5).toFixed(3)),
    loop: false,
    volume: 0.42,
  },
  {
    id: "s3-hookah-bubble",
    file: "audio/sfx-hookah-bubble.mp3",
    name: "hookah-bubble",
    startSec: Number((seg(34).startSec + 0.8).toFixed(3)),
    endSec: Number((seg(34).startSec + 3.3).toFixed(3)),
    loop: false,
    volume: 0.48,
  },
  {
    id: "s3-water-pour-clay",
    file: "audio/sfx-water-pour-clay.mp3",
    name: "water-pour-clay",
    startSec: Number((seg(39).startSec + 0.2).toFixed(3)),
    endSec: Number((seg(39).startSec + 2.4).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s3-deep-sigh",
    file: "audio/sfx-deep-sigh.mp3",
    name: "deep-sigh",
    startSec: Number((seg(39).startSec + 3.2).toFixed(3)),
    endSec: Number((seg(39).startSec + 5.0).toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 4: ফজলুর নিচু জমির সীমানা — দুপুরের শেষ ভাগ
  {
    id: "s4-village-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s4Start,
    endSec: Number(seg(57).startSec.toFixed(3)),
    loop: true,
    volume: 0.16,
  },
  {
    id: "s4-cartoon-gear-spin",
    file: "audio/sfx-cartoon-gear-spin.mp3",
    name: "cartoon-gear-spin",
    startSec: Number((seg(57).startSec - 0.1).toFixed(3)),
    endSec: Number((seg(57).startSec + 1.9).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s4-warning-bell-ding",
    file: "audio/sfx-warning-bell-ding.mp3",
    name: "warning-bell-ding",
    startSec: Number((seg(57).startSec + 0.05).toFixed(3)),
    endSec: Number((seg(57).startSec + 1.85).toFixed(3)),
    loop: false,
    volume: 0.68,
  },

  // Scene 5: জমির সীমানা — নিজের তাগিদে ভুল সংশোধন
  {
    id: "s5-spade-digging",
    file: "audio/sfx-spade-digging.mp3",
    name: "spade-digging",
    startSec: Number((seg(62).startSec + 2.2).toFixed(3)),
    endSec: Number((seg(62).startSec + 5.2).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s5-spade-digging-2",
    file: "audio/sfx-spade-digging.mp3",
    name: "spade-digging",
    startSec: Number((seg(63).startSec + 4.5).toFixed(3)),
    endSec: Number((seg(63).startSec + 7.5).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s5-pipe-clank",
    file: "audio/sfx-pipe-clank.mp3",
    name: "pipe-clank",
    startSec: Number((seg(65).startSec + 0.5).toFixed(3)),
    endSec: Number((seg(65).startSec + 2.7).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s5-comic-whistle-flute",
    file: "audio/sfx-comic-whistle-flute.mp3",
    name: "comic-whistle-flute",
    startSec: Number((seg(71).startSec + 2.8).toFixed(3)),
    endSec: Number((seg(71).startSec + 4.6).toFixed(3)),
    loop: false,
    volume: 0.62,
  },

  // Scene 6: সেচ নালার বাঁধ — বিকেল
  {
    id: "s6-village-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s6-flute-theme-warm",
    file: "audio/sfx-flute-theme-warm.mp3",
    name: "flute-theme-warm",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.2,
  },

  // Scene 7: ডিসপেনসারির বারান্দা — সন্ধ্যা
  {
    id: "s7-night-crickets",
    file: "audio/sfx-night-crickets.mp3",
    name: "night-crickets",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number((seg(96).endSec + 0.2).toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s7-hearty-laugh",
    file: "audio/sfx-hearty-laugh.mp3",
    name: "hearty-laugh",
    startSec: Number((seg(88).startSec + 1.0).toFixed(3)),
    endSec: Number((seg(88).startSec + 3.0).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s7-baul-ektara-flute-outro",
    file: "audio/sfx-baul-ektara-flute-outro.mp3",
    name: "baul-ektara-flute-outro",
    startSec: Number((seg(96).endSec + 0.1).toFixed(3)),
    endSec: TOTAL_DURATION_SEC,
    loop: false,
    volume: 0.58,
  },
];

export const SFX_TIMED_CUES = TIMED_SFX_CUES;

const shiftedWords: WordTiming[] = transcript.words.map((w) => ({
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

const SINGLE_WORD_FIXES: Record<string, string> = {
  // Stretched phonetic drawls & rural Bangla normalization
  "ভাইইই—!": "ভাই!",
  "ভাইইই": "ভাই",
  "চাচাআআ—!": "চাচা!",
  "চাচাআআ—?": "চাচা?",
  "চাচাআআ": "চাচা",
  "রেএএ—!": "রে!",
  "রেএএ—": "রে",
  "রেএএ?!": "রে?!",
  "ওরেএএ—!": "ওরে!",

  // Scribe v3 English-loan & rural Bangla transcription fixes
  cycle: "সাইকেল",
  prescription: "প্রেসক্রিপশন",
  "prescription।": "প্রেসক্রিপশন।",
  ফইরা: "ফুঁইড়া",
  চুমুও: "ছুঁমুও",
  ঘুম: "গুম",
  সম্মানি: "সম্মানই",
  মুইসা: "মুইছা",
  দক্ষিণকালের: "দক্ষিণ খালের",
  পইটা: "পুঁইতা",
  গাইতে: "গাঁইতি",
  বান্ডলে: "বান্ধলে",
  কষলাইতেছিল: "কচলাইতেছিল",
  রান্না: "রান্ধা",
  পেঁয়াজের: "পেঁয়াজুর",
  কইলো: "কইল",
  ফেললো: "ফেলল",
  পারতো: "পারত",
  হইলো: "হইল",
  হইতো: "হইত",
  যাইতো: "যাইত",
  "যাইতো।": "যাইত।",
  হইবো: "হইব",
  "হইবো।": "হইব।",
  পড়বো: "পড়ব",
  "পড়বো।": "পড়ব।",
  সারবো: "সারব",
  "সারবো?": "সারব?",
  যাইবো: "যাইব",
  "যাইবো?": "যাইব?",
  "যাইবো।": "যাইব।",
  কইরে: "কী রে",
  ফুকতেছেন: "ফুঁকতেছেন",
  "ফুকতেছেন।": "ফুঁকতেছেন।",
  "ফুকতেছেন,": "ফুঁকতেছেন,",
};

function normalizeSegmentWords(
  words: WordTiming[],
  segIdx: number
): WordTiming[] {
  const segItem = GLOBAL_VOICE_SEGMENTS[segIdx];
  if (words.length === 0) {
    return [
      {
        text: segItem.text,
        start: segItem.startSec,
        end: segItem.endSec,
        type: "word",
      },
    ];
  }

  const out: WordTiming[] = [];

  for (let j = 0; j < words.length; j++) {
    const curr = words[j];
    const next = words[j + 1];
    const third = words[j + 2];

    // Seg 15: "মাটিরdispensary।" -> "মাটির" + "ডিসপেনসারি।"
    if (curr.text === "মাটিরdispensary।") {
      const mid = Number(((curr.start + curr.end) / 2).toFixed(3));
      out.push({ text: "মাটির", start: curr.start, end: mid, type: "word" });
      out.push({ text: "ডিসপেনসারি।", start: mid, end: curr.end, type: "word" });
      continue;
    }

    // Seg 24: "Salo" + "Tubewell" + "এর" -> "স্যালো-টিউবওয়েলের"
    if (
      /^salo$/i.test(curr.text) &&
      next &&
      /^tubewell$/i.test(next.text) &&
      third &&
      third.text === "এর"
    ) {
      out.push({ text: "স্যালো-টিউবওয়েলের", start: curr.start, end: third.end, type: "word" });
      j += 2;
      continue;
    }

    // Scribe transcribed "পাইপটা" / "পাইপের" / "পাইপ" as "pipe টা" / "pipe এর" / "pipe"
    if (/^pipe$/i.test(curr.text)) {
      if (next && next.text === "টা") {
        out.push({ text: "পাইপটা", start: curr.start, end: next.end, type: "word" });
        j++;
        continue;
      }
      if (next && next.text === "এর") {
        out.push({ text: "পাইপের", start: curr.start, end: next.end, type: "word" });
        j++;
        continue;
      }
      out.push({ text: "পাইপ", start: curr.start, end: curr.end, type: "word" });
      continue;
    }

    // Seg 27: "এক" + "গোয়েমের" -> "একগুঁয়েমির" & "public" + "এর" -> "পাবলিকের"
    if (segIdx === 27 && curr.text === "এক" && next && next.text === "গোয়েমের") {
      out.push({ text: "একগুঁয়েমির", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }
    if (/^public$/i.test(curr.text) && next && next.text === "এর") {
      out.push({ text: "পাবলিকের", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 29: "মকবুল।" + "ডাক্তার" -> "মকবুল" + "ডাক্তার!"
    if (segIdx === 29 && curr.text === "মকবুল।" && next && next.text === "ডাক্তার") {
      out.push({ text: "মকবুল", start: curr.start, end: curr.end, type: "word" });
      out.push({ text: "ডাক্তার!", start: next.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 44: "prescription" + "এ" -> "প্রেসক্রিপশনে" & "dose" + "এর" -> "ডোজের"
    if (/^prescription$/i.test(curr.text) && next && next.text === "এ") {
      out.push({ text: "প্রেসক্রিপশনে", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }
    if (/^dose$/i.test(curr.text) && next && next.text === "এর") {
      out.push({ text: "ডোজের", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    let text = SINGLE_WORD_FIXES[curr.text] ?? curr.text;

    // Context-specific Scribe fixes
    if ((segIdx === 25 || segIdx === 36 || segIdx === 69) && j === 0 && curr.text === "হ্যাঁ?") {
      text = segIdx === 36 ? "অ্যাঁ?" : "অ্যাঁ?!";
    } else if (segIdx === 26 && j === 0 && curr.text === "ওরে" && next && next.text === "বাপ!") {
      out.push({ text: "হ", start: curr.start, end: curr.start, type: "word" });
      out.push({ text: "রে", start: curr.start, end: curr.end, type: "word" });
      out.push({ text: "বাপ!", start: next.start, end: next.end, type: "word" });
      j++;
      continue;
    } else if (segIdx === 57 && curr.text === "পইড়া") {
      text = "পুইড়া";
    } else if (segIdx === 70 && curr.text === "পার") {
      text = "পাড়";
    }

    out.push({ ...curr, text });
  }
  return out;
}

export const CAPTION_CHUNKS: CaptionChunk[] = (() => {
  const buckets = GLOBAL_VOICE_SEGMENTS.map(() => [] as WordTiming[]);
  for (const w of shiftedWords) {
    if (w.type !== "word") continue;
    buckets[findVoiceSegmentIndex(w.start)].push(w);
  }

  const chunks: CaptionChunk[] = [];
  for (let i = 0; i < GLOBAL_VOICE_SEGMENTS.length; i++) {
    const speaker = CHARACTER_BY_SEGMENT_INDEX[i] ?? "narrator";
    const normalizedWords = normalizeSegmentWords(buckets[i], i);
    const built = buildCaptionChunks(normalizedWords, {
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
    chunks.push(...merged);
  }

  chunks.sort((a, b) => a.startSec - b.startSec);
  return chunks.map((chunk, id) => ({ ...chunk, id }));
})();

/**
 * Returns smoothed 0..1 mouth openness for a specific character ID
 * at global composition time `globalTimeSec`.
 */
export function getCharacterMouth(
  characterId: SpeakerId,
  globalTimeSec: number
): number {
  const idx = GLOBAL_VOICE_SEGMENTS.findIndex(
    (s) =>
      s.speaker === characterId &&
      globalTimeSec >= s.startSec - 0.05 &&
      globalTimeSec <= s.endSec + 0.05
  );
  if (idx === -1) return 0;
  const active = GLOBAL_VOICE_SEGMENTS[idx];
  return getEnvelopeMouthActivity(
    audioEnvelope,
    globalTimeSec - VOICEOVER_OFFSET_SEC,
    active.startSec - VOICEOVER_OFFSET_SEC,
    active.endSec - VOICEOVER_OFFSET_SEC
  );
}
