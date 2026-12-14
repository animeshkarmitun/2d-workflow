import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { StoryShell } from "./StoryShell";

export interface ShortPanKeyframe {
  sec: number;
  x?: number;
  y?: number;
  extraZoom?: number;
}

export interface ShortSfxCueInput {
  id: string;
  file: string;
  startSec: number;
  endSec: number;
  loop: boolean;
  volume: number;
}

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

/**
 * Root 9:16 (1080x1920) shell guaranteeing Hind Siliguri font readiness.
 */
export const ShortsShell: React.FC<{
  backgroundColor?: string;
  children: React.ReactNode;
}> = ({ backgroundColor = "#020617", children }) => {
  return (
    <StoryShell backgroundColor={backgroundColor}>
      <AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill>
    </StoryShell>
  );
};

/**
 * Reframes a 1920x1080 scene inside 1080x1920 with zero black borders,
 * smooth speaker-tracking pan offsets, and deterministic spring punch-ins.
 */
export const ShortsViewport: React.FC<{
  baseScale?: number;
  baseY?: number;
  panKeyframes?: readonly ShortPanKeyframe[];
  punchAtSecs?: readonly number[];
  children: React.ReactNode;
}> = ({
  baseScale = 1.82,
  baseY = -75,
  panKeyframes = [],
  punchAtSecs = [],
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localSec = frame / fps;

  let offsetX = 0;
  let offsetY = baseY;
  let extraZoom = 1;

  if (panKeyframes.length > 0) {
    if (localSec <= panKeyframes[0].sec) {
      offsetX = panKeyframes[0].x ?? 0;
      offsetY = panKeyframes[0].y ?? baseY;
      extraZoom = panKeyframes[0].extraZoom ?? 1;
    } else if (localSec >= panKeyframes[panKeyframes.length - 1].sec) {
      const last = panKeyframes[panKeyframes.length - 1];
      offsetX = last.x ?? 0;
      offsetY = last.y ?? baseY;
      extraZoom = last.extraZoom ?? 1;
    } else {
      for (let i = 0; i < panKeyframes.length - 1; i++) {
        const a = panKeyframes[i];
        const b = panKeyframes[i + 1];
        if (localSec >= a.sec && localSec < b.sec) {
          const span = Math.max(0.05, b.sec - a.sec);
          const t = Easing.inOut(Easing.cubic)((localSec - a.sec) / span);
          offsetX = (a.x ?? 0) + ((b.x ?? 0) - (a.x ?? 0)) * t;
          offsetY = (a.y ?? baseY) + ((b.y ?? baseY) - (a.y ?? baseY)) * t;
          extraZoom =
            (a.extraZoom ?? 1) + ((b.extraZoom ?? 1) - (a.extraZoom ?? 1)) * t;
          break;
        }
      }
    }
  }

  // Brief pattern-interrupt zoom punch every ~3-4s on beat timestamps
  let punchMultiplier = 1;
  for (const beatSec of punchAtSecs) {
    const dt = localSec - beatSec;
    if (dt >= 0 && dt < 0.7) {
      const s = spring({
        frame: Math.round(dt * fps),
        fps,
        config: { damping: 12, stiffness: 210 },
      });
      const decay = interpolate(dt, [0.15, 0.7], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      punchMultiplier += interpolate(s, [0, 1], [0, 0.085]) * decay;
    }
  }

  const totalScale = baseScale * extraZoom * punchMultiplier;

  return (
    <div
      style={{
        position: "absolute",
        left: -420,
        top: 420,
        width: 1920,
        height: 1080,
        transform: `translate(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px) scale(${totalScale.toFixed(4)})`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </div>
  );
};

/**
 * Top safe-zone Hook Banner visible from frame 0 (no fade-up from black),
 * shrinking smoothly into a compact story badge after 4.2s.
 */
export const ShortsHookBanner: React.FC<{
  eyebrow: string;
  headline: string;
  accentColor?: string;
}> = ({ eyebrow, headline, accentColor = "#facc15" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 240 },
  });
  const introScale = interpolate(pop, [0, 1], [0.94, 1]);

  // After 4.2s, compact slightly so top framing breathes cleanly
  const settle = interpolate(sec, [4.0, 4.7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = introScale * interpolate(settle, [0, 1], [1, 0.84]);
  const bgOpacity = interpolate(settle, [0, 1], [0.92, 0.78]);

  return (
    <div
      style={{
        position: "absolute",
        top: 132,
        left: 72,
        right: 132,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 70,
      }}
    >
      <div
        style={{
          padding: "14px 26px",
          borderRadius: 22,
          backgroundColor: `rgba(2, 6, 23, ${bgOpacity.toFixed(2)})`,
          border: `3px solid ${accentColor}`,
          boxShadow: "0 16px 36px rgba(0, 0, 0, 0.65)",
          textAlign: "center",
          transform: `scale(${scale.toFixed(3)})`,
          transformOrigin: "top center",
        }}
      >
        <div
          style={{
            color: accentColor,
            fontSize: 22,
            fontWeight: 700,
            fontFamily: FONT_STACK,
            letterSpacing: "0.03em",
            marginBottom: 4,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            color: "#ffffff",
            fontSize: 42,
            fontWeight: 700,
            fontFamily: FONT_STACK,
            lineHeight: 1.2,
            textShadow: "0 3px 8px rgba(0, 0, 0, 0.9)",
          }}
        >
          {headline}
        </div>
      </div>
    </div>
  );
};

/**
 * End-of-Short CTA pill placed safely above the 320px bottom YouTube Shorts UI rail.
 */
export const ShortsOutroBadge: React.FC<{
  text: string;
  showFromSec: number;
  accentColor?: string;
}> = ({ text, showFromSec, accentColor = "#fbbf24" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  if (sec < showFromSec) return null;

  const pop = spring({
    frame: Math.round((sec - showFromSec) * fps),
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 332,
        left: 72,
        right: 132,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 75,
        opacity: Math.min(1, pop),
        transform: `translateY(${interpolate(pop, [0, 1], [14, 0]).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          padding: "10px 24px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.94)",
          border: `2.5px solid ${accentColor}`,
          color: "#fef08a",
          fontSize: 26,
          fontWeight: 700,
          fontFamily: FONT_STACK,
          boxShadow: "0 10px 28px rgba(0, 0, 0, 0.65)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/**
 * Slices main voiceover + all overlapping TIMED_SFX_CUES to [clipStartSec, clipEndSec].
 */
export const ShortsAudioSlice: React.FC<{
  voiceoverFile: string;
  voiceoverOffsetSec: number;
  clipStartSec: number;
  clipEndSec: number;
  sfxCues: readonly ShortSfxCueInput[];
}> = ({
  voiceoverFile,
  voiceoverOffsetSec,
  clipStartSec,
  clipEndSec,
  sfxCues,
}) => {
  const { fps } = useVideoConfig();

  const voTrimBefore = Math.max(
    0,
    Math.round((clipStartSec - voiceoverOffsetSec) * fps)
  );
  const voDurationFrames = Math.max(
    1,
    Math.round((clipEndSec - clipStartSec) * fps)
  );

  const overlappingSfx = React.useMemo(
    () =>
      sfxCues.filter(
        (c) => c.endSec > clipStartSec + 0.05 && c.startSec < clipEndSec - 0.05
      ),
    [sfxCues, clipStartSec, clipEndSec]
  );

  return (
    <>
      <Audio
        src={staticFile(voiceoverFile)}
        trimBefore={voTrimBefore}
        durationInFrames={voDurationFrames}
        volume={1}
      />

      {overlappingSfx.map((cue) => {
        const overlapStart = Math.max(cue.startSec, clipStartSec);
        const overlapEnd = Math.min(cue.endSec, clipEndSec);
        const fromFrame = Math.max(
          0,
          Math.round((overlapStart - clipStartSec) * fps)
        );
        const durationInFrames = Math.max(
          2,
          Math.round((overlapEnd - overlapStart) * fps)
        );
        const trimBefore = Math.max(
          0,
          Math.round((overlapStart - cue.startSec) * fps)
        );

        if (cue.loop) {
          const fadeInFrames = Math.min(
            Math.round(0.35 * fps),
            Math.max(1, Math.floor(durationInFrames / 3))
          );
          const fadeOutStart = Math.max(
            fadeInFrames + 1,
            durationInFrames - Math.round(0.6 * fps)
          );
          return (
            <Sequence
              key={cue.id}
              from={fromFrame}
              durationInFrames={durationInFrames}
            >
              <Audio
                src={staticFile(cue.file)}
                loop
                volume={(f) =>
                  interpolate(
                    f,
                    [0, fadeInFrames, fadeOutStart, durationInFrames],
                    [0, cue.volume, cue.volume, 0],
                    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                  )
                }
              />
            </Sequence>
          );
        }

        return (
          <Sequence
            key={cue.id}
            from={fromFrame}
            durationInFrames={durationInFrames}
          >
            <Audio
              src={staticFile(cue.file)}
              trimBefore={trimBefore}
              durationInFrames={durationInFrames}
              volume={cue.volume}
            />
          </Sequence>
        );
      })}
    </>
  );
};
