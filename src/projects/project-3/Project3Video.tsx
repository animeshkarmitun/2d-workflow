import React from "react";
import { Audio, interpolate, Sequence, staticFile } from "remotion";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import {
  CAPTION_CHUNKS,
  FPS,
  PROJECT3_SPEAKER_STYLES,
  SCENE_FRAMES,
  SCENE_TIMES,
  TOTAL_DURATION_SEC,
  TOTAL_FRAMES,
  VOICEOVER_OFFSET_SEC,
} from "./storyData";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";
import { Scene04 } from "./scenes/Scene04";
import { Scene05 } from "./scenes/Scene05";
import { Scene06 } from "./scenes/Scene06";

const SfxHit: React.FC<{
  startSec: number;
  durationSec: number;
  file: string;
  volume: number;
}> = ({ startSec, durationSec, file, volume }) => {
  const from = Math.round(startSec * FPS);
  const durationInFrames = Math.max(1, Math.round(durationSec * FPS));
  return (
    <Sequence from={from} durationInFrames={durationInFrames}>
      <Audio src={staticFile(`audio/${file}`)} volume={volume} />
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
}> = ({ startSec, endSec, file, volume, fadeInSec = 1.0, fadeOutSec = 1.2 }) => {
  const from = Math.round(startSec * FPS);
  const durationInFrames = Math.max(2, Math.round((endSec - startSec) * FPS));
  const fadeInFrames = Math.max(1, Math.round(fadeInSec * FPS));
  const fadeOutFrames = Math.max(1, Math.round(fadeOutSec * FPS));
  const fadeOutStart = Math.max(fadeInFrames + 1, durationInFrames - fadeOutFrames);

  return (
    <Sequence from={from} durationInFrames={durationInFrames}>
      <Audio
        src={staticFile(`audio/${file}`)}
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

export const Project3Video: React.FC = () => {
  return (
    <StoryShell>
      {/* Multi-Voice Bangla Voiceover (starts after S01 6s morning road intro) */}
      <Sequence from={Math.round(VOICEOVER_OFFSET_SEC * FPS)}>
        <Audio src={staticFile("audio/project-3/voiceover.mp3")} volume={1} />
      </Sequence>

      {/* Ambient Beds & Musical Themes */}
      <SfxBed
        startSec={0}
        endSec={SCENE_TIMES.s1End}
        file="sfx-village-birds.mp3"
        volume={0.14}
        fadeInSec={0.6}
        fadeOutSec={1.0}
      />
      <SfxBed
        startSec={5.5}
        endSec={SCENE_TIMES.s1End}
        file="sfx-kettle-boil.mp3"
        volume={0.09}
        fadeInSec={1.0}
        fadeOutSec={0.8}
      />
      <SfxBed
        startSec={56.06}
        endSec={SCENE_TIMES.s2End}
        file="sfx-evening-crickets.mp3"
        volume={0.13}
        fadeInSec={0.8}
        fadeOutSec={1.0}
      />
      <SfxBed
        startSec={70.5}
        endSec={SCENE_TIMES.s3End}
        file="sfx-ektara-sad.mp3"
        volume={0.12}
        fadeInSec={1.2}
        fadeOutSec={1.5}
      />
      <SfxBed
        startSec={SCENE_TIMES.s3Start}
        endSec={SCENE_TIMES.s3End}
        file="sfx-pond-frogs.mp3"
        volume={0.11}
        fadeInSec={0.8}
        fadeOutSec={1.0}
      />
      <SfxBed
        startSec={SCENE_TIMES.s4Start}
        endSec={SCENE_TIMES.s4End}
        file="sfx-lantern-hiss.mp3"
        volume={0.09}
        fadeInSec={0.8}
        fadeOutSec={1.0}
      />
      <SfxBed
        startSec={120.2}
        endSec={SCENE_TIMES.s4End}
        file="sfx-emotional-pad.mp3"
        volume={0.13}
        fadeInSec={1.2}
        fadeOutSec={1.5}
      />
      <SfxBed
        startSec={SCENE_TIMES.s5Start}
        endSec={SCENE_TIMES.s5End}
        file="sfx-flute-theme-warm.mp3"
        volume={0.12}
        fadeInSec={1.0}
        fadeOutSec={1.2}
      />
      <SfxBed
        startSec={170.5}
        endSec={174.6}
        file="sfx-radio-folk-bg.mp3"
        volume={0.24}
        fadeInSec={0.4}
        fadeOutSec={0.6}
      />
      <SfxBed
        startSec={SCENE_TIMES.s6Start}
        endSec={215.12}
        file="sfx-evening-crickets.mp3"
        volume={0.1}
        fadeInSec={0.8}
        fadeOutSec={1.5}
      />
      <SfxBed
        startSec={SCENE_TIMES.s6Start}
        endSec={215.12}
        file="sfx-lantern-hiss.mp3"
        volume={0.08}
        fadeInSec={0.8}
        fadeOutSec={1.5}
      />
      <SfxBed
        startSec={194.2}
        endSec={TOTAL_DURATION_SEC}
        file="sfx-flute-theme-warm.mp3"
        volume={0.14}
        fadeInSec={1.5}
        fadeOutSec={2.4}
      />

      {/* Action, Foley & Comic Punctuation Hits */}
      <SfxHit startSec={0.2} durationSec={3.0} file="sfx-rooster-morning.mp3" volume={0.3} />
      <SfxHit startSec={13.15} durationSec={2.3} file="sfx-barefoot-steps.mp3" volume={0.28} />
      <SfxHit startSec={15.55} durationSec={1.3} file="sfx-tea-slurp.mp3" volume={0.38} />
      <SfxHit startSec={19.67} durationSec={1.5} file="sfx-comic-boing.mp3" volume={0.42} />
      <SfxHit startSec={27.75} durationSec={1.4} file="sfx-comic-twang.mp3" volume={0.34} />
      <SfxHit startSec={31.85} durationSec={3.5} file="sfx-cup-splash.mp3" volume={0.24} />
      <SfxHit startSec={39.25} durationSec={2.0} file="sfx-glass-shatter.mp3" volume={0.48} />
      <SfxHit startSec={46.0} durationSec={2.5} file="sfx-crow-caw.mp3" volume={0.24} />
      <SfxHit startSec={53.5} durationSec={2.4} file="sfx-barefoot-steps.mp3" volume={0.26} />
      <SfxHit startSec={56.3} durationSec={4.0} file="sfx-distant-azan.mp3" volume={0.18} />
      <SfxHit startSec={75.1} durationSec={2.5} file="sfx-cane-tap.mp3" volume={0.34} />
      <SfxHit startSec={158.15} durationSec={2.0} file="sfx-sparkle-shine.mp3" volume={0.38} />
      <SfxHit startSec={168.1} durationSec={2.5} file="sfx-hearty-laugh.mp3" volume={0.28} />
      <SfxHit startSec={174.9} durationSec={2.0} file="sfx-sparkle-shine.mp3" volume={0.4} />
      <SfxHit startSec={201.5} durationSec={2.2} file="sfx-cane-tap.mp3" volume={0.26} />

      {/* Visual Scenes (6 Acts covering S01–S42) */}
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
        durationInFrames={TOTAL_FRAMES - SCENE_FRAMES.s6Start}
      >
        <Scene06 />
      </Sequence>

      {/* Synced Bangla Captions */}
      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={PROJECT3_SPEAKER_STYLES}
      />
    </StoryShell>
  );
};
