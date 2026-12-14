import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createHash } from "crypto";
import { execFileSync, spawnSync } from "child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "fs";
import path from "path";
import { saveStreamToFile } from "./lib/audio-utils";
import { getFfmpegPath } from "./lib/ffmpeg";
import {
  extractPauseSeconds,
  parseLineAudioControls,
  readRawScriptLines,
  stripInlineBgmTags,
  stripInlinePauseTags,
  stripInlineSfxTags,
  stripInlineVisualTags,
} from "./lib/script-parser";
import {
  buildVariationFilterChain,
  loadVoiceLibraryRegistry,
  type VoiceAgeGroup,
  type VoiceEqProfile,
  type VoiceGender,
  type VoiceVariationConfig,
} from "./voice-library";

const ROOT = process.cwd();

export interface VoicePreset {
  voiceId: string;
  stability: number;
  similarityBoost: number;
  style?: number;
  speed?: number;
  useSpeakerBoost?: boolean;
  gender?: VoiceGender;
  ageGroup?: VoiceAgeGroup;
  /** Subtle pitch shift ratio without tempo change (e.g. 1.05 brighter youth, 0.93 heavy elder/chief) */
  pitchFactor?: number;
  variation?: VoiceVariationConfig;
}

export interface CastVoiceOverride {
  gender: VoiceGender;
  ageGroup?: VoiceAgeGroup;
  voicePreset?: string;
  voiceId?: string;
  stability?: number;
  similarityBoost?: number;
  style?: number;
  speed?: number;
  pitchFactor?: number;
  formantFactor?: number;
  eqProfile?: VoiceEqProfile;
}

export type CastVoicesConfig = Record<string, CastVoiceOverride>;

/**
 * Native Bangladeshi Bengali Voice Library presets (Creator tier direct TTS + rural low-stability cadence).
 * Custom varied voices in `app-data/voice-library/registry.json` are merged dynamically at runtime.
 */
