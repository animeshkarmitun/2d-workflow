import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BabluCharacter,
  KalachanGoat,
  NupurCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  CourtyardBackdrop,
} from "../components/Backdrops";
import {
  FPS,
  KALACHAN_BLEATS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  getKalachanMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s2Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

function computeActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / duration));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

const TitlePill: React.FC<{
  text: string;
  startSec: number;
  endSec: number;
  globalSec: number;
  frame: number;
}> = ({ text, startSec, endSec, globalSec, frame }) => {
  if (globalSec < startSec || globalSec >= endSec) return null;
  const enter = spring({
    frame: Math.max(0, frame - toLocalFrame(startSec)),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(globalSec, [endSec - 0.35, endSec], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(enter, [0, 1], [0.84, 1]);
  const translateY = interpolate(enter, [0, 1], [-12, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 42,
        left: 52,
        padding: "10px 26px",
        borderRadius: 999,
        backgroundColor: "rgba(15, 23, 42, 0.84)",
        border: "2.5px solid #fbbf24",
        boxShadow: "0 10px 28px rgba(2, 6, 23, 0.45)",
        color: "#fef3c7",
        fontSize: 30,
        fontWeight: 700,
        fontFamily:
          '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
        opacity: enter * fadeOut,
        transform: `translateY(${translateY}px) scale(${scale})`,
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      {text}
    </div>
  );
};

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const nupurMouth = getCharacterMouth("nupur", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);

  // Nupur sits/kneels squarely on the woven mat (পাটি spans x: 705..1095, y: 704..750)
  const nupurX = 815;
  const nupurY = groundYFor("nupur", 726);
  const kalachanX = 965;
  const kalachanY = groundYFor("kalachan", 720);
  const babluY = groundYFor("bablu", 704);

  const ambientBg02 = AMBIENT_LOCATIONS.BG02;
  const s08Title = ON_SCREEN_TITLES[1]; // "পাড়ার উঠান"

  // S08 (39.70s – 45.835s): Nupur on woven mat missing right ribbon, Kalachan chewing it, Bablu stomps in
  if (globalSec < SHOT_TIMES.S08.endSec) {
    const arriveSec = 42.85;
    const arriveFrame = toLocalFrame(arriveSec);
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S08.startSec),
        endSec: toLocalSec(42.8),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 890,
        focusY: 575,
      },
      {
        startSec: toLocalSec(42.8),
        endSec: toLocalSec(SHOT_TIMES.S08.endSec),
        fromZoom: 1.24,
        toZoom: 1.36,
        focusX: 985,
        focusY: 540,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const isWalking = globalSec < arriveSec;
    const babluX = interpolate(
      globalSec,
      [SHOT_TIMES.S08.startSec, arriveSec],
      [1340, 1110],
      {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );
    const babluWalkPhase = isWalking
      ? (globalSec - SHOT_TIMES.S08.startSec) * 12
      : 0;
    const babluSquash = computeSquashStretch(frame, arriveFrame, FPS, 0.1);
    const babluFollow = computeFollowThrough(frame, arriveFrame, FPS, {
      amplitude: 6,
    });

    const nupurSpeaking = globalSec < 42.7;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <CourtyardBackdrop showWovenMat={true} />
            <AmbientSceneLayer
              setting={ambientBg02.setting}
              mood="tense"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg02.wallY}
              groundY={ambientBg02.groundY}
            />

            {/* Nupur kneeling on woven mat with slate & missing right braid ribbon */}
            <NupurCharacter
              x={nupurX}
              y={nupurY}
              pose="kneel"
              flip={false}
              lookX={3}
              lookY={-1}
              withSlate={true}
              missingRightRibbon={true}
              expression={nupurSpeaking ? "angry" : "shocked"}
              gesture={nupurSpeaking ? "plead" : "idle"}
              headTilt={nupurSpeaking ? -5 : 4}
              mouthOpen={nupurMouth}
            />

            {/* Kalachan chewing Nupur's red ribbon */}
            <KalachanGoat
              x={kalachanX}
              y={kalachanY}
              flip={true}
              pose="stand"
              expression="chewing"
              chewedItem="ribbon"
              mouthOpen={kalachanMouth}
              headTilt={-4}
            />

            {/* Bablu stomping in briskly from right holding rope */}
            <BabluCharacter
              x={babluX}
              y={babluY}
              flip={true}
              lookX={3}
              pose={isWalking ? "sideWalk" : "front"}
              walkPhase={babluWalkPhase}
              holdingRope={isWalking}
              expression="angry"
              gesture={isWalking ? "idle" : "waveOff"}
              bodyLean={isWalking ? 0 : -4}
              squashX={isWalking ? 1 : babluSquash.scaleX}
              squashY={isWalking ? 1 : babluSquash.scaleY}
              followThroughLag={isWalking ? 0 : babluFollow}
              mouthOpen={babluMouth}
            />
          </svg>
        </CameraShotRig>

        <DustMotes count={14} color="#fdba74" />
        <CinematicVignette strength={0.28} />
        <TitlePill
          text={s08Title.text}
          startSec={s08Title.startSec}
          endSec={s08Title.endSec}
          globalSec={globalSec}
          frame={frame}
        />
      </AbsoluteFill>
    );
  }

  // S09 (45.835s – 55.76s): Bablu scolds -> Kalachan turns its back & bleats -> Nupur teases -> Bablu puffs chest
  if (globalSec < SHOT_TIMES.S09.endSec) {
    const cut1End = 49.9;
    const cut2End = 52.85;
    const scoldFrame = toLocalFrame(46.15);
    const puffFrame = toLocalFrame(53.05);

    const shakeEvents: ShakeEvent[] = [
      { startFrame: scoldFrame, durationFrames: 10, intensity: 8 },
    ];
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S09.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.44,
        toZoom: 1.56,
        focusX: 1035,
        focusY: 555,
        shakeEvents,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(cut2End),
        fromZoom: 1.58,
        toZoom: 1.72,
        focusX: 830,
        focusY: 585,
      },
      {
        startSec: toLocalSec(cut2End),
        endSec: toLocalSec(SHOT_TIMES.S09.endSec),
        fromZoom: 1.54,
        toZoom: 1.66,
        focusX: 1090,
        focusY: 535,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const isCut1 = globalSec < cut1End;
    const isCut2 = globalSec >= cut1End && globalSec < cut2End;
    const isCut3 = globalSec >= cut2End;

    // Kalachan slowly turns its back during Cut 1 (~46.4s..47.8s) and stays turned back
    const turnStarted = globalSec >= 46.8;
    const isBleating =
      globalSec >= KALACHAN_BLEATS[1].startSec &&
      globalSec <= KALACHAN_BLEATS[1].endSec;

    const puffSquash = computeSquashStretch(frame, puffFrame, FPS, 0.1);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <CourtyardBackdrop showWovenMat={true} />
            <AmbientSceneLayer
              setting={ambientBg02.setting}
              mood={isCut2 ? "calm" : "tense"}
              scatterAtFrames={[scoldFrame]}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg02.wallY}
              groundY={ambientBg02.groundY}
            />

            {/* Nupur smirking & teasing Bablu from the mat */}
            <NupurCharacter
              x={nupurX}
              y={nupurY}
              pose="kneel"
              flip={false}
              lookX={3}
              withSlate={true}
              missingRightRibbon={true}
              expression={isCut1 ? "neutral" : "relieved"}
              gesture={isCut2 ? "handOnHeart" : "idle"}
              headTilt={isCut2 ? -7 : 3}
              mouthOpen={nupurMouth}
            />

            {/* Kalachan turning its back to Bablu, glaring back & bleating */}
            <KalachanGoat
              x={kalachanX}
              y={kalachanY}
              flip={true}
              pose={turnStarted ? "turnBack" : "stand"}
              expression="annoyed"
              chewedItem={isBleating ? "none" : "ribbon"}
              mouthOpen={kalachanMouth}
              headTilt={isBleating ? -10 : 4}
            />

            {/* Bablu scolding (Cut 1) -> puffing chest proudly (Cut 3) */}
            <BabluCharacter
              x={1110}
              y={babluY}
              flip={true}
              lookX={3}
              holdingRope={!isCut1}
              expression={isCut2 ? "shocked" : "angry"}
              gesture={
                isCut1 ? "waveOff" : isCut3 ? "handOnHeart" : "plead"
              }
              bodyLean={isCut1 ? -4 : isCut3 ? -7 : 2}
              headTilt={isCut3 ? -7 : 0}
              squashX={isCut3 ? puffSquash.scaleX : 1}
              squashY={isCut3 ? puffSquash.scaleY : 1}
              mouthOpen={babluMouth}
            />
          </svg>
        </CameraShotRig>

        <DustMotes count={14} color="#fdba74" />
        <CinematicVignette strength={0.28} />
      </AbsoluteFill>
    );
  }

  // S10 (55.76s – 58.01s): Tight close-up on Kalachan contentedly chewing ribbon with smug half-closed eyes
  const shotsS10: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S10.startSec),
      endSec: toLocalSec(SHOT_TIMES.S10.endSec),
      fromZoom: 1.88,
      toZoom: 2.02,
      focusX: 965,
      focusY: 615,
    },
  ];
  const zoomS10 = computeActiveZoom(shotsS10, localSec);
  const smugChewMouth = Number(
    (Math.abs(Math.sin(frame * 0.42)) * 0.72).toFixed(3)
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shotsS10} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <CourtyardBackdrop showWovenMat={true} />
          <AmbientSceneLayer
            setting={ambientBg02.setting}
            mood="calm"
            cameraZoom={zoomS10}
            fps={FPS}
            wallY={ambientBg02.wallY}
            groundY={ambientBg02.groundY}
          />

          <NupurCharacter
            x={nupurX}
            y={nupurY}
            pose="kneel"
            flip={false}
            lookX={3}
            withSlate={true}
            missingRightRibbon={true}
            expression="relieved"
          />

          {/* Smug happy half-closed eyes while happily chewing ribbon */}
          <KalachanGoat
            x={kalachanX}
            y={kalachanY}
            flip={true}
            pose="stand"
            expression="happy"
            chewedItem="ribbon"
            mouthOpen={smugChewMouth}
            headTilt={-6 + Math.sin(frame * 0.25) * 3}
          />

          <BabluCharacter
            x={1110}
            y={babluY}
            flip={true}
            lookX={3}
            holdingRope={true}
            expression="angry"
          />
        </svg>
      </CameraShotRig>

      <DustMotes count={10} color="#fdba74" />
      <CinematicVignette strength={0.34} />
    </AbsoluteFill>
  );
};
