import "dotenv/config";
import { execFileSync } from "child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "fs";
import path from "path";
import { getFfmpegPath } from "./lib/ffmpeg";

export type VoiceGender = "male" | "female";
export type VoiceAgeGroup = "child" | "young" | "middle" | "elder";
export type VoiceEqProfile = "neutral" | "warm" | "bright" | "crisp" | "elder";

export interface VoiceVariationConfig {
  /** Pitch multiplier (<1 deeper, >1 brighter), e.g. 0.95 */
  pitchFactor: number;
  /** Subtle formant/vocal-tract shift ratio (0.94–1.06), e.g. 0.97 */
  formantFactor: number;
  /** Playback tempo multiplier (0.85–1.15), e.g. 1.0 */
  tempoFactor: number;
  eqProfile: VoiceEqProfile;
}

export interface VoiceTtsDefaults {
  stability: number;
  similarityBoost: number;
  style: number;
  speed: number;
  useSpeakerBoost: boolean;
}

export interface LibraryVoiceEntry {
  slug: string;
  displayName: string;
  gender: VoiceGender;
  ageGroup: VoiceAgeGroup;
  categoryKey: `${VoiceGender}.${VoiceAgeGroup}`;
  language: string;
  roles: string[];
  elevenLabsVoiceId: string;
  baseVoiceSlug?: string;
  variation: VoiceVariationConfig;
  ttsDefaults: VoiceTtsDefaults;
  sourceFile?: string;
  variedFile?: string;
  auditionFile?: string;
  createdAt: string;
}

export interface VoiceLibraryRegistry {
  version: 1;
  updatedAt: string;
  categories: Record<string, string[]>;
  voices: Record<string, LibraryVoiceEntry>;
}

const ROOT = process.cwd();
export const VOICE_LIB_DIR = path.join(ROOT, "app-data", "voice-library");
export const VOICE_REGISTRY_PATH = path.join(VOICE_LIB_DIR, "registry.json");

const CATEGORY_KEYS: Array<`${VoiceGender}.${VoiceAgeGroup}`> = [
  "male.child",
  "male.young",
  "male.middle",
  "male.elder",
  "female.child",
  "female.young",
  "female.middle",
  "female.elder",
];

function emptyRegistry(): VoiceLibraryRegistry {
  const categories: Record<string, string[]> = {};
  for (const key of CATEGORY_KEYS) categories[key] = [];
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    categories,
    voices: {},
  };
}

export function loadVoiceLibraryRegistry(): VoiceLibraryRegistry {
  if (!existsSync(VOICE_REGISTRY_PATH)) {
    return emptyRegistry();
  }
  const parsed = JSON.parse(
    readFileSync(VOICE_REGISTRY_PATH, "utf-8")
  ) as VoiceLibraryRegistry;
  for (const key of CATEGORY_KEYS) {
    if (!parsed.categories[key]) parsed.categories[key] = [];
  }
  return parsed;
}

export function saveVoiceLibraryRegistry(reg: VoiceLibraryRegistry): void {
  mkdirSync(VOICE_LIB_DIR, { recursive: true });
  reg.updatedAt = new Date().toISOString();
  // Rebuild sorted category index from voices
  const categories: Record<string, string[]> = {};
  for (const key of CATEGORY_KEYS) categories[key] = [];
  for (const entry of Object.values(reg.voices)) {
    const key = `${entry.gender}.${entry.ageGroup}` as `${VoiceGender}.${VoiceAgeGroup}`;
    if (!categories[key]) categories[key] = [];
    if (!categories[key].includes(entry.slug)) {
      categories[key].push(entry.slug);
    }
  }
  reg.categories = categories;
  writeFileSync(VOICE_REGISTRY_PATH, JSON.stringify(reg, null, 2), "utf-8");
}

