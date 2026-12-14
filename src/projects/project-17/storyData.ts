import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import bgmCuesRaw from "./data/bgm-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-17/voice-segments.json";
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
  | "rimi"
  | "mita"
  | "thamma"
  | "anirban"
  | "photographer"
  | "ratan";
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
  rimi: "rimi",
  mita: "mita",
  thamma: "thamma",
  anirban: "anirban",
  photographer: "photographer",
  ratan: "ratan",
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
export const VOICEOVER_OFFSET_SEC = 1.2; // 1.2s cold-open twilight dog growl & frantic footsteps
export const END_TAIL_SEC = 4.2; // Golden wall-framed portrait zoom-out & moral card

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
); // 846s (14m 06s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

export const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 4],   // Scene 1: হুক সিন — গোধূলির নির্জন গলি (Cold-open hook)
  [5, 15],  // Scene 2: বৃষ্টির বিকেলে প্রথম দেখা (৬ মাস আগের ফ্ল্যাশব্যাক)
  [16, 27], // Scene 3: মিনির তাণ্ডব ও পরিবারের ধৈর্যচ্যুতি
  [28, 34], // Scene 4: বাঁশঝাড়ের নির্জন মোড় ও মায়ের মন গলে যাওয়া
  [35, 43], // Scene 5: 'মিনি' নামকরণ ও পরিবারের অবিচ্ছেদ্য অংশ (রাতের ইঁদুর ধাওয়া)
  [44, 55], // Scene 6: গোধূলির নির্জন গলি ও হুক সিনের চরম ক্লাইম্যাক্স
  [56, 63], // Scene 7: পারিবারিক ফটোসেশন ও বৃত্তাকার সমাপ্তি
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

export const STORY_TITLE = "ছোট্ট হিরো ‘মিনি’";
export const STORY_SUBTITLE = "The Little Hero Named Mini";
export const END_CARD_TEXT =
  "ভালোবাসা ও কৃতজ্ঞতা কোনো ভাষা বোঝে না—একটি ক্ষুদ্র প্রাণীর বুকেও মানুষের চেয়ে বড় হৃদয় থাকে।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  rimi: { label: "রিমি", color: "#f472b6" },
  mita: { label: "মিতা (মা)", color: "#fb7185" },
  thamma: { label: "ঠাম্মা", color: "#fbbf24" },
  anirban: { label: "অনির্বাণ", color: "#38bdf8" },
  ratan: { label: "রতন কাকা", color: "#34d399" },
  photographer: { label: "ফটোগ্রাফার", color: "#a78bfa" },
};

