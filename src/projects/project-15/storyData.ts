import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-15/voice-segments.json";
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
  | "shuvro"
  | "mature_shuvro"
  | "kajol"
  | "ramzan"
  | "cousin"
  | "badamwala";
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
  ratan: "shuvro",
  shuvro: "shuvro",
  mature_shuvro: "mature_shuvro",
  female: "kajol",
  kajol: "kajol",
  elder: "ramzan",
  ramzan: "ramzan",
  bystander: "cousin",
  cousin: "cousin",
  dokandar: "badamwala",
  badamwala: "badamwala",
};

const toSemanticSpeaker = (raw: string, index: number): SpeakerId => {
  // Segment 114 is spoken aloud in-scene by mature Shuvro inside Scene 7
  if (index === 114) return "mature_shuvro";
  return RAW_TO_SEMANTIC_SPEAKER[raw] ?? "narrator";
};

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
export const VOICEOVER_OFFSET_SEC = 1.5; // 1.5s misty 3:15 AM Shalbon platform establishing shot
export const END_TAIL_SEC = 7.0; // Rising tracks toward sal-forest bend + clay doll & end card

export const VOICE_SEGMENTS: VoiceSegment[] = voiceFile.segments.map((item, idx) => ({
  ...item,
  speaker: toSemanticSpeaker(item.speaker, idx),
}));

