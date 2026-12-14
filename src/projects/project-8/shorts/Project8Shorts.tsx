import React from "react";
import { Sequence } from "remotion";
import {
  ShortsAudioSlice,
  ShortsHookBanner,
  ShortsOutroBadge,
  ShortsShell,
  ShortsViewport,
  type ShortPanKeyframe,
} from "../../../components/ShortsShell";
import { ShortsCaptions } from "../../../components/ShortsCaptions";
import {
  CAPTION_CHUNKS,
  FPS,
  PROJECT8_SPEAKER_STYLES,
  SCENE_TIMES,
  TIMED_SFX_CUES,
  VOICEOVER_OFFSET_SEC,
} from "../storyData";
import { Scene01 } from "../scenes/Scene01";
import { Scene05 } from "../scenes/Scene05";
import { Scene06 } from "../scenes/Scene06";

export interface Project8ShortConfig {
  id: "Project8Short1" | "Project8Short2" | "Project8Short3";
  sceneStartSec: number;
  clipStartSec: number;
  clipEndSec: number;
  durationInFrames: number;
  hookEyebrow: string;
  hookHeadline: string;
  outroText: string;
  accentColor: string;
  panKeyframes: readonly ShortPanKeyframe[];
  punchAtSecs: readonly number[];
  SceneComponent: React.FC;
}

const makeDurationFrames = (startSec: number, endSec: number): number =>
  Math.round((endSec - startSec) * FPS);

export const PROJECT8_SHORTS: Record<
  Project8ShortConfig["id"],
  Project8ShortConfig
> = {
  Project8Short1: {
    id: "Project8Short1",
    sceneStartSec: SCENE_TIMES.s5Start,
    clipStartSec: 771.0,
    clipEndSec: 821.2,
    durationInFrames: makeDurationFrames(771.0, 821.2), // 1205 frames (~50.2s)
    hookEyebrow: "গল্প: আমানতের বোঝা • রাতের লড়াই",
    hookHeadline: "রক্ত দিয়েও মালিকের টাকা ছাড়ল না!",
    outroText: "নুরু কি টাকা নিতে পারল? পুরো গল্প চ্যানেলে 👇",
    accentColor: "#f97316",
    panKeyframes: [
      { sec: 0, x: -75, y: -38, extraZoom: 0.98 },
      { sec: 13.5, x: -75, y: -38, extraZoom: 0.98 },
      { sec: 15.8, x: -110, y: -42, extraZoom: 1.0 },
      { sec: 21.1, x: -110, y: -42, extraZoom: 1.0 },
      { sec: 21.3, x: -245, y: -45, extraZoom: 1.02 },
      { sec: 26.4, x: -245, y: -45, extraZoom: 1.02 },
      { sec: 26.6, x: -55, y: -42, extraZoom: 1.0 },
      { sec: 30.7, x: -55, y: -42, extraZoom: 1.0 },
      { sec: 30.9, x: -265, y: -45, extraZoom: 1.02 },
      { sec: 35.7, x: -265, y: -45, extraZoom: 1.02 },
      { sec: 35.9, x: -55, y: -42, extraZoom: 1.0 },
      { sec: 40.7, x: -55, y: -42, extraZoom: 1.0 },
      { sec: 40.9, x: -265, y: -45, extraZoom: 1.02 },
      { sec: 44.9, x: -265, y: -45, extraZoom: 1.02 },
      { sec: 45.1, x: -55, y: -42, extraZoom: 1.0 },
      { sec: 49.1, x: -55, y: -42, extraZoom: 1.0 },
      { sec: 49.3, x: -220, y: -40, extraZoom: 0.98 },
    ],
    punchAtSecs: [3.0, 16.5, 26.8, 34.5, 42.0, 48.2],
    SceneComponent: Scene05,
  },

  Project8Short2: {
    id: "Project8Short2",
    sceneStartSec: SCENE_TIMES.s6Start,
    clipStartSec: 928.5,
    clipEndSec: 981.8,
    durationInFrames: makeDurationFrames(928.5, 981.8), // 1279 frames (~53.3s)
    hookEyebrow: "গল্প: আমানতের বোঝা • ভোরের সত্য",
    hookHeadline: "চোর অপবাদ পাওয়া ছেলে ফিরিয়ে দিল ৫০ হাজার টাকা!",
    outroText: "পুরো গল্প দেখুন চ্যানেলে — আমানতের বোঝা 💛",
    accentColor: "#fbbf24",
    panKeyframes: [
      { sec: 0, x: 15, y: -32, extraZoom: 1.0 },
      { sec: 5.0, x: 0, y: -44, extraZoom: 1.0 },
      { sec: 29.5, x: 0, y: -44, extraZoom: 1.0 },
      { sec: 30.4, x: -20, y: -28, extraZoom: 0.96 },
      { sec: 37.8, x: -20, y: -28, extraZoom: 0.96 },
      { sec: 38.6, x: 0, y: -42, extraZoom: 1.0 },
      { sec: 53.3, x: 0, y: -42, extraZoom: 1.0 },
    ],
    punchAtSecs: [0.4, 6.6, 15.2, 24.0, 30.8, 39.2, 47.5],
    SceneComponent: Scene06,
  },

  Project8Short3: {
    id: "Project8Short3",
    sceneStartSec: SCENE_TIMES.s1Start,
    clipStartSec: 116.75,
    clipEndSec: 174.5,
    durationInFrames: makeDurationFrames(116.75, 174.5), // 1386 frames (~57.75s)
    hookEyebrow: "গল্প: আমানতের বোঝা • পর্ব ১",
    hookHeadline: "নিরপরাধ ছেলেকে চোর বানিয়ে থাপ্পড়! এরপর যা হলো...",
    outroText: "সত্যিই কি চোর হলো রতন? পুরো গল্প চ্যানেলে 👇",
    accentColor: "#f87171",
    panKeyframes: [
      { sec: 0, x: -105, y: -40, extraZoom: 0.98 },
      { sec: 4.2, x: -55, y: -40, extraZoom: 0.98 },
      { sec: 11.4, x: 0, y: -42, extraZoom: 0.98 },
      { sec: 12.1, x: 115, y: -36, extraZoom: 1.0 },
      { sec: 18.0, x: 115, y: -36, extraZoom: 1.0 },
      { sec: 18.5, x: -30, y: -36, extraZoom: 1.0 },
      { sec: 25.7, x: -30, y: -36, extraZoom: 1.0 },
      { sec: 26.3, x: 0, y: -44, extraZoom: 1.0 },
      { sec: 57.75, x: 0, y: -44, extraZoom: 1.0 },
    ],
    punchAtSecs: [0.5, 6.2, 12.6, 18.8, 26.5, 34.0, 43.0, 51.5],
    SceneComponent: Scene01,
  },
};

