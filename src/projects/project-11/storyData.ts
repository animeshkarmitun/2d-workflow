import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-11/voice-segments.json";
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
  | "rabeya"
  | "arif"
  | "sharmin"
  | "saleh"
  | "tanvir"
  | "sumi";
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
  female: "rabeya",
  rabeya: "rabeya",
  ratan: "arif",
  arif: "arif",
  morjina: "sharmin",
  sharmin: "sharmin",
  malek: "saleh",
  saleh: "saleh",
  deep: "tanvir",
  tanvir: "tanvir",
  shapla: "sumi",
  sumi: "sumi",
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
export const VOICEOVER_OFFSET_SEC = 2.0; // 2s quiet morning study establishing shot
export const END_TAIL_SEC = 9.0; // Sunset pullback + Baul flute climax + moral end card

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
); // 755s (12m 35s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 13], // Scene 1: পুরনো বৈঠকখানা ও ফ্ল্যাশব্যাক স্মৃতি — সকাল
  [14, 25], // Scene 2: আধুনিক ডাইনিং স্পেস ও রান্নাঘর — দুপুর
  [26, 37], // Scene 3: বারান্দার এক কোণ — লাঞ্ছনার চূড়ান্ত সীমা
  [38, 46], // Scene 4: শহরের বৃষ্টির রাস্তা ও বাসস্ট্যান্ড — বিতাড়িত মা
  [47, 59], // Scene 5: সরকারি সার্কিট হাউজের গেস্টরুম — ছাত্রের সন্ধান
  [60, 70], // Scene 6: আরিফের ফ্ল্যাট — অহংকারের পতন ও লজ্জার মুখোশ
  [71, 81], // Scene 7: নতুন বিদ্যাপীঠ ও সুসজ্জিত শিক্ষক পল্লী — রক্তিম সূর্যাস্ত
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

export const STORY_TITLE = "মাস্টারণীর শেষ ঠিকানা";
export const STORY_SUBTITLE = "The Teacher's Shelter";
export const END_CARD_TEXT =
  "রক্তের আত্মীয় হয়তো সম্পত্তি আর স্বার্থ চেনে, কিন্তু গুরুর বিলিয়ে দেওয়া শিক্ষার ঋণ কোনোদিন তামাদি হয় না।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  rabeya: { label: "রাবেয়া খাতুন", color: "#f472b6" },
  arif: { label: "আরিফ", color: "#fb923c" },
  sharmin: { label: "শারমিন", color: "#f87171" },
  saleh: { label: "সালেহ আহমেদ", color: "#fbbf24" },
  tanvir: { label: "ম্যাজিস্ট্রেট তানভীর", color: "#38bdf8" },
  sumi: { label: "ডা. সুমি", color: "#34d399" },
};