function getEqFilter(eq: VoiceEqProfile): string {
  switch (eq) {
    case "warm":
      return "equalizer=f=210:t=q:w=1.2:g=2.4,equalizer=f=3200:t=q:w=1.4:g=-1.2";
    case "bright":
      return "equalizer=f=220:t=q:w=1.2:g=-1.2,equalizer=f=3600:t=q:w=1.3:g=2.4";
    case "crisp":
      return "equalizer=f=2800:t=q:w=1.2:g=2.0,equalizer=f=6500:t=q:w=1.5:g=1.5";
    case "elder":
      return "equalizer=f=260:t=q:w=1.2:g=1.8,equalizer=f=1800:t=q:w=1.1:g=1.6,equalizer=f=5800:t=q:w=1.4:g=-2.2";
    case "neutral":
    default:
      return "equalizer=f=240:t=q:w=1.2:g=1.0";
  }
}

/**
 * Cleans and subtly alters pitch/formant/EQ of an audio file using FFmpeg + librubberband
 * so a cloned voice becomes a distinct character voice rather than mirroring the raw speaker.
 */
export function buildVariationFilterChain(
  variation: VoiceVariationConfig,
  forPreCloneCleanup = false
): string {
  const filters: string[] = [];
  if (forPreCloneCleanup) {
    filters.push("highpass=f=85", "lowpass=f=11500", "afftdn=nf=-22");
  }

  // Gentle vocal-tract formant shift via sample-rate shift + rubberband compensation
  const f = variation.formantFactor;
  const p = variation.pitchFactor;
  const t = variation.tempoFactor;

  if (Math.abs(f - 1) > 0.002) {
    const rate = Math.round(44100 * f);
    const compPitch = Number((p / f).toFixed(4));
    const compTempo = Number((t / f).toFixed(4));
    filters.push(
      "aresample=44100",
      `asetrate=${rate}`,
      `rubberband=pitch=${compPitch}:tempo=${compTempo}:formant=preserved`,
      "aresample=44100"
    );
  } else if (Math.abs(p - 1) > 0.002 || Math.abs(t - 1) > 0.002) {
    filters.push(`rubberband=pitch=${p}:tempo=${t}:formant=preserved`);
  }

  filters.push(getEqFilter(variation.eqProfile));
  if (forPreCloneCleanup) {
    filters.push("acompressor=threshold=-20dB:ratio=2.5:attack=12:release=140");
  }
  filters.push("loudnorm=I=-16:TP=-1.5:LRA=11");
  return filters.join(",");
}

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

function requireApiKey(): string {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) {
    throw new Error("ELEVENLABS_API_KEY is missing from environment (.env)");
  }
  return key;
}

