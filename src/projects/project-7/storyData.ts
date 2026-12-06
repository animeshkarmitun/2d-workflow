import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-7/voice-segments.json";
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

export type CharacterId = "moti" | "chutu" | "karim" | "moyna";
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
  rohim: "moti",
  habul: "chutu",
  matobbor: "karim",
  ghost: "moyna",
  narrator: "narrator",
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
export const VOICEOVER_OFFSET_SEC = 2.0; // 2s misty dawn potter's courtyard establishing beat
export const END_TAIL_SEC = 8.72; // Crimson sunset pullback + Baul outro + moral end card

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
); // 572s (9m 32s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS; // 13728 frames

const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];
const midGap = (idxA: number, idxB: number): number =>
  Number(((seg(idxA).endSec + seg(idxB).startSec) / 2).toFixed(3));
const midSeg = (idx: number, ratio = 0.5): number => {
  const s = seg(idx);
  return Number((s.startSec + (s.endSec - s.startSec) * ratio).toFixed(3));
};

// Exact global boundaries for all 124 dynamic shots (S01..S124) across 7 scenes (max <=6s hold per shot)
const BOUNDARIES: readonly number[] = [
  // Scene 1: মতি মিয়ার মাটির উঠান ও কারখানা — ভোর (segments 0..6, S01..S17)
  midSeg(0, 0.34),
  midSeg(0, 0.68),
  midGap(0, 1),
  midSeg(1, 0.5),
  midGap(1, 2),
  midSeg(2, 0.5),
  midGap(2, 3),
  midSeg(3, 0.5),
  midGap(3, 4),
  midSeg(4, 0.34),
  midSeg(4, 0.68),
  midGap(4, 5),
  midSeg(5, 0.5),
  midGap(5, 6),
  midSeg(6, 0.34),
  midSeg(6, 0.72),
  midGap(6, 7), // s1End (17 shots: S01..S17)

  // Scene 2: কারখানার উঠান — সকালের বিপদ ও বিপর্যয় (segments 7..14, S18..S34)
  midSeg(7, 0.5),
  midGap(7, 8),
  midSeg(8, 0.5),
  midGap(8, 9),
  midGap(9, 10),
  midSeg(10, 0.65), // Chutu slips into mud puddle
  midGap(10, 11),
  midSeg(11, 0.48),
  midGap(11, 12),
  midSeg(12, 0.52), // Chutu leaps, goat ducks, elbow hits loft!
  midGap(12, 13),
  midSeg(13, 0.32), // Slow-mo red salu flying + heartbeat
  midSeg(13, 0.66), // Shanti Kolosh spinning mid-air -> CRASH!
  midGap(13, 14),
  midSeg(14, 0.34), // Goat bolts; Chutu drops to knees
  midSeg(14, 0.68), // Chutu clutching head crying
  midGap(14, 15), // s2End (17 shots: S18..S34)

  // Scene 3: উঠান ও দাওয়ার কোণ — আত্মরক্ষার লোভ ও বিবেকের লড়াই (segments 15..25, S35..S54)
  midSeg(15, 0.5),
  midGap(15, 16),
  midSeg(16, 0.55),
  midGap(16, 17),
  midSeg(17, 0.5),
  midGap(17, 18),
  midGap(18, 19),
  midGap(19, 20),
  midSeg(20, 0.38),
  midSeg(20, 0.74),
  midGap(20, 21),
  midGap(21, 22),
  midSeg(22, 0.52),
  midGap(22, 23),
  midSeg(23, 0.5),
  midGap(23, 24),
  midSeg(24, 0.5),
  midGap(24, 25),
  midSeg(25, 0.5),
  midGap(25, 26), // s3End (20 shots: S35..S54)

  // Scene 4: উঠান — চরম সত্য ও অদ্ভুত ভুল স্বীকার (segments 26..34, S55..S71)
  midSeg(26, 0.5),
  midGap(26, 27),
  midSeg(27, 0.55),
  midGap(27, 28),
  midSeg(28, 0.5), // Shock sting: empty loft & crumpled salu
  midGap(28, 29),
  midGap(29, 30),
  midSeg(30, 0.5), // Chutu enters with jute rope & plate of 20 shards
  midGap(30, 31),
  midSeg(31, 0.5),
  midGap(31, 32),
  midSeg(32, 0.5),
  midGap(32, 33),
  midSeg(33, 0.5),
  midGap(33, 34),
  midSeg(34, 0.5), // Chutu places bamboo stick into Moti's hand & bows back
  midGap(34, 35), // s4End (17 shots: S55..S71)

  // Scene 5: উঠান — ক্রোধের রূপান্তর ও ক্ষমার স্পর্শ (segments 35..44, S72..S90)
  midSeg(35, 0.5),
  midGap(35, 36),
  midSeg(36, 0.52),
  midGap(36, 37),
  midSeg(37, 0.5), // Moti freezes mid-swing over trembling Chutu
  midGap(37, 38),
  midSeg(38, 0.35), // Stick drops (ঠকাস!)
  midGap(38, 39),
  midSeg(39, 0.55),
  midGap(39, 40),
  midGap(40, 41),
  midGap(41, 42), // Moti lifts Chutu & pulls into fierce embrace
  midSeg(42, 0.5),
  midGap(42, 43),
  midSeg(43, 0.34),
  midSeg(43, 0.68),
  midGap(43, 44),
  midSeg(44, 0.52), // Karim wiping eyes with panjabi hem
  midGap(44, 45), // s5End (19 shots: S72..S90)

  // Scene 6: কারখানার ভেতর — ভাঙা থেকেই নতুনের সৃষ্টি (segments 45..52, S91..S105)
  midGap(45, 46),
  midSeg(46, 0.55),
  midGap(46, 47),
  midSeg(47, 0.5),
  midGap(47, 48),
  midSeg(48, 0.5),
  midGap(48, 49),
  midSeg(49, 0.52),
  midGap(49, 50),
  midSeg(50, 0.52), // Karim claps: 10,000 taka!
  midGap(50, 51),
  midSeg(51, 0.5),
  midGap(51, 52),
  midSeg(52, 0.5), // Moti affectionately pats Chutu's head; both spin wheel
  midGap(52, 53), // s6End (15 shots: S91..S105)

  // Scene 7: বৈশাখী মেলার প্রাঙ্গণ ও স্টল — পড়ন্ত বিকেল (segments 53..61, S106..S124)
  midSeg(53, 0.34),
  midSeg(53, 0.68),
  midGap(53, 54),
  midGap(54, 55), // Plaque insert: "ভুল স্বীকারের খাঁটি মাটি দিয়ে তৈরি"
  midSeg(55, 0.5),
  midGap(55, 56),
  midSeg(56, 0.5),
  midGap(56, 57),
  midGap(57, 58),
  midSeg(58, 0.34),
  midSeg(58, 0.68),
  midGap(58, 59),
  midSeg(59, 0.5), // Chutu touches Moti's feet; warm embrace
  midGap(59, 60),
  midSeg(60, 0.5),
  midGap(60, 61),
  Number((seg(61).endSec + 0.5).toFixed(3)), // S122: Moti chuckles about measuring roof
  Number((seg(61).endSec + 4.3).toFixed(3)), // S123: Crimson sunset pullback before End Card (S124)
];

