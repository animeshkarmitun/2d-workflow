import { existsSync, readFileSync, readdirSync } from "fs";
import { execFileSync } from "child_process";
import path from "path";

export interface ParsedSfxCue {
  name: string;
  filename: string;
  prompt: string;
  durationSeconds: number;
  loop: boolean;
  promptInfluence: number;
  lineIndex: number;
  afterText: string;
}

export interface ParsedBgmCue {
  name: string;
  filename: string;
  prompt: string;
  durationSeconds: number;
  loop: boolean;
  lineIndex: number;
  afterText: string;
}

const SFX_TAG_REGEX = /\[sfx\s*:\s*([^\]]+)\]/gi;
const BGM_TAG_REGEX = /\[bgm\s*:\s*([^\]]+)\]/gi;
const PAUSE_TAG_REGEX = /\[pause\s*:\s*(\d+(?:\.\d+)?)\s*s?\s*\]/gi;
const VISUAL_TAG_REGEX = /\[visual\s*:\s*[^\]]+\]/gi;

export function readRawScriptLines(projectDir: string): string[] {
  if (!existsSync(projectDir)) {
    throw new Error(`Project directory not found: ${projectDir}`);
  }
  const files = readdirSync(projectDir);
  const txtFile = files.find((f) => /\.txt$/i.test(f));
  const docxFile = files.find((f) => /\.docx$/i.test(f));

  if (txtFile) {
    return readFileSync(path.join(projectDir, txtFile), "utf-8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => Boolean(l) && !l.startsWith("#"));
  }

  if (docxFile) {
    const docxPath = path.join(projectDir, docxFile);
    const out = execFileSync(
      "python",
      [
        "-c",
        `import zipfile, xml.etree.ElementTree as ET, sys
with zipfile.ZipFile(sys.argv[1]) as z:
    tree = ET.fromstring(z.read("word/document.xml"))
ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
for p in tree.findall(".//w:p", ns):
    t = "".join(x.text for x in p.findall(".//w:t", ns) if x.text).strip()
    if t:
        print(t)`,
        docxPath,
      ],
      { encoding: "utf-8" }
    );
    return out
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => Boolean(l) && !l.startsWith("#"));
  }

  throw new Error(`No .txt or .docx script found in ${projectDir}`);
}

export function stripInlineSfxTags(line: string): string {
  return line.replace(SFX_TAG_REGEX, "").replace(/\s{2,}/g, " ").trim();
}

export function stripInlineBgmTags(line: string): string {
  return line.replace(BGM_TAG_REGEX, "").replace(/\s{2,}/g, " ").trim();
}

export function stripInlineVisualTags(line: string): string {
  return line.replace(VISUAL_TAG_REGEX, "").replace(/\s{2,}/g, " ").trim();
}

export function extractPauseSeconds(line: string): number | undefined {
  let maxPause: number | undefined;
  PAUSE_TAG_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PAUSE_TAG_REGEX.exec(line)) !== null) {
    const val = Math.min(20, Math.max(0.1, parseFloat(match[1])));
    maxPause = maxPause === undefined ? val : Math.max(maxPause, val);
  }
  return maxPause;
}

const DELIVERY_TAG_WORDS = [
  "whispers",
  "sighs",
  "laughs",
  "chuckles",
  "excited",
  "calm",
  "sad",
  "hesitates",
  "amused",
  "groans",
  "shouts",
  "softly",
  "sarcastic",
  "panicking",
  "scoffs",
  "crying",
  "angry",
  "tender",
  "fearful",
  "joyful",
  "shocked",
  "weak",
  "urgent",
  "dramatic",
  "warm",
] as const;

const DELIVERY_TAG_WORD_REGEX = new RegExp(
  `\\[(${DELIVERY_TAG_WORDS.join("|")})\\]`,
  "gi"
);

const CONTROL_META_TAG_REGEX =
  /\[(?:stability|speed|style)\s*:\s*\d+(?:\.\d+)?\]|\[(?:tone|emotion)\s*:\s*[^\]]+\]/gi;

export interface ParsedLineControls {
  ttsText: string;
  cleanText: string;
  emotions: string[];
  stabilityOverride?: number;
  speedOverride?: number;
  styleOverride?: number;
}

