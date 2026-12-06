import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import type { CameraShot } from "../../../components/CameraRig";
import { CARTOON_SPRINGS } from "../../../lib/cartoonMotion";
import { END_CARD_TEXT, FPS, ON_SCREEN_CARDS } from "../storyData";

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

export function computeActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / duration));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const LocationPillOverlay: React.FC<{
  globalSec: number;
  sceneStartSec: number;
}> = ({ globalSec, sceneStartSec }) => {
  const frame = useCurrentFrame();
  const active = ON_SCREEN_CARDS.find(
    (c) =>
      c.variant !== "title" &&
      globalSec >= c.startSec &&
      globalSec < c.endSec
  );
  if (!active) return null;

  const enterFrame = Math.max(
    0,
    Math.round((active.startSec - sceneStartSec) * FPS)
  );
  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(
    globalSec,
    [active.endSec - 0.35, active.endSec],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 44,
        left: 56,
        padding: "10px 26px",
        borderRadius: 999,
        backgroundColor: "rgba(15, 23, 42, 0.86)",
        border: "2.5px solid #fbbf24",
        boxShadow: "0 12px 30px rgba(2, 6, 23, 0.55)",
        color: "#fef3c7",
        fontSize: 30,
        fontWeight: 700,
        fontFamily: FONT_STACK,
        transform: `scale(${0.86 + pop * 0.14})`,
        opacity: Math.min(1, pop) * fadeOut,
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      {active.text}
    </div>
  );
};

export const TitleCardOverlay: React.FC<{
  globalSec: number;
  sceneStartSec: number;
}> = ({ globalSec, sceneStartSec }) => {
  const frame = useCurrentFrame();
  const titleCard = ON_SCREEN_CARDS.find((c) => c.variant === "title");
  if (!titleCard || globalSec < titleCard.startSec || globalSec >= titleCard.endSec) {
    return null;
  }

  const enterFrame = Math.max(
    0,
    Math.round((titleCard.startSec - sceneStartSec) * FPS)
  );
  const titlePop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const titleScale = interpolate(titlePop, [0, 1], [0.76, 1]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          padding: "28px 72px",
          borderRadius: 28,
          backgroundColor: "rgba(15, 23, 42, 0.88)",
          border: "5px solid #fbbf24",
          boxShadow:
            "0 24px 60px rgba(2, 6, 23, 0.65), inset 0 0 28px rgba(251, 191, 36, 0.18)",
          transform: `scale(${titleScale})`,
          opacity: titlePop,
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: "#fef3c7",
            fontSize: 96,
            fontWeight: 800,
            letterSpacing: 1,
            lineHeight: 1.15,
            textShadow: "0 4px 18px rgba(0, 0, 0, 0.6)",
            fontFamily: FONT_STACK,
          }}
        >
          {titleCard.text}
        </div>
        <div
          style={{
            marginTop: 8,
            color: "#fbbf24",
            fontSize: 32,
            fontWeight: 700,
            fontFamily: FONT_STACK,
          }}
        >
          পর্ব ৪ — মন্টু মিয়া সিরিজ
        </div>
      </div>
    </div>
  );
};

export const EndCardOverlay: React.FC<{
  enterFrame: number;
}> = ({ enterFrame }) => {
  const frame = useCurrentFrame();
  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps: FPS,
    config: CARTOON_SPRINGS.gentleEmotion,
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 140px",
        pointerEvents: "none",
        zIndex: 45,
      }}
    >
      <div
        style={{
          padding: "40px 64px",
          borderRadius: 28,
          backgroundColor: "rgba(15, 23, 42, 0.9)",
          border: "4px solid #fbbf24",
          boxShadow: "0 24px 60px rgba(2, 6, 23, 0.72)",
          transform: `scale(${0.92 + pop * 0.08})`,
          opacity: pop,
          textAlign: "center",
          maxWidth: 1320,
        }}
      >
        <div
          style={{
            color: "#fbbf24",
            fontSize: 30,
            fontWeight: 700,
            marginBottom: 14,
            fontFamily: FONT_STACK,
          }}
        >
          চলবে…
        </div>
        <div
          style={{
            color: "#fef3c7",
            fontSize: 44,
            fontWeight: 700,
            lineHeight: 1.45,
            fontFamily: FONT_STACK,
          }}
        >
          {END_CARD_TEXT}
        </div>
      </div>
    </div>
  );
};
