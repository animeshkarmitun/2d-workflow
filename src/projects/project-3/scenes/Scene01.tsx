import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CinematicVignette,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer, SteamWisps } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  HabibCharacter,
  MasterCharacter,
  MontuCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  BG01_KETTLE_POS,
  TeaCupProp,
  TeaStallBackdrop,
  VillageRoadBackdrop,
} from "../components/Backdrops";
import {
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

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
    frame: Math.max(0, frame - Math.round(startSec * FPS)),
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

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s1Start + localSec;

  const masterMouth = getCharacterMouth("deep", globalSec);
  const habibMouth = getCharacterMouth("villain", globalSec);
  const montuMouth = getCharacterMouth("young", globalSec);

  const s01Title = ON_SCREEN_TITLES[0];

  // S01 (0.00s – 6.00s): Morning establishing walk along village road toward distant tea stall
  if (globalSec < SHOT_TIMES.S01.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: 0,
        endSec: SHOT_TIMES.S01.endSec,
        fromZoom: 1.04,
        toZoom: 1.14,
        focusX: 930,
        focusY: 520,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const walkT = interpolate(globalSec, [0, SHOT_TIMES.S01.endSec], [0, 1], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const montuX = interpolate(walkT, [0, 1], [750, 965]);
    const montuGroundY = interpolate(walkT, [0, 1], [726, 628]);
    const montuScale = interpolate(walkT, [0, 1], [0.96, 0.72]);

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <VillageRoadBackdrop showTeaSmoke={true} />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG05}
              cameraZoom={zoom}
              fps={FPS}
            />
            <MontuCharacter
              x={montuX}
              y={groundYFor("montu", montuGroundY, montuScale)}
              scale={montuScale}
              pose="sideWalk"
              walkPhase={frame * 0.34}
              expression="neutral"
              lookX={3}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.22} />
        <TitlePill
          text={s01Title.text}
          startSec={s01Title.startSec}
          endSec={s01Title.endSec}
          globalSec={globalSec}
          frame={frame}
        />
      </div>
    );
  }

  // S02–S03 (6.00s – 15.65s): Tea stall morning — Master orders, Habib snaps, Montu hurries in with tea
  if (globalSec < SHOT_TIMES.S03.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: SHOT_TIMES.S02.startSec,
        endSec: 9.85,
        fromZoom: 1.12,
        toZoom: 1.24,
        focusX: 640,
        focusY: 475,
      },
      {
        startSec: 9.85,
        endSec: SHOT_TIMES.S02.endSec,
        fromZoom: 1.48,
        toZoom: 1.62,
        focusX: 1180,
        focusY: 465,
        handheldIntensity: 0.45,
      },
      {
        startSec: SHOT_TIMES.S03.startSec,
        endSec: SHOT_TIMES.S03.endSec,
        fromZoom: 1.38,
        toZoom: 1.5,
        focusX: 640,
        focusY: 475,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const inS03 = globalSec >= SHOT_TIMES.S03.startSec;
    const habibSnapping = globalSec >= 9.85 && globalSec < SHOT_TIMES.S02.endSec;

    const dashT = interpolate(
      globalSec,
      [SHOT_TIMES.S03.startSec, SHOT_TIMES.S03.startSec + 1.2],
      [0, 1],
      {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );
    const montuX = interpolate(dashT, [0, 1], [1030, 720]);
    const montuWalking = inS03 && dashT < 0.98;
    const cupX = montuWalking ? montuX - 42 : 635;
    const cupY = montuWalking ? 556 : 557;

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop lighting="morning" />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG01_day}
              cameraZoom={zoom}
              fps={FPS}
            />
            <SteamWisps x={BG01_KETTLE_POS.x} y={BG01_KETTLE_POS.y} />

            <MasterCharacter
              x={470}
              y={groundYFor("master", 695)}
              withUmbrella={true}
              lookX={3}
              expression="gentle"
              gesture="idle"
              mouthOpen={masterMouth}
            />

            {inS03 && (
              <>
                <MontuCharacter
                  x={montuX}
                  y={groundYFor("montu", 695)}
                  flip={true}
                  pose={montuWalking ? "sideWalk" : "front"}
                  walkPhase={montuWalking ? frame * 0.45 : 0}
                  gesture={montuWalking ? "idle" : "comfortReach"}
                  expression="gentle"
                  lookX={3}
                  mouthOpen={montuMouth}
                />
                <TeaCupProp
                  x={cupX}
                  y={cupY}
                  scale={1.06}
                  hasTea={true}
                  steam={true}
                  heldByHand="left"
                />
              </>
            )}

            <HabibCharacter
              x={1320}
              y={groundYFor("habib", 695)}
              flip={true}
              lookX={3}
              expression={habibSnapping ? "angry" : "neutral"}
              pointingRight={false}
              gesture={habibSnapping ? "waveOff" : "idle"}
              bodyLean={habibSnapping ? -4 : 0}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        {inS03 && (
          <SpeedLines
            startFrame={Math.round(SHOT_TIMES.S03.startSec * FPS)}
            durationFrames={6}
            direction="left"
            opacity={0.55}
          />
        )}
        <CinematicVignette strength={0.22} />
      </div>
    );
  }

  // S04 (15.65s – 19.67s): Tight close-up on Master tasting salt-tea -> comic shock + glassesJump
  if (globalSec < SHOT_TIMES.S04.endSec) {
    const shockSec = 15.85;
    const shockFrame = Math.round(shockSec * FPS);
    const isShocked = globalSec >= shockSec;

    const shots: CameraShot[] = [
      {
        startSec: SHOT_TIMES.S04.startSec,
        endSec: SHOT_TIMES.S04.endSec,
        fromZoom: 1.82,
        toZoom: 2.02,
        focusX: 500,
        focusY: 435,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const glassesSpring = isShocked
      ? spring({
          frame: frame - shockFrame,
          fps: FPS,
          config: CARTOON_SPRINGS.popIn,
        })
      : 0;
    const glassesJump = isShocked
      ? Math.max(0, Math.sin(Math.min(1, glassesSpring) * Math.PI) * 20)
      : 0;
    const squash = computeSquashStretch(frame, shockFrame, FPS, 0.12);

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig
          shots={shots}
          fps={FPS}
          shakeEvents={[{ startFrame: shockFrame, durationFrames: 12, intensity: 11 }]}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop lighting="morning" />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG01_day}
              cameraZoom={zoom}
              fps={FPS}
            />
            <SteamWisps x={BG01_KETTLE_POS.x} y={BG01_KETTLE_POS.y} />

            <MasterCharacter
              x={470}
              y={groundYFor("master", 695)}
              withUmbrella={true}
              lookX={3}
              expression={isShocked ? "shocked" : "gentle"}
              gesture="handOnHeart"
              glassesJump={glassesJump}
              sweatDrop={isShocked}
              tremble={isShocked && globalSec < 16.5}
              squashX={squash.scaleX}
              squashY={squash.scaleY}
              mouthOpen={masterMouth}
            />
            <TeaCupProp
              x={isShocked ? 496 : 492}
              y={isShocked ? 526 : 504}
              scale={1.12}
              rot={isShocked ? -10 : 0}
              hasTea={true}
              steam={true}
              heldByHand="right"
            />

            <MontuCharacter
              x={760}
              y={groundYFor("montu", 695)}
              flip={true}
              lookX={3}
              expression={isShocked ? "scared" : "neutral"}
              gesture="idle"
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.28} />
      </div>
    );
  }

  // S05 (19.67s – 21.82s): Silent comedic reaction — Montu jumps in shock, Habib covers face
  if (globalSec < SHOT_TIMES.S05.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: SHOT_TIMES.S05.startSec,
        endSec: SHOT_TIMES.S05.endSec,
        fromZoom: 1.38,
        toZoom: 1.44,
        focusX: 1000,
        focusY: 465,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const jumpStartFrame = Math.round((SHOT_TIMES.S05.startSec + 0.32) * FPS);
    const landFrame = jumpStartFrame + 14;

    const anticipation = computeAnticipation(frame, jumpStartFrame, FPS, {
      windupFrames: 7,
      windupAmount: 10,
      squashAmount: 0.16,
    });
    const jumpT = interpolate(frame, [jumpStartFrame, landFrame], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const arcPos = computeArcPosition(
      jumpT,
      { x: 760, y: groundYFor("montu", 695) },
      { x: 760, y: groundYFor("montu", 695) },
      46
    );
    const landSquash = computeSquashStretch(frame, landFrame, FPS, 0.14);
    const squashX = Number((anticipation.squashX * landSquash.scaleX).toFixed(4));
    const squashY = Number((anticipation.squashY * landSquash.scaleY).toFixed(4));

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop lighting="morning" />
            <AmbientSceneLayer
              {...AMBIENT_LOCATIONS.BG01_day}
              cameraZoom={zoom}
              fps={FPS}
            />
            <SteamWisps x={BG01_KETTLE_POS.x} y={BG01_KETTLE_POS.y} />

            <MasterCharacter
              x={470}
              y={groundYFor("master", 695)}
              withUmbrella={true}
              lookX={3}
              expression="shocked"
              gesture="idle"
            />
            <MontuCharacter
              x={arcPos.x}
              y={arcPos.y}
              lookX={3}
              expression="scared"
              gesture="armsOutPanic"
              sweatDrop={true}
              squashX={squashX}
              squashY={squashY}
            />
            <HabibCharacter
              x={1280}
              y={groundYFor("habib", 695)}
              flip={true}
              lookX={3}
              expression="angry"
              gesture="coverFace"
              headTilt={-8}
              bodyLean={-4}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.26} />
      </div>
    );
  }

  // S06 (21.82s – 31.75s): Montu pleads -> Habib scolds ("গোবর?") -> Master calms him
  const shots: CameraShot[] = [
    {
      startSec: SHOT_TIMES.S06.startSec,
      endSec: 25.05,
      fromZoom: 1.62,
      toZoom: 1.7,
      focusX: 770,
      focusY: 480,
    },
    {
      startSec: 25.05,
      endSec: 27.95,
      fromZoom: 1.68,
      toZoom: 1.78,
      focusX: 1240,
      focusY: 445,
      handheldIntensity: 0.6,
    },
    {
      startSec: 27.95,
      endSec: SHOT_TIMES.S06.endSec,
      fromZoom: 1.4,
      toZoom: 1.5,
      focusX: 660,
      focusY: 460,
    },
  ];
  const zoom = computeActiveZoom(shots, localSec);
  const gobarFrame = Math.round(26.5 * FPS);
  const inMasterCalm = globalSec >= 27.95;

  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig
        shots={shots}
        fps={FPS}
        shakeEvents={[{ startFrame: gobarFrame, durationFrames: 14, intensity: 10 }]}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <TeaStallBackdrop lighting="morning" />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG01_day}
            cameraZoom={zoom}
            scatterAtFrames={[gobarFrame]}
            fps={FPS}
          />
          <SteamWisps x={BG01_KETTLE_POS.x} y={BG01_KETTLE_POS.y} />

          <MasterCharacter
            x={470}
            y={groundYFor("master", 695)}
            withUmbrella={true}
            lookX={3}
            expression="gentle"
            gesture={inMasterCalm ? "comfortReach" : "idle"}
            mouthOpen={masterMouth}
          />
          <MontuCharacter
            x={760}
            y={groundYFor("montu", 695)}
            flip={inMasterCalm}
            lookX={3}
            expression={inMasterCalm ? "sad" : "ashamed"}
            gesture="plead"
            headTilt={inMasterCalm ? 8 : 10}
            mouthOpen={montuMouth}
          />
          <HabibCharacter
            x={1280}
            y={groundYFor("habib", 695)}
            flip={true}
            lookX={3}
            expression="angry"
            gesture={inMasterCalm ? "idle" : "waveOff"}
            bodyLean={inMasterCalm ? -2 : -5}
            mouthOpen={habibMouth}
          />
        </svg>
      </CameraShotRig>
      <CinematicVignette strength={0.28} />
    </div>
  );
};
