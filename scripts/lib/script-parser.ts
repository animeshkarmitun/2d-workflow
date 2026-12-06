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

const SFX_TAG_REGEX = /\[sfx\s*:\s*([^\]]+)\]/gi;
const PAUSE_TAG_REGEX = /\[pause\s*:\s*(\d+(?:\.\d+)?)\s*s?\s*\]/gi;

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
      .filter(Boolean);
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
      .filter(Boolean);
  }

  throw new Error(`No .txt or .docx script found in ${projectDir}`);
}

export function stripInlineSfxTags(line: string): string {
  return line.replace(SFX_TAG_REGEX, "").replace(/\s{2,}/g, " ").trim();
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

export function stripAudioDeliveryTags(text: string): string {
  return text
    .replace(/\[(?:whispers|sighs|laughs|chuckles|excited|calm|sad|hesitates|amused|groans|shouts|softly|sarcastic|stability\s*:\s*\d+(?:\.\d+)?)\]/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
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

    const spokenCandidate = stripInlinePauseTags(stripInlineSfxTags(line))
      .replace(/^\[([a-zA-Z_-]+)\]\s*/, "")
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
