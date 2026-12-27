import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { CaptionChunk, SpeakerBadgeStyle } from "../types";

export const BanglaSubtitle: React.FC<{
  chunks: CaptionChunk[];
  fps?: number;
  speakerStyles?: Record<string, SpeakerBadgeStyle>;
  variant?: "default" | "cinematic";
}> = ({ chunks, fps = 30, speakerStyles = {}, variant = "default" }) => {
  const frame = useCurrentFrame();
  const timeSec = frame / fps;

  const activeChunk = chunks.find(
    (c) => timeSec >= c.startSec - 0.08 && timeSec <= c.endSec
  );

  if (!activeChunk) return null;

  const isCinematic = variant === "cinematic";
  const fadeWindowIn = isCinematic ? 0.04 : 0.1;
  const fadeWindowOut = isCinematic ? 0.04 : 0.08;
  const fadeIn = interpolate(
    timeSec,
    [activeChunk.startSec - 0.06, activeChunk.startSec + fadeWindowIn],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fadeOut = interpolate(
    timeSec,
    [
      Math.max(activeChunk.startSec + fadeWindowIn, activeChunk.endSec - fadeWindowOut),
      activeChunk.endSec,
    ],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const opacity = Math.min(fadeIn, fadeOut);
  const slideUpPx = interpolate(
    timeSec,
    [activeChunk.startSec - 0.06, activeChunk.startSec + fadeWindowIn],
    [isCinematic ? 6 : 10, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const isMoral = activeChunk.speaker === "moral";
  const badge = speakerStyles[activeChunk.speaker];

  // For cinematic mode, pick strictly ONE active word so two words never glow yellow at once.
  let activeWordIdx = -1;
  if (isCinematic) {
    for (let i = 0; i < activeChunk.words.length; i++) {
      if (timeSec >= activeChunk.words[i].startSec - 0.03) {
        activeWordIdx = i;
      }
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: isCinematic ? (isMoral ? 78 : 58) : isMoral ? 70 : 44,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 120px",
        opacity,
        transform: `translateY(${slideUpPx.toFixed(1)}px)`,
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      {!isCinematic && badge && (
        <div
          style={{
            marginBottom: 10,
            padding: "4px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.85)",
            border: `2px solid ${badge.color}`,
            color: badge.color,
            fontSize: 22,
            fontWeight: 700,
            fontFamily: '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
            letterSpacing: "0.02em",
          }}
        >
          {badge.label}
        </div>
      )}

      <div
        style={{
          backgroundColor: isCinematic ? "rgba(15, 23, 42, 0.9)" : "rgba(2, 6, 23, 0.84)",
          border: isCinematic ? "none" : "2px solid rgba(148, 163, 184, 0.25)",
          boxShadow: isCinematic
            ? "0 12px 32px rgba(0, 0, 0, 0.5)"
            : "0 14px 40px rgba(0, 0, 0, 0.6)",
          borderRadius: isCinematic ? 999 : 20,
          padding: isCinematic ? "18px 46px" : "16px 36px",
          maxWidth: isCinematic ? 1280 : 1480,
          textAlign: "center",
          lineHeight: isCinematic ? 1.3 : 1.42,
        }}
      >
        {activeChunk.words.map((w, idx) => {
          const isSpoken = timeSec >= w.startSec - 0.04;
          const isCurrent = isCinematic
            ? idx === activeWordIdx
            : timeSec >= w.startSec - 0.04 && timeSec <= w.endSec + 0.1;
          const wordScale = interpolate(
            timeSec,
            [w.startSec - 0.04, w.startSec + 0.04, Math.max(w.startSec + 0.05, w.endSec), w.endSec + 0.1],
            [1, 1.08, 1.05, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

          return (
            <span
              key={`${activeChunk.id}-${idx}`}
              style={{
                display: "inline-block",
                marginRight: idx === activeChunk.words.length - 1 ? 0 : isCinematic ? 16 : 12,
                fontSize: isCinematic ? (isMoral ? 56 : 54) : isMoral ? 42 : 38,
                fontWeight: isCinematic ? 800 : 700,
                fontFamily:
                  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
                color: isCurrent
                  ? "#facc15"
                  : isCinematic || isSpoken
                    ? "#ffffff"
                    : "#cbd5e1",
                textShadow: isCurrent
                  ? "0 0 18px rgba(250, 204, 21, 0.45), 0 3px 6px rgba(0,0,0,0.9)"
                  : "0 3px 6px rgba(0,0,0,0.9)",
                transform: `scale(${wordScale.toFixed(3)})`,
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