export const VOICE_PRESETS: Record<string, VoicePreset> = {
  // Generic story & rural role tags
  narrator: { voiceId: "uzKg9QGzIsqjJiqLrni8", stability: 0.34, similarityBoost: 0.8, gender: "male", ageGroup: "young" },
  deep: { voiceId: "1gJHvMP90IkZlbDryGoh", stability: 0.32, similarityBoost: 0.8, gender: "male", ageGroup: "middle" },
  elder: { voiceId: "EkVSmDPJZfKHtNIhLIkI", stability: 0.3, similarityBoost: 0.82, pitchFactor: 0.96, speed: 0.95, gender: "male", ageGroup: "elder" },
  male: { voiceId: "pQGRPxzOWSYYd5hldquE", stability: 0.28, similarityBoost: 0.82, gender: "male", ageGroup: "middle" },
  young: { voiceId: "iuABfyf7pRoBzuPqzUCt", stability: 0.22, similarityBoost: 0.82, pitchFactor: 1.05, gender: "male", ageGroup: "young" },
  female: { voiceId: "4udwfiaoVe3bALBpYCxX", stability: 0.32, similarityBoost: 0.8, gender: "female", ageGroup: "middle" },
  young_female: { voiceId: "8e81Dm4CldjBZSlArGoT", stability: 0.28, similarityBoost: 0.8, pitchFactor: 1.02, gender: "female", ageGroup: "young" },
  middle_female: { voiceId: "4udwfiaoVe3bALBpYCxX", stability: 0.32, similarityBoost: 0.8, pitchFactor: 0.98, speed: 0.97, gender: "female", ageGroup: "middle" },
  mother: { voiceId: "4udwfiaoVe3bALBpYCxX", stability: 0.32, similarityBoost: 0.8, pitchFactor: 0.98, speed: 0.97, gender: "female", ageGroup: "middle" },
  elder_female: { voiceId: "DCOSBwCoQcrLth8OVv5v", stability: 0.3, similarityBoost: 0.8, pitchFactor: 0.96, speed: 0.92, gender: "female", ageGroup: "elder" },
  dadi: { voiceId: "DCOSBwCoQcrLth8OVv5v", stability: 0.3, similarityBoost: 0.8, pitchFactor: 0.95, speed: 0.91, gender: "female", ageGroup: "elder" },
  nani: { voiceId: "DCOSBwCoQcrLth8OVv5v", stability: 0.3, similarityBoost: 0.8, pitchFactor: 0.95, speed: 0.91, gender: "female", ageGroup: "elder" },
  old_woman: { voiceId: "DCOSBwCoQcrLth8OVv5v", stability: 0.3, similarityBoost: 0.8, pitchFactor: 0.95, speed: 0.91, gender: "female", ageGroup: "elder" },
  ghost: { voiceId: "DCOSBwCoQcrLth8OVv5v", stability: 0.26, similarityBoost: 0.8, gender: "female", ageGroup: "elder" },
  villain: { voiceId: "VizHiwkPO7hXc967v4tE", stability: 0.24, similarityBoost: 0.82, pitchFactor: 0.93, gender: "male", ageGroup: "middle" },

  // Rural comedy archetypes
  kalam: { voiceId: "pQGRPxzOWSYYd5hldquE", stability: 0.28, similarityBoost: 0.82, gender: "male", ageGroup: "middle" },
  habul: { voiceId: "iuABfyf7pRoBzuPqzUCt", stability: 0.22, similarityBoost: 0.82, pitchFactor: 1.05, gender: "male", ageGroup: "young" },
  rohim: { voiceId: "EkVSmDPJZfKHtNIhLIkI", stability: 0.3, similarityBoost: 0.82, pitchFactor: 0.96, gender: "male", ageGroup: "elder" },
  matobbor: { voiceId: "VizHiwkPO7hXc967v4tE", stability: 0.24, similarityBoost: 0.82, pitchFactor: 0.93, gender: "male", ageGroup: "middle" },
  barek: { voiceId: "5QAN7gENd9yBd9RhMZSW", stability: 0.25, similarityBoost: 0.82, pitchFactor: 1.03, gender: "male", ageGroup: "young" },
  mokhles: { voiceId: "1gJHvMP90IkZlbDryGoh", stability: 0.3, similarityBoost: 0.8, gender: "male", ageGroup: "middle" },
  tomiz: { voiceId: "FhOnCtjmaAIRIS1Dg2bk", stability: 0.26, similarityBoost: 0.82, pitchFactor: 0.98, gender: "male", ageGroup: "middle" },
  dokandar: { voiceId: "TLwE1OYUyTSnmOedYDK5", stability: 0.26, similarityBoost: 0.82, gender: "male", ageGroup: "middle" },

  // Montu Mia series character presets
  habib: { voiceId: "VizHiwkPO7hXc967v4tE", stability: 0.26, similarityBoost: 0.82, pitchFactor: 0.95, gender: "male", ageGroup: "middle" },
  kashem: { voiceId: "5QAN7gENd9yBd9RhMZSW", stability: 0.25, similarityBoost: 0.82, pitchFactor: 1.03, gender: "male", ageGroup: "young" },
  montu: { voiceId: "pQGRPxzOWSYYd5hldquE", stability: 0.28, similarityBoost: 0.82, gender: "male", ageGroup: "middle" },
  bablu: { voiceId: "iuABfyf7pRoBzuPqzUCt", stability: 0.22, similarityBoost: 0.82, pitchFactor: 1.05, gender: "male", ageGroup: "young" },
  master: { voiceId: "1gJHvMP90IkZlbDryGoh", stability: 0.3, similarityBoost: 0.8, gender: "male", ageGroup: "middle" },
  dadu: { voiceId: "EkVSmDPJZfKHtNIhLIkI", stability: 0.3, similarityBoost: 0.82, pitchFactor: 0.96, gender: "male", ageGroup: "elder" },
  nitai: { voiceId: "FhOnCtjmaAIRIS1Dg2bk", stability: 0.28, similarityBoost: 0.82, gender: "male", ageGroup: "middle" },
  rokeya: { voiceId: "4udwfiaoVe3bALBpYCxX", stability: 0.32, similarityBoost: 0.8, gender: "female", ageGroup: "middle" },
  morjina: { voiceId: "17xaa7Tct3jRPmp2KQ4S", stability: 0.28, similarityBoost: 0.8, gender: "female", ageGroup: "middle" },
  nupur: { voiceId: "8e81Dm4CldjBZSlArGoT", stability: 0.28, similarityBoost: 0.8, gender: "female", ageGroup: "young" },
  shapla: { voiceId: "bAflOx3qWJ0dSskWpOUH", stability: 0.32, similarityBoost: 0.8, gender: "female", ageGroup: "young" },

  // Project 8 cast presets
  sabbir_narrator: { voiceId: "7PQ3ZU3VrV7ztRHM5ME7", stability: 0.3, similarityBoost: 0.8, gender: "male", ageGroup: "young" },
  malek: { voiceId: "vK5SRcN4hEqPNzagajAj", stability: 0.32, similarityBoost: 0.82, pitchFactor: 0.94, gender: "male", ageGroup: "elder" },
  ratan: { voiceId: "OHhJ32z5ulznaiTfV1cI", stability: 0.24, similarityBoost: 0.82, pitchFactor: 1.03, gender: "male", ageGroup: "young" },
  gafur: { voiceId: "AQwO9VJtoBgYu6lkncCV", stability: 0.22, similarityBoost: 0.82, pitchFactor: 0.92, gender: "male", ageGroup: "middle" },
  jalil: { voiceId: "wdOupkMhLKfKabCThYZQ", stability: 0.24, similarityBoost: 0.82, pitchFactor: 0.96, gender: "male", ageGroup: "middle" },
  nuru: { voiceId: "AyRPttdqoCVGu6Ae3lPx", stability: 0.23, similarityBoost: 0.82, pitchFactor: 0.92, gender: "male", ageGroup: "middle" },
  bystander: { voiceId: "43eZeUNnv7baPqgMdKGX", stability: 0.24, similarityBoost: 0.82, pitchFactor: 1.02, gender: "male", ageGroup: "young" },
  guard: { voiceId: "Y0DTMFMqjPiMkJOpZ7Rq", stability: 0.28, similarityBoost: 0.8, pitchFactor: 0.95, gender: "male", ageGroup: "young" },
};

