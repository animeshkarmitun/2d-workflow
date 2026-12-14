import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";
import { saveStreamToFile } from "./lib/audio-utils";
import {
  extractScriptBgmCues,
  readRawScriptLines,
  slugifySfxName,
} from "./lib/script-parser";

const ROOT = process.cwd();
const AUDIO_DIR = path.join(ROOT, "public", "audio");

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

async function generateOneMusic(
  client: ElevenLabsClient | null,
  opts: {
    filename: string;
    prompt: string;
    durationSeconds: number;
    force: boolean;
    dryRun: boolean;
  }
): Promise<void> {
  const outPath = path.join(AUDIO_DIR, opts.filename);
  if (existsSync(outPath) && !opts.force) {
    console.log(`${opts.filename} already cached in public/audio/, skipping.`);
    return;
  }
  if (opts.dryRun) {
    console.log(
      `[DRY-RUN] Would compose ${opts.filename} (${opts.durationSeconds}s instrumental): "${opts.prompt}"`
    );
    return;
  }
  if (!client) {
    throw new Error("ElevenLabs client unavailable");
  }
  console.log(`Composing ${opts.filename} via ElevenLabs Music v2.5...`);
  const audio = await client.music.compose({
    prompt: opts.prompt,
    musicLengthMs: Math.round(opts.durationSeconds * 1000),
    modelId: "music_v2_5",
    forceInstrumental: true,
  });
  await saveStreamToFile(audio, outPath);
  console.log(`Saved public/audio/${opts.filename}`);
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const force = process.argv.includes("--force");

  const promptFlag = parseArg("--prompt");
  const nameFlag = parseArg("--name");
  const durationFlag = parseArg("--duration");
  const valueArgs = new Set([promptFlag, nameFlag, durationFlag].filter(Boolean));
  const positionalArg = process.argv
    .slice(2)
    .find((a) => !a.startsWith("-") && !valueArgs.has(a));
  const projectFlag = parseArg("--project") ?? (!promptFlag ? positionalArg : undefined);

  if (!projectFlag && !promptFlag) {
    throw new Error(
      'Usage:\n  npx tsx scripts/generate-music.ts --project <project-id> [--dry-run] [--force]\n  npx tsx scripts/generate-music.ts --name <bgm-slug> --prompt "<mood description>" [--duration 25]'
    );
  }

  if (!dryRun && !process.env.ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY is missing from environment (.env)");
  }

  mkdirSync(AUDIO_DIR, { recursive: true });
  const client = dryRun ? null : new ElevenLabsClient();

  if (promptFlag) {
    const slug = slugifySfxName(nameFlag ?? promptFlag).replace(/^bgm-/, "");
    const filename = `bgm-${slug}.mp3`;
    const durationSeconds = durationFlag
      ? Math.min(180, Math.max(10, parseFloat(durationFlag)))
      : 25;

    await generateOneMusic(client, {
      filename,
      prompt: promptFlag,
      durationSeconds,
      force,
      dryRun,
    });
    return;
  }

  const projectName = projectFlag!;
  const projectDir = path.join(ROOT, "app-data", projectName);
  const rawLines = readRawScriptLines(projectDir);
  const cues = extractScriptBgmCues(rawLines);

  if (cues.length === 0) {
    console.log(`No [bgm: ...] tags found in app-data/${projectName}.`);
    return;
  }

  const seen = new Set<string>();
  for (const cue of cues) {
    if (seen.has(cue.filename)) continue;
    seen.add(cue.filename);
    await generateOneMusic(client, {
      filename: cue.filename,
      prompt: cue.prompt,
      durationSeconds: cue.durationSeconds,
      force,
      dryRun,
    });
  }

  const dataDir = path.join(ROOT, "src", "projects", projectName, "data");
  mkdirSync(dataDir, { recursive: true });
  const cuesOut = path.join(dataDir, "bgm-cues.json");
  if (!dryRun) {
    writeFileSync(
      cuesOut,
      JSON.stringify(
        cues.map((c) => ({
          file: `audio/${c.filename}`,
          name: c.name,
          prompt: c.prompt,
          durationSeconds: c.durationSeconds,
          loop: c.loop,
          lineIndex: c.lineIndex,
          afterText: c.afterText,
        })),
        null,
        2
      ),
      "utf-8"
    );
    console.log(`Saved src/projects/${projectName}/data/bgm-cues.json (${cues.length} cues)`);
  } else {
    console.log(`[DRY-RUN] Parsed ${cues.length} BGM cue(s) for ${projectName}.`);
  }
}

main().catch((err) => {
  console.error("generate-music failed:", err);
  process.exit(1);
});
