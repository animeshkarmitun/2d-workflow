import React from "react";
import audioEnvelopeRaw from "./data/audio-envelope.json";
import { DuckingAudioBed, SfxHit } from "../../components/AudioBeds";
import type { AudioEnvelopeJson } from "../../types";
import {
  FPS,
  TIMED_BGM_CUES,
  TIMED_SFX_CUES,
  VOICEOVER_OFFSET_SEC,
} from "./storyData";

const envelope = audioEnvelopeRaw as AudioEnvelopeJson;

export const AudioBedsGroup: React.FC = () => {
  return (
    <>
      {TIMED_SFX_CUES.map((cue) =>
        cue.loop ? (
          <DuckingAudioBed
            key={cue.id}
            startSec={cue.startSec}
            endSec={cue.endSec}
            file={cue.file}
            volume={cue.volume}
            envelope={envelope}
            voiceoverOffsetSec={VOICEOVER_OFFSET_SEC}
            duckFactor={0.55}
            fps={FPS}
          />
        ) : (
          <SfxHit
            key={cue.id}
            startSec={cue.startSec}
            durationSec={Math.max(0.8, cue.endSec - cue.startSec)}
            file={cue.file}
            volume={cue.volume}
            fps={FPS}
          />
        )
      )}

      {TIMED_BGM_CUES.map((bgm) => (
        <DuckingAudioBed
          key={bgm.id}
          startSec={bgm.startSec}
          endSec={bgm.endSec}
          file={bgm.file}
          volume={bgm.volume}
          loop={bgm.loop}
          fadeInSec={0.8}
          fadeOutSec={1.1}
          envelope={envelope}
          voiceoverOffsetSec={VOICEOVER_OFFSET_SEC}
          duckFactor={0.38}
          fps={FPS}
        />
      ))}
    </>
  );
};

export const AudioLayer = AudioBedsGroup;
