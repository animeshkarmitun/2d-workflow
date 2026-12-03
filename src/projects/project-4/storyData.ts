import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import voiceSegmentsRaw from "../../../app-data/project-4/voice-segments.json";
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
  | "habib"
  | "montu"
  | "dadu"
  | "rokeya"
  | "nupur"
  | "master"
  | "bablu"
  | "morjina"
  | "habib_young"
  | "dadu_young";

export type SpeakerId = CharacterId | "kalachan" | "narrator";

export interface GoatBleatCue {
  shot: ShotId;
  startSec: number;
  endSec: number;
  file: string;
  text: string;
}

const transcript = transcriptRaw as TranscriptJson;
const audioEnvelope = audioEnvelopeRaw as AudioEnvelopeJson;
const voiceFile = voiceSegmentsRaw as {
  totalDurationSec: number;
  segments: VoiceSegment[];
};

export const FPS = 24;
export const VOICEOVER_OFFSET_SEC = 0; // Cold open starts immediately at S01
export const END_TAIL_SEC = 13.0; // 5s S80 final laugh & pullback + 8s S81 End Card

export const VOICE_SEGMENTS: VoiceSegment[] = voiceFile.segments;
export const GLOBAL_VOICE_SEGMENTS: VoiceSegment[] = VOICE_SEGMENTS.map((seg) => ({
  ...seg,
  startSec: Number((seg.startSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
  endSec: Number((seg.endSec + VOICEOVER_OFFSET_SEC).toFixed(3)),
}));

const voiceTotalSec = voiceFile.totalDurationSec;
export const TOTAL_DURATION_SEC = Math.ceil(
  VOICEOVER_OFFSET_SEC + voiceTotalSec + END_TAIL_SEC
);
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];
const midGap = (idxA: number, idxB: number): number =>
  Number(((seg(idxA).endSec + seg(idxB).startSec) / 2).toFixed(3));

// Exact global boundaries for all 81 shots (S01..S81) across 12 acts
// Block 1: Cold Open (S01..S07)
const s01End = midGap(1, 2); // 7.475
const s02End = midGap(4, 5); // 15.38
const s03End = Number((seg(5).endSec + 0.15).toFixed(3)); // 19.54
const s04End = Number((seg(6).startSec - 0.1).toFixed(3)); // 21.79 (silent jump + gamcha snap)
const s05End = midGap(8, 9); // 30.585
const s06End = Number((seg(10).endSec + 1.1).toFixed(3)); // 37.40 (Kalachan bleat & bolt)
const s07End = Number((seg(11).startSec - 0.1).toFixed(3)); // 39.70 (Title Card "মন্টুর চা")

// Block 2: B-Plot Intro (S08..S10)
const s08End = midGap(12, 13); // 45.835
const s09End = Number((seg(15).endSec + 0.15).toFixed(3)); // 55.76
const s10End = Number((seg(16).startSec - 0.1).toFixed(3)); // 58.01 (silent goat close-up)

// Block 3: Problem & Mug Setup (S11..S15)
const s11End = midGap(18, 19); // 65.28
const s12End = midGap(22, 23); // 75.445
const s13End = midGap(23, 24); // 78.67
const s14End = midGap(24, 25); // 81.59
const s15End = midGap(26, 27); // 89.68

// Block 4: B-Plot Goat Praise (S16..S20)
const s16End = midGap(29, 30); // 98.745
const s17End = midGap(31, 32); // 106.655
const s18End = midGap(33, 34); // 114.08
const s19End = midGap(36, 37); // 121.66
const s20End = Number((seg(37).endSec + 0.25).toFixed(3)); // 124.72

// Block 5: Escalation — 8 Anna Missing (S21..S29)
const s21End = Number((seg(38).startSec - 0.1).toFixed(3)); // 128.87 (silent Kalachan cashbox clue)
const s22End = midGap(39, 40); // 135.175
const s23End = Number((seg(41).endSec + 0.15).toFixed(3)); // 140.48
const s24End = Number((seg(42).startSec - 0.1).toFixed(3)); // 142.23 (Master silent brow-raise)
const s25End = midGap(45, 46); // 155.61
const s26End = midGap(46, 47); // 157.63
const s27End = midGap(48, 49); // 163.75
const s28End = Number((seg(49).endSec + 0.3).toFixed(3)); // 166.38
const s29End = Number((seg(50).startSec - 0.1).toFixed(3)); // 169.48 (Dadu turns off radio + silence)

// Block 6: 5-Spoon Sugar & Rokeya (S30..S34)
const s30End = midGap(52, 53); // 176.36
const s31End = Number((seg(53).endSec + 0.25).toFixed(3)); // 180.30
const s32End = Number((seg(54).startSec - 0.1).toFixed(3)); // 182.95 (Habib covers face with gamcha)
const s33End = midGap(56, 57); // 190.225
const s34End = midGap(59, 60); // 201.39

// Block 7: Montu's House (S35..S38)
const s35End = midGap(61, 62); // 208.59
const s36End = Number((seg(64).endSec + 0.2).toFixed(3)); // 218.78
const s37End = Number((seg(65).startSec - 0.1).toFixed(3)); // 221.48 (silent trembling lip close-up)
const s38End = midGap(66, 67); // 226.86

// Block 8: Pond Ghat (S39..S44)
const s39End = midGap(68, 69); // 233.67
const s40End = midGap(70, 71); // 238.83
const s41End = midGap(73, 74); // 248.18
const s42End = midGap(78, 79); // 263.34
const s43End = midGap(79, 80); // 265.68
const s44End = midGap(82, 83); // 274.58

// Block 9: B-Plot Solves 8 Anna (S45..S49)
const s45End = midGap(84, 85); // 280.71
const s46End = midGap(87, 88); // 292.05
const s47End = Number((seg(89).endSec + 0.15).toFixed(3)); // 295.52
const s48End = Number((seg(90).startSec - 0.1).toFixed(3)); // 297.77 (silent 8-anna coin close-up)
const s49End = midGap(91, 92); // 306.02

// Block 10: Night Room + Sepia Flashback (S50..S60)
const s50End = midGap(93, 94); // 312.435
const s51End = Number((seg(94).endSec + 0.25).toFixed(3)); // 314.86
const s52End = Number((seg(95).startSec - 0.1).toFixed(3)); // 318.01 (silent guilt close-up)
const s53End = midGap(98, 99); // 331.40
const s54End = Number((seg(101).endSec + 0.2).toFixed(3)); // 339.84
const s55End = Number((seg(102).startSec - 0.1).toFixed(3)); // 342.74 (silent sweet-tea puffed-cheeks close-up)
const s56End = midGap(104, 105); // 350.68
const s57End = midGap(106, 107); // 358.59
const s58End = midGap(107, 108); // 361.02
const s59End = midGap(110, 111); // 369.16
const s60End = midGap(112, 113); // 375.88

// Block 11: Apology, Praise, Milk-Boil Payoff & Jar Labels (S61..S74)
const s61End = midGap(114, 115); // 381.88
const s62End = Number((seg(117).endSec + 0.15).toFixed(3)); // 393.45
const s63End = Number((seg(118).startSec - 0.1).toFixed(3)); // 395.70 (silent happy jump)
const s64End = midGap(120, 121); // 403.69
const s65End = midGap(123, 124); // 413.84
const s66End = midGap(124, 125); // 416.50
const s67End = midGap(126, 127); // 423.67
const s68End = midGap(128, 129); // 430.62
const s69End = Number((seg(130).endSec + 0.1).toFixed(3)); // 435.74
const s70End = Number((seg(131).startSec - 0.1).toFixed(3)); // 438.04 (frozen gamcha-raised beat)
const s71End = midGap(133, 134); // 447.59
const s72End = midGap(136, 137); // 457.37
const s73End = midGap(138, 139); // 464.715
const s74End = midGap(141, 142); // 475.86

// Block 12: Warm Ending, Mug Gift & End Card (S75..S81)
const s75End = midGap(142, 143); // 479.20
const s76End = midGap(144, 145); // 486.20
const s77End = midGap(146, 147); // 492.01
const s78End = midGap(148, 149); // 496.70
const s79End = midGap(150, 151); // 503.04 (covers Kalachan poking head in + bleat)
const s80End = Number((seg(151).endSec + 5.0).toFixed(3)); // 511.70 (final laugh + pullback)

export const SHOT_TIMES = {
  S01: { startSec: 0, endSec: s01End },
  S02: { startSec: s01End, endSec: s02End },
  S03: { startSec: s02End, endSec: s03End },
  S04: { startSec: s03End, endSec: s04End },
  S05: { startSec: s04End, endSec: s05End },
  S06: { startSec: s05End, endSec: s06End },
  S07: { startSec: s06End, endSec: s07End },

  S08: { startSec: s07End, endSec: s08End },
  S09: { startSec: s08End, endSec: s09End },
  S10: { startSec: s09End, endSec: s10End },

  S11: { startSec: s10End, endSec: s11End },
  S12: { startSec: s11End, endSec: s12End },
  S13: { startSec: s12End, endSec: s13End },
  S14: { startSec: s13End, endSec: s14End },
  S15: { startSec: s14End, endSec: s15End },

  S16: { startSec: s15End, endSec: s16End },
  S17: { startSec: s16End, endSec: s17End },
  S18: { startSec: s17End, endSec: s18End },
  S19: { startSec: s18End, endSec: s19End },
  S20: { startSec: s19End, endSec: s20End },

  S21: { startSec: s20End, endSec: s21End },
  S22: { startSec: s21End, endSec: s22End },
  S23: { startSec: s22End, endSec: s23End },
  S24: { startSec: s23End, endSec: s24End },
  S25: { startSec: s24End, endSec: s25End },
  S26: { startSec: s25End, endSec: s26End },
  S27: { startSec: s26End, endSec: s27End },
  S28: { startSec: s27End, endSec: s28End },
  S29: { startSec: s28End, endSec: s29End },

  S30: { startSec: s29End, endSec: s30End },
  S31: { startSec: s30End, endSec: s31End },
  S32: { startSec: s31End, endSec: s32End },
  S33: { startSec: s32End, endSec: s33End },
  S34: { startSec: s33End, endSec: s34End },

  S35: { startSec: s34End, endSec: s35End },
  S36: { startSec: s35End, endSec: s36End },
  S37: { startSec: s36End, endSec: s37End },
  S38: { startSec: s37End, endSec: s38End },

  S39: { startSec: s38End, endSec: s39End },
  S40: { startSec: s39End, endSec: s40End },
  S41: { startSec: s40End, endSec: s41End },
  S42: { startSec: s41End, endSec: s42End },
  S43: { startSec: s42End, endSec: s43End },
  S44: { startSec: s43End, endSec: s44End },

  S45: { startSec: s44End, endSec: s45End },
  S46: { startSec: s45End, endSec: s46End },
  S47: { startSec: s46End, endSec: s47End },
  S48: { startSec: s47End, endSec: s48End },
  S49: { startSec: s48End, endSec: s49End },

  S50: { startSec: s49End, endSec: s50End },
  S51: { startSec: s50End, endSec: s51End },
  S52: { startSec: s51End, endSec: s52End },
  S53: { startSec: s52End, endSec: s53End },
  S54: { startSec: s53End, endSec: s54End },
  S55: { startSec: s54End, endSec: s55End },
  S56: { startSec: s55End, endSec: s56End },
  S57: { startSec: s56End, endSec: s57End },
  S58: { startSec: s57End, endSec: s58End },
  S59: { startSec: s58End, endSec: s59End },
  S60: { startSec: s59End, endSec: s60End },

  S61: { startSec: s60End, endSec: s61End },
  S62: { startSec: s61End, endSec: s62End },
  S63: { startSec: s62End, endSec: s63End },
  S64: { startSec: s63End, endSec: s64End },
  S65: { startSec: s64End, endSec: s65End },
  S66: { startSec: s65End, endSec: s66End },
  S67: { startSec: s66End, endSec: s67End },
  S68: { startSec: s67End, endSec: s68End },
  S69: { startSec: s68End, endSec: s69End },
  S70: { startSec: s69End, endSec: s70End },
  S71: { startSec: s70End, endSec: s71End },
  S72: { startSec: s71End, endSec: s72End },
  S73: { startSec: s72End, endSec: s73End },
  S74: { startSec: s73End, endSec: s74End },

  S75: { startSec: s74End, endSec: s75End },
  S76: { startSec: s75End, endSec: s76End },
  S77: { startSec: s76End, endSec: s77End },
  S78: { startSec: s77End, endSec: s78End },
  S79: { startSec: s78End, endSec: s79End },
  S80: { startSec: s79End, endSec: s80End },
  S81: { startSec: s80End, endSec: TOTAL_DURATION_SEC },
} as const satisfies Record<string, TimeSpan>;

export type ShotId = keyof typeof SHOT_TIMES;

export const SHOT_FRAMES: Record<ShotId, FrameSpan> = (
  Object.keys(SHOT_TIMES) as ShotId[]
).reduce(
  (acc, key) => {
    const span = SHOT_TIMES[key];
    acc[key] = {
      startFrame: Math.round(span.startSec * FPS),
      endFrame:
        key === "S81" ? TOTAL_FRAMES : Math.round(span.endSec * FPS),
    };
    return acc;
  },
  {} as Record<ShotId, FrameSpan>
);

export const SCENE_TIMES = {
  s1Start: SHOT_TIMES.S01.startSec,
  s1End: SHOT_TIMES.S07.endSec,
  s2Start: SHOT_TIMES.S08.startSec,
  s2End: SHOT_TIMES.S10.endSec,
  s3Start: SHOT_TIMES.S11.startSec,
  s3End: SHOT_TIMES.S15.endSec,
  s4Start: SHOT_TIMES.S16.startSec,
  s4End: SHOT_TIMES.S20.endSec,
  s5Start: SHOT_TIMES.S21.startSec,
  s5End: SHOT_TIMES.S29.endSec,
  s6Start: SHOT_TIMES.S30.startSec,
  s6End: SHOT_TIMES.S34.endSec,
  s7Start: SHOT_TIMES.S35.startSec,
  s7End: SHOT_TIMES.S38.endSec,
  s8Start: SHOT_TIMES.S39.startSec,
  s8End: SHOT_TIMES.S44.endSec,
  s9Start: SHOT_TIMES.S45.startSec,
  s9End: SHOT_TIMES.S49.endSec,
  s10Start: SHOT_TIMES.S50.startSec,
  s10End: SHOT_TIMES.S60.endSec,
  s11Start: SHOT_TIMES.S61.startSec,
  s11End: SHOT_TIMES.S74.endSec,
  s12Start: SHOT_TIMES.S75.startSec,
  s12End: TOTAL_DURATION_SEC,
} as const;

export const SCENE_FRAMES = {
  s1Start: 0,
  s1End: Math.round(SCENE_TIMES.s1End * FPS),
  s2Start: Math.round(SCENE_TIMES.s2Start * FPS),
  s2End: Math.round(SCENE_TIMES.s2End * FPS),
  s3Start: Math.round(SCENE_TIMES.s3Start * FPS),
  s3End: Math.round(SCENE_TIMES.s3End * FPS),
  s4Start: Math.round(SCENE_TIMES.s4Start * FPS),
  s4End: Math.round(SCENE_TIMES.s4End * FPS),
  s5Start: Math.round(SCENE_TIMES.s5Start * FPS),
  s5End: Math.round(SCENE_TIMES.s5End * FPS),
  s6Start: Math.round(SCENE_TIMES.s6Start * FPS),
  s6End: Math.round(SCENE_TIMES.s6End * FPS),
  s7Start: Math.round(SCENE_TIMES.s7Start * FPS),
  s7End: Math.round(SCENE_TIMES.s7End * FPS),
  s8Start: Math.round(SCENE_TIMES.s8Start * FPS),
  s8End: Math.round(SCENE_TIMES.s8End * FPS),
  s9Start: Math.round(SCENE_TIMES.s9Start * FPS),
  s9End: Math.round(SCENE_TIMES.s9End * FPS),
  s10Start: Math.round(SCENE_TIMES.s10Start * FPS),
  s10End: Math.round(SCENE_TIMES.s10End * FPS),
  s11Start: Math.round(SCENE_TIMES.s11Start * FPS),
  s11End: Math.round(SCENE_TIMES.s11End * FPS),
  s12Start: Math.round(SCENE_TIMES.s12Start * FPS),
  s12End: TOTAL_FRAMES,
} as const;

export interface OnScreenTitle {
  shotId: ShotId;
  text: string;
  startSec: number;
  endSec: number;
}

export const ON_SCREEN_TITLES: readonly OnScreenTitle[] = [
  {
    shotId: "S07",
    text: "মন্টুর চা",
    startSec: SHOT_TIMES.S07.startSec,
    endSec: SHOT_TIMES.S07.endSec,
  },
  {
    shotId: "S08",
    text: "পাড়ার উঠান",
    startSec: SHOT_TIMES.S08.startSec,
    endSec: SHOT_TIMES.S08.startSec + 2.2,
  },
  {
    shotId: "S11",
    text: "পরের দিন",
    startSec: SHOT_TIMES.S11.startSec,
    endSec: SHOT_TIMES.S11.startSec + 2.2,
  },
  {
    shotId: "S16",
    text: "স্কুলের পথে",
    startSec: SHOT_TIMES.S16.startSec,
    endSec: SHOT_TIMES.S16.startSec + 2.2,
  },
  {
    shotId: "S21",
    text: "হাটবার",
    startSec: SHOT_TIMES.S21.startSec,
    endSec: SHOT_TIMES.S21.startSec + 2.2,
  },
  {
    shotId: "S22",
    text: "৮ আনা কম!",
    startSec: SHOT_TIMES.S22.startSec,
    endSec: SHOT_TIMES.S22.startSec + 2.4,
  },
  {
    shotId: "S30",
    text: "দুপুর",
    startSec: SHOT_TIMES.S30.startSec,
    endSec: SHOT_TIMES.S30.startSec + 2.0,
  },
  {
    shotId: "S35",
    text: "সন্ধ্যা",
    startSec: SHOT_TIMES.S35.startSec,
    endSec: SHOT_TIMES.S35.startSec + 2.4,
  },
  {
    shotId: "S45",
    text: "সন্ধ্যা, বন্ধ দোকান",
    startSec: SHOT_TIMES.S45.startSec,
    endSec: SHOT_TIMES.S45.startSec + 2.4,
  },
  {
    shotId: "S48",
    text: "৮ আনা",
    startSec: SHOT_TIMES.S48.startSec,
    endSec: SHOT_TIMES.S48.endSec,
  },
  {
    shotId: "S50",
    text: "রাইতে",
    startSec: SHOT_TIMES.S50.startSec,
    endSec: SHOT_TIMES.S50.startSec + 2.2,
  },
  {
    shotId: "S61",
    text: "পরের দিন সকাল",
    startSec: SHOT_TIMES.S61.startSec,
    endSec: SHOT_TIMES.S61.startSec + 2.4,
  },
  {
    shotId: "S69",
    text: "দুই দিন পর",
    startSec: SHOT_TIMES.S69.startSec,
    endSec: SHOT_TIMES.S69.startSec + 2.2,
  },
  {
    shotId: "S72",
    text: "এক সপ্তাহ পর",
    startSec: SHOT_TIMES.S72.startSec,
    endSec: SHOT_TIMES.S72.startSec + 2.4,
  },
  {
    shotId: "S75",
    text: "রাইতে, দোকান বন্ধের আগে",
    startSec: SHOT_TIMES.S75.startSec,
    endSec: SHOT_TIMES.S75.startSec + 2.6,
  },
];

export const END_CARD_TEXT =
  "পরের পর্ব: নুপুরের ক্লাসে নতুন মেয়ে — কেউ তার নামটাই মনে রাখে না!";

export const PROJECT4_SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  habib: { label: "হাবিব", color: "#fb923c" },
  montu: { label: "মন্টু", color: "#2dd4bf" },
  dadu: { label: "রহিম দাদু", color: "#fbbf24" },
  rokeya: { label: "রোকেয়া", color: "#c084fc" },
  nupur: { label: "নুপুর", color: "#f472b6" },
  master: { label: "জালাল মাস্টার", color: "#38bdf8" },
  bablu: { label: "বাবলু", color: "#a3e635" },
  morjina: { label: "মর্জিনা", color: "#f87171" },
  habib_young: { label: "ছোট হাবিব", color: "#fdba74" },
  dadu_young: { label: "তরুণ দাদু", color: "#fcd34d" },
  kalachan: { label: "কালাচান", color: "#cbd5e1" },
  narrator: { label: "কথক", color: "#94a3b8" },
};