export const GLOBAL_VOICE_SEGMENTS: VoiceSegment[] = VOICE_SEGMENTS.map((item) => ({
  ...item,
  startSec: Number((item.startSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
  endSec: Number((item.endSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

const voiceTotalSec = voiceFile.totalDurationSec;
export const TOTAL_DURATION_SEC = Math.ceil(
  VOICEOVER_OFFSET_SEC + voiceTotalSec + END_TAIL_SEC
); // 839s (13m 59s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

export const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 13],    // Scene 1: ভোররাতের কুয়াশা আর শালবন স্টেশন (হুক দৃশ্য, রাত ৩:১৫)
  [14, 33],   // Scene 2: উত্তরবঙ্গের পথে লোকাল ট্রেন ও প্রথম ভোর
  [34, 56],   // Scene 3: শালবনের ভোর, নকশি হাঁড়ি আর নীরব প্রতিশ্রুতি
  [57, 73],   // Scene 4: নানাবাড়ির উঠান, শিউলি ফুল আর অস্থির মন
  [74, 93],   // Scene 5: প্রতিশ্রুতির রাত, শূন্য প্ল্যাটফর্ম ও অজানা চর
  [94, 105],  // Scene 6: বহু শীত পেরিয়ে গোধূলির ট্রেন
  [106, 119], // Scene 7: রক্তিম গোধূলি, পুতুলের গল্প ও সমান্তরাল রেললাইন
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

export const STORY_TITLE = "শালবনের শেষ প্যাসেঞ্জার";
export const STORY_SUBTITLE = "The Midnight Stop at Shalbon";
export const END_CARD_TEXT =
  "কিছু ভালোবাসা পূর্ণতা পায় না ঠিকই—তবু তাদের নীরব স্মৃতিই মানুষকে সারাজীবন মানবিক করে রাখে।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  shuvro: { label: "শুভ্র", color: "#38bdf8" },
  mature_shuvro: { label: "পরিণত শুভ্র", color: "#7dd3fc" },
  kajol: { label: "কাজল", color: "#fb7185" },
  ramzan: { label: "রমজান মাস্টার", color: "#f59e0b" },
  cousin: { label: "মামাতো ভাই", color: "#a78bfa" },
  badamwala: { label: "বাদামওয়ালা", color: "#fbbf24" },
};

export const PROJECT15_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: ভোররাতের কুয়াশা আর শালবন স্টেশন (হুক দৃশ্য, রাত ৩:১৫)
  {
    id: "s1-dawn-fog-breeze",
    file: "audio/sfx-dawn-fog-breeze.mp3",
    name: "dawn-fog-breeze",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s1-train-idle-night",
    file: "audio/sfx-train-idle-night.mp3",
    name: "train-idle-night",
    startSec: SCENE_TIMES.s1Start,
    endSec: Number(seg(10).endSec.toFixed(3)),
    loop: true,
    volume: 0.16,
  },
  {
    id: "s1-train-siren-jerk",
    file: "audio/sfx-train-siren-jerk.mp3",
    name: "train-siren-jerk",
    startSec: Number((seg(9).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(9).endSec + 2.9).toFixed(3)),
    loop: false,
    volume: 0.62,
  },

  // Scene 2: উত্তরবঙ্গের পথে লোকাল ট্রেন ও প্রথম ভোর
  {
    id: "s2-train-clack-moving",
    file: "audio/sfx-train-clack-moving.mp3",
    name: "train-clack-moving",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number(seg(22).endSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s2-room-fan-hum",
    file: "audio/sfx-room-fan-hum.mp3",
    name: "room-fan-hum",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number(seg(24).endSec.toFixed(3)),
    loop: true,
    volume: 0.12,
  },
  {
    id: "s2-shutter-rattle-open",
    file: "audio/sfx-shutter-rattle-open.mp3",
    name: "shutter-rattle-open",
    startSec: Number((seg(24).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(24).endSec + 2.1).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s2-village-morning-birds",
    file: "audio/sfx-village-morning-birds.mp3",
    name: "village-morning-birds",
    startSec: Number(seg(25).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.16,
  },

  // Scene 3: শালবনের ভোর, নকশি হাঁড়ি আর নীরব প্রতিশ্রুতি
  {
    id: "s3-village-morning-birds",
    file: "audio/sfx-village-morning-birds.mp3",
    name: "village-morning-birds",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.12,
  },
  {
    id: "s3-bansuri-flute-warm",
    file: "audio/sfx-bansuri-flute-warm.mp3",
    name: "bansuri-flute-warm",
    startSec: SCENE_TIMES.s3Start,
    endSec: Number(seg(48).startSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s3-barefoot-steps",
    file: "audio/sfx-barefoot-steps.mp3",
    name: "barefoot-steps",
    startSec: Number((seg(40).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(40).endSec + 1.7).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s3-guard-whistle-flag",
    file: "audio/sfx-guard-whistle-flag.mp3",
    name: "guard-whistle-flag",
    startSec: Number((seg(47).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(47).endSec + 2.1).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s3-train-depart-mist",
    file: "audio/sfx-train-depart-mist.mp3",
    name: "train-depart-mist",
    startSec: Number((seg(54).endSec - 0.15).toFixed(3)),
    endSec: Number((seg(54).endSec + 3.05).toFixed(3)),
    loop: false,
    volume: 0.58,
  },

  // Scene 4: নানাবাড়ির উঠান, শিউলি ফুল আর অস্থির মন
  {
    id: "s4-afternoon-village-breeze",
    file: "audio/sfx-afternoon-village-breeze.mp3",
    name: "afternoon-village-breeze",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.14,
  },
  {
    id: "s4-ektara-flute-peace",
    file: "audio/sfx-ektara-flute-peace.mp3",
    name: "ektara-flute-peace",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s4-tea-cup-clink",
    file: "audio/sfx-tea-cup-clink.mp3",
    name: "tea-cup-clink",
    startSec: Number((seg(60).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(60).endSec + 1.9).toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 5: প্রতিশ্রুতির রাত, শূন্য প্ল্যাটফর্ম ও অজানা চর
  {
    id: "s5-night-crickets",
    file: "audio/sfx-night-crickets.mp3",
    name: "night-crickets",
    startSec: SCENE_TIMES.s5Start,
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s5-wheel-screech-brake",
    file: "audio/sfx-wheel-screech-brake.mp3",
    name: "wheel-screech-brake",
    startSec: Number((seg(76).endSec - 0.15).toFixed(3)),
    endSec: Number((seg(76).endSec + 2.85).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s5-goat-short",
    file: "audio/sfx-goat-short.mp3",
    name: "goat-short",
    startSec: Number((seg(79).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(79).endSec + 1.7).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s5-glass-window-knock",
    file: "audio/sfx-glass-window-knock.mp3",
    name: "glass-window-knock",
    startSec: Number((seg(81).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(81).endSec + 1.7).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s5-esraj-sitar-sorrow",
    file: "audio/sfx-esraj-sitar-sorrow.mp3",
    name: "esraj-sitar-sorrow",
    startSec: Number(seg(85).endSec.toFixed(3)),
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s5-train-siren-jerk",
    file: "audio/sfx-train-siren-jerk.mp3",
    name: "train-siren-jerk",
    startSec: Number((seg(90).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(90).endSec + 2.9).toFixed(3)),
    loop: false,
    volume: 0.58,
  },

  // Scene 6: বহু শীত পেরিয়ে গোধূলির ট্রেন
  {
    id: "s6-train-clack-moving",
    file: "audio/sfx-train-clack-moving.mp3",
    name: "train-clack-moving",
    startSec: SCENE_TIMES.s6Start,
    endSec: Number(seg(99).endSec.toFixed(3)),
    loop: true,
    volume: 0.15,
  },
  {
    id: "s6-sad-bamboo-flute",
    file: "audio/sfx-sad-bamboo-flute.mp3",
    name: "sad-bamboo-flute",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.18,
  },
  {
    id: "s6-paper-rustle",
    file: "audio/sfx-paper-rustle.mp3",
    name: "paper-rustle",
    startSec: Number((seg(96).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(96).endSec + 2.1).toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 7: রক্তিম গোধূলি, পুতুলের গল্প ও সমান্তরাল রেললাইন
  {
    id: "s7-sunset-flute-baul-climax",
    file: "audio/sfx-sunset-flute-baul-climax.mp3",
    name: "sunset-flute-baul-climax",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number(seg(116).endSec.toFixed(3)),
    loop: true,
    volume: 0.21,
  },
  {
    id: "s7-dry-sal-leaves-steps",
    file: "audio/sfx-dry-sal-leaves-steps.mp3",
    name: "dry-sal-leaves-steps",
    startSec: Number((seg(106).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(106).endSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s7-train-depart-mist",
    file: "audio/sfx-train-depart-mist.mp3",
    name: "train-depart-mist",
    startSec: Number((seg(115).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(115).endSec + 3.1).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s7-outro-flute-ektara-guitar",
    file: "audio/sfx-outro-flute-ektara-guitar.mp3",
    name: "outro-flute-ektara-guitar",
    startSec: Number(seg(116).endSec.toFixed(3)),
    endSec: TOTAL_DURATION_SEC,
    loop: true,
    volume: 0.22,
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
  // Normalize Scribe v3 numerals, mixed ASCII-Bangla tokens, and mis-hearings to pure Hind Siliguri Bangla
  "3:15।": "তিনটে পনেরো।",
  "22": "বাইশ",
  "10": "দশ",
  "বাদানির": "পাদানীর",
  "platform": "প্ল্যাটফর্ম",
  "platform।": "প্ল্যাটফর্ম।",
  "platformে": "প্ল্যাটফর্মে",
  "platformের": "প্ল্যাটফর্মের",
  "train": "ট্রেন",
  "train।": "ট্রেন।",
  "trainটা": "ট্রেনটা",
  "trainের": "ট্রেনের",
  "station": "স্টেশন",
  "stationে": "স্টেশনে",
  "stationের": "স্টেশনের",
  "master": "মাস্টার",
  "cabinের": "কেবিনের",
  "bulb।": "বাল্ব।",
  "breakের": "ব্রেকের",
  "ticket": "টিকিট",
  "universityর": "ভার্সিটির",
  "projectের": "প্রজেক্টের",
  "note": "নোট",
  "phone": "ফোন",
  "মৃতপাড়ায়": "মৃৎপাড়ায়",
  "মৃতপাড়ায়।": "মৃৎপাড়ায়।",
  "মৃতপাড়ার": "মৃৎপাড়ার",
  "মৃতপাড়ায়": "মৃৎপাড়ায়",
  "মৃতপাড়ার": "মৃৎপাড়ার",
  "জড়োসড়ো": "জড়সড়",
  "দাঁড়ায়": "দাঁড়ায়ে",
  "শ্বেওলা": "শেওলা",
  "কাঁচের": "কাচের",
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

    // Seg 16: Scribe misheard "খুঁড়িয়ে" as "ঘুরিয়ে"
    if (segIdx === 16 && curr.text === "ঘুরিয়ে") {
      out.push({ ...curr, text: "খুঁড়িয়ে" });
      continue;
    }

    // Seg 36: Scribe split "কাজলটানা" into "কাজলটা" + "না"
    if (segIdx === 36 && curr.text === "কাজলটা" && next?.text === "না") {
      out.push({ text: "কাজলটানা", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 37: Scribe misheard "গড়া" as "করা"
    if (segIdx === 37 && curr.text === "করা") {
      out.push({ ...curr, text: "গড়া" });
      continue;
    }

    // Seg 67: Scribe split "মামাতো" into "মামা" + "তো"
    if (segIdx === 67 && curr.text === "মামা" && next?.text === "তো") {
      out.push({ text: "মামাতো", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 110: Scribe misheard "বাড়ানো" as "বানানো"
    if (segIdx === 110 && curr.text === "বানানো") {
      out.push({ ...curr, text: "বাড়ানো" });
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
      (s.speaker === characterId ||
        (characterId === "shuvro" && s.speaker === "mature_shuvro")) &&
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
