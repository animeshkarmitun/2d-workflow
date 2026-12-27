import { existsSync, readFileSync, readdirSync, writeFileSync } from "fs";
import path from "path";
import {
  extractPauseSeconds,
  extractScriptBgmCues,
  extractScriptSfxCues,
  parseLineAudioControls,
  readRawScriptLines,
  stripInlineBgmTags,
  stripInlinePauseTags,
  stripInlineSfxTags,
  stripInlineVisualTags,
} from "./lib/script-parser";

const ROOT = process.cwd();

type ChannelLane = "drama" | "comedy";
type Severity = "critical" | "warning" | "info";

interface Finding {
  severity: Severity;
  category: string;
  message: string;
  location?: string;
}

interface ParsedReviewLine {
  rawLineNum: number;
  sceneIndex: number;
  sceneTitle: string;
  speaker: string;
  explicitSpeakerTag: boolean;
  cleanText: string;
  words: number;
  pauseAfterSec: number;
  explicitPause: boolean;
  hasSfx: boolean;
  hasBgm: boolean;
}

export interface YoutubeShortMeta {
  id: string;
  hookTitle: string;
  clipStartSec: number;
  clipEndSec: number;
  relatedFullVideoCta?: boolean;
}

export interface YoutubeMetaConfig {
  lane?: ChannelLane;
  title: string;
  synopsisBn: string;
  hashtags: string[];
  relatedNextVideo?: {
    title: string;
    url?: string;
  };
  shorts?: YoutubeShortMeta[];
}

const VISUAL_LEAK_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  { label: "kneeling / falling at feet", regex: /হাঁটু\s*গেড়ে|পা\s*জড়াইয়া|পা\s*জড়িয়ে|পায়ে\s*পড়/ },
  { label: "physical collapse / fall", regex: /মাটিতে\s*(?:ছিটকে|লুটাই|পড়ে|পড়ল)/ },
  { label: "body/prop carry description", regex: /পিঠে\s+[^\s]+\s+নিয়ে|ব্যাগ\s+হাতে|ছাতা\s+মাথায়|লাঠি\s+ঠুইকা/ },
  { label: "visible tears/shaking", regex: /চোখ\s*(?:দিয়া|থেকে)\s*পানি|চোখের\s*জল|কাঁপতে\s*কাঁপতে|থরথর\s*কইরা/ },
  { label: "posture / gaze description", regex: /দাঁড়াইয়া\s*(?:আছে|রইলো)|বইসা\s*(?:আছে|পড়লো)|তাকাইয়া\s*রইল|তাকিয়ে\s*থাকল|মাথা\s*নিচু|মুখ\s*ফিরাইয়া/ },
  { label: "movement / chasing action", regex: /ঘুরতাছে|দৌড়াইয়া|ছুটতে\s*গিয়ে|পায়ের\s*ছাপ/ },
];

const RURAL_MARKERS_REGEX =
  /(?:কইরা|হইয়া|আইসা|যাইবো|খাইয়া|থিকা|ক্যান|মইরা|বইসা|লইয়া|আইজ|পামু|দিমু|খামু|নাইলে|হুনছ|কইলাম|গেছস|করতাছ|ঘুরতাছ|পড়তাছ)/g;

const SHADHU_MARKERS_REGEX =
  /(?:^|\s)(?:করিল|হইল|বলিল|গেলেন|করিলেন|হইলেন|বলিলেন|যাইবেন|আসিলেন|তাহার|উহার|ইহার|কহিল|পড়িল|চলিল)(?=\s|[।,!?]|$)/g;

const SLAPSTICK_AUDIO_REGEX =
  /slide-whistle|(?:^|[-_])(?:comic|comedy|boing|twang|slapstick|clown|silly|jaw-harp)(?:$|[-_])/i;

const TRAGIC_AUDIO_REGEX = /(?:grief|tragic|funeral|heartbreak|mourning)/i;