export const ENGLISH_VOICE_PRESETS: Record<string, VoicePreset> = {
  narrator: { voiceId: "JBFqnCBsd6RMkjVDRZzb", stability: 0.45, similarityBoost: 0.78, gender: "male" },
  deep: { voiceId: "nPczCjzI2devNBz1zQrb", stability: 0.45, similarityBoost: 0.78, gender: "male" },
  elder: { voiceId: "pqHfZKP75CvOlQylNhV4", stability: 0.55, similarityBoost: 0.78, gender: "male", ageGroup: "elder" },
  male: { voiceId: "TX3LPaxmHKxFdv7VOQHJ", stability: 0.4, similarityBoost: 0.75, gender: "male" },
  young: { voiceId: "bIHbv24MWmeRgasZH58o", stability: 0.34, similarityBoost: 0.76, gender: "male", ageGroup: "young" },
  female: { voiceId: "EXAVITQu4vr4xnSDxMaL", stability: 0.45, similarityBoost: 0.78, gender: "female" },
  elder_female: { voiceId: "EXAVITQu4vr4xnSDxMaL", stability: 0.48, similarityBoost: 0.78, pitchFactor: 0.93, speed: 0.92, gender: "female", ageGroup: "elder" },
  ghost: { voiceId: "pFZP5JQG7iQjIQuC4Bku", stability: 0.35, similarityBoost: 0.8, gender: "female" },
  villain: { voiceId: "N2lVS1w4EtoT3dr4eOWO", stability: 0.35, similarityBoost: 0.78, gender: "male" },
};

interface EmotionDelta {
  speedDelta: number;
  stabilityDelta: number;
  styleDelta: number;
}

export const EMOTION_DYNAMICS: Record<string, EmotionDelta> = {
  panicking: { speedDelta: 0.08, stabilityDelta: -0.09, styleDelta: 0.16 },
  urgent: { speedDelta: 0.07, stabilityDelta: -0.07, styleDelta: 0.14 },
  fearful: { speedDelta: 0.05, stabilityDelta: -0.08, styleDelta: 0.14 },
  shouts: { speedDelta: 0.05, stabilityDelta: -0.08, styleDelta: 0.2 },
  angry: { speedDelta: 0.04, stabilityDelta: -0.08, styleDelta: 0.18 },
  shocked: { speedDelta: 0.04, stabilityDelta: -0.07, styleDelta: 0.15 },
  excited: { speedDelta: 0.06, stabilityDelta: -0.06, styleDelta: 0.14 },
  joyful: { speedDelta: 0.04, stabilityDelta: -0.05, styleDelta: 0.12 },
  laughs: { speedDelta: 0.04, stabilityDelta: -0.06, styleDelta: 0.12 },
  chuckles: { speedDelta: 0.02, stabilityDelta: -0.04, styleDelta: 0.1 },
  amused: { speedDelta: 0.01, stabilityDelta: -0.04, styleDelta: 0.1 },
  sarcastic: { speedDelta: 0.0, stabilityDelta: -0.05, styleDelta: 0.15 },
  scoffs: { speedDelta: 0.01, stabilityDelta: -0.05, styleDelta: 0.14 },
  hesitates: { speedDelta: -0.06, stabilityDelta: -0.04, styleDelta: 0.08 },
  groans: { speedDelta: -0.05, stabilityDelta: -0.05, styleDelta: 0.1 },
  whispers: { speedDelta: -0.08, stabilityDelta: 0.02, styleDelta: -0.02 },
  softly: { speedDelta: -0.06, stabilityDelta: 0.03, styleDelta: -0.02 },
  tender: { speedDelta: -0.07, stabilityDelta: 0.03, styleDelta: 0.04 },
  warm: { speedDelta: -0.03, stabilityDelta: 0.02, styleDelta: 0.05 },
  sad: { speedDelta: -0.08, stabilityDelta: -0.05, styleDelta: 0.1 },
  crying: { speedDelta: -0.1, stabilityDelta: -0.08, styleDelta: 0.14 },
  sighs: { speedDelta: -0.06, stabilityDelta: -0.02, styleDelta: 0.06 },
  weak: { speedDelta: -0.11, stabilityDelta: -0.03, styleDelta: 0.06 },
  dramatic: { speedDelta: -0.04, stabilityDelta: -0.04, styleDelta: 0.15 },
  calm: { speedDelta: -0.02, stabilityDelta: 0.05, styleDelta: -0.02 },
};

export interface ScriptLine {
  index: number;
  speaker: string;
  ttsText: string;
  cleanText: string;
  emotions: string[];
  stabilityOverride?: number;
  speedOverride?: number;
  styleOverride?: number;
  pauseAfterSec: number;
  explicitPause: boolean;
}

