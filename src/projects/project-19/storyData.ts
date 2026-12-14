import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import bgmCuesRaw from "./data/bgm-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-19/voice-segments.json";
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
  | "rahima"
  | "rahima_young"
  | "rafiq"
  | "sohel"
  | "rubel"
  | "child_rubel"
  | "sumi"
  | "mitu"
  | "rupa"
  | "mili"
  | "mashi"
  | "murubbi"
  | "doctor";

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
  rahima: "rahima",
  rahima_young: "rahima_young",
  rafiq: "rafiq",
  sohel: "sohel",
  rubel: "rubel",
  child_rubel: "child_rubel",
  sumi: "sumi",
  mitu: "mitu",
  rupa: "rupa",
  mili: "mili",
  mashi: "mashi",
  murubbi: "murubbi",
  doctor: "doctor",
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
export const VOICEOVER_OFFSET_SEC = 1.0;
export const END_TAIL_SEC = 4.5;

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
);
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
  [0, 4],   // Scene 1: দ্য হুক: ভাঙা বারান্দা ও হিসেবের খাতা
  [5, 11],  // Scene 2: অতীতের ত্যাগ: নদীর পাড়ের সেই সংগ্রাম
  [12, 18], // Scene 3: সম্পত্তি ভাগের বৈঠক ও সরল বিশ্বাস
  [19, 25], // Scene 4: সংসারের অশান্তি ও একলা ভাতের থালা
  [26, 33], // Scene 5: মেহমানের ভিড়ে অবহেলা ও ‘এক মাস করে’ ভাগ
  [34, 42], // Scene 6: ছোট ছেলে রুবেলের ভাঙা ঘর ও উঠানের নীরব কান্না
  [43, 51], // Scene 7: জ্বর-কাশি, ডাক্তারখানা ও মায়ের ছোট্ট ইচ্ছা
  [52, 57], // Scene 8: ভাঙা প্রতিশ্রুতি ও বিকেলের উপলব্ধি
  [58, 64], // Scene 9: পুরান ঘরের মেরামত ও ফিরে পাওয়া হাসি
];

// Deterministic dynamic shot cuts (max <= 5.2s hold per shot across all 9 scenes)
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
      const parts = Math.max(1, Math.ceil(span / 5.2));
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
const S8 = sceneSpan(7);
const S9 = sceneSpan(8);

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
  s8Start: SHOT_TIMES[S8.startShot].startSec,
  s8End: SHOT_TIMES[S8.endShot].endSec,
  s9Start: SHOT_TIMES[S9.startShot].startSec,
  s9End: SHOT_TIMES[S9.endShot].endSec,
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
  s8Start: SHOT_FRAMES[S8.startShot].startFrame,
  s8End: SHOT_FRAMES[S8.endShot].endFrame,
  s9Start: SHOT_FRAMES[S9.startShot].startFrame,
  s9End: SHOT_FRAMES[S9.endShot].endFrame,
} as const;

export const STORY_TITLE = "তিন ছেলের মা, শেষ বয়সে থাকার জায়গা হলো না!";
export const STORY_SUBTITLE = "Rahima Begum & Her Three Sons";
export const END_CARD_TEXT =
  "সম্পত্তির ভাগ একদিন শেষ হয়ে যায়, কিন্তু মা-বাবার হাতটা ধরে রাখার সময় একবার চলে গেলে আর ফিরে আসে না।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  rahima: { label: "রহিমা (মা)", color: "#fbbf24" },
  rahima_young: { label: "রহিমা (তরুণী মা)", color: "#f59e0b" },
  rafiq: { label: "রফিক", color: "#38bdf8" },
  sohel: { label: "সোহেল", color: "#818cf8" },
  rubel: { label: "রুবেল", color: "#34d399" },
  child_rubel: { label: "ছোট রুবেল", color: "#6ee7b7" },
  sumi: { label: "সুমি", color: "#fb7185" },
  mitu: { label: "মিতু", color: "#f472b6" },
  rupa: { label: "রূপা", color: "#a7f3d0" },
  mili: { label: "মিলি", color: "#fde047" },
  mashi: { label: "মিতা দি", color: "#c084fc" },
  murubbi: { label: "অরুণ চাচা", color: "#cbd5e1" },
  doctor: { label: "ডাক্তার", color: "#2dd4bf" },
};