export const PROJECT11_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: পুরনো বৈঠকখানা ও ফ্ল্যাশব্যাক স্মৃতি — সকাল
  {
    id: "s1-esraj-sitar-sorrow",
    file: "audio/sfx-esraj-sitar-sorrow.mp3",
    name: "esraj-sitar-sorrow",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s1-paper-rustle",
    file: "audio/sfx-paper-rustle.mp3",
    name: "paper-rustle",
    startSec: Number((seg(9).startSec + 2.6).toFixed(3)),
    endSec: Number((seg(9).startSec + 4.6).toFixed(3)),
    loop: false,
    volume: 0.55,
  },

  // Scene 2: আধুনিক ডাইনিং স্পেস ও রান্নাঘর — দুপুর
  {
    id: "s2-room-fan-hum",
    file: "audio/sfx-room-fan-hum.mp3",
    name: "room-fan-hum",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.14,
  },
  {
    id: "s2-dining-cutlery-clink",
    file: "audio/sfx-dining-cutlery-clink.mp3",
    name: "dining-cutlery-clink",
    startSec: Number((seg(15).startSec + 0.3).toFixed(3)),
    endSec: Number((seg(15).startSec + 2.5).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s2-deep-sigh",
    file: "audio/sfx-deep-sigh.mp3",
    name: "deep-sigh",
    startSec: Number((seg(25).startSec - 0.6).toFixed(3)),
    endSec: Number((seg(25).startSec + 1.2).toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 3: বারান্দার এক কোণ — লাঞ্ছনার চূড়ান্ত সীমা
  {
    id: "s3-balcony-rain-gust",
    file: "audio/sfx-balcony-rain-gust.mp3",
    name: "balcony-rain-gust",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.19,
  },
  {
    id: "s3-asthma-cough-wheeze",
    file: "audio/sfx-asthma-cough-wheeze.mp3",
    name: "asthma-cough-wheeze",
    startSec: Number((seg(28).startSec + 1.2).toFixed(3)),
    endSec: Number((seg(28).startSec + 3.8).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s3-glass-bottle-shatter",
    file: "audio/sfx-glass-bottle-shatter.mp3",
    name: "glass-bottle-shatter",
    startSec: Number((seg(28).endSec - 0.9).toFixed(3)),
    endSec: Number((seg(28).endSec + 0.7).toFixed(3)),
    loop: false,
    volume: 0.64,
  },
  {
    id: "s3-trunk-thud-wet",
    file: "audio/sfx-trunk-thud-wet.mp3",
    name: "trunk-thud-wet",
    startSec: Number((seg(35).endSec - 1.3).toFixed(3)),
    endSec: Number((seg(35).endSec + 0.5).toFixed(3)),
    loop: false,
    volume: 0.64,
  },

  // Scene 4: শহরের বৃষ্টির রাস্তা ও বাসস্ট্যান্ড — বিতাড়িত মা
  {
    id: "s4-heavy-monsoon-rain",
    file: "audio/sfx-heavy-monsoon-rain.mp3",
    name: "heavy-monsoon-rain",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s4-thunder-rumble-distant",
    file: "audio/sfx-thunder-rumble-distant.mp3",
    name: "thunder-rumble-distant",
    startSec: Number((SCENE_TIMES.s4Start + 0.5).toFixed(3)),
    endSec: Number((SCENE_TIMES.s4Start + 3.7).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s4-melancholic-rain-flute",
    file: "audio/sfx-melancholic-rain-flute.mp3",
    name: "melancholic-rain-flute",
    startSec: Number(seg(40).startSec.toFixed(3)),
    endSec: Number((seg(43).startSec + 4.0).toFixed(3)),
    loop: true,
    volume: 0.19,
  },
  {
    id: "s4-asthma-cough-wheeze",
    file: "audio/sfx-asthma-cough-wheeze.mp3",
    name: "asthma-cough-wheeze",
    startSec: Number((seg(42).startSec + 0.8).toFixed(3)),
    endSec: Number((seg(42).startSec + 3.2).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s4-pajero-brake-screech",
    file: "audio/sfx-pajero-brake-screech.mp3",
    name: "pajero-brake-screech",
    startSec: Number((seg(43).endSec - 1.5).toFixed(3)),
    endSec: Number((seg(43).endSec + 0.7).toFixed(3)),
    loop: false,
    volume: 0.62,
  },

  // Scene 5: সরকারি সার্কিট হাউজের গেস্টরুম — ছাত্রের সন্ধান
  {
    id: "s5-circuit-house-quiet",
    file: "audio/sfx-circuit-house-quiet.mp3",
    name: "circuit-house-quiet",
    startSec: SCENE_TIMES.s5Start,
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.15,
  },
  {
    id: "s5-tanpura-cello-climax",
    file: "audio/sfx-tanpura-cello-climax.mp3",
    name: "tanpura-cello-climax",
    startSec: Number(seg(52).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.21,
  },

  // Scene 6: আরিফের ফ্ল্যাট — অহংকারের পতন ও লজ্জার মুখোশ
  {
    id: "s6-police-boot-steps",
    file: "audio/sfx-police-boot-steps.mp3",
    name: "police-boot-steps",
    startSec: Number((SCENE_TIMES.s6Start + 0.2).toFixed(3)),
    endSec: Number((SCENE_TIMES.s6Start + 2.6).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s6-wireless-radio-beep",
    file: "audio/sfx-wireless-radio-beep.mp3",
    name: "wireless-radio-beep",
    startSec: Number((SCENE_TIMES.s6Start + 3.0).toFixed(3)),
    endSec: Number((SCENE_TIMES.s6Start + 4.8).toFixed(3)),
    loop: false,
    volume: 0.48,
  },
  {
    id: "s6-table-knock-firm",
    file: "audio/sfx-table-knock-firm.mp3",
    name: "table-knock-firm",
    startSec: Number((seg(63).startSec - 0.5).toFixed(3)),
    endSec: Number((seg(63).startSec + 1.1).toFixed(3)),
    loop: false,
    volume: 0.64,
  },
  {
    id: "s6-paper-rustle",
    file: "audio/sfx-paper-rustle.mp3",
    name: "paper-rustle",
    startSec: Number((seg(65).startSec + 4.2).toFixed(3)),
    endSec: Number((seg(65).startSec + 6.0).toFixed(3)),
    loop: false,
    volume: 0.54,
  },

  // Scene 7: নতুন বিদ্যাপীঠ ও সুসজ্জিত শিক্ষক পল্লী — রক্তিম সূর্যাস্ত
  {
    id: "s7-children-school-laughter",
    file: "audio/sfx-children-school-laughter.mp3",
    name: "children-school-laughter",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number(seg(80).startSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s7-sunset-flute-baul-climax",
    file: "audio/sfx-sunset-flute-baul-climax.mp3",
    name: "sunset-flute-baul-climax",
    startSec: Number(seg(80).startSec.toFixed(3)),
    endSec: TOTAL_DURATION_SEC,
    loop: false,
    volume: 0.34,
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
  ribbon: "রিবন",
  "স্লেপিয়া": "সেপিয়া",
  "ঢুলল": "ঢুকল",
  "inhalerটা": "ইনহেলারটা",
  "inhaler!": "ইনহেলার!",
  inhaler: "ইনহেলার",
  "பொঁটলা": "পোঁটলা",
  "wheelের": "উইলের",
  "classroom-এ": "ক্লাসরুমে",
  "bench-এর": "বেঞ্চের",
  Pajero: "পাজেরো",
  brake: "ব্রেক",
  "Driver,": "ড্রাইভার,",
  "torchের": "টর্চের",
  "Madam।": "ম্যাডাম।",
  "Madam,": "ম্যাডাম,",
  Madam: "ম্যাডাম",
  Circuit: "সার্কিট",
  "House-এ": "হাউজে",
  "House-এর": "হাউজের",
  "guestroom।": "গেস্টরুম।",
  saline: "স্যালাইন",
  stand: "স্ট্যান্ড",
  nebulizer: "নেবুলাইজার",
  "machine।": "মেশিন।",
  Magistrate: "ম্যাজিস্ট্রেট",
  stethoscope: "স্টেথোস্কোপ",
  class: "ক্লাস",
  "eight-এর": "এইটের",
  "board-এর": "বোর্ডের",
  form: "ফর্ম",
  note: "নোট",
  police: "পুলিশ",
  "flat-এর": "ফ্ল্যাটের",
  drawing: "ড্রয়িং",
  "room-এ": "রুমে",
  "Mrs.": "মিসেস",
  "Sir,": "স্যার,",
  please: "প্লিজ,",
  pocket: "পকেট",
  document: "ডকুমেন্ট",
  "Mr.": "মি.",
  school: "স্কুল",
  coffee: "কফি",
  Camera: "ক্যামেরা",
  zoom: "জুম",
  out: "আউট",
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

    // Seg 11: Scribe merged "জমি খারিজের" -> "জমিখারিজের"
    if (curr.text === "জমিখারিজের") {
      const mid = Number(((curr.start + curr.end) / 2).toFixed(3));
      out.push({ text: "জমি", start: curr.start, end: mid, type: "word" });
      out.push({ text: "খারিজের", start: mid, end: curr.end, type: "word" });
      continue;
    }

    // Seg 43: Scribe mis-heard "বৃষ্টি চিরে" -> "বৃষ্টির চিঁড়ে"
    if (
      segIdx === 43 &&
      curr.text === "বৃষ্টির" &&
      next &&
      next.text === "চিঁড়ে"
    ) {
      out.push({ text: "বৃষ্টি", start: curr.start, end: curr.end, type: "word" });
      out.push({ text: "চিরে", start: next.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 53: Scribe split "ফিল-আপ" -> "fill" + "up"
    if (curr.text === "fill" && next && next.text === "up") {
      out.push({ text: "ফিল-আপ", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 65: Scribe heard "জোড়" as "জোর"
    if (segIdx === 65 && curr.text === "জোর") {
      out.push({ text: "জোড়", start: curr.start, end: curr.end, type: "word" });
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
