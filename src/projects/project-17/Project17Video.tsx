import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { AudioBedsGroup } from "./AudioLayer";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import {
  CAPTION_CHUNKS,
  FPS,
  PROJECT17_SPEAKER_STYLES,
  SCENE_FRAMES,
  VOICEOVER_OFFSET_SEC,
} from "./storyData";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";
import { Scene04 } from "./scenes/Scene04";
import { Scene05 } from "./scenes/Scene05";
import { Scene06 } from "./scenes/Scene06";
import { Scene07 } from "./scenes/Scene07";

export const Project17Video: React.FC = () => {
  return (
    <StoryShell>
      {/* Main Multi-Voice Bangla Voiceover (-16 LUFS) */}
      <Sequence from={Math.round(VOICEOVER_OFFSET_SEC * FPS)}>
        <Audio src={staticFile("audio/project-17/voiceover.mp3")} volume={1} />
      </Sequence>

      {/* Timed SFX & Auto-Ducking Ambient / Music v2.5 Beds */}
      <AudioBedsGroup />

      {/* 7 Story Scenes (S001–S196) */}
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
        durationInFrames={SCENE_FRAMES.s7End - SCENE_FRAMES.s7Start}
      >
        <Scene07 />
      </Sequence>

      {/* Orphan-Free Word-Synced Bangla Subtitles */}
      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={PROJECT17_SPEAKER_STYLES}
      />
    </StoryShell>
  );
};