export interface ResolvedLineVoiceSettings {
  stability: number;
  similarityBoost: number;
  style: number;
  speed: number;
  useSpeakerBoost: boolean;
}

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

function clamp(val: number, min: number, max: number): number {
  return Number(Math.min(max, Math.max(min, val)).toFixed(3));
}

export function readScriptLines(
  projectDir: string
): { lines: ScriptLine[]; leadingPauseSec: number } {
  const rawLines = readRawScriptLines(projectDir);
  const parsed: ScriptLine[] = [];
  let leadingPauseSec = 0;

  for (const rawLine of rawLines) {
    // Skip scene stage headers like "[Scene 2 — ...]"
    if (/^\[scene\b/i.test(rawLine)) continue;
    const customPause = extractPauseSeconds(rawLine);
    const line = stripInlineVisualTags(
      stripInlinePauseTags(stripInlineBgmTags(stripInlineSfxTags(rawLine)))
    );
    if (!line) {
      if (customPause !== undefined) {
        if (parsed.length > 0) {
          const prev = parsed[parsed.length - 1];
          prev.pauseAfterSec = Number((prev.pauseAfterSec + customPause).toFixed(3));
          prev.explicitPause = true;
        } else {
          leadingPauseSec = Number((leadingPauseSec + customPause).toFixed(3));
        }
      }
      continue;
    }

    const tagMatch = line.match(/^\[([a-zA-Z0-9_-]+)\]\s*(.+)$/);
    const speaker = tagMatch ? tagMatch[1].toLowerCase() : "narrator";
    const bodyRaw = (tagMatch ? tagMatch[2] : line).trim();
    const controls = parseLineAudioControls(bodyRaw);
    if (!controls.ttsText || !controls.cleanText) continue;

    parsed.push({
      index: parsed.length,
      speaker,
      ttsText: controls.ttsText,
      cleanText: controls.cleanText,
      emotions: controls.emotions,
      stabilityOverride: controls.stabilityOverride,
      speedOverride: controls.speedOverride,
      styleOverride: controls.styleOverride,
      pauseAfterSec: customPause ?? 0.35,
      explicitPause: customPause !== undefined,
    });
  }
  return { lines: parsed, leadingPauseSec };
}

export function buildUnifiedPresetMap(
  languageCode: string,
  projectDir: string
): Record<string, VoicePreset> {
  const baseMap = languageCode === "en" ? ENGLISH_VOICE_PRESETS : VOICE_PRESETS;
  const presetMap: Record<string, VoicePreset> = { ...baseMap };

  if (languageCode !== "en") {
    const customReg = loadVoiceLibraryRegistry();
    for (const entry of Object.values(customReg.voices)) {
      if (entry.elevenLabsVoiceId === "LOCAL_ONLY") continue;
      presetMap[entry.slug] = {
        voiceId: entry.elevenLabsVoiceId,
        stability: entry.ttsDefaults.stability,
        similarityBoost: entry.ttsDefaults.similarityBoost,
        style: entry.ttsDefaults.style,
        speed: entry.ttsDefaults.speed,
        useSpeakerBoost: entry.ttsDefaults.useSpeakerBoost,
        gender: entry.gender,
        ageGroup: entry.ageGroup,
        variation: entry.baseVoiceSlug ? entry.variation : undefined,
      };
    }
  }

  // Merge per-project `cast-voices.json` overrides with strict gender verification
  const castPath = path.join(projectDir, "cast-voices.json");
  if (existsSync(castPath)) {
    const castCfg = JSON.parse(readFileSync(castPath, "utf-8")) as CastVoicesConfig;
    for (const [rawKey, override] of Object.entries(castCfg)) {
      const key = rawKey.toLowerCase();
      const basePreset = override.voicePreset
        ? presetMap[override.voicePreset.toLowerCase()]
        : presetMap[key];

      if (override.voicePreset && !basePreset && !override.voiceId) {
        throw new Error(
          `cast-voices.json: speaker '${key}' references unknown voicePreset '${override.voicePreset}'.`
        );
      }
      if (
        basePreset?.gender &&
        override.gender &&
        basePreset.gender !== override.gender
      ) {
        throw new Error(
          `cast-voices.json gender mismatch for '${key}': declared '${override.gender}' but preset '${override.voicePreset ?? key}' is '${basePreset.gender}'.`
        );
      }

      const voiceId = override.voiceId ?? basePreset?.voiceId;
      if (!voiceId) {
        throw new Error(
          `cast-voices.json: speaker '${key}' must specify a valid 'voicePreset' or 'voiceId'.`
        );
      }

      const hasCustomAcoustic =
        override.pitchFactor !== undefined ||
        override.formantFactor !== undefined ||
        override.eqProfile !== undefined;

      presetMap[key] = {
        voiceId,
        stability: override.stability ?? basePreset?.stability ?? 0.3,
        similarityBoost: override.similarityBoost ?? basePreset?.similarityBoost ?? 0.8,
        style: override.style ?? basePreset?.style ?? 0.14,
        speed: override.speed ?? basePreset?.speed ?? 1.0,
        useSpeakerBoost: basePreset?.useSpeakerBoost ?? true,
        gender: override.gender ?? basePreset?.gender,
        ageGroup: override.ageGroup ?? basePreset?.ageGroup,
        pitchFactor: hasCustomAcoustic
          ? undefined
          : (override.pitchFactor ?? basePreset?.pitchFactor),
        variation: hasCustomAcoustic
          ? {
              pitchFactor: override.pitchFactor ?? basePreset?.variation?.pitchFactor ?? 1.0,
              formantFactor: override.formantFactor ?? basePreset?.variation?.formantFactor ?? 1.0,
              tempoFactor: 1.0,
              eqProfile: override.eqProfile ?? basePreset?.variation?.eqProfile ?? "neutral",
            }
          : basePreset?.variation,
      };
    }
  }

  return presetMap;
}

export function resolveLineVoiceSettings(
  preset: VoicePreset,
  line: ScriptLine
): ResolvedLineVoiceSettings {
  let stability = preset.stability;
  let style = preset.style ?? 0.14;
  let speed = preset.speed ?? 1.0;

  for (const emo of line.emotions) {
    const delta = EMOTION_DYNAMICS[emo];
    if (!delta) continue;
    stability += delta.stabilityDelta;
    style += delta.styleDelta;
    speed += delta.speedDelta;
  }

  // Punctuation micro-pacing when no explicit speed override is set
  if (line.speedOverride === undefined && line.emotions.length === 0) {
    if (/[!]{1,}|—!$/.test(line.cleanText)) {
      speed += 0.03;
      style += 0.06;
    } else if (/\.{3}|…/.test(line.cleanText)) {
      speed -= 0.04;
    }
  }

  return {
    stability: line.stabilityOverride ?? clamp(stability, 0.14, 0.85),
    similarityBoost: clamp(preset.similarityBoost, 0.3, 0.98),
    style: line.styleOverride ?? clamp(style, 0.0, 0.65),
    speed: line.speedOverride ?? clamp(speed, 0.75, 1.18),
    useSpeakerBoost: preset.useSpeakerBoost ?? true,
  };
}

function getAudioDuration(ffmpeg: string, filePath: string): number {
  const res = spawnSync(ffmpeg, ["-i", filePath], { encoding: "utf-8" });
  const output = `${res.stdout ?? ""}\n${res.stderr ?? ""}`;
  const m = output.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!m) return 1.0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

function makeLineHash(
  preset: VoicePreset,
  line: ScriptLine,
  settings: ResolvedLineVoiceSettings,
  languageCode: string
): string {
  return createHash("sha1")
    .update(
      JSON.stringify({
        voiceId: preset.voiceId,
        ttsText: line.ttsText,
        languageCode,
        settings,
        pitchFactor: preset.pitchFactor ?? 1,
        variation: preset.variation ?? null,
      })
    )
    .digest("hex")
    .slice(0, 12);
}

function buildLinePostFilterChain(preset: VoicePreset): string {
  const parts: string[] = [];
  if (preset.variation) {
    // Line variation filter without loudnorm yet; we apply single broadcast polish at end
    const v = preset.variation;
    const f = v.formantFactor;
    const p = v.pitchFactor;
    const t = v.tempoFactor;
    if (Math.abs(f - 1) > 0.002) {
      const rate = Math.round(44100 * f);
      const compPitch = Number((p / f).toFixed(4));
      const compTempo = Number((t / f).toFixed(4));
      parts.push(
        "aresample=44100",
        `asetrate=${rate}`,
        `rubberband=pitch=${compPitch}:tempo=${compTempo}:formant=preserved`,
        "aresample=44100"
      );
    } else if (Math.abs(p - 1) > 0.002 || Math.abs(t - 1) > 0.002) {
      parts.push(`rubberband=pitch=${p}:tempo=${t}:formant=preserved`);
    }
    const eqOnly = buildVariationFilterChain(
      { pitchFactor: 1, formantFactor: 1, tempoFactor: 1, eqProfile: v.eqProfile },
      false
    ).replace(/,loudnorm=.*$/, "");
    if (eqOnly) parts.push(eqOnly);
  } else if (preset.pitchFactor && preset.pitchFactor !== 1.0) {
    const rate = Math.round(44100 * preset.pitchFactor);
    const tempo = (1 / preset.pitchFactor).toFixed(4);
    parts.push(`aresample=44100,asetrate=${rate},atempo=${tempo},aresample=44100`);
  }

  parts.push(
    "highpass=f=78",
    "acompressor=threshold=-20dB:ratio=2.2:attack=10:release=120",
    "loudnorm=I=-16:TP=-1.5:LRA=10"
  );
  return parts.join(",");
}

async function generateCastStems(opts: {
  projectDir: string;
  lines: ScriptLine[];
  presetMap: Record<string, VoicePreset>;
  languageCode: string;
  force: boolean;
  forceSpeaker?: string;
  allowFallback: boolean;
}) {
  const {
    projectDir,
    lines,
    presetMap,
    languageCode,
    force,
    forceSpeaker,
    allowFallback,
  } = opts;

  // Validate all speakers upfront before spending API credits
  const unknownSpeakers = Array.from(
    new Set(lines.map((l) => l.speaker).filter((s) => !presetMap[s]))
  );
  if (unknownSpeakers.length > 0 && !allowFallback) {
    throw new Error(
      `Unmapped speaker tag(s): [${unknownSpeakers.join(", ")}]. Map them in app-data/${path.basename(projectDir)}/cast-voices.json or voice-library/registry.json (never silently falling back to narrator).`
    );
  }

  const voicesRoot = path.join(projectDir, "voices");
  mkdirSync(voicesRoot, { recursive: true });
  const ffmpeg = getFfmpegPath();
  const client = new ElevenLabsClient();

  const findNeighborText = (idx: number, dir: -1 | 1): string | undefined => {
    const speaker = lines[idx].speaker;
    for (let step = 1; step <= 3; step++) {
      const j = idx + dir * step;
      if (j < 0 || j >= lines.length) break;
      if (lines[j].speaker === speaker) return lines[j].ttsText;
    }
    return undefined;
  };

  const speakerFiles = new Map<string, string[]>();
  const speakerStats = new Map<
    string,
    {
      gender: string;
      ageGroup: string;
      voiceId: string;
      lineCount: number;
      totalSpeechSec: number;
      emotions: Set<string>;
    }
  >();

  for (const line of lines) {
    const preset = presetMap[line.speaker] ?? presetMap.narrator;
    const settings = resolveLineVoiceSettings(preset, line);
    const speakerDir = path.join(voicesRoot, line.speaker);
    mkdirSync(speakerDir, { recursive: true });

    const stemName = `line-${String(line.index).padStart(3, "0")}`;
    const linePath = path.join(speakerDir, `${stemName}.mp3`);
    const metaPath = path.join(speakerDir, `${stemName}.meta.json`);
    const rawLinePath = path.join(speakerDir, `${stemName}-raw.mp3`);
    const hash = makeLineHash(preset, line, settings, languageCode);

    const shouldRegen =
      force ||
      forceSpeaker === line.speaker ||
      !existsSync(linePath) ||
      !existsSync(metaPath) ||
      (() => {
        try {
          const meta = JSON.parse(readFileSync(metaPath, "utf-8")) as { hash?: string };
          return meta.hash !== hash;
        } catch {
          return true;
        }
      })();

    if (shouldRegen) {
      const prev = findNeighborText(line.index, -1);
      const next = findNeighborText(line.index, 1);
      const emoNote = line.emotions.length > 0 ? ` [${line.emotions.join(",")}]` : "";
      console.log(
        `[Stage 1 | ${line.index + 1}/${lines.length}] (${line.speaker}${emoNote} spd=${settings.speed} stab=${settings.stability} sty=${settings.style}) ${line.cleanText.slice(0, 42)}...`
      );

      const audio = await client.textToSpeech.convert(preset.voiceId, {
        text: line.ttsText,
        modelId: "eleven_v4",
        languageCode,
        outputFormat: "mp3_44100_192",
        voiceSettings: {
          stability: settings.stability,
          similarityBoost: settings.similarityBoost,
          style: settings.style,
          speed: settings.speed,
          useSpeakerBoost: settings.useSpeakerBoost,
        },
        ...(prev ? { previousText: prev } : {}),
        ...(next ? { nextText: next } : {}),
      });

      await saveStreamToFile(audio, rawLinePath);
      const af = buildLinePostFilterChain(preset);
      execFileSync(
        ffmpeg,
        [
          "-y",
          "-i",
          rawLinePath,
          "-af",
          af,
          "-ar",
          "44100",
          "-ac",
          "2",
          "-acodec",
          "libmp3lame",
          "-ab",
          "192k",
          linePath,
        ],
        { stdio: "ignore" }
      );
      rmSync(rawLinePath, { force: true });
      const dur = getAudioDuration(ffmpeg, linePath);
      writeFileSync(
        metaPath,
        JSON.stringify({ hash, durationSec: Number(dur.toFixed(3)), settings }, null, 2),
        "utf-8"
      );
    } else {
      console.log(`[Stage 1 | ${line.index + 1}/${lines.length}] (${line.speaker}) cached.`);
    }

    const dur = getAudioDuration(ffmpeg, linePath);
    if (!speakerFiles.has(line.speaker)) speakerFiles.set(line.speaker, []);
    speakerFiles.get(line.speaker)!.push(linePath);

    if (!speakerStats.has(line.speaker)) {
      speakerStats.set(line.speaker, {
        gender: preset.gender ?? "unknown",
        ageGroup: preset.ageGroup ?? "adult",
        voiceId: preset.voiceId,
        lineCount: 0,
        totalSpeechSec: 0,
        emotions: new Set<string>(),
      });
    }
    const st = speakerStats.get(line.speaker)!;
    st.lineCount += 1;
    st.totalSpeechSec = Number((st.totalSpeechSec + dur).toFixed(3));
    for (const e of line.emotions) st.emotions.add(e);
  }

  // Create per-character audition reel (`voices/<speaker>-all.mp3`)
  const gapPath = path.join(voicesRoot, ".gap-035.mp3");
  execFileSync(
    ffmpeg,
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "anullsrc=r=44100:cl=stereo",
      "-t",
      "0.35",
      "-acodec",
      "libmp3lame",
      "-ab",
      "192k",
      gapPath,
    ],
    { stdio: "ignore" }
  );

  for (const [speaker, files] of speakerFiles.entries()) {
    const reelList = path.join(voicesRoot, `.${speaker}-concat.txt`);
    const linesList: string[] = [];
    files.forEach((f, idx) => {
      linesList.push(`file '${f.replace(/\\/g, "/")}'`);
      if (idx < files.length - 1) {
        linesList.push(`file '${gapPath.replace(/\\/g, "/")}'`);
      }
    });
    writeFileSync(reelList, linesList.join("\n"), "utf-8");
    const reelOut = path.join(voicesRoot, `${speaker}-all.mp3`);
    execFileSync(
      ffmpeg,
      ["-y", "-f", "concat", "-safe", "0", "-i", reelList, "-acodec", "libmp3lame", "-ab", "192k", reelOut],
      { stdio: "ignore" }
    );
    rmSync(reelList, { force: true });
  }
  rmSync(gapPath, { force: true });

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalLines: lines.length,
    characters: Object.fromEntries(
      Array.from(speakerStats.entries()).map(([sp, st]) => [
        sp,
        {
          gender: st.gender,
          ageGroup: st.ageGroup,
          voiceId: st.voiceId,
          lineCount: st.lineCount,
          totalSpeechSec: st.totalSpeechSec,
          emotions: Array.from(st.emotions),
          auditionReel: `voices/${sp}-all.mp3`,
        },
      ])
    ),
  };
  writeFileSync(
    path.join(voicesRoot, "cast-manifest.json"),
    JSON.stringify(manifest, null, 2),
    "utf-8"
  );
  console.log(`Stage 1 complete: per-character voiceovers ready in ${voicesRoot}`);
}

