import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import voiceSegmentsRaw from "../../../app-data/project-5/voice-segments.json";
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
  | "kashem"
  | "montu"
  | "bablu"
  | "master"
  | "dadu"
  | "nitai"
  | "rokeya"
  | "morjina"
  | "nupur"
  | "shapla";

export type SpeakerId = CharacterId | "kalachan" | "narrator";

export interface GoatBleatCue {
  shot: ShotId;
  startSec: number;
  endSec: number;
  file: string;
  text: string;
}

export interface OnScreenCardCue {
  shot: ShotId;
  text: string;
  startSec: number;
  endSec: number;
  variant?: "location" | "title" | "math";
}

const transcript = transcriptRaw as TranscriptJson;
const audioEnvelope = audioEnvelopeRaw as AudioEnvelopeJson;
const voiceFile = voiceSegmentsRaw as {
  totalDurationSec: number;
  segments: VoiceSegment[];
};

export const FPS = 24;
export const VOICEOVER_OFFSET_SEC = 0;
export const END_TAIL_SEC = 11.36; // 3.36s S87 laugh pullback + 8s S88 End Card => 533s total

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

// Exact global boundaries for all 88 shots (S01..S88) across 15 beats
// Beat 1: Cold Open + Title (S01..S05)
const s01End = midGap(0, 1); // 6.16
const s02End = midGap(1, 2); // 8.84
const s03End = Number((seg(3).endSec + 1.4).toFixed(3)); // 14.82 (goat chews chalk + class laughs)
const s04End = 17.5; // freeze on Nupur's half-raised hand
const s05End = Number((seg(4).startSec - 0.08).toFixed(3)); // 20.14 (Title Card)

// Beat 2: Ha-Ka Cha Ghor & Dead Radio Setup (S06..S12)
const s06End = midGap(4, 5); // 25.58
const s07End = midGap(6, 7); // 34.40
const s08End = midGap(8, 9); // 42.26
const s09End = midGap(9, 10); // 48.08
const s10End = midGap(11, 12); // 57.12
const s11End = midGap(14, 15); // 66.90
const s12End = midGap(16, 17); // 73.04

// Beat 3: Spring Accident (S13..S21)
const s13End = midGap(18, 19); // 79.66
const s14End = Number((seg(20).endSec + 0.15).toFixed(3)); // 89.17
const s15End = 91.7; // spring flies out of radio
const s16End = 94.3; // spring hits & boings on Kashem's sunglasses
const s17End = Number((seg(21).startSec - 0.1).toFixed(3)); // 97.42 (smoke + screech + silence)
const s18End = midGap(22, 23); // 104.27
const s19End = midGap(23, 24); // 109.76
const s20End = Number((seg(24).endSec + 0.45).toFixed(3)); // 113.21 (frozen smile)
const s21End = Number((seg(25).startSec - 0.08).toFixed(3)); // 117.18 (Nupur & Shapla watching)

// Beat 4: Next Day Class (S22..S26)
const s22End = midGap(26, 27); // 123.42
const s23End = midGap(28, 29); // 128.76
const s24End = midGap(29, 30); // 132.02
const s25End = midGap(30, 31); // 135.76
const s26End = midGap(32, 33); // 144.04

// Beat 5: Escalation 1 & 2 (S27..S30)
const s27End = midGap(33, 34); // 154.94
const s28End = midGap(35, 36); // 160.24
const s29End = Number((seg(36).endSec + 0.35).toFixed(3)); // 168.05
const s30End = Number((seg(37).startSec - 0.08).toFixed(3)); // 174.12 (hiding tin under bench)

// Beat 6: Escalation 3 & 4 (S31..S36)
const s31End = Number((seg(38).endSec + 0.25).toFixed(3)); // 181.43
const s32End = Number((seg(39).startSec - 0.1).toFixed(3)); // 185.08 (Kalachan sniffs medal)
const s33End = midGap(40, 41); // 192.83
const s34End = midGap(42, 43); // 201.23
const s35End = Number((seg(44).endSec + 0.35).toFixed(3)); // 207.39
const s36End = Number((seg(45).startSec - 0.08).toFixed(3)); // 211.46 (Montu wet eyes)

