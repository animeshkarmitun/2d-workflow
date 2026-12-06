import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-8/voice-segments.json";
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
  | "malek"
  | "ratan"
  | "gafur"
  | "jalil"
  | "nuru"
  | "bystander"
  | "guard";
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
  malek: "malek",
  ratan: "ratan",
  gafur: "gafur",
  jalil: "jalil",
  nuru: "nuru",
  bystander: "bystander",
  guard: "guard",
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
export const VOICEOVER_OFFSET_SEC = 2.0; // 2s Chawk Bazaar morning haat establishing beat
export const END_TAIL_SEC = 8.5; // Signboard pullback + dotara/flute outro + moral end card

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
); // 1159s (19m 19s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS; // 27816 frames

const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 19], // Scene 1: চকবাজারের প্রকাশ্য মেঠো পথ — সকাল (43 shots: S01..S43)
  [20, 43], // Scene 2: মালেক মাস্টারের মুদি গুদাম ও দোকান — সকালের শেষ ভাগ (49 shots: S44..S92)
  [44, 62], // Scene 3: মাস্টারের দোকান ও ক্যাশ কাউন্টার — দুপুর (40 shots: S93..S132)
  [63, 83], // Scene 4: রাতের গভীর অন্ধকার গুদাম — লোভ বনাম সম্মান (45 shots: S133..S177)
  [84, 104], // Scene 5: গুদামের ভেতর — রক্তক্ষয়ী লড়াই (37 shots: S178..S214)
  [105, 123], // Scene 6: চকবাজারের দোকানের সামনে — ভোরের কুয়াশা ভাঙা আলো (41 shots: S215..S255)
  [124, 137], // Scene 7: নতুন সাজানো মালেক মাস্টারের দোকান — শান্ত দুপুর (32 shots: S256..S287)
];

// Deterministic dynamic shot cuts (max <= 5.4s hold per shot across all 287 shots S01..S287)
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

export const STORY_TITLE = "আমানতের বোঝা";
export const STORY_SUBTITLE = "The Burden of Honor";
export const SIGNBOARD_TEXT = "মালেক ও রতন স্টোর — সততাই মূলধন";
export const END_CARD_TEXT =
  "নীতিবাক্য: মানুষের স্বভাব হইলো আয়নার মতো — সম্মানই মানুষের সবচেয়ে বড় পাহারা!";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  malek: { label: "মালেক মাস্টার", color: "#fbbf24" },
  ratan: { label: "রতন", color: "#fb923c" },
  gafur: { label: "গফুর কসাই", color: "#f87171" },
  jalil: { label: "জলিল মেম্বার", color: "#38bdf8" },
  nuru: { label: "কালা নুরু", color: "#a855f7" },
  bystander: { label: "বাজারের মানুষ", color: "#a3e635" },
  guard: { label: "নাইটগার্ড", color: "#2dd4bf" },
};

export const PROJECT8_SPEAKER_STYLES = SPEAKER_STYLES;

/**
 * Explicit segment-index -> semantic SpeakerId mapping for all 138 spoken segments (0..137).
 */
export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

/**
 * Timed sound effects aligned to global composition seconds (`VOICEOVER_OFFSET_SEC`-shifted).
 */