export const PROJECT19_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: দ্য হুক: ভাঙা বারান্দা ও হিসেবের খাতা
  {
    id: "s1-evening-crickets-river",
    file: "audio/sfx-evening-crickets-river.mp3",
    name: "evening-crickets-river",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.18,
  },

  // Scene 2: অতীতের ত্যাগ
  {
    id: "s2-sewing-machine-night",
    file: "audio/sfx-sewing-machine-night.mp3",
    name: "sewing-machine-night",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number(seg(6).endSec.toFixed(3)),
    loop: true,
    volume: 0.2,
  },
  {
    id: "s2-night-rain-tin",
    file: "audio/sfx-night-rain-tin.mp3",
    name: "night-rain-tin",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number(seg(6).endSec.toFixed(3)),
    loop: true,
    volume: 0.16,
  },
  {
    id: "s2-rooster-morning",
    file: "audio/sfx-rooster-morning.mp3",
    name: "rooster-morning",
    startSec: Number((seg(6).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(6).endSec + 2.25).toFixed(3)),
    loop: false,
    volume: 0.48,
  },

  // Scene 3: সম্পত্তি ভাগের বৈঠক
  {
    id: "s3-village-afternoon-birds",
    file: "audio/sfx-village-afternoon-birds.mp3",
    name: "village-afternoon-birds",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.17,
  },
  {
    id: "s3-stamp-ink-paper",
    file: "audio/sfx-stamp-ink-paper.mp3",
    name: "stamp-ink-paper",
    startSec: Number((seg(17).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(17).endSec + 1.85).toFixed(3)),
    loop: false,
    volume: 0.58,
  },

  // Scene 4: সংসারের অশান্তি ও একলা ভাতের থালা
  {
    id: "s4-indoor-ceiling-fan",
    file: "audio/sfx-indoor-ceiling-fan.mp3",
    name: "indoor-ceiling-fan",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.14,
  },
  {
    id: "s4-spoon-plate-clink",
    file: "audio/sfx-spoon-plate-clink.mp3",
    name: "spoon-plate-clink",
    startSec: Number((seg(24).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(24).endSec + 1.55).toFixed(3)),
    loop: false,
    volume: 0.55,
  },

  // Scene 5: মেহমানের ভিড়ে অবহেলা ও ‘এক মাস করে’ ভাগ
  {
    id: "s5-distant-family-chatter",
    file: "audio/sfx-distant-family-chatter.mp3",
    name: "distant-family-chatter",
    startSec: SCENE_TIMES.s5Start,
    endSec: Number(seg(28).endSec.toFixed(3)),
    loop: true,
    volume: 0.15,
  },
  {
    id: "s5-night-crickets-quiet",
    file: "audio/sfx-night-crickets-quiet.mp3",
    name: "night-crickets-quiet",
    startSec: Number(seg(29).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.17,
  },

  // Scene 6: ছোট ছেলে রুবেলের ভাঙা ঘর
  {
    id: "s6-clay-stove-crackle",
    file: "audio/sfx-clay-stove-crackle.mp3",
    name: "clay-stove-crackle",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.16,
  },

  // Scene 7: জ্বর-কাশি, ডাক্তারখানা ও মায়ের ছোট্ট ইচ্ছা
  {
    id: "s7-old-woman-cough",
    file: "audio/sfx-old-woman-cough.mp3",
    name: "old-woman-cough",
    startSec: Number((SCENE_TIMES.s7Start + 0.1).toFixed(3)),
    endSec: Number((SCENE_TIMES.s7Start + 1.7).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s7-pen-paper-write",
    file: "audio/sfx-pen-paper-write.mp3",
    name: "pen-paper-write",
    startSec: Number((seg(43).endSec - 1.8).toFixed(3)),
    endSec: Number(seg(43).endSec.toFixed(3)),
    loop: false,
    volume: 0.45,
  },
  {
    id: "s7-keypad-phone-dial",
    file: "audio/sfx-keypad-phone-dial.mp3",
    name: "keypad-phone-dial",
    startSec: Number((seg(44).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(44).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.55,
  },

  // Scene 8: ভাঙা প্রতিশ্রুতি ও বিকেলের উপলব্ধি
  {
    id: "s8-village-market-distant",
    file: "audio/sfx-village-market-distant.mp3",
    name: "village-market-distant",
    startSec: Number((seg(54).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(54).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.45,
  },
  {
    id: "s8-kids-laughing-distant",
    file: "audio/sfx-kids-laughing-distant.mp3",
    name: "kids-laughing-distant",
    startSec: Number(seg(56).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s8End,
    loop: true,
    volume: 0.18,
  },

  // Scene 9: পুরান ঘরের মেরামত ও ফিরে পাওয়া হাসি
  {
    id: "s9-roof-drip-bucket",
    file: "audio/sfx-roof-drip-bucket.mp3",
    name: "roof-drip-bucket",
    startSec: Number((SCENE_TIMES.s9Start + 0.1).toFixed(3)),
    endSec: Number((SCENE_TIMES.s9Start + 1.9).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s9-hammer-wood-repair",
    file: "audio/sfx-hammer-wood-repair.mp3",
    name: "hammer-wood-repair",
    startSec: Number((seg(59).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(59).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s9-morning-birds-hope",
    file: "audio/sfx-morning-birds-hope.mp3",
    name: "morning-birds-hope",
    startSec: Number((seg(59).endSec + 0.1).toFixed(3)),
    endSec: SCENE_TIMES.s9End,
    loop: true,
    volume: 0.19,
  },
];

export const TIMED_BGM_CUES: readonly TimedSfxCue[] = [
  {
    id: "bgm-s1-poignant",
    file: "audio/bgm-poignant-family-strings.mp3",
    name: "poignant-family-strings",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.14,
  },
  {
    id: "bgm-s2-sacrifice",
    file: "audio/bgm-regret-shehnai.mp3",
    name: "regret-shehnai",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.14,
  },
  {
    id: "bgm-s3-warm",
    file: "audio/bgm-warm-family.mp3",
    name: "warm-family",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.14,
  },
  {
    id: "bgm-s4-5-tension",
    file: "audio/bgm-tense-confrontation.mp3",
    name: "tense-confrontation",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.12,
  },
  {
    id: "bgm-s6-hardship",
    file: "audio/bgm-soft-night-piano.mp3",
    name: "soft-night-piano",
    startSec: SCENE_TIMES.s6Start,
    endSec: Number(seg(47).endSec.toFixed(3)),
    loop: true,
    volume: 0.14,
  },
  {
    id: "bgm-s7-midnight",
    file: "audio/bgm-grief-ektara.mp3",
    name: "grief-ektara",
    startSec: Number(seg(48).startSec.toFixed(3)),
    endSec: Number(seg(55).endSec.toFixed(3)),
    loop: true,
    volume: 0.14,
  },
  {
    id: "bgm-s8-sunset",
    file: "audio/bgm-poignant-family-strings.mp3",
    name: "poignant-family-strings",
    startSec: Number(seg(56).startSec.toFixed(3)),
    endSec: Number(seg(59).endSec.toFixed(3)),
    loop: true,
    volume: 0.14,
  },
  {
    id: "bgm-s9-reunion",
    file: "audio/bgm-hopeful-dawn.mp3",
    name: "hopeful-dawn",
    startSec: Number(seg(60).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s9End,
    loop: true,
    volume: 0.15,
  },
];

// Shift Scribe word timestamps by VOICEOVER_OFFSET_SEC
const shiftedWords: WordTiming[] = transcript.words.map((w) => ({
  ...w,
  start: Number((w.start + VOICEOVER_OFFSET_SEC).toFixed(3)),
  end: Number((w.end + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

function findVoiceSegmentIndex(wordStartSec: number): number {
  const exactIdx = GLOBAL_VOICE_SEGMENTS.findIndex(
    (s) => wordStartSec >= s.startSec - 0.15 && wordStartSec <= s.endSec + 0.15
  );
  if (exactIdx !== -1) return exactIdx;

  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < GLOBAL_VOICE_SEGMENTS.length; i++) {
    const s = GLOBAL_VOICE_SEGMENTS[i];
    const center = (s.startSec + s.endSec) / 2;
    const dist = Math.abs(wordStartSec - center);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

const SINGLE_WORD_FIXES: Record<string, string> = {
  "দলিলের": "দলিলে",
  "টিপসি": "টিপসই",
  "চাইলেও": "চাইল",
  "পার্টিতে": "পাটিতে",
  "পড়ানডা": "পরানডা",
  "পড়ানডা": "পরানডা",
  "হুম,": "হুঁ,",
  "তোয়": "তয়",
  "মামনি!": "মা মনি!",
  "মামনি": "মা মনি",
  "পুরনো": "পুরোনো",
  "আসলো": "আসল",
  "ভাবী,": "ভাবি,",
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

    // Seg 41: Merge "নাতি নো" -> "নাতিনও"
    if (segIdx === 41 && curr.text === "নাতি" && next && next.text === "নো") {
      out.push({
        ...curr,
        text: "নাতিনও",
        end: next.end,
      });
      j++;
      continue;
    }

    // Seg 39: Scribe heard "এইখানে" instead of "হেইখানে"
    if (segIdx === 39 && curr.text === "এইখানে") {
      out.push({ ...curr, text: "হেইখানে" });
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