const spanAt = (idx: number): TimeSpan => ({
  startSec: idx === 0 ? 0 : BOUNDARIES[idx - 1],
  endSec: idx < BOUNDARIES.length ? BOUNDARIES[idx] : TOTAL_DURATION_SEC,
});

export const SHOT_TIMES = {
  // Scene 1 (S01..S17)
  S01: spanAt(0), S02: spanAt(1), S03: spanAt(2), S04: spanAt(3), S05: spanAt(4),
  S06: spanAt(5), S07: spanAt(6), S08: spanAt(7), S09: spanAt(8), S10: spanAt(9),
  S11: spanAt(10), S12: spanAt(11), S13: spanAt(12), S14: spanAt(13), S15: spanAt(14),
  S16: spanAt(15), S17: spanAt(16),

  // Scene 2 (S18..S34)
  S18: spanAt(17), S19: spanAt(18), S20: spanAt(19), S21: spanAt(20), S22: spanAt(21),
  S23: spanAt(22), S24: spanAt(23), S25: spanAt(24), S26: spanAt(25), S27: spanAt(26),
  S28: spanAt(27), S29: spanAt(28), S30: spanAt(29), S31: spanAt(30), S32: spanAt(31),
  S33: spanAt(32), S34: spanAt(33),

  // Scene 3 (S35..S54)
  S35: spanAt(34), S36: spanAt(35), S37: spanAt(36), S38: spanAt(37), S39: spanAt(38),
  S40: spanAt(39), S41: spanAt(40), S42: spanAt(41), S43: spanAt(42), S44: spanAt(43),
  S45: spanAt(44), S46: spanAt(45), S47: spanAt(46), S48: spanAt(47), S49: spanAt(48),
  S50: spanAt(49), S51: spanAt(50), S52: spanAt(51), S53: spanAt(52), S54: spanAt(53),

  // Scene 4 (S55..S71)
  S55: spanAt(54), S56: spanAt(55), S57: spanAt(56), S58: spanAt(57), S59: spanAt(58),
  S60: spanAt(59), S61: spanAt(60), S62: spanAt(61), S63: spanAt(62), S64: spanAt(63),
  S65: spanAt(64), S66: spanAt(65), S67: spanAt(66), S68: spanAt(67), S69: spanAt(68),
  S70: spanAt(69), S71: spanAt(70),

  // Scene 5 (S72..S90)
  S72: spanAt(71), S73: spanAt(72), S74: spanAt(73), S75: spanAt(74), S76: spanAt(75),
  S77: spanAt(76), S78: spanAt(77), S79: spanAt(78), S80: spanAt(79), S81: spanAt(80),
  S82: spanAt(81), S83: spanAt(82), S84: spanAt(83), S85: spanAt(84), S86: spanAt(85),
  S87: spanAt(86), S88: spanAt(87), S89: spanAt(88), S90: spanAt(89),

  // Scene 6 (S91..S105)
  S91: spanAt(90), S92: spanAt(91), S93: spanAt(92), S94: spanAt(93), S95: spanAt(94),
  S96: spanAt(95), S97: spanAt(96), S98: spanAt(97), S99: spanAt(98), S100: spanAt(99),
  S101: spanAt(100), S102: spanAt(101), S103: spanAt(102), S104: spanAt(103), S105: spanAt(104),

  // Scene 7 (S106..S124)
  S106: spanAt(105), S107: spanAt(106), S108: spanAt(107), S109: spanAt(108), S110: spanAt(109),
  S111: spanAt(110), S112: spanAt(111), S113: spanAt(112), S114: spanAt(113), S115: spanAt(114),
  S116: spanAt(115), S117: spanAt(116), S118: spanAt(117), S119: spanAt(118), S120: spanAt(119),
  S121: spanAt(120), S122: spanAt(121), S123: spanAt(122), S124: spanAt(123),
} as const satisfies Record<string, TimeSpan>;