export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1
  {
    id: "s1-village-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.18,
  },
  {
    id: "s1-market-bustle",
    file: "audio/sfx-market-bustle-morning.mp3",
    name: "market-bustle-morning",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s1-jilapi-sizzle",
    file: "audio/sfx-jilapi-fry-sizzle.mp3",
    name: "jilapi-fry-sizzle",
    startSec: SCENE_TIMES.s1Start,
    endSec: Number((seg(1).startSec + 2.0).toFixed(3)),
    loop: true,
    volume: 0.22,
  },
  {
    id: "s1-cane-tap",
    file: "audio/sfx-cane-tap.mp3",
    name: "cane-tap",
    startSec: Number((seg(8).startSec - 0.1).toFixed(3)),
    endSec: Number((seg(8).startSec + 2.4).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s1-comic-slap",
    file: "audio/sfx-comic-slap.mp3",
    name: "comic-slap",
    startSec: Number((seg(13).startSec - 0.1).toFixed(3)),
    endSec: Number((seg(13).startSec + 1.4).toFixed(3)),
    loop: false,
    volume: 0.78,
  },
  {
    id: "s1-crowd-laugh",
    file: "audio/sfx-crowd-laugh.mp3",
    name: "crowd-laugh",
    startSec: Number((seg(13).startSec + 5.5).toFixed(3)),
    endSec: Number((seg(13).startSec + 8.5).toFixed(3)),
    loop: false,
    volume: 0.48,
  },

  // Scene 2
  {
    id: "s2-village-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number(seg(32).startSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s2-cane-tap",
    file: "audio/sfx-cane-tap.mp3",
    name: "cane-tap",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number((SCENE_TIMES.s2Start + 2.5).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s2-wood-chest-latch",
    file: "audio/sfx-wood-chest-latch.mp3",
    name: "wood-chest-latch",
    startSec: Number((seg(26).startSec + 0.5).toFixed(3)),
    endSec: Number((seg(26).startSec + 2.5).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s2-gamcha-wipe",
    file: "audio/sfx-gamcha-wipe.mp3",
    name: "gamcha-wipe",
    startSec: Number((seg(30).startSec + 6.5).toFixed(3)),
    endSec: Number((seg(30).startSec + 8.0).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s2-flute-warm",
    file: "audio/sfx-flute-theme-warm.mp3",
    name: "flute-theme-warm",
    startSec: Number((seg(32).startSec - 0.3).toFixed(3)),
    endSec: Number((seg(40).endSec + 0.5).toFixed(3)),
    loop: true,
    volume: 0.2,
  },

  // Scene 3
  {
    id: "s3-crow-caw",
    file: "audio/sfx-crow-caw.mp3",
    name: "crow-caw",
    startSec: Number((SCENE_TIMES.s3Start + 0.4).toFixed(3)),
    endSec: Number((SCENE_TIMES.s3Start + 3.4).toFixed(3)),
    loop: false,
    volume: 0.38,
  },
  {
    id: "s3-clock-tick",
    file: "audio/sfx-clock-tick-comic.mp3",
    name: "clock-tick-comic",
    startSec: SCENE_TIMES.s3Start,
    endSec: Number(seg(52).startSec.toFixed(3)),
    loop: true,
    volume: 0.2,
  },
  {
    id: "s3-brass-keys-jingle",
    file: "audio/sfx-brass-keys-jingle.mp3",
    name: "brass-keys-jingle",
    startSec: Number((seg(51).startSec + 4.8).toFixed(3)),
    endSec: Number((seg(51).startSec + 6.8).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s3-coin-clink",
    file: "audio/sfx-coin-clink.mp3",
    name: "coin-clink",
    startSec: Number((seg(52).startSec + 2.5).toFixed(3)),
    endSec: Number((seg(52).startSec + 4.5).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s3-heartbeat-slowmo",
    file: "audio/sfx-heartbeat-slowmo.mp3",
    name: "heartbeat-slowmo",
    startSec: Number((seg(53).startSec - 0.2).toFixed(3)),
    endSec: Number((seg(53).startSec + 2.8).toFixed(3)),
    loop: false,
    volume: 0.64,
  },
  {
    id: "s3-boat-ghat-horn",
    file: "audio/sfx-boat-ghat-horn.mp3",
    name: "boat-ghat-horn",
    startSec: Number((seg(62).startSec - 0.3).toFixed(3)),
    endSec: Number((seg(62).startSec + 3.2).toFixed(3)),
    loop: false,
    volume: 0.48,
  },

  // Scene 4
  {
    id: "s4-evening-crickets",
    file: "audio/sfx-evening-crickets.mp3",
    name: "evening-crickets",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s4-amloki-roof-patter",
    file: "audio/sfx-amloki-roof-patter.mp3",
    name: "amloki-roof-patter",
    startSec: Number((seg(63).startSec + 1.2).toFixed(3)),
    endSec: Number((seg(63).startSec + 3.7).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s4-night-jackals",
    file: "audio/sfx-night-jackals.mp3",
    name: "night-jackals",
    startSec: Number((seg(63).startSec + 3.5).toFixed(3)),
    endSec: Number((seg(63).startSec + 7.5).toFixed(3)),
    loop: false,
    volume: 0.44,
  },
  {
    id: "s4-ektara-sad",
    file: "audio/sfx-ektara-sad.mp3",
    name: "ektara-sad",
    startSec: Number((seg(65).startSec - 0.4).toFixed(3)),
    endSec: Number((seg(72).startSec - 0.2).toFixed(3)),
    loop: true,
    volume: 0.22,
  },
  {
    id: "s4-fence-pry-creak",
    file: "audio/sfx-fence-pry-creak.mp3",
    name: "fence-pry-creak",
    startSec: Number((seg(72).startSec - 0.2).toFixed(3)),
    endSec: Number((seg(72).startSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.68,
  },

  // Scene 5
  {
    id: "s5-tension-drum",
    file: "audio/sfx-tension-drum.mp3",
    name: "tension-drum",
    startSec: SCENE_TIMES.s5Start,
    endSec: Number(seg(102).endSec.toFixed(3)),
    loop: true,
    volume: 0.24,
  },
  {
    id: "s5-knife-unsheathe",
    file: "audio/sfx-knife-unsheathe.mp3",
    name: "knife-unsheathe",
    startSec: Number((seg(84).startSec + 4.0).toFixed(3)),
    endSec: Number((seg(84).startSec + 5.8).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s5-kupi-shatter-flame",
    file: "audio/sfx-kupi-shatter-flame.mp3",
    name: "kupi-shatter-flame",
    startSec: Number((seg(86).startSec + 2.8).toFixed(3)),
    endSec: Number((seg(86).startSec + 5.3).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s5-oil-tin-clang",
    file: "audio/sfx-oil-tin-clang.mp3",
    name: "oil-tin-clang",
    startSec: Number((seg(93).startSec + 5.6).toFixed(3)),
    endSec: Number((seg(93).startSec + 7.6).toFixed(3)),
    loop: false,
    volume: 0.8,
  },
  {
    id: "s5-nightguard-whistle",
    file: "audio/sfx-nightguard-whistle.mp3",
    name: "nightguard-whistle",
    startSec: Number((seg(98).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(99).startSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s5-torches-crowd-rush",
    file: "audio/sfx-torches-crowd-rush.mp3",
    name: "torches-crowd-rush",
    startSec: Number((seg(99).startSec + 1.0).toFixed(3)),
    endSec: Number(seg(100).endSec.toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 6
  {
    id: "s6-dawn-fog-breeze",
    file: "audio/sfx-dawn-fog-breeze.mp3",
    name: "dawn-fog-breeze",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s6-emotional-pad",
    file: "audio/sfx-emotional-pad.mp3",
    name: "emotional-pad",
    startSec: Number((seg(113).startSec - 0.4).toFixed(3)),
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.24,
  },
  {
    id: "s6-brass-keys-jingle",
    file: "audio/sfx-brass-keys-jingle.mp3",
    name: "brass-keys-jingle",
    startSec: Number((seg(115).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(116).startSec + 1.8).toFixed(3)),
    loop: false,
    volume: 0.58,
  },

  // Scene 7
  {
    id: "s7-village-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number((seg(137).endSec + 0.5).toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s7-flute-warm",
    file: "audio/sfx-flute-theme-warm.mp3",
    name: "flute-theme-warm",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number((seg(137).endSec + 0.2).toFixed(3)),
    loop: true,
    volume: 0.2,
  },
  {
    id: "s7-scale-balance-clink",
    file: "audio/sfx-scale-balance-clink.mp3",
    name: "scale-balance-clink",
    startSec: Number((seg(125).startSec + 3.8).toFixed(3)),
    endSec: Number((seg(125).startSec + 5.8).toFixed(3)),
    loop: false,
    volume: 0.54,
  },
  {
    id: "s7-coin-clink",
    file: "audio/sfx-coin-clink.mp3",
    name: "coin-clink",
    startSec: Number((seg(128).startSec + 1.2).toFixed(3)),
    endSec: Number((seg(128).startSec + 2.7).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s7-dotara-outro",
    file: "audio/sfx-dotara-moral-outro.mp3",
    name: "dotara-moral-outro",
    startSec: Number((seg(137).endSec + 0.1).toFixed(3)),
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
  "রতননন—": "রতন",
  "রতননন": "রতন",
  "চাচাআআ—?": "চাচা?",
  "চাচাআআ—?!": "চাচা?!",
  "চাচাআআ—!": "চাচা!",
  "রেএএ?!": "রে?!",
  "রেএএ—!": "রে!",
  "আল্লাআআ...": "আল্লা...",
  "বাঁচাআআও—!": "বাঁচাও!",
  "ডাকাততত!": "ডাকাত!",
  "সববাই": "সব্বাই",
  "সববাই?": "সব্বাই?",
  "সববাই।": "সব্বাই!",
  "সববাই,": "সব্বাই,",
  "সজ্জোয়ান": "সৎ জোয়ান",
  "সজ্জোয়ান?": "সৎ জোয়ান?",
  "সজ্জোয়ান,": "সৎ জোয়ান,",
  "সজ্জোয়ান।": "সৎ জোয়ান!",

  // Scribe v3 English-loan & rural Bangla fixes
  "Member": "মেম্বার",
  "Member।": "মেম্বার।",
  "Member,": "মেম্বার,",
  "bandage": "ব্যান্ডেজ",
  "Store": "স্টোর",
  "store,": "স্টোর —",
  "torch": "টর্চ",
  "সিদেল": "সিঁদেল",
  "ফ্যাটচ।": "ফ্যাচ!",
  "মচরাইয়া": "মোচড়াইয়া",
  "কুকরে": "কুঁকড়ে",
  "ফ্যাকাসে": "ফ্যাকাশে",
  "সারারাইত": "সারা রাইত",
  "পায়ও": "পাইও",
  "কানদেন": "কান্দেন",
  "মুটিগিরি": "মুটেগিরি",
  "গহীন": "গহিন",
  "মাগো!": "মা গো...",
  "চালডালের": "চাল-ডালের",
  "ফাক": "ফাঁক",
  "নইলে": "নইলে",
  "হুইট-হুইট!": "হুইট-হুইট!",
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

    // Scribe transcribed "ক্যাশবাক্সে/ক্যাশবাক্সের/ক্যাশবাক্সটা/ক্যাশবাক্স" as English "Cash Box..."
    if (/^cash$/i.test(curr.text) && next && /^box/i.test(next.text)) {
      let bn = "ক্যাশবাক্স";
      if (/^boxের$/i.test(next.text)) bn = "ক্যাশবাক্সের";
      else if (/^boxটা$/i.test(next.text)) bn = "ক্যাশবাক্সটা";
      else if (/^boxে$/i.test(next.text)) bn = "ক্যাশবাক্সে";
      else if (/^box[।!?]?$/i.test(next.text)) {
        bn = segIdx === 44 ? "ক্যাশবাক্সে" : next.text.endsWith("।") ? "ক্যাশবাক্স।" : "ক্যাশবাক্স";
      }
      out.push({ text: bn, start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Scribe transcribed "সাইনবোর্ড" / "সাইনবোর্ডের" as "sign board" / "sign boardের"
    if (/^sign$/i.test(curr.text) && next && /^board/i.test(next.text)) {
      const bn = /ের/.test(next.text) ? "সাইনবোর্ডের" : "সাইনবোর্ড—";
      out.push({ text: bn, start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 2: "হাতে" + "হাতে" -> "হাতেনাতে"
    if (segIdx === 2 && curr.text === "হাতে" && next && next.text === "হাতে") {
      out.push({ text: "হাতেনাতে", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 6: "তেল" + "নুনওয়ালা" -> "তেল-নুনওয়ালা"
    if (segIdx === 6 && curr.text === "তেল" && next && next.text === "নুনওয়ালা") {
      out.push({ text: "তেল-নুনওয়ালা", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 13: "কাদা" + "পাথর" -> "কাদা-পাথর"
    if (segIdx === 13 && curr.text === "কাদা" && next && next.text === "পাথর") {
      out.push({ text: "কাদা-পাথর", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 16: Scribe misheard "কাইটা" as "থাইকা" + "একটা"
    if (segIdx === 16 && curr.text === "থাইকা" && next && next.text === "একটা") {
      out.push({ text: "কাইটা", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 41: "গিলাইতে" + "ছিল" -> "গিলাইতেছিল"
    if (segIdx === 41 && curr.text === "গিলাইতে" && next && next.text === "ছিল") {
      out.push({ text: "গিলাইতেছিল", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 72: "ক্যাচ!" + "কড়াত!" -> "ক্যাঁচ—কড়াত!"
    if (segIdx === 72 && curr.text === "ক্যাচ!" && next && next.text === "কড়াত!") {
      out.push({ text: "ক্যাঁচ—কড়াত!", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 88: "আহ" + "আহ" -> "আআহ্—!"
    if (segIdx === 88 && curr.text === "আহ" && next && next.text === "আহ") {
      out.push({ text: "আআহ্—!", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 98: "ডাকাত" + "তো" + "তো" -> "ডাকাত!"
    if (
      segIdx === 98 &&
      curr.text === "ডাকাত" &&
      next &&
      next.text === "তো" &&
      third &&
      third.text === "তো"
    ) {
      out.push({ text: "ডাকাত!", start: curr.start, end: third.end, type: "word" });
      j += 2;
      continue;
    }

    // Seg 99: "Wait," + "wait" -> "হুইট-হুইট!"
    if (segIdx === 99 && /^wait,?$/i.test(curr.text) && next && /^wait/i.test(next.text)) {
      out.push({ text: "হুইট-হুইট!", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 101: "সব" + "বাড়ির" -> "সব্বাইরে"
    if (segIdx === 101 && curr.text === "সব" && next && next.text === "বাড়ির") {
      out.push({ text: "সব্বাইরে", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 123: "দান" + "আজ" -> "দারাজ"
    if (segIdx === 123 && curr.text === "দান" && next && next.text === "আজ") {
      out.push({ text: "দারাজ", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Seg 136: "পাহারারে" -> "পাহারা রে"
    if (curr.text === "পাহারারে") {
      const mid = Number(((curr.start + curr.end) / 2).toFixed(3));
      out.push({ text: "পাহারা", start: curr.start, end: mid, type: "word" });
      out.push({ text: "রে", start: mid, end: curr.end, type: "word" });
      continue;
    }

    let text = SINGLE_WORD_FIXES[curr.text] ?? curr.text;

    // Context-specific Scribe fixes
    if (curr.text === "মালিক" && next && /^মাস্টার/.test(next.text)) {
      text = "মালেক";
    } else if (segIdx === 11 && text === "নেই") {
      text = "নিই";
    } else if (segIdx === 65 && text === "লাল" && next && next.text === "লাল") {
      out.push({ text: "লাল-নীল", start: curr.start, end: next.end, type: "word" });
      j++;
      continue;
    } else if (segIdx === 73 && text === "আই") {
      text = "অ্যাই";
    } else if (segIdx === 82 && text === "তো") {
      text = "তোর";
    } else if (segIdx === 90 && text === "চেরা") {
      text = "চিইরা";
    } else if (segIdx === 114 && text === "কাঁচ") {
      text = "কাচ";
    } else if (segIdx === 118 && text === "জিতা") {
      text = "জিতাইয়া";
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
