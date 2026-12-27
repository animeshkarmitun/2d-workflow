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
    maxWords?: number;
  } = {}
): CaptionChunk[] {
  const maxWords = Math.max(2, options.maxWords ?? 8);
  const commaBreakMin = Math.min(4, Math.max(2, Math.floor(maxWords * 0.75)));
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
      ((cleanText.endsWith(",") || cleanText.endsWith("—")) && current.length >= commaBreakMin)
    ) {
      clauses.push(current);
      current = [];
    }
  });
  if (current.length > 0) clauses.push(current);

  // Merge single-word pause fragments into adjacent clause (only if not separated by a long cutaway gap)
  const merged: Array<Array<{ text: string; startSec: number; endSec: number }>> = [];
  for (let i = 0; i < clauses.length; i++) {
    const clause = clauses[i];
    if (clause.length === 1 && i + 1 < clauses.length) {
      const gapToNext = clauses[i + 1][0].startSec - clause[0].endSec;
      if (gapToNext <= 0.7) {
        clauses[i + 1] = [...clause, ...clauses[i + 1]];
        continue;
      }
    }
    merged.push(clause);
  }

  const balanced: Array<Array<{ text: string; startSec: number; endSec: number }>> = [];
  for (const clause of merged) {
    if (clause.length <= maxWords) {
      balanced.push(clause);
    } else {
      const parts = Math.ceil(clause.length / maxWords);
      const step = Math.ceil(clause.length / parts);
      for (let start = 0; start < clause.length; start += step) {
        balanced.push(clause.slice(start, start + step));
      }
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
