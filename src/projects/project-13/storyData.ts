import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-13/voice-segments.json";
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

export type CharacterId = "akash" | "nilufar" | "guard" | "dokandar";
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
  ratan: "akash",
  akash: "akash",
  female: "nilufar",
  nilufar: "nilufar",
  guard: "guard",
  dokandar: "dokandar",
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
export const VOICEOVER_OFFSET_SEC = 2.0; // 2s Dhaka morning narrow alley establishing shot
export const END_TAIL_SEC = 9.0; // Wet avenue horizon walk zoom-out + warm fade + moral end card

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
); // 776s (12m 56s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

export const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 13], // Scene 1: শহরের সরু গলি ও পার্কিং চত্বর — সকাল
  [14, 26], // Scene 2: অফিস ভবনের বাইরের খোলা পার্কিং লট — কয়েকদিন পর, সকাল
  [27, 40], // Scene 3: পার্কিং লটের কোণ ও ফুটপাত — নিয়মিত বিকেল
  [41, 55], // Scene 4: ধানমন্ডি লেকের পাড় — বাস্তবতা ও বিচ্ছেদের কুঠারাঘাত
  [56, 68], // Scene 5: শহরের ফ্লাইওভারের নিচের ফুটপাত — আত্মহত্যার কালো ছায়া
  [69, 79], // Scene 6: ফ্লাইওভারের নিচের সেই ফুটপাত — অপ্রত্যাশিত ভালোবাসা
  [80, 85], // Scene 7: জনমানবহীন ভেজা পিচঢালা রাজপথ — সমাপ্তি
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

export const STORY_TITLE = "ভালু ও একলা মানুষ";
export const STORY_SUBTITLE = "A Friend in the Rain";
export const END_CARD_TEXT =
  "সত্যিকারের ভালোবাসা কোনো প্রাসাদ বা ব্যাংক ব্যালেন্স খোঁজে না—একটু মমতা পেলে এই নিষ্ঠুর শহরেও একটি অবলা প্রাণী হয়ে উঠতে পারে মানুষের বেঁচে থাকার সবচেয়ে বড় আশ্রয়।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  akash: { label: "আকাশ", color: "#38bdf8" },
  nilufar: { label: "নিলুফার", color: "#f472b6" },
  guard: { label: "দারোয়ান চাচা", color: "#fbbf24" },
  dokandar: { label: "টং দোকানদার", color: "#a3e635" },
};

