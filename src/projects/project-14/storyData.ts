import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-14/voice-segments.json";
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
  | "alamgir"
  | "makbul"
  | "rahela"
  | "latifa"
  | "masum"
  | "tekka";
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
  narrator: "narrator",
  sabbir_narrator: "narrator",
  kalam: "alamgir",
  alamgir: "alamgir",
  matobbor: "makbul",
  makbul: "makbul",
  female: "rahela",
  rahela: "rahela",
  nupur: "latifa",
  latifa: "latifa",
  tomiz: "masum",
  masum: "masum",
  habul: "tekka",
  tekka: "tekka",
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
export const VOICEOVER_OFFSET_SEC = 2.0; // 2s morning Shikdar drawing room establishing shot
export const END_TAIL_SEC = 8.5; // Floral teak bed to moonlit window zoom-out + moral end card

export const VOICE_SEGMENTS: VoiceSegment[] = voiceFile.segments.map((item) => ({
  ...item,
  speaker: toSemanticSpeaker(item.speaker),
}));

export const GLOBAL_VOICE_SEGMENTS: VoiceSegment[] = VOICE_SEGMENTS.map((item) => ({
  ...item,
  startSec: Number((item.startSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
  endSec: Number((item.endSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

const voiceTotalSec = voiceFile.totalDurationSec;
export const TOTAL_DURATION_SEC = Math.ceil(
  VOICEOVER_OFFSET_SEC + voiceTotalSec + END_TAIL_SEC
); // 850s (14m 10s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

export const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 18],   // Scene 1: মকবুল শিকদারের আলিশান বৈঠকখানা (সকাল এগারোটা)
  [19, 36],  // Scene 2: শিকদার বাড়ির সদর দরজা ও উঠান (ভুল মানুষের আগমন)
  [37, 60],  // Scene 3: বৈঠকখানা (চরম ভুল বোঝাবুঝির জেরা)
  [61, 79],  // Scene 4: বৈঠকখানা (লতিফার প্রবেশ ও মাপজোখের নাটক)
  [80, 99],  // Scene 5: সদর উঠান (আসল পাত্রের আগমন ও কাদা-কাণ্ড)
  [100, 116], // Scene 6: উঠানের শান্ত পরিবেশ (নতুন উপলব্ধি)
  [117, 130], // Scene 7: বিয়ের বাসর ঘর ও উঠান (এক মাস পর, সমাপ্তি)
];

// Deterministic dynamic shot cuts (max <= 5.4s hold per shot across all 7 scenes)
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

const formatShotKey = (n: number): string => `S${String(n).padStart(3, "0")}`;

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

export const STORY_TITLE = "খাঁটি সেগুন কাঠের পাত্র";
export const STORY_SUBTITLE = "The Solid Teak Groom";
export const END_CARD_TEXT =
  "আসল মূল্য দামি সিল্কের পাঞ্জাবি বা মিথ্যা অহংকারে নয়—খাঁটি চরিত্র, সৎ শ্রম আর বিনয়েই গড়ে ওঠে জীবনের সবচেয়ে মজবুত বন্ধন।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  alamgir: { label: "আলমগীর", color: "#38bdf8" },
  makbul: { label: "মকবুল শিকদার", color: "#f59e0b" },
  rahela: { label: "রাহেলা বেগম", color: "#f472b6" },
  latifa: { label: "লতিফা", color: "#fb7185" },
  masum: { label: "মাসুম বিএসসি", color: "#a78bfa" },
  tekka: { label: "টেক্কা", color: "#84cc16" },
};

export const PROJECT14_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: মকবুল শিকদারের আলিশান বৈঠকখানা (সকাল ১১:০০)
  {
    id: "s1-village-morning-birds",
    file: "audio/sfx-village-morning-birds.mp3",
    name: "village-morning-birds",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.15,
  },
  {
    id: "s1-tea-cup-clink",
    file: "audio/sfx-tea-cup-clink.mp3",
    name: "tea-cup-clink",
    startSec: Number((seg(7).startSec - 0.1).toFixed(3)),
    endSec: Number((seg(7).startSec + 1.9).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s1-curtain-rustle",
    file: "audio/sfx-curtain-rustle.mp3",
    name: "curtain-rustle",
    startSec: Number((seg(13).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(13).startSec + 1.7).toFixed(3)),
    loop: false,
    volume: 0.48,
  },

  // Scene 2: শিকদার বাড়ির সদর দরজা ও উঠান (ভুল মানুষের আগমন)
  {
    id: "s2-village-morning-birds",
    file: "audio/sfx-village-morning-birds.mp3",
    name: "village-morning-birds",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.14,
  },
  {
    id: "s2-goat-short",
    file: "audio/sfx-goat-short.mp3",
    name: "goat-short",
    startSec: Number((seg(20).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(20).startSec + 1.9).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s2-squeaky-shoes",
    file: "audio/sfx-squeaky-shoes.mp3",
    name: "squeaky-shoes",
    startSec: Number((seg(21).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(21).startSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s2-comic-drum-hit",
    file: "audio/sfx-comic-drum-hit.mp3",
    name: "comic-drum-hit",
    startSec: Number((seg(25).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(25).endSec + 1.5).toFixed(3)),
    loop: false,
    volume: 0.62,
  },

  // Scene 3: বৈঠকখানা (চরম ভুল বোঝাবুঝির জেরা)
  {
    id: "s3-afternoon-village-breeze",
    file: "audio/sfx-afternoon-village-breeze.mp3",
    name: "afternoon-village-breeze",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.13,
  },
  {
    id: "s3-ice-clink-glass",
    file: "audio/sfx-ice-clink-glass.mp3",
    name: "ice-clink-glass",
    startSec: Number((seg(39).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(39).startSec + 1.9).toFixed(3)),
    loop: false,
    volume: 0.54,
  },
  {
    id: "s3-cartoon-boing",
    file: "audio/sfx-cartoon-boing.mp3",
    name: "cartoon-boing",
    startSec: Number((seg(48).endSec - 0.15).toFixed(3)),
    endSec: Number((seg(48).endSec + 1.35).toFixed(3)),
    loop: false,
    volume: 0.64,
  },
  {
    id: "s3-table-knock-firm",
    file: "audio/sfx-table-knock-firm.mp3",
    name: "table-knock-firm",
    startSec: Number((seg(54).startSec + 0.8).toFixed(3)),
    endSec: Number((seg(54).startSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.58,
  },

  // Scene 4: বৈঠকখানা (লতিফার প্রবেশ ও মাপজোখের নাটক)
  {
    id: "s4-bansuri-folk-sweet",
    file: "audio/sfx-bansuri-folk-sweet.mp3",
    name: "bansuri-folk-sweet",
    startSec: SCENE_TIMES.s4Start,
    endSec: Number(seg(66).endSec.toFixed(3)),
    loop: true,
    volume: 0.17,
  },
  {
    id: "s4-tape-measure-zip",
    file: "audio/sfx-tape-measure-zip.mp3",
    name: "tape-measure-zip",
    startSec: Number((seg(66).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(66).endSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s4-record-scratch",
    file: "audio/sfx-record-scratch.mp3",
    name: "record-scratch",
    startSec: Number((seg(75).endSec - 0.15).toFixed(3)),
    endSec: Number((seg(75).endSec + 1.35).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s4-pin-drop-silence",
    file: "audio/sfx-pin-drop-silence.mp3",
    name: "pin-drop-silence",
    startSec: Number((seg(75).endSec + 0.3).toFixed(3)),
    endSec: Number((seg(75).endSec + 2.5).toFixed(3)),
    loop: false,
    volume: 0.42,
  },
  {
    id: "s4-clay-pot-shatter",
    file: "audio/sfx-clay-pot-shatter.mp3",
    name: "clay-pot-shatter",
    startSec: Number((seg(76).endSec - 0.8).toFixed(3)),
    endSec: Number((seg(76).endSec + 1.0).toFixed(3)),
    loop: false,
    volume: 0.6,
  },

  // Scene 5: সদর উঠান (আসল পাত্রের আগমন ও কাদা-কাণ্ড)
  {
    id: "s5-afternoon-village-breeze",
    file: "audio/sfx-afternoon-village-breeze.mp3",
    name: "afternoon-village-breeze",
    startSec: SCENE_TIMES.s5Start,
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.14,
  },
  {
    id: "s5-cng-auto-arrive",
    file: "audio/sfx-cng-auto-arrive.mp3",
    name: "cng-auto-arrive",
    startSec: Number((seg(81).endSec - 0.4).toFixed(3)),
    endSec: Number((seg(81).endSec + 2.8).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s5-comedy-horn-honk",
    file: "audio/sfx-comedy-horn-honk.mp3",
    name: "comedy-horn-honk",
    startSec: Number((seg(82).startSec + 0.4).toFixed(3)),
    endSec: Number((seg(82).startSec + 2.0).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s5-mud-splat-fall",
    file: "audio/sfx-mud-splat-fall.mp3",
    name: "mud-splat-fall",
    startSec: Number((seg(84).endSec - 0.15).toFixed(3)),
    endSec: Number((seg(84).endSec + 1.85).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s5-comic-drum-roll",
    file: "audio/sfx-comic-drum-roll.mp3",
    name: "comic-drum-roll",
    startSec: Number((seg(85).startSec + 0.8).toFixed(3)),
    endSec: Number((seg(85).startSec + 2.8).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s5-cng-zoom-off",
    file: "audio/sfx-cng-zoom-off.mp3",
    name: "cng-zoom-off",
    startSec: Number((seg(98).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(98).endSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.58,
  },

  // Scene 6: উঠানের শান্ত পরিবেশ (নতুন উপলব্ধি)
  {
    id: "s6-ektara-flute-peace",
    file: "audio/sfx-ektara-flute-peace.mp3",
    name: "ektara-flute-peace",
    startSec: SCENE_TIMES.s6Start,
    endSec: Number(seg(110).endSec.toFixed(3)),
    loop: true,
    volume: 0.17,
  },
  {
    id: "s6-shehnai-uplifting",
    file: "audio/sfx-shehnai-uplifting.mp3",
    name: "shehnai-uplifting",
    startSec: Number(seg(110).endSec.toFixed(3)),
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.2,
  },

  // Scene 7: বিয়ের বাসর ঘর ও উঠান (এক মাস পর, সমাপ্তি)
  {
    id: "s7-wedding-shehnai-finale",
    file: "audio/sfx-wedding-shehnai-finale.mp3",
    name: "wedding-shehnai-finale",
    startSec: SCENE_TIMES.s7Start,
    endSec: TOTAL_DURATION_SEC,
    loop: true,
    volume: 0.21,
  },
  {
    id: "s7-bangles-chime",
    file: "audio/sfx-bangles-chime.mp3",
    name: "bangles-chime",
    startSec: Number((seg(120).startSec + 0.2).toFixed(3)),
    endSec: Number((seg(120).startSec + 2.2).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s7-hearty-laugh",
    file: "audio/sfx-hearty-laugh.mp3",
    name: "hearty-laugh",
    startSec: Number((seg(128).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(128).endSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
];

const shiftedWords: WordTiming[] = transcript.words.map((w) => ({
  ...w,
  start: Number((w.start + VOICEOVER_OFFSET_SEC).toFixed(3)),
  end: Number((w.end + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

function findVoiceSegmentIndex(globalTimeSec: number): number {
  const exact = GLOBAL_VOICE_SEGMENTS.findIndex(
    (s) => globalTimeSec >= s.startSec - 0.08 && globalTimeSec <= s.endSec + 0.08
  );
  if (exact !== -1) return exact;

  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < GLOBAL_VOICE_SEGMENTS.length; i++) {
    const s = GLOBAL_VOICE_SEGMENTS[i];
    const dist =
      globalTimeSec < s.startSec
        ? s.startSec - globalTimeSec
        : globalTimeSec - s.endSec;
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

const SINGLE_WORD_FIXES: Record<string, string> = {
  // Normalize Scribe v3 stretched phonetic tokens, ASCII words, and mis-hearings to crisp Hind Siliguri Bangla
  "সিকদার": "শিকদার",
  "সিকদারের": "শিকদারের",
  "সিকদার।": "শিকদার।",
  "থাকবুনী?": "থাকব নি?",
  "বুনগান।": "গুণগান।",
  "হাঁটাইতাছে": "হাঁইটা আইতাছে",
  "木": "কাষ্ঠ",
  "মিস্ত্রি": "মিস্ত্রী",
  "মিস্ত্রির": "মিস্ত্রীর",
  "মিস্ত্রি।": "মিস্ত্রী।",
  "কাঠমিস্ত্রি": "কাষ্ঠমিস্ত্রী",
  "nervous": "নার্ভাস",
  "আটকে": "আঁতকে",
  "চরচর": "চড়চড়",
  "কোঁকরাইয়া": "কুঁকড়াইয়া",
  "হইবো": "হইব",
  "হইবো।": "হইব।",
  "হইবো?": "হইব?",
  "থাকবো": "থাকব",
  "পারবো।": "পারব।",
  "লাগবো?": "লাগব?",
  "কত্ত": "কত্তা",
  "উফফ!": "উফ!",
  "আহহহ": "আরে",
  "সু--": "শু—",
  "আশফালন": "আস্ফালন",
  "ছাবানে": "সাবানে",
  "ভাইই": "ভাই",
  "জোৎস্নার": "জ্যোৎস্নার",
  "জোৎস্না": "জ্যোৎস্না",
  "নববধু": "নববধূ",
  "হিরার": "হীরার",
  "ঘুনপোকাও": "ঘুণপোকাও",
  "মেহনতির": "মেহনতি",
  "টেক্কাআআ—!": "টেক্কা!",
  "কত্তাআআ—!": "কত্তা!",
  "রেএএ—!": "রে!",
  "গোওও—!": "গো!",
  "ওহোওও—!": "ওহো!",
  "হারামজাদাআআ—!": "হারামজাদা!",
  "ভাইইই": "ভাই",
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

    // Seg 8: Scribe misheard "সার" as "শার্ট"
    if (segIdx === 8 && curr.text === "শার্ট") {
      out.push({ ...curr, text: "সার" });
      continue;
    }

    // Seg 11 & 14: Scribe misheard "সারের" as "ষাঁড়ের"
    if ((segIdx === 11 || segIdx === 14) && curr.text === "ষাঁড়ের") {
      out.push({ ...curr, text: "সারের" });
      continue;
    }

    // Seg 22: "木" + "মিস্ত্রি" -> "কাষ্ঠমিস্ত্রী"
    if (curr.text === "木" && next?.text === "মিস্ত্রি") {
      out.push({ text: "কাষ্ঠমিস্ত্রী", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 33: stutter "আ-আ-আরে" -> "আরে"
    if (segIdx === 33 && curr.text.startsWith("আ-আ-আরে")) {
      out.push({ ...curr, text: "আরে" });
      continue;
    }

    // Seg 48: "কড়ি" + "কাট" -> "কড়িকাঠ"
    if (curr.text === "কড়ি" && next?.text === "কাট") {
      out.push({ text: "কড়িকাঠ", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 55: Scribe misheard "দাঁত" as "দাগ"
    if (segIdx === 55 && curr.text === "দাগ") {
      out.push({ ...curr, text: "দাঁত" });
      continue;
    }

    // Seg 70: Scribe misheard "ফিতা" as "পিটা"
    if (segIdx === 70 && curr.text === "পিটা") {
      out.push({ ...curr, text: "ফিতা" });
      continue;
    }

    // Seg 75 & 107 & 124: stutter "আ-আরে" / "আ-আসল"
    if (curr.text === "আ-আরে") {
      out.push({ ...curr, text: "আরে" });
      continue;
    }
    if (curr.text === "আ-আসল") {
      out.push({ ...curr, text: "আসল" });
      continue;
    }

    // Seg 83: "শিকদার" + "বাড়ির" -> "শিকদার বাড়ি"
    if (segIdx === 83 && curr.text === "বাড়ির") {
      out.push({ ...curr, text: "বাড়ি" });
      continue;
    }

    // Seg 92: "আজ" + "তো" + "কাদা" + "ভূত" -> "আস্ত কাদা-ভূত"
    if (
      segIdx === 92 &&
      curr.text === "আজ" &&
      next?.text === "তো" &&
      words[j + 2]?.text === "কাদা" &&
      words[j + 3]?.text === "ভূত"
    ) {
      out.push({ text: "আস্ত", start: curr.start, end: next.end, type: "word" });
      out.push({
        text: "কাদা-ভূত",
        start: words[j + 2].start,
        end: words[j + 3].end,
        type: "word",
      });
      j += 3;
      continue;
    }

    // Seg 102: "আমার" + "এই" -> "আমারই"
    if (segIdx === 102 && curr.text === "আমার" && next?.text === "এই") {
      out.push({ text: "আমারই", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 111: "নাড়ল।" + "সূচক!" -> "নাড়ল" + "হ্যাঁ-সূচক!"
    if (segIdx === 111 && curr.text === "নাড়ল।" && next?.text === "সূচক!") {
      out.push({ ...curr, text: "নাড়ল" });
      out.push({ ...next, text: "হ্যাঁ-সূচক!" });
      j += 1;
      continue;
    }

    // Seg 112: "ঘর" + "করে," -> "ঘর" + "গড়ে,"
    if (segIdx === 112 && curr.text === "করে,") {
      out.push({ ...curr, text: "গড়ে," });
      continue;
    }

    // Seg 129: "zoom" + "out" -> "জুম আউট"
    if (curr.text === "zoom" && next?.text === "out") {
      out.push({ text: "জুম আউট", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    const text = SINGLE_WORD_FIXES[curr.text] ?? curr.text;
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