function loadNarratorSpeakers(projectDir: string): Set<string> {
  const narrators = new Set<string>(["narrator"]);
  const castPath = path.join(projectDir, "cast-voices.json");
  if (!existsSync(castPath)) return narrators;
  try {
    const raw = JSON.parse(readFileSync(castPath, "utf-8")) as Record<
      string,
      { role?: string; voicePreset?: string }
    >;
    for (const [k, v] of Object.entries(raw)) {
      if (/narrator/i.test(k) || /narrator/i.test(v?.role ?? "")) {
        narrators.add(k.toLowerCase());
      }
    }
  } catch {
    // Ignore malformed cast-voices.json; validate-story.ts reports schema issues
  }
  return narrators;
}

function isNarratorSpeaker(speaker: string, narrators: ReadonlySet<string>): boolean {
  return narrators.has(speaker) || /narrator/i.test(speaker);
}

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function countBanglaChars(text: string): number {
  return (text.match(/[\u0980-\u09FF]/g) ?? []).length;
}

function countAsciiLetters(text: string): number {
  return (text.match(/[A-Za-z]/g) ?? []).length;
}

function parseReviewLines(projectDir: string): ParsedReviewLine[] {
  const rawLines = readRawScriptLines(projectDir);
  const parsed: ParsedReviewLine[] = [];
  let sceneIndex = 0;
  let sceneTitle = "(Intro / Before Scene 1)";

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i];
    const sceneMatch = rawLine.match(/^\[(Scene\s*\d+[^\]]*)\]/i);
    if (sceneMatch) {
      sceneIndex++;
      sceneTitle = sceneMatch[1].trim();
      continue;
    }

    const hasSfx = /\[sfx\s*:/i.test(rawLine);
    const hasBgm = /\[bgm\s*:/i.test(rawLine);
    const customPause = extractPauseSeconds(rawLine);

    const stripped = stripInlineVisualTags(
      stripInlinePauseTags(stripInlineBgmTags(stripInlineSfxTags(rawLine)))
    );

    if (!stripped) {
      if (customPause !== undefined && parsed.length > 0) {
        const prev = parsed[parsed.length - 1];
        prev.pauseAfterSec = Number((prev.pauseAfterSec + customPause).toFixed(3));
        prev.explicitPause = true;
      }
      continue;
    }

    const tagMatch = stripped.match(/^\[([a-zA-Z0-9_-]+)\]\s*(.+)$/);
    const explicitSpeakerTag = Boolean(tagMatch);
    const speaker = tagMatch ? tagMatch[1].toLowerCase() : "narrator";
    const bodyRaw = (tagMatch ? tagMatch[2] : stripped).trim();
    const controls = parseLineAudioControls(bodyRaw);
    if (!controls.cleanText) continue;

    parsed.push({
      rawLineNum: i + 1,
      sceneIndex,
      sceneTitle,
      speaker,
      explicitSpeakerTag,
      cleanText: controls.cleanText,
      words: countWords(controls.cleanText),
      pauseAfterSec: customPause ?? 0.35,
      explicitPause: customPause !== undefined,
      hasSfx,
      hasBgm,
    });
  }

  return parsed;
}

function estimateTotalSec(lines: readonly ParsedReviewLine[], lang: string): number {
  const wordsPerSec = lang === "en" ? 2.55 : 2.35;
  let words = 0;
  let pauses = 0;
  for (const l of lines) {
    words += l.words;
    pauses += l.pauseAfterSec;
  }
  return Math.round(words / wordsPerSec + pauses);
}

