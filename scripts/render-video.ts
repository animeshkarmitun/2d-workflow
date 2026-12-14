import { closeSync, existsSync, mkdirSync, openSync, readdirSync, statSync } from "fs";
import { execFileSync, spawnSync } from "child_process";
import path from "path";
import { getFfmpegPath } from "./lib/ffmpeg";
import { compToProjectId, findActionBeats, isShortComp } from "./find-action-beats";

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

function isFileLocked(filePath: string): boolean {
  if (!existsSync(filePath)) return false;
  try {
    const fd = openSync(filePath, "r+");
    closeSync(fd);
    return false;
  } catch {
    return true;
  }
}

function resolveWritableOutputPath(desiredPath: string): string {
  if (!isFileLocked(desiredPath)) return desiredPath;
  const parsed = path.parse(desiredPath);
  for (let v = 2; v <= 99; v++) {
    const candidate = path.join(parsed.dir, `${parsed.name}-v${v}${parsed.ext}`);
    if (!isFileLocked(candidate)) {
      console.warn(
        `Warning: ${desiredPath} is locked by another process. Writing to ${candidate} instead.`
      );
      return candidate;
    }
  }
  throw new Error(`All versioned filenames for ${desiredPath} are locked.`);
}

function getDurationSeconds(ffmpeg: string, videoPath: string): number {
  const res = spawnSync(ffmpeg, ["-i", videoPath], { encoding: "utf-8" });
  const text = `${res.stdout ?? ""}\n${res.stderr ?? ""}`;
  const match = text.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!match) return 60;
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}

function generateContactSheet(ffmpeg: string, videoPath: string): string {
  const parsed = path.parse(videoPath);
  const sheetPath = path.join(parsed.dir, `${parsed.name}-contact-sheet.png`);
  const duration = Math.max(4, getDurationSeconds(ffmpeg, videoPath));
  const fpsFilter = (12 / duration).toFixed(4);

  execFileSync(
    ffmpeg,
    [
      "-y",
      "-i",
      videoPath,
      "-vf",
      `fps=${fpsFilter},scale='if(gt(iw,ih),480,270)':'if(gt(iw,ih),270,480)',tile=4x3`,
      "-frames:v",
      "1",
      "-update",
      "1",
      sheetPath,
    ],
    { stdio: "inherit" }
  );
  return sheetPath;
}

function getLatestMtimeMs(dirPath: string): number {
  if (!existsSync(dirPath)) return 0;
  let max = 0;
  for (const entry of readdirSync(dirPath)) {
    const st = statSync(path.join(dirPath, entry));
    if (st.mtimeMs > max) max = st.mtimeMs;
  }
  return max;
}

function ensureActionBeatsQa(composition: string): void {
  const projectId = compToProjectId(composition);
  if (isShortComp(composition)) {
    const shortSheet = path.join("output", `${composition.toLowerCase()}-pre-qa-sheet.png`);
    const qaSheet = path.join("output", `${composition.toLowerCase()}-qa-sheet.png`);
    const shortsDir = path.join(process.cwd(), "src", "projects", projectId, "shorts");
    const sheetMtime = Math.max(
      existsSync(shortSheet) ? statSync(shortSheet).mtimeMs : 0,
      existsSync(qaSheet) ? statSync(qaSheet).mtimeMs : 0
    );
    const shortsMtime = getLatestMtimeMs(shortsDir);
    if (sheetMtime === 0 || shortsMtime > sheetMtime) {
      console.log(`Shorts QA sheet missing or stale for ${composition}. Running batch-stills pre-QA...`);
      const qa = spawnSync("npx", ["tsx", "scripts/batch-stills.ts", "--comp", composition], {
        stdio: "inherit",
        shell: process.platform === "win32",
      });
      if (qa.status !== 0) {
        process.exit(qa.status ?? 1);
      }
    }
    return;
  }

  const beats = findActionBeats(projectId, 24);
  if (beats.length === 0) return;

  const actionSheet = path.join("output", `${composition.toLowerCase()}-action-beats-qa.png`);
  const scenesDir = path.join(process.cwd(), "src", "projects", projectId, "scenes");
  const sheetMtime = existsSync(actionSheet) ? statSync(actionSheet).mtimeMs : 0;
  const scenesMtime = getLatestMtimeMs(scenesDir);

  if (sheetMtime === 0 || scenesMtime > sheetMtime) {
    console.log(
      `Action-beat QA sheet missing or stale for ${composition}. Running batch-stills pre-QA...`
    );
    const qa = spawnSync("npx", ["tsx", "scripts/batch-stills.ts", "--comp", composition], {
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    if (qa.status !== 0) {
      process.exit(qa.status ?? 1);
    }
  }
}

function main() {
  const isDraft = process.argv.includes("--draft");
  const skipSheet = process.argv.includes("--skip-sheet");
  const skipQa = process.argv.includes("--skip-qa");
  const composition = parseArg("--comp") ?? "MainStory";
  const framesRange = parseArg("--frames");
  const concurrency = parseArg("--concurrency") ?? "12";
  const preset = parseArg("--preset") ?? (isDraft ? "ultrafast" : "faster");
  const jpegQuality = parseArg("--jpeg-quality") ?? (isDraft ? "75" : "85");

  const defaultName = isDraft ? "output/draft-preview.mp4" : "output/final-story.mp4";
  const valueArgs = new Set(
    [composition, framesRange, concurrency, preset, jpegQuality, parseArg("--out")].filter(Boolean)
  );
  const positionalOut = process.argv
    .slice(2)
    .find((a) => !a.startsWith("-") && !valueArgs.has(a) && /\.(mp4|mov|webm)$/i.test(a));
  const requestedOut = parseArg("--out") ?? positionalOut ?? defaultName;

  mkdirSync(path.dirname(requestedOut), { recursive: true });
  const outPath = resolveWritableOutputPath(requestedOut);

  console.log("Running TypeScript check...");
  const tsc = spawnSync("npx", ["tsc", "--noEmit"], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (tsc.status !== 0) {
    process.exit(tsc.status ?? 1);
  }

  if (!framesRange && !isDraft && !skipQa) {
    ensureActionBeatsQa(composition);
  }

  const glRenderer =
    parseArg("--gl") ?? (process.platform === "win32" ? "angle" : "swangle");

  const renderArgs = [
    "remotion",
    "render",
    composition,
    outPath,
    `--concurrency=${concurrency}`,
    `--x264-preset=${preset}`,
    `--jpeg-quality=${jpegQuality}`,
    `--gl=${glRenderer}`,
  ];
  if (framesRange) {
    renderArgs.push(`--frames=${framesRange}`);
  }
  if (isDraft) {
    renderArgs.push("--scale=0.6667");
  }

  console.log(
    `Rendering ${composition} -> ${outPath} (${isDraft ? "720p draft" : "1080p"}, concurrency=${concurrency}, preset=${preset}${framesRange ? `, frames=${framesRange}` : ""})...`
  );
  const render = spawnSync("npx", renderArgs, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (render.status !== 0) {
    process.exit(render.status ?? 1);
  }

  if (!skipSheet) {
    const ffmpeg = getFfmpegPath();
    const sheetPath = generateContactSheet(ffmpeg, outPath);
    console.log(`QA Contact Sheet: ${sheetPath}`);
  }
  console.log(`Render complete: ${outPath}`);
}

main();
