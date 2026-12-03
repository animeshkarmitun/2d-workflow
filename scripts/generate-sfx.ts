import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";
import { saveStreamToFile } from "./lib/audio-utils";
import {
  extractScriptSfxCues,
  readRawScriptLines,
  slugifySfxName,
} from "./lib/script-parser";

const ROOT = process.cwd();
const AUDIO_DIR = path.join(ROOT, "public", "audio");

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

async function generateOneSfx(
  client: ElevenLabsClient | null,
  opts: {
    filename: string;
    prompt: string;
    durationSeconds: number;
    loop: boolean;
    promptInfluence: number;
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
      `[DRY-RUN] Would generate ${opts.filename} (${opts.durationSeconds}s, loop=${opts.loop}): "${opts.prompt}"`
    );
    return;
  }
  if (!client) {
    throw new Error("ElevenLabs client unavailable");
  }
  console.log(`Generating ${opts.filename} via ElevenLabs SFX v3...`);
  const audio = await client.textToSoundEffects.convert({
    text: opts.prompt,
    modelId: "eleven_text_to_sound_v3",
    durationSeconds: opts.durationSeconds,
    promptInfluence: opts.promptInfluence,
    loop: opts.loop,
  });
  await saveStreamToFile(audio, outPath);
  console.log(`Saved public/audio/${opts.filename}`);
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const force = process.argv.includes("--force");
  const loop = process.argv.includes("--loop");

  const promptFlag = parseArg("--prompt");
  const nameFlag = parseArg("--name");
  const durationFlag = parseArg("--duration");
  const influenceFlag = parseArg("--influence");
  const valueArgs = new Set([promptFlag, nameFlag, durationFlag, influenceFlag].filter(Boolean));
  const positionalArg = process.argv
    .slice(2)
    .find((a) => !a.startsWith("-") && !valueArgs.has(a));
  const projectFlag = parseArg("--project") ?? (!promptFlag ? positionalArg : undefined);

  if (!projectFlag && !promptFlag) {
    throw new Error(
      'Usage:\n  npx tsx scripts/generate-sfx.ts --project <project-id> [--dry-run] [--force]\n  npx tsx scripts/generate-sfx.ts --name <sfx-name> --prompt "<description>" [--duration 3.5] [--loop]'
    );
  }

  if (!dryRun && !process.env.ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY is missing from environment (.env)");
  }

  mkdirSync(AUDIO_DIR, { recursive: true });
  const client = dryRun ? null : new ElevenLabsClient();

  if (promptFlag) {
    const slug = slugifySfxName(nameFlag ?? promptFlag);
    const filename = `sfx-${slug}.mp3`;
    const durationSeconds = durationFlag
      ? Math.min(30, Math.max(0.5, parseFloat(durationFlag)))
      : loop
        ? 15
        : 3.5;
    const promptInfluence = influenceFlag ? parseFloat(influenceFlag) : loop ? 0.55 : 0.7;

    await generateOneSfx(client, {
      filename,
      prompt: promptFlag,
      durationSeconds,
      loop,
      promptInfluence,
      force,
      dryRun,
    });
    return;
  }

  const projectName = projectFlag!;
  const projectDir = path.join(ROOT, "app-data", projectName);
  const rawLines = readRawScriptLines(projectDir);
  const cues = extractScriptSfxCues(rawLines);

  if (cues.length === 0) {
    console.log(`No [sfx: ...] tags found in app-data/${projectName}.`);
    return;
  }

  const seen = new Set<string>();
  for (const cue of cues) {
    if (seen.has(cue.filename)) continue;
    seen.add(cue.filename);
    await generateOneSfx(client, {
      filename: cue.filename,
      prompt: cue.prompt,
      durationSeconds: cue.durationSeconds,
      loop: cue.loop,
      promptInfluence: cue.promptInfluence,
      force,
      dryRun,
    });
  }

  const dataDir = path.join(ROOT, "src", "projects", projectName, "data");
  mkdirSync(dataDir, { recursive: true });
  const cuesOut = path.join(dataDir, "sfx-cues.json");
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
    console.log(`Saved src/projects/${projectName}/data/sfx-cues.json (${cues.length} cues)`);
  } else {
    console.log(`[DRY-RUN] Parsed ${cues.length} SFX cue(s) for ${projectName}.`);
  }
}

main().catch((err) => {
  console.error("generate-sfx failed:", err);
  process.exit(1);
});
