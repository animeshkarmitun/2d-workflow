import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "fs";
import { execFileSync, spawnSync } from "child_process";
import path from "path";
import { getFfmpegPath } from "./lib/ffmpeg";
import { saveStreamToFile } from "./lib/audio-utils";
import {
  extractPauseSeconds,
  readRawScriptLines,
  stripAudioDeliveryTags,
  stripInlinePauseTags,
  stripInlineSfxTags,
} from "./lib/script-parser";

const ROOT = process.cwd();

export interface VoicePreset {
  voiceId: string;
  stability: number;
  similarityBoost: number;
  /** Subtle pitch shift ratio without tempo change (e.g. 1.05 brighter youth, 0.93 heavy elder/chief) */
  pitchFactor?: number;
}

/**
 * Native Bangladeshi Bengali Voice Library presets (Creator tier direct TTS + rural low-stability cadence).
 * Used by default whenever `--lang bn` (the studio standard for rural/story Bangla).
 */
export const VOICE_PRESETS: Record<string, VoicePreset> = {
  // Generic story & rural role tags
  narrator: { voiceId: "uzKg9QGzIsqjJiqLrni8", stability: 0.32, similarityBoost: 0.8 }, // Towhidul - Village dialect narrator
  deep: { voiceId: "1gJHvMP90IkZlbDryGoh", stability: 0.3, similarityBoost: 0.8 }, // Imran - Clear & Measured deep male
  elder: { voiceId: "EkVSmDPJZfKHtNIhLIkI", stability: 0.3, similarityBoost: 0.82, pitchFactor: 0.96 }, // Nayeem - Gritty elder
  male: { voiceId: "pQGRPxzOWSYYd5hldquE", stability: 0.28, similarityBoost: 0.82 }, // Kupjoler Manush - Rural Desi Storyteller
  young: { voiceId: "iuABfyf7pRoBzuPqzUCt", stability: 0.22, similarityBoost: 0.82, pitchFactor: 1.05 }, // Binod - Energetic youth
  female: { voiceId: "4udwfiaoVe3bALBpYCxX", stability: 0.32, similarityBoost: 0.8 }, // Farzana - Gentle & Expressive
  ghost: { voiceId: "DCOSBwCoQcrLth8OVv5v", stability: 0.26, similarityBoost: 0.8 }, // Jahanara - Crafty & Wry elder female
  villain: { voiceId: "VizHiwkPO7hXc967v4tE", stability: 0.24, similarityBoost: 0.82, pitchFactor: 0.93 }, // Rakib - Deep authoritative

  // Rural comedy archetypes (reusable across any rural Bangla project)
  kalam: { voiceId: "pQGRPxzOWSYYd5hldquE", stability: 0.28, similarityBoost: 0.82 }, // Kupjoler Manush - Rural Desi Storyteller
  habul: { voiceId: "iuABfyf7pRoBzuPqzUCt", stability: 0.22, similarityBoost: 0.82, pitchFactor: 1.05 }, // Binod - Goofy excitable youth
  rohim: { voiceId: "EkVSmDPJZfKHtNIhLIkI", stability: 0.3, similarityBoost: 0.82, pitchFactor: 0.96 }, // Nayeem - Weary gritty farmer
  matobbor: { voiceId: "VizHiwkPO7hXc967v4tE", stability: 0.24, similarityBoost: 0.82, pitchFactor: 0.93 }, // Rakib - Heavy pompous chief
  barek: { voiceId: "5QAN7gENd9yBd9RhMZSW", stability: 0.25, similarityBoost: 0.82, pitchFactor: 1.03 }, // Tarikur - Slightly nasal chamcha
  mokhles: { voiceId: "1gJHvMP90IkZlbDryGoh", stability: 0.3, similarityBoost: 0.8 }, // Imran - Steady middle-aged mason
  tomiz: { voiceId: "FhOnCtjmaAIRIS1Dg2bk", stability: 0.26, similarityBoost: 0.82, pitchFactor: 0.98 }, // Biju S - Cocky gossip rival
  dokandar: { voiceId: "TLwE1OYUyTSnmOedYDK5", stability: 0.26, similarityBoost: 0.82 }, // Sabbir - Lively tea-stall keeper

  // Montu Mia series character presets (now routed through native Bangladeshi voices for bn)
  habib: { voiceId: "VizHiwkPO7hXc967v4tE", stability: 0.26, similarityBoost: 0.82, pitchFactor: 0.95 },
  kashem: { voiceId: "5QAN7gENd9yBd9RhMZSW", stability: 0.25, similarityBoost: 0.82, pitchFactor: 1.03 },
  montu: { voiceId: "pQGRPxzOWSYYd5hldquE", stability: 0.28, similarityBoost: 0.82 },
  bablu: { voiceId: "iuABfyf7pRoBzuPqzUCt", stability: 0.22, similarityBoost: 0.82, pitchFactor: 1.05 },
  master: { voiceId: "1gJHvMP90IkZlbDryGoh", stability: 0.3, similarityBoost: 0.8 },
  dadu: { voiceId: "EkVSmDPJZfKHtNIhLIkI", stability: 0.3, similarityBoost: 0.82, pitchFactor: 0.96 },
  nitai: { voiceId: "FhOnCtjmaAIRIS1Dg2bk", stability: 0.28, similarityBoost: 0.82 },
  rokeya: { voiceId: "4udwfiaoVe3bALBpYCxX", stability: 0.32, similarityBoost: 0.8 },
  morjina: { voiceId: "17xaa7Tct3jRPmp2KQ4S", stability: 0.28, similarityBoost: 0.8 },
  nupur: { voiceId: "8e81Dm4CldjBZSlArGoT", stability: 0.28, similarityBoost: 0.8 },
  shapla: { voiceId: "bAflOx3qWJ0dSskWpOUH", stability: 0.32, similarityBoost: 0.8 },

  // Project 8 ("আমানতের বোঝা") fresh native Bangladeshi voice cast
  sabbir_narrator: { voiceId: "7PQ3ZU3VrV7ztRHM5ME7", stability: 0.3, similarityBoost: 0.8 }, // Sabbir - Natural Bengali Narrator
  malek: { voiceId: "vK5SRcN4hEqPNzagajAj", stability: 0.32, similarityBoost: 0.82, pitchFactor: 0.94 }, // Habib - Mellow & Grounded elder mentor
  ratan: { voiceId: "OHhJ32z5ulznaiTfV1cI", stability: 0.24, similarityBoost: 0.82, pitchFactor: 1.03 }, // Shadhin Bangla - Expressive youth
  gafur: { voiceId: "AQwO9VJtoBgYu6lkncCV", stability: 0.22, similarityBoost: 0.82, pitchFactor: 0.92 }, // Tanvir - Slightly raspy middle-aged butcher
  jalil: { voiceId: "wdOupkMhLKfKabCThYZQ", stability: 0.24, similarityBoost: 0.82, pitchFactor: 0.96 }, // Rafiq - Authoritative village member
  nuru: { voiceId: "AyRPttdqoCVGu6Ae3lPx", stability: 0.23, similarityBoost: 0.82, pitchFactor: 0.92 }, // Safayet - Dark/gritty burglar
  bystander: { voiceId: "43eZeUNnv7baPqgMdKGX", stability: 0.24, similarityBoost: 0.82, pitchFactor: 1.02 }, // Mahtab Sayem - Market crowd youth
  guard: { voiceId: "Y0DTMFMqjPiMkJOpZ7Rq", stability: 0.28, similarityBoost: 0.8, pitchFactor: 0.95 }, // Dhaka - Nightguard
};

