import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-10/voice-segments.json";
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
  | "sumon"
  | "kader"
  | "matiur"
  | "sufiya"
  | "shimul"
  | "member";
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
  ratan: "sumon",
  sumon: "sumon",
  malek: "kader",
  kader: "kader",
  rohim: "matiur",
  matiur: "matiur",
  female: "sufiya",
  sufiya: "sufiya",
  habul: "shimul",
  shimul: "shimul",
  matobbor: "member",
  member: "member",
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
export const VOICEOVER_OFFSET_SEC = 2.0; // 2s scorching construction establishing shot
export const END_TAIL_SEC = 9.0; // Sunset pullback + Baul ektara/flute outro + moral end card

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
); // 751s (12m 31s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 12], // Scene 1: অচিন দেশের কনস্ট্রাকশন সাইট — চড়া দুপুর
  [13, 23], // Scene 2: দেশে সুমনের পাকা বাড়ি ও উঠান — মিষ্টি সকাল
  [24, 34], // Scene 3: ফোনের দুই প্রান্ত — স্প্লিট স্ক্রিন বৈপরীত্য
  [35, 43], // Scene 4: প্রবাসের মেস রুম — গভীর রাত ও কাদের ভাইয়ের উপলব্ধি
  [44, 57], // Scene 5: আন্ডারগ্রাউন্ড বেসমেন্ট — লাইভ ভিডিও কলে সত্যের মুখোমুখি
  [58, 65], // Scene 6: দেশের বাড়ি — আত্মোপলব্ধির অশ্রু ও শিমুলের পরিবর্তন
  [66, 78], // Scene 7: পরবাসের সমুদ্রতীরবর্তী পার্ক ও দেশের বাড়ি — আত্মিক শান্তি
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

export const STORY_TITLE = "অচিন দেশের ঘাম";
export const STORY_SUBTITLE = "Tears Across the Border";
export const END_CARD_TEXT =
  "নীতিবাক্য: মানুষকে বিচার করার আগে তার জুতোয় পা গলিয়ে পৃথিবীটা দেখতে হয় — একবার কষ্টটা অনুভব করলে দূরত্ব যতই হোক, ভালোবাসাই সব দেয়াল ভেঙে দেয়।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  sumon: { label: "সুমন", color: "#fb923c" },
  kader: { label: "কাদের ভাই", color: "#38bdf8" },
  matiur: { label: "মতিউর", color: "#f59e0b" },
  sufiya: { label: "সুফিয়া", color: "#f472b6" },
  shimul: { label: "শিমুল", color: "#a3e635" },
  member: { label: "মেম্বার", color: "#2dd4bf" },
};

