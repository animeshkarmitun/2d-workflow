import transcriptRaw from "./data/transcript.json";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import sfxCuesRaw from "./data/sfx-cues.json";
import bgmCuesRaw from "./data/bgm-cues.json";
import voiceSegmentsRaw from "../../../app-data/project-16/voice-segments.json";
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
  | "mahmud"
  | "rupa"
  | "amena"
  | "jorina"
  | "jabbar"
  | "kader"
  | "customer";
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
  mahmud: "mahmud",
  rupa: "rupa",
  amena: "amena",
  jorina: "jorina",
  jabbar: "jabbar",
  kader: "kader",
  customer: "customer",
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
export const VOICEOVER_OFFSET_SEC = 1.5; // 1.5s cold-open shutter slam + padlock snap outside Mahmud's shop
export const END_TAIL_SEC = 5.5; // Golden sunlit bazaar zoom-out + crisp closing moral card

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
); // 852s (14m 12s)
export const TOTAL_FRAMES = TOTAL_DURATION_SEC * FPS;

export const seg = (index: number): VoiceSegment => GLOBAL_VOICE_SEGMENTS[index];

export const SCENE_SEG_RANGES: readonly [number, number][] = [
  [0, 6],   // Scene 1: সিলগালা দোকান ও ভেঙে যাওয়া স্বপ্ন (Cold-open hook)
  [7, 17],  // Scene 2: উঠানের গল্প ও রূপার মুখের ঝড় (Flashback comedy)
  [18, 25], // Scene 3: রাতের ঘরের নীরব ব্যথা ও তীরের মতো কথা
  [26, 35], // Scene 4: বাজারের দোকানে অপমান ও পর্দার আড়ালে অশ্রু
  [36, 46], // Scene 5: পনেরো লাখের চুক্তি ও ধ্বংসের মুহূর্ত
  [47, 54], // Scene 6: সিলগালা গোধূলি ও মায়ের আত্মত্যাগ
  [55, 62], // Scene 7: তিন মাস পরের সোনালি সকাল ও সংযমের জয়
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

export const STORY_TITLE = "বেফাঁস কথার বিষ";
export const STORY_SUBTITLE = "The Cost of Unfiltered Words";
export const END_CARD_TEXT =
  "সত্যি কথা হলেও তা যেন কারও বুকে ছুরি না হয়ে, সংযমের প্রলেপ হয়েই ঝরে—কথার লাগামেই টিকে থাকে ঘর ও সম্মান।";

export const SPEAKER_STYLES: Record<string, SpeakerBadgeStyle> = {
  narrator: { label: "কথক", color: "#94a3b8" },
  mahmud: { label: "মাহমুদ", color: "#38bdf8" },
  rupa: { label: "রূপা", color: "#fb7185" },
  amena: { label: "আমেনা (মা)", color: "#fbbf24" },
  jorina: { label: "জরিনা খালা", color: "#c084fc" },
  jabbar: { label: "জব্বার ব্যাপারী", color: "#f97316" },
  kader: { label: "কাদের", color: "#34d399" },
  customer: { label: "ক্রেতা", color: "#a3e635" },
};

export const PROJECT16_SPEAKER_STYLES = SPEAKER_STYLES;

export const CHARACTER_BY_SEGMENT_INDEX: readonly SpeakerId[] =
  VOICE_SEGMENTS.map((s) => s.speaker);

export const TIMED_SFX_CUES: readonly TimedSfxCue[] = [
  // Scene 1: সিলগালা দোকান ও ভেঙে যাওয়া স্বপ্ন
  {
    id: "s1-shutter-slam",
    file: "audio/sfx-shutter-slam.mp3",
    name: "shutter-slam",
    startSec: 0.05,
    endSec: 2.05,
    loop: false,
    volume: 0.72,
  },
  {
    id: "s1-iron-lock-click",
    file: "audio/sfx-iron-lock-click.mp3",
    name: "iron-lock-click",
    startSec: 1.05,
    endSec: 2.85,
    loop: false,
    volume: 0.72,
  },
  {
    id: "s1-crowd-murmur",
    file: "audio/sfx-crowd-murmur.mp3",
    name: "crowd-murmur",
    startSec: SCENE_TIMES.s1Start,
    endSec: Number(seg(5).startSec.toFixed(3)),
    loop: true,
    volume: 0.22,
  },

  // Scene 2: উঠানের গল্প ও রূপার মুখের ঝড়
  {
    id: "s2-village-birds",
    file: "audio/sfx-village-birds.mp3",
    name: "village-birds",
    startSec: SCENE_TIMES.s2Start,
    endSec: SCENE_TIMES.s2End,
    loop: true,
    volume: 0.16,
  },
  {
    id: "s2-bangle-jingle",
    file: "audio/sfx-bangle-jingle.mp3",
    name: "bangle-jingle",
    startSec: Number(seg(10).startSec.toFixed(3)),
    endSec: Number((seg(10).startSec + 2.0).toFixed(3)),
    loop: false,
    volume: 0.52,
  },
  {
    id: "s2-bangle-jingle-2",
    file: "audio/sfx-bangle-jingle.mp3",
    name: "bangle-jingle",
    startSec: Number(seg(14).startSec.toFixed(3)),
    endSec: Number((seg(14).startSec + 2.0).toFixed(3)),
    loop: false,
    volume: 0.45,
  },

  // Scene 3: রাতের ঘরের নীরব ব্যথা ও তীরের মতো কথা
  {
    id: "s3-night-crickets",
    file: "audio/sfx-night-crickets.mp3",
    name: "night-crickets",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.16,
  },

  // Scene 4: বাজারের দোকানে অপমান ও পর্দার আড়ালে অশ্রু
  {
    id: "s4-bazaar-hum",
    file: "audio/sfx-bazaar-hum.mp3",
    name: "bazaar-hum",
    startSec: SCENE_TIMES.s4Start,
    endSec: Number(seg(31).endSec.toFixed(3)),
    loop: true,
    volume: 0.18,
  },
  {
    id: "s4-shop-fan",
    file: "audio/sfx-shop-fan.mp3",
    name: "shop-fan",
    startSec: SCENE_TIMES.s4Start,
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.12,
  },
  {
    id: "s4-heartbeat-thump",
    file: "audio/sfx-heartbeat-thump.mp3",
    name: "heartbeat-thump",
    startSec: Number((seg(31).endSec + 0.15).toFixed(3)),
    endSec: Number((seg(31).endSec + 2.65).toFixed(3)),
    loop: false,
    volume: 0.68,
  },
  {
    id: "s4-tiffin-rattle",
    file: "audio/sfx-tiffin-rattle.mp3",
    name: "tiffin-rattle",
    startSec: Number(seg(34).startSec.toFixed(3)),
    endSec: Number((seg(34).startSec + 1.5).toFixed(3)),
    loop: false,
    volume: 0.56,
  },

  // Scene 5: পনেরো লাখের চুক্তি ও ধ্বংসের মুহূর্ত
  {
    id: "s5-room-fan-hum",
    file: "audio/sfx-room-fan-hum.mp3",
    name: "room-fan-hum",
    startSec: SCENE_TIMES.s5Start,
    endSec: Number(seg(41).endSec.toFixed(3)),
    loop: true,
    volume: 0.12,
  },
  {
    id: "s5-pen-scratch",
    file: "audio/sfx-pen-scratch.mp3",
    name: "pen-scratch",
    startSec: Number((seg(38).endSec - 1.4).toFixed(3)),
    endSec: Number((seg(38).endSec + 0.1).toFixed(3)),
    loop: false,
    volume: 0.58,
  },
  {
    id: "s5-tray-clink",
    file: "audio/sfx-tray-clink.mp3",
    name: "tray-clink",
    startSec: Number((seg(39).startSec - 0.15).toFixed(3)),
    endSec: Number((seg(39).startSec + 1.65).toFixed(3)),
    loop: false,
    volume: 0.55,
  },
  {
    id: "s5-record-scratch",
    file: "audio/sfx-record-scratch.mp3",
    name: "record-scratch",
    startSec: Number((seg(41).endSec + 0.35).toFixed(3)),
    endSec: Number((seg(41).endSec + 1.75).toFixed(3)),
    loop: false,
    volume: 0.65,
  },
  {
    id: "s5-glass-shatter",
    file: "audio/sfx-glass-shatter.mp3",
    name: "glass-shatter",
    startSec: Number((seg(41).endSec + 0.55).toFixed(3)),
    endSec: Number((seg(41).endSec + 2.55).toFixed(3)),
    loop: false,
    volume: 0.66,
  },
  {
    id: "s5-paper-rip",
    file: "audio/sfx-paper-rip.mp3",
    name: "paper-rip",
    startSec: Number((seg(44).startSec + 0.85).toFixed(3)),
    endSec: Number((seg(44).startSec + 2.35).toFixed(3)),
    loop: false,
    volume: 0.74,
  },

  // Scene 6: সিলগালা গোধূলি ও মায়ের আত্মত্যাগ
  {
    id: "s6-crying-sob",
    file: "audio/sfx-crying-sob.mp3",
    name: "crying-sob",
    startSec: Number((seg(49).startSec - 0.3).toFixed(3)),
    endSec: Number((seg(49).startSec + 2.7).toFixed(3)),
    loop: false,
    volume: 0.45,
  },
  {
    id: "s6-box-latch",
    file: "audio/sfx-box-latch.mp3",
    name: "box-latch",
    startSec: Number((seg(51).startSec - 0.15).toFixed(3)),
    endSec: Number((seg(51).startSec + 1.65).toFixed(3)),
    loop: false,
    volume: 0.62,
  },

  // Scene 7: তিন মাস পরের সোনালি সকাল ও সংযমের জয়
  // (sfx-bangle-jingle deliberately omitted here to reflect Rupa's poised silence)
  {
    id: "s7-morning-birds",
    file: "audio/sfx-morning-birds.mp3",
    name: "morning-birds",
    startSec: SCENE_TIMES.s7Start,
    endSec: TOTAL_DURATION_SEC,
    loop: true,
    volume: 0.16,
  },
];

export const TIMED_BGM_CUES: readonly TimedSfxCue[] = [
  {
    id: "s1-tense-confrontation",
    file: "audio/bgm-tense-confrontation.mp3",
    name: "tense-confrontation",
    startSec: Number((SCENE_TIMES.s1Start + 2.5).toFixed(3)),
    endSec: Number(seg(5).startSec.toFixed(3)),
    loop: true,
    volume: 0.22,
  },
  {
    id: "s1-grief-ektara-vo",
    file: "audio/bgm-grief-ektara.mp3",
    name: "grief-ektara",
    startSec: Number(seg(5).startSec.toFixed(3)),
    endSec: SCENE_TIMES.s1End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s2-comedy-folk",
    file: "audio/bgm-comedy-folk.mp3",
    name: "comedy-folk",
    startSec: SCENE_TIMES.s2Start,
    endSec: Number(seg(17).startSec.toFixed(3)),
    loop: true,
    volume: 0.2,
  },
  {
    id: "s3-soft-night-piano",
    file: "audio/bgm-soft-night-piano.mp3",
    name: "soft-night-piano",
    startSec: SCENE_TIMES.s3Start,
    endSec: SCENE_TIMES.s3End,
    loop: true,
    volume: 0.2,
  },
  {
    id: "s4-regret-shehnai",
    file: "audio/bgm-regret-shehnai.mp3",
    name: "regret-shehnai",
    startSec: Number((seg(31).endSec + 1.2).toFixed(3)),
    endSec: SCENE_TIMES.s4End,
    loop: true,
    volume: 0.22,
  },
  {
    id: "s5-tense-confrontation",
    file: "audio/bgm-tense-confrontation.mp3",
    name: "tense-confrontation",
    startSec: Number((seg(41).endSec + 0.8).toFixed(3)),
    endSec: SCENE_TIMES.s5End,
    loop: true,
    volume: 0.24,
  },
  {
    id: "s6-grief-ektara",
    file: "audio/bgm-grief-ektara.mp3",
    name: "grief-ektara",
    startSec: SCENE_TIMES.s6Start,
    endSec: SCENE_TIMES.s6End,
    loop: true,
    volume: 0.22,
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
  // Normalize Scribe v3 spelling/drawl variants to clean standard Hind Siliguri Bangla
  "ওগোওও": "ওগো",
  "খালাআআ": "খালা",
  "খালাআআ!": "খালা!",
  "ভাইইই": "ভাই",
  "ভাইইই,": "ভাই,",
  "মিয়াআআ!": "মিয়া!",
  "মাআআ!": "মা!",
  "বৌমা": "বউমা",
  "বৌমা।": "বউমা।",
  "বৌমা?": "বউমা?",
  "বৌমা,": "বউমা,",
  "বৌমাকে": "বউমাকে",
  "মরনের": "মরণের",
  "সোনালী": "সোনালি",
  "বইঝা": "বুইঝা",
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

    // Seg 8: Scribe split "বুবু।" into "বু" + "বু।"
    if (segIdx === 8 && curr.text === "বু" && next?.text === "বু।") {
      out.push({ text: "বুবু।", start: curr.start, end: next.end, type: "word" });
      j += 1;
      continue;
    }

    // Seg 13: Scribe misheard "অ্যাঁ!" as "হ্যাঁ?"
    if (segIdx === 13 && curr.text === "হ্যাঁ?") {
      out.push({ ...curr, text: "অ্যাঁ!" });
      continue;
    }

    // Seg 21: Scribe misheard "করছি" as "পড়ছি"
    if (segIdx === 21 && curr.text === "পড়ছি") {
      out.push({ ...curr, text: "করছি" });
      continue;
    }

    // Seg 28: Scribe misheard "অ্যাই" as "আই"
    if (segIdx === 28 && curr.text === "আই") {
      out.push({ ...curr, text: "অ্যাই" });
      continue;
    }

    // Seg 44: Scribe misheard "চুপ কর বাটপাড়!" as "চুপ পার বাটপার।"
    if (segIdx === 44 && curr.text === "পার") {
      out.push({ ...curr, text: "কর" });
      continue;
    }
    if (segIdx === 44 && curr.text === "বাটপার।") {
      out.push({ ...curr, text: "বাটপাড়!" });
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
