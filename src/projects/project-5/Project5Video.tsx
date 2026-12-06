import React from "react";
import { Audio, interpolate, Sequence, staticFile } from "remotion";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import {
  CAPTION_CHUNKS,
  FPS,
  KALACHAN_BLEATS,
  PROJECT5_SPEAKER_STYLES,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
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
import { Scene07 } from "./scenes/Scene07";
import { Scene08 } from "./scenes/Scene08";
import { Scene09 } from "./scenes/Scene09";
import { Scene10 } from "./scenes/Scene10";
import { Scene11 } from "./scenes/Scene11";
import { Scene12 } from "./scenes/Scene12";
import { Scene13 } from "./scenes/Scene13";
import { Scene14 } from "./scenes/Scene14";
import { Scene15 } from "./scenes/Scene15";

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
}> = ({ startSec, endSec, file, volume, fadeInSec = 0.8, fadeOutSec = 1.0 }) => {
  const from = Math.max(0, Math.round(startSec * FPS));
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

export const Project5Video: React.FC = () => {
  return (
    <StoryShell>
      {/* Main Multi-Voice Bangla Voiceover */}
      <Sequence from={Math.round(VOICEOVER_OFFSET_SEC * FPS)}>
        <Audio src={staticFile("audio/project-5/voiceover.mp3")} volume={1} />
      </Sequence>

      {/* Authentic Kalachan Goat Bleats */}
      {KALACHAN_BLEATS.map((bleat, idx) => (
        <SfxHit
          key={`bleat-${bleat.shot}-${idx}`}
          startSec={bleat.startSec}
          durationSec={Math.max(1.0, bleat.endSec - bleat.startSec + 0.15)}
          file={bleat.file.replace(/^audio\//, "")}
          volume={0.52}
        />
      ))}

      {/* Ambient Soundscapes & Musical Beds */}
      <SfxBed startSec={SHOT_TIMES.S05.startSec} endSec={SHOT_TIMES.S05.endSec + 0.4} file="sfx-flute-theme-warm.mp3" volume={0.16} fadeInSec={0.25} fadeOutSec={0.6} />

      <SfxBed startSec={SCENE_TIMES.s2Start} endSec={SCENE_TIMES.s2End} file="sfx-kettle-boil.mp3" volume={0.07} />
      <SfxBed startSec={SCENE_TIMES.s2Start} endSec={SCENE_TIMES.s2End} file="sfx-village-birds.mp3" volume={0.09} />
      <SfxBed startSec={SHOT_TIMES.S12.startSec} endSec={SHOT_TIMES.S12.endSec} file="sfx-flute-theme-warm.mp3" volume={0.14} fadeInSec={0.5} fadeOutSec={0.8} />

      <SfxBed startSec={SCENE_TIMES.s3Start} endSec={SHOT_TIMES.S16.endSec} file="sfx-kettle-boil.mp3" volume={0.07} fadeOutSec={0.2} />
      <SfxBed startSec={SCENE_TIMES.s3Start} endSec={SHOT_TIMES.S14.endSec} file="sfx-clock-tick-comic.mp3" volume={0.1} fadeOutSec={0.2} />
      <SfxBed startSec={SHOT_TIMES.S20.startSec} endSec={SCENE_TIMES.s3End} file="sfx-ektara-sad.mp3" volume={0.11} />

      <SfxBed startSec={SHOT_TIMES.S24.startSec} endSec={SCENE_TIMES.s4End} file="sfx-ektara-sad.mp3" volume={0.1} />

      <SfxBed startSec={SCENE_TIMES.s5Start} endSec={SHOT_TIMES.S28.endSec} file="sfx-kettle-boil.mp3" volume={0.07} />
      <SfxBed startSec={SHOT_TIMES.S30.startSec} endSec={SHOT_TIMES.S30.endSec} file="sfx-ektara-sad.mp3" volume={0.12} fadeInSec={0.4} />

      <SfxBed startSec={SHOT_TIMES.S34.startSec} endSec={SCENE_TIMES.s6End} file="sfx-evening-crickets.mp3" volume={0.1} />
      <SfxBed startSec={SHOT_TIMES.S35.startSec} endSec={SCENE_TIMES.s6End} file="sfx-ektara-sad.mp3" volume={0.12} />

      <SfxBed startSec={SCENE_TIMES.s8Start} endSec={SHOT_TIMES.S43.endSec} file="sfx-kettle-boil.mp3" volume={0.07} />

      <SfxBed startSec={SCENE_TIMES.s9Start} endSec={SCENE_TIMES.s9End} file="sfx-evening-crickets.mp3" volume={0.09} />
      <SfxBed startSec={SHOT_TIMES.S55.startSec} endSec={SHOT_TIMES.S56.endSec} file="sfx-ektara-sad.mp3" volume={0.12} fadeInSec={0.6} fadeOutSec={0.8} />
      <SfxBed startSec={SHOT_TIMES.S57.startSec} endSec={SHOT_TIMES.S57.endSec} file="sfx-evening-crickets.mp3" volume={0.1} />

      <SfxBed startSec={SHOT_TIMES.S61.startSec} endSec={SHOT_TIMES.S61.endSec} file="sfx-flute-theme-warm.mp3" volume={0.12} fadeInSec={0.6} fadeOutSec={0.8} />

      <SfxBed startSec={SCENE_TIMES.s12Start} endSec={SHOT_TIMES.S64.endSec} file="sfx-stove-crackle.mp3" volume={0.12} />
      <SfxBed startSec={SHOT_TIMES.S65.startSec} endSec={SCENE_TIMES.s12End} file="sfx-rickshaw-bell.mp3" volume={0.08} />
      <SfxBed startSec={SHOT_TIMES.S69.endSec - 0.8} endSec={SCENE_TIMES.s12End} file="sfx-radio-tune.mp3" volume={0.14} fadeInSec={0.6} fadeOutSec={1.0} />

      <SfxBed startSec={SHOT_TIMES.S74.startSec} endSec={SHOT_TIMES.S74.endSec} file="sfx-flute-theme-warm.mp3" volume={0.12} fadeInSec={0.4} fadeOutSec={0.6} />

      <SfxBed startSec={SCENE_TIMES.s14Start} endSec={SHOT_TIMES.S78.endSec} file="sfx-kettle-boil.mp3" volume={0.06} />
      <SfxBed startSec={SHOT_TIMES.S80.endSec - 0.6} endSec={SCENE_TIMES.s14End} file="sfx-radio-tune.mp3" volume={0.19} fadeInSec={0.6} fadeOutSec={0.8} />

      <SfxBed startSec={SCENE_TIMES.s15Start} endSec={SHOT_TIMES.S86.endSec} file="sfx-radio-tune.mp3" volume={0.11} fadeInSec={0.2} fadeOutSec={0.8} />
      <SfxBed startSec={SHOT_TIMES.S87.startSec} endSec={TOTAL_DURATION_SEC} file="sfx-flute-theme-warm.mp3" volume={0.15} fadeInSec={0.8} fadeOutSec={2.2} />

      {/* Action, Foley & Comic Hits */}
      <SfxHit startSec={0.4} durationSec={2.5} file="sfx-chalk-write.mp3" volume={0.32} />
      <SfxHit startSec={11.8} durationSec={2.0} file="sfx-goat-chew.mp3" volume={0.35} />
      <SfxHit startSec={13.1} durationSec={1.2} file="sfx-comic-thud.mp3" volume={0.36} />
      <SfxHit startSec={13.4} durationSec={3.0} file="sfx-crowd-laugh.mp3" volume={0.28} />

      <SfxHit startSec={22.8} durationSec={1.0} file="sfx-torch-click.mp3" volume={0.42} />
      <SfxHit startSec={37.0} durationSec={2.2} file="sfx-paper-rustle.mp3" volume={0.34} />
      <SfxHit startSec={44.5} durationSec={1.2} file="sfx-comic-thud.mp3" volume={0.32} />

      <SfxHit startSec={SHOT_TIMES.S15.startSec + 0.15} durationSec={1.5} file="sfx-spring-twang.mp3" volume={0.44} />
      <SfxHit startSec={SHOT_TIMES.S16.startSec + 0.1} durationSec={1.5} file="sfx-comic-boing.mp3" volume={0.44} />
      <SfxHit startSec={SHOT_TIMES.S17.startSec + 0.05} durationSec={2.8} file="sfx-radio-screech.mp3" volume={0.42} />
      <SfxHit startSec={100.8} durationSec={2.6} file="sfx-crowd-laugh.mp3" volume={0.26} />
      <SfxHit startSec={108.3} durationSec={1.5} file="sfx-spring-twang.mp3" volume={0.36} />

      <SfxHit startSec={133.2} durationSec={1.2} file="sfx-comic-thud.mp3" volume={0.34} />
      <SfxHit startSec={147.2} durationSec={1.5} file="sfx-spring-twang.mp3" volume={0.34} />
      <SfxHit startSec={SHOT_TIMES.S30.startSec + 1.0} durationSec={1.8} file="sfx-tin-scrape.mp3" volume={0.38} />

      <SfxHit startSec={176.0} durationSec={1.6} file="sfx-hammer-tap.mp3" volume={0.38} />
      <SfxHit startSec={SHOT_TIMES.S32.startSec + 1.15} durationSec={1.5} file="sfx-comic-boing.mp3" volume={0.4} />

      <SfxHit startSec={SHOT_TIMES.S39.startSec + 0.05} durationSec={1.2} file="sfx-comic-thud.mp3" volume={0.36} />
      <SfxHit startSec={247.5} durationSec={2.2} file="sfx-paper-rustle.mp3" volume={0.32} />

      <SfxHit startSec={SHOT_TIMES.S45.startSec + 0.25} durationSec={1.8} file="sfx-mic-feedback.mp3" volume={0.36} />
      <SfxHit startSec={SHOT_TIMES.S47.startSec + 0.05} durationSec={2.5} file="sfx-shock-sting.mp3" volume={0.28} />
      <SfxHit startSec={284.2} durationSec={3.0} file="sfx-crowd-laugh.mp3" volume={0.32} />
      <SfxHit startSec={301.8} durationSec={1.5} file="sfx-mic-feedback.mp3" volume={0.3} />

      <SfxHit startSec={SHOT_TIMES.S58.startSec} durationSec={3.0} file="sfx-classroom-buzz.mp3" volume={0.22} />

      <SfxHit startSec={409.0} durationSec={1.6} file="sfx-solder-sizzle.mp3" volume={0.38} />
      <SfxHit startSec={411.4} durationSec={2.0} file="sfx-sparkle-shine.mp3" volume={0.35} />
      <SfxHit startSec={451.8} durationSec={1.5} file="sfx-comic-twang.mp3" volume={0.32} />

      <SfxHit startSec={462.5} durationSec={3.0} file="sfx-crowd-laugh.mp3" volume={0.28} />
      <SfxHit startSec={467.0} durationSec={1.6} file="sfx-hammer-tap.mp3" volume={0.34} />
      <SfxHit startSec={482.5} durationSec={1.0} file="sfx-radio-click.mp3" volume={0.42} />

      <SfxHit startSec={503.0} durationSec={1.8} file="sfx-tin-scrape.mp3" volume={0.34} />
      <SfxHit startSec={520.2} durationSec={1.5} file="sfx-comic-boing.mp3" volume={0.4} />
      <SfxHit startSec={521.8} durationSec={2.5} file="sfx-hearty-laugh.mp3" volume={0.28} />

      {/* 15 Visual Acts Covering S01–S88 */}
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
      <Sequence from={SCENE_FRAMES.s11Start} durationInFrames={SCENE_FRAMES.s11End - SCENE_FRAMES.s11Start}>
        <Scene11 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s12Start} durationInFrames={SCENE_FRAMES.s12End - SCENE_FRAMES.s12Start}>
        <Scene12 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s13Start} durationInFrames={SCENE_FRAMES.s13End - SCENE_FRAMES.s13Start}>
        <Scene13 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s14Start} durationInFrames={SCENE_FRAMES.s14End - SCENE_FRAMES.s14Start}>
        <Scene14 />
      </Sequence>
      <Sequence from={SCENE_FRAMES.s15Start} durationInFrames={TOTAL_FRAMES - SCENE_FRAMES.s15Start}>
        <Scene15 />
      </Sequence>

      {/* Synced Bangla Captions */}
      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={PROJECT5_SPEAKER_STYLES}
      />
    </StoryShell>
  );
};
