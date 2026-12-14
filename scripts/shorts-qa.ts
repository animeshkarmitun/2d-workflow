import { execFileSync } from "child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { bundle } from "@remotion/bundler";
import {
  getCompositions,
  openBrowser,
  renderStill,
} from "@remotion/renderer";
import { getFfmpegPath } from "./lib/ffmpeg";
import { compToProjectId, isShortComp } from "./find-action-beats";
import {
  buildShortsCaptionPages,
  buildShortsSrt,
} from "../src/components/ShortsCaptions";
import type { CaptionChunk } from "../src/types";

interface ShortSpanEntry {
  clipStartSec: number;
  clipEndSec: number;
}

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length
    ? process.argv[idx + 1]
    : undefined;
}

function findShortConfigsInModule(
  mod: Record<string, unknown>
): Record<string, ShortSpanEntry> {
  const merged: Record<string, ShortSpanEntry> = {};
  for (const val of Object.values(mod)) {
    if (!val || typeof val !== "object") continue;
    for (const [k, entry] of Object.entries(val as Record<string, unknown>)) {
      if (
        entry &&
        typeof entry === "object" &&
        typeof (entry as ShortSpanEntry).clipStartSec === "number" &&
        typeof (entry as ShortSpanEntry).clipEndSec === "number"
      ) {
        merged[k] = entry as ShortSpanEntry;
      }
    }
  }
  return merged;
}

async function tryExportSrts(
  projectId: string,
  targetIds: readonly string[]
): Promise<void> {
  const projectDir = path.join(process.cwd(), "src", "projects", projectId);
  const storyDataPath = path.join(projectDir, "storyData.ts");
  const shortsDir = path.join(projectDir, "shorts");
  if (!existsSync(storyDataPath) || !existsSync(shortsDir)) return;

  let chunks: readonly CaptionChunk[] = [];
  try {
    const storyMod = (await import(pathToFileURL(storyDataPath).href)) as {
      CAPTION_CHUNKS?: readonly CaptionChunk[];
    };
    chunks = storyMod.CAPTION_CHUNKS ?? [];
  } catch {
    return;
  }
  if (chunks.length === 0) return;

  const configs: Record<string, ShortSpanEntry> = {};
  for (const entry of readdirSync(shortsDir)) {
    if (!/\.(ts|tsx)$/i.test(entry)) continue;
    try {
      const mod = (await import(
        pathToFileURL(path.join(shortsDir, entry)).href
      )) as Record<string, unknown>;
      Object.assign(configs, findShortConfigsInModule(mod));
    } catch {
      // Ignore non-config modules or TSX files without matching runtime exports
    }
  }

  for (const id of targetIds) {
    const cfg = configs[id];
    if (!cfg) continue;
    const pages = buildShortsCaptionPages(
      chunks,
      cfg.clipStartSec,
      cfg.clipEndSec,
      3
    );
    const srtPath = path.join("output", `${id.toLowerCase()}.srt`);
    writeFileSync(srtPath, buildShortsSrt(pages, cfg.clipStartSec), "utf-8");
    console.log(`SRT exported: ${srtPath} (${pages.length} pages)`);
  }
}

async function main() {
  const compArg = parseArg("--comp");
  const projectArg = parseArg("--project");
  const positionalComps = process.argv
    .slice(2)
    .filter(
      (a, i, arr) =>
        !a.startsWith("-") &&
        arr[i - 1] !== "--comp" &&
        arr[i - 1] !== "--project"
    );

  const requestedIds = compArg
    ? compArg
        .split(/[\s,]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    : positionalComps;

  mkdirSync("output/shorts-qa", { recursive: true });

  console.log("Bundling project once for Shorts QA stills...");
  const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
  const browser = await openBrowser("chrome", {
    browserExecutable:
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    chromiumOptions: { gl: "angle" },
  });
  const ffmpeg = getFfmpegPath();

  try {
    const allComps = await getCompositions(serveUrl, {
      puppeteerInstance: browser,
    });

    const selected = allComps.filter((c) => {
      if (requestedIds.length > 0) {
        return requestedIds.includes(c.id);
      }
      if (projectArg) {
        return (
          compToProjectId(c.id) === projectArg &&
          (isShortComp(c.id) || c.width < c.height)
        );
      }
      return isShortComp(c.id) || c.width < c.height;
    });

    if (selected.length === 0) {
      throw new Error(
        `No matching 9:16 Shorts compositions found (comp=${compArg ?? "any"}, project=${projectArg ?? "any"}).`
      );
    }

    // Export sidecar SRT files grouped by project
    const byProject = new Map<string, string[]>();
    for (const c of selected) {
      const pid = compToProjectId(c.id);
      const list = byProject.get(pid) ?? [];
      list.push(c.id);
      byProject.set(pid, list);
    }
    for (const [pid, ids] of byProject.entries()) {
      await tryExportSrts(pid, ids);
    }

    for (const comp of selected) {
      const frames = [
        8,
        Math.round(comp.durationInFrames * 0.36),
        Math.round(comp.durationInFrames * 0.68),
        Math.max(0, comp.durationInFrames - 20),
      ];
      const dir = path.join("output/shorts-qa", comp.id);
      mkdirSync(dir, { recursive: true });

      for (let i = 0; i < frames.length; i++) {
        const outFile = path.join(dir, `f-${i}.png`);
        await renderStill({
          composition: comp,
          serveUrl,
          output: outFile,
          frame: frames[i],
          puppeteerInstance: browser,
        });
        console.log(`  ${comp.id} frame ${frames[i]} -> ${outFile}`);
      }

      const sheetPath = path.join(
        "output",
        `${comp.id.toLowerCase()}-qa-sheet.png`
      );
      execFileSync(
        ffmpeg,
        [
          "-y",
          "-i",
          path.join(dir, "f-%d.png"),
          "-vf",
          "scale=360:640,tile=4x1",
          "-frames:v",
          "1",
          "-update",
          "1",
          sheetPath,
        ],
        { stdio: "inherit" }
      );
      console.log(`9:16 QA sheet ready: ${sheetPath}`);
    }
  } finally {
    await browser.close({ silent: false });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