// Beat 7: Class Chorus Risk (S37..S40)
const s37End = midGap(46, 47); // 215.24
const s38End = midGap(47, 48); // 220.03
const s39End = midGap(48, 49); // 221.55
const s40End = midGap(50, 51); // 227.30

// Beat 8: Montu Absent & Two Folded Papers (S41..S44)
const s41End = midGap(53, 54); // 237.56
const s42End = midGap(55, 56); // 244.40
const s43End = Number((seg(57).endSec + 0.25).toFixed(3)); // 255.15
const s44End = Number((seg(58).startSec - 0.08).toFixed(3)); // 259.32 (two papers in pocket)

// Beat 9: Victory Day Mic Blunder (S45..S51)
const s45End = midGap(58, 59); // 267.32
const s46End = Number((seg(59).endSec + 0.25).toFixed(3)); // 271.33
const s47End = Number((seg(60).startSec - 0.1).toFixed(3)); // 275.48 (stunned freeze)
const s48End = midGap(60, 61); // 281.82
const s49End = midGap(62, 63); // 288.80
const s50End = midGap(63, 64); // 292.98
const s51End = midGap(64, 65); // 297.78

// Beat 10: Mirror & Cold Tea (S52..S57)
const s52End = midGap(67, 68); // 311.56
const s53End = midGap(68, 69); // 317.08
const s54End = Number((seg(69).endSec + 0.35).toFixed(3)); // 321.27
const s55End = 329.7; // silent stare at two nails side by side
const s56End = Number((seg(70).startSec - 0.1).toFixed(3)); // 334.32 (Nupur sees father)
const s57End = Number((seg(71).startSec - 0.1).toFixed(3)); // 339.90 (cold tea at night)

// Beat 11: Empty Classroom After School (S58..S61)
const s58End = midGap(72, 73); // 344.08
const s59End = midGap(73, 74); // 350.54
const s60End = midGap(74, 75); // 357.68
const s61End = midGap(76, 77); // 365.22

// Beat 12: Montu's Hut & Nitai Mistri's Town Shop (S62..S71)
const s62End = midGap(78, 79); // 370.18
const s63End = Number((seg(79).endSec + 0.3).toFixed(3)); // 379.04
const s64End = Number((seg(80).startSec - 0.1).toFixed(3)); // 382.64 (Montu nods)
const s65End = midGap(81, 82); // 388.60
const s66End = midGap(82, 83); // 397.06
const s67End = midGap(84, 85); // 403.60
const s68End = midGap(85, 86); // 405.18
const s69End = midGap(87, 88); // 412.52
const s70End = midGap(88, 89); // 416.75
const s71End = midGap(91, 92); // 427.18

// Beat 13: Saturday Exam Correction (S72..S75)
const s72End = midGap(92, 93); // 430.92
const s73End = Number((seg(93).endSec + 0.3).toFixed(3)); // 439.88
const s74End = Number((seg(94).startSec - 0.1).toFixed(3)); // 443.48 (Master & Nupur look)
const s75End = midGap(96, 97); // 453.42

// Beat 14: Sunday Self-Mockery & Abba's Bhatiyali (S76..S83)
const s76End = midGap(97, 98); // 458.80
const s77End = midGap(98, 99); // 466.22
const s78End = midGap(100, 101); // 473.76
const s79End = midGap(102, 103); // 478.34
const s80End = midGap(103, 104); // 484.22
const s81End = 491.35; // Bhatiyali plays cleanly, Master hums on-key
const s82End = Number((seg(105).startSec - 0.1).toFixed(3)); // 494.50 (Habib hand on Montu's shoulder)
const s83End = midGap(105, 106); // 499.04

