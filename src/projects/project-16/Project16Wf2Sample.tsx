import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { AudioBedsGroup } from "./AudioLayer";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import {
  CAPTION_CHUNKS,
  FPS,
  PROJECT16_SPEAKER_STYLES,
  VOICEOVER_OFFSET_SEC,
} from "./storyData";
import { Scene01Wf2, WF2_SAMPLE_FRAMES } from "./scenes/Scene01Wf2";

export const Project16Wf2Sample: React.FC = () => {
  return (
    <StoryShell>
      <Sequence from={Math.round(VOICEOVER_OFFSET_SEC * FPS)}>
        <Audio src={staticFile("audio/project-16/voiceover.mp3")} volume={1} />
      </Sequence>

      <AudioBedsGroup />

      <Sequence from={0} durationInFrames={WF2_SAMPLE_FRAMES}>
        <Scene01Wf2 />
      </Sequence>

      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={PROJECT16_SPEAKER_STYLES}
      />
    </StoryShell>
  );
};
