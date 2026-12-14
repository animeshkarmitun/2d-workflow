import { existsSync, readFileSync } from "fs";
import path from "path";
import {
  buildUnifiedPresetMap,
  readScriptLines,
  type CastVoicesConfig,
} from "./generate-voice";
import {
  extractScriptBgmCues,
  extractScriptSfxCues,
  readRawScriptLines,
} from "./lib/script-parser";

const ROOT = process.cwd();
const AUDIO_DIR = path.join(ROOT, "public", "audio");

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

function main() {
  const project = parseArg("--project") ?? process.argv.slice(2).find((a) => !a.startsWith("-"));
  if (!project) {
    throw new Error("Usage: npx tsx scripts/validate-story.ts --project <project-id> [--lang bn|en] [--target-min 12] [--target-max 14]");
  }

  const lang = parseArg("--lang") ?? "bn";
  const targetMin = parseFloat(parseArg("--target-min") ?? "0");
  const targetMax = parseFloat(parseArg("--target-max") ?? "0");

  const projectDir = path.join(ROOT, "app-data", project);
  const rawLines = readRawScriptLines(projectDir);
  const { lines, leadingPauseSec } = readScriptLines(projectDir);
  const presetMap = buildUnifiedPresetMap(lang, projectDir);

  const castPath = path.join(projectDir, "cast-voices.json");
  const hasCastConfig = existsSync(castPath);
  const castConfig = hasCastConfig
    ? (JSON.parse(readFileSync(castPath, "utf-8")) as CastVoicesConfig)
    : {};
  const castKeys = new Set(Object.keys(castConfig).map((k) => k.toLowerCase()));

  // Per-speaker stats & runtime estimation (~2.35 spoken words/sec in natural Bangla TTS)
  const wordsPerSec = lang === "en" ? 2.55 : 2.35;
  const speakerCounts = new Map<string, { lines: number; words: number }>();
  let totalWords = 0;
  let totalPauseSec = leadingPauseSec;

  for (const l of lines) {
    const words = l.cleanText.split(/\s+/).filter(Boolean).length;
    const prev = speakerCounts.get(l.speaker) ?? { lines: 0, words: 0 };
    speakerCounts.set(l.speaker, {
      lines: prev.lines + 1,
      words: prev.words + words,
    });
    totalWords += words;
    totalPauseSec += l.pauseAfterSec;
  }

  // Scene breakdown from [Scene ...] headers
  const sceneStats: Array<{ title: string; lines: number; words: number; pauses: number }> = [];
  let curScene = { title: "(Intro / Before Scene 1)", lines: 0, words: 0, pauses: 0 };
  for (const raw of rawLines) {
    const sceneMatch = raw.match(/^\[(Scene\s*\d+[^\]]*)\]/i);
    if (sceneMatch) {
      if (curScene.lines > 0 || sceneStats.length > 0) {
        sceneStats.push(curScene);
      }
      curScene = { title: sceneMatch[1], lines: 0, words: 0, pauses: 0 };
      continue;
    }
    const clean = raw
      .replace(/\[(?:sfx|bgm|pause|visual|stability|speed|style|tone|emotion)\s*:[^\]]+\]/gi, "")
      .replace(/\[[a-z0-9_-]+\]/gi, "")
      .trim();
    if (!clean) continue;
    curScene.lines++;
    curScene.words += clean.split(/\s+/).filter(Boolean).length;
    const pMatch = raw.match(/\[pause\s*:\s*(\d+(?:\.\d+)?)/i);
    curScene.pauses += pMatch ? parseFloat(pMatch[1]) : 0.35;
  }
  if (curScene.lines > 0) sceneStats.push(curScene);

  const estSec = Math.round(totalWords / wordsPerSec + totalPauseSec);
  const estMin = Number((estSec / 60).toFixed(2));

  const sfxCues = extractScriptSfxCues(rawLines);
  const bgmCues = extractScriptBgmCues(rawLines);
  const missingSfx = Array.from(new Set(sfxCues.map((c) => c.filename))).filter(
    (f) => !existsSync(path.join(AUDIO_DIR, f))
  );
  const missingBgm = Array.from(new Set(bgmCues.map((c) => c.filename))).filter(
    (f) => !existsSync(path.join(AUDIO_DIR, f))
  );

  // Check missing cast mappings and duplicate voiceId collisions
  const errors: string[] = [];
  const warnings: string[] = [];
  const voiceIdToSpeakers = new Map<string, string[]>();

  if (!hasCastConfig) {
    warnings.push(`cast-voices.json not found in app-data/${project} (recommended for strict gender/age casting).`);
  }

  for (const [spk] of speakerCounts) {
    if (hasCastConfig && !castKeys.has(spk)) {
      errors.push(`Speaker [${spk}] in script is missing from cast-voices.json.`);
    }
    const preset = presetMap[spk];
    if (!preset) {
      errors.push(`Speaker [${spk}] has no matching voice preset.`);
      continue;
    }
    const list = voiceIdToSpeakers.get(preset.voiceId) ?? [];
    list.push(spk);
    voiceIdToSpeakers.set(preset.voiceId, list);
  }

  for (const [vid, spks] of voiceIdToSpeakers) {
    if (spks.length > 1) {
      warnings.push(
        `VoiceId ${vid} is shared by multiple speakers (${spks.join(", ")}) — ensure pitch/formant/eq differences are distinct.`
      );
    }
  }

  if (targetMin > 0 && estMin < targetMin) {
    warnings.push(`Estimated runtime ${estMin}m is below target minimum ${targetMin}m.`);
  }
  if (targetMax > 0 && estMin > targetMax) {
    warnings.push(`Estimated runtime ${estMin}m exceeds target maximum ${targetMax}m.`);
  }

  console.log(`\n=== Story Dry-Run Report: ${project} ===`);
  console.log(`Spoken lines: ${lines.length} | Words: ${totalWords} | Pauses: ${totalPauseSec.toFixed(1)}s`);
  console.log(`Estimated runtime: ~${estMin} min (${Math.floor(estSec / 60)}m ${estSec % 60}s @ ${wordsPerSec} wps)`);

  console.log(`\nSpeakers (${speakerCounts.size}):`);
  for (const [spk, st] of speakerCounts) {
    const p = presetMap[spk];
    const castPreset = castConfig[spk]?.voicePreset ?? "(preset)";
    console.log(
      `  [${spk}] lines=${st.lines}, words=${st.words} -> ${castPreset} (${p?.gender ?? "?"}/${p?.ageGroup ?? "?"}${p?.variation ? `, pitch=${p.variation.pitchFactor}` : ""})`
    );
  }

  console.log(`\nScenes (${sceneStats.length}):`);
  for (const sc of sceneStats) {
    const sec = Math.round(sc.words / wordsPerSec + sc.pauses);
    console.log(`  - ${sc.title}: ${sc.lines} lines, ${sc.words} words (~${Math.floor(sec / 60)}m ${sec % 60}s)`);
  }

  console.log(
    `\nAudio cues: ${sfxCues.length} SFX (${missingSfx.length} uncached), ${bgmCues.length} BGM (${missingBgm.length} uncached)`
  );
  if (missingSfx.length > 0) console.log(`  Uncached SFX: ${missingSfx.join(", ")}`);
  if (missingBgm.length > 0) console.log(`  Uncached BGM: ${missingBgm.join(", ")}`);

  if (warnings.length > 0) {
    console.log(`\nWarnings:`);
    warnings.forEach((w) => console.log(`  ! ${w}`));
  }
  if (errors.length > 0) {
    console.error(`\nErrors:`);
    errors.forEach((e) => console.error(`  x ${e}`));
    process.exit(1);
  }
  console.log(`\nDry-run status: PASS\n`);
}

main();