function assembleFullStoryVoiceover(opts: {
  projectDir: string;
  lines: ScriptLine[];
  leadingPauseSec: number;
  outMp3: string;
}) {
  const { projectDir, lines, leadingPauseSec, outMp3 } = opts;
  const voicesRoot = path.join(projectDir, "voices");
  const tmpDir = path.join(projectDir, ".tts-tmp");
  mkdirSync(tmpDir, { recursive: true });
  const ffmpeg = getFfmpegPath();

  const concatInputs: string[] = [];
  const segments: Array<{ speaker: string; text: string; startSec: number; endSec: number }> = [];
  let cursorSec = 0;

  if (leadingPauseSec > 0) {
    const leadSilPath = path.join(tmpDir, "sil-lead.mp3");
    execFileSync(
      ffmpeg,
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "anullsrc=r=44100:cl=stereo",
        "-t",
        String(leadingPauseSec),
        "-acodec",
        "libmp3lame",
        "-ab",
        "192k",
        leadSilPath,
      ],
      { stdio: "ignore" }
    );
    concatInputs.push(leadSilPath);
    cursorSec += leadingPauseSec;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const linePath = path.join(
      voicesRoot,
      line.speaker,
      `line-${String(line.index).padStart(3, "0")}.mp3`
    );
    if (!existsSync(linePath)) {
      throw new Error(
        `Missing Stage-1 stem: ${linePath}. Run '--stage cast' first before '--stage assemble'.`
      );
    }

    const dur = getAudioDuration(ffmpeg, linePath);
    segments.push({
      speaker: line.speaker,
      text: line.cleanText,
      startSec: Number(cursorSec.toFixed(3)),
      endSec: Number((cursorSec + dur).toFixed(3)),
    });
    concatInputs.push(linePath);
    cursorSec += dur;

    const pauseSec = line.explicitPause
      ? line.pauseAfterSec
      : i + 1 < lines.length && lines[i + 1].speaker !== line.speaker
        ? 0.5
        : line.pauseAfterSec;

    if (i < lines.length - 1) {
      const silPath = path.join(tmpDir, `sil-${String(i).padStart(3, "0")}.mp3`);
      execFileSync(
        ffmpeg,
        [
          "-y",
          "-f",
          "lavfi",
          "-i",
          "anullsrc=r=44100:cl=stereo",
          "-t",
          String(pauseSec),
          "-acodec",
          "libmp3lame",
          "-ab",
          "192k",
          silPath,
        ],
        { stdio: "ignore" }
      );
      concatInputs.push(silPath);
      cursorSec += pauseSec;
    }
  }

  const listFile = path.join(tmpDir, "concat.txt");
  writeFileSync(
    listFile,
    concatInputs.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"),
    "utf-8"
  );

  const rawJoined = path.join(tmpDir, "voiceover-joined.mp3");
  execFileSync(
    ffmpeg,
    ["-y", "-f", "concat", "-safe", "0", "-i", listFile, "-acodec", "libmp3lame", "-ab", "192k", rawJoined],
    { stdio: "ignore" }
  );

  // Final Cinematic Broadcast Mastering Pass
  console.log("Stage 2: Mastering full story voiceover (-16 LUFS cinematic clarity)...");
  execFileSync(
    ffmpeg,
    [
      "-y",
      "-i",
      rawJoined,
      "-af",
      "highpass=f=75,equalizer=f=200:t=q:w=1.1:g=1.2,equalizer=f=3200:t=q:w=1.4:g=1.0,acompressor=threshold=-18dB:ratio=2:attack=10:release=120,loudnorm=I=-16:TP=-1.5:LRA=11",
      "-ar",
      "44100",
      "-ac",
      "2",
      "-acodec",
      "libmp3lame",
      "-ab",
      "192k",
      outMp3,
    ],
    { stdio: "inherit" }
  );

  writeFileSync(
    path.join(projectDir, "voice-segments.json"),
    JSON.stringify({ totalDurationSec: Number(cursorSec.toFixed(3)), segments }, null, 2),
    "utf-8"
  );

  rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Stage 2 complete: ${outMp3} (${cursorSec.toFixed(2)}s) + voice-segments.json`);
}

async function main() {
  const positionalProject = process.argv.slice(2).find((a) => !a.startsWith("-"));
  const projectName = parseArg("--project") ?? positionalProject;
  if (!projectName) {
    throw new Error(
      "Usage: npm run generate-voice -- <project-id> [--lang bn|en] [--stage cast|assemble|all] [--force] [--force-speaker <id>] [--dry-run]"
    );
  }
  const rawLang = parseArg("--lang") ?? "bn";
  const languageCode = rawLang === "ben" ? "bn" : rawLang === "eng" ? "en" : rawLang;
  const stage = (parseArg("--stage") ?? "all") as "cast" | "assemble" | "all";
  const force = process.argv.includes("--force");
  const dryRun = process.argv.includes("--dry-run");
  const allowFallback = process.argv.includes("--allow-fallback");
  const forceSpeaker = parseArg("--force-speaker")?.toLowerCase();

  const projectDir = path.join(ROOT, "app-data", projectName);
  if (!existsSync(projectDir)) {
    throw new Error(`Project directory not found: ${projectDir}`);
  }

  const outMp3 = path.join(projectDir, "voiceover.mp3");
  if (stage !== "cast" && existsSync(outMp3) && !force && stage === "all" && !dryRun) {
    console.log(`${outMp3} already exists. Pass --force to regenerate.`);
    return;
  }

  const { lines, leadingPauseSec } = readScriptLines(projectDir);
  if (lines.length === 0) {
    throw new Error(`No spoken lines found in ${projectDir}`);
  }

  const presetMap = buildUnifiedPresetMap(languageCode, projectDir);

  if (dryRun) {
    const speakers = new Map<string, number>();
    for (const l of lines) {
      const p = presetMap[l.speaker];
      if (!p && !allowFallback) {
        throw new Error(`Unmapped speaker '${l.speaker}' in ${projectName}`);
      }
      speakers.set(l.speaker, (speakers.get(l.speaker) ?? 0) + 1);
    }
    console.log(`[DRY-RUN] ${projectName}: ${lines.length} lines, ${speakers.size} speakers:`);
    for (const [sp, count] of speakers.entries()) {
      const p = presetMap[sp] ?? presetMap.narrator;
      console.log(
        `  - ${sp}: ${count} lines | voice=${p.voiceId} (${p.gender ?? "?"}/${p.ageGroup ?? "?"}) | base speed=${p.speed ?? 1}, stab=${p.stability}`
      );
    }
    lines.slice(0, 8).forEach((l) => {
      const p = presetMap[l.speaker] ?? presetMap.narrator;
      const s = resolveLineVoiceSettings(p, l);
      console.log(
        `    line ${l.index}: (${l.speaker}) emotions=[${l.emotions.join(",")}] -> speed=${s.speed}, stab=${s.stability}, style=${s.style}`
      );
    });
    return;
  }

  if (stage === "cast" || stage === "all") {
    if (!process.env.ELEVENLABS_API_KEY) {
      throw new Error("ELEVENLABS_API_KEY is missing from environment (.env)");
    }
    await generateCastStems({
      projectDir,
      lines,
      presetMap,
      languageCode,
      force,
      forceSpeaker,
      allowFallback,
    });
  }

  if (stage === "assemble" || stage === "all") {
    assembleFullStoryVoiceover({
      projectDir,
      lines,
      leadingPauseSec,
      outMp3,
    });
  }
}

const isDirectRun =
  process.argv[1] && path.basename(process.argv[1]).startsWith("generate-voice");
if (isDirectRun) {
  main().catch((err) => {
    console.error("generate-voice failed:", err);
    process.exit(1);
  });
}
