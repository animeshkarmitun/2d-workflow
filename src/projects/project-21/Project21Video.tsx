import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { StoryShell } from "../../components/StoryShell";
import { BanglaSubtitle } from "../../components/BanglaSubtitle";
import { DuckingAudioBed, SfxHit } from "../../components/AudioBeds";
import { DipToBlack, ImpactFlash } from "../../components/SceneTransition";
import {
  AUDIO_SLICES,
  CAPTION_CHUNKS,
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHIFTED_ENVELOPE,
  SPEAKER_STYLES,
  TOTAL_DURATION_SEC,
  getGapRange,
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

const Bridge: React.FC<{ atSec: number; frames?: number }> = ({ atSec, frames = 14 }) => {
  const half = Math.floor(frames / 2);
  const side = Math.max(2, half - 1);
  return (
    <Sequence from={Math.max(0, Math.round(atSec * FPS) - half)} durationInFrames={frames}>
      <DipToBlack mode="bridge" totalFrames={frames} fadeOutFrames={side} fadeInFrames={side} />
    </Sequence>
  );
};

export const Project21Video: React.FC = () => {
  const gapGroupChat = getGapRange("cutaway-groupchat");
  const gapEmail = getGapRange("cutaway-email");
  const gapReport = getGapRange("cutaway-report");
  const gapPhone = getGapRange("sfx-phonering");
  const gap3Weeks = getGapRange("title-3weeks");
  const gapFewDays = getGapRange("title-fewdays");
  const gapMonths = getGapRange("title-months");

  return (
    <StoryShell backgroundColor="#0f172a">
      {/* Split Mastered Voiceover cleanly around every silent title card & cutaway gap */}
      {AUDIO_SLICES.map((slice, idx) => {
        const fromFrame = Math.round(slice.videoStartSec * FPS);
        const startFromFrame = Math.round(slice.rawStartSec * FPS);
        const endAtFrame = Math.round(slice.rawEndSec * FPS);
        const durFrames = Math.max(1, endAtFrame - startFromFrame);
        return (
          <Sequence key={idx} from={fromFrame} durationInFrames={durFrames}>
            <Audio
              src={staticFile("audio/project-21/voiceover.mp3")}
              startFrom={startFromFrame}
              endAt={endAtFrame}
              volume={1}
            />
          </Sequence>
        );
      })}

      {/* 5 Emotional BGM Chapters (dynamic mood shifts across the 8m49s arc) */}
      <DuckingAudioBed
        file="audio/bgm-office-tension.mp3"
        startSec={0}
        endSec={gapGroupChat.startSec + 0.6}
        volume={0.24}
        duckFactor={0.52}
        loop={true}
        fadeInSec={0.35}
        fadeOutSec={1.4}
        envelope={SHIFTED_ENVELOPE}
        fps={FPS}
      />
      <DuckingAudioBed
        file="audio/bgm-tense-confrontation.mp3"
        startSec={gapGroupChat.startSec}
        endSec={364.2}
        volume={0.23}
        duckFactor={0.5}
        loop={true}
        fadeInSec={1.1}
        fadeOutSec={1.5}
        envelope={SHIFTED_ENVELOPE}
        fps={FPS}
      />
      <DuckingAudioBed
        file="audio/bgm-warm-family.mp3"
        startSec={363.2}
        endSec={SCENE_TIMES.s9Start + 0.8}
        volume={0.26}
        duckFactor={0.54}
        loop={true}
        fadeInSec={1.0}
        fadeOutSec={1.6}
        envelope={SHIFTED_ENVELOPE}
        fps={FPS}
      />
      <DuckingAudioBed
        file="audio/bgm-soft-night-piano.mp3"
        startSec={SCENE_TIMES.s9Start}
        endSec={SCENE_TIMES.s10Start + 0.6}
        volume={0.3}
        duckFactor={0.56}
        loop={true}
        fadeInSec={1.2}
        fadeOutSec={1.6}
        envelope={SHIFTED_ENVELOPE}
        fps={FPS}
      />
      <DuckingAudioBed
        file="audio/bgm-hopeful-dawn.mp3"
        startSec={SCENE_TIMES.s10Start}
        endSec={TOTAL_DURATION_SEC}
        volume={0.29}
        duckFactor={0.56}
        loop={true}
        fadeInSec={1.3}
        fadeOutSec={2.2}
        envelope={SHIFTED_ENVELOPE}
        fps={FPS}
      />

      {/* Ambient Beds */}
      <DuckingAudioBed
        file="audio/sfx-office-ambience.mp3"
        startSec={0}
        endSec={SCENE_TIMES.s9Start}
        volume={0.07}
        duckFactor={0.48}
        loop={true}
        fadeInSec={0.4}
        fadeOutSec={1.2}
        envelope={SHIFTED_ENVELOPE}
        fps={FPS}
      />
      <DuckingAudioBed
        file="audio/sfx-night-city-hum.mp3"
        startSec={SCENE_TIMES.s9Start}
        endSec={SCENE_TIMES.s10Start}
        volume={0.08}
        duckFactor={0.5}
        loop={true}
        fadeInSec={1.0}
        fadeOutSec={1.2}
        envelope={SHIFTED_ENVELOPE}
        fps={FPS}
      />
      <DuckingAudioBed
        file="audio/sfx-morning-birds-hope.mp3"
        startSec={SCENE_TIMES.s10Start}
        endSec={TOTAL_DURATION_SEC}
        volume={0.09}
        duckFactor={0.48}
        loop={true}
        fadeInSec={1.0}
        fadeOutSec={1.8}
        envelope={SHIFTED_ENVELOPE}
        fps={FPS}
      />

      {/* Storyline SFX Hits (~40 beat-synced foley, emotional & sting cues — all cached locally) */}
      {/* Scene 1: Boardroom Hook */}
      <SfxHit file="audio/sfx-laptop-meeting-chime.mp3" startSec={0.12} durationSec={1.4} volume={0.3} fps={FPS} />
      <SfxHit file="audio/sfx-tension-sting.mp3" startSec={24.62} durationSec={1.8} volume={0.54} fps={FPS} />
      <SfxHit file="audio/sfx-heartbeat-thump.mp3" startSec={25.32} durationSec={1.4} volume={0.36} fps={FPS} />

      {/* Scene 2: Three Weeks Earlier — Office Desk */}
      <SfxHit file="audio/sfx-clock-tick-subtle.mp3" startSec={gap3Weeks.startSec + 0.1} durationSec={1.65} volume={0.24} fps={FPS} />
      <SfxHit file="audio/sfx-tea-cup-clink.mp3" startSec={30.15} durationSec={1.2} volume={0.28} fps={FPS} />
      <SfxHit file="audio/sfx-table-knock-firm.mp3" startSec={58.58} durationSec={1.0} volume={0.26} fps={FPS} />
      <SfxHit file="audio/sfx-deep-sigh.mp3" startSec={64.75} durationSec={1.2} volume={0.24} fps={FPS} />

      {/* Scene 3: Big Project & Praise */}
      <SfxHit file="audio/sfx-paper-rustle.mp3" startSec={74.05} durationSec={1.5} volume={0.4} fps={FPS} />
      <SfxHit file="audio/sfx-sparkle-shine.mp3" startSec={84.55} durationSec={1.2} volume={0.24} fps={FPS} />
      <SfxHit file="audio/sfx-clock-tick-subtle.mp3" startSec={gapFewDays.startSec + 0.08} durationSec={1.4} volume={0.22} fps={FPS} />
      <SfxHit file="audio/sfx-sparkle-shine.mp3" startSec={105.55} durationSec={1.4} volume={0.3} fps={FPS} />
      <SfxHit file="audio/sfx-tension-drum.mp3" startSec={128.65} durationSec={1.5} volume={0.28} fps={FPS} />
      <SfxHit file="audio/sfx-heartbeat-thump.mp3" startSec={132.98} durationSec={1.1} volume={0.28} fps={FPS} />

      {/* Scene 4: Group Chat Blunder & Cabin Warning */}
      <SfxHit file="audio/sfx-chat-ping.mp3" startSec={gapGroupChat.startSec + 0.14} durationSec={1.4} volume={0.56} fps={FPS} />
      <SfxHit file="audio/sfx-pin-drop-silence.mp3" startSec={gapGroupChat.startSec + 0.9} durationSec={1.2} volume={0.34} fps={FPS} />
      <SfxHit file="audio/sfx-door-close.mp3" startSec={153.18} durationSec={1.6} volume={0.48} fps={FPS} />
      <SfxHit file="audio/sfx-table-knock-firm.mp3" startSec={155.12} durationSec={1.1} volume={0.36} fps={FPS} />
      <SfxHit file="audio/sfx-tension-drum.mp3" startSec={165.62} durationSec={1.3} volume={0.26} fps={FPS} />
      <SfxHit file="audio/sfx-deep-sigh.mp3" startSec={185.15} durationSec={1.4} volume={0.3} fps={FPS} />

      {/* Scene 5: Chairman Presentation Escalation */}
      <SfxHit file="audio/sfx-laptop-meeting-chime.mp3" startSec={189.55} durationSec={1.3} volume={0.28} fps={FPS} />
      <SfxHit file="audio/sfx-shock-sting.mp3" startSec={219.65} durationSec={1.8} volume={0.56} fps={FPS} />
      <SfxHit file="audio/sfx-heartbeat-thump.mp3" startSec={220.45} durationSec={1.4} volume={0.38} fps={FPS} />
      <SfxHit file="audio/sfx-table-knock-firm.mp3" startSec={222.7} durationSec={1.2} volume={0.4} fps={FPS} />

      {/* Scene 6: Corridor Clash */}
      <SfxHit file="audio/sfx-tension-drum.mp3" startSec={235.88} durationSec={1.4} volume={0.28} fps={FPS} />
      <SfxHit file="audio/sfx-deep-sigh.mp3" startSec={258.72} durationSec={1.3} volume={0.28} fps={FPS} />

      {/* Scene 7: Promotion Shock & Cabin Storm */}
      <SfxHit file="audio/sfx-email-ping.mp3" startSec={gapEmail.startSec + 0.14} durationSec={1.2} volume={0.56} fps={FPS} />
      <SfxHit file="audio/sfx-shock-sting.mp3" startSec={gapEmail.startSec + 0.72} durationSec={1.5} volume={0.5} fps={FPS} />
      <SfxHit file="audio/sfx-door-slam.mp3" startSec={278.46} durationSec={1.6} volume={0.5} fps={FPS} />
      <SfxHit file="audio/sfx-table-knock-firm.mp3" startSec={287.6} durationSec={1.1} volume={0.36} fps={FPS} />
      <SfxHit file="audio/sfx-heavy-impact-thud.mp3" startSec={314.0} durationSec={1.4} volume={0.26} fps={FPS} />

      {/* Scene 8: 15-Lakh Error & Rescue */}
      <SfxHit file="audio/sfx-warning-bell-ding.mp3" startSec={gapReport.startSec + 0.16} durationSec={1.5} volume={0.48} fps={FPS} />
      <SfxHit file="audio/sfx-shock-sting.mp3" startSec={gapReport.startSec + 0.45} durationSec={1.5} volume={0.46} fps={FPS} />
      <SfxHit file="audio/sfx-clock-tick-subtle.mp3" startSec={351.6} durationSec={3.2} volume={0.24} fps={FPS} />
      <SfxHit file="audio/sfx-paper-rustle.mp3" startSec={363.55} durationSec={1.4} volume={0.42} fps={FPS} />
      <SfxHit file="audio/sfx-lightbulb-ding.mp3" startSec={372.18} durationSec={1.2} volume={0.32} fps={FPS} />
      <SfxHit file="audio/sfx-sparkle-shine.mp3" startSec={378.15} durationSec={1.3} volume={0.28} fps={FPS} />
      <SfxHit file="audio/sfx-crowd-applause.mp3" startSec={383.25} durationSec={2.4} volume={0.38} fps={FPS} />

      {/* Scene 9: Night Apartment Call with Baba */}
      <SfxHit file="audio/sfx-phone-ring-modern.mp3" startSec={gapPhone.startSec + 0.15} durationSec={1.85} volume={0.54} fps={FPS} />
      <SfxHit file="audio/sfx-radio-click.mp3" startSec={386.1} durationSec={0.8} volume={0.3} fps={FPS} />
      <SfxHit file="audio/sfx-deep-sigh.mp3" startSec={412.6} durationSec={1.4} volume={0.24} fps={FPS} />
      <SfxHit file="audio/sfx-call-disconnect-beep.mp3" startSec={445.32} durationSec={1.0} volume={0.3} fps={FPS} />

      {/* Scene 10: Redemption & Finale */}
      <SfxHit file="audio/sfx-sparkle-shine.mp3" startSec={460.45} durationSec={1.3} volume={0.28} fps={FPS} />
      <SfxHit file="audio/sfx-sparkle-shine.mp3" startSec={484.1} durationSec={1.3} volume={0.28} fps={FPS} />
      <SfxHit file="audio/sfx-laptop-meeting-chime.mp3" startSec={gapMonths.startSec + 0.18} durationSec={1.5} volume={0.32} fps={FPS} />
      <SfxHit file="audio/sfx-crowd-applause.mp3" startSec={522.98} durationSec={3.2} volume={0.44} fps={FPS} />
      <SfxHit file="audio/sfx-sparkle-shine.mp3" startSec={524.22} durationSec={1.6} volume={0.26} fps={FPS} />

      {/* 10 Scenes */}
      <Sequence from={SCENE_FRAMES.s1.from} durationInFrames={SCENE_FRAMES.s1.duration}><Scene01 /></Sequence>
      <Sequence from={SCENE_FRAMES.s2.from} durationInFrames={SCENE_FRAMES.s2.duration}><Scene02 /></Sequence>
      <Sequence from={SCENE_FRAMES.s3.from} durationInFrames={SCENE_FRAMES.s3.duration}><Scene03 /></Sequence>
      <Sequence from={SCENE_FRAMES.s4.from} durationInFrames={SCENE_FRAMES.s4.duration}><Scene04 /></Sequence>
      <Sequence from={SCENE_FRAMES.s5.from} durationInFrames={SCENE_FRAMES.s5.duration}><Scene05 /></Sequence>
      <Sequence from={SCENE_FRAMES.s6.from} durationInFrames={SCENE_FRAMES.s6.duration}><Scene06 /></Sequence>
      <Sequence from={SCENE_FRAMES.s7.from} durationInFrames={SCENE_FRAMES.s7.duration}><Scene07 /></Sequence>
      <Sequence from={SCENE_FRAMES.s8.from} durationInFrames={SCENE_FRAMES.s8.duration}><Scene08 /></Sequence>
      <Sequence from={SCENE_FRAMES.s9.from} durationInFrames={SCENE_FRAMES.s9.duration}><Scene09 /></Sequence>
      <Sequence from={SCENE_FRAMES.s10.from} durationInFrames={SCENE_FRAMES.s10.duration}><Scene10 /></Sequence>

      {/* Brisk 8-12 frame eased DipToBlack mode="bridge" across true location/time jumps */}
      <Bridge atSec={gap3Weeks.startSec} frames={10} />
      <Bridge atSec={gap3Weeks.endSec} frames={10} />
      <Bridge atSec={SCENE_TIMES.s3Start} frames={10} />
      <Bridge atSec={gapFewDays.startSec} frames={10} />
      <Bridge atSec={gapFewDays.endSec} frames={10} />
      <Bridge atSec={gapGroupChat.startSec} frames={10} />
      <Bridge atSec={gapGroupChat.endSec} frames={10} />
      <Bridge atSec={153.15} frames={10} />
      <Bridge atSec={SCENE_TIMES.s5Start} frames={10} />
      <Bridge atSec={SCENE_TIMES.s6Start} frames={10} />
      <Bridge atSec={gapEmail.startSec} frames={10} />
      <Bridge atSec={gapEmail.endSec} frames={10} />
      <Bridge atSec={318.0} frames={10} />
      <Bridge atSec={SCENE_TIMES.s8Start} frames={10} />
      <Bridge atSec={gapReport.startSec} frames={8} />
      <Bridge atSec={gapReport.endSec} frames={8} />
      <Bridge atSec={378.0} frames={10} />
      <Bridge atSec={SCENE_TIMES.s9Start} frames={12} />
      <Bridge atSec={SCENE_TIMES.s10Start} frames={12} />
      <Bridge atSec={473.25} frames={10} />
      <Bridge atSec={gapMonths.startSec} frames={10} />
      <Bridge atSec={gapMonths.endSec} frames={10} />
      <Bridge atSec={524.21} frames={14} />

      {/* Crisp impact flashes on the 3 peak shock reveals */}
      <ImpactFlash startFrame={Math.round(219.65 * FPS)} durationFrames={6} color="#fee2e2" peakOpacity={0.3} />
      <ImpactFlash startFrame={Math.round((gapEmail.startSec + 0.72) * FPS)} durationFrames={6} color="#fef3c7" peakOpacity={0.26} />
      <ImpactFlash startFrame={Math.round((gapReport.startSec + 0.18) * FPS)} durationFrames={6} color="#fee2e2" peakOpacity={0.28} />

      {/* Mobile-First Workflow 3 Subtitles (strict single-word gold highlight, 3–4 words) */}
      <BanglaSubtitle
        chunks={CAPTION_CHUNKS}
        fps={FPS}
        speakerStyles={SPEAKER_STYLES}
        variant="cinematic"
      />
    </StoryShell>
  );
};