export type ShotId = keyof typeof SHOT_TIMES;

export const SHOT_FRAMES: Record<ShotId, FrameSpan> = (
  Object.keys(SHOT_TIMES) as ShotId[]
).reduce(
  (acc, key) => {
    const span = SHOT_TIMES[key];
    acc[key] = {
      startFrame: Math.round(span.startSec * FPS),
      endFrame: key === "S124" ? TOTAL_FRAMES : Math.round(span.endSec * FPS),
    };
    return acc;
  },
  {} as Record<ShotId, FrameSpan>
);

export const SCENE_TIMES = {
  s1Start: SHOT_TIMES.S01.startSec,
  s1End: SHOT_TIMES.S17.endSec,
  s2Start: SHOT_TIMES.S18.startSec,
  s2End: SHOT_TIMES.S34.endSec,
  s3Start: SHOT_TIMES.S35.startSec,
  s3End: SHOT_TIMES.S54.endSec,
  s4Start: SHOT_TIMES.S55.startSec,
  s4End: SHOT_TIMES.S71.endSec,
  s5Start: SHOT_TIMES.S72.startSec,
  s5End: SHOT_TIMES.S90.endSec,
  s6Start: SHOT_TIMES.S91.startSec,
  s6End: SHOT_TIMES.S105.endSec,
  s7Start: SHOT_TIMES.S106.startSec,
  s7End: SHOT_TIMES.S124.endSec,
} as const;

