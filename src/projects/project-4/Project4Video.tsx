import React from "react";
import { Audio, interpolate, Sequence, staticFile } from "remotion";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import {
  CAPTION_CHUNKS,
  FPS,
  KALACHAN_BLEATS,
  PROJECT4_SPEAKER_STYLES,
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
import { Scene07 } from "./scenes/Scene07";
import { Scene08 } from "./scenes/Scene08";
import { Scene09 } from "./scenes/Scene09";
import { Scene10 } from "./scenes/Scene10";
import { Scene11 } from "./scenes/Scene11";
import { Scene12 } from "./scenes/Scene12";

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

export const Project4Video: React.FC = () => {
  return (
    <StoryShell>
      {/* Main Multi-Voice Bangla Voiceover */}
      <Sequence from={Math.round(VOICEOVER_OFFSET_SEC * FPS)}>
        <Audio src={staticFile("audio/project-4/voiceover.mp3")} volume={1} />
      </Sequence>

      {/* Authentic Kalachan Goat Bleats Synced to Pause Windows */}
      {KALACHAN_BLEATS.map((bleat, idx) => (
        <SfxHit
          key={`bleat-${bleat.shot}-${idx}`}
          startSec={bleat.startSec}
          durationSec={Math.max(1.0, bleat.endSec - bleat.startSec + 0.15)}
          file={bleat.file.replace(/^audio\//, "")}
          volume={0.55}
        />
      ))}

      {/* Ambient Soundscapes & Musical Themes */}
      <SfxBed startSec={0} endSec={37.4} file="sfx-kettle-boil.mp3" volume={0.09} fadeInSec={0.5} fadeOutSec={0.6} />
      <SfxBed startSec={0} endSec={7.4} file="sfx-clock-tick-comic.mp3" volume={0.14} fadeInSec={0.3} fadeOutSec={0.4} />
      <SfxBed startSec={7.5} endSec={15.3} file="sfx-radio-folk-bg.mp3" volume={0.1} fadeInSec={0.5} fadeOutSec={0.5} />
      <SfxBed startSec={37.4} endSec={SCENE_TIMES.s2End} file="sfx-village-birds.mp3" volume={0.11} fadeInSec={0.6} fadeOutSec={0.8} />
      <SfxBed startSec={37.4} endSec={40.6} file="sfx-flute-theme-warm.mp3" volume={0.18} fadeInSec={0.3} fadeOutSec={0.8} />

      <SfxBed startSec={SCENE_TIMES.s3Start} endSec={SCENE_TIMES.s3End} file="sfx-kettle-boil.mp3" volume={0.08} />
      <SfxBed startSec={SCENE_TIMES.s4Start} endSec={SCENE_TIMES.s4End} file="sfx-village-birds.mp3" volume={0.12} />

      {/* Block 5: Radio plays until Dadu clicks it off at 166.75s -> dead silence */}
      <SfxBed startSec={128.9} endSec={166.75} file="sfx-radio-folk-bg.mp3" volume={0.09} fadeInSec={0.6} fadeOutSec={0.1} />

      <SfxBed startSec={SCENE_TIMES.s6Start} endSec={SCENE_TIMES.s6End} file="sfx-kettle-boil.mp3" volume={0.08} />

      {/* Block 7: Montu's Home (BG06) */}
      <SfxBed startSec={SCENE_TIMES.s7Start} endSec={SCENE_TIMES.s7End} file="sfx-stove-crackle.mp3" volume={0.13} />
      <SfxBed startSec={SCENE_TIMES.s7Start} endSec={SCENE_TIMES.s7End} file="sfx-evening-crickets.mp3" volume={0.1} />
      <SfxBed startSec={218.5} endSec={252.0} file="sfx-ektara-sad.mp3" volume={0.11} fadeInSec={1.0} fadeOutSec={1.5} />

      {/* Block 8: Pond Ghat (BG04) */}
      <SfxBed startSec={SCENE_TIMES.s8Start} endSec={SCENE_TIMES.s8End} file="sfx-pond-frogs.mp3" volume={0.11} />
      <SfxBed startSec={265.0} endSec={SCENE_TIMES.s8End} file="sfx-flute-theme-warm.mp3" volume={0.12} fadeInSec={1.0} fadeOutSec={1.0} />

      {/* Block 9: Closed Stall Evening */}
      <SfxBed startSec={SCENE_TIMES.s9Start} endSec={SCENE_TIMES.s9End} file="sfx-evening-crickets.mp3" volume={0.11} />

      {/* Block 10: Night Room + Sepia Flashback */}
      <SfxBed startSec={SCENE_TIMES.s10Start} endSec={331.4} file="sfx-lantern-hiss.mp3" volume={0.09} />
      <SfxBed startSec={331.4} endSec={350.7} file="sfx-radio-folk-bg.mp3" volume={0.11} fadeInSec={0.5} fadeOutSec={0.6} />
      <SfxBed startSec={350.7} endSec={SCENE_TIMES.s10End} file="sfx-lantern-hiss.mp3" volume={0.09} />
      <SfxBed startSec={358.0} endSec={SCENE_TIMES.s10End} file="sfx-emotional-pad.mp3" volume={0.12} fadeInSec={1.0} fadeOutSec={1.5} />

      {/* Block 11: Morning Apology, Milk Boil & Jar Labels */}
      <SfxBed startSec={SCENE_TIMES.s11Start} endSec={430.6} file="sfx-village-birds.mp3" volume={0.11} />
      <SfxBed startSec={416.5} endSec={430.6} file="sfx-flute-theme-warm.mp3" volume={0.13} fadeInSec={0.8} fadeOutSec={0.8} />
      <SfxBed startSec={447.6} endSec={SCENE_TIMES.s11End} file="sfx-flute-theme-warm.mp3" volume={0.12} fadeInSec={0.8} fadeOutSec={1.0} />

      {/* Block 12: Warm Night Ending, Mug Gift & End Card */}
      <SfxBed startSec={SCENE_TIMES.s12Start} endSec={511.7} file="sfx-evening-crickets.mp3" volume={0.1} fadeInSec={0.8} fadeOutSec={1.5} />
      <SfxBed startSec={SCENE_TIMES.s12Start} endSec={511.7} file="sfx-lantern-hiss.mp3" volume={0.08} fadeInSec={0.8} fadeOutSec={1.5} />
      <SfxBed startSec={486.2} endSec={496.7} file="sfx-ektara-sad.mp3" volume={0.12} fadeInSec={0.8} fadeOutSec={1.0} />
      <SfxBed startSec={496.7} endSec={TOTAL_DURATION_SEC} file="sfx-flute-theme-warm.mp3" volume={0.15} fadeInSec={1.2} fadeOutSec={2.4} />

      {/* Action, Foley & Comic Punctuation Hits */}
      <SfxHit startSec={15.4} durationSec={1.3} file="sfx-tea-slurp.mp3" volume={0.38} />
      <SfxHit startSec={19.35} durationSec={1.4} file="sfx-comic-boing.mp3" volume={0.4} />
      <SfxHit startSec={19.8} durationSec={1.2} file="sfx-gamcha-snap.mp3" volume={0.42} />
      <SfxHit startSec={30.7} durationSec={2.0} file="sfx-goat-chew.mp3" volume={0.3} />
      <SfxHit startSec={32.5} durationSec={1.5} file="sfx-bell-jingle.mp3" volume={0.28} />

      <SfxHit startSec={39.8} durationSec={2.0} file="sfx-goat-chew.mp3" volume={0.3} />
      <SfxHit startSec={55.85} durationSec={2.0} file="sfx-goat-chew.mp3" volume={0.3} />
      <SfxHit startSec={56.4} durationSec={1.4} file="sfx-comic-twang.mp3" volume={0.32} />

      <SfxHit startSec={58.2} durationSec={3.5} file="sfx-cup-splash.mp3" volume={0.24} />
      <SfxHit startSec={75.55} durationSec={2.0} file="sfx-glass-shatter.mp3" volume={0.48} />
      <SfxHit startSec={76.1} durationSec={1.2} file="sfx-gamcha-snap.mp3" volume={0.38} />

      <SfxHit startSec={90.2} durationSec={1.5} file="sfx-bell-jingle.mp3" volume={0.28} />
      <SfxHit startSec={112.2} durationSec={1.2} file="sfx-comic-thud.mp3" volume={0.34} />
      <SfxHit startSec={123.4} durationSec={1.4} file="sfx-comic-twang.mp3" volume={0.32} />

      <SfxHit startSec={125.0} durationSec={1.5} file="sfx-tin-rattle.mp3" volume={0.36} />
      <SfxHit startSec={126.9} durationSec={1.5} file="sfx-coin-clink.mp3" volume={0.42} />
      <SfxHit startSec={129.2} durationSec={1.5} file="sfx-coin-clink.mp3" volume={0.26} />
      <SfxHit startSec={142.4} durationSec={1.2} file="sfx-gamcha-snap.mp3" volume={0.42} />
      <SfxHit startSec={143.0} durationSec={2.0} file="sfx-tension-drum.mp3" volume={0.28} />
      <SfxHit startSec={166.75} durationSec={1.0} file="sfx-radio-click.mp3" volume={0.45} />

      <SfxHit startSec={176.4} durationSec={1.3} file="sfx-tea-slurp.mp3" volume={0.36} />
      <SfxHit startSec={179.9} durationSec={1.4} file="sfx-comic-boing.mp3" volume={0.4} />
      <SfxHit startSec={180.5} durationSec={1.4} file="sfx-comic-twang.mp3" volume={0.32} />

      <SfxHit startSec={227.0} durationSec={2.5} file="sfx-cane-tap.mp3" volume={0.34} />

      <SfxHit startSec={275.0} durationSec={1.5} file="sfx-bell-jingle.mp3" volume={0.3} />
      <SfxHit startSec={292.15} durationSec={1.8} file="sfx-hoof-tap.mp3" volume={0.36} />
      <SfxHit startSec={295.55} durationSec={2.0} file="sfx-sparkle-shine.mp3" volume={0.4} />

      <SfxHit startSec={340.1} durationSec={1.4} file="sfx-comic-boing.mp3" volume={0.36} />

      <SfxHit startSec={376.0} durationSec={3.0} file="sfx-rooster-morning.mp3" volume={0.28} />
      <SfxHit startSec={393.55} durationSec={2.0} file="sfx-sparkle-shine.mp3" volume={0.38} />
      <SfxHit startSec={428.0} durationSec={2.5} file="sfx-hearty-laugh.mp3" volume={0.28} />
      <SfxHit startSec={430.7} durationSec={2.5} file="sfx-milk-boil.mp3" volume={0.38} />
      <SfxHit startSec={431.2} durationSec={1.8} file="sfx-tension-drum.mp3" volume={0.25} />
      <SfxHit startSec={447.8} durationSec={2.0} file="sfx-sparkle-shine.mp3" volume={0.36} />
      <SfxHit startSec={457.8} durationSec={1.5} file="sfx-bell-jingle.mp3" volume={0.28} />
      <SfxHit startSec={465.0} durationSec={1.4} file="sfx-comic-twang.mp3" volume={0.3} />
      <SfxHit startSec={472.5} durationSec={2.5} file="sfx-hearty-laugh.mp3" volume={0.26} />

      <SfxHit startSec={501.9} durationSec={1.5} file="sfx-bell-jingle.mp3" volume={0.32} />
      <SfxHit startSec={506.0} durationSec={2.5} file="sfx-hearty-laugh.mp3" volume={0.25} />

      {/* 12 Visual Acts Covering S01–S81 */}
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
      <Sequence from={SCENE_FRAMES.s12Start} durationInFrames={TOTAL_FRAMES - SCENE_FRAMES.s12Start}>
        <Scene12 />
      </Sequence>

      {/* Synced Bangla Captions (including Kalachan goat bleats) */}
      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={PROJECT4_SPEAKER_STYLES}
      />
    </StoryShell>
  );
};
