import React from "react";
import { Audio, interpolate, Sequence, staticFile } from "remotion";
import {
  CAPTION_CHUNKS,
  FPS,
  PROJECT1_SPEAKER_STYLES,
  SCENE_FRAMES,
  TOTAL_FRAMES,
} from "./storyData";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import { Scene1Confrontation } from "./scenes/Scene1Confrontation";
import { Scene2FlashbackAndRoad } from "./scenes/Scene2FlashbackAndRoad";
import { Scene3RainDeparture } from "./scenes/Scene3RainDeparture";
import { Scene4TheLetter } from "./scenes/Scene4TheLetter";
import { Scene5SearchAndMoral } from "./scenes/Scene5SearchAndMoral";

export const Project1Video: React.FC = () => {
  return (
    <StoryShell>
      {/* Main Voiceover */}
      <Audio src={staticFile("audio/project-1/voiceover.mp3")} volume={1} />

      {/* Synced Sound Effects & Ambience */}
      <Sequence
        from={Math.round(6.45 * FPS)}
        durationInFrames={Math.round(2.0 * FPS)}
      >
        <Audio src={staticFile("audio/sfx-door-slam.mp3")} volume={0.48} />
      </Sequence>

      <Sequence
        from={Math.round(14.5 * FPS)}
        durationInFrames={Math.round(9.0 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-rain-ambience.mp3")}
          volume={(f) =>
            interpolate(f, [0, 25, 225, 270], [0, 0.2, 0.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      <Sequence
        from={Math.round(17.9 * FPS)}
        durationInFrames={Math.round(4.6 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-footsteps-rain.mp3")}
          volume={(f) =>
            interpolate(f, [0, 15, 110, 138], [0, 0.26, 0.26, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      <Sequence
        from={Math.round(26.8 * FPS)}
        durationInFrames={Math.round(2.2 * FPS)}
      >
        <Audio src={staticFile("audio/sfx-paper-rustle.mp3")} volume={0.45} />
      </Sequence>

      <Sequence
        from={Math.round(27.0 * FPS)}
        durationInFrames={Math.round(18.0 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-emotional-pad.mp3")}
          volume={(f) =>
            interpolate(f, [0, 45, 480, 540], [0, 0.16, 0.16, 0.12], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      <Sequence
        from={Math.round(38.15 * FPS)}
        durationInFrames={Math.round(2.5 * FPS)}
      >
        <Audio src={staticFile("audio/sfx-shock-sting.mp3")} volume={0.42} />
      </Sequence>

      <Sequence
        from={Math.round(41.0 * FPS)}
        durationInFrames={Math.round(13.0 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-rain-ambience.mp3")}
          volume={(f) =>
            interpolate(f, [0, 25, 340, 390], [0, 0.15, 0.15, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      <Sequence
        from={Math.round(45.0 * FPS)}
        durationInFrames={TOTAL_FRAMES - Math.round(45.0 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-emotional-pad.mp3")}
          volume={(f) =>
            interpolate(f, [0, 30, 420, 480], [0.12, 0.2, 0.2, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      {/* Visual Scenes */}
      <Sequence
        from={SCENE_FRAMES.scene1Start}
        durationInFrames={SCENE_FRAMES.scene1End - SCENE_FRAMES.scene1Start}
      >
        <Scene1Confrontation />
      </Sequence>

      <Sequence
        from={SCENE_FRAMES.scene2Start}
        durationInFrames={SCENE_FRAMES.scene2End - SCENE_FRAMES.scene2Start}
      >
        <Scene2FlashbackAndRoad />
      </Sequence>

      <Sequence
        from={SCENE_FRAMES.scene3Start}
        durationInFrames={SCENE_FRAMES.scene3End - SCENE_FRAMES.scene3Start}
      >
        <Scene3RainDeparture />
      </Sequence>

      <Sequence
        from={SCENE_FRAMES.scene4Start}
        durationInFrames={SCENE_FRAMES.scene4End - SCENE_FRAMES.scene4Start}
      >
        <Scene4TheLetter />
      </Sequence>

      <Sequence
        from={SCENE_FRAMES.scene5Start}
        durationInFrames={SCENE_FRAMES.scene5End - SCENE_FRAMES.scene5Start}
      >
        <Scene5SearchAndMoral />
      </Sequence>

      {/* Synced Bangla Captions */}
      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={PROJECT1_SPEAKER_STYLES}
      />
    </StoryShell>
  );
};