export const SCENE_FRAMES = {
  s1Start: SHOT_FRAMES.S01.startFrame,
  s1End: SHOT_FRAMES.S17.endFrame,
  s2Start: SHOT_FRAMES.S18.startFrame,
  s2End: SHOT_FRAMES.S34.endFrame,
  s3Start: SHOT_FRAMES.S35.startFrame,
  s3End: SHOT_FRAMES.S54.endFrame,
  s4Start: SHOT_FRAMES.S55.startFrame,
  s4End: SHOT_FRAMES.S71.endFrame,
  s5Start: SHOT_FRAMES.S72.startFrame,
  s5End: SHOT_FRAMES.S90.endFrame,
  s6Start: SHOT_FRAMES.S91.startFrame,
  s6End: SHOT_FRAMES.S105.endFrame,
  s7Start: SHOT_FRAMES.S106.startFrame,
  s7End: SHOT_FRAMES.S124.endFrame,
} as const;

export const STORY_TITLE = "মাটির মায়া";
export const STORY_SUBTITLE = "The Broken Bond";
export const PLAQUE_TEXT = "ভুল স্বীকারের খাঁটি মাটি দিয়ে তৈরি";
export const WORKSHOP_SIGN_TEXT =
  "এইটা শুধু মাটির কলস না, এইটা সত্য আর ভুলের মিলনে গড়া এক কারিগরের প্রাণ!";
export const END_CARD_TEXT =
  "নীতিবাক্য: ভুল স্বীকার কোনো দুর্বলতা না—নিজের ভুল অকপটে স্বীকার করাই দুনিয়ার সবচেয়ে বড় হিম্মত!";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  moti: { label: "মতি মিয়া", color: "#fbbf24" },
  chutu: { label: "ছুটু", color: "#fb923c" },
  karim: { label: "করিম মহাজন", color: "#38bdf8" },
  moyna: { label: "ময়না বুড়ি", color: "#c084fc" },
  narrator: { label: "কথক", color: "#94a3b8" },
};

export const PROJECT7_SPEAKER_STYLES = SPEAKER_STYLES;

/**
 * Explicit segment-index -> semantic SpeakerId mapping for all 62 spoken segments (0..61).
 */
export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

/**
 * Timed sound effects aligned to global composition seconds (`VOICEOVER_OFFSET_SEC`-shifted).
 */