// Beat 15: Dadu's Radio, Open Tool Tin & End Card (S84..S88)
const s84End = midGap(107, 108); // 507.10
const s85End = midGap(108, 109); // 511.16
const s86End = midGap(110, 111); // 518.60
const s87End = 525.0; // Kalachan runs off with second spring + laugh pullback
const s88End = TOTAL_DURATION_SEC; // 533.00 End Card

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
  S81: { startSec: s80End, endSec: s81End },
  S82: { startSec: s81End, endSec: s82End },
  S83: { startSec: s82End, endSec: s83End },
  S84: { startSec: s83End, endSec: s84End },
  S85: { startSec: s84End, endSec: s85End },
  S86: { startSec: s85End, endSec: s86End },
  S87: { startSec: s86End, endSec: s87End },
  S88: { startSec: s87End, endSec: s88End },
} as const satisfies Record<string, TimeSpan>;

export type ShotId = keyof typeof SHOT_TIMES;

const toFrameSpan = (span: TimeSpan): FrameSpan => ({
  startFrame: Math.round(span.startSec * FPS),
  endFrame: Math.round(span.endSec * FPS),
});

export const SHOT_FRAMES: Record<ShotId, FrameSpan> = Object.fromEntries(
  Object.entries(SHOT_TIMES).map(([id, span]) => [id, toFrameSpan(span)])
) as Record<ShotId, FrameSpan>;

export const SCENE_TIMES = {
  s1Start: SHOT_TIMES.S01.startSec,
  s1End: SHOT_TIMES.S05.endSec,
  s2Start: SHOT_TIMES.S06.startSec,
  s2End: SHOT_TIMES.S12.endSec,
  s3Start: SHOT_TIMES.S13.startSec,
  s3End: SHOT_TIMES.S21.endSec,
  s4Start: SHOT_TIMES.S22.startSec,
  s4End: SHOT_TIMES.S26.endSec,
  s5Start: SHOT_TIMES.S27.startSec,
  s5End: SHOT_TIMES.S30.endSec,
  s6Start: SHOT_TIMES.S31.startSec,
  s6End: SHOT_TIMES.S36.endSec,
  s7Start: SHOT_TIMES.S37.startSec,
  s7End: SHOT_TIMES.S40.endSec,
  s8Start: SHOT_TIMES.S41.startSec,
  s8End: SHOT_TIMES.S44.endSec,
  s9Start: SHOT_TIMES.S45.startSec,
  s9End: SHOT_TIMES.S51.endSec,
  s10Start: SHOT_TIMES.S52.startSec,
  s10End: SHOT_TIMES.S57.endSec,
  s11Start: SHOT_TIMES.S58.startSec,
  s11End: SHOT_TIMES.S61.endSec,
  s12Start: SHOT_TIMES.S62.startSec,
  s12End: SHOT_TIMES.S71.endSec,
  s13Start: SHOT_TIMES.S72.startSec,
  s13End: SHOT_TIMES.S75.endSec,
  s14Start: SHOT_TIMES.S76.startSec,
  s14End: SHOT_TIMES.S83.endSec,
  s15Start: SHOT_TIMES.S84.startSec,
  s15End: TOTAL_DURATION_SEC,
} as const;

export const SCENE_FRAMES = {
  s1Start: Math.round(SCENE_TIMES.s1Start * FPS),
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
  s12End: Math.round(SCENE_TIMES.s12End * FPS),
  s13Start: Math.round(SCENE_TIMES.s13Start * FPS),
  s13End: Math.round(SCENE_TIMES.s13End * FPS),
  s14Start: Math.round(SCENE_TIMES.s14Start * FPS),
  s14End: Math.round(SCENE_TIMES.s14End * FPS),
  s15Start: Math.round(SCENE_TIMES.s15Start * FPS),
  s15End: TOTAL_FRAMES,
} as const;

