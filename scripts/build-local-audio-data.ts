import { execFileSync } from "child_process";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { getFfmpegPath } from "./lib/ffmpeg";
import { extractScriptSfxCues, readRawScriptLines } from "./lib/script-parser";

const ROOT = process.cwd();
const FPS = 30;
const SAMPLE_RATE = 15000;
const SAMPLES_PER_FRAME = SAMPLE_RATE / FPS;

interface VoiceSegment {
  speaker: string;
  text: string;
  startSec: number;
  endSec: number;
}

interface VoiceSegmentsFile {
  totalDurationSec: number;
  segments: VoiceSegment[];
}

function extractRmsEnvelope(ffmpeg: string, audioPath: string): number[] {
  const pcmBuffer = execFileSync(
    ffmpeg,
    ["-v", "error", "-i", audioPath, "-f", "s16le", "-ac", "1", "-ar", String(SAMPLE_RATE), "-"],
    { maxBuffer: 128 * 1024 * 1024 }
  );

  const totalSamples = Math.floor(pcmBuffer.length / 2);
  const totalFrames = Math.ceil(totalSamples / SAMPLES_PER_FRAME);
  const rawRms: number[] = [];

  for (let f = 0; f < totalFrames; f++) {
    const startSample = f * SAMPLES_PER_FRAME;
    const endSample = Math.min(totalSamples, startSample + SAMPLES_PER_FRAME);
    let sumSq = 0;
    const count = Math.max(1, endSample - startSample);
    for (let s = startSample; s < endSample; s++) {
      const sample = pcmBuffer.readInt16LE(s * 2) / 32768;
      sumSq += sample * sample;
    }
    rawRms.push(Math.sqrt(sumSq / count));
  }

  const sorted = [...rawRms].sort((a, b) => a - b);
  const refPeak = Math.max(0.05, sorted[Math.floor(sorted.length * 0.96)] ?? 0.2);

  return rawRms.map((val) => {
    const norm = Math.min(1, val / refPeak);
    return norm < 0.06 ? 0 : Number(norm.toFixed(3));
  });
}

function findActiveBounds(
  envelope: number[],
  startSec: number,
  endSec: number
): { activeStart: number; activeEnd: number } {
  const fStart = Math.max(0, Math.floor(startSec * FPS));
  const fEnd = Math.min(envelope.length - 1, Math.ceil(endSec * FPS));
  let firstActive = fStart;
  let lastActive = fEnd;

  while (firstActive < fEnd && envelope[firstActive] === 0) firstActive++;
  while (lastActive > firstActive && envelope[lastActive] === 0) lastActive--;

  const activeStart = Math.max(startSec, firstActive / FPS);
  const activeEnd = Math.max(activeStart + 0.2, Math.min(endSec, (lastActive + 1) / FPS));
  return { activeStart, activeEnd };
}

function main() {
  const projectName = process.argv[2] ?? "project-2";
  const projectDir = path.join(ROOT, "app-data", projectName);
  const dataDir = path.join(ROOT, "src", "projects", projectName, "data");
  const voiceoverPath = path.join(ROOT, "public", "audio", projectName, "voiceover.mp3");

  mkdirSync(dataDir, { recursive: true });

  const ffmpeg = getFfmpegPath();
  console.log("Extracting 30fps RMS audio envelope...");
  const frames = extractRmsEnvelope(ffmpeg, voiceoverPath);
  writeFileSync(
    path.join(dataDir, "audio-envelope.json"),
    JSON.stringify({ fps: FPS, frames }),
    "utf-8"
  );
  console.log(`Saved audio-envelope.json (${frames.length} frames)`);

  const segFile = JSON.parse(
    readFileSync(path.join(projectDir, "voice-segments.json"), "utf-8")
  ) as VoiceSegmentsFile;

  const words: Array<{ text: string; start: number; end: number; type: "word" | "spacing" }> = [];
  for (const seg of segFile.segments) {
    const tokens = seg.text.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;

    const { activeStart, activeEnd } = findActiveBounds(frames, seg.startSec, seg.endSec);
    const totalWeight = tokens.reduce((acc, w) => acc + Math.max(2, w.length), 0);
    const span = Math.max(0.25, activeEnd - activeStart);

    let cursor = activeStart;
    tokens.forEach((tok, idx) => {
      const weight = Math.max(2, tok.length) / totalWeight;
      const wDur = span * weight;
      const wStart = Number(cursor.toFixed(3));
      const wEnd = Number((cursor + wDur * 0.92).toFixed(3));
      words.push({ text: tok, start: wStart, end: Math.max(wStart + 0.05, wEnd), type: "word" });
      if (idx < tokens.length - 1) {
        words.push({ text: " ", start: wEnd, end: Number((cursor + wDur).toFixed(3)), type: "spacing" });
      }
      cursor += wDur;
    });
  }

  const transcript = {
    languageCode: "ben",
    text: segFile.segments.map((s) => s.text).join(" "),
    words,
    audioDurationSecs: segFile.totalDurationSec,
  };
  writeFileSync(path.join(dataDir, "transcript.json"), JSON.stringify(transcript, null, 2), "utf-8");
  console.log(`Saved transcript.json (${words.filter((w) => w.type === "word").length} words)`);

  const rawLines = readRawScriptLines(projectDir);
  const cues = extractScriptSfxCues(rawLines);
  const timedCues = cues.map((cue) => {
    const seg = segFile.segments[Math.min(cue.lineIndex, segFile.segments.length - 1)];
    return {
      ...cue,
      startSec: seg ? seg.startSec : 0,
    };
  });
  writeFileSync(path.join(dataDir, "sfx-cues.json"), JSON.stringify(timedCues, null, 2), "utf-8");
  console.log(`Saved sfx-cues.json (${timedCues.length} cues)`);
}

main();
