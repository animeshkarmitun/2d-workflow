import { execFileSync } from "child_process";

/**
 * Resolves the bundled FFmpeg binary provided by Python's imageio-ffmpeg package.
 */
export function getFfmpegPath(): string {
  return execFileSync(
    "python",
    ["-c", "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"],
    { encoding: "utf-8" }
  ).trim();
}
