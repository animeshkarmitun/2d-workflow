import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import { DuckingAudioBed, SfxHit } from "../../components/AudioBeds";
import { DipToBlack } from "../../components/SceneTransition";
import envelopeRaw from "./data/audio-envelope.json";
import type { AudioEnvelopeJson } from "../../types";
import {
  CAPTION_CHUNKS,
  FPS,
  SCENE3_EMAIL_BEAT_SEC,
  SCENE3_RAW_AUDIO_START_SEC,
  SCENE_FRAMES,
  SCENE_TIMES,
  SPEAKER_STYLES,
  TOTAL_DURATION_SEC,
} from "./storyData";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";

const rawEnvelope = envelopeRaw as AudioEnvelopeJson;
const cutEnvIdx = Math.round(SCENE3_RAW_AUDIO_START_SEC * rawEnvelope.fps);
const gapEnvFrames = Math.round(SCENE3_EMAIL_BEAT_SEC * rawEnvelope.fps);
const envelope: AudioEnvelopeJson = {
  ...rawEnvelope,
  frames: [
    ...rawEnvelope.frames.slice(0, cutEnvIdx),
    ...new Array<number>(gapEnvFrames).fill(0),
    ...rawEnvelope.frames.slice(cutEnvIdx),
  ],
};

export const Project20Video: React.FC = () => {
  const scene3AudioCutFrame = Math.round(SCENE3_RAW_AUDIO_START_SEC * FPS);

  return (
    <StoryShell backgroundColor="#0f172a">
      {/* Split voiceover playback cleanly around the 1.45s silent HR email cutaway beat! */}
      <Sequence from={0} durationInFrames={scene3AudioCutFrame}>
        <Audio
          src={staticFile("audio/project-20/voiceover.mp3")}
          endAt={scene3AudioCutFrame}
          volume={1}
        />
      </Sequence>
      <Sequence from={Math.round(SCENE_TIMES.scene3DialogueStart * FPS)}>
        <Audio
          src={staticFile("audio/project-20/voiceover.mp3")}
          startFrom={scene3AudioCutFrame}
          volume={1}
        />
      </Sequence>

      {/* Continuous Mood BGM from 00:00 — warmer & clearly audible under speech (~0.15) */}
      <DuckingAudioBed
        file="audio/bgm-office-tension.mp3"
        startSec={0}
        endSec={TOTAL_DURATION_SEC}
        volume={0.28}
        duckFactor={0.55}
        loop={true}
        fadeInSec={0.4}
        fadeOutSec={1.6}
        envelope={envelope}
        fps={FPS}
      />

      {/* Subtle continuous office room-tone ambience */}
      <DuckingAudioBed
        file="audio/sfx-office-ambience.mp3"
        startSec={0}
        endSec={TOTAL_DURATION_SEC}
        volume={0.08}
        duckFactor={0.5}
        loop={true}
        fadeInSec={0.3}
        fadeOutSec={1.0}
        envelope={envelope}
        fps={FPS}
      />

      {/* Crisp, properly timed Storyline SFX Hits */}
      <SfxHit
        file="audio/sfx-tension-sting.mp3"
        startSec={19.65}
        durationSec={2.0}
        volume={0.52}
        fps={FPS}
      />
      <SfxHit
        file="audio/sfx-door-close.mp3"
        startSec={SCENE_TIMES.scene2Start + 0.05}
        durationSec={2.0}
        volume={0.52}
        fps={FPS}
      />
      <SfxHit
        file="audio/sfx-email-ping.mp3"
        startSec={SCENE_TIMES.scene3Start + 0.16}
        durationSec={1.5}
        volume={0.58}
        fps={FPS}
      />

      {/* Scenes */}
      <Sequence from={SCENE_FRAMES.scene1.from} durationInFrames={SCENE_FRAMES.scene1.duration}>
        <Scene01 />
      </Sequence>

      <Sequence from={SCENE_FRAMES.scene2.from} durationInFrames={SCENE_FRAMES.scene2.duration}>
        <Scene02 />
      </Sequence>

      <Sequence from={SCENE_FRAMES.scene3.from} durationInFrames={SCENE_FRAMES.scene3.duration}>
        <Scene03 />
      </Sequence>

      {/* Smooth eased DipToBlack bridge transitions (0 -> solid black at cut -> 0) */}
      <Sequence from={SCENE_FRAMES.scene2.from - 8} durationInFrames={16}>
        <DipToBlack mode="bridge" totalFrames={16} fadeOutFrames={7} fadeInFrames={7} />
      </Sequence>
      <Sequence from={SCENE_FRAMES.scene3.from - 8} durationInFrames={16}>
        <DipToBlack mode="bridge" totalFrames={16} fadeOutFrames={7} fadeInFrames={7} />
      </Sequence>
      {/* Subtle 12-frame dip bridge from bright laptop email cutaway into Sajib's desk */}
      <Sequence from={Math.round(SCENE_TIMES.scene3DialogueStart * FPS) - 6} durationInFrames={12}>
        <DipToBlack mode="bridge" totalFrames={12} fadeOutFrames={5} fadeInFrames={5} />
      </Sequence>

      {/* Workflow 3 Mobile-First Cinematic Bangla Subtitles */}
      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={SPEAKER_STYLES}
        variant="cinematic"
      />
    </StoryShell>
  );
};
