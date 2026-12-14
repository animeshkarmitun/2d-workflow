import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-12/voice-segments.json";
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
  | "moti"
  | "julhas"
  | "kader"
  | "tekka"
  | "zohra"
  | "member"
  | "dokandar"
  | "bystander";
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
  matobbor: "moti",
  moti: "moti",
  tomiz: "julhas",
  julhas: "julhas",
  kalam: "kader",
  kader: "kader",
  habul: "tekka",
  tekka: "tekka",
  ghost: "zohra",
  zohra: "zohra",
  jalil: "member",
  member: "member",
  dokandar: "dokandar",
  bystander: "bystander",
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
export const VOICEOVER_OFFSET_SEC = 2.0; // 2s sunny banyan tree & tea kettle establishing shot
export const END_TAIL_SEC = 9.0; // Sunny village zoom-out + Baul ektara & dhol climax + moral end card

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
); // 777s (12m 57s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

export const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 15], // Scene 1: চকবাজারের বটতলা ও চায়ের স্টল — সকাল
  [16, 30], // Scene 2: কাঁচা মেঠো পথ ও মতির উঠান — দুপুরের তীব্র রোদ
  [31, 48], // Scene 3: মতির বৈঠকখানা — পাউন্ডের ফুটানি
  [49, 65], // Scene 4: চায়ের স্টলের পেছনের মাচা — কাদেরের চাল
  [66, 81], // Scene 5: মতি সর্দারের উঠান — নাটকীয় ড্রামা ও অগ্নিকাণ্ডের ফাঁদ
  [82, 96], // Scene 6: উঠান — মুখোশ উন্মোচন ও খাঁটি কান্না
  [97, 111], // Scene 7: পরদিন সকালের চকবাজারের মেঠো পথ — নতুন শুরু ও সমাধান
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

export const STORY_TITLE = "লন্ডন বাপের খায়েশ";
export const STORY_SUBTITLE = "The Return of the Fake 'Londoni'";
export const END_CARD_TEXT =
  "নকল ভড়ং আর মিথ্যা অহংকার একদিন খুইলা পড়েই—কিন্তু সৎ পরিশ্রম আর নিজস্ব শিকড় মানুষকে দেয় চিরস্থায়ী সম্মান।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  moti: { label: "মতি সর্দার", color: "#fbbf24" },
  julhas: { label: "জুলহাস (জে-জে)", color: "#a78bfa" },
  kader: { label: "কাদের ভাই", color: "#34d399" },
  tekka: { label: "টেক্কা", color: "#fb923c" },
  zohra: { label: "জোহরা বুড়ি", color: "#f472b6" },
  member: { label: "মেম্বার সাব", color: "#38bdf8" },
  dokandar: { label: "মকবুল (দোকানদার)", color: "#a3e635" },
  bystander: { label: "গ্রামবাসী", color: "#cbd5e1" },
};