/**
 * Explicit segment-index -> CharacterId mapping for all 152 spoken segments (0..151).
 * Prevents any confusion between voices shared by different characters:
 * - [young] -> montu vs habib_young (flashback S54-S56)
 * - [female] -> rokeya (S33-S34) vs morjina (S35-S38)
 * - [narrator] -> dadu_young (flashback S54-S56)
 */
export const CHARACTER_BY_SEGMENT_INDEX: readonly CharacterId[] = [
  // Block 1 (0..10): S01-S06
  "habib", "montu", "montu", "master", "montu", "master",
  "habib", "montu", "master", "master", "habib",
  // Block 2 (11..15): S08-S09
  "nupur", "bablu", "bablu", "nupur", "bablu",
  // Block 3 (16..26): S11-S15
  "habib", "montu", "habib", "montu", "habib", "montu", "habib",
  "habib", "montu", "habib", "dadu",
  // Block 4 (27..37): S16-S20
  "bablu", "bablu", "nupur", "nupur", "bablu",
  "bablu", "bablu", "nupur", "bablu", "nupur", "bablu",
  // Block 5 (38..49): S22-S28
  "habib", "habib", "habib", "montu",
  "habib", "montu", "montu", "habib", "montu",
  "master", "habib", "montu",
  // Block 6 (50..59): S30-S34
  "master", "habib", "habib", "master",
  "rokeya", "habib", "rokeya", "rokeya", "rokeya", "rokeya",
  // Block 7 (60..66): S35-S38 (Morjina only, never Rokeya)
  "morjina", "montu", "morjina", "morjina", "morjina", "montu", "morjina",
  // Block 8 (67..82): S39-S44
  "dadu", "montu", "dadu", "montu",
  "dadu", "montu", "montu",
  "dadu", "montu", "montu", "dadu", "dadu",
  "montu", "dadu", "montu", "dadu",
  // Block 9 (83..91): S45-S49
  "bablu", "nupur", "bablu", "bablu", "bablu",
  "nupur", "nupur", "bablu", "nupur",
  // Block 10 (92..112): S50-S60 (Flashback segments 99..104 -> habib_young & dadu_young)
  "nupur", "nupur", "nupur",
  "nupur", "habib", "nupur", "habib",
  "habib_young", "habib_young", "dadu_young",
  "dadu_young", "dadu_young", "habib_young",
  "habib", "nupur", "habib", "nupur", "habib", "nupur",
  "dadu", "habib",
  // Block 11 (113..141): S61-S74
  "habib", "montu", "habib", "habib", "montu",
  "master", "montu", "master",
  "habib", "habib", "master", "montu",
  "habib", "habib", "montu", "master",
  "montu", "habib", "habib", "montu", "habib",
  "bablu", "habib", "nupur",
  "habib", "master", "master", "nupur", "master",
  // Block 12 (142..151): S75-S80
  "montu", "habib", "montu",
  "habib", "habib", "montu", "montu",
  "dadu", "dadu", "habib",
];

