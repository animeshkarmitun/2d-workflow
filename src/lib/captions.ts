import type { AudioEnvelopeJson, CaptionChunk, WordTiming } from "../types";

const SENTENCE_BREAK_PUNCTUATION = /[।!?]["”']?$/;

/**
 * Groups Scribe word timings into balanced, orphan-free subtitle chunks.
 */
export function buildCaptionChunks(
  words: WordTiming[],
  options: {
    transformWord?: (word: string, index: number) => string;
    detectSpeaker?: (words: string[], chunkStartSec: number) => string;
  } = {}
): CaptionChunk[] {
  const spoken = words.filter((w) => w.type === "word");
  const clauses: Array<Array<{ text: string; startSec: number; endSec: number }>> = [];
  let current: Array<{ text: string; startSec: number; endSec: number }> = [];

  spoken.forEach((w, idx) => {
    const cleanText = options.transformWord ? options.transformWord(w.text, idx) : w.text;
    const prev = current[current.length - 1];
    const hasLongGap = prev && w.start - prev.endSec > 0.45;

    if (hasLongGap && current.length > 0) {
      clauses.push(current);
      current = [];
    }

    current.push({ text: cleanText, startSec: w.start, endSec: w.end });

    if (
      SENTENCE_BREAK_PUNCTUATION.test(cleanText) ||
      ((cleanText.endsWith(",") || cleanText.endsWith("—")) && current.length >= 4)
    ) {
      clauses.push(current);
      current = [];
    }
  });
  if (current.length > 0) clauses.push(current);

  // Merge single-word pause fragments into adjacent clause
  const merged: Array<Array<{ text: string; startSec: number; endSec: number }>> = [];
  for (let i = 0; i < clauses.length; i++) {
    const clause = clauses[i];
    if (clause.length === 1 && i + 1 < clauses.length) {
      clauses[i + 1] = [...clause, ...clauses[i + 1]];
      continue;
    }
    merged.push(clause);
  }

  const balanced: Array<Array<{ text: string; startSec: number; endSec: number }>> = [];
  for (const clause of merged) {
    if (clause.length <= 8) {
      balanced.push(clause);
    } else {
      const mid = Math.ceil(clause.length / 2);
      balanced.push(clause.slice(0, mid));
      balanced.push(clause.slice(mid));
    }
  }

  return balanced.map((chunkWords, id) => {
    const startSec = chunkWords[0].startSec;
    const endSec = chunkWords[chunkWords.length - 1].endSec + 0.14;
    return {
      id,
      startSec,
      endSec,
      words: chunkWords,
      speaker: options.detectSpeaker
        ? options.detectSpeaker(
            chunkWords.map((w) => w.text),
            startSec
          )
        : "narrator",
    };
  });
}

/**
 * Returns smoothed 0..1 mouth openness from the extracted 30fps RMS audio envelope.
 */
export function getEnvelopeMouthActivity(
  envelope: AudioEnvelopeJson,
  timeSec: number,
  activeStartSec: number,
  activeEndSec: number
): number {
  if (timeSec < activeStartSec || timeSec > activeEndSec) return 0;
  const idx = Math.max(
    0,
    Math.min(envelope.frames.length - 1, Math.round(timeSec * envelope.fps))
  );
  const prev = envelope.frames[Math.max(0, idx - 1)] ?? 0;
  const curr = envelope.frames[idx] ?? 0;
  const next = envelope.frames[Math.min(envelope.frames.length - 1, idx + 1)] ?? 0;
  return Number((prev * 0.25 + curr * 0.5 + next * 0.25).toFixed(3));
}