export const PROJECT12_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: চকবাজারের বটতলা ও চায়ের স্টল — সকাল
  {
    id: "s1-village-morning-birds",
    file: "audio/sfx-village-morning-birds.mp3",
    name: "village-morning-birds",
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
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.14,
  },
  {
    id: "s1-tea-cup-clink",
    file: "audio/sfx-tea-cup-clink.mp3",
    name: "tea-cup-clink",
    startSec: Number((seg(1).startSec - 0.3).toFixed(3)),
    endSec: Number((seg(1).startSec + 1.7).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s1-bench-slap-thud",
    file: "audio/sfx-bench-slap-thud.mp3",
    name: "bench-slap-thud",
    startSec: Number((seg(7).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(7).startSec + 1.7).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s1-comic-drum-hit",
    file: "audio/sfx-comic-drum-hit.mp3",
    name: "comic-drum-hit",
    startSec: Number((seg(8).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(8).endSec + 1.3).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s1-cup-splash",
    file: "audio/sfx-cup-splash.mp3",
    name: "cup-splash",
    startSec: Number((seg(10).startSec + 1.8).toFixed(3)),
    endSec: Number((seg(10).startSec + 3.3).toFixed(3)),
    loop: false,
    volume: 0.58,
  },

  // Scene 2: কাঁচা মেঠো পথ ও মতির উঠান — দুপুরের তীব্র রোদ
  {
    id: "s2-noon-cicadas",
    file: "audio/sfx-noon-cicadas.mp3",
    name: "noon-cicadas",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s2-cng-auto-arrive",
    file: "audio/sfx-cng-auto-arrive.mp3",
    name: "cng-auto-arrive",
    startSec: Number((seg(17).startSec + 2.4).toFixed(3)),
    endSec: Number((seg(17).startSec + 5.6).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s2-comedy-horn-honk",
    file: "audio/sfx-comedy-horn-honk.mp3",
    name: "comedy-horn-honk",
    startSec: Number((seg(18).startSec - 0.35).toFixed(3)),
    endSec: Number((seg(18).startSec + 1.25).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s2-funny-trumpet-entry",
    file: "audio/sfx-funny-trumpet-entry.mp3",
    name: "funny-trumpet-entry",
    startSec: Number((seg(19).startSec - 0.3).toFixed(3)),
    endSec: Number((seg(19).startSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.56,
  },

  // Scene 3: মতির বৈঠকখানা — পাউন্ডের ফুটানি
  {
    id: "s3-afternoon-village-breeze",
    file: "audio/sfx-afternoon-village-breeze.mp3",
    name: "afternoon-village-breeze",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s3-spit-spittoon",
    file: "audio/sfx-spit-spittoon.mp3",
    name: "spit-spittoon",
    startSec: Number((seg(33).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(33).startSec + 1.7).toFixed(3)),
    loop: false,
    volume: 0.54,
  },

  // Scene 4: চায়ের স্টলের পেছনের মাচা — কাদেরের চাল
  {
    id: "s4-late-afternoon-grove",
    file: "audio/sfx-late-afternoon-grove.mp3",
    name: "late-afternoon-grove",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s4-toolbox-clink",
    file: "audio/sfx-toolbox-clink.mp3",
    name: "toolbox-clink",
    startSec: Number((seg(52).startSec - 0.2).toFixed(3)),
    endSec: Number((seg(52).startSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s4-comedy-tiptoe-sneak",
    file: "audio/sfx-comedy-tiptoe-sneak.mp3",
    name: "comedy-tiptoe-sneak",
    startSec: Number(seg(61).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.21,
  },

  // Scene 5: মতি সর্দারের উঠান — নাটকীয় ড্রামা ও অগ্নিকাণ্ডের ফাঁদ
  {
    id: "s5-evening-crickets",
    file: "audio/sfx-evening-crickets.mp3",
    name: "evening-crickets",
    startSec: SCENE_TIMES.s5Start,
    endSec: Number(seg(80).endSec.toFixed(3)),
    loop: true,
    volume: 0.15,
  },
  {
    id: "s5-lantern-hiss",
    file: "audio/sfx-lantern-hiss.mp3",
    name: "lantern-hiss",
    startSec: SCENE_TIMES.s5Start,
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.12,
  },
  {
    id: "s5-fire-roar",
    file: "audio/sfx-fire-roar.mp3",
    name: "fire-roar",
    startSec: Number((seg(72).startSec + 1.6).toFixed(3)),
    endSec: Number((seg(72).startSec + 5.1).toFixed(3)),
    loop: false,
    volume: 0.54,
  },
  {
    id: "s5-mud-splash",
    file: "audio/sfx-mud-splash.mp3",
    name: "mud-splash",
    startSec: Number((seg(77).endSec - 0.4).toFixed(3)),
    endSec: Number((seg(77).endSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.62,
  },
  {
    id: "s5-briefcase-pop-spill",
    file: "audio/sfx-briefcase-pop-spill.mp3",
    name: "briefcase-pop-spill",
    startSec: Number((seg(79).endSec - 1.2).toFixed(3)),
    endSec: Number((seg(79).endSec + 1.2).toFixed(3)),
    loop: false,
    volume: 0.64,
  },
  {
    id: "s5-comedy-fail-wah",
    file: "audio/sfx-comedy-fail-wah.mp3",
    name: "comedy-fail-wah",
    startSec: Number((seg(80).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(80).endSec + 2.85).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s5-pin-drop-silence",
    file: "audio/sfx-pin-drop-silence.mp3",
    name: "pin-drop-silence",
    startSec: Number(seg(81).startSec.toFixed(3)),
    endSec: Number((seg(81).startSec + 2.2).toFixed(3)),
    loop: false,
    volume: 0.28,
  },

  // Scene 6: উঠান — মুখোশ উন্মোচন ও খাঁটি কান্না
  {
    id: "s6-ektara-sad",
    file: "audio/sfx-ektara-sad.mp3",
    name: "ektara-sad",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s6-cane-tap",
    file: "audio/sfx-cane-tap.mp3",
    name: "cane-tap",
    startSec: Number((seg(84).startSec + 1.6).toFixed(3)),
    endSec: Number((seg(84).startSec + 3.1).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s6-jacket-rip-toss",
    file: "audio/sfx-jacket-rip-toss.mp3",
    name: "jacket-rip-toss",
    startSec: Number((seg(88).startSec + 2.2).toFixed(3)),
    endSec: Number((seg(88).startSec + 4.0).toFixed(3)),
    loop: false,
    volume: 0.6,
  },

  // Scene 7: পরদিন সকালের চকবাজারের মেঠো পথ — নতুন শুরু ও সমাধান
  {
    id: "s7-village-morning-birds",
    file: "audio/sfx-village-morning-birds.mp3",
    name: "village-morning-birds",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number(seg(110).startSec.toFixed(3)),
    loop: true,
    volume: 0.17,
  },
  {
    id: "s7-tractor-engine-clink",
    file: "audio/sfx-tractor-engine-clink.mp3",
    name: "tractor-engine-clink",
    startSec: Number((seg(97).startSec + 0.8).toFixed(3)),
    endSec: Number((seg(97).startSec + 4.0).toFixed(3)),
    loop: false,
    volume: 0.46,
  },
  {
    id: "s7-hearty-laugh",
    file: "audio/sfx-hearty-laugh.mp3",
    name: "hearty-laugh",
    startSec: Number((seg(107).startSec + 0.1).toFixed(3)),
    endSec: Number((seg(107).startSec + 2.5).toFixed(3)),
    loop: false,
    volume: 0.54,
  },
  {
    id: "s7-baul-ektara-dhol-outro",
    file: "audio/sfx-baul-ektara-dhol-outro.mp3",
    name: "baul-ektara-dhol-outro",
    startSec: Number(seg(110).startSec.toFixed(3)),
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
  // Normalize stretched phonetic drawls / Scribe artifacts to clean Bangla captions
  "ভাইইই—": "ভাই",
  "ভাইইই—!": "ভাই!",
  "রেএএ—!": "রে!",
  "রেএএ—": "রে",
  "আব্বাআআ—!": "আব্বা!",
  "আব্বাআআ—": "আব্বা",
  "জুলহাইসা?": "জুলহাইস্সা?",
  "হন,": "হুন,",
  "свиটাইল": "ছুইটা আইল",
  // Unify Latin/Banglish STT tokens into crisp Hind Siliguri Bangla script
  Londoni: "লন্ডনি",
  London: "লন্ডন",
  "Londonের": "লন্ডনের",
  "London-এ": "লন্ডনে",
  "London-এর": "লন্ডনের",
  "Londonে": "লন্ডনে",
  briefcase: "ব্রিফকেস",
  "briefcase-এ": "ব্রিফকেসে",
  "briefcase।": "ব্রিফকেস।",
  briefcaseটা: "ব্রিফকেসটা",
  special: "স্পেশাল",
  "Mr.": "মিস্টার",
  "Jeje।": "জে-জে।",
  "Jeje?": "জে-জে?",
  "Jeje's": "জে-জের",
  "Jeje,": "জে-জে,",
  "Jeje.": "জে-জে।",
  Jeje: "জে-জে",
  market: "মার্কেট",
  CNG: "সিএনজি",
  CNGতে: "সিএনজিতে",
  "auto।": "অটো।",
  Auto: "অটো",
  AC: "এসি",
  velvet: "ভেলভেট",
  "velvetের": "ভেলভেটের",
  "coat,": "কোট,",
  "coat.": "কোট।",
  "coat।": "কোট।",
  coat: "কোট",
  "coatওয়ালা।": "কোটওয়ালা।",
  "tie,": "টাই,",
  sunglass: "সানগ্লাস",
  Oh: "ওহ",
  shit: "শীট",
  "man!": "ম্যান!",
  "man।": "ম্যান।",
  What: "হোয়াট",
  a: "আ",
  dirty: "ডার্টি",
  "mud!": "মাড!",
  respect: "রিসপেক্ট",
  "shoe-টা": "শু-টা",
  spoil: "স্পয়েল",
  Hey: "হেই",
  "Dad,": "ড্যাড,",
  Dad: "ড্যাড",
  "stop!": "স্টপ!",
  "Don't": "ডোন্ট",
  touch: "টাচ",
  "touch.": "টাচ।",
  my: "মাই",
  dry: "ড্রাই",
  clean: "ক্লিন",
  "Never!": "নেভার!",
  million: "মিলিয়ন",
  "pound-এর": "পাউন্ডের",
  pound: "পাউন্ড",
  "pounds.": "পাউন্ডস।",
  "English-এর": "ইংলিশের",
  driverকে: "ড্রাইভারকে",
  tips: "টিপস",
  I: "আই",
  only: "অনলি",
  carry: "ক্যারি",
  British: "ব্রিটিশ",
  Very: "ভেরি",
  hot: "হট",
  "here.": "হিয়ার।",
  Old: "ওল্ড",
  "lady,": "লেডি,",
  call: "কল",
  me: "মি",
  "It's": "ইটস",
  pure: "পিওর",
  "wool.": "উল।",
  minus: "মাইনাস",
  ten: "টেন",
  "degree.": "ডিগ্রি।",
  "under-এ": "আন্ডারে",
  foreigner: "ফরেনার",
  Of: "অফ",
  "course,": "কোর্স,",
  City: "সিটি",
  business: "বিজনেস",
  "deal।": "ডিল।",
  "chocolate,": "চকলেট,",
  "chocolate.": "চকলেট।",
  biscuit: "বিস্কুট",
  No: "নো",
  "dollar।": "ডলার।",
  "Bank-এর": "ব্যাংকের",
  Bankের: "ব্যাংকের",
  security: "সিকিউরিটি",
  lock: "লক",
  alarm: "অ্যালার্ম",
  "alarm-ও": "অ্যালার্মও",
  mineral: "মিনারেল",
  water: "ওয়াটার",
  throat: "থ্রোট",
  Throat: "থ্রোট",
  infection: "ইনফেকশন",
  "infection?": "ইনফেকশন?",
  "Unhygienic।": "আন-হাইজেনিক।",
  bottle: "বোতল",
  "Yes,": "ইয়েস,",
  swimming: "সুইমিং",
  "pool-এ": "পুলে",
  "mechanic-এর": "মেকানিকের",
  mechanic: "মেকানিক",
  "toolbox।": "টুলবক্স।",
  Toolbox: "টুলবক্স",
  wrench: "রেঞ্জ",
  screwdriver: "স্ক্রু-ড্রাইভার",
  "plastic-এর": "প্লাস্টিকের",
  "গিয়া-": "গিয়া...",
  Underground: "আন্ডারগ্রাউন্ড",
  Wait: "ওয়েট",
  "Member,": "মেম্বার,",
  "issue।": "ইস্যু।",
  manager: "ম্যানেজার",
  receive: "রিসিভ",
  gloves: "গ্লাভস",
  "gloves।": "গ্লাভস।",
  "apron।": "অ্যাপ্রন।",
  "suit,": "স্যুট,",
  grease: "গ্রিজ",
  nozzleের: "নজেলের",
  range: "রেঞ্জ",
  tight: "টাইট",
  diesel: "ডিজেল",
  leak: "লিক",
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

    // Seg 8: Scribe split "মিয়ারা" -> "মিয়া" + "রা"
    if (segIdx === 8 && curr.text === "মিয়া" && next?.text === "রা") {
      out.push({ text: "মিয়ারা,", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 51: Scribe mis-heard "মেম্বার সাবও" -> "Members-সবু"
    if (segIdx === 51 && curr.text === "Members-সবু") {
      const mid = Number(((curr.start + curr.end) / 2).toFixed(3));
      out.push({ text: "মেম্বার", start: curr.start, end: mid, type: "word" });
      out.push({ text: "সাবও", start: mid, end: curr.end, type: "word" });
      continue;
    }

    // Seg 67 & 69: Scribe heard "জে-জে" as "যে যে"
    if (
      (segIdx === 67 || segIdx === 69) &&
      curr.text === "যে" &&
      next &&
      (next.text === "যে।" || next.text === "যে,")
    ) {
      const punct = next.text.endsWith(",") ? "," : "।";
      out.push({
        text: `জে-জে${punct}`,
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j += 1;
      continue;
    }

    // Seg 68: Scribe heard "জে-জে" as "যে"
    if (segIdx === 68 && curr.text === "যে") {
      out.push({ text: "জে-জে", start: curr.start, end: curr.end, type: "word" });
      continue;
    }

    // Seg 72: Scribe hallucinated Cyrillic "свиটাইল" for "ছুইটা আইল"
    if (curr.text === "свиটাইল") {
      const mid = Number(((curr.start + curr.end) / 2).toFixed(3));
      out.push({ text: "ছুইটা", start: curr.start, end: mid, type: "word" });
      out.push({ text: "আইল", start: mid, end: curr.end, type: "word" });
      continue;
    }

    // Seg 74: Scribe heard "হায় খোদা!" as "আয় খোদা!"
    if (segIdx === 74 && curr.text === "আয়" && next?.text === "খোদা!") {
      out.push({ text: "হায়", start: curr.start, end: curr.end, type: "word" });
      continue;
    }

    // Seg 96: Scribe split "উঠ বাজান," -> "উঠবা" + "জান,"
    if (segIdx === 96 && curr.text === "উঠবা" && next?.text === "জান,") {
      out.push({ text: "উঠ", start: curr.start, end: curr.end, type: "word" });
      out.push({ text: "বাজান,", start: next.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 102: Scribe heard "হুনার" as "honor"
    if (segIdx === 102 && curr.text === "honor") {
      out.push({ text: "হুনার", start: curr.start, end: curr.end, type: "word" });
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
