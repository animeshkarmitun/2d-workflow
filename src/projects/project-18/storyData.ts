import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import bgmCuesRaw from "./data/bgm-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-18/voice-segments.json";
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
  | "oyan_big"
  | "arun"
  | "mita"
  | "oyan_small"
  | "rahat"
  | "darowan"
  | "watchmaker"
  | "doctor"
  | "nandini";
export type SpeakerId = CharacterId | "narrator";

export interface ScriptAudioCueRaw {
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
  oyan_big: "oyan_big",
  arun: "arun",
  mita: "mita",
  oyan_small: "oyan_small",
  rahat: "rahat",
  darowan: "darowan",
  watchmaker: "watchmaker",
  doctor: "doctor",
  nandini: "nandini",
};

const toSemanticSpeaker = (raw: string): SpeakerId =>
  RAW_TO_SEMANTIC_SPEAKER[raw] ?? "narrator";

const transcript = transcriptRaw as TranscriptJson;
const audioEnvelope = audioEnvelopeRaw as AudioEnvelopeJson;
export const RAW_SFX_CUES = sfxCuesRaw as ScriptAudioCueRaw[];
export const RAW_BGM_CUES = bgmCuesRaw as ScriptAudioCueRaw[];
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
export const VOICEOVER_OFFSET_SEC = 1.2; // 1.2s cold-open gridlock traffic jam & frantic car horn before Oyon speaks
export const END_TAIL_SEC = 5.0; // Golden Friday sunrise sky + viewer comment CTA end card

export const VOICE_SEGMENTS: VoiceSegment[] = voiceFile.segments.map((item) => ({
  ...item,
  speaker: toSemanticSpeaker(item.speaker),
}));

