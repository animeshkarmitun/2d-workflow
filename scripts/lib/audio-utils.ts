import { createWriteStream } from "fs";
import { Readable } from "stream";
import { pipeline } from "stream/promises";

/**
 * Persists an ElevenLabs SDK audio response (Web ReadableStream, Node Readable, or AsyncIterable) to disk.
 */
export async function saveStreamToFile(stream: unknown, outPath: string): Promise<void> {
  if (stream && typeof (stream as { getReader?: unknown }).getReader === "function") {
    const nodeStream = Readable.fromWeb(stream as import("stream/web").ReadableStream);
    await pipeline(nodeStream, createWriteStream(outPath));
    return;
  }
  if (stream instanceof Readable) {
    await pipeline(stream, createWriteStream(outPath));
    return;
  }
  if (stream && typeof (stream as AsyncIterable<Uint8Array>)[Symbol.asyncIterator] === "function") {
    const nodeStream = Readable.from(stream as AsyncIterable<Uint8Array>);
    await pipeline(nodeStream, createWriteStream(outPath));
    return;
  }
  throw new Error("Unsupported audio stream type returned by ElevenLabs SDK");
}
