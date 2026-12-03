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
  stripInlinePauseTags,
  stripInlineSfxTags,
} from "./lib/script-parser";

const ROOT = process.cwd();

/**
 * Verified premade voices on the account (free-plan compatible).
 */
export const VOICE_PRESETS: Record<
  string,
  { voiceId: string; stability: number; similarityBoost: number }
> = {
  narrator: { voiceId: "JBFqnCBsd6RMkjVDRZzb", stability: 0.45, similarityBoost: 0.78 }, // George
  deep: { voiceId: "nPczCjzI2devNBz1zQrb", stability: 0.45, similarityBoost: 0.78 }, // Brian
  elder: { voiceId: "pqHfZKP75CvOlQylNhV4", stability: 0.55, similarityBoost: 0.78 }, // Bill
  male: { voiceId: "TX3LPaxmHKxFdv7VOQHJ", stability: 0.4, similarityBoost: 0.75 }, // Liam
  young: { voiceId: "TX3LPaxmHKxFdv7VOQHJ", stability: 0.4, similarityBoost: 0.75 }, // Liam
  female: { voiceId: "EXAVITQu4vr4xnSDxMaL", stability: 0.45, similarityBoost: 0.78 }, // Sarah
  ghost: { voiceId: "pFZP5JQG7iQjIQuC4Bku", stability: 0.35, similarityBoost: 0.8 }, // Lily
  villain: { voiceId: "N2lVS1w4EtoT3dr4eOWO", stability: 0.35, similarityBoost: 0.78 }, // Callum
};

interface ScriptLine {
  speaker: string;
  text: string;
  pauseAfterSec: number;
  explicitPause: boolean;
}

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

function readScriptLines(projectDir: string): ScriptLine[] {
  const rawLines = readRawScriptLines(projectDir);
  const parsed: ScriptLine[] = [];
  for (const rawLine of rawLines) {
    // Skip scene stage headers like "[Scene 2 — ...]"
    if (/^\[scene\b/i.test(rawLine)) continue;
    // Strip inline or standalone [sfx: ...] and [pause: ...] cues so TTS never reads tags aloud
    const customPause = extractPauseSeconds(rawLine);
    const line = stripInlinePauseTags(stripInlineSfxTags(rawLine));
    if (!line) continue;

    const tagMatch = line.match(/^\[([a-zA-Z_-]+)\]\s*(.+)$/);
    const speaker = tagMatch ? tagMatch[1].toLowerCase() : "narrator";
    const text = (tagMatch ? tagMatch[2] : line).trim();
    if (!text) continue;
    parsed.push({
      speaker,
      text,
      pauseAfterSec: customPause ?? 0.35,
      explicitPause: customPause !== undefined,
    });
  }
  return parsed;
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

  const lines = readScriptLines(projectDir);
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

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const preset = VOICE_PRESETS[line.speaker] ?? VOICE_PRESETS.narrator;
    const prev = i > 0 && lines[i - 1].speaker === line.speaker ? lines[i - 1].text : undefined;
    const next =
      i + 1 < lines.length && lines[i + 1].speaker === line.speaker ? lines[i + 1].text : undefined;

    const linePath = path.join(tmpDir, `line-${String(i).padStart(3, "0")}.mp3`);
    console.log(`[${i + 1}/${lines.length}] (${line.speaker}) ${line.text.slice(0, 50)}...`);

    const audio = await client.textToSpeech.convert(preset.voiceId, {
      text: line.text,
      modelId: "eleven_v4",
      languageCode,
      voiceSettings: {
        stability: preset.stability,
        similarityBoost: preset.similarityBoost,
      },
      ...(prev ? { previousText: prev } : {}),
      ...(next ? { nextText: next } : {}),
    });

    await saveStreamToFile(audio, linePath);
    const dur = getAudioDuration(ffmpeg, linePath);
    segments.push({
      speaker: line.speaker,
      text: line.text,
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