export const GLOBAL_VOICE_SEGMENTS: VoiceSegment[] = VOICE_SEGMENTS.map((item) => ({
  ...item,
  startSec: Number((item.startSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
  endSec: Number((item.endSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

export const SEGMENTS = GLOBAL_VOICE_SEGMENTS;

const voiceTotalSec = voiceFile.totalDurationSec;
export const TOTAL_DURATION_SEC = Math.ceil(
  VOICEOVER_OFFSET_SEC + voiceTotalSec + END_TAIL_SEC
); // 822s (13m 42s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

export const frameOfSec = (sec: number): number => Math.round(sec * FPS);

export const segmentTime = (index: number): TimeSpan => ({
  startSec: seg(index).startSec,
  endSec: seg(index).endSec,
});

export const isSpeakerActive = (
  speaker: SpeakerId,
  globalTimeSec: number,
  toleranceSec = 0.06
): boolean =>
  GLOBAL_VOICE_SEGMENTS.some(
    (s) =>
      s.speaker === speaker &&
      globalTimeSec >= s.startSec - toleranceSec &&
      globalTimeSec <= s.endSec + toleranceSec
  );

export const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 8],   // Scene 1: দ্য হুক ও সময়কালের সংঘাত (Cold-open 2026 gridlock -> 1996 dawn ride)
  [9, 28],  // Scene 2: ১৯৯৬ সালের অভাব ও বাবার নীরব আত্মত্যাগ (Veranda, Motijheel stairs, watchmaker)
  [29, 45], // Scene 3: ল্যান্ডফোন, লোডশেডিং এবং অহংকারের প্রথম আঘাত (1996 rooftop + 1998 Pajero humiliation)
  [46, 56], // Scene 4: সময়ের স্রোত ও বাবার নীরব ত্যাগ (2005-2020 montage + 2025 move + 2008 diary)
  [57, 65], // Scene 5: ২০২৬ সালের যান্ত্রিক ঢাকা ও ক্লাইম্যাক্স (Bashundhara meeting, collapse, carrying Arun)
  [66, 72], // Scene 6: বৃত্তাকার সমাপ্তি ও কমেন্ট হুক (ICU relief + Friday dawn Phoenix restoration)
];

// Deterministic dynamic shot cuts (max <= 5.4s hold per shot across all 6 scenes)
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
} as const;

export const STORY_TITLE = "বাবার সেই পুরান সাইকেল";
export const STORY_SUBTITLE = "The Old Phoenix Bicycle & Silent Sacrifice";
export const END_CARD_TEXT =
  "টাকা দিয়ে শহরের সবচেয়ে বড় বিলাসিতা কেনা যায়, কিন্তু আটকে থাকা সময়ের কাছ থেকে বাবার ১০ মিনিট সময় কেনা যায় না।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  oyan_big: { label: "অয়ন", color: "#38bdf8" },
  arun: { label: "অরুণ (বাবা)", color: "#fbbf24" },
  mita: { label: "মিতা (মা)", color: "#fb7185" },
  oyan_small: { label: "ছোট অয়ন", color: "#34d399" },
  rahat: { label: "রাহাত", color: "#f97316" },
  darowan: { label: "দারোয়ান", color: "#a3e635" },
  watchmaker: { label: "ঘড়িওয়ালা", color: "#c084fc" },
  doctor: { label: "ডাক্তার", color: "#2dd4bf" },
  nandini: { label: "নন্দিনী বৌদি", color: "#f472b6" },
};

export const PROJECT18_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: দ্য হুক ও সময়কালের সংঘাত (2026 gridlock -> 1996 dawn ride)
  {
    id: "s1-city-traffic-jam",
    file: "audio/sfx-city-traffic-jam.mp3",
    name: "city-traffic-jam",
    startSec: SCENE_TIMES.s1Start,
    endSec: Number(seg(3).endSec.toFixed(3)),
    loop: true,
    volume: 0.24,
  },
  {
    id: "s1-car-horn-rush-1",
    file: "audio/sfx-car-horn-rush.mp3",
    name: "car-horn-rush",
    startSec: 0.1,
    endSec: 1.7,
    loop: false,
    volume: 0.65,
  },
  {
    id: "s1-car-horn-rush-2",
    file: "audio/sfx-car-horn-rush.mp3",
    name: "car-horn-rush",
    startSec: Number((seg(2).startSec - 0.1).toFixed(3)),
    endSec: Number((seg(2).startSec + 1.5).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s1-bicycle-bell-kring",
    file: "audio/sfx-bicycle-bell-kring.mp3",
    name: "bicycle-bell-kring",
    startSec: Number((seg(3).endSec + 0.15).toFixed(3)),
    endSec: Number((seg(3).endSec + 1.95).toFixed(3)),
    loop: false,
    volume: 0.7,
  },
  {
    id: "s1-dhaka-morning-alley",
    file: "audio/sfx-dhaka-morning-alley.mp3",
    name: "dhaka-morning-alley",
    startSec: Number((seg(3).endSec + 0.2).toFixed(3)),
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.18,
  },

  // Scene 2: ১৯৯৬ সালের অভাব ও বাবার নীরব আত্মত্যাগ
  {
    id: "s2-kerosene-stove",
    file: "audio/sfx-kerosene-stove.mp3",
    name: "kerosene-stove",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number(seg(17).endSec.toFixed(3)),
    loop: true,
    volume: 0.16,
  },
  {
    id: "s2-gamcha-wipe",
    file: "audio/sfx-gamcha-wipe.mp3",
    name: "gamcha-wipe",
    startSec: Number((SCENE_TIMES.s2Start + 0.3).toFixed(3)),
    endSec: Number((SCENE_TIMES.s2Start + 1.8).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s2-coin-clink",
    file: "audio/sfx-coin-clink.mp3",
    name: "coin-clink",
    startSec: Number((seg(12).endSec + 0.1).toFixed(3)),
    endSec: Number((seg(12).endSec + 1.3).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s2-clock-tick-subtle",
    file: "audio/sfx-clock-tick-subtle.mp3",
    name: "clock-tick-subtle",
    startSec: Number((seg(22).endSec + 0.2).toFixed(3)),
    endSec: Number((seg(22).endSec + 2.2).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s2-water-gush",
    file: "audio/sfx-water-gush.mp3",
    name: "water-gush",
    startSec: Number((seg(27).endSec + 0.15).toFixed(3)),
    endSec: Number((seg(27).endSec + 2.15).toFixed(3)),
    loop: false,
    volume: 0.55,
  },

  // Scene 3: ল্যান্ডফোন, লোডশেডিং এবং অহংকারের প্রথম আঘাত
  {
    id: "s3-electric-spark",
    file: "audio/sfx-electric-spark.mp3",
    name: "electric-spark",
    startSec: SCENE_TIMES.s3Start,
    endSec: Number((SCENE_TIMES.s3Start + 1.5).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s3-night-crickets",
    file: "audio/sfx-night-crickets.mp3",
    name: "night-crickets",
    startSec: SCENE_TIMES.s3Start,
    endSec: Number(seg(36).endSec.toFixed(3)),
    loop: true,
    volume: 0.16,
  },
  {
    id: "s3-rotary-landline-ring",
    file: "audio/sfx-rotary-landline-ring.mp3",
    name: "rotary-landline-ring",
    startSec: Number((seg(30).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(30).endSec + 2.55).toFixed(3)),
    loop: false,
    volume: 0.64,
  },
  {
    id: "s3-heavy-monsoon-rain",
    file: "audio/sfx-heavy-monsoon-rain.mp3",
    name: "heavy-monsoon-rain",
    startSec: Number((seg(36).endSec + 0.2).toFixed(3)),
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s3-pajero-brake-screech",
    file: "audio/sfx-pajero-brake-screech.mp3",
    name: "pajero-brake-screech",
    startSec: Number((seg(36).endSec + 0.25).toFixed(3)),
    endSec: Number((seg(36).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s3-bicycle-bell-kring",
    file: "audio/sfx-bicycle-bell-kring.mp3",
    name: "bicycle-bell-kring",
    startSec: Number((seg(38).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(38).endSec + 1.85).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s3-puddle-splash",
    file: "audio/sfx-puddle-splash.mp3",
    name: "puddle-splash",
    startSec: Number((seg(38).endSec + 0.15).toFixed(3)),
    endSec: Number((seg(38).endSec + 1.75).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s3-bag-thud",
    file: "audio/sfx-bag-thud.mp3",
    name: "bag-thud",
    startSec: Number((seg(41).endSec + 0.2).toFixed(3)),
    endSec: Number((seg(41).endSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s3-deep-sigh",
    file: "audio/sfx-deep-sigh.mp3",
    name: "deep-sigh",
    startSec: Number((seg(44).endSec + 0.2).toFixed(3)),
    endSec: Number((seg(44).endSec + 2.0).toFixed(3)),
    loop: false,
    volume: 0.54,
  },

  // Scene 4: সময়ের স্রোত ও বাবার নীরব ত্যাগ
  {
    id: "s4-city-traffic-horn-montage",
    file: "audio/sfx-city-traffic-horn-montage.mp3",
    name: "city-traffic-horn-montage",
    startSec: SCENE_TIMES.s4Start,
    endSec: Number((SCENE_TIMES.s4Start + 6.0).toFixed(3)),
    loop: false,
    volume: 0.28,
  },
  {
    id: "s4-truck-idle",
    file: "audio/sfx-truck-idle.mp3",
    name: "truck-idle",
    startSec: Number((seg(46).endSec + 0.2).toFixed(3)),
    endSec: Number(seg(52).endSec.toFixed(3)),
    loop: true,
    volume: 0.16,
  },
  {
    id: "s4-wood-chest-latch",
    file: "audio/sfx-wood-chest-latch.mp3",
    name: "wood-chest-latch",
    startSec: Number((seg(52).endSec + 0.2).toFixed(3)),
    endSec: Number((seg(52).endSec + 2.0).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s4-paper-rustle",
    file: "audio/sfx-paper-rustle.mp3",
    name: "paper-rustle",
    startSec: Number((seg(53).endSec + 0.1).toFixed(3)),
    endSec: Number((seg(53).endSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.56,
  },

  // Scene 5: ২০২৬ সালের যান্ত্রিক ঢাকা ও ক্লাইম্যাক্স
  {
    id: "s5-laptop-meeting-chime",
    file: "audio/sfx-laptop-meeting-chime.mp3",
    name: "laptop-meeting-chime",
    startSec: SCENE_TIMES.s5Start,
    endSec: Number((SCENE_TIMES.s5Start + 2.0).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s5-room-fan-hum",
    file: "audio/sfx-room-fan-hum.mp3",
    name: "room-fan-hum",
    startSec: SCENE_TIMES.s5Start,
    endSec: Number(seg(59).endSec.toFixed(3)),
    loop: true,
    volume: 0.12,
  },
  {
    id: "s5-glass-shatter",
    file: "audio/sfx-glass-shatter.mp3",
    name: "glass-shatter",
    startSec: Number((seg(59).endSec + 0.15).toFixed(3)),
    endSec: Number((seg(59).endSec + 1.95).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s5-heartbeat-thump",
    file: "audio/sfx-heartbeat-thump.mp3",
    name: "heartbeat-thump",
    startSec: Number((seg(59).endSec + 0.35).toFixed(3)),
    endSec: Number((seg(59).endSec + 2.85).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s5-city-traffic-jam",
    file: "audio/sfx-city-traffic-jam.mp3",
    name: "city-traffic-jam",
    startSec: Number((seg(61).endSec + 0.2).toFixed(3)),
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.24,
  },
  {
    id: "s5-car-horn-rush",
    file: "audio/sfx-car-horn-rush.mp3",
    name: "car-horn-rush",
    startSec: Number((seg(61).endSec + 0.3).toFixed(3)),
    endSec: Number((seg(61).endSec + 1.9).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s5-footsteps-rain",
    file: "audio/sfx-footsteps-rain.mp3",
    name: "footsteps-rain",
    startSec: Number((seg(63).endSec + 0.1).toFixed(3)),
    endSec: Number((seg(63).endSec + 4.1).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s5-heavy-panting",
    file: "audio/sfx-heavy-panting.mp3",
    name: "heavy-panting",
    startSec: Number((seg(63).endSec + 0.3).toFixed(3)),
    endSec: Number((seg(63).endSec + 3.3).toFixed(3)),
    loop: false,
    volume: 0.48,
  },

  // Scene 6: বৃত্তাকার সমাপ্তি ও কমেন্ট হুক
  {
    id: "s6-hospital-er-ambience",
    file: "audio/sfx-hospital-er-ambience.mp3",
    name: "hospital-er-ambience",
    startSec: SCENE_TIMES.s6Start,
    endSec: Number(seg(67).endSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s6-morning-birds",
    file: "audio/sfx-morning-birds.mp3",
    name: "morning-birds",
    startSec: Number((seg(67).endSec + 0.2).toFixed(3)),
    endSec: TOTAL_DURATION_SEC,
    loop: true,
    volume: 0.18,
  },
  {
    id: "s6-dawn-fog-breeze",
    file: "audio/sfx-dawn-fog-breeze.mp3",
    name: "dawn-fog-breeze",
    startSec: Number((seg(67).endSec + 0.2).toFixed(3)),
    endSec: Number((seg(67).endSec + 6.2).toFixed(3)),
    loop: false,
    volume: 0.28,
  },
  {
    id: "s6-bicycle-bell-kring",
    file: "audio/sfx-bicycle-bell-kring.mp3",
    name: "bicycle-bell-kring",
    startSec: Number((seg(70).endSec - 1.2).toFixed(3)),
    endSec: Number((seg(70).endSec + 0.6).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
];

export const TIMED_BGM_CUES: readonly TimedSfxCue[] = [
  {
    id: "s1-tense-confrontation",
    file: "audio/bgm-tense-confrontation.mp3",
    name: "tense-confrontation",
    startSec: Number((SCENE_TIMES.s1Start + 0.5).toFixed(3)),
    endSec: Number(seg(3).endSec.toFixed(3)),
    loop: true,
    volume: 0.22,
  },
  {
    id: "s1-nostalgic-90s-dhaka",
    file: "audio/bgm-nostalgic-90s-dhaka.mp3",
    name: "nostalgic-90s-dhaka",
    startSec: Number((seg(3).endSec + 0.4).toFixed(3)),
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s2-warm-family",
    file: "audio/bgm-warm-family.mp3",
    name: "warm-family",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number(seg(22).endSec.toFixed(3)),
    loop: true,
    volume: 0.2,
  },
  {
    id: "s2-regret-shehnai",
    file: "audio/bgm-regret-shehnai.mp3",
    name: "regret-shehnai",
    startSec: Number((seg(22).endSec + 0.4).toFixed(3)),
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s3-nostalgic-90s-dhaka",
    file: "audio/bgm-nostalgic-90s-dhaka.mp3",
    name: "nostalgic-90s-dhaka",
    startSec: SCENE_TIMES.s3Start,
    endSec: Number(seg(36).endSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s3-tense-confrontation",
    file: "audio/bgm-tense-confrontation.mp3",
    name: "tense-confrontation",
    startSec: Number((seg(36).endSec + 0.4).toFixed(3)),
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s4-soft-night-piano",
    file: "audio/bgm-soft-night-piano.mp3",
    name: "soft-night-piano",
    startSec: SCENE_TIMES.s4Start,
    endSec: Number(seg(52).endSec.toFixed(3)),
    loop: true,
    volume: 0.2,
  },
  {
    id: "s4-grief-ektara",
    file: "audio/bgm-grief-ektara.mp3",
    name: "grief-ektara",
    startSec: Number((seg(52).endSec + 0.4).toFixed(3)),
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s5-tense-confrontation",
    file: "audio/bgm-tense-confrontation.mp3",
    name: "tense-confrontation",
    startSec: Number((seg(59).endSec + 0.2).toFixed(3)),
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.24,
  },
  {
    id: "s6-hopeful-dawn",
    file: "audio/bgm-hopeful-dawn.mp3",
    name: "hopeful-dawn",
    startSec: SCENE_TIMES.s6Start,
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
  // Normalize Scribe v3 English/spelling variants to clean standard Hind Siliguri Bangla
  Emergency: "ইমার্জেন্সি",
  patient: "পেশেন্ট",
  "fast।": "ফাস্ট!",
  advance: "অ্যাডভান্স",
  "কোশ": "কোষ",
  "উপরওয়ালার": "ওপরওয়ালার",
  "মিস্টার": "মি.",
  "ভাঙ্গারি": "ভাঙারি",
  "ভাঙ্গারির": "ভাঙারির",
  "ভাঙ্গারিতে": "ভাঙারিতে",
  "ভাঙ্গারিওয়ালার": "ভাঙারিওয়ালার",
  "আসলো": "আসল",
  "পুরনো": "পুরোনো",
  "ছিয়ানব্বই": "ছিয়ানব্বই",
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

    // Seg 19: Scribe misheard "খিদেয়" as "খিদেও"
    if (segIdx === 19 && curr.text === "খিদেও") {
      out.push({ ...curr, text: "খিদেয়" });
      continue;
    }

    // Seg 42: Drop stray breath token "আহ" captured before "আমি আর জীবনেও"
    if (segIdx === 42 && curr.text === "আহ") {
      continue;
    }

    // Seg 43: Scribe misheard "এই ঝড়-বৃষ্টিতে" as "যেই"
    if (segIdx === 43 && curr.text === "যেই") {
      out.push({ ...curr, text: "এই" });
      continue;
    }

    // Seg 50: Scribe misheard "আজ্ঞে... আজ্ঞে দাদাবাবু" as "আগে আগে"
    if (segIdx === 50 && curr.text === "আগে") {
      out.push({ ...curr, text: "আজ্ঞে" });
      continue;
    }

    // Seg 72: Scribe heard "কোনো স্মৃতিটা" instead of "কোন স্মৃতিটা"
    if (segIdx === 72 && curr.text === "কোনো") {
      out.push({ ...curr, text: "কোন" });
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
