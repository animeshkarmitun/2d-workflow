import React from "react";
import { Audio, interpolate, Sequence, staticFile } from "remotion";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import {
  CAPTION_CHUNKS,
  FPS,
  PROJECT7_SPEAKER_STYLES,
  SCENE_FRAMES,
  TIMED_SFX_CUES,
  TOTAL_FRAMES,
  VOICEOVER_OFFSET_SEC,
} from "./storyData";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";
import { Scene04 } from "./scenes/Scene04";
import { Scene05 } from "./scenes/Scene05";
import { Scene06 } from "./scenes/Scene06";
import { Scene07 } from "./scenes/Scene07";

const SfxHit: React.FC<{
  startSec: number;
  durationSec: number;
  file: string;
  volume: number;
}> = ({ startSec, durationSec, file, volume }) => {
  const from = Math.max(0, Math.round(startSec * FPS));
  const durationInFrames = Math.max(1, Math.round(durationSec * FPS));
  return (
    <Sequence from={from} durationInFrames={durationInFrames}>
      <Audio src={staticFile(file)} volume={volume} />
    </Sequence>
  );
};

const SfxBed: React.FC<{
  startSec: number;
  endSec: number;
  file: string;
  volume: number;
  fadeInSec?: number;
  fadeOutSec?: number;
}> = ({ startSec, endSec, file, volume, fadeInSec = 0.6, fadeOutSec = 0.9 }) => {
  const from = Math.max(0, Math.round(startSec * FPS));
  const durationInFrames = Math.max(2, Math.round((endSec - startSec) * FPS));
  const fadeInFrames = Math.max(1, Math.round(fadeInSec * FPS));
  const fadeOutFrames = Math.max(1, Math.round(fadeOutSec * FPS));
  const fadeOutStart = Math.max(fadeInFrames + 1, durationInFrames - fadeOutFrames);

  return (
    <Sequence from={from} durationInFrames={durationInFrames}>
      <Audio
        src={staticFile(file)}
        loop
        volume={(f) =>
          interpolate(
            f,
            [0, fadeInFrames, fadeOutStart, durationInFrames],
            [0, volume, volume, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        }
      />
    </Sequence>
  );
};

export const Project7Video: React.FC = () => {
  return (
    <StoryShell>
      {/* Main Multi-Voice Colloquial Rural Bangla Voiceover */}
      <Sequence from={Math.round(VOICEOVER_OFFSET_SEC * FPS)}>
        <Audio src={staticFile("audio/project-7/voiceover.mp3")} volume={1} />
      </Sequence>

      {/* Timed Ambient Soundscapes, Pottery & Emotional SFX */}
      {TIMED_SFX_CUES.map((cue) =>
        cue.loop ? (
          <SfxBed
            key={cue.id}
            startSec={cue.startSec}
            endSec={cue.endSec}
            file={cue.file}
            volume={cue.volume}
          />
        ) : (
          <SfxHit
            key={cue.id}
            startSec={cue.startSec}
            durationSec={Math.max(0.8, cue.endSec - cue.startSec)}
            file={cue.file}
            volume={cue.volume}
          />
        )
      )}

      {/* 7 Story Scenes Covering S01–S124 */}
      <Sequence
        from={SCENE_FRAMES.s1Start}
        durationInFrames={SCENE_FRAMES.s1End - SCENE_FRAMES.s1Start}
      >
        <Scene01 />
      </Sequence>
      <Sequence
        from={SCENE_FRAMES.s2Start}
        durationInFrames={SCENE_FRAMES.s2End - SCENE_FRAMES.s2Start}
      >
        <Scene02 />
      </Sequence>
      <Sequence
        from={SCENE_FRAMES.s3Start}
        durationInFrames={SCENE_FRAMES.s3End - SCENE_FRAMES.s3Start}
      >
        <Scene03 />
      </Sequence>
      <Sequence
        from={SCENE_FRAMES.s4Start}
        durationInFrames={SCENE_FRAMES.s4End - SCENE_FRAMES.s4Start}
      >
        <Scene04 />
      </Sequence>
      <Sequence
        from={SCENE_FRAMES.s5Start}
        durationInFrames={SCENE_FRAMES.s5End - SCENE_FRAMES.s5Start}
      >
        <Scene05 />
      </Sequence>
      <Sequence
        from={SCENE_FRAMES.s6Start}
        durationInFrames={SCENE_FRAMES.s6End - SCENE_FRAMES.s6Start}
      >
        <Scene06 />
      </Sequence>
      <Sequence
        from={SCENE_FRAMES.s7Start}
        durationInFrames={TOTAL_FRAMES - SCENE_FRAMES.s7Start}
      >
        <Scene07 />
      </Sequence>

      {/* Synced Bangla Captions */}
      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={PROJECT7_SPEAKER_STYLES}
      />
    </StoryShell>
  );
};
