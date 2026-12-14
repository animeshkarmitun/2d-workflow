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
  PROJECT13_SPEAKER_STYLES,
  SCENE_TIMES,
  TIMED_SFX_CUES,
  VOICEOVER_OFFSET_SEC,
} from "../storyData";
import { Scene02 } from "../scenes/Scene02";
import { Scene04 } from "../scenes/Scene04";

export interface Project13ShortConfig {
  id: "Project13Short1" | "Project13Short2";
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

export const PROJECT13_SHORTS: Record<
  Project13ShortConfig["id"],
  Project13ShortConfig
> = {
  // Candidate #4: Scene 2 (S042-S053, seg 20-25) — "আজ থেকে তোর নাম দিলাম ভালু"
  Project13Short1: {
    id: "Project13Short1",
    sceneStartSec: SCENE_TIMES.s2Start,
    clipStartSec: 162.23,
    clipEndSec: 208.79,
    durationInFrames: makeDurationFrames(162.23, 208.79), // 1117 frames (46.56s)
    hookEyebrow: "গল্প: ভালু ও একলা মানুষ • প্রথম দেখা",
    hookHeadline: "ক্ষুধার্ত রাস্তার কুকুরকে খাবার দিয়ে নাম রাখল 'ভালু'!",
    outroText: "এই ভালুই কি বাঁচাবে আকাশের প্রাণ? পুরো গল্প চ্যানেলে 👇",
    accentColor: "#fbbf24",
    panKeyframes: [
      { sec: 0, x: 0, y: -38, extraZoom: 1.0 },
      { sec: 2.75, x: 0, y: -38, extraZoom: 1.0 },
      { sec: 2.95, x: 210, y: -36, extraZoom: 1.0 },
      { sec: 5.55, x: 210, y: -36, extraZoom: 1.0 },
      { sec: 5.75, x: 0, y: -38, extraZoom: 1.0 },
      { sec: 9.5, x: 0, y: -38, extraZoom: 1.0 },
      { sec: 9.7, x: 45, y: -36, extraZoom: 1.0 },
      { sec: 17.4, x: 45, y: -36, extraZoom: 1.0 },
      { sec: 17.6, x: 35, y: -36, extraZoom: 1.0 },
      { sec: 26.45, x: 35, y: -36, extraZoom: 1.0 },
      { sec: 26.7, x: 190, y: -36, extraZoom: 1.0 },
      { sec: 31.8, x: 190, y: -36, extraZoom: 1.0 },
      { sec: 32.0, x: 65, y: -36, extraZoom: 1.0 },
      { sec: 34.55, x: 65, y: -36, extraZoom: 1.0 },
      { sec: 34.78, x: 0, y: -38, extraZoom: 1.0 },
      { sec: 41.9, x: 0, y: -38, extraZoom: 1.0 },
      { sec: 42.1, x: 85, y: -36, extraZoom: 1.0 },
      { sec: 46.56, x: 85, y: -36, extraZoom: 1.0 },
    ],
    punchAtSecs: [0.5, 5.8, 12.2, 18.0, 25.0, 32.2, 37.8, 43.2],
    SceneComponent: Scene02,
  },

  // Candidate #3: Scene 4 (S096-S105, seg 46-50) — লেকের পাড়ে নিলুফারের বিচ্ছেদ ও অপমান
  Project13Short2: {
    id: "Project13Short2",
    sceneStartSec: SCENE_TIMES.s4Start,
    clipStartSec: 380.82,
    clipEndSec: 423.72,
    durationInFrames: makeDurationFrames(380.82, 423.72), // 1030 frames (42.90s)
    hookEyebrow: "গল্প: ভালু ও একলা মানুষ • নিষ্ঠুর বাস্তবতা",
    hookHeadline: "ব্যাংকে টাকা নেই—কানাডার পাত্রের জন্য প্রেম ভাঙল!",
    outroText: "এরপর কি নিজেকে শেষ করে দেবে আকাশ? পুরো গল্প চ্যানেলে 👇",
    accentColor: "#f87171",
    panKeyframes: [
      { sec: 0, x: 0, y: -38, extraZoom: 1.0 },
      { sec: 13.15, x: 0, y: -38, extraZoom: 1.0 },
      { sec: 13.4, x: 0, y: 10, extraZoom: 1.0 },
      { sec: 16.8, x: 0, y: 10, extraZoom: 1.0 },
      { sec: 17.05, x: 0, y: -38, extraZoom: 1.0 },
      { sec: 42.9, x: 0, y: -38, extraZoom: 1.0 },
    ],
    punchAtSecs: [1.4, 5.2, 9.9, 13.8, 17.2, 22.0, 29.5, 34.0, 39.2],
    SceneComponent: Scene04,
  },
};

const Project13ShortRenderer: React.FC<{ config: Project13ShortConfig }> = ({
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
        voiceoverFile="audio/project-13/voiceover.mp3"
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
        speakerStyles={PROJECT13_SPEAKER_STYLES}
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

export const Project13Short1: React.FC = () => (
  <Project13ShortRenderer config={PROJECT13_SHORTS.Project13Short1} />
);

export const Project13Short2: React.FC = () => (
  <Project13ShortRenderer config={PROJECT13_SHORTS.Project13Short2} />
);