/**
 * Goat bleat timings synced to real ElevenLabs goat SFX in the explicit pauses.
 */
export const KALACHAN_BLEATS: readonly GoatBleatCue[] = [
  {
    shot: "S06",
    startSec: Number((seg(10).endSec + 0.05).toFixed(3)),
    endSec: Number((seg(10).endSec + 1.05).toFixed(3)),
    file: "audio/sfx-goat-short.mp3",
    text: "ব্যাঁ!",
  },
  {
    shot: "S09",
    startSec: Number((seg(13).endSec + 0.06).toFixed(3)),
    endSec: Number((seg(13).endSec + 1.36).toFixed(3)),
    file: "audio/sfx-goat-annoyed.mp3",
    text: "ব্যাঁ…",
  },
  {
    shot: "S17",
    startSec: Number((seg(30).endSec + 0.06).toFixed(3)),
    endSec: Number((seg(30).endSec + 1.66).toFixed(3)),
    file: "audio/sfx-goat-happy.mp3",
    text: "ব্যাঁ-আ-আ!",
  },
  {
    shot: "S18",
    startSec: Number((seg(32).endSec + 0.06).toFixed(3)),
    endSec: Number((seg(32).endSec + 1.26).toFixed(3)),
    file: "audio/sfx-goat-annoyed.mp3",
    text: "ব্যাঁ…",
  },
  {
    shot: "S45",
    startSec: Number((seg(84).endSec + 0.06).toFixed(3)),
    endSec: Number((seg(84).endSec + 1.26).toFixed(3)),
    file: "audio/sfx-goat-short.mp3",
    text: "ব্যাঁ!",
  },
  {
    shot: "S46",
    startSec: Number((seg(86).endSec + 0.06).toFixed(3)),
    endSec: Number((seg(86).endSec + 1.66).toFixed(3)),
    file: "audio/sfx-goat-happy.mp3",
    text: "ব্যাঁ-আ-আ!",
  },
  {
    shot: "S73",
    startSec: Number((seg(137).endSec + 0.06).toFixed(3)),
    endSec: Number((seg(137).endSec + 1.66).toFixed(3)),
    file: "audio/sfx-goat-happy.mp3",
    text: "ব্যাঁ-আ-আ!",
  },
  {
    shot: "S79",
    startSec: Number((seg(150).endSec + 0.36).toFixed(3)),
    endSec: Number((seg(150).endSec + 1.66).toFixed(3)),
    file: "audio/sfx-goat-short.mp3",
    text: "ব্যাঁ!",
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

    // Scribe transcribed "মাস্টার সাব" as English + Hindi ("Master साहब" / "Master Sahab")
    if (
      curr.text === "Master" &&
      next &&
      /^(साहब|Sahab)[।!?]?$/i.test(next.text)
    ) {
      const punctMatch = next.text.match(/[।!?]+$/);
      const punct = punctMatch ? punctMatch[0] : "";
      out.push({ ...curr, text: "মাস্টার" });
      out.push({ ...next, text: `সাব${punct}` });
      j++;
      continue;
    }

    // Scribe transcribed "আট আনা" as "আটা না" (seg 39, 89)
    if (curr.text === "আটা" && next && /^না[।!?]?$/.test(next.text)) {
      const punctMatch = next.text.match(/[।!?]+$/);
      const punct = punctMatch ? punctMatch[0] : "";
      out.push({ ...curr, text: "আট" });
      out.push({ ...next, text: `আনা${segIdx === 89 ? "!" : punct}` });
      j++;
      continue;
    }

    // Scribe transcribed "আট আনা কি" as "আটা নাকি" (seg 42)
    if (curr.text === "আটা" && next && next.text === "নাকি") {
      const mid = Number(((next.start + next.end) / 2).toFixed(3));
      out.push({ ...curr, text: "আট" });
      out.push({ text: "আনা", start: next.start, end: mid, type: "word" });
      out.push({ text: "কি", start: mid, end: next.end, type: "word" });
      j++;
      continue;
    }

    // Scribe hyphenated "আ-টানা" (seg 115)
    if (curr.text === "আ-টানা") {
      const mid = Number(((curr.start + curr.end) / 2).toFixed(3));
      out.push({ text: "আট", start: curr.start, end: mid, type: "word" });
      out.push({ text: "আনা", start: mid, end: curr.end, type: "word" });
      continue;
    }

    // Scribe split "কালা চান।" (seg 151)
    if (curr.text === "কালা" && next && /^চান[।!?]?$/.test(next.text)) {
      out.push({
        text: "কালাচান!",
        start: curr.start,
        end: next.end,
        type: "word",
      });
      j++;
      continue;
    }

    let text = curr.text;
    if (text === "Master-re") text = "মাস্টাররে";
    else if (text === "বিয়াম") text = "বয়াম";
    else if (text === "cash-এ") text = "ক্যাশে";
    else if (text === "নূপুর") text = "নুপুর";
    else if (text === "সাব্বাস!") text = "শাবাশ!";
    else if (text === "biscuit।") text = "বিস্কুট।";
    else if (text === "হঁ,") text = "হ,";
    else if (segIdx === 130 && text === "বেকু!") text = "বেকু—";
    else if (segIdx === 139 && text === "ন।") text = "ণ!";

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

  for (const bleat of KALACHAN_BLEATS) {
    chunks.push({
      id: 0,
      startSec: bleat.startSec,
      endSec: bleat.endSec,
      words: [
        {
          text: bleat.text,
          startSec: bleat.startSec,
          endSec: bleat.endSec,
        },
      ],
      speaker: "kalachan",
    });
  }

  chunks.sort((a, b) => a.startSec - b.startSec);
  return chunks.map((chunk, id) => ({ ...chunk, id }));
})();

/**
 * Returns smoothed 0..1 mouth openness for a specific character ID
 * at global composition time `globalTimeSec`.
 * Uses explicit segment-index mapping so shared voices (montu/habib_young,
 * rokeya/morjina, dadu_young/master) never cross-talk.
 */
export function getCharacterMouth(
  characterId: CharacterId,
  globalTimeSec: number
): number {
  const idx = GLOBAL_VOICE_SEGMENTS.findIndex(
    (s, i) =>
      CHARACTER_BY_SEGMENT_INDEX[i] === characterId &&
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

/**
 * Returns 0..1 mouth openness for Kalachan the goat synced to real goat bleat SFX.
 */
export function getKalachanMouth(globalTimeSec: number): number {
  const bleat = KALACHAN_BLEATS.find(
    (b) => globalTimeSec >= b.startSec && globalTimeSec <= b.endSec
  );
  if (!bleat) return 0;
  const progress =
    (globalTimeSec - bleat.startSec) /
    Math.max(0.1, bleat.endSec - bleat.startSec);
  const env = Math.sin(progress * Math.PI);
  const vibrato = 0.72 + 0.28 * Math.abs(Math.sin(progress * Math.PI * 5));
  return Number(Math.min(1, env * vibrato).toFixed(3));
}