/**
 * Fallback premade English voices when `--lang en` is requested.
 */
export const ENGLISH_VOICE_PRESETS: Record<string, VoicePreset> = {
  narrator: { voiceId: "JBFqnCBsd6RMkjVDRZzb", stability: 0.45, similarityBoost: 0.78 },
  deep: { voiceId: "nPczCjzI2devNBz1zQrb", stability: 0.45, similarityBoost: 0.78 },
  elder: { voiceId: "pqHfZKP75CvOlQylNhV4", stability: 0.55, similarityBoost: 0.78 },
  male: { voiceId: "TX3LPaxmHKxFdv7VOQHJ", stability: 0.4, similarityBoost: 0.75 },
  young: { voiceId: "bIHbv24MWmeRgasZH58o", stability: 0.34, similarityBoost: 0.76 },
  female: { voiceId: "EXAVITQu4vr4xnSDxMaL", stability: 0.45, similarityBoost: 0.78 },
  ghost: { voiceId: "pFZP5JQG7iQjIQuC4Bku", stability: 0.35, similarityBoost: 0.8 },
  villain: { voiceId: "N2lVS1w4EtoT3dr4eOWO", stability: 0.35, similarityBoost: 0.78 },
};

interface ScriptLine {
  speaker: string;
  ttsText: string;
  cleanText: string;
  stabilityOverride?: number;
  pauseAfterSec: number;
  explicitPause: boolean;
}

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

