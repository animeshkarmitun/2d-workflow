import { execFileSync } from "child_process";
import { mkdirSync, rmSync } from "fs";
import path from "path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import type { HeadlessBrowser } from "@remotion/renderer";
import type { VideoConfig } from "remotion";
import { getFfmpegPath } from "./lib/ffmpeg";
import { compToProjectId, findActionBeats } from "./find-action-beats";

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

async function renderSheet(opts: {
  composition: VideoConfig;
  serveUrl: string;
  browser: HeadlessBrowser;
  frames: number[];
  outSheet: string;
  label: string;
}) {
  const { composition, serveUrl, browser, frames, outSheet, label } = opts;
  if (frames.length === 0) return;

  const tmpDir = path.join("output", `.batch-stills-${label}`);
  mkdirSync(tmpDir, { recursive: true });
  mkdirSync(path.dirname(outSheet), { recursive: true });

  console.log(`Rendering ${frames.length} ${label} stills...`);
  const clampedFrames: number[] = [];
  const stillPaths: string[] = [];
  for (let i = 0; i < frames.length; i++) {
    const f = Math.max(0, Math.min(composition.durationInFrames - 1, frames[i]));
    clampedFrames.push(f);
    const outFile = path.join(tmpDir, `still-${String(i).padStart(2, "0")}.jpg`);
    stillPaths.push(outFile);
    await renderStill({
      composition,
      serveUrl,
      output: outFile,
      frame: f,
      imageFormat: "jpeg",
      jpegQuality: 85,
      puppeteerInstance: browser,
    });
    console.log(`  [${i + 1}/${frames.length}] frame ${f} -> ${outFile}`);
  }

  const ffmpeg = getFfmpegPath();
  const cols = 4;
  const rows = Math.ceil(frames.length / cols);
  const tileScale = composition.width < composition.height ? "270:480" : "480:270";
  const fontArg = "public/fonts/HindSiliguri-Bold.ttf";

  const inputArgs: string[] = [];
  const filterParts: string[] = [];
  const concatInputs: string[] = [];

  for (let i = 0; i < clampedFrames.length; i++) {
    const f = clampedFrames[i];
    const totalSec = Math.floor(f / composition.fps);
    const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const ss = String(totalSec % 60).padStart(2, "0");
    const stamp = `F\\:${f} | ${mm}\\:${ss}`;
    inputArgs.push("-i", stillPaths[i]);
    filterParts.push(
      `[${i}:v]scale=${tileScale},drawtext=fontfile='${fontArg}':text='${stamp}':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.72:boxborderw=4[v${i}]`
    );
    concatInputs.push(`[v${i}]`);
  }

  const filterComplex = `${filterParts.join(";")};${concatInputs.join("")}concat=n=${clampedFrames.length}:v=1:a=0,tile=${cols}x${rows}[out]`;

  execFileSync(
    ffmpeg,
    [
      "-y",
      ...inputArgs,
      "-filter_complex",
      filterComplex,
      "-map",
      "[out]",
      "-frames:v",
      "1",
      "-update",
      "1",
      outSheet,
    ],
    { stdio: "inherit" }
  );
  rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Contact sheet ready: ${outSheet}`);
}

async function main() {
  const compositionId = parseArg("--comp") ?? "MainStory";
  const projectId = parseArg("--project") ?? compToProjectId(compositionId);
  const framesFlag = parseArg("--frames");
  const outSheet =
    parseArg("--out") ?? path.join("output", `${compositionId.toLowerCase()}-pre-qa-sheet.png`);

  console.log(`Bundling project once for ${compositionId}...`);
  const serveUrl = await bundle({
    entryPoint: path.resolve("src/index.ts"),
  });

  const browser = await openBrowser("chrome", {
    browserExecutable: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    chromiumOptions: { gl: "angle" },
  });

  try {
    const composition = await selectComposition({
      serveUrl,
      id: compositionId,
      puppeteerInstance: browser,
    });

    if (framesFlag) {
      const customFrames = framesFlag
        .split(",")
        .map((s) => Number(s.trim()))
        .filter((n) => !Number.isNaN(n));
      await renderSheet({
        composition,
        serveUrl,
        browser,
        frames: customFrames,
        outSheet,
        label: "custom",
      });
      return;
    }

    // 1. Evenly spaced overview sheet
    const overviewFrames = Array.from({ length: 12 }, (_, i) =>
      Math.round(((i + 0.5) / 12) * (composition.durationInFrames - 1))
    );
    await renderSheet({
      composition,
      serveUrl,
      browser,
      frames: overviewFrames,
      outSheet,
      label: "overview",
    });

    // 2. Automatic action-verb physical-contact QA sheet (for full 16:9 story compositions)
    const isShort = composition.width < composition.height;
    const actionBeats = isShort ? [] : findActionBeats(projectId, composition.fps);
    if (actionBeats.length > 0) {
      // Sample up to 12 evenly distributed action beats (prioritizing hand-hold / hug / head / bottle)
      const step = Math.max(1, actionBeats.length / 12);
      const sampled =
        actionBeats.length <= 12
          ? actionBeats
          : Array.from({ length: 12 }, (_, i) => actionBeats[Math.floor(i * step)]);
      const actionSheet = path.join(
        "output",
        `${compositionId.toLowerCase()}-action-beats-qa.png`
      );
      await renderSheet({
        composition,
        serveUrl,
        browser,
        frames: sampled.map((b) => b.frame),
        outSheet: actionSheet,
        label: "action-beats",
      });
    }
  } finally {
    await browser.close({ silent: false });
  }
}

main().catch((err) => {
  console.error("batch-stills failed:", err);
  process.exit(1);
});
