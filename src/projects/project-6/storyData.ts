import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-6/voice-segments.json";
import { buildCaptionChunks, getEnvelopeMouthActivity } from "../../lib/captions";
import type {
  AudioEnvelopeJson,
  CaptionChunk,
  SpeakerBadgeStyle,
  TranscriptJson,
  WordTiming,
} from "../../types";

export interface VoiceSegment {
  speaker: string;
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
  | "habul"
  | "kalam"
  | "rohim"
  | "matobbor"
  | "barek"
  | "sardar";

export type ExpandedCharacterId =
  | CharacterId
  | "mokhles"
  | "tomiz"
  | "dokandar";

export type SpeakerId = ExpandedCharacterId | "narrator";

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

const transcript = transcriptRaw as TranscriptJson;
const audioEnvelope = audioEnvelopeRaw as AudioEnvelopeJson;
export const RAW_SFX_CUES = sfxCuesRaw as ScriptSfxCueRaw[];
const voiceFile = voiceSegmentsRaw as {
  totalDurationSec: number;
  segments: VoiceSegment[];
};

export const FPS = 24;
export const VOICEOVER_OFFSET_SEC = 2.0; // 2s misty morning mud-road establishing beat before narrator begins
export const END_TAIL_SEC = 8.89; // Final hearty laugh pullback + Baul outro + end card

export const VOICE_SEGMENTS: VoiceSegment[] = voiceFile.segments;
export const GLOBAL_VOICE_SEGMENTS: VoiceSegment[] = VOICE_SEGMENTS.map((seg) => ({
  ...seg,
  startSec: Number((seg.startSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
  endSec: Number((seg.endSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

const voiceTotalSec = voiceFile.totalDurationSec;
export const TOTAL_DURATION_SEC = Math.ceil(
  VOICEOVER_OFFSET_SEC + voiceTotalSec + END_TAIL_SEC
); // 782s (13m 02s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS; // 18768 frames

const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];
const midGap = (idxA: number, idxB: number): number =>
  Number(((seg(idxA).endSec + seg(idxB).startSec) / 2).toFixed(3));
const midSeg = (idx: number, ratio = 0.5): number => {
  const s = seg(idx);
  return Number((s.startSec + (s.endSec - s.startSec) * ratio).toFixed(3));
};

// Exact global boundaries for all 174 dynamic shots (S01..S174) across 7 scenes (max <=6s hold per shot)
const BOUNDARIES: readonly number[] = [
  // Scene 1: উত্তর পাড়ার প্যাক-কাদার রাস্তা — সকাল (segments 0..15, S01..S29)
  midSeg(0, 0.48),
  midGap(0, 1),
  midSeg(1, 0.52),
  midGap(1, 2),
  midSeg(2, 0.5),
  midGap(2, 3),
  midGap(3, 4),
  midSeg(4, 0.55),
  Number((seg(4).endSec + 1.05).toFixed(3)), // mud-pit splash + somersault
  midSeg(5, 0.52), // rooster perches & pecks head
  midGap(5, 6),
  midSeg(6, 0.5),
  midGap(6, 7),
  midSeg(7, 0.5),
  midGap(7, 8),
  midSeg(8, 0.5),
  midGap(8, 9),
  midSeg(9, 0.52),
  midGap(9, 10),
  midGap(10, 11),
  midSeg(11, 0.5),
  midGap(11, 12),
  midSeg(12, 0.5),
  midGap(12, 13),
  midGap(13, 14),
  midSeg(14, 0.52),
  midGap(14, 15),
  midSeg(15, 0.5),
  midGap(15, 16), // s1End (29 shots: S01..S29)

  // Scene 2: মাতব্বরের বাড়ির সীমানা ও বৈঠকখানা — সকালের মিষ্টি রোদ (segments 16..31, S30..S55)
  midSeg(16, 0.5),
  midGap(16, 17),
  midSeg(17, 0.5),
  midGap(17, 18),
  midGap(18, 19),
  midGap(19, 20),
  midSeg(20, 0.5),
  midGap(20, 21),
  midSeg(21, 0.5),
  midGap(21, 22),
  midSeg(22, 0.5),
  midGap(22, 23),
  midGap(23, 24),
  midGap(24, 25),
  midSeg(25, 0.5),
  midGap(25, 26),
  midGap(26, 27),
  midSeg(27, 0.5),
  midGap(27, 28),
  midSeg(28, 0.5),
  midGap(28, 29),
  midSeg(29, 0.5),
  midGap(29, 30),
  midGap(30, 31),
  midSeg(31, 0.5),
  midGap(31, 32), // s2End (26 shots: S30..S55)

  // Scene 3: বৈঠকখানা — ক্লোজ-আপ ফ্রেম ও ষড়যন্ত্রের জাল (segments 32..49, S56..S86)
  midSeg(32, 0.5),
  midGap(32, 33),
  midGap(33, 34),
  midSeg(34, 0.5),
  midGap(34, 35),
  midSeg(35, 0.52),
  midGap(35, 36),
  midGap(36, 37),
  midSeg(37, 0.5),
  midGap(37, 38),
  midSeg(38, 0.5),
  midGap(38, 39),
  midGap(39, 40),
  midSeg(40, 0.5),
  midGap(40, 41),
  midGap(41, 42),
  midSeg(42, 0.5),
  midGap(42, 43),
  midSeg(43, 0.5),
  midGap(43, 44),
  midSeg(44, 0.5),
  midGap(44, 45),
  midSeg(45, 0.5),
  midGap(45, 46),
  midSeg(46, 0.5),
  midGap(46, 47),
  midGap(47, 48),
  midSeg(48, 0.5),
  midGap(48, 49),
  midSeg(49, 0.5),
  midGap(49, 50), // s3End (31 shots: S56..S86)

  // Scene 4: বৈঠকখানা — অহংকারের বিস্ফোরণ ও আইডিয়া প্রসব (segments 50..68, S87..S117)
  midSeg(50, 0.5),
  midGap(50, 51),
  midSeg(51, 0.5),
  Number((seg(51).endSec + 0.65).toFixed(3)), // pacing + ticking clock -> lightbulb!
  midSeg(52, 0.5), // Matobbor WHACKS Kalam's back!
  midGap(52, 53),
  midGap(53, 54),
  midSeg(54, 0.5),
  midGap(54, 55),
  midGap(55, 56),
  midSeg(56, 0.5),
  midGap(56, 57),
  midSeg(57, 0.5),
  midGap(57, 58),
  midGap(58, 59),
  midSeg(59, 0.35),
  midSeg(59, 0.7),
  midGap(59, 60),
  midGap(60, 61), // Habul blurts out!
  midSeg(61, 0.5),
  midGap(61, 62), // Kalam stomps foot & wraps gamcha around Habul's mouth!
  midGap(62, 63),
  midSeg(63, 0.5),
  midGap(63, 64),
  midGap(64, 65), // Matobbor slaps Barek!
  midGap(65, 66),
  midSeg(66, 0.5),
  midGap(66, 67),
  midGap(67, 68),
  midSeg(68, 0.5),
  midGap(68, 69), // s4End (31 shots: S87..S117)

  // Scene 5: উত্তর পাড়ার রাস্তা — কাজের মহা-উৎসব (এক্সটেন্ডেড মন্টেজ ও কমেডি) (segments 69..77, S118..S134)
  midSeg(69, 0.5),
  midGap(69, 70),
  midGap(70, 71),
  midSeg(71, 0.5),
  midGap(71, 72),
  midSeg(72, 0.5),
  midGap(72, 73), // Rohim Chacha touches Matobbor's feet
  midSeg(73, 0.52),
  midGap(73, 74), // Matobbor swings spade -> CHOPS own lungi!
  midSeg(74, 0.5),
  midGap(74, 75), // Barek scrambles to pin lungi
  midSeg(75, 0.5),
  midGap(75, 76),
  midSeg(76, 0.5), // Kalam & Habul under shade sipping green coconuts
  midGap(76, 77),
  midSeg(77, 0.5),
  midGap(77, 78), // s5End (17 shots: S118..S134)

  // Scene 6: ইউনিয়ন পরিষদ মোড়ের চায়ের দোকান — দুপুর গড়িয়ে বিকেল (segments 78..86, S135..S149)
  midSeg(78, 0.5),
  midGap(78, 79),
  midSeg(79, 0.5), // Tomiz slurping tea & boasting
  midGap(79, 80),
  midSeg(80, 0.5),
  midGap(80, 81), // Tea stall villager laughing
  midGap(81, 82),
  midSeg(82, 0.5),
  midGap(82, 83),
  midSeg(83, 0.5), // Tomiz shocked, sunglasses sliding down nose!
  midGap(83, 84),
  midSeg(84, 0.52), // Kalam & Habul strolling past chewing sweet paan
  midGap(84, 85), // Cheeky whistle & wink!
  midGap(85, 86),
  midGap(86, 87), // s6End (15 shots: S135..S149)

  // Scene 7: নতুন ইটের পাকা রাস্তার মোড় — রক্তিম সূর্যাস্ত (segments 87..100, S150..S174)
  midSeg(87, 0.5),
  midGap(87, 88),
  midSeg(88, 0.5), // Rohim Chacha cruising & singing cheerfully
  midGap(88, 89),
  midSeg(89, 0.5), // Habul leaping barefoot on smooth bricks
  midGap(89, 90),
  midGap(90, 91),
  midSeg(91, 0.34),
  midSeg(91, 0.68), // Signboard Insert Close-Up!
  midGap(91, 92),
  midGap(92, 93),
  midSeg(93, 0.5), // Kalam hand on Habul's shoulder delivering moral
  midGap(93, 94),
  midGap(94, 95),
  midSeg(95, 0.5),
  midGap(95, 96),
  midGap(96, 97), // Habul enlightenment smile
  midSeg(97, 0.5),
  midGap(97, 98),
  midSeg(98, 0.5),
  midGap(98, 99), // Distant Matobbor & Barek painting tar on signboard
  midGap(99, 100), // Habul belly laugh
  Number((seg(100).endSec + 0.5).toFixed(3)), // Kalam final line + Baul outro
  Number((seg(100).endSec + 4.5).toFixed(3)), // Sunset pullback before End Card (S174 = End Card)
];

const spanAt = (idx: number): TimeSpan => ({
  startSec: idx === 0 ? 0 : BOUNDARIES[idx - 1],
  endSec: idx < BOUNDARIES.length ? BOUNDARIES[idx] : TOTAL_DURATION_SEC,
});

export const SHOT_TIMES = {
  // Scene 1 (S01..S29)
  S01: spanAt(0), S02: spanAt(1), S03: spanAt(2), S04: spanAt(3), S05: spanAt(4),
  S06: spanAt(5), S07: spanAt(6), S08: spanAt(7), S09: spanAt(8), S10: spanAt(9),
  S11: spanAt(10), S12: spanAt(11), S13: spanAt(12), S14: spanAt(13), S15: spanAt(14),
  S16: spanAt(15), S17: spanAt(16), S18: spanAt(17), S19: spanAt(18), S20: spanAt(19),
  S21: spanAt(20), S22: spanAt(21), S23: spanAt(22), S24: spanAt(23), S25: spanAt(24),
  S26: spanAt(25), S27: spanAt(26), S28: spanAt(27), S29: spanAt(28),

  // Scene 2 (S30..S55)
  S30: spanAt(29), S31: spanAt(30), S32: spanAt(31), S33: spanAt(32), S34: spanAt(33),
  S35: spanAt(34), S36: spanAt(35), S37: spanAt(36), S38: spanAt(37), S39: spanAt(38),
  S40: spanAt(39), S41: spanAt(40), S42: spanAt(41), S43: spanAt(42), S44: spanAt(43),
  S45: spanAt(44), S46: spanAt(45), S47: spanAt(46), S48: spanAt(47), S49: spanAt(48),
  S50: spanAt(49), S51: spanAt(50), S52: spanAt(51), S53: spanAt(52), S54: spanAt(53),
  S55: spanAt(54),

  // Scene 3 (S56..S86)
  S56: spanAt(55), S57: spanAt(56), S58: spanAt(57), S59: spanAt(58), S60: spanAt(59),
  S61: spanAt(60), S62: spanAt(61), S63: spanAt(62), S64: spanAt(63), S65: spanAt(64),
  S66: spanAt(65), S67: spanAt(66), S68: spanAt(67), S69: spanAt(68), S70: spanAt(69),
  S71: spanAt(70), S72: spanAt(71), S73: spanAt(72), S74: spanAt(73), S75: spanAt(74),
  S76: spanAt(75), S77: spanAt(76), S78: spanAt(77), S79: spanAt(78), S80: spanAt(79),
  S81: spanAt(80), S82: spanAt(81), S83: spanAt(82), S84: spanAt(83), S85: spanAt(84),
  S86: spanAt(85),

  // Scene 4 (S87..S117)
  S87: spanAt(86), S88: spanAt(87), S89: spanAt(88), S90: spanAt(89), S91: spanAt(90),
  S92: spanAt(91), S93: spanAt(92), S94: spanAt(93), S95: spanAt(94), S96: spanAt(95),
  S97: spanAt(96), S98: spanAt(97), S99: spanAt(98), S100: spanAt(99), S101: spanAt(100),
  S102: spanAt(101), S103: spanAt(102), S104: spanAt(103), S105: spanAt(104), S106: spanAt(105),
  S107: spanAt(106), S108: spanAt(107), S109: spanAt(108), S110: spanAt(109), S111: spanAt(110),
  S112: spanAt(111), S113: spanAt(112), S114: spanAt(113), S115: spanAt(114), S116: spanAt(115),
  S117: spanAt(116),

  // Scene 5 (S118..S134)
  S118: spanAt(117), S119: spanAt(118), S120: spanAt(119), S121: spanAt(120), S122: spanAt(121),
  S123: spanAt(122), S124: spanAt(123), S125: spanAt(124), S126: spanAt(125), S127: spanAt(126),
  S128: spanAt(127), S129: spanAt(128), S130: spanAt(129), S131: spanAt(130), S132: spanAt(131),
  S133: spanAt(132), S134: spanAt(133),

  // Scene 6 (S135..S149)
  S135: spanAt(134), S136: spanAt(135), S137: spanAt(136), S138: spanAt(137), S139: spanAt(138),
  S140: spanAt(139), S141: spanAt(140), S142: spanAt(141), S143: spanAt(142), S144: spanAt(143),
  S145: spanAt(144), S146: spanAt(145), S147: spanAt(146), S148: spanAt(147), S149: spanAt(148),

  // Scene 7 (S150..S174)
  S150: spanAt(149), S151: spanAt(150), S152: spanAt(151), S153: spanAt(152), S154: spanAt(153),
  S155: spanAt(154), S156: spanAt(155), S157: spanAt(156), S158: spanAt(157), S159: spanAt(158),
  S160: spanAt(159), S161: spanAt(160), S162: spanAt(161), S163: spanAt(162), S164: spanAt(163),
  S165: spanAt(164), S166: spanAt(165), S167: spanAt(166), S168: spanAt(167), S169: spanAt(168),
  S170: spanAt(169), S171: spanAt(170), S172: spanAt(171), S173: spanAt(172), S174: spanAt(173),
} as const satisfies Record<string, TimeSpan>;

export type ShotId = keyof typeof SHOT_TIMES;

export const SHOT_FRAMES: Record<ShotId, FrameSpan> = (
  Object.keys(SHOT_TIMES) as ShotId[]
).reduce(
  (acc, key) => {
    const span = SHOT_TIMES[key];
    acc[key] = {
      startFrame: Math.round(span.startSec * FPS),
      endFrame: key === "S174" ? TOTAL_FRAMES : Math.round(span.endSec * FPS),
    };
    return acc;
  },
  {} as Record<ShotId, FrameSpan>
);

export const SCENE_TIMES = {
  s1Start: SHOT_TIMES.S01.startSec,
  s1End: SHOT_TIMES.S29.endSec,
  s2Start: SHOT_TIMES.S30.startSec,
  s2End: SHOT_TIMES.S55.endSec,
  s3Start: SHOT_TIMES.S56.startSec,
  s3End: SHOT_TIMES.S86.endSec,
  s4Start: SHOT_TIMES.S87.startSec,
  s4End: SHOT_TIMES.S117.endSec,
  s5Start: SHOT_TIMES.S118.startSec,
  s5End: SHOT_TIMES.S134.endSec,
  s6Start: SHOT_TIMES.S135.startSec,
  s6End: SHOT_TIMES.S149.endSec,
  s7Start: SHOT_TIMES.S150.startSec,
  s7End: SHOT_TIMES.S174.endSec,
} as const;

export const SCENE_FRAMES = {
  s1Start: SHOT_FRAMES.S01.startFrame,
  s1End: SHOT_FRAMES.S29.endFrame,
  s2Start: SHOT_FRAMES.S30.startFrame,
  s2End: SHOT_FRAMES.S55.endFrame,
  s3Start: SHOT_FRAMES.S56.startFrame,
  s3End: SHOT_FRAMES.S86.endFrame,
  s4Start: SHOT_FRAMES.S87.startFrame,
  s4End: SHOT_FRAMES.S117.endFrame,
  s5Start: SHOT_FRAMES.S118.startFrame,
  s5End: SHOT_FRAMES.S134.endFrame,
  s6Start: SHOT_FRAMES.S135.startFrame,
  s6End: SHOT_FRAMES.S149.endFrame,
  s7Start: SHOT_FRAMES.S150.startFrame,
  s7End: SHOT_FRAMES.S174.endFrame,
} as const;

export const STORY_TITLE = "মাতব্বরের কেরামতি";
export const SIGNBOARD_TEXT =
  "দানবীর জনাব রমিজ মাতব্বরের একক দূরদর্শী পরিকল্পনায় নির্মিত মডেল সড়ক";
export const END_CARD_TEXT =
  "নীতিবাক্য: মানুষের অহংকারে সুড়সুড়ি দিয়া নিজের কাজ হাসিল করার থেইকা বড় জাদু নাই!";

export const PROJECT6_SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  habul: { label: "হাবুল", color: "#fb923c" },
  kalam: { label: "কালাম", color: "#2dd4bf" },
  rohim: { label: "রহিম চাচা", color: "#fbbf24" },
  matobbor: { label: "রমিজ মাতব্বর", color: "#f87171" },
  barek: { label: "বারেক", color: "#a3e635" },
  mokhles: { label: "মোখলেস মিস্ত্রি", color: "#38bdf8" },
  tomiz: { label: "তমিজ শিকদার", color: "#c084fc" },
  dokandar: { label: "চা-দোকানদার", color: "#fde047" },
  sardar: { label: "মোখলেস মিস্ত্রি", color: "#38bdf8" },
  narrator: { label: "কথক", color: "#94a3b8" },
};

/**
 * Explicit segment-index -> SpeakerId mapping for all 101 spoken segments (0..100).
 */
export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] = [
  // Scene 1 (0..15): S01..S22
  "narrator",
  "habul",
  "kalam",
  "habul",
  "kalam",
  "habul",
  "habul",
  "kalam",
  "rohim",
  "rohim",
  "rohim",
  "habul",
  "kalam",
  "habul",
  "kalam",
  "kalam",
  // Scene 2 (16..31): S23..S42
  "narrator",
  "mokhles",
  "matobbor",
  "barek",
  "matobbor",
  "barek",
  "matobbor",
  "kalam",
  "habul",
  "matobbor",
  "habul",
  "kalam",
  "matobbor",
  "kalam",
  "barek",
  "kalam",
  // Scene 3 (32..49): S43..S67
  "matobbor",
  "kalam",
  "matobbor",
  "kalam",
  "matobbor",
  "kalam",
  "kalam",
  "habul",
  "kalam",
  "kalam",
  "barek",
  "kalam",
  "kalam",
  "matobbor",
  "matobbor",
  "barek",
  "kalam",
  "kalam",
  // Scene 4 (50..68): S68..S94
  "narrator",
  "matobbor",
  "matobbor",
  "kalam",
  "matobbor",
  "kalam",
  "matobbor",
  "matobbor",
  "kalam",
  "matobbor",
  "habul",
  "habul",
  "matobbor",
  "kalam",
  "matobbor",
  "barek",
  "matobbor",
  "barek",
  "matobbor",
  // Scene 5 (69..77): S95..S106
  "narrator",
  "mokhles",
  "matobbor",
  "rohim",
  "matobbor",
  "barek",
  "matobbor",
  "habul",
  "kalam",
  // Scene 6 (78..86): S107..S119
  "narrator",
  "tomiz",
  "dokandar",
  "tomiz",
  "dokandar",
  "tomiz",
  "narrator",
  "kalam",
  "habul",
  // Scene 7 (87..100): S120..S140
  "narrator",
  "rohim",
  "habul",
  "kalam",
  "habul",
  "habul",
  "kalam",
  "habul",
  "kalam",
  "habul",
  "kalam",
  "matobbor",
  "habul",
  "kalam",
];

/**
 * Timed sound effects aligned to global composition seconds (`VOICEOVER_OFFSET_SEC`-shifted).
 */
export const SFX_TIMED_CUES: readonly TimedSfxCue[] = [
  // Scene 1
  {
    id: "s1-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s1Start,
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s1-rooster-morning",
    file: "audio/sfx-rooster-morning.mp3",
    name: "rooster-morning",
    startSec: 0.25,
    endSec: 3.25,
    loop: false,
    volume: 0.42,
  },
  {
    id: "s1-mud-squelch",
    file: "audio/sfx-mud-squelch.mp3",
    name: "mud-squelch",
    startSec: 7.5,
    endSec: 39.2,
    loop: true,
    volume: 0.32,
  },
  {
    id: "s1-bike-rattle",
    file: "audio/sfx-bike-rattle.mp3",
    name: "bike-rattle",
    startSec: 10.2,
    endSec: 18.0,
    loop: false,
    volume: 0.42,
  },
  {
    id: "s1-chicken-cluck",
    file: "audio/sfx-chicken-cluck.mp3",
    name: "chicken-cluck",
    startSec: 26.0,
    endSec: 31.5,
    loop: false,
    volume: 0.38,
  },
  {
    id: "s1-mud-splash",
    file: "audio/sfx-mud-splash.mp3",
    name: "mud-splash",
    startSec: Number((seg(4).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(4).endSec + 2.05).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s1-comic-boing",
    file: "audio/sfx-comic-boing.mp3",
    name: "comic-boing",
    startSec: Number((seg(4).endSec + 0.35).toFixed(3)),
    endSec: Number((seg(4).endSec + 1.85).toFixed(3)),
    loop: false,
    volume: 0.5,
  },
  {
    id: "s1-rooster-peck",
    file: "audio/sfx-rooster-peck.mp3",
    name: "rooster-peck",
    startSec: Number((seg(5).startSec - 0.55).toFixed(3)),
    endSec: Number((seg(5).startSec + 1.95).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s1-twang-threat",
    file: "audio/sfx-comic-twang.mp3",
    name: "comic-twang",
    startSec: Number((seg(11).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(11).endSec + 1.55).toFixed(3)),
    loop: false,
    volume: 0.48,
  },

  // Scene 2
  {
    id: "s2-hookah-bubble",
    file: "audio/sfx-hookah-bubble.mp3",
    name: "hookah-bubble",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.24,
  },
  {
    id: "s2-betel-crunch",
    file: "audio/sfx-betel-crunch.mp3",
    name: "betel-crunch",
    startSec: Number((seg(18).startSec - 0.3).toFixed(3)),
    endSec: Number((seg(18).startSec + 2.2).toFixed(3)),
    loop: false,
    volume: 0.42,
  },
  {
    id: "s2-betel-crunch-2",
    file: "audio/sfx-betel-crunch.mp3",
    name: "betel-crunch",
    startSec: Number((seg(25).startSec - 0.3).toFixed(3)),
    endSec: Number((seg(25).startSec + 2.2).toFixed(3)),
    loop: false,
    volume: 0.35,
  },

  // Scene 3
  {
    id: "s3-tension-drum",
    file: "audio/sfx-tension-drum.mp3",
    name: "tension-drum",
    startSec: SCENE_TIMES.s3Start,
    endSec: Number((SCENE_TIMES.s3Start + 2.0).toFixed(3)),
    loop: false,
    volume: 0.45,
  },
  {
    id: "s3-spit-spittoon",
    file: "audio/sfx-spit-spittoon.mp3",
    name: "spit-spittoon",
    startSec: Number((seg(34).startSec + 0.85).toFixed(3)),
    endSec: Number((seg(34).startSec + 2.65).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s3-shock-sting",
    file: "audio/sfx-shock-sting.mp3",
    name: "shock-sting",
    startSec: Number((seg(35).endSec - 0.1).toFixed(3)),
    endSec: Number((seg(35).endSec + 1.7).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s3-twang-rage",
    file: "audio/sfx-comic-twang.mp3",
    name: "comic-twang",
    startSec: Number((seg(41).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(41).endSec + 1.55).toFixed(3)),
    loop: false,
    volume: 0.46,
  },
  {
    id: "s3-bench-slam",
    file: "audio/sfx-comic-slap.mp3",
    name: "comic-slap",
    startSec: Number((seg(45).startSec - 0.35).toFixed(3)),
    endSec: Number((seg(45).startSec + 1.15).toFixed(3)),
    loop: false,
    volume: 0.65,
  },

  // Scene 4
  {
    id: "s4-clock-tick",
    file: "audio/sfx-clock-tick-comic.mp3",
    name: "clock-tick-comic",
    startSec: SCENE_TIMES.s4Start,
    endSec: Number((seg(51).endSec + 0.45).toFixed(3)),
    loop: true,
    volume: 0.36,
  },
  {
    id: "s4-lightbulb-ding",
    file: "audio/sfx-lightbulb-ding.mp3",
    name: "lightbulb-ding",
    startSec: Number((seg(51).endSec + 0.35).toFixed(3)),
    endSec: Number((seg(51).endSec + 1.85).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s4-back-whack",
    file: "audio/sfx-comic-slap.mp3",
    name: "comic-slap",
    startSec: Number((seg(52).startSec + 0.95).toFixed(3)),
    endSec: Number((seg(52).startSec + 2.45).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s4-habul-slip-boing",
    file: "audio/sfx-comic-boing.mp3",
    name: "comic-boing",
    startSec: Number((seg(60).startSec - 0.2).toFixed(3)),
    endSec: Number((seg(60).startSec + 1.3).toFixed(3)),
    loop: false,
    volume: 0.48,
  },
  {
    id: "s4-foot-stomp-thud",
    file: "audio/sfx-comic-thud.mp3",
    name: "comic-thud",
    startSec: Number((seg(61).startSec - 0.25).toFixed(3)),
    endSec: Number((seg(61).startSec + 0.95).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s4-barek-slap",
    file: "audio/sfx-comic-slap.mp3",
    name: "comic-slap",
    startSec: Number((seg(64).endSec - 0.35).toFixed(3)),
    endSec: Number((seg(64).endSec + 1.15).toFixed(3)),
    loop: false,
    volume: 0.6,
  },

  // Scene 5
  {
    id: "s5-festive-dhol",
    file: "audio/sfx-festive-dhol.mp3",
    name: "festive-dhol",
    startSec: SCENE_TIMES.s5Start,
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.28,
  },
  {
    id: "s5-hammer-tap",
    file: "audio/sfx-hammer-tap.mp3",
    name: "hammer-tap",
    startSec: Number((SCENE_TIMES.s5Start + 1.2).toFixed(3)),
    endSec: Number((seg(71).endSec + 0.4).toFixed(3)),
    loop: true,
    volume: 0.24,
  },
  {
    id: "s5-road-roller",
    file: "audio/sfx-road-roller.mp3",
    name: "road-roller",
    startSec: Number((seg(70).startSec - 0.3).toFixed(3)),
    endSec: Number((seg(73).startSec + 2.0).toFixed(3)),
    loop: true,
    volume: 0.22,
  },
  {
    id: "s5-lungi-rip",
    file: "audio/sfx-lungi-rip.mp3",
    name: "lungi-rip",
    startSec: Number((seg(73).endSec - 0.25).toFixed(3)),
    endSec: Number((seg(73).endSec + 1.25).toFixed(3)),
    loop: false,
    volume: 0.68,
  },

  // Scene 6
  {
    id: "s6-kettle-boil",
    file: "audio/sfx-kettle-boil.mp3",
    name: "kettle-boil",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s6-tea-slurp",
    file: "audio/sfx-tea-slurp.mp3",
    name: "tea-slurp",
    startSec: Number((seg(79).startSec - 0.35).toFixed(3)),
    endSec: Number((seg(79).startSec + 1.15).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s6-sunglass-boing",
    file: "audio/sfx-comic-boing.mp3",
    name: "comic-boing",
    startSec: Number((seg(83).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(83).endSec + 1.55).toFixed(3)),
    loop: false,
    volume: 0.54,
  },
  {
    id: "s6-cheeky-whistle",
    file: "audio/sfx-cheeky-whistle.mp3",
    name: "cheeky-whistle",
    startSec: Number((seg(84).endSec + 0.02).toFixed(3)),
    endSec: Number((seg(84).endSec + 1.52).toFixed(3)),
    loop: false,
    volume: 0.52,
  },

  // Scene 7
  {
    id: "s7-flute-warm",
    file: "audio/sfx-flute-theme-warm.mp3",
    name: "flute-theme-warm",
    startSec: SCENE_TIMES.s7Start,
    endSec: Number((seg(98).startSec - 0.4).toFixed(3)),
    loop: true,
    volume: 0.22,
  },
  {
    id: "s7-dove-coo",
    file: "audio/sfx-dove-coo.mp3",
    name: "dove-coo",
    startSec: Number((SCENE_TIMES.s7Start + 0.6).toFixed(3)),
    endSec: Number((SCENE_TIMES.s7Start + 4.6).toFixed(3)),
    loop: false,
    volume: 0.38,
  },
  {
    id: "s7-hearty-laugh",
    file: "audio/sfx-hearty-laugh.mp3",
    name: "hearty-laugh",
    startSec: Number((seg(99).startSec - 0.2).toFixed(3)),
    endSec: Number((seg(99).startSec + 2.8).toFixed(3)),
    loop: false,
    volume: 0.45,
  },
  {
    id: "s7-baul-outro",
    file: "audio/sfx-baul-ektara-outro.mp3",
    name: "baul-ektara-outro",
    startSec: Number((seg(100).endSec - 0.25).toFixed(3)),
    endSec: Number((seg(100).endSec + 5.75).toFixed(3)),
    loop: false,
    volume: 0.54,
  },
];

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
  "ভাইইই": "ভাই",
  "ভাইইই,": "ভাই,",
  "ভাইইই!": "ভাই!",
  "ভাইইই—!": "ভাই!",
  "রেএএ": "রে",
  "রেএএ!": "রে!",
  "রেএএ—!": "রে!",
  "হাবইইল্লা": "হাবইল্লা",
  "হাবইইল্লা!": "হাবইল্লা!",
  "হাবইইল্লা?": "হাবইল্লা?",
  "ওওও": "ও",
  "চাচাআআ!": "চাচা!",
  "চাচাআআ": "চাচা",

  // Scribe v3 rural Bangla normalization
  "হাবুল্লা।": "হাবইল্লা!",
  "হাবুল্লা,": "হাবইল্লা,",
  "হাবুল্লা?": "হাবইল্লা?",
  "হাবুল্লা": "হাবইল্লা",
  "হাবিল্লা।": "হাবইল্লা!",
  "হাবিল্লা,": "হাবইল্লা,",
  "মুখলেস": "মোখলেস",
  "মুখলেস।": "মোখলেস,",
  "মোকলেস": "মোখলেস",
  "মোকলেস।": "মোখলেস,",
  "বাইচা": "বাঁইচা",
  "মাতববরের": "মাতব্বরের",
  "মাতবরের!": "মাতব্বরের!",
  "সাহেবের": "সাবের",
  Election: "ইলেকশনে",
  election: "ইলেকশনে",
  Member: "মেম্বার",
  Public: "পাবলিক",
  public: "পাবলিক",
  "বলি?": "বুলি?",
  "বাদদাদার": "বাপদাদার",
  "শরকীডা।": "সড়কিডা!",
  "শরকীটা।": "সড়কিডা!",
  "শরকী": "সড়কি",
  "গজল": "গজব",
  "চোদ্দ": "চৌদ্দ",
  "এইয়া।": "হেইয়া!",
  "খানান": "খাড়ান",
  "খানান,": "খাড়ান,",
  "মাইনা": "মাইরা",
  "কাদায়ডুইবা": "কাদায় ডুইবা",
  "তামিজ": "তমিজ",
  "সিকদার": "শিকদার",
  "সিকদারের": "শিকদারের",
  "তমিজজার": "তমিইজ্জার",
  "সুরসুরি": "সুড়সুড়ি",
  "ছিনাটান": "সিনা টান",
  "গায়ের": "গাঁয়ের",
  "ব্যাপারী": "বেপারি",
  "দেমাক": "দেমাগ",
  "সালাম": "ছালাম",
  "সাব,": "সাব,",
  "পোস্টার": "পোস্টার",
  "রোলারটা": "রোলারটা",
  "বাউন্ডারির": "বাউন্ডারির",
  "হাইওয়ের": "হাইওয়ের",
  "সানগ্লাস": "সানগ্লাস",
  "ক্রেডিট": "ক্রেডিট",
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

  // Seg 61: Scribe skipped "উঁউঁউঁ-ম্যাঁও!" before "উফ! পায়ের আঙ্গুল চ্যাপ্টা হইয়া গেল রে।"
  if (segIdx === 61 && !words.some((w) => w.text.includes("ম্যাঁও"))) {
    const firstStart = words[0].start;
    const prefixStart = Math.min(segItem.startSec, firstStart - 0.8);
    out.push({
      text: "উঁউঁউঁ-ম্যাঁও!",
      start: Number(prefixStart.toFixed(3)),
      end: Number(Math.max(prefixStart + 0.5, firstStart - 0.1).toFixed(3)),
      type: "word",
    });
  }

  for (let j = 0; j < words.length; j++) {
    const curr = words[j];
    const next = words[j + 1];
    const next2 = words[j + 2];

    // Seg 5: Scribe misheard "এই যা, ভাগ!" as "এইটা ভাগ!"
    if (segIdx === 5 && curr.text === "এইটা" && next && /^ভাগ[।!?]?$/.test(next.text)) {
      const mid = Number(((curr.start + curr.end) / 2).toFixed(3));
      out.push({ text: "এই", start: curr.start, end: mid, type: "word" });
      out.push({ text: "যা,", start: mid, end: curr.end, type: "word" });
      out.push({ ...next, text: "ভাগ!" });
      j++;
      continue;
    }

    // Seg 6: Scribe misheard "শিং মাছ সাঁতার" as "শিং মার ছাতার"
    if (
      segIdx === 6 &&
      curr.text === "শিং" &&
      next &&
      next.text === "মার" &&
      next2 &&
      next2.text === "ছাতার"
    ) {
      out.push(curr);
      out.push({ ...next, text: "মাছ" });
      out.push({ ...next2, text: "সাঁতার" });
      j += 2;
      continue;
    }

    // Seg 12: "খ্যাক শিয়ালের" -> "খেঁকশিয়ালের"
    if (curr.text === "খ্যাক" && next && /^শিয়ালের/.test(next.text)) {
      out.push({
        text: "খেঁকশিয়ালের",
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j++;
      continue;
    }

    // Seg 15: "হু হা" -> "হুঁ-হাঁ", "পাশে" -> "পাছে"
    if (curr.text === "হু" && next && next.text === "হা") {
      out.push({
        text: "হুঁ-হাঁ",
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j++;
      continue;
    }

    // Seg 62, 90: Scribe split "হাবু ইল্লা" -> "হাবইল্লা"
    if (curr.text === "হাবু" && next && /^ইল্লা[।!?]?$/.test(next.text)) {
      const punctMatch = next.text.match(/[।!?]+$/);
      const punct = punctMatch ? punctMatch[0] : "";
      out.push({
        text: `হাবইল্লা${punct}`,
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j++;
      continue;
    }

    // Seg 79: Scribe transcribed "মিয়ারা," as "মিয়া" + "ora,"
    if (curr.text === "মিয়া" && next && /^ora[,।!?]?$/i.test(next.text)) {
      out.push({
        text: "মিয়ারা,",
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j++;
      continue;
    }

    // Scribe split "তমিজ যা" / "তমিজ যার" (seg 32, 33, 35, 43, 44, 48)
    if (curr.text === "তমিজ" && next && /^(যা|যার)[।!?]?$/.test(next.text)) {
      const punctMatch = next.text.match(/[।!?]+$/);
      const punct = punctMatch ? punctMatch[0] : "";
      const stem = next.text.startsWith("যার") ? "তমিইজ্জার" : "তমিইজ্জা";
      out.push({
        text: `${stem}${punct}`,
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j++;
      continue;
    }

    let text = SINGLE_WORD_FIXES[curr.text] ?? curr.text;

    if (segIdx === 15 && text === "পাশে") {
      text = "পাছে";
    } else if (segIdx === 53 && text === "পেট") {
      text = "পিঠ";
    } else if (segIdx === 71 && text === "পুরো") {
      text = "কোনো";
    } else if (segIdx === 20 && text === "তুই--") {
      text = "তুই ক—";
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
  const targetId: SpeakerId =
    characterId === "sardar" ? "mokhles" : characterId;
  const idx = GLOBAL_VOICE_SEGMENTS.findIndex(
    (s, i) =>
      CHARACTER_BY_SEGMENT_INDEX[i] === targetId &&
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