async function fetchSubscriptionInfo(apiKey: string) {
  const res = await fetch("https://api.elevenlabs.io/v1/user/subscription", {
    headers: { "xi-api-key": apiKey },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) {
    throw new Error(`ElevenLabs subscription check failed (${res.status})`);
  }
  return (await res.json()) as {
    tier: string;
    voice_limit: number;
    can_use_instant_voice_cloning: boolean;
    character_count: number;
    character_limit: number;
  };
}

async function fetchAccountVoiceCount(apiKey: string): Promise<number> {
  const res = await fetch("https://api.elevenlabs.io/v1/voices", {
    headers: { "xi-api-key": apiKey },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) return 0;
  const data = (await res.json()) as {
    voices?: Array<{ category?: string }>;
  };
  return (data.voices ?? []).filter((v) => v.category !== "premade").length;
}

async function uploadIvcVoice(
  apiKey: string,
  opts: {
    name: string;
    audioPath: string;
    description: string;
    labels: Record<string, string>;
  }
): Promise<string> {
  const form = new FormData();
  form.append("name", opts.name);
  form.append("description", opts.description);
  form.append("remove_background_noise", "true");
  form.append("labels", JSON.stringify(opts.labels));

  const bytes = readFileSync(opts.audioPath);
  const blob = new Blob([bytes], { type: "audio/mpeg" });
  form.append("files", blob, path.basename(opts.audioPath));

  const res = await fetch("https://api.elevenlabs.io/v1/voices/add", {
    method: "POST",
    headers: { "xi-api-key": apiKey },
    body: form,
    signal: AbortSignal.timeout(45000),
  });

  const body = (await res.json()) as { voice_id?: string; detail?: unknown };
  if (!res.ok || !body.voice_id) {
    throw new Error(
      `ElevenLabs IVC upload failed (${res.status}): ${JSON.stringify(body.detail ?? body)}`
    );
  }
  return body.voice_id;
}

async function generateAuditionSample(
  apiKey: string,
  entry: LibraryVoiceEntry,
  sampleText: string
): Promise<string> {
  const auditionsDir = path.join(VOICE_LIB_DIR, "auditions");
  mkdirSync(auditionsDir, { recursive: true });
  const rawOut = path.join(auditionsDir, `${entry.slug}-raw.mp3`);
  const finalOut = path.join(auditionsDir, `${entry.slug}.mp3`);

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${entry.elevenLabsVoiceId}?output_format=mp3_44100_192`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: sampleText,
        model_id: "eleven_v4",
        language_code: entry.language,
        voice_settings: {
          stability: entry.ttsDefaults.stability,
          similarity_boost: entry.ttsDefaults.similarityBoost,
          style: entry.ttsDefaults.style,
          speed: entry.ttsDefaults.speed,
          use_speaker_boost: entry.ttsDefaults.useSpeakerBoost,
        },
      }),
      signal: AbortSignal.timeout(30000),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Audition TTS failed (${res.status}): ${errText}`);
  }

  const arr = Buffer.from(await res.arrayBuffer());
  writeFileSync(rawOut, arr);

  const ffmpeg = getFfmpegPath();
  // Apply variant post-processing (only if this entry is a derived acoustic variant or has non-1 post pitch)
  const postVariation: VoiceVariationConfig = entry.baseVoiceSlug
    ? entry.variation
    : { pitchFactor: 1, formantFactor: 1, tempoFactor: 1, eqProfile: "neutral" };
  const af = buildVariationFilterChain(postVariation, false);

  execFileSync(
    ffmpeg,
    ["-y", "-i", rawOut, "-af", af, "-ar", "44100", "-acodec", "libmp3lame", "-ab", "192k", finalOut],
    { stdio: "ignore" }
  );

  return path.relative(ROOT, finalOut).replace(/\\/g, "/");
}

