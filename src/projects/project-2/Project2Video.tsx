import React from "react";
import { Audio, interpolate, Sequence, staticFile } from "remotion";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import {
  CAPTION_CHUNKS,
  FPS,
  PROJECT2_SPEAKER_STYLES,
  SCENE_FRAMES,
  TOTAL_FRAMES,
} from "./storyData";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";
import { Scene04 } from "./scenes/Scene04";
import { Scene05 } from "./scenes/Scene05";
import { Scene06 } from "./scenes/Scene06";
import { Scene07 } from "./scenes/Scene07";
import { Scene08 } from "./scenes/Scene08";
import { Scene09 } from "./scenes/Scene09";
import { Scene10 } from "./scenes/Scene10";

const SfxHit: React.FC<{
  startSec: number;
  durationSec: number;
  file: string;
  volume: number;
}> = ({ startSec, durationSec, file, volume }) => (
  <Sequence
    from={Math.round(startSec * FPS)}
    durationInFrames={Math.round(durationSec * FPS)}
  >
    <Audio src={staticFile(`audio/${file}`)} volume={volume} />
  </Sequence>
);

export const Project2Video: React.FC = () => {
  return (
    <StoryShell>
      {/* Main Multi-Voice Bangla Voiceover */}
      <Audio src={staticFile("audio/project-2/voiceover.mp3")} volume={1} />

      {/* Hook & Confrontation Tension Stings */}
      <SfxHit startSec={0.1} durationSec={2.5} file="sfx-shock-sting.mp3" volume={0.38} />
      <SfxHit startSec={14.8} durationSec={2.5} file="sfx-shock-sting.mp3" volume={0.34} />
      <SfxHit startSec={115.2} durationSec={2.2} file="sfx-paper-rustle.mp3" volume={0.4} />
      <SfxHit startSec={136.0} durationSec={1.8} file="sfx-door-slam.mp3" volume={0.25} />
      <SfxHit startSec={182.8} durationSec={2.5} file="sfx-shock-sting.mp3" volume={0.34} />
      <SfxHit startSec={200.9} durationSec={2.5} file="sfx-shock-sting.mp3" volume={0.38} />
      <SfxHit startSec={212.5} durationSec={5.5} file="sfx-footsteps-rain.mp3" volume={0.22} />
      <SfxHit startSec={332.7} durationSec={2.5} file="sfx-shock-sting.mp3" volume={0.28} />
      <SfxHit startSec={368.3} durationSec={1.6} file="sfx-door-slam.mp3" volume={0.22} />

      {/* Emotional Bed: Scene 1 Mother/Son & Scene 3 Sickbed */}
      <Sequence
        from={Math.round(76.0 * FPS)}
        durationInFrames={Math.round(25.0 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-emotional-pad.mp3")}
          loop
          volume={(f) =>
            interpolate(f, [0, 40, 700, 750], [0, 0.14, 0.14, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      <Sequence
        from={Math.round(226.0 * FPS)}
        durationInFrames={Math.round(76.0 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-emotional-pad.mp3")}
          loop
          volume={(f) =>
            interpolate(f, [0, 45, 2220, 2280], [0, 0.14, 0.14, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      {/* Scene 6 Warehouse Fire, Sparks, Alarm, Crate Collapse & Siren */}
      <SfxHit startSec={452.8} durationSec={2.0} file="sfx-electric-spark.mp3" volume={0.62} />
      <SfxHit startSec={474.8} durationSec={1.8} file="sfx-door-slam.mp3" volume={0.5} />
      <SfxHit startSec={475.0} durationSec={2.5} file="sfx-shock-sting.mp3" volume={0.36} />
      <SfxHit startSec={582.3} durationSec={4.0} file="sfx-fire-siren.mp3" volume={0.42} />

      <Sequence
        from={Math.round(456.5 * FPS)}
        durationInFrames={Math.round(142.0 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-fire-roar.mp3")}
          loop
          volume={(f) =>
            interpolate(f, [0, 30, 4150, 4260], [0, 0.25, 0.22, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      <Sequence
        from={Math.round(461.2 * FPS)}
        durationInFrames={Math.round(92.0 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-fire-alarm.mp3")}
          loop
          volume={(f) =>
            interpolate(f, [0, 20, 2680, 2760], [0, 0.16, 0.12, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      {/* Scenes 7–10 Emotional Realization, Slow Apology & Hopeful Ending */}
      <Sequence
        from={Math.round(604.0 * FPS)}
        durationInFrames={TOTAL_FRAMES - Math.round(604.0 * FPS)}
      >
        <Audio
          src={staticFile("audio/sfx-emotional-pad.mp3")}
          loop
          volume={(f) => {
            const totalLen = TOTAL_FRAMES - Math.round(604.0 * FPS);
            return interpolate(
              f,
              [0, 60, totalLen - 90, totalLen],
              [0, 0.15, 0.17, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
          }}
        />
      </Sequence>

      {/* Visual Scenes (1–10) */}
      <Sequence from={SCENE_FRAMES.s1Start} durationInFrames={SCENE_FRAMES.s1End - SCENE_FRAMES.s1Start}>
        <Scene01 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s2Start} durationInFrames={SCENE_FRAMES.s2End - SCENE_FRAMES.s2Start}>
        <Scene02 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s3Start} durationInFrames={SCENE_FRAMES.s3End - SCENE_FRAMES.s3Start}>
        <Scene03 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s4Start} durationInFrames={SCENE_FRAMES.s4End - SCENE_FRAMES.s4Start}>
        <Scene04 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s5Start} durationInFrames={SCENE_FRAMES.s5End - SCENE_FRAMES.s5Start}>
        <Scene05 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s6Start} durationInFrames={SCENE_FRAMES.s6End - SCENE_FRAMES.s6Start}>
        <Scene06 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s7Start} durationInFrames={SCENE_FRAMES.s7End - SCENE_FRAMES.s7Start}>
        <Scene07 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s8Start} durationInFrames={SCENE_FRAMES.s8End - SCENE_FRAMES.s8Start}>
        <Scene08 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s9Start} durationInFrames={SCENE_FRAMES.s9End - SCENE_FRAMES.s9Start}>
        <Scene09 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s10Start} durationInFrames={SCENE_FRAMES.s10End - SCENE_FRAMES.s10Start}>
        <Scene10 />
      </Sequence>

      {/* Synced Bangla Captions */}
      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={PROJECT2_SPEAKER_STYLES}
      />
    </StoryShell>
  );
};