export const ON_SCREEN_CARDS: readonly OnScreenCardCue[] = [
  {
    shot: "S05",
    text: "স্প্রিং মিয়া",
    startSec: SHOT_TIMES.S05.startSec,
    endSec: SHOT_TIMES.S05.endSec,
    variant: "title",
  },
  {
    shot: "S06",
    text: "হা-কা চা ঘর, বিকাল",
    startSec: SHOT_TIMES.S06.startSec,
    endSec: SHOT_TIMES.S06.startSec + 2.6,
    variant: "location",
  },
  {
    shot: "S13",
    text: "পরের দিন বিকাল",
    startSec: SHOT_TIMES.S13.startSec,
    endSec: SHOT_TIMES.S13.startSec + 2.4,
    variant: "location",
  },
  {
    shot: "S22",
    text: "পরের দিন, ক্লাস",
    startSec: SHOT_TIMES.S22.startSec,
    endSec: SHOT_TIMES.S22.startSec + 2.4,
    variant: "location",
  },
  {
    shot: "S27",
    text: "তিন দিন ধইরা একই গল্প",
    startSec: SHOT_TIMES.S27.startSec,
    endSec: SHOT_TIMES.S27.startSec + 2.6,
    variant: "location",
  },
  {
    shot: "S31",
    text: "হাটবার",
    startSec: SHOT_TIMES.S31.startSec,
    endSec: SHOT_TIMES.S31.startSec + 2.2,
    variant: "location",
  },
  {
    shot: "S37",
    text: "শুক্রবার, পরীক্ষার আগের দিন",
    startSec: SHOT_TIMES.S37.startSec,
    endSec: SHOT_TIMES.S37.startSec + 2.6,
    variant: "location",
  },
  {
    shot: "S41",
    text: "বিজয় দিবসের আগের দিন",
    startSec: SHOT_TIMES.S41.startSec,
    endSec: SHOT_TIMES.S41.startSec + 2.6,
    variant: "location",
  },
  {
    shot: "S45",
    text: "১৬ ডিসেম্বর, সন্ধ্যা",
    startSec: SHOT_TIMES.S45.startSec,
    endSec: SHOT_TIMES.S45.startSec + 2.6,
    variant: "location",
  },
  {
    shot: "S52",
    text: "পরের সকাল",
    startSec: SHOT_TIMES.S52.startSec,
    endSec: SHOT_TIMES.S52.startSec + 2.2,
    variant: "location",
  },
  {
    shot: "S57",
    text: "সেই রাতে",
    startSec: SHOT_TIMES.S57.startSec,
    endSec: SHOT_TIMES.S57.startSec + 2.2,
    variant: "location",
  },
  {
    shot: "S58",
    text: "ছুটির পর",
    startSec: SHOT_TIMES.S58.startSec,
    endSec: SHOT_TIMES.S58.startSec + 2.2,
    variant: "location",
  },
  {
    shot: "S62",
    text: "সন্ধ্যা",
    startSec: SHOT_TIMES.S62.startSec,
    endSec: SHOT_TIMES.S62.startSec + 2.0,
    variant: "location",
  },
  {
    shot: "S65",
    text: "পরের দিন, শহর",
    startSec: SHOT_TIMES.S65.startSec,
    endSec: SHOT_TIMES.S65.startSec + 2.4,
    variant: "location",
  },
  {
    shot: "S72",
    text: "শনিবার, পরীক্ষার দিন",
    startSec: SHOT_TIMES.S72.startSec,
    endSec: SHOT_TIMES.S72.startSec + 2.5,
    variant: "location",
  },
  {
    shot: "S76",
    text: "রবিবার বিকাল",
    startSec: SHOT_TIMES.S76.startSec,
    endSec: SHOT_TIMES.S76.startSec + 2.4,
    variant: "location",
  },
];

export const END_CARD_TEXT =
  "পরের পর্ব: হা-কা চা ঘরের হিসাবে গরমিল! ভুলটা হাবিবের, কিন্তু দোষ পড়লো কাশেমের ঘাড়ে…";

export const PROJECT5_SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  habib: { label: "হাবিব", color: "#fb923c" },
  kashem: { label: "কাশেম", color: "#facc15" },
  montu: { label: "মন্টু", color: "#2dd4bf" },
  bablu: { label: "বাবলু", color: "#a3e635" },
  master: { label: "জালাল মাস্টার", color: "#38bdf8" },
  dadu: { label: "রহিম দাদু", color: "#fbbf24" },
  nitai: { label: "নিতাই মিস্ত্রি", color: "#fcd34d" },
  rokeya: { label: "রোকেয়া", color: "#c084fc" },
  morjina: { label: "মর্জিনা", color: "#f87171" },
  nupur: { label: "নুপুর", color: "#f472b6" },
  shapla: { label: "শাপলা", color: "#7dd3fc" },
  kalachan: { label: "কালাচান", color: "#cbd5e1" },
  narrator: { label: "কথক", color: "#94a3b8" },
};