async function cmdIngest() {
  const inputPath = parseArg("--input");
  const slug = parseArg("--slug")?.toLowerCase().replace(/[^a-z0-9_]+/g, "_");
  const displayName = parseArg("--name") ?? slug ?? "Custom Voice";
  const gender = (parseArg("--gender") ?? "male") as VoiceGender;
  const ageGroup = (parseArg("--age") ?? "middle") as VoiceAgeGroup;
  const roles = (parseArg("--roles") ?? "character")
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);
  const language = parseArg("--lang") ?? "bn";
  const pitchFactor = parseFloat(parseArg("--pitch") ?? "0.955");
  const formantFactor = parseFloat(parseArg("--formant") ?? "0.975");
  const tempoFactor = parseFloat(parseArg("--tempo") ?? "1.0");
  const eqProfile = (parseArg("--eq") ?? "warm") as VoiceEqProfile;
  const noUpload = process.argv.includes("--no-upload");
  const manualVoiceId = parseArg("--voice-id");

  if (!inputPath || !slug) {
    throw new Error(
      "Usage: npx tsx scripts/voice-library.ts ingest --input <audio> --slug <id> --name <DisplayName> --gender <male|female> --age <child|young|middle|elder> --roles <a,b>"
    );
  }
  if (!existsSync(inputPath)) {
    throw new Error(`Input audio not found: ${inputPath}`);
  }

  const categoryKey = `${gender}.${ageGroup}` as `${VoiceGender}.${VoiceAgeGroup}`;
  const folderTag = `${gender}-${ageGroup}`;
  const rawDir = path.join(VOICE_LIB_DIR, "raw", folderTag);
  const variedDir = path.join(VOICE_LIB_DIR, "varied", folderTag);
  mkdirSync(rawDir, { recursive: true });
  mkdirSync(variedDir, { recursive: true });

  const ext = path.extname(inputPath) || ".ogg";
  const rawCopyPath = path.join(rawDir, `${slug}${ext}`);
  copyFileSync(inputPath, rawCopyPath);

  const variedPath = path.join(variedDir, `${slug}.mp3`);
  const variation: VoiceVariationConfig = {
    pitchFactor,
    formantFactor,
    tempoFactor,
    eqProfile,
  };
  const af = buildVariationFilterChain(variation, true);

  console.log(`Processing acoustic variation (${slug}) -> ${variedPath}...`);
  execFileSync(
    getFfmpegPath(),
    [
      "-y",
      "-i",
      rawCopyPath,
      "-af",
      af,
      "-ar",
      "44100",
      "-ac",
      "1",
      "-acodec",
      "libmp3lame",
      "-ab",
      "192k",
      variedPath,
    ],
    { stdio: "inherit" }
  );

  let elevenLabsVoiceId = manualVoiceId ?? "LOCAL_ONLY";
  if (!noUpload && !manualVoiceId) {
    const apiKey = requireApiKey();
    const sub = await fetchSubscriptionInfo(apiKey);
    const used = await fetchAccountVoiceCount(apiKey);
    console.log(`ElevenLabs slots: ${used}/${sub.voice_limit} used (tier=${sub.tier})`);
    if (used >= sub.voice_limit) {
      throw new Error(
        `No ElevenLabs voice slots left (${used}/${sub.voice_limit}). Free a slot or use add-variant.`
      );
    }
    const elAge =
      ageGroup === "elder"
        ? "old"
        : ageGroup === "middle"
          ? "middle_aged"
          : "young";
    elevenLabsVoiceId = await uploadIvcVoice(apiKey, {
      name: `Studio - ${displayName} (${gender}/${ageGroup})`,
      audioPath: variedPath,
      description: `Studio Bangla character voice [${slug}] (${gender}, ${ageGroup}) - roles: ${roles.join(", ")}. Acoustically varied from contributor sample.`,
      labels: {
        language,
        gender,
        age: elAge,
        accent: "bangladeshi",
        use_case: "characters_animation",
      },
    });
    console.log(`Created ElevenLabs custom voice: ${elevenLabsVoiceId}`);
  }

  const reg = loadVoiceLibraryRegistry();
  const entry: LibraryVoiceEntry = {
    slug,
    displayName,
    gender,
    ageGroup,
    categoryKey,
    language,
    roles,
    elevenLabsVoiceId,
    variation,
    ttsDefaults: {
      stability: ageGroup === "young" ? 0.25 : 0.3,
      similarityBoost: 0.68,
      style: 0.15,
      speed: ageGroup === "elder" ? 0.93 : 1.0,
      useSpeakerBoost: true,
    },
    sourceFile: path.relative(ROOT, rawCopyPath).replace(/\\/g, "/"),
    variedFile: path.relative(ROOT, variedPath).replace(/\\/g, "/"),
    createdAt: new Date().toISOString(),
  };

  reg.voices[slug] = entry;
  saveVoiceLibraryRegistry(reg);
  console.log(`Registered '${slug}' under category [${categoryKey}] in ${VOICE_REGISTRY_PATH}`);
}