function getRecordedDurationSec(projectId: string): number | undefined {
  const storyDataPath = path.join(ROOT, "src", "projects", projectId, "storyData.ts");
  if (!existsSync(storyDataPath)) return undefined;
  const src = readFileSync(storyDataPath, "utf-8");
  const m = src.match(/TOTAL_DURATION_SEC\s*=\s*(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : undefined;
}

function extractTsxShortSpans(projectId: string): YoutubeShortMeta[] {
  const shortsDir = path.join(ROOT, "src", "projects", projectId, "shorts");
  if (!existsSync(shortsDir)) return [];

  const found: YoutubeShortMeta[] = [];
  for (const file of readdirSync(shortsDir)) {
    if (!/\.(ts|tsx)$/i.test(file)) continue;
    const src = readFileSync(path.join(shortsDir, file), "utf-8");
    const blockRegex =
      /(\w+Short\d+)\s*:\s*\{[\s\S]*?clipStartSec\s*:\s*(\d+(?:\.\d+)?)[\s\S]*?clipEndSec\s*:\s*(\d+(?:\.\d+)?)/g;
    let m: RegExpExecArray | null;
    while ((m = blockRegex.exec(src)) !== null) {
      const headlineMatch = src
        .slice(m.index, m.index + 600)
        .match(/hookHeadline\s*:\s*["'`]([^"'`]+)["'`]/);
      found.push({
        id: m[1],
        hookTitle: headlineMatch ? headlineMatch[1] : "",
        clipStartSec: parseFloat(m[2]),
        clipEndSec: parseFloat(m[3]),
      });
    }
  }
  return found;
}

function checkNarrationAndVisualLeaks(
  lines: readonly ParsedReviewLine[],
  narrators: ReadonlySet<string>,
  workflow: number,
  findings: Finding[]
): { narratorWords: number; totalWords: number; narratorPct: number } {
  let totalWords = 0;
  let narratorWords = 0;
  let consecutiveNarrator = 0;

  for (const l of lines) {
    totalWords += l.words;
    const isNarrator = isNarratorSpeaker(l.speaker, narrators);

    if (!l.explicitSpeakerTag) {
      findings.push({
        severity: "warning",
        category: "Speaker Tagging",
        location: `Line ${l.rawLineNum} (${l.sceneTitle})`,
        message: `Missing explicit [speaker] tag (silently defaults to [narrator]): "${l.cleanText.slice(0, 48)}..."`,
      });
    }

    if (isNarrator) {
      narratorWords += l.words;
      consecutiveNarrator++;
      if (consecutiveNarrator === 3) {
        findings.push({
          severity: "warning",
          category: "Book-Reading Pacing",
          location: `Line ${l.rawLineNum} (${l.sceneTitle})`,
          message: "3+ consecutive [narrator] lines without character dialogue — risk of book-reading fatigue.",
        });
      }

      for (const pat of VISUAL_LEAK_PATTERNS) {
        if (pat.regex.test(l.cleanText)) {
          findings.push({
            severity: "warning",
            category: "Show Don't Tell",
            location: `Line ${l.rawLineNum} (${l.sceneTitle})`,
            message: `[narrator] describes visible action (${pat.label}) — move to [visual: ...] + [sfx: ...] and let animation show it: "${l.cleanText.slice(0, 60)}..."`,
          });
          break;
        }
      }
    } else {
      consecutiveNarrator = 0;
    }

    if (l.words > 65 && !l.explicitPause) {
      findings.push({
        severity: "warning",
        category: "Monologue Length",
        location: `Line ${l.rawLineNum} (${l.sceneTitle})`,
        message: `[${l.speaker}] speaks ${l.words} words in one block without a pause/reaction break.`,
      });
    }
  }

  const narratorPct = totalWords > 0 ? Number(((narratorWords / totalWords) * 100).toFixed(1)) : 0;
  if (workflow === 3) {
    if (narratorPct > 10) {
      findings.push({
        severity: "critical",
        category: "Book-Reading Ratio (Workflow 3A)",
        message: `[narrator] accounts for ${narratorPct}% of words (${narratorWords}/${totalWords}) — Workflow 3A targets pure dialogue (0–5% narrator max).`,
      });
    } else if (narratorPct > 5) {
      findings.push({
        severity: "warning",
        category: "Book-Reading Ratio (Workflow 3A)",
        message: `[narrator] accounts for ${narratorPct}% of words (${narratorWords}/${totalWords}) — trim narrator toward <= 5% (ideally 0%) for Workflow 3A.`,
      });
    }
  } else if (narratorPct > 28) {
    findings.push({
      severity: "critical",
      category: "Book-Reading Ratio",
      message: `[narrator] accounts for ${narratorPct}% of words (${narratorWords}/${totalWords}) — target <= 18–20% so voice actors & animation carry the story.`,
    });
  } else if (narratorPct > 20) {
    findings.push({
      severity: "warning",
      category: "Book-Reading Ratio",
      message: `[narrator] accounts for ${narratorPct}% of words (${narratorWords}/${totalWords}) — consider trimming visual narration toward <= 18%.`,
    });
  }

  return { narratorWords, totalWords, narratorPct };
}

function checkDialectsAndSpeakerClarity(
  lines: readonly ParsedReviewLine[],
  narrators: ReadonlySet<string>,
  findings: Finding[]
): void {
  const speakerStyles = new Map<string, { rural: number; shadhu: number; sampleLoc?: string }>();

  for (const l of lines) {
    const ruralMatches = l.cleanText.match(RURAL_MARKERS_REGEX) ?? [];
    const shadhuMatches = l.cleanText.match(SHADHU_MARKERS_REGEX) ?? [];

    if (isNarratorSpeaker(l.speaker, narrators)) {
      if (ruralMatches.length > 0) {
        findings.push({
          severity: "warning",
          category: "Dialect Consistency",
          location: `Line ${l.rawLineNum} (${l.sceneTitle})`,
          message: `[narrator] uses rural slang (${Array.from(new Set(ruralMatches)).join(", ")}) — keep narrator in clean standard Bangla.`,
        });
      }
      continue;
    }

    const st = speakerStyles.get(l.speaker) ?? { rural: 0, shadhu: 0 };
    if (ruralMatches.length > 0) st.rural += ruralMatches.length;
    if (shadhuMatches.length > 0) {
      st.shadhu += shadhuMatches.length;
      st.sampleLoc = `Line ${l.rawLineNum}`;
    }
    speakerStyles.set(l.speaker, st);
  }

  for (const [spk, st] of speakerStyles) {
    if (st.rural > 0 && st.shadhu > 0) {
      findings.push({
        severity: "warning",
        category: "Dialect Consistency",
        location: st.sampleLoc,
        message: `[${spk}] mixes rural dialect (${st.rural}x) with formal Shadhu verb forms (${st.shadhu}x) — keep character register consistent.`,
      });
    }
  }

  // Detect rapid 3+ speaker exchanges with zero breathing room or SFX cues
  let runCount = 0;
  const runSpeakers = new Set<string>();
  let runHasBreath = false;
  let runStartLine = 0;

  for (const l of lines) {
    if (isNarratorSpeaker(l.speaker, narrators)) {
      runCount = 0;
      runSpeakers.clear();
      runHasBreath = false;
      continue;
    }
    if (runCount === 0) runStartLine = l.rawLineNum;
    runCount++;
    runSpeakers.add(l.speaker);
    if ((l.explicitPause && l.pauseAfterSec >= 0.28) || l.hasSfx) {
      runHasBreath = true;
    }
    if (runCount >= 5 && runSpeakers.size >= 3 && !runHasBreath) {
      findings.push({
        severity: "warning",
        category: "Speaker Clarity",
        location: `Lines ${runStartLine}–${l.rawLineNum} (${l.sceneTitle})`,
        message: `Rapid ${runCount}-turn exchange across ${runSpeakers.size} speakers (${Array.from(runSpeakers).join(", ")}) with no [pause] >= 0.28s or [sfx] beat — add vocal/visual breathing room.`,
      });
      runCount = 0;
      runSpeakers.clear();
      runHasBreath = false;
    }
  }
}

function checkHooksPacingAndTone(
  projectDir: string,
  lines: readonly ParsedReviewLine[],
  narrators: ReadonlySet<string>,
  lane: ChannelLane,
  workflow: number,
  findings: Finding[]
): void {
  const firstSceneNum = lines[0]?.sceneIndex ?? 0;
  const firstSceneLines = lines.filter((l) => l.sceneIndex === firstSceneNum);

  let leadingNarratorLines = 0;
  for (const l of firstSceneLines) {
    if (isNarratorSpeaker(l.speaker, narrators)) leadingNarratorLines++;
    else break;
  }
  if (leadingNarratorLines >= 2) {
    findings.push({
      severity: "warning",
      category: "Cold-Open Hook",
      location: firstSceneLines[0]?.sceneTitle,
      message: `Scene opens with ${leadingNarratorLines} narrator lines before any character speaks — start in media res with high-stakes dialogue within 3–5s.`,
    });
  }

  const maxSceneIndex = lines.reduce((m, l) => Math.max(m, l.sceneIndex), 0);
  const finalSceneNarratorWords = lines
    .filter((l) => l.sceneIndex === maxSceneIndex && isNarratorSpeaker(l.speaker, narrators))
    .reduce((sum, l) => sum + l.words, 0);

  if (finalSceneNarratorWords > 45) {
    findings.push({
      severity: "warning",
      category: "Ending Pacing",
      location: lines[lines.length - 1]?.sceneTitle,
      message: `Final scene has ${finalSceneNarratorWords} [narrator] words — avoid a preachy closing sermon; let the final visual beat and brief dialogue carry the moral.`,
    });
  }

  const rawLines = readRawScriptLines(projectDir);
  const sfxCues = extractScriptSfxCues(rawLines);
  const bgmCues = extractScriptBgmCues(rawLines);

  if (workflow === 3 && bgmCues.length === 0) {
    findings.push({
      severity: "warning",
      category: "Continuous Mood BGM (Workflow 3A)",
      message: `No [bgm: ...] cues found — Workflow 3A requires continuous mood BGM starting at 00:00 (ducked under dialogue).`,
    });
  }

  if (lane === "drama") {
    for (const cue of [...sfxCues, ...bgmCues]) {
      if (SLAPSTICK_AUDIO_REGEX.test(cue.name) || SLAPSTICK_AUDIO_REGEX.test(cue.prompt)) {
        findings.push({
          severity: "critical",
          category: "Tone Whiplash",
          message: `Slapstick audio cue "${cue.name}" found in '--lane drama' story — remove cartoon boings/comedy beds so audience profile stays consistent.`,
        });
      }
    }
  } else {
    for (const cue of bgmCues) {
      if (TRAGIC_AUDIO_REGEX.test(cue.name) || TRAGIC_AUDIO_REGEX.test(cue.prompt)) {
        findings.push({
          severity: "info",
          category: "Tone Check",
          message: `Heavy tragic BGM "${cue.name}" found in '--lane comedy' — confirm this shift is intentional.`,
        });
      }
    }
  }
}

function checkShortsAntiSpoiler(
  shorts: readonly YoutubeShortMeta[],
  totalSec: number,
  sourceLabel: string,
  findings: Finding[]
): void {
  if (totalSec <= 0) return;
  for (const s of shorts) {
    const dur = s.clipEndSec - s.clipStartSec;
    if (dur < 20 || dur > 59) {
      findings.push({
        severity: "warning",
        category: "Shorts Duration",
        location: `${sourceLabel}:${s.id}`,
        message: `Short duration is ${dur.toFixed(1)}s — keep YouTube Shorts strictly within 25–58s.`,
      });
    }
    const startRatio = s.clipStartSec / totalSec;
    const endRatio = s.clipEndSec / totalSec;
    if (startRatio >= 0.72 || endRatio >= 0.85) {
      findings.push({
        severity: "critical",
        category: "Shorts Ending Spoiler",
        location: `${sourceLabel}:${s.id}`,
        message: `Clip [${s.clipStartSec}s–${s.clipEndSec}s] lands in the climax/resolution zone (${Math.round(startRatio * 100)}%–${Math.round(endRatio * 100)}% of ${totalSec}s) — cut only opening conflict or cliffhangers so viewers click the full episode.`,
      });
    }
  }
}

function checkYoutubeMeta(
  projectDir: string,
  totalSec: number,
  findings: Finding[]
): YoutubeMetaConfig | undefined {
  const metaPath = path.join(projectDir, "youtube-meta.json");
  if (!existsSync(metaPath)) {
    findings.push({
      severity: "info",
      category: "YouTube Packaging",
      message: `No youtube-meta.json found in ${path.relative(ROOT, projectDir)} (run with --init-meta to scaffold one).`,
    });
    return undefined;
  }

  const meta = JSON.parse(readFileSync(metaPath, "utf-8")) as YoutubeMetaConfig;
  const title = (meta.title ?? "").trim();
  if (!title) {
    findings.push({ severity: "critical", category: "YouTube Title", message: "youtube-meta.json 'title' is empty." });
  } else {
    if (title.length > 95) {
      findings.push({
        severity: "warning",
        category: "YouTube Title",
        message: `Title is ${title.length} chars (keep <= 85–95 chars so mobile viewers see the full curiosity hook).`,
      });
    }
    const pipeCount = (title.match(/\|/g) ?? []).length;
    if (pipeCount > 1) {
      findings.push({
        severity: "warning",
        category: "YouTube Title",
        message: `Title has ${pipeCount} '|' separators — use at most 1 clean suffix (e.g. ' | Bangla Cartoon').`,
      });
    }
    if (/[^\s]\||\|[^\s]/.test(title)) {
      findings.push({
        severity: "warning",
        category: "YouTube Title",
        message: "Missing spaces around '|' in title — format as 'Title | Bangla Cartoon'.",
      });
    }
  }

  const syn = (meta.synopsisBn ?? "").trim();
  if (!syn || syn.length < 40) {
    findings.push({
      severity: "warning",
      category: "YouTube Synopsis",
      message: "synopsisBn is too short — write 4–5 compelling Bangla story lines teasing the conflict.",
    });
  } else {
    const bn = countBanglaChars(syn);
    const en = countAsciiLetters(syn);
    if (en > bn) {
      findings.push({
        severity: "warning",
        category: "YouTube Synopsis",
        message: "synopsisBn has more English letters than Bangla — avoid English SEO walls; lead with Bangla storytelling.",
      });
    }
  }

  const tags = meta.hashtags ?? [];
  if (tags.length < 3 || tags.length > 5) {
    findings.push({
      severity: "warning",
      category: "YouTube Hashtags",
      message: `Use strictly 3–5 relevant hashtags (found ${tags.length}).`,
    });
  }
  for (const t of tags) {
    if (!t.startsWith("#") || /\s/.test(t)) {
      findings.push({
        severity: "warning",
        category: "YouTube Hashtags",
        message: `Invalid hashtag '${t}' — must start with '#' and contain no spaces.`,
      });
    }
  }

  if (!meta.relatedNextVideo?.title) {
    findings.push({
      severity: "warning",
      category: "End-Screen Funnel",
      message: "relatedNextVideo is empty — specify the next channel story for the YouTube End Screen.",
    });
  }

  if (meta.shorts && meta.shorts.length > 0) {
    checkShortsAntiSpoiler(meta.shorts, totalSec, "youtube-meta.json", findings);
    for (const s of meta.shorts) {
      if (!s.relatedFullVideoCta) {
        findings.push({
          severity: "warning",
          category: "Shorts Funnel",
          location: `youtube-meta.json:${s.id}`,
          message: "Set relatedFullVideoCta: true and link the full episode in YouTube Studio's Related Video field.",
        });
      }
    }
  }

  return meta;
}

function initYoutubeMetaTemplate(projectId: string, projectDir: string, lane: ChannelLane): void {
  const metaPath = path.join(projectDir, "youtube-meta.json");
  if (existsSync(metaPath)) {
    console.log(`youtube-meta.json already exists at ${metaPath}`);
    return;
  }
  const template: YoutubeMetaConfig = {
    lane,
    title: `${projectId} — এখানে আকর্ষণীয় বাংলা শিরোনাম লিখুন | Bangla Cartoon`,
    synopsisBn:
      "এখানে ৪–৫ লাইনের বাংলা গল্পের সংক্ষিপ্ত বিবরণ লিখুন।\nদর্শকের কৌতূহল জাগিয়ে তুলুন, কিন্তু শেষ পরিণতি ফাঁস করবেন না।\n\nগল্পের চশমা (Golper Choshma)-য় প্রতিদিন নতুন বাংলা নৈতিক ও পারিবারিক গল্প দেখতে সাবস্ক্রাইব করুন।",
    hashtags: [
      "#BanglaGolpo",
      "#BanglaAnimation",
      "#BanglaMoralStory",
      "#GolperChoshma",
    ],
    relatedNextVideo: {
      title: "পরবর্তী গল্পের নাম লিখুন (End Screen Funnel)",
      url: "",
    },
    shorts: [],
  };
  writeFileSync(metaPath, JSON.stringify(template, null, 2) + "\n", "utf-8");
  console.log(`Created packaging template: ${metaPath}`);
}

function main(): void {
  const project = parseArg("--project") ?? process.argv.slice(2).find((a) => !a.startsWith("-"));
  if (!project) {
    throw new Error(
      "Usage: npx tsx scripts/review-story.ts --project <project-id> [--lane drama|comedy] [--workflow 1|2|3a] [--lang bn|en] [--init-meta] [--strict] [--json]"
    );
  }

  const lang = parseArg("--lang") ?? "bn";
  const laneArg = (parseArg("--lane") ?? "drama").toLowerCase();
  const lane: ChannelLane = laneArg === "comedy" ? "comedy" : "drama";
  const workflowRaw = (parseArg("--workflow") ?? "2").trim().toLowerCase();
  const workflow = workflowRaw === "1" ? 1 : workflowRaw === "3" || workflowRaw === "3a" ? 3 : 2;
  const strict = hasFlag("--strict");
  const jsonMode = hasFlag("--json");

  const projectDir = path.join(ROOT, "app-data", project);
  if (!existsSync(projectDir)) {
    throw new Error(`Project directory not found: ${projectDir}`);
  }

  if (hasFlag("--init-meta")) {
    initYoutubeMetaTemplate(project, projectDir, lane);
  }

  const lines = parseReviewLines(projectDir);
  const narrators = loadNarratorSpeakers(projectDir);
  const estSec = estimateTotalSec(lines, lang);
  const totalSec = getRecordedDurationSec(project) ?? estSec;

  const findings: Finding[] = [];
  const stats = checkNarrationAndVisualLeaks(lines, narrators, workflow, findings);
  checkDialectsAndSpeakerClarity(lines, narrators, findings);
  checkHooksPacingAndTone(projectDir, lines, narrators, lane, workflow, findings);

  const tsxShorts = extractTsxShortSpans(project);
  if (tsxShorts.length > 0) {
    checkShortsAntiSpoiler(tsxShorts, totalSec, "shorts/*.tsx", findings);
  }
  checkYoutubeMeta(projectDir, totalSec, findings);

  const criticals = findings.filter((f) => f.severity === "critical");
  const warnings = findings.filter((f) => f.severity === "warning");
  const infos = findings.filter((f) => f.severity === "info");

  const verdict =
    criticals.length > 0 ? "FAIL" : warnings.length >= 4 ? "NEEDS REVISION" : warnings.length > 0 ? "PASS WITH NOTES" : "PASS";

  if (jsonMode) {
    console.log(
      JSON.stringify(
        {
          project,
          lane,
          workflow,
          verdict,
          totalWords: stats.totalWords,
          narratorWords: stats.narratorWords,
          narratorPct: stats.narratorPct,
          totalDurationSec: totalSec,
          counts: {
            critical: criticals.length,
            warning: warnings.length,
            info: infos.length,
          },
          findings,
        },
        null,
        2
      )
    );
  } else {
    console.log(`\n=== Story Editorial & Packaging Review: ${project} (lane: ${lane}, workflow: ${workflow}) ===`);
    console.log(
      `Lines: ${lines.length} | Words: ${stats.totalWords} | Narrator: ${stats.narratorWords} (${stats.narratorPct}%) | Est/Actual Duration: ${Math.floor(totalSec / 60)}m ${totalSec % 60}s`
    );
    console.log(`Verdict: ${verdict} (${criticals.length} critical, ${warnings.length} warnings, ${infos.length} notes)\n`);

    const printGroup = (label: string, icon: string, list: Finding[]) => {
      if (list.length === 0) return;
      console.log(`${label}:`);
      for (const f of list) {
        const loc = f.location ? ` [${f.location}]` : "";
        console.log(`  ${icon} (${f.category})${loc} ${f.message}`);
      }
      console.log("");
    };

    printGroup("CRITICAL ISSUES", "x", criticals);
    printGroup("WARNINGS", "!", warnings);
    printGroup("NOTES", "-", infos);
  }

  if (strict && verdict === "FAIL") {
    process.exit(1);
  }
}

main();