export const CHARACTER_BY_SEGMENT_INDEX: readonly CharacterId[] =
  GLOBAL_VOICE_SEGMENTS.map((s) => s.speaker as CharacterId);

/**
 * Goat bleat timings synced to real ElevenLabs goat SFX in pauses & comic beats.
 */
export const KALACHAN_BLEATS: readonly GoatBleatCue[] = [
  {
    shot: "S03",
    startSec: Number((seg(3).endSec + 0.15).toFixed(3)),
    endSec: Number((seg(3).endSec + 1.25).toFixed(3)),
    file: "audio/sfx-goat-short.mp3",
    text: "ব্যাঁ!",
  },
  {
    shot: "S32",
    startSec: Number((SHOT_TIMES.S32.startSec + 1.4).toFixed(3)),
    endSec: Number((SHOT_TIMES.S32.startSec + 2.6).toFixed(3)),
    file: "audio/sfx-goat-short.mp3",
    text: "ব্যাঁ!",
  },
  {
    shot: "S72",
    startSec: Number((seg(92).endSec + 0.08).toFixed(3)),
    endSec: Number((seg(92).endSec + 0.92).toFixed(3)),
    file: "audio/sfx-goat-annoyed.mp3",
    text: "ব্যাঁ…",
  },
  {
    shot: "S87",
    startSec: Number((seg(111).endSec + 0.12).toFixed(3)),
    endSec: Number((seg(111).endSec + 1.85).toFixed(3)),
    file: "audio/sfx-goat-happy.mp3",
    text: "ব্যাঁ-আ-আ!",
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

const ENGLISH_TO_BANGLA: Record<string, string> = {
  plus: "প্লাস",
  minus: "মাইনাস",
  torch: "টর্চ",
  radio: "রেডিও",
  screw: "স্ক্রু",
  spring: "স্প্রিং",
  hello: "হ্যালো",
  mic: "মাইক",
  testing: "টেস্টিং",
  medal: "মেডেল",
  ice: "আইজ",
  idea: "আইডিয়া",
};

function normalizeWordToken(raw: string): string {
  const match = raw.match(/^([A-Za-z]+)([।,!?\-—…]*)$/);
  if (!match) return raw;
  const key = match[1].toLowerCase();
  const punct = match[2] === "।" ? "।" : match[2];
  const mapped = ENGLISH_TO_BANGLA[key];
  return mapped ? `${mapped}${punct}` : raw;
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

    // Scribe transcribed "স্প্রিং মি—" as "Spring me।" / "Spring me,"
    if (
      /^Spring$/i.test(curr.text) &&
      next &&
      /^me[।,!?\-—]*$/i.test(next.text)
    ) {
      out.push({ ...curr, text: "স্প্রিং" });
      out.push({
        ...next,
        text: segIdx === 101 ? "মি—" : "মি…",
      });
      j++;
      continue;
    }

    let text = normalizeWordToken(curr.text);
    if (text === "কুইঁইঁঁঁ") text = "কুঁই—!";
    else if (text === "মিস্ত্রি") text = "মিস্তিরি";
    else if (text === "মিস্ত্রি রে") text = "মিস্তিরিরে";
    else if (text === "থাইকা") text = "থেইকা";
    else if (text === "শুনেন।") text = "শোনেন!";
    else if (text === "করছো।") text = "করছ,";
    else if (text === "কাঁচা") text = "হা-কা চা";
    else if (text === "উম।") text = "ম্ম্ম্ম!";
    else if (text === "চক্কই,") text = "চক কই?";
    else if (text === "কালাচাঁদ,") text = "কালাচান!";
    else if (segIdx === 4 && text === "এটা") text = "এইটা";
    else if (segIdx === 36 && text === "তুমি") text = "তুমিই";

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