export const PROJECT13_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: শহরের সরু গলি ও পার্কিং চত্বর — সকাল
  {
    id: "s1-dhaka-morning-alley",
    file: "audio/sfx-dhaka-morning-alley.mp3",
    name: "dhaka-morning-alley",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s1-kettle-boil",
    file: "audio/sfx-kettle-boil.mp3",
    name: "kettle-boil",
    startSec: SCENE_TIMES.s1Start,
    endSec: Number((seg(4).startSec + 1.0).toFixed(3)),
    loop: true,
    volume: 0.13,
  },
  {
    id: "s1-motorcycle-rev",
    file: "audio/sfx-motorcycle-rev.mp3",
    name: "motorcycle-rev",
    startSec: Number((seg(4).endSec - 0.3).toFixed(3)),
    endSec: Number((seg(4).endSec + 2.7).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s1-dog-bark-fierce",
    file: "audio/sfx-dog-bark-fierce.mp3",
    name: "dog-bark-fierce",
    startSec: Number((seg(6).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(6).endSec + 2.4).toFixed(3)),
    loop: false,
    volume: 0.6,
  },

  // Scene 2: অফিস ভবনের বাইরের খোলা পার্কিং লট — কয়েকদিন পর, সকাল
  {
    id: "s2-lonely-piano",
    file: "audio/sfx-lonely-piano.mp3",
    name: "lonely-piano",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.18,
  },
  {
    id: "s2-dog-sniff-gulp",
    file: "audio/sfx-dog-sniff-gulp.mp3",
    name: "dog-sniff-gulp",
    startSec: Number((seg(21).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(21).endSec + 2.1).toFixed(3)),
    loop: false,
    volume: 0.54,
  },
  {
    id: "s2-dog-happy-whine",
    file: "audio/sfx-dog-happy-whine.mp3",
    name: "dog-happy-whine",
    startSec: Number((seg(24).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(24).endSec + 1.8).toFixed(3)),
    loop: false,
    volume: 0.56,
  },

  // Scene 3: পার্কিং লটের কোণ ও ফুটপাত — নিয়মিত বিকেল
  {
    id: "s3-city-dusk-ambience",
    file: "audio/sfx-city-dusk-ambience.mp3",
    name: "city-dusk-ambience",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.15,
  },
  {
    id: "s3-dog-joy-pant",
    file: "audio/sfx-dog-joy-pant.mp3",
    name: "dog-joy-pant",
    startSec: Number((seg(31).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(31).endSec + 2.6).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s3-biscuit-crunch",
    file: "audio/sfx-biscuit-crunch.mp3",
    name: "biscuit-crunch",
    startSec: Number((seg(33).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(33).endSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 4: ধানমন্ডি লেকের পাড় — বাস্তবতা ও বিচ্ছেদের কুঠারাঘাত
  {
    id: "s4-sorrow-cello",
    file: "audio/sfx-sorrow-cello.mp3",
    name: "sorrow-cello",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.19,
  },
  {
    id: "s4-thunder-distant",
    file: "audio/sfx-thunder-distant.mp3",
    name: "thunder-distant",
    startSec: Number((seg(41).endSec - 0.3).toFixed(3)),
    endSec: Number((seg(41).endSec + 2.7).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s4-rose-drop-wind",
    file: "audio/sfx-rose-drop-wind.mp3",
    name: "rose-drop-wind",
    startSec: Number((seg(47).endSec - 0.8).toFixed(3)),
    endSec: Number((seg(47).endSec + 1.0).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s4-sudden-rain-thunder",
    file: "audio/sfx-sudden-rain-thunder.mp3",
    name: "sudden-rain-thunder",
    startSec: Number((seg(54).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(54).endSec + 3.8).toFixed(3)),
    loop: false,
    volume: 0.64,
  },

  // Scene 5: শহরের ফ্লাইওভারের নিচের ফুটপাত — আত্মহত্যার কালো ছায়া
  {
    id: "s5-heavy-rain-flyover",
    file: "audio/sfx-heavy-rain-flyover.mp3",
    name: "heavy-rain-flyover",
    startSec: SCENE_TIMES.s5Start,
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s5-emotional-pad-dark",
    file: "audio/sfx-emotional-pad-dark.mp3",
    name: "emotional-pad-dark",
    startSec: SCENE_TIMES.s5Start,
    endSec: Number(seg(63).startSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s5-car-horn-rush",
    file: "audio/sfx-car-horn-rush.mp3",
    name: "car-horn-rush",
    startSec: Number((seg(61).endSec - 0.3).toFixed(3)),
    endSec: Number((seg(61).endSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.62,
  },

  // Scene 6: ফ্লাইওভারের নিচের সেই ফুটপাত — অপ্রত্যাশিত ভালোবাসা
  {
    id: "s6-drizzle-night-soft",
    file: "audio/sfx-drizzle-night-soft.mp3",
    name: "drizzle-night-soft",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.17,
  },
  {
    id: "s6-bread-thud",
    file: "audio/sfx-bread-thud.mp3",
    name: "bread-thud",
    startSec: Number((seg(72).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(72).startSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s6-bansuri-flute-warm",
    file: "audio/sfx-bansuri-flute-warm.mp3",
    name: "bansuri-flute-warm",
    startSec: Number((seg(72).endSec + 0.1).toFixed(3)),
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.22,
  },

  // Scene 7: জনমানবহীন ভেজা পিচঢালা রাজপথ — সমাপ্তি
  {
    id: "s7-outro-flute-ektara-guitar",
    file: "audio/sfx-outro-flute-ektara-guitar.mp3",
    name: "outro-flute-ektara-guitar",
    startSec: SCENE_TIMES.s7Start,
    endSec: TOTAL_DURATION_SEC,
    loop: true,
    volume: 0.26,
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
  // Normalize Scribe v3 English/typo tokens to crisp Hind Siliguri Bangla script
  basement: "বেজমেন্ট",
  laptop: "ল্যাপটপ",
  bag: "ব্যাগ",
  helmet: "হেলমেট",
  brake: "ব্রেক",
  pickup: "পিকআপ",
  parking: "পার্কিং",
  tiffin: "টিফিন",
  box: "বক্স",
  bodyguard: "বডিগার্ড",
  pocket: "পকেট",
  packet: "প্যাকেট",
  biscuit: "বিস্কুট",
  "citizen।": "সিটিজেন,",
  family: "ফ্যামিলি",
  background: "ব্যাকগ্রাউন্ড",
  "Please,": "প্লিজ,",
  divider: "ডিভাইডার",
  rack: "র‍্যাক",
  "নীলুফার।": "নিলুফার।",
  "নীলুফার": "নিলুফার",
  "নীলুফারের": "নিলুফারের",
  "নীলু,": "নিলু,",
  "নীলু?": "নিলু?",
  "নীলু।": "নিলু!",
  "দুগদম": "দুকদম",
  "ফস্কে": "ফসকে",
  "ভালোকে": "ভালুকে",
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

    // Seg 1: "gate" + "এর" -> "গেটের"
    if (curr.text === "gate" && next?.text === "এর") {
      out.push({ text: "গেটের", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 5, 7, 12, 15, 28, 29: "bike" + suffix
    if (curr.text === "bike" && next) {
      if (next.text === "এ") {
        out.push({ text: "বাইকে", start: curr.start, end: next.end, type: "word" });
        j += 1;
        continue;
      }
      if (next.text === "এর") {
        out.push({ text: "বাইকের", start: curr.start, end: next.end, type: "word" });
        j += 1;
        continue;
      }
      if (next.text === "টা") {
        out.push({ text: "বাইকটা", start: curr.start, end: next.end, type: "word" });
        j += 1;
        continue;
      }
      if (next.text === "টার") {
        out.push({ text: "বাইকটার", start: curr.start, end: next.end, type: "word" });
        j += 1;
        continue;
      }
    }

    // Seg 8: Scribe misheard "ধুর" as "থু"
    if (segIdx === 8 && curr.text === "থু") {
      out.push({ text: "ধুর", start: curr.start, end: curr.end, type: "word" });
      continue;
    }

    // Seg 9 & 19: "helmet" + "এর" / "টা"
    if (curr.text === "helmet" && next) {
      if (next.text === "এর") {
        out.push({ text: "হেলমেটের", start: curr.start, end: next.end, type: "word" });
        j += 1;
        continue;
      }
      if (next.text === "টা") {
        out.push({ text: "হেলমেটটা", start: curr.start, end: next.end, type: "word" });
        j += 1;
        continue;
      }
    }

    // Seg 12: "parking" + "এ" -> "পার্কিংয়ে"
    if (curr.text === "parking" && next?.text === "এ") {
      out.push({ text: "পার্কিংয়ে", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 14: "lot" + "এ" -> "লটে"
    if (curr.text === "lot" && next?.text === "এ") {
      out.push({ text: "লটে", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 27: "lamp" + "post" + "গুলো" -> "ল্যাম্পপোস্টগুলো"
    if (
      curr.text === "lamp" &&
      next?.text === "post" &&
      words[j + 2]?.text === "গুলো"
    ) {
      out.push({
        text: "ল্যাম্পপোস্টগুলো",
        start: curr.start,
        end: words[j + 2].end,
        type: "word",
      });
      j += 2;
      continue;
    }

    // Seg 28: "seat" + "এর" -> "সিটের"
    if (curr.text === "seat" && next?.text === "এর") {
      out.push({ text: "সিটের", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 33: "biscuit" + "এর" -> "বিস্কুটের"
    if (curr.text === "biscuit" && next?.text === "এর") {
      out.push({ text: "বিস্কুটের", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 56 & 80: "নিয়ন" + "এর" -> "নিয়নের"
    if (curr.text === "নিয়ন" && next?.text === "এর") {
      out.push({ text: "নিয়নের", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 61: "রেলিং" + "এর" -> "রেলিংয়ের"
    if (curr.text === "রেলিং" && next?.text === "এর") {
      out.push({ text: "রেলিংয়ের", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 64: "ভা... ভালু?" misheard as "ভালো?"
    if (segIdx === 64 && curr.text === "ভালো?") {
      const mid = Number(((curr.start + curr.end) / 2).toFixed(3));
      out.push({ text: "ভা...", start: curr.start, end: mid, type: "word" });
      out.push({ text: "ভালু?", start: mid, end: curr.end, type: "word" });
      continue;
    }

    // Fix Scribe mis-hearing "ভালু" as "ভালো" (except seg 30 "ভালো থাকবেন" & seg 53 "ভালো থেকো")
    if (segIdx !== 30 && segIdx !== 53) {
      const bhaluMap: Record<string, string> = {
        ভালো: "ভালু",
        "ভালো।": "ভালু।",
        "ভালো,": "ভালু,",
        "ভালো?": "ভালু?",
        "ভালো!": "ভালু!",
      };
      if (bhaluMap[curr.text]) {
        out.push({ ...curr, text: bhaluMap[curr.text] });
        continue;
      }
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
