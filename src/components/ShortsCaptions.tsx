import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CaptionChunk, SpeakerBadgeStyle } from "../types";

export interface ShortsCaptionWord {
  text: string;
  startSec: number;
  endSec: number;
}

export interface ShortsCaptionPage {
  id: string;
  speaker: string;
  startSec: number;
  endSec: number;
  words: ShortsCaptionWord[];
}

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

/**
 * Splits full-story CaptionChunks into compact 2-4 word mobile-friendly pages
 * clipped strictly to [clipStartSec, clipEndSec] in global story time.
 */
export function buildShortsCaptionPages(
  chunks: readonly CaptionChunk[],
  clipStartSec: number,
  clipEndSec: number,
  maxWordsPerPage = 3
): ShortsCaptionPage[] {
  const pages: ShortsCaptionPage[] = [];
  let pageCounter = 0;

  for (const chunk of chunks) {
    if (chunk.endSec <= clipStartSec || chunk.startSec >= clipEndSec) {
      continue;
    }

    const visibleWords = chunk.words.filter(
      (w) => w.endSec > clipStartSec + 0.02 && w.startSec < clipEndSec - 0.02
    );
    if (visibleWords.length === 0) continue;

    let i = 0;
    while (i < visibleWords.length) {
      let take = Math.min(maxWordsPerPage, visibleWords.length - i);
      // Avoid leaving a 1-word orphan page at the tail of a chunk
      if (visibleWords.length - (i + take) === 1 && take < 4) {
        take += 1;
      }

      const slice = visibleWords.slice(i, i + take);
      const startSec = Math.max(clipStartSec, slice[0].startSec);
      const endSec = Math.min(clipEndSec, slice[slice.length - 1].endSec);

      pages.push({
        id: `sp-${chunk.id}-${pageCounter++}`,
        speaker: chunk.speaker,
        startSec,
        endSec,
        words: slice,
      });

      i += take;
    }
  }

  return pages;
}

/**
 * Formats seconds into SRT timestamp "HH:MM:SS,mmm".
 */
function formatSrtTime(sec: number): string {
  const clamped = Math.max(0, sec);
  const hours = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000);
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

/**
 * Generates an accessible sidecar SRT string from ShortsCaptionPages relative to clipStartSec.
 */
export function buildShortsSrt(
  pages: readonly ShortsCaptionPage[],
  clipStartSec: number
): string {
  return pages
    .map((p, idx) => {
      const start = formatSrtTime(p.startSec - clipStartSec);
      const end = formatSrtTime(p.endSec - clipStartSec);
      const line = p.words.map((w) => w.text).join(" ");
      return `${idx + 1}\n${start} --> ${end}\n${line}\n`;
    })
    .join("\n");
}

export const ShortsCaptions: React.FC<{
  chunks: readonly CaptionChunk[];
  clipStartSec: number;
  clipEndSec: number;
  speakerStyles?: Record<string, SpeakerBadgeStyle>;
  bottomPx?: number;
}> = ({
  chunks,
  clipStartSec,
  clipEndSec,
  speakerStyles = {},
  bottomPx = 400,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalSec = clipStartSec + frame / fps;

  const pages = React.useMemo(
    () => buildShortsCaptionPages(chunks, clipStartSec, clipEndSec, 3),
    [chunks, clipStartSec, clipEndSec]
  );

  const activePage = pages.find(
    (p) => globalSec >= p.startSec - 0.05 && globalSec <= p.endSec + 0.08
  );

  if (!activePage) return null;

  const badge = speakerStyles[activePage.speaker];

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 132,
        bottom: bottomPx,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 60,
      }}
    >
      {badge && (
        <div
          style={{
            marginBottom: 10,
            padding: "4px 18px",
            borderRadius: 999,
            backgroundColor: "rgba(2, 6, 23, 0.86)",
            border: `2.5px solid ${badge.color}`,
            color: badge.color,
            fontSize: 24,
            fontWeight: 700,
            fontFamily: FONT_STACK,
            boxShadow: "0 6px 18px rgba(0,0,0,0.55)",
          }}
        >
          {badge.label}
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "8px 16px",
          textAlign: "center",
          lineHeight: 1.25,
          padding: "8px 14px",
        }}
      >
        {activePage.words.map((w, idx) => {
          const enterFrame = (w.startSec - clipStartSec) * fps;
          const pop = spring({
            frame: Math.max(0, frame - enterFrame),
            fps,
            config: { damping: 12, mass: 0.6, stiffness: 220 },
          });
          const isPreStart = frame < enterFrame - 1;
          const isCurrent =
            globalSec >= w.startSec - 0.04 && globalSec <= w.endSec + 0.09;
          const scale = isPreStart
            ? 0.88
            : interpolate(pop, [0, 1], [0.72, isCurrent ? 1.08 : 1.0]);

          return (
            <span
              key={`${activePage.id}-${idx}`}
              style={{
                display: "inline-block",
                fontSize: 58,
                fontWeight: 700,
                fontFamily: FONT_STACK,
                color: isCurrent
                  ? "#FFE45E"
                  : isPreStart
                    ? "#CBD5E1"
                    : "#FFFFFF",
                opacity: isPreStart ? 0.72 : 1,
                paintOrder: "stroke fill",
                WebkitTextStroke: "11px #020617",
                textShadow: isCurrent
                  ? "0 0 24px rgba(250, 204, 21, 0.55), 0 6px 14px rgba(0, 0, 0, 0.95)"
                  : "0 6px 14px rgba(0, 0, 0, 0.95)",
                transform: `scale(${scale.toFixed(3)})`,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