async function cmdAddVariant() {
  const baseSlug = parseArg("--base")?.toLowerCase();
  const slug = parseArg("--slug")?.toLowerCase().replace(/[^a-z0-9_]+/g, "_");
  const displayName = parseArg("--name") ?? slug ?? "Variant Voice";
  const ageGroup = parseArg("--age") as VoiceAgeGroup | undefined;
  const rolesArg = parseArg("--roles");
  const pitchFactor = parseFloat(parseArg("--pitch") ?? "1.0");
  const formantFactor = parseFloat(parseArg("--formant") ?? "1.0");
  const tempoFactor = parseFloat(parseArg("--tempo") ?? "1.0");
  const eqProfile = (parseArg("--eq") ?? "neutral") as VoiceEqProfile;
  const stability = parseFloat(parseArg("--stability") ?? "0.28");
  const style = parseFloat(parseArg("--style") ?? "0.18");
  const speed = parseFloat(parseArg("--speed") ?? "1.0");

  if (!baseSlug || !slug) {
    throw new Error(
      "Usage: npx tsx scripts/voice-library.ts add-variant --base <base-slug> --slug <new-slug> --name <DisplayName> [--age elder] [--pitch 0.94] [--speed 0.92]"
    );
  }

  const reg = loadVoiceLibraryRegistry();
  const base = reg.voices[baseSlug];
  if (!base) {
    throw new Error(`Base voice '${baseSlug}' not found in registry.`);
  }

  const resolvedAge = ageGroup ?? base.ageGroup;
  const entry: LibraryVoiceEntry = {
    slug,
    displayName,
    gender: base.gender,
    ageGroup: resolvedAge,
    categoryKey: `${base.gender}.${resolvedAge}`,
    language: base.language,
    roles: rolesArg
      ? rolesArg.split(",").map((r) => r.trim()).filter(Boolean)
      : base.roles,
    elevenLabsVoiceId: base.elevenLabsVoiceId,
    baseVoiceSlug: base.slug,
    variation: { pitchFactor, formantFactor, tempoFactor, eqProfile },
    ttsDefaults: {
      stability,
      similarityBoost: base.ttsDefaults.similarityBoost,
      style,
      speed,
      useSpeakerBoost: true,
    },
    createdAt: new Date().toISOString(),
  };

  reg.voices[slug] = entry;
  saveVoiceLibraryRegistry(reg);
  console.log(
    `Added acoustic variant '${slug}' -> base '${base.slug}' (${entry.categoryKey}, 0 extra ElevenLabs slots used)`
  );
}

async function cmdAudition() {
  const slug = parseArg("--slug")?.toLowerCase();
  const text =
    parseArg("--text") ??
    "আরে ভাই, সকাল থিকা দোকানে বইসা আছি—এক কাপ গরম চা লন, মনটা ভালো হইয়া যাইব!";
  if (!slug) {
    throw new Error("Usage: npx tsx scripts/voice-library.ts audition --slug <id> [--text \"...\"]");
  }
  const reg = loadVoiceLibraryRegistry();
  const entry = reg.voices[slug];
  if (!entry) {
    throw new Error(`Voice '${slug}' not found in registry.`);
  }
  const apiKey = requireApiKey();
  const rel = await generateAuditionSample(apiKey, entry, text);
  entry.auditionFile = rel;
  reg.voices[slug] = entry;
  saveVoiceLibraryRegistry(reg);
  console.log(`Audition sample saved: ${rel}`);
}

async function cmdList() {
  const reg = loadVoiceLibraryRegistry();
  console.log("=== Studio Organized Voice Library ===");
  for (const [cat, slugs] of Object.entries(reg.categories)) {
    if (slugs.length === 0) continue;
    console.log(`\n[${cat}]`);
    for (const s of slugs) {
      const v = reg.voices[s];
      const tag = v.baseVoiceSlug ? `variant of ${v.baseVoiceSlug}` : "base IVC";
      console.log(
        `  - ${v.slug} (${v.displayName}) | ${tag} | pitch=${v.variation.pitchFactor}, formant=${v.variation.formantFactor}, speed=${v.ttsDefaults.speed}, eq=${v.variation.eqProfile} | roles: ${v.roles.join(", ")}`
      );
    }
  }
  if (process.env.ELEVENLABS_API_KEY) {
    const sub = await fetchSubscriptionInfo(process.env.ELEVENLABS_API_KEY);
    const used = await fetchAccountVoiceCount(process.env.ELEVENLABS_API_KEY);
    console.log(`\nElevenLabs Account Slots: ${used}/${sub.voice_limit} used (${sub.voice_limit - used} free)`);
  }
}

async function main() {
  const cmd = process.argv[2];
  if (cmd === "ingest") await cmdIngest();
  else if (cmd === "add-variant") await cmdAddVariant();
  else if (cmd === "audition") await cmdAudition();
  else if (cmd === "list") await cmdList();
  else {
    throw new Error(
      "Usage: npx tsx scripts/voice-library.ts <ingest|add-variant|audition|list> [options]"
    );
  }
}

const isDirectRun =
  process.argv[1] && path.basename(process.argv[1]).startsWith("voice-library");
if (isDirectRun) {
  main().catch((err) => {
    console.error("voice-library failed:", err);
    process.exit(1);
  });
}
