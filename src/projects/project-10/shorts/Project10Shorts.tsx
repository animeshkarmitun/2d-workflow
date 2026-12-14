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
  PROJECT10_SPEAKER_STYLES,
  SCENE_TIMES,
  TIMED_SFX_CUES,
  VOICEOVER_OFFSET_SEC,
} from "../storyData";
import { Scene03 } from "../scenes/Scene03";
import { Scene04 } from "../scenes/Scene04";
import { Scene07 } from "../scenes/Scene07";

export interface Project10ShortConfig {
  id: "Project10Short1" | "Project10Short2" | "Project10Short3";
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

export const PROJECT10_SHORTS: Record<
  Project10ShortConfig["id"],
  Project10ShortConfig
> = {
  // Candidate #4: Scene 4 (seg 37-41) — "তারা রক্ত দেখে না, খালি নোট চেনে!"
  Project10Short1: {
    id: "Project10Short1",
    sceneStartSec: SCENE_TIMES.s4Start,
    clipStartSec: 336.9,
    clipEndSec: 390.5,
    durationInFrames: makeDurationFrames(336.9, 390.5), // 1286 frames (53.6s)
    hookEyebrow: "গল্প: অচিন দেশের ঘাম • প্রবাসের রাত",
    hookHeadline: "২ বছর জামা কিনি নাই—তারা রক্ত দেখে না, নোট চেনে!",
    outroText: "কাদের ভাইয়ের বুদ্ধিতে কি বদলাল পরিবার? পুরো গল্প চ্যানেলে 👇",
    accentColor: "#38bdf8",
    panKeyframes: [
      { sec: 0, x: 0, y: -42, extraZoom: 0.98 },
      { sec: 18.0, x: 0, y: -42, extraZoom: 1.0 },
      { sec: 36.0, x: 0, y: -42, extraZoom: 1.0 },
      { sec: 53.6, x: 0, y: -42, extraZoom: 0.98 },
    ],
    punchAtSecs: [2.4, 7.6, 14.5, 22.0, 30.5, 39.0, 47.0],
    SceneComponent: Scene04,
  },

  // Candidate #2: Scene 3 (seg 30-34) — "বাপের হুমকি ও শুকনা ভাতে অশ্রু!" (split-screen speaker pan)
  Project10Short2: {
    id: "Project10Short2",
    sceneStartSec: SCENE_TIMES.s3Start,
    clipStartSec: 268.0,
    clipEndSec: 316.0,
    durationInFrames: makeDurationFrames(268.0, 316.0), // 1152 frames (48.0s)
    hookEyebrow: "গল্প: অচিন দেশের ঘাম • প্রবাসীর কষ্ট",
    hookHeadline: "১ লাখ টাকার বাইক না দিলে বাপের মুখ দেখবি না!",
    outroText: "বিদেশে কি আসলেই গাছে টাকা ধরে? পুরো গল্প চ্যানেলে 👇",
    accentColor: "#f87171",
    panKeyframes: [
      { sec: 0, x: -900, y: -38, extraZoom: 1.0 },
      { sec: 10.1, x: -900, y: -38, extraZoom: 1.0 },
      { sec: 10.6, x: 900, y: -42, extraZoom: 1.0 },
      { sec: 22.5, x: 900, y: -42, extraZoom: 1.0 },
      { sec: 23.0, x: -900, y: -38, extraZoom: 1.0 },
      { sec: 32.72, x: -900, y: -38, extraZoom: 1.0 },
      { sec: 32.95, x: 900, y: -44, extraZoom: 1.0 },
      { sec: 48.0, x: 900, y: -44, extraZoom: 1.0 },
    ],
    punchAtSecs: [1.5, 11.2, 18.0, 23.6, 33.4, 39.5, 44.5],
    SceneComponent: Scene03,
  },

  // Candidate #5: Scene 7 (seg 69-74) — "বাবার হাত জোড় করে ক্ষমা চাওয়া!" (split-screen -> park close-up)
  Project10Short3: {
    id: "Project10Short3",
    sceneStartSec: SCENE_TIMES.s7Start,
    clipStartSec: 653.2,
    clipEndSec: 701.8,
    durationInFrames: makeDurationFrames(653.2, 701.8), // 1166 frames (48.6s)
    hookEyebrow: "গল্প: অচিন দেশের ঘাম • মনের মিলন",
    hookHeadline: "বাবার হাত জোড় করে ক্ষমা—মা বললেন টাকা পাঠাবি না!",
    outroText: "ভালোবাসার চেয়ে বড় ওষুধ নেই 💛 পুরো গল্প চ্যানেলে",
    accentColor: "#fbbf24",
    panKeyframes: [
      { sec: 0, x: -900, y: -38, extraZoom: 1.0 },
      { sec: 15.5, x: -900, y: -38, extraZoom: 1.0 },
      { sec: 16.0, x: -600, y: -38, extraZoom: 1.0 },
      { sec: 31.6, x: -600, y: -38, extraZoom: 1.0 },
      { sec: 32.1, x: -1060, y: -38, extraZoom: 1.0 },
      { sec: 40.6, x: -1060, y: -38, extraZoom: 1.0 },
      { sec: 41.0, x: 0, y: -42, extraZoom: 1.0 },
      { sec: 48.6, x: 0, y: -42, extraZoom: 1.0 },
    ],
    punchAtSecs: [1.8, 8.5, 16.5, 24.5, 32.6, 41.4, 45.8],
    SceneComponent: Scene07,
  },
};

const Project10ShortRenderer: React.FC<{ config: Project10ShortConfig }> = ({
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
        voiceoverFile="audio/project-10/voiceover.mp3"
        voiceoverOffsetSec={VOICEOVER_OFFSET_SEC}
        clipStartSec={clipStartSec}
        clipEndSec={clipEndSec}
        sfxCues={TIMED_SFX_CUES}
      />

      <ShortsViewport
        baseScale={1.9}
        baseY={-40}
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
        speakerStyles={PROJECT10_SPEAKER_STYLES}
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

export const Project10Short1: React.FC = () => (
  <Project10ShortRenderer config={PROJECT10_SHORTS.Project10Short1} />
);

export const Project10Short2: React.FC = () => (
  <Project10ShortRenderer config={PROJECT10_SHORTS.Project10Short2} />
);

export const Project10Short3: React.FC = () => (
  <Project10ShortRenderer config={PROJECT10_SHORTS.Project10Short3} />
);
