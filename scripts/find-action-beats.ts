import { existsSync, readFileSync } from "fs";
import path from "path";

export interface VoiceSegment {
  speaker: string;
  text: string;
  startSec: number;
  endSec: number;
}

export interface ActionBeat {
  frame: number;
  timeSec: number;
  text: string;
  speaker: string;
}

const ACTION_PATTERNS = [
  /হাত\s*ধরে/,
  /মাথায়\s*হাত/,
  /জড়িয়ে\s*ধরে/,
  /মাথা\s*নিচু/,
  /পায়ের\s*কাছে/,
  /তুলে\s*দিল/,
  /হাতে\s*নিয়ে/,
  /পড়ে\s*গেল/,
  /বের\s*করল/,
  /দরজা/,
  /দৌড়/,
  /hold(s|ing)?\s+hand/i,
  /hug(s|ging)?/i,
  /kneel(s|ing)?/i,
  /pick(s|ed)?\s+up/i,
  /drop(s|ped)?/i,
  /bow(s|ed)?\s+head/i,
];

export function compToProjectId(compId: string): string {
  const m = compId.match(/^Project(\d+)$/i);
  if (m) return `project-${m[1]}`;
  if (/^MainStory$/i.test(compId)) return "project-1";
  return compId.toLowerCase();
}

export function findActionBeats(project: string, fps: number): ActionBeat[] {
  const segPath = path.join(process.cwd(), "app-data", project, "voice-segments.json");
  if (!existsSync(segPath)) return [];

  const { segments } = JSON.parse(readFileSync(segPath, "utf-8")) as {
    segments: VoiceSegment[];
  };

  return segments
    .filter((s) => ACTION_PATTERNS.some((rx) => rx.test(s.text)))
    .map((m) => {
      const timeSec = (m.startSec + m.endSec) / 2;
      return {
        frame: Math.round(timeSec * fps),
        timeSec,
        text: m.text,
        speaker: m.speaker,
      };
    });
}

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

const isDirectRun =
  process.argv[1] && path.basename(process.argv[1]).startsWith("find-action-beats");

if (isDirectRun) {
  const project = parseArg("--project") ?? "project-2";
  const fps = Number(parseArg("--fps") ?? "24");
  const beats = findActionBeats(project, fps);

  console.log(`Found ${beats.length} physical-action beat(s) in ${project} @ ${fps} fps:\n`);
  for (const b of beats) {
    const mm = Math.floor(b.timeSec / 60);
    const ss = (b.timeSec % 60).toFixed(1).padStart(4, "0");
    console.log(`  [${mm}:${ss} | frame ${b.frame}] ${b.text}`);
  }

  const frames = beats.map((b) => b.frame).slice(0, 12);
  console.log(`\nSuggested batch-stills command (up to 12 frames):`);
  console.log(
    `npx tsx scripts/batch-stills.ts --comp ${project.replace(/^project-(\d+)$/, "Project$1")} --frames "${frames.join(",")}"`
  );
}