function readScriptLines(projectDir: string): { lines: ScriptLine[]; leadingPauseSec: number } {
  const rawLines = readRawScriptLines(projectDir);
  const parsed: ScriptLine[] = [];
  let leadingPauseSec = 0;

  for (const rawLine of rawLines) {
    // Skip scene stage headers like "[Scene 2 — ...]"
    if (/^\[scene\b/i.test(rawLine)) continue;
    // Strip inline or standalone [sfx: ...] and [pause: ...] cues so TTS never reads tags aloud
    const customPause = extractPauseSeconds(rawLine);
    let line = stripInlinePauseTags(stripInlineSfxTags(rawLine));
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

    const stabMatch = line.match(/\[stability\s*:\s*(\d+(?:\.\d+)?)\]/i);
    const stabilityOverride = stabMatch
      ? Math.min(1, Math.max(0, parseFloat(stabMatch[1])))
      : undefined;
    line = line.replace(/\[stability\s*:\s*\d+(?:\.\d+)?\]/gi, "").replace(/\s{2,}/g, " ").trim();
    if (!line) continue;

    const tagMatch = line.match(/^\[([a-zA-Z_-]+)\]\s*(.+)$/);
    const speaker = tagMatch ? tagMatch[1].toLowerCase() : "narrator";
    const ttsText = (tagMatch ? tagMatch[2] : line).trim();
    const cleanText = stripAudioDeliveryTags(ttsText);
    if (!ttsText || !cleanText) continue;
    parsed.push({
      speaker,
      ttsText,
      cleanText,
      stabilityOverride,
      pauseAfterSec: customPause ?? 0.35,
      explicitPause: customPause !== undefined,
    });
  }
  return { lines: parsed, leadingPauseSec };
}

function getAudioDuration(ffmpeg: string, filePath: string): number {
  const res = spawnSync(ffmpeg, ["-i", filePath], { encoding: "utf-8" });
  const output = `${res.stdout ?? ""}\n${res.stderr ?? ""}`;
  const m = output.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!m) return 1.0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

async function main() {
  if (!process.env.ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY is missing from environment (.env)");
  }

  const positionalProject = process.argv.slice(2).find((a) => !a.startsWith("-"));
  const projectName = parseArg("--project") ?? positionalProject;
  if (!projectName) {
    throw new Error("Usage: npm run generate-voice -- <project-id> [--lang bn|en]");
  }
  const rawLang = parseArg("--lang") ?? "bn";
  const languageCode = rawLang === "ben" ? "bn" : rawLang === "eng" ? "en" : rawLang;
  const force = process.argv.includes("--force");

  const projectDir = path.join(ROOT, "app-data", projectName);
  if (!existsSync(projectDir)) {
    throw new Error(`Project directory not found: ${projectDir}`);
  }

  const outMp3 = path.join(projectDir, "voiceover.mp3");
  if (existsSync(outMp3) && !force) {
    console.log(`${outMp3} already exists. Pass --force to regenerate.`);
    return;
  }

  const { lines, leadingPauseSec } = readScriptLines(projectDir);
  if (lines.length === 0) {
    throw new Error(`No spoken lines found in ${projectDir}`);
  }

  const tmpDir = path.join(projectDir, ".tts-tmp");
  mkdirSync(tmpDir, { recursive: true });
  const ffmpeg = getFfmpegPath();
  const client = new ElevenLabsClient();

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

  const findNeighborText = (idx: number, dir: -1 | 1): string | undefined => {
    const speaker = lines[idx].speaker;
    for (let step = 1; step <= 3; step++) {
      const j = idx + dir * step;
      if (j < 0 || j >= lines.length) break;
      if (lines[j].speaker === speaker) return lines[j].ttsText;
    }
    return undefined;
  };

  const presetMap = languageCode === "en" ? ENGLISH_VOICE_PRESETS : VOICE_PRESETS;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const preset = presetMap[line.speaker] ?? presetMap.narrator;
    const prev = findNeighborText(i, -1);
    const next = findNeighborText(i, 1);

    const linePath = path.join(tmpDir, `line-${String(i).padStart(3, "0")}.mp3`);
    const rawLinePath =
      preset.pitchFactor && preset.pitchFactor !== 1.0
        ? path.join(tmpDir, `raw-${String(i).padStart(3, "0")}.mp3`)
        : linePath;
    console.log(`[${i + 1}/${lines.length}] (${line.speaker}) ${line.cleanText.slice(0, 50)}...`);

    const audio = await client.textToSpeech.convert(preset.voiceId, {
      text: line.ttsText,
      modelId: "eleven_v4",
      languageCode,
      voiceSettings: {
        stability: line.stabilityOverride ?? preset.stability,
        similarityBoost: preset.similarityBoost,
      },
      ...(prev ? { previousText: prev } : {}),
      ...(next ? { nextText: next } : {}),
    });

    await saveStreamToFile(audio, rawLinePath);
    if (preset.pitchFactor && preset.pitchFactor !== 1.0) {
      const rate = Math.round(44100 * preset.pitchFactor);
      const tempo = (1 / preset.pitchFactor).toFixed(4);
      execFileSync(
        ffmpeg,
        [
          "-y",
          "-i",
          rawLinePath,
          "-af",
          `aresample=44100,asetrate=${rate},atempo=${tempo},aresample=44100`,
          "-acodec",
          "libmp3lame",
          "-ab",
          "192k",
          linePath,
        ],
        { stdio: "ignore" }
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

  execFileSync(
    ffmpeg,
    ["-y", "-f", "concat", "-safe", "0", "-i", listFile, "-acodec", "libmp3lame", "-ab", "192k", outMp3],
    { stdio: "inherit" }
  );

  writeFileSync(
    path.join(projectDir, "voice-segments.json"),
    JSON.stringify({ totalDurationSec: Number(cursorSec.toFixed(3)), segments }, null, 2),
    "utf-8"
  );

  rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Generated ${outMp3} (${cursorSec.toFixed(2)}s) + voice-segments.json`);
}

main().catch((err) => {
  console.error("generate-voice failed:", err);
  process.exit(1);
});
