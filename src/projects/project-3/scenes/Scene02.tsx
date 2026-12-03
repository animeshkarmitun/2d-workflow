import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import { AmbientSceneLayer, SteamWisps } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  HabibCharacter,
  MontuCharacter,
  NupurCharacter,
  RokeyaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  BG01_KETTLE_POS,
  BrokenGlassProp,
  CourtyardBackdrop,
  TeaCupProp,
  TeaStallBackdrop,
  WaterBucketProp,
} from "../components/Backdrops";
import {
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const toLocalSec = (globalSec: number): number => globalSec - SCENE_TIMES.s2Start;
const toLocalFrame = (globalSec: number): number =>
  Math.round((globalSec - SCENE_TIMES.s2Start) * FPS);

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
  const localStartFrame = toLocalFrame(startSec);
  const enter = spring({
    frame: Math.max(0, frame - localStartFrame),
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
        padding: "10px 24px",
        borderRadius: 999,
        backgroundColor: "rgba(15, 23, 42, 0.84)",
        border: "2.5px solid #fbbf24",
        boxShadow: "0 10px 28px rgba(2, 6, 23, 0.45)",
        color: "#fef3c7",
        fontSize: 30,
        fontWeight: 700,
        fontFamily: '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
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
  const globalSec = SCENE_TIMES.s2Start + localSec;

  const habibMouth = getCharacterMouth("villain", globalSec);
  const montuMouth = getCharacterMouth("young", globalSec);
  const daduMouth = getCharacterMouth("elder", globalSec);
  const rokeyaMouth = getCharacterMouth("female", globalSec);
  const nupurMouth = getCharacterMouth("ghost", globalSec);

  const s07Title = ON_SCREEN_TITLES[1];
  const s12Title = ON_SCREEN_TITLES[2];

  // S07 (31.75s – 39.12s): Next day afternoon — Montu kneels scrubbing cups beside bucket, Habib scolds
  if (globalSec < SHOT_TIMES.S07.endSec) {
    const s07EndLocal = toLocalSec(SHOT_TIMES.S07.endSec);
    const shots: CameraShot[] = [
      {
        startSec: 0,
        endSec: 3.2,
        fromZoom: 1.08,
        toZoom: 1.18,
        focusX: 980,
        focusY: 500,
      },
      {
        startSec: 3.2,
        endSec: s07EndLocal,
        fromZoom: 1.44,
        toZoom: 1.54,
        focusX: 980,
        focusY: 515,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const scrubWave = Math.sin(frame * 0.28);
    const scrubCupX = 678 + scrubWave * 8;
    const scrubCupY = 632 + Math.abs(Math.cos(frame * 0.28)) * 6;

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop lighting="afternoon" />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG01_day}
              cameraZoom={zoom}
              fps={FPS}
            />
            <SteamWisps x={BG01_KETTLE_POS.x} y={BG01_KETTLE_POS.y} />

            <WaterBucketProp
              x={660}
              y={662}
              scale={0.96}
              filled={true}
              splashing={true}
              hasCupsInside={true}
            />
            <MontuCharacter
              x={745}
              y={groundYFor("montu", 695)}
              pose="kneel"
              headTilt={8}
              bodyLean={scrubWave * 3.5}
              expression="sad"
              lookX={3}
              mouthOpen={montuMouth}
            />
            <TeaCupProp
              x={scrubCupX}
              y={scrubCupY}
              scale={0.95}
              rot={scrubWave * 14}
              hasTea={false}
              heldByHand="right"
            />

            <HabibCharacter
              x={1260}
              y={groundYFor("habib", 695)}
              flip={true}
              lookX={3}
              expression="angry"
              gesture="waveOff"
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.25} />
        <TitlePill
          text={s07Title.text}
          startSec={s07Title.startSec}
          endSec={s07Title.endSec}
          globalSec={globalSec}
          frame={frame}
        />
      </div>
    );
  }

  // S08 (39.12s – 42.74s): Montu stands up, cup slips via parabolic arc & shatters at 39.45s
  if (globalSec < SHOT_TIMES.S08.endSec) {
    const s08StartLocal = toLocalSec(SHOT_TIMES.S08.startSec);
    const s08EndLocal = toLocalSec(SHOT_TIMES.S08.endSec);
    const shatterGlobalSec = 39.45;
    const shatterFrame = toLocalFrame(shatterGlobalSec);
    const standFrame = toLocalFrame(SHOT_TIMES.S08.startSec) + 4;
    const isShattered = globalSec >= shatterGlobalSec;

    const shots: CameraShot[] = [
      {
        startSec: s08StartLocal,
        endSec: s08EndLocal,
        fromZoom: 1.38,
        toZoom: 1.52,
        focusX: 990,
        focusY: 505,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const standAnticipation = computeAnticipation(frame, standFrame, FPS, {
      windupFrames: 5,
      windupAmount: 6,
      squashAmount: 0.14,
    });
    const recoilSquash = computeSquashStretch(frame, shatterFrame, FPS, 0.14);
    const squashX = Number(
      (standAnticipation.squashX * recoilSquash.scaleX).toFixed(4)
    );
    const squashY = Number(
      (standAnticipation.squashY * recoilSquash.scaleY).toFixed(4)
    );

    const dropT = interpolate(
      globalSec,
      [SHOT_TIMES.S08.startSec, shatterGlobalSec],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const cupPos = computeArcPosition(
      dropT,
      { x: 805, y: 555 },
      { x: 845, y: 690 },
      24
    );

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig
          shots={shots}
          fps={FPS}
          shakeEvents={[{ startFrame: shatterFrame, durationFrames: 14, intensity: 13 }]}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop lighting="afternoon" />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG01_day}
              cameraZoom={zoom}
              scatterAtFrames={[shatterFrame]}
              fps={FPS}
            />
            <SteamWisps x={BG01_KETTLE_POS.x} y={BG01_KETTLE_POS.y} />

            <WaterBucketProp
              x={660}
              y={662}
              scale={0.96}
              filled={true}
              splashing={false}
              hasCupsInside={true}
            />

            {!isShattered ? (
              <TeaCupProp
                x={cupPos.x}
                y={cupPos.y}
                scale={1.02}
                rot={dropT * 115}
                hasTea={false}
              />
            ) : (
              <BrokenGlassProp x={845} y={694} scale={1.1} spread={1.15} />
            )}

            <MontuCharacter
              x={740}
              y={groundYFor("montu", 695)}
              pose="front"
              lookX={3}
              expression={isShattered ? "scared" : "shocked"}
              gesture={isShattered ? "coverFace" : "armsOutPanic"}
              tremble={isShattered}
              headTilt={isShattered ? -6 : 0}
              squashX={squashX}
              squashY={squashY}
            />

            <HabibCharacter
              x={1260}
              y={groundYFor("habib", 695)}
              flip={true}
              lookX={3}
              expression="angry"
              gesture="waveOff"
              sweatDrop={isShattered}
              bodyLean={-5}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.3} />
      </div>
    );
  }

  // S09 (42.74s – 45.83s): Tight face close-up on crying Montu
  if (globalSec < SHOT_TIMES.S09.endSec) {
    const s09StartLocal = toLocalSec(SHOT_TIMES.S09.startSec);
    const s09EndLocal = toLocalSec(SHOT_TIMES.S09.endSec);
    const shots: CameraShot[] = [
      {
        startSec: s09StartLocal,
        endSec: s09EndLocal,
        fromZoom: 1.92,
        toZoom: 2.05,
        focusX: 740,
        focusY: 482,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const followThroughLag = computeFollowThrough(
      frame,
      toLocalFrame(SHOT_TIMES.S09.startSec),
      FPS,
      { amplitude: 8 }
    );

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop lighting="afternoon" />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG01_day}
              mood="sad"
              cameraZoom={zoom}
              fps={FPS}
            />
            <BrokenGlassProp x={845} y={694} scale={1.05} />

            <MontuCharacter
              x={740}
              y={groundYFor("montu", 695)}
              lookX={3}
              expression="crying"
              tears={true}
              tremble={true}
              headTilt={12}
              gesture="plead"
              followThroughLag={followThroughLag}
              mouthOpen={montuMouth}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.36} />
      </div>
    );
  }

  // S10 (45.83s – 51.50s): Dadu on left bench with radio, Habib venting on right (slow pull out)
  if (globalSec < SHOT_TIMES.S10.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S10.startSec),
        endSec: toLocalSec(SHOT_TIMES.S10.endSec),
        fromZoom: 1.25,
        toZoom: 1.12,
        focusX: 900,
        focusY: 475,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop lighting="afternoon" />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG01_day}
              mood="sad"
              cameraZoom={zoom}
              fps={FPS}
            />
            <SteamWisps x={BG01_KETTLE_POS.x} y={BG01_KETTLE_POS.y} />

            <DaduCharacter
              x={565}
              y={536}
              withRadio={true}
              lookX={3}
              expression="sad"
              headTilt={5}
              mouthOpen={daduMouth}
            />
            <HabibCharacter
              x={1240}
              y={groundYFor("habib", 695)}
              flip={true}
              lookX={3}
              expression="angry"
              gesture="plead"
              bodyLean={-3}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.28} />
      </div>
    );
  }

  // S11 (51.50s – 56.06s): Montu exits left with WaterBucketProp while Habib snaps from right
  if (globalSec < SHOT_TIMES.S11.endSec) {
    const s11Start = toLocalSec(SHOT_TIMES.S11.startSec);
    const s11Cut = s11Start + 2.1;
    const s11End = toLocalSec(SHOT_TIMES.S11.endSec);

    const shots: CameraShot[] = [
      {
        startSec: s11Start,
        endSec: s11Cut,
        fromZoom: 1.32,
        toZoom: 1.42,
        focusX: 920,
        focusY: 480,
      },
      {
        startSec: s11Cut,
        endSec: s11End,
        fromZoom: 1.52,
        toZoom: 1.66,
        focusX: 1180,
        focusY: 455,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const isWalking = localSec >= s11Start + 1.65;
    const isRunning = localSec >= s11Start + 2.45;
    const exitT = interpolate(localSec, [s11Start + 1.65, s11End], [0, 1], {
      easing: Easing.in(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const montuX = interpolate(exitT, [0, 1], [760, 220]);

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop lighting="afternoon" />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG01_day}
              mood="sad"
              cameraZoom={zoom}
              fps={FPS}
            />
            <SteamWisps x={BG01_KETTLE_POS.x} y={BG01_KETTLE_POS.y} />

            <WaterBucketProp
              x={montuX - 44}
              y={isWalking ? 626 : 662}
              scale={0.94}
              rot={isRunning ? 12 : 0}
              filled={false}
            />
            <MontuCharacter
              x={montuX}
              y={groundYFor("montu", 695)}
              flip={true}
              pose={isRunning ? "sideRun" : isWalking ? "sideWalk" : "front"}
              walkPhase={isWalking ? frame * (isRunning ? 0.56 : 0.36) : 0}
              lookX={3}
              expression="sad"
              headTilt={10}
              mouthOpen={montuMouth}
            />

            <HabibCharacter
              x={1240}
              y={groundYFor("habib", 695)}
              flip={true}
              lookX={3}
              expression="angry"
              gesture="waveOff"
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.28} />
      </div>
    );
  }

  // S12–S15 (56.06s – 74.73s): Courtyard at dusk (BG02) — Nupur tells Rokeya, Habib confronts Rokeya
  const s12Start = toLocalSec(SHOT_TIMES.S12.startSec);
  const s13Start = toLocalSec(SHOT_TIMES.S13.startSec);
  const s14Start = toLocalSec(SHOT_TIMES.S14.startSec);
  const s15Start = toLocalSec(SHOT_TIMES.S15.startSec);
  const s15Mid = s15Start + 1.9;
  const s15End = toLocalSec(SHOT_TIMES.S15.endSec);

  const shots: CameraShot[] = [
    {
      startSec: s12Start,
      endSec: s13Start,
      fromZoom: 1.12,
      toZoom: 1.24,
      focusX: 820,
      focusY: 480,
    },
    {
      startSec: s13Start,
      endSec: s14Start,
      fromZoom: 1.5,
      toZoom: 1.6,
      focusX: 775,
      focusY: 480,
    },
    {
      startSec: s14Start,
      endSec: s15Start,
      fromZoom: 1.22,
      toZoom: 1.36,
      focusX: 980,
      focusY: 470,
    },
    {
      startSec: s15Start,
      endSec: s15Mid,
      fromZoom: 1.65,
      toZoom: 1.76,
      focusX: 620,
      focusY: 455,
    },
    {
      startSec: s15Mid,
      endSec: s15End,
      fromZoom: 1.72,
      toZoom: 1.82,
      focusX: 1340,
      focusY: 445,
    },
  ];
  const zoom = computeActiveZoom(shots, localSec);

  // Nupur walks in during early S12
  const nupurWalkT = interpolate(localSec, [s12Start, s12Start + 1.25], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const nupurWalking = localSec < s12Start + 1.22;
  const inS14OrLater = localSec >= s14Start;
  const nupurX = inS14OrLater ? 465 : interpolate(nupurWalkT, [0, 1], [1240, 930]);

  // Habib walks in during early S14
  const habibWalkT = interpolate(localSec, [s14Start, s14Start + 1.25], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const habibWalking = inS14OrLater && localSec < s14Start + 1.22;
  const habibX = interpolate(habibWalkT, [0, 1], [1580, 1340]);

  const inS13 = localSec >= s13Start && localSec < s14Start;
  const inS15 = localSec >= s15Start;

  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <CourtyardBackdrop />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG02}
            cameraZoom={zoom}
            fps={FPS}
          />

          <RokeyaCharacter
            x={620}
            y={groundYFor("rokeya", 695)}
            lookX={3}
            expression={localSec < s12Start + 4.2 ? "gentle" : "sad"}
            gesture={
              inS13 || inS15
                ? "handOnHeart"
                : inS14OrLater
                  ? "plead"
                  : "idle"
            }
            headTilt={inS13 ? 4 : -2}
            mouthOpen={rokeyaMouth}
          />

          <NupurCharacter
            x={nupurX}
            y={groundYFor("nupur", 695)}
            flip={!inS14OrLater}
            pose={nupurWalking ? "sideWalk" : "front"}
            walkPhase={nupurWalking ? frame * 0.38 : 0}
            lookX={3}
            expression="sad"
            gesture={inS14OrLater ? "idle" : "plead"}
            headTilt={inS13 ? -5 + Math.sin(frame * 0.35) * 6 : -5}
            mouthOpen={nupurMouth}
          />

          {inS14OrLater && (
            <HabibCharacter
              x={habibX}
              y={groundYFor("habib", 695)}
              flip={true}
              pose={habibWalking ? "sideWalk" : "front"}
              walkPhase={habibWalking ? frame * 0.34 : 0}
              gamchaInHand={true}
              lookX={inS15 ? 1 : 3}
              lookY={inS15 ? 2 : 0}
              expression={
                inS15
                  ? "ashamed"
                  : localSec >= s14Start + 2.4
                    ? "angry"
                    : "neutral"
              }
              gesture={
                inS15
                  ? "idle"
                  : localSec >= s14Start + 2.4
                    ? "waveOff"
                    : "idle"
              }
              headTilt={inS15 ? 8 : 0}
              mouthOpen={habibMouth}
            />
          )}
        </svg>
      </CameraShotRig>
      <CinematicVignette strength={0.38} />
      <TitlePill
        text={s12Title.text}
        startSec={s12Title.startSec}
        endSec={s12Title.endSec}
        globalSec={globalSec}
        frame={frame}
      />
    </div>
  );
};