export const PROJECT10_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: অচিন দেশের কনস্ট্রাকশন সাইট — চড়া দুপুর
  {
    id: "s1-construction-ambience",
    file: "audio/sfx-construction-site-ambience.mp3",
    name: "construction-site-ambience",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.18,
  },
  {
    id: "s1-metal-drill-cut",
    file: "audio/sfx-metal-drill-cut.mp3",
    name: "metal-drill-cut",
    startSec: Number((SCENE_TIMES.s1Start + 0.4).toFixed(3)),
    endSec: Number((SCENE_TIMES.s1Start + 3.6).toFixed(3)),
    loop: false,
    volume: 0.34,
  },
  {
    id: "s1-heavy-panting",
    file: "audio/sfx-heavy-panting.mp3",
    name: "heavy-panting",
    startSec: Number((seg(0).endSec - 0.6).toFixed(3)),
    endSec: Number((seg(0).endSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s1-metal-clank-drop",
    file: "audio/sfx-metal-clank-drop.mp3",
    name: "metal-clank-drop",
    startSec: Number((seg(2).startSec + 0.3).toFixed(3)),
    endSec: Number((seg(2).startSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s1-plastic-bottle-squeeze",
    file: "audio/sfx-plastic-bottle-squeeze.mp3",
    name: "plastic-bottle-squeeze",
    startSec: Number((seg(3).startSec + 0.5).toFixed(3)),
    endSec: Number((seg(3).startSec + 2.1).toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 2: দেশে সুমনের পাকা বাড়ি ও উঠান — মিষ্টি সকাল
  {
    id: "s2-village-morning-birds",
    file: "audio/sfx-village-morning-birds.mp3",
    name: "village-morning-birds",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.18,
  },
  {
    id: "s2-motorbike-rev",
    file: "audio/sfx-motorbike-rev.mp3",
    name: "motorbike-rev",
    startSec: Number((seg(14).startSec + 0.4).toFixed(3)),
    endSec: Number((seg(14).startSec + 3.4).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s2-pillar-kick-thud",
    file: "audio/sfx-pillar-kick-thud.mp3",
    name: "pillar-kick-thud",
    startSec: Number((seg(14).endSec - 1.1).toFixed(3)),
    endSec: Number((seg(14).endSec + 0.4).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s2-video-call-ringtone",
    file: "audio/sfx-video-call-ringtone.mp3",
    name: "video-call-ringtone",
    startSec: Number((seg(23).startSec - 0.1).toFixed(3)),
    endSec: Number((seg(23).startSec + 3.1).toFixed(3)),
    loop: false,
    volume: 0.62,
  },

  // Scene 3: ফোনের দুই প্রান্ত — স্প্লিট স্ক্রিন বৈপরীত্য
  {
    id: "s3-room-fan-hum",
    file: "audio/sfx-room-fan-hum.mp3",
    name: "room-fan-hum",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s3-call-disconnect-beep",
    file: "audio/sfx-call-disconnect-beep.mp3",
    name: "call-disconnect-beep",
    startSec: Number((seg(34).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(34).startSec + 2.1).toFixed(3)),
    loop: false,
    volume: 0.7,
  },
  {
    id: "s3-sad-flute-drone",
    file: "audio/sfx-sad-flute-drone.mp3",
    name: "sad-flute-drone",
    startSec: Number((seg(34).startSec + 1.4).toFixed(3)),
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.24,
  },

  // Scene 4: প্রবাসের মেস রুম — গভীর রাত ও কাদের ভাইয়ের উপলব্ধি
  {
    id: "s4-night-city-hum",
    file: "audio/sfx-night-city-hum.mp3",
    name: "night-city-hum",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s4-emotional-pad",
    file: "audio/sfx-emotional-pad.mp3",
    name: "emotional-pad",
    startSec: Number(seg(37).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.15,
  },

  // Scene 5: আন্ডারগ্রাউন্ড বেসমেন্ট — লাইভ ভিডিও কলে সত্যের মুখোমুখি
  {
    id: "s5-underground-drill-roar",
    file: "audio/sfx-underground-drill-roar.mp3",
    name: "underground-drill-roar",
    startSec: SCENE_TIMES.s5Start,
    endSec: Number(seg(54).startSec.toFixed(3)),
    loop: true,
    volume: 0.22,
  },
  {
    id: "s5-metal-sparks",
    file: "audio/sfx-metal-sparks.mp3",
    name: "metal-sparks",
    startSec: Number((seg(44).startSec + 2.8).toFixed(3)),
    endSec: Number((seg(44).startSec + 5.3).toFixed(3)),
    loop: false,
    volume: 0.45,
  },
  {
    id: "s5-cup-shatter",
    file: "audio/sfx-cup-shatter.mp3",
    name: "cup-shatter",
    startSec: Number((seg(49).endSec - 1.2).toFixed(3)),
    endSec: Number((seg(49).endSec + 0.6).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s5-rock-crash-thud",
    file: "audio/sfx-rock-crash-thud.mp3",
    name: "rock-crash-thud",
    startSec: Number((seg(52).endSec - 0.8).toFixed(3)),
    endSec: Number((seg(52).endSec + 1.2).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s5-whistle-blow",
    file: "audio/sfx-whistle-blow.mp3",
    name: "whistle-blow",
    startSec: Number((seg(53).startSec + 2.4).toFixed(3)),
    endSec: Number((seg(53).startSec + 3.9).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s5-sad-bamboo-flute",
    file: "audio/sfx-sad-bamboo-flute.mp3",
    name: "sad-bamboo-flute",
    startSec: Number(seg(54).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.25,
  },
  {
    id: "s5-phone-drop-thud",
    file: "audio/sfx-phone-drop-thud.mp3",
    name: "phone-drop-thud",
    startSec: Number((seg(56).startSec + 1.6).toFixed(3)),
    endSec: Number((seg(56).startSec + 3.0).toFixed(3)),
    loop: false,
    volume: 0.7,
  },

  // Scene 6: দেশের বাড়ি — আত্মোপলব্ধির অশ্রু ও শিমুলের পরিবর্তন
  {
    id: "s6-afternoon-breeze",
    file: "audio/sfx-afternoon-village-breeze.mp3",
    name: "afternoon-village-breeze",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s6-rickshaw-bell",
    file: "audio/sfx-rickshaw-bell.mp3",
    name: "rickshaw-bell",
    startSec: Number((seg(58).startSec + 4.8).toFixed(3)),
    endSec: Number((seg(58).startSec + 6.4).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s6-ektara-flute-peace",
    file: "audio/sfx-ektara-flute-peace.mp3",
    name: "ektara-flute-peace",
    startSec: Number(seg(65).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.24,
  },

  // Scene 7: পরবাসের সমুদ্রতীরবর্তী পার্ক ও দেশের বাড়ি — আত্মিক শান্তি
  {
    id: "s7-ocean-park-waves",
    file: "audio/sfx-ocean-park-waves.mp3",
    name: "ocean-park-waves",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number(seg(77).startSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s7-video-call-ringtone",
    file: "audio/sfx-video-call-ringtone.mp3",
    name: "video-call-ringtone",
    startSec: Number((seg(68).startSec - 0.15).toFixed(3)),
    endSec: Number((seg(68).startSec + 2.25).toFixed(3)),
    loop: false,
    volume: 0.54,
  },
  {
    id: "s7-baul-outro",
    file: "audio/sfx-baul-ektara-flute-outro.mp3",
    name: "baul-ektara-flute-outro",
    startSec: Number(seg(77).startSec.toFixed(3)),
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
  scaffoldingের: "স্ক্যাফোল্ডিংয়ের",
  overtime: "ওভারটাইম",
  rate: "রেট",
  shopping: "শপিং",
  "mall-এ": "মলে",
  suit: "সুট",
  coat: "কোট",
  video: "ভিডিও",
  "call-এর": "কলের",
  "ringtone।": "রিংটোন!",
  call: "কল",
  loudspeaker: "লাউডস্পিকার",
  on: "অন",
  "call,": "কল—",
  "messroom,": "মেস রুম,",
  bunk: "বাঙ্ক",
  "bed,": "বেড,",
  "fan।": "ফ্যান।",
  Hello: "হ্যালো",
  "pressure-এর": "প্রেসারের",
  AC: "এসি",
  "account-এ": "অ্যাকাউন্টে",
  "messroom।": "মেস রুম।",
  zoom: "জুম",
  out: "আউট",
  ভাইইই: "ভাই",
  "ভাইইই—!": "ভাই—!",
  "আব্বাআআ—!": "আব্বা—!",
  "ভাইয়াআআ—": "ভাইয়া—",
  "ভাইয়াআআ—!": "ভাইয়া—!",
  "রেএএ—!": "রে—!",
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

    // Seg 50: Scribe merged "ওর গায়ে" as "ওরbody"
    if (curr.text === "ওরbody") {
      const mid = Number(((curr.start + curr.end) / 2).toFixed(3));
      out.push({ text: "ওর", start: curr.start, end: mid, type: "word" });
      out.push({ text: "গায়ে", start: mid, end: curr.end, type: "word" });
      continue;
    }

    // Seg 34: "ঘট কইরা" -> "খট কইরা" & "টুং, টুং, টুং" -> "‘টুঁ-টুঁ-টুঁ’"
    if (segIdx === 34 && curr.text === "ঘট") {
      out.push({ text: "খট", start: curr.start, end: curr.end, type: "word" });
      continue;
    }
    if (segIdx === 34 && curr.text === "টুং," && next && next.text === "টুং,") {
      const third = words[j + 2];
      const endT = third && third.text === "টুং" ? third.end : next.end;
      out.push({ text: "‘টুঁ-টুঁ-টুঁ’", start: curr.start, end: endT, type: "word" });
      j += third && third.text === "টুং" ? 2 : 1;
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