export function stripAudioDeliveryTags(text: string): string {
  return text
    .replace(DELIVERY_TAG_WORD_REGEX, "")
    .replace(CONTROL_META_TAG_REGEX, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Parses `[stability: X]`, `[speed: X]`, `[style: X]`, `[tone: ...]`, `[emotion: ...]`,
 * and ElevenLabs v4 delivery tags (`[panicking]`, `[whispers]`, `[sad]`, etc.).
 * Keeps native v4 acting tags in `ttsText` while removing all tags from `cleanText`.
 */
export function parseLineAudioControls(rawBody: string): ParsedLineControls {
  const stabMatch = rawBody.match(/\[stability\s*:\s*(\d+(?:\.\d+)?)\]/i);
  const speedMatch = rawBody.match(/\[speed\s*:\s*(\d+(?:\.\d+)?)\]/i);
  const styleMatch = rawBody.match(/\[style\s*:\s*(\d+(?:\.\d+)?)\]/i);

  const emotions: string[] = [];
  let m: RegExpExecArray | null;
  DELIVERY_TAG_WORD_REGEX.lastIndex = 0;
  while ((m = DELIVERY_TAG_WORD_REGEX.exec(rawBody)) !== null) {
    const tag = m[1].toLowerCase();
    if (!emotions.includes(tag)) emotions.push(tag);
  }

  const metaEmotionRegex = /\[(?:tone|emotion)\s*:\s*([^\]]+)\]/gi;
  while ((m = metaEmotionRegex.exec(rawBody)) !== null) {
    for (const part of m[1].split(/[,/|]+/)) {
      const tok = part.trim().toLowerCase();
      if (tok && !emotions.includes(tok)) emotions.push(tok);
    }
  }

  const ttsText = rawBody
    .replace(CONTROL_META_TAG_REGEX, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  const cleanText = stripAudioDeliveryTags(rawBody);

  return {
    ttsText,
    cleanText,
    emotions,
    stabilityOverride: stabMatch
      ? Math.min(1, Math.max(0, parseFloat(stabMatch[1])))
      : undefined,
    speedOverride: speedMatch
      ? Math.min(1.2, Math.max(0.7, parseFloat(speedMatch[1])))
      : undefined,
    styleOverride: styleMatch
      ? Math.min(1, Math.max(0, parseFloat(styleMatch[1])))
      : undefined,
  };
}

export function stripInlinePauseTags(line: string): string {
  return line.replace(PAUSE_TAG_REGEX, "").replace(/\s{2,}/g, " ").trim();
}

export function slugifySfxName(input: string): string {
  return input
    .toLowerCase()
    .replace(/^sfx-/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "custom-sfx";
}

export function parseSfxTagBody(
  rawBody: string,
  lineIndex: number,
  afterText: string
): ParsedSfxCue {
  // Supported formats:
  // [sfx: heavy rain outside]
  // [sfx: door-creak | Old wooden door creaking open | 2.5s | loop]
  // [sfx: thunder-crack | Loud thunderclap in rain, 3s]
  const pipeParts = rawBody.split("|").map((p) => p.trim()).filter(Boolean);

  let name = "";
  let prompt = "";
  let durationSeconds: number | undefined;
  let loop = false;

  const optionTokens: string[] = [];

  if (pipeParts.length >= 2) {
    name = slugifySfxName(pipeParts[0]);
    prompt = pipeParts[1];
    optionTokens.push(...pipeParts.slice(2));
  } else {
    prompt = pipeParts[0] ?? rawBody.trim();
  }

  // Also parse comma-separated options at end of prompt if provided (e.g. "Heavy rain, 15s, loop")
  const commaParts = prompt.split(",").map((p) => p.trim());
  const promptKeep: string[] = [];
  for (const part of commaParts) {
    if (/^loop$/i.test(part)) {
      loop = true;
    } else if (/^\d+(?:\.\d+)?s?$/i.test(part)) {
      durationSeconds = Math.min(30, Math.max(0.5, parseFloat(part)));
    } else {
      promptKeep.push(part);
    }
  }
  prompt = promptKeep.join(", ").trim() || rawBody.trim();

  for (const tok of optionTokens) {
    if (/^loop$/i.test(tok)) loop = true;
    const durMatch = tok.match(/^(\d+(?:\.\d+)?)\s*s?$/i);
    if (durMatch) {
      durationSeconds = Math.min(30, Math.max(0.5, parseFloat(durMatch[1])));
    }
  }

  if (!name) {
    name = slugifySfxName(prompt);
  }
  if (durationSeconds === undefined) {
    durationSeconds = loop ? 15 : 3.5;
  }

  return {
    name,
    filename: `sfx-${name}.mp3`,
    prompt,
    durationSeconds,
    loop,
    promptInfluence: loop ? 0.55 : 0.7,
    lineIndex,
    afterText,
  };
}

export function extractScriptSfxCues(rawLines: string[]): ParsedSfxCue[] {
  const cues: ParsedSfxCue[] = [];
  let spokenIndex = 0;
  let lastSpokenText = "";

  for (const line of rawLines) {
    if (/^\[scene\b/i.test(line)) continue;

    const spokenCandidate = stripInlineVisualTags(
      stripInlinePauseTags(stripInlineBgmTags(stripInlineSfxTags(line)))
    )
      .replace(/^\[([a-zA-Z0-9_-]+)\]\s*/, "")
      .trim();

    if (spokenCandidate) {
      lastSpokenText = spokenCandidate;
    }

    let match: RegExpExecArray | null;
    SFX_TAG_REGEX.lastIndex = 0;
    while ((match = SFX_TAG_REGEX.exec(line)) !== null) {
      cues.push(parseSfxTagBody(match[1], spokenIndex, lastSpokenText));
    }

    if (spokenCandidate) {
      spokenIndex++;
    }
  }

  return cues;
}

export function extractScriptBgmCues(rawLines: string[]): ParsedBgmCue[] {
  const cues: ParsedBgmCue[] = [];
  let spokenIndex = 0;
  let lastSpokenText = "";

  for (const line of rawLines) {
    if (/^\[scene\b/i.test(line)) continue;

    const spokenCandidate = stripInlineVisualTags(
      stripInlinePauseTags(stripInlineBgmTags(stripInlineSfxTags(line)))
    )
      .replace(/^\[([a-zA-Z0-9_-]+)\]\s*/, "")
      .trim();

    if (spokenCandidate) {
      lastSpokenText = spokenCandidate;
    }

    let match: RegExpExecArray | null;
    BGM_TAG_REGEX.lastIndex = 0;
    while ((match = BGM_TAG_REGEX.exec(line)) !== null) {
      const parsed = parseSfxTagBody(match[1], spokenIndex, lastSpokenText);
      const slug = parsed.name.replace(/^bgm-/, "");
      const durationSeconds = Math.min(180, Math.max(10, parsed.durationSeconds === 3.5 ? 25 : parsed.durationSeconds));
      cues.push({
        name: slug,
        filename: `bgm-${slug}.mp3`,
        prompt: parsed.prompt,
        durationSeconds,
        loop: parsed.loop || true,
        lineIndex: spokenIndex,
        afterText: lastSpokenText,
      });
    }

    if (spokenCandidate) {
      spokenIndex++;
    }
  }

  return cues;
}