const Project8ShortRenderer: React.FC<{ config: Project8ShortConfig }> = ({
  config,
}) => {
  const {
    sceneStartSec,
    clipStartSec,
    clipEndSec,
    durationInFrames,
    hookEyebrow,
    hookHeadline,
    outroText,
    accentColor,
    panKeyframes,
    punchAtSecs,
    SceneComponent,
  } = config;

  const sceneOffsetFrames = Math.max(
    0,
    Math.round((clipStartSec - sceneStartSec) * FPS)
  );
  const clipDurationSec = clipEndSec - clipStartSec;

  return (
    <ShortsShell>
      <ShortsAudioSlice
        voiceoverFile="audio/project-8/voiceover.mp3"
        voiceoverOffsetSec={VOICEOVER_OFFSET_SEC}
        clipStartSec={clipStartSec}
        clipEndSec={clipEndSec}
        sfxCues={TIMED_SFX_CUES}
      />

      <ShortsViewport
        baseScale={1.9}
        baseY={-38}
        panKeyframes={panKeyframes}
        punchAtSecs={punchAtSecs}
      >
        <Sequence
          from={-sceneOffsetFrames}
          durationInFrames={durationInFrames + sceneOffsetFrames}
        >
          <SceneComponent />
        </Sequence>
      </ShortsViewport>

      <ShortsHookBanner
        eyebrow={hookEyebrow}
        headline={hookHeadline}
        accentColor={accentColor}
      />

      <ShortsCaptions
        chunks={CAPTION_CHUNKS}
        clipStartSec={clipStartSec}
        clipEndSec={clipEndSec}
        speakerStyles={PROJECT8_SPEAKER_STYLES}
        bottomPx={425}
      />

      <ShortsOutroBadge
        text={outroText}
        showFromSec={Math.max(0, clipDurationSec - 3.0)}
        accentColor={accentColor}
      />
    </ShortsShell>
  );
};

export const Project8Short1: React.FC = () => (
  <Project8ShortRenderer config={PROJECT8_SHORTS.Project8Short1} />
);

export const Project8Short2: React.FC = () => (
  <Project8ShortRenderer config={PROJECT8_SHORTS.Project8Short2} />
);

export const Project8Short3: React.FC = () => (
  <Project8ShortRenderer config={PROJECT8_SHORTS.Project8Short3} />
);
