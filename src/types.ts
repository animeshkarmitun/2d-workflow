export interface WordTiming {
  text: string;
  start: number;
  end: number;
  type: "word" | "spacing" | "audio_event";
}

export interface TranscriptJson {
  languageCode: string;
  text: string;
  words: WordTiming[];
  audioDurationSecs: number;
}

export interface AudioEnvelopeJson {
  fps: number;
  frames: number[];
}

export interface CaptionChunk {
  id: number;
  startSec: number;
  endSec: number;
  words: Array<{
    text: string;
    startSec: number;
    endSec: number;
  }>;
  speaker: string;
}

export interface SpeakerBadgeStyle {
  label: string;
  color: string;
}