export const PROJECT17_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: হুক সিন — গোধূলির ইটের রাস্তা
  {
    id: "s1-evening-crickets",
    file: "audio/sfx-evening-crickets.mp3",
    name: "evening-crickets",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s1-dog-bark-1",
    file: "audio/sfx-dog-bark-fierce.mp3",
    name: "dog-bark-fierce",
    startSec: 0.1,
    endSec: 2.6,
    loop: false,
    volume: 0.65,
  },
  {
    id: "s1-heavy-panting",
    file: "audio/sfx-heavy-panting.mp3",
    name: "heavy-panting",
    startSec: 0.35,
    endSec: 2.35,
    loop: false,
    volume: 0.5,
  },
  {
    id: "s1-dog-bark-2",
    file: "audio/sfx-dog-bark-fierce.mp3",
    name: "dog-bark-fierce",
    startSec: Number((seg(2).endSec - 2.6).toFixed(3)),
    endSec: Number((seg(2).endSec + 0.1).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s1-shock-sting",
    file: "audio/sfx-shock-sting.mp3",
    name: "shock-sting",
    startSec: Number((seg(2).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(2).endSec + 1.55).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s1-cat-hiss",
    file: "audio/sfx-cat-hiss-fierce.mp3",
    name: "cat-hiss-fierce",
    startSec: Number((seg(2).endSec + 0.25).toFixed(3)),
    endSec: Number((seg(2).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s1-heartbeat-thump",
    file: "audio/sfx-heartbeat-thump.mp3",
    name: "heartbeat-thump",
    startSec: Number((seg(3).startSec + 0.2).toFixed(3)),
    endSec: Number((seg(3).startSec + 2.7).toFixed(3)),
    loop: false,
    volume: 0.65,
  },

  // Scene 2: বৃষ্টির বিকেলে কুড়িয়ে পাওয়া
  {
    id: "s2-drizzle-rain",
    file: "audio/sfx-drizzle-night-soft.mp3",
    name: "drizzle-night-soft",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s2-kitten-meow-1",
    file: "audio/sfx-kitten-meow-sad.mp3",
    name: "kitten-meow-sad",
    startSec: Number((seg(5).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(5).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s2-kitten-meow-2",
    file: "audio/sfx-kitten-meow-sad.mp3",
    name: "kitten-meow-sad",
    startSec: Number((seg(7).startSec + 0.3).toFixed(3)),
    endSec: Number((seg(7).startSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s2-footsteps-rain",
    file: "audio/sfx-footsteps-rain.mp3",
    name: "footsteps-rain",
    startSec: Number((seg(7).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(7).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s2-stick-drop",
    file: "audio/sfx-stick-drop.mp3",
    name: "stick-drop",
    startSec: Number((seg(8).startSec + 0.05).toFixed(3)),
    endSec: Number((seg(8).startSec + 1.25).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s2-betel-crunch",
    file: "audio/sfx-betel-crunch.mp3",
    name: "betel-crunch",
    startSec: Number((seg(11).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(11).startSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s2-rain-gust",
    file: "audio/sfx-balcony-rain-gust.mp3",
    name: "balcony-rain-gust",
    startSec: Number(seg(13).startSec.toFixed(3)),
    endSec: Number((seg(13).startSec + 2.5).toFixed(3)),
    loop: false,
    volume: 0.45,
  },

  // Scene 3: মিনির তাণ্ডব ও কমেডি মন্টাজ
  {
    id: "s3-village-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.15,
  },
  {
    id: "s3-tea-slurp",
    file: "audio/sfx-tea-slurp.mp3",
    name: "tea-slurp",
    startSec: Number((seg(17).startSec + 0.5).toFixed(3)),
    endSec: Number((seg(17).startSec + 2.0).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s3-newspaper-tear",
    file: "audio/sfx-newspaper-tear.mp3",
    name: "newspaper-tear",
    startSec: Number((seg(17).endSec - 0.15).toFixed(3)),
    endSec: Number((seg(17).endSec + 1.25).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s3-comic-boing",
    file: "audio/sfx-comic-boing.mp3",
    name: "comic-boing",
    startSec: Number(seg(18).startSec.toFixed(3)),
    endSec: Number((seg(18).startSec + 1.0).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s3-cup-splash",
    file: "audio/sfx-cup-splash.mp3",
    name: "cup-splash",
    startSec: Number((seg(18).startSec + 0.35).toFixed(3)),
    endSec: Number((seg(18).startSec + 1.55).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s3-stove-crackle",
    file: "audio/sfx-stove-crackle.mp3",
    name: "stove-crackle",
    startSec: Number((seg(21).startSec + 0.2).toFixed(3)),
    endSec: Number((seg(21).startSec + 2.0).toFixed(3)),
    loop: false,
    volume: 0.48,
  },
  {
    id: "s3-tiptoe-sneak",
    file: "audio/sfx-comedy-tiptoe-sneak.mp3",
    name: "comedy-tiptoe-sneak",
    startSec: Number((seg(21).endSec - 1.4).toFixed(3)),
    endSec: Number((seg(21).endSec + 0.4).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s3-pot-lid-clatter",
    file: "audio/sfx-pot-lid-clatter.mp3",
    name: "pot-lid-clatter",
    startSec: Number(seg(22).startSec.toFixed(3)),
    endSec: Number((seg(22).startSec + 1.8).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s3-comic-whistle",
    file: "audio/sfx-comic-whistle-flute.mp3",
    name: "comic-whistle-flute",
    startSec: Number((seg(22).startSec + 3.5).toFixed(3)),
    endSec: Number((seg(22).startSec + 4.7).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s3-mud-squelch",
    file: "audio/sfx-mud-squelch.mp3",
    name: "mud-squelch",
    startSec: Number((seg(24).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(24).endSec + 1.4).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s3-comic-twang",
    file: "audio/sfx-comic-twang.mp3",
    name: "comic-twang",
    startSec: Number((seg(25).startSec + 0.05).toFixed(3)),
    endSec: Number((seg(25).startSec + 1.05).toFixed(3)),
    loop: false,
    volume: 0.6,
  },

  // Scene 4: বাঁশঝাড়ের সাঁকো ও মায়ার বাঁধন
  {
    id: "s4-bamboo-breeze",
    file: "audio/sfx-afternoon-village-breeze.mp3",
    name: "afternoon-village-breeze",
    startSec: SCENE_TIMES.s4Start,
    endSec: Number(seg(32).startSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s4-thunder-distant",
    file: "audio/sfx-thunder-distant.mp3",
    name: "thunder-distant",
    startSec: Number((SCENE_TIMES.s4Start + 3.0).toFixed(3)),
    endSec: Number((SCENE_TIMES.s4Start + 5.5).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s4-dry-leaves-steps",
    file: "audio/sfx-dry-sal-leaves-steps.mp3",
    name: "dry-sal-leaves-steps",
    startSec: Number(seg(29).startSec.toFixed(3)),
    endSec: Number((seg(29).startSec + 2.0).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s4-kitten-meow-1",
    file: "audio/sfx-kitten-meow-sad.mp3",
    name: "kitten-meow-sad",
    startSec: Number((seg(29).endSec + 0.1).toFixed(3)),
    endSec: Number((seg(29).endSec + 2.1).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s4-kitten-meow-2",
    file: "audio/sfx-kitten-meow-sad.mp3",
    name: "kitten-meow-sad",
    startSec: Number((seg(31).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(31).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s4-sudden-rain-thunder",
    file: "audio/sfx-sudden-rain-thunder.mp3",
    name: "sudden-rain-thunder",
    startSec: Number((seg(31).endSec + 0.5).toFixed(3)),
    endSec: Number((seg(31).endSec + 3.5).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s4-heavy-monsoon-rain",
    file: "audio/sfx-heavy-monsoon-rain.mp3",
    name: "heavy-monsoon-rain",
    startSec: Number((seg(31).endSec + 1.0).toFixed(3)),
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s4-kitten-meow-3",
    file: "audio/sfx-kitten-meow-sad.mp3",
    name: "kitten-meow-sad",
    startSec: Number((seg(32).endSec + 0.15).toFixed(3)),
    endSec: Number((seg(32).endSec + 2.15).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s4-footsteps-rain",
    file: "audio/sfx-footsteps-rain.mp3",
    name: "footsteps-rain",
    startSec: Number((seg(33).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(33).endSec + 1.9).toFixed(3)),
    loop: false,
    volume: 0.62,
  },

  // Scene 5: 'মিনি' নামকরণ ও ঘরের ভালোবাসা
  {
    id: "s5-gamcha-wipe",
    file: "audio/sfx-gamcha-wipe.mp3",
    name: "gamcha-wipe",
    startSec: Number((seg(36).startSec + 0.4).toFixed(3)),
    endSec: Number((seg(36).startSec + 2.4).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s5-cat-purr-1",
    file: "audio/sfx-cat-purr-happy.mp3",
    name: "cat-purr-happy",
    startSec: Number((seg(38).endSec - 0.3).toFixed(3)),
    endSec: Number((seg(38).endSec + 2.2).toFixed(3)),
    loop: false,
    volume: 0.66,
  },
  {
    id: "s5-cat-purr-2",
    file: "audio/sfx-cat-purr-happy.mp3",
    name: "cat-purr-happy",
    startSec: Number((seg(40).startSec + 1.2).toFixed(3)),
    endSec: Number((seg(40).startSec + 3.7).toFixed(3)),
    loop: false,
    volume: 0.64,
  },
  {
    id: "s5-betel-crunch",
    file: "audio/sfx-betel-crunch.mp3",
    name: "betel-crunch",
    startSec: Number((seg(41).startSec + 1.4).toFixed(3)),
    endSec: Number((seg(41).startSec + 2.9).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s5-rat-squeak",
    file: "audio/sfx-rat-squeak.mp3",
    name: "rat-squeak",
    startSec: Number((seg(42).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(42).endSec + 1.65).toFixed(3)),
    loop: false,
    volume: 0.7,
  },
  {
    id: "s5-rat-clatter",
    file: "audio/sfx-pot-lid-clatter.mp3",
    name: "pot-lid-clatter",
    startSec: Number((seg(42).endSec + 0.55).toFixed(3)),
    endSec: Number((seg(42).endSec + 2.15).toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 6: গোধূলির চরম ক্লাইম্যাক্স (আসল যুদ্ধ)
  {
    id: "s6-evening-crickets",
    file: "audio/sfx-evening-crickets.mp3",
    name: "evening-crickets",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.15,
  },
  {
    id: "s6-dog-bark-1",
    file: "audio/sfx-dog-bark-fierce.mp3",
    name: "dog-bark-fierce",
    startSec: Number((seg(44).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(44).endSec + 2.55).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s6-heavy-panting",
    file: "audio/sfx-heavy-panting.mp3",
    name: "heavy-panting",
    startSec: Number((seg(45).startSec + 0.4).toFixed(3)),
    endSec: Number((seg(45).startSec + 2.4).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s6-shock-sting",
    file: "audio/sfx-shock-sting.mp3",
    name: "shock-sting",
    startSec: Number((seg(46).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(46).endSec + 1.4).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s6-cat-hiss-1",
    file: "audio/sfx-cat-hiss-fierce.mp3",
    name: "cat-hiss-fierce",
    startSec: Number((seg(46).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(46).endSec + 1.85).toFixed(3)),
    loop: false,
    volume: 0.74,
  },
  {
    id: "s6-cat-hiss-2",
    file: "audio/sfx-cat-hiss-fierce.mp3",
    name: "cat-hiss-fierce",
    startSec: Number((seg(47).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(47).endSec + 1.85).toFixed(3)),
    loop: false,
    volume: 0.74,
  },
  {
    id: "s6-dog-bark-2",
    file: "audio/sfx-dog-bark-fierce.mp3",
    name: "dog-bark-fierce",
    startSec: Number((seg(48).startSec + 1.8).toFixed(3)),
    endSec: Number((seg(48).startSec + 4.3).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s6-heavy-impact-thud",
    file: "audio/sfx-heavy-impact-thud.mp3",
    name: "heavy-impact-thud",
    startSec: Number((seg(48).startSec + 4.2).toFixed(3)),
    endSec: Number((seg(48).startSec + 5.2).toFixed(3)),
    loop: false,
    volume: 0.75,
  },
  {
    id: "s6-cat-hiss-3",
    file: "audio/sfx-cat-hiss-fierce.mp3",
    name: "cat-hiss-fierce",
    startSec: Number((seg(48).endSec - 1.5).toFixed(3)),
    endSec: Number((seg(48).endSec + 0.3).toFixed(3)),
    loop: false,
    volume: 0.72,
  },
  {
    id: "s6-dog-yelp-flee",
    file: "audio/sfx-dog-yelp-flee.mp3",
    name: "dog-yelp-flee",
    startSec: Number((seg(48).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(48).endSec + 2.25).toFixed(3)),
    loop: false,
    volume: 0.74,
  },
  {
    id: "s6-leaves-steps",
    file: "audio/sfx-dry-sal-leaves-steps.mp3",
    name: "dry-sal-leaves-steps",
    startSec: Number(seg(50).startSec.toFixed(3)),
    endSec: Number((seg(50).startSec + 2.0).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s6-crying-sob",
    file: "audio/sfx-crying-sob.mp3",
    name: "crying-sob",
    startSec: Number((seg(52).startSec + 0.2).toFixed(3)),
    endSec: Number((seg(52).startSec + 3.2).toFixed(3)),
    loop: false,
    volume: 0.45,
  },

  // Scene 7: সোনালি সকাল ও পারিবারিক ফটোসেশন
  {
    id: "s7-morning-birds",
    file: "audio/sfx-morning-birds.mp3",
    name: "morning-birds",
    startSec: SCENE_TIMES.s7Start,
    endSec: TOTAL_DURATION_SEC,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s7-bell-jingle-1",
    file: "audio/sfx-bell-jingle.mp3",
    name: "bell-jingle",
    startSec: Number((seg(56).endSec - 1.4).toFixed(3)),
    endSec: Number((seg(56).endSec + 0.2).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s7-bell-jingle-2",
    file: "audio/sfx-bell-jingle.mp3",
    name: "bell-jingle",
    startSec: Number((seg(59).startSec + 1.2).toFixed(3)),
    endSec: Number((seg(59).startSec + 2.8).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s7-cat-meow-proud",
    file: "audio/sfx-cat-meow-proud.mp3",
    name: "cat-meow-proud",
    startSec: Number((seg(59).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(59).endSec + 1.45).toFixed(3)),
    loop: false,
    volume: 0.7,
  },
  {
    id: "s7-camera-shutter",
    file: "audio/sfx-camera-shutter.mp3",
    name: "camera-shutter",
    startSec: Number((seg(61).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(61).endSec + 1.25).toFixed(3)),
    loop: false,
    volume: 0.78,
  },
];

export const TIMED_BGM_CUES: readonly TimedSfxCue[] = [
  {
    id: "s1-tense-confrontation",
    file: "audio/bgm-tense-confrontation.mp3",
    name: "tense-confrontation",
    startSec: Number((SCENE_TIMES.s1Start + 0.8).toFixed(3)),
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s2-soft-night-piano",
    file: "audio/bgm-soft-night-piano.mp3",
    name: "soft-night-piano",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s3-comedy-folk",
    file: "audio/bgm-comedy-folk.mp3",
    name: "comedy-folk",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s4-grief-ektara",
    file: "audio/bgm-grief-ektara.mp3",
    name: "grief-ektara",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s5-warm-family",
    file: "audio/bgm-warm-family.mp3",
    name: "warm-family",
    startSec: SCENE_TIMES.s5Start,
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.21,
  },
  {
    id: "s6-tense-confrontation",
    file: "audio/bgm-tense-confrontation.mp3",
    name: "tense-confrontation",
    startSec: SCENE_TIMES.s6Start,
    endSec: Number(seg(49).startSec.toFixed(3)),
    loop: true,
    volume: 0.24,
  },
  {
    id: "s6-grief-ektara-reunion",
    file: "audio/bgm-grief-ektara.mp3",
    name: "grief-ektara",
    startSec: Number(seg(51).endSec.toFixed(3)),
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s7-hopeful-dawn",
    file: "audio/bgm-hopeful-dawn.mp3",
    name: "hopeful-dawn",
    startSec: SCENE_TIMES.s7Start,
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
  // Normalize phonetic drawls & Scribe v3 variants to clean standard Hind Siliguri Bangla
  "গোওও—!": "গো—!",
  "আম্মুউউ—!": "আম্মু—!",
  "আম্মুউউ!": "আম্মু!",
  "রিমিইই!": "রিমি!",
  "রেএএ...": "রে...",
  "নাআআআ—!": "না—!",
  "রেএএ!": "রে!",
  "মিনিইই!": "মিনি!",
  "মিনিইই—?!": "মিনি—?!",
  "রেএএ—!": "রে—!",
  "বৌমা": "বউমা",
  "বৌমা,": "বউমা,",
  "বৌমা...": "বউমা...",
  "বৌমার": "বউমার",
  "সোনালী": "সোনালি",
  "কান্ড": "কাণ্ড",
  "ঘন্টা": "ঘণ্টা",
  "কচড়ে": "কোঁচড়ে",
  "হ": "হ্যাঁ",
  "হায়রে": "হায় রে!",
  "বাদর": "বাঁদর",
  "কলপার": "কলপাড়",
  "পাকাদা": "পাঁক-কাদা",
  "শাঁকোর": "সাঁকোর",
  "শাঁখই": "সাঁকোয়",
  "ঘরঘর": "ঘড়ঘড়",
  "ল্যাজ": "লেজ",
  "ঘুমুর": "ঘুঙুর",
  "ঘুমুর।": "ঘুঙুর!",
  "নবাবজাদী": "নবাবজাদি",
  "Cheese,": "চিজ...",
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

    // Drop any leaked bracketed audio event markers just in case
    if (curr.text.startsWith("[") || curr.text.endsWith("]")) {
      continue;
    }

    // Seg 7: Scribe misheard "আধহাত" as "আধা"
    if (segIdx === 7 && curr.text === "আধা") {
      out.push({ ...curr, text: "আধহাত" });
      continue;
    }

    // Seg 24: Scribe misheard "সারি সারি" as "শাড়ি শাড়ি"
    if (segIdx === 24 && curr.text === "শাড়ি") {
      out.push({ ...curr, text: "সারি" });
      continue;
    }

    // Seg 56: Scribe split "দাদুমা" into "দাদু" + "মা" and misheard "ভাবী সাহেবা" as "ভাবি সাহেবরা"
    if (segIdx === 56 && curr.text === "দাদু" && next?.text === "মা") {
      out.push({ text: "দাদুমা", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }
    if (segIdx === 56 && curr.text === "ভাবি") {
      out.push({ ...curr, text: "ভাবী" });
      continue;
    }
    if (segIdx === 56 && curr.text === "সাহেবরা") {
      out.push({ ...curr, text: "সাহেবা" });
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
