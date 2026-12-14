import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createReadStream, existsSync, mkdirSync, readdirSync, writeFileSync } from "fs";
import { execFileSync, spawnSync } from "child_process";
import path from "path";
import { getFfmpegPath } from "./lib/ffmpeg";
import { saveStreamToFile } from "./lib/audio-utils";

const ROOT = process.cwd();
const AUDIO_DIR = path.join(ROOT, "public", "audio");
const FPS = 30;
const SAMPLE_RATE = 15000; // 15000 / 30 = 500 samples per frame
const SAMPLES_PER_FRAME = SAMPLE_RATE / FPS;

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

function resolveProjectName(): string {
  const byFlag = parseArg("--project");
  if (byFlag) return byFlag;
  const positional = process.argv.slice(2).find((a) => !a.startsWith("-"));
  return positional ?? "project-1";
}

function findSourceAudio(projectDir: string): string | null {
  if (!existsSync(projectDir)) {
    throw new Error(`Project directory not found: ${projectDir}`);
  }
  const audioExt = /\.(mp3|mpeg|wav|m4a|ogg)$/i;
  const files = readdirSync(projectDir).filter((f) => audioExt.test(f));
  return files.length > 0 ? path.join(projectDir, files[0]) : null;
}

function extractRmsEnvelope(ffmpeg: string, audioPath: string): number[] {
  const pcmBuffer = execFileSync(
    ffmpeg,
    ["-v", "error", "-i", audioPath, "-f", "s16le", "-ac", "1", "-ar", String(SAMPLE_RATE), "-"],
    { maxBuffer: 64 * 1024 * 1024 }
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

interface SfxSpec {
  filename: string;
  text: string;
  durationSeconds: number;
  promptInfluence: number;
  loop?: boolean;
}

const SFX_SPECS: SfxSpec[] = [
  {
    filename: "sfx-rain-ambience.mp3",
    text: "Steady heavy rain outside a quiet house at night with soft distant thunder",
    durationSeconds: 15,
    promptInfluence: 0.55,
    loop: true,
  },
  {
    filename: "sfx-door-slam.mp3",
    text: "Heavy wooden house door slamming shut forcefully indoors",
    durationSeconds: 1.8,
    promptInfluence: 0.75,
  },
  {
    filename: "sfx-footsteps-rain.mp3",
    text: "Slow lonely footsteps walking away on wet muddy village road in rain",
    durationSeconds: 6,
    promptInfluence: 0.65,
  },
  {
    filename: "sfx-paper-rustle.mp3",
    text: "Unfolding an old folded paper letter slowly in a silent room",
    durationSeconds: 2.2,
    promptInfluence: 0.75,
  },
  {
    filename: "sfx-emotional-pad.mp3",
    text: "Soft melancholic sad piano notes and warm emotional ambient pad, minimal slow",
    durationSeconds: 18,
    promptInfluence: 0.55,
    loop: true,
  },
  {
    filename: "sfx-shock-sting.mp3",
    text: "Deep dramatic low cinematic heartbeat thud and subtle emotional tension sting",
    durationSeconds: 2.5,
    promptInfluence: 0.7,
  },
];

async function main() {
  if (!process.env.ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY is missing from environment (.env)");
  }

  const projectName = resolveProjectName();
  const forceVoice = process.argv.includes("--force-voice");
  const voiceStage = parseArg("--stage"); // optional: "cast" | "assemble" | "all"
  const rawLang = parseArg("--lang") ?? "bn";
  const ttsLang = rawLang === "ben" ? "bn" : rawLang === "eng" ? "en" : rawLang;
  const sttLang = rawLang === "bn" ? "ben" : rawLang === "en" ? "eng" : rawLang;
  const projectDir = path.join(ROOT, "app-data", projectName);
  const projectAudioDir = path.join(AUDIO_DIR, projectName);
  const projectDataDir = path.join(ROOT, "src", "projects", projectName, "data");

  mkdirSync(AUDIO_DIR, { recursive: true });
  mkdirSync(projectAudioDir, { recursive: true });
  mkdirSync(projectDataDir, { recursive: true });

  if (voiceStage === "cast") {
    console.log(`Stage 1: Generating per-character voiceover stems for ${projectName}...`);
    const genArgs = [
      "tsx",
      "scripts/generate-voice.ts",
      "--project",
      projectName,
      "--lang",
      ttsLang,
      "--stage",
      "cast",
      ...(forceVoice ? ["--force"] : []),
    ];
    const gen = spawnSync("npx", genArgs, {
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    if (gen.status !== 0) process.exit(gen.status ?? 1);
    console.log(
      `Stage 1 complete. Review per-character reels in app-data/${projectName}/voices/<speaker>-all.mp3, then run with --stage assemble (or without --stage) to finalize.`
    );
    return;
  }

  let sourceAudio = findSourceAudio(projectDir);
  if (!sourceAudio || voiceStage === "assemble" || (forceVoice && existsSync(path.join(projectDir, "script.txt")))) {
    console.log(
      voiceStage === "assemble"
        ? `Stage 2: Assembling full cinematic voiceover for ${projectName}...`
        : `Generating TTS voiceover for ${projectName} from script...`
    );
    const genArgs = [
      "tsx",
      "scripts/generate-voice.ts",
      "--project",
      projectName,
      "--lang",
      ttsLang,
      ...(voiceStage ? ["--stage", voiceStage] : []),
      ...(forceVoice ? ["--force"] : []),
    ];
    const gen = spawnSync("npx", genArgs, {
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    if (gen.status !== 0) {
      process.exit(gen.status ?? 1);
    }
    sourceAudio = findSourceAudio(projectDir);
    if (!sourceAudio) {
      throw new Error(`Voiceover generation did not produce an audio file in ${projectDir}`);
    }
  }

  const ffmpeg = getFfmpegPath();
  const voiceoverPath = path.join(projectAudioDir, "voiceover.mp3");

  if (forceVoice || !existsSync(voiceoverPath)) {
    console.log(`Converting ${path.basename(sourceAudio)} -> public/audio/${projectName}/voiceover.mp3...`);
    execFileSync(
      ffmpeg,
      ["-y", "-i", sourceAudio, "-acodec", "libmp3lame", "-ab", "192k", voiceoverPath],
      { stdio: "inherit" }
    );
  } else {
    console.log(`public/audio/${projectName}/voiceover.mp3 already exists, skipping conversion.`);
  }

  const client = new ElevenLabsClient();
  const transcriptPath = path.join(projectDataDir, "transcript.json");

  if (forceVoice || !existsSync(transcriptPath)) {
    console.log("Transcribing voiceover with ElevenLabs Scribe v3 for word timestamps...");
    const result = await client.speechToText.convert({
      file: createReadStream(voiceoverPath),
      modelId: "scribe_v3",
      timestampsGranularity: "word",
      languageCode: sttLang,
    });
    writeFileSync(transcriptPath, JSON.stringify(result, null, 2), "utf-8");
    console.log(`Saved src/projects/${projectName}/data/transcript.json`);
  } else {
    console.log("transcript.json already exists, skipping STT.");
  }

  const envelopePath = path.join(projectDataDir, "audio-envelope.json");
  if (forceVoice || !existsSync(envelopePath)) {
    console.log("Extracting 30fps RMS audio envelope for lip-sync...");
    const envelope = extractRmsEnvelope(ffmpeg, voiceoverPath);
    writeFileSync(
      envelopePath,
      JSON.stringify({ fps: FPS, frames: envelope }),
      "utf-8"
    );
    console.log(`Saved audio-envelope.json (${envelope.length} frames)`);
  } else {
    console.log("audio-envelope.json already exists, skipping extraction.");
  }

  for (const spec of SFX_SPECS) {
    const outPath = path.join(AUDIO_DIR, spec.filename);
    if (existsSync(outPath)) {
      console.log(`${spec.filename} already exists, skipping.`);
      continue;
    }
    console.log(`Generating ${spec.filename} via ElevenLabs SFX v3...`);
    const audio = await client.textToSoundEffects.convert({
      text: spec.text,
      modelId: "eleven_text_to_sound_v3",
      durationSeconds: spec.durationSeconds,
      promptInfluence: spec.promptInfluence,
      loop: spec.loop ?? false,
    });
    await saveStreamToFile(audio, outPath);
    console.log(`Saved ${spec.filename}`);
  }

  // Generate any storyline-specific [sfx: ...] cues found in the project's script
  const sfxScan = spawnSync(
    "npx",
    ["tsx", "scripts/generate-sfx.ts", "--project", projectName],
    { stdio: "inherit", shell: process.platform === "win32" }
  );
  if (sfxScan.status !== 0) {
    process.exit(sfxScan.status ?? 1);
  }

  // Generate any storyline-specific [bgm: ...] instrumental score beds found in the script
  const bgmScan = spawnSync(
    "npx",
    ["tsx", "scripts/generate-music.ts", "--project", projectName],
    { stdio: "inherit", shell: process.platform === "win32" }
  );
  if (bgmScan.status !== 0) {
    process.exit(bgmScan.status ?? 1);
  }

  console.log(`All audio assets, envelope & timestamps ready for ${projectName}.`);
}

main().catch((err) => {
  console.error("prepare-audio failed:", err);
  process.exit(1);
});