export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1
  {
    id: "s1-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s1-dove-coo",
    file: "audio/sfx-dove-coo.mp3",
    name: "dove-coo",
    startSec: 0.3,
    endSec: 4.3,
    loop: false,
    volume: 0.36,
  },
  {
    id: "s1-potters-wheel",
    file: "audio/sfx-potters-wheel.mp3",
    name: "potters-wheel",
    startSec: 1.5,
    endSec: Number((seg(2).endSec + 0.5).toFixed(3)),
    loop: true,
    volume: 0.26,
  },
  {
    id: "s1-flute-warm",
    file: "audio/sfx-flute-theme-warm.mp3",
    name: "flute-theme-warm",
    startSec: Number((seg(3).startSec - 0.3).toFixed(3)),
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.18,
  },
  {
    id: "s1-cane-tap-exit",
    file: "audio/sfx-cane-tap.mp3",
    name: "cane-tap",
    startSec: Number((seg(6).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(6).endSec + 2.4).toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 2
  {
    id: "s2-goat-short-enter",
    file: "audio/sfx-goat-short.mp3",
    name: "goat-short",
    startSec: Number((seg(7).startSec + 4.8).toFixed(3)),
    endSec: Number((seg(7).startSec + 6.3).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s2-goat-chew",
    file: "audio/sfx-goat-chew.mp3",
    name: "goat-chew",
    startSec: Number((seg(7).endSec - 0.4).toFixed(3)),
    endSec: Number((seg(8).startSec + 1.8).toFixed(3)),
    loop: false,
    volume: 0.45,
  },
  {
    id: "s2-hoof-tap",
    file: "audio/sfx-hoof-tap.mp3",
    name: "hoof-tap",
    startSec: Number((seg(9).startSec + 0.8).toFixed(3)),
    endSec: Number((seg(9).endSec + 0.3).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s2-mud-squelch",
    file: "audio/sfx-mud-squelch.mp3",
    name: "mud-squelch",
    startSec: Number((seg(10).endSec - 0.6).toFixed(3)),
    endSec: Number((seg(10).endSec + 0.9).toFixed(3)),
    loop: false,
    volume: 0.56,
  },
  {
    id: "s2-mud-splash",
    file: "audio/sfx-mud-splash.mp3",
    name: "mud-splash",
    startSec: Number((seg(10).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(10).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s2-comic-boing",
    file: "audio/sfx-comic-boing.mp3",
    name: "comic-boing",
    startSec: Number((seg(10).endSec + 0.35).toFixed(3)),
    endSec: Number((seg(10).endSec + 1.85).toFixed(3)),
    loop: false,
    volume: 0.48,
  },
  {
    id: "s2-heartbeat-slowmo",
    file: "audio/sfx-heartbeat-slowmo.mp3",
    name: "heartbeat-slowmo",
    startSec: Number((seg(12).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(13).startSec + 2.8).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s2-clay-pot-shatter",
    file: "audio/sfx-clay-pot-shatter.mp3",
    name: "clay-pot-shatter",
    startSec: Number((seg(13).startSec + 5.1).toFixed(3)),
    endSec: Number((seg(13).startSec + 7.6).toFixed(3)),
    loop: false,
    volume: 0.82,
  },
  {
    id: "s2-shock-sting",
    file: "audio/sfx-shock-sting.mp3",
    name: "shock-sting",
    startSec: Number((seg(13).startSec + 5.25).toFixed(3)),
    endSec: Number((seg(13).startSec + 7.75).toFixed(3)),
    loop: false,
    volume: 0.6,
  },
  {
    id: "s2-goat-flee",
    file: "audio/sfx-goat-short.mp3",
    name: "goat-short",
    startSec: Number((seg(13).endSec + 0.1).toFixed(3)),
    endSec: Number((seg(13).endSec + 1.6).toFixed(3)),
    loop: false,
    volume: 0.48,
  },
  {
    id: "s2-ektara-sad",
    file: "audio/sfx-ektara-sad.mp3",
    name: "ektara-sad",
    startSec: Number((seg(14).startSec - 0.4).toFixed(3)),
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.24,
  },

  // Scene 3
  {
    id: "s3-cane-tap-enter",
    file: "audio/sfx-cane-tap.mp3",
    name: "cane-tap",
    startSec: Number((seg(15).startSec + 3.8).toFixed(3)),
    endSec: Number((seg(15).startSec + 6.3).toFixed(3)),
    loop: false,
    volume: 0.54,
  },
  {
    id: "s3-betel-crunch",
    file: "audio/sfx-betel-crunch.mp3",
    name: "betel-crunch",
    startSec: Number((seg(15).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(16).startSec + 1.5).toFixed(3)),
    loop: false,
    volume: 0.44,
  },
  {
    id: "s3-cane-tap-exit",
    file: "audio/sfx-cane-tap.mp3",
    name: "cane-tap",
    startSec: Number((seg(22).endSec - 0.2).toFixed(3)),
    endSec: Number((seg(22).endSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s3-melancholic-flute",
    file: "audio/sfx-melancholic-flute.mp3",
    name: "melancholic-flute",
    startSec: Number((seg(23).startSec - 0.4).toFixed(3)),
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.24,
  },

  // Scene 4
  {
    id: "s4-tension-drum",
    file: "audio/sfx-tension-drum.mp3",
    name: "tension-drum",
    startSec: SCENE_TIMES.s4Start,
    endSec: Number((SCENE_TIMES.s4Start + 2.0).toFixed(3)),
    loop: false,
    volume: 0.46,
  },
  {
    id: "s4-shock-sting",
    file: "audio/sfx-shock-sting.mp3",
    name: "shock-sting",
    startSec: Number((seg(28).startSec - 0.2).toFixed(3)),
    endSec: Number((seg(28).startSec + 2.3).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s4-barefoot-steps",
    file: "audio/sfx-barefoot-steps.mp3",
    name: "barefoot-steps",
    startSec: Number((seg(30).startSec - 0.1).toFixed(3)),
    endSec: Number((seg(30).startSec + 2.4).toFixed(3)),
    loop: false,
    volume: 0.5,
  },

  // Scene 5
  {
    id: "s5-tension-drum",
    file: "audio/sfx-tension-drum.mp3",
    name: "tension-drum",
    startSec: SCENE_TIMES.s5Start,
    endSec: Number((SCENE_TIMES.s5Start + 2.0).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s5-stick-drop",
    file: "audio/sfx-stick-drop.mp3",
    name: "stick-drop",
    startSec: Number((seg(38).startSec - 0.15).toFixed(3)),
    endSec: Number((seg(38).startSec + 1.65).toFixed(3)),
    loop: false,
    volume: 0.78,
  },
  {
    id: "s5-emotional-pad",
    file: "audio/sfx-emotional-pad.mp3",
    name: "emotional-pad",
    startSec: Number((seg(38).startSec + 0.6).toFixed(3)),
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.24,
  },

  // Scene 6
  {
    id: "s6-potters-wheel",
    file: "audio/sfx-potters-wheel.mp3",
    name: "potters-wheel",
    startSec: Number((seg(48).startSec + 1.5).toFixed(3)),
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.26,
  },
  {
    id: "s6-flute-warm",
    file: "audio/sfx-flute-theme-warm.mp3",
    name: "flute-theme-warm",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s6-crowd-applause",
    file: "audio/sfx-crowd-applause.mp3",
    name: "crowd-applause",
    startSec: Number((seg(50).startSec - 0.25).toFixed(3)),
    endSec: Number((seg(50).startSec + 2.75).toFixed(3)),
    loop: false,
    volume: 0.42,
  },

  // Scene 7
  {
    id: "s7-fair-ambience",
    file: "audio/sfx-fair-ambience.mp3",
    name: "fair-ambience",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number((seg(61).endSec + 1.0).toFixed(3)),
    loop: true,
    volume: 0.22,
  },
  {
    id: "s7-festive-dhol",
    file: "audio/sfx-festive-dhol.mp3",
    name: "festive-dhol",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number((seg(56).startSec - 0.3).toFixed(3)),
    loop: true,
    volume: 0.2,
  },
  {
    id: "s7-crowd-applause",
    file: "audio/sfx-crowd-applause.mp3",
    name: "crowd-applause",
    startSec: Number((seg(54).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(54).endSec + 2.9).toFixed(3)),
    loop: false,
    volume: 0.46,
  },
  {
    id: "s7-flute-moral",
    file: "audio/sfx-flute-theme-warm.mp3",
    name: "flute-theme-warm",
    startSec: Number((seg(56).startSec - 0.3).toFixed(3)),
    endSec: Number((seg(60).startSec - 0.2).toFixed(3)),
    loop: true,
    volume: 0.2,
  },
  {
    id: "s7-baul-outro",
    file: "audio/sfx-baul-ektara-outro.mp3",
    name: "baul-ektara-outro",
    startSec: Number((seg(61).endSec + 0.2).toFixed(3)),
    endSec: Number((seg(61).endSec + 6.2).toFixed(3)),
    loop: false,
    volume: 0.56,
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
  // Stretched phonetic drawls normalized to crisp Bangla captions
  "মামাআআ": "মামা",
  "মামাআআ—!": "মামা!",
  "মামাআআ,": "মামা,",
  "রেএএ": "রে",
  "রেএএ!": "রে!",
  "রেএএ—!": "রে!",
  "রেএএ?!": "রে?!",
  "আল্লাআআ": "আল্লা",
  "আল্লাআআ—!": "আল্লা!",
  "ছুটুউউ": "ছুটু",
  "ছুটুউউ—!": "ছুটু!",
  "ছাগইইল্লা!": "ছাগইল্লা!",
  "ছাগইইল্লা": "ছাগইল্লা",
  "ছুটুইল্লা!": "ছুটুইল্লা!",
  "ছুটুইল্লা,": "ছুটুইল্লা,",

  // Scribe v3 rural Bangla normalization
  "ছাগল্লা!": "ছাগইল্লা!",
  "ছাগল্লা": "ছাগইল্লা",
  "ছোটু": "ছুটু",
  "ছোটু।": "ছুটু।",
  "ছোটু,": "ছুটু,",
  "ছোটুর": "ছুটুর",
  "কোড়াল": "কুড়াল",
  "কাইট্টা": "কাইট্যা",
  "ঠাড়া": "ঠাডা",
  "ওমা,": "ও মা!",
  "দাদিমা": "দাদি মা",
  "এখন?": "এহন?",
  "জানোস?": "জানস?",
  "গুতা": "গুঁতা",
  "তু": "টু",
  "পিট": "পিঠ",
  "শুননেই": "শূন্যেই",
  "ফকাস!": "ঠকাস!",
  "আসিলো": "আছিল",
  "পিশা": "পিষা",
  "সাব্বাস": "সাব্বাশ",
  "সোনাভরা": "সোনা ভরা",
  "ভাগনেরে": "ভাগ্নেরে",
  "জৈবা": "জইমা",
  "বাপরে!": "বাপ রে!",
  "মারে!": "মা রে!",
  "সোনালী": "সোনালি",
  "নকশী": "নকশি",
  "আইবো।": "আইব।",
  "যাইবো।": "যাইব!",
  "যাইবোগো।": "যাইব গো!",
  "বানামু।": "বানামু!",
  "বানামু": "বানামু",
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

  // Seg 60: Scribe skipped "আহা-হা!" before "মামার হাতের জাদু..."
  if (segIdx === 60 && !words.some((w) => w.text.includes("আহা"))) {
    const firstStart = words[0].start;
    const prefixStart = Math.min(segItem.startSec, firstStart - 0.65);
    out.push({
      text: "আহা-হা!",
      start: Number(prefixStart.toFixed(3)),
      end: Number(Math.max(prefixStart + 0.4, firstStart - 0.08).toFixed(3)),
      type: "word",
    });
  }

  for (let j = 0; j < words.length; j++) {
    const curr = words[j];
    const next = words[j + 1];

    // Seg 33: Scribe split "নিম" + "গাছে" -> "নিমগাছে"
    if (curr.text === "নিম" && next && /^গাছে/.test(next.text)) {
      out.push({
        text: "নিমগাছে",
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j++;
      continue;
    }

    // Seg 50: Scribe misheard "করিম মহাজন।" as "করি" + "মহাজন।"
    if (curr.text === "করি" && next && /^মহাজন[।!?]?$/.test(next.text)) {
      out.push({ ...curr, text: "করিম" });
      out.push({ ...next, text: "মহাজন!" });
      j++;
      continue;
    }

    // Seg 57: Scribe split "অজু" + "হাতের" -> "অজুহাতের"
    if (curr.text === "অজু" && next && next.text === "হাতের") {
      out.push({
        text: "অজুহাতের",
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j++;
      continue;
    }

    // Seg 58: Scribe split "আল্লাহ" + "তায়ালা" -> "আল্লাতায়ালা"
    if (curr.text === "আল্লাহ" && next && next.text === "তায়ালা") {
      out.push({
        text: "আল্লাতায়ালা",
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j++;
      continue;
    }

    let text = SINGLE_WORD_FIXES[curr.text] ?? curr.text;

    if ((segIdx === 8 || segIdx === 19) && (text === "আই" || text === "আই,")) {
      text = text.endsWith(",") ? "অ্যাই," : "অ্যাই";
    } else if (segIdx === 18 && text === "ভয়") {
      text = "ভয়ে";
    } else if (segIdx === 42 && text === "না?") {
      text = "না—";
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
