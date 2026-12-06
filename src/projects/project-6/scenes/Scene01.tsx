import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  HabulCharacter,
  KalamCharacter,
  RohimChachaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  PROJECT6_COORDINATES,
  UttarParaMudRoadBackdrop,
} from "../components/Backdrops";
import {
  BicycleWithCages,
  LazyCowProp,
  MudSplashVfx,
  PushcartProp,
  RoosterProp,
  TomatoBasketProp,
} from "../components/Props";
import {
  FPS,
  SCENE_TIMES,
  SFX_TIMED_CUES,
  SHOT_TIMES,
  STORY_TITLE,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s1Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const GROUND_Y = PROJECT6_COORDINATES.groundY;
const DITCH_X = PROJECT6_COORDINATES.mudDitch.centerX;
const DITCH_Y = PROJECT6_COORDINATES.mudDitch.surfaceY;
const FONT_STACK = '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const MUD_SPLASH_SEC =
  SFX_TIMED_CUES.find((c) => c.id === "s1-mud-splash")?.startSec ?? 39.43;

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

const OpeningTitleBanner: React.FC<{ localSec: number }> = ({ localSec }) => {
  const frame = useCurrentFrame();
  if (localSec >= 3.0) return null;

  const pop = spring({
    frame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(localSec, [2.25, 2.95], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(pop, [0, 1], [0.8, 1]);

  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          padding: "14px 48px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.88)",
          border: "3.5px solid #fbbf24",
          boxShadow: "0 16px 36px rgba(2, 6, 23, 0.55)",
          color: "#fef08a",
          fontSize: 44,
          fontWeight: 700,
          fontFamily: FONT_STACK,
          letterSpacing: "0.02em",
          transform: `scale(${scale})`,
          opacity: Math.min(1, pop) * fadeOut,
        }}
      >
        {STORY_TITLE}
      </div>
    </div>
  );
};

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const habulMouth = getCharacterMouth("habul", globalSec);
  const kalamMouth = getCharacterMouth("kalam", globalSec);
  const rohimMouth = getCharacterMouth("rohim", globalSec);

  const habulGroundY = groundYFor("habul", GROUND_Y);
  const habulDitchY = groundYFor("habul", DITCH_Y);
  const kalamY = groundYFor("kalam", GROUND_Y);
  const rohimY = groundYFor("rohim", GROUND_Y);

  // Seated bike rider Y so Habul sits cleanly on the leather saddle (y=695-116)
  const bikeRiderY = 511;

  const ambientPreset = AMBIENT_LOCATIONS.Scene1_MudRoad;
  const splashStartleFrame = toLocalFrame(MUD_SPLASH_SEC);

  // S01–S02 (0.00s – 10.11s): Misty dawn establishing + opening title banner
  if (globalSec < SHOT_TIMES.S02.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S01.startSec),
        endSec: toLocalSec(SHOT_TIMES.S01.endSec),
        fromZoom: 1.03,
        toZoom: 1.13,
        focusX: 600,
        focusY: 495,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S02.startSec),
        endSec: toLocalSec(SHOT_TIMES.S02.endSec),
        fromZoom: 1.16,
        toZoom: 1.28,
        focusX: 650,
        focusY: 488,
        handheldIntensity: 1.2,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const bikeX = interpolate(globalSec, [0, SHOT_TIMES.S02.endSec], [240, 620], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const kalamX = interpolate(globalSec, [0, SHOT_TIMES.S02.endSec], [110, 455], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const rutBump = Math.sin(frame * 0.45) * 3;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="calm"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            <KalamCharacter
              x={kalamX}
              y={kalamY}
              pose="sideWalk"
              walkPhase={frame * 0.28}
              tomatoBasketOnHead={true}
              lookX={3}
              expression="neutral"
            />
            <BicycleWithCages
              x={bikeX}
              y={GROUND_Y + rutBump}
              muddyWheels={true}
              handlebarWobble={Math.sin(frame * 0.38) * 7}
              showHens={true}
            />
            <HabulCharacter
              x={bikeX - 18}
              y={bikeRiderY + rutBump}
              pose="sideWalk"
              walkPhase={frame * 0.36}
              bodyLean={10}
              lookX={3}
              expression="neutral"
              showShadow={false}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={22} color="#fef3c7" />
        <OpeningTitleBanner localSec={localSec} />
        <CinematicVignette strength={0.22} />
      </AbsoluteFill>
    );
  }

  // S03–S04 (10.11s – 18.46s): Habul wobbling in mud ruts ("চাকা আর ঘোরে না! ব্রেক তো আল্লায় লইয়া গেছে গা!")
  if (globalSec < SHOT_TIMES.S04.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S03.startSec),
        endSec: toLocalSec(SHOT_TIMES.S03.endSec),
        fromZoom: 1.38,
        toZoom: 1.52,
        focusX: 730,
        focusY: 478,
        handheldIntensity: 1.9,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S04.startSec),
        endSec: toLocalSec(SHOT_TIMES.S04.endSec),
        fromZoom: 1.54,
        toZoom: 1.66,
        focusX: 785,
        focusY: 470,
        handheldIntensity: 2.5,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const bikeX = interpolate(
      globalSec,
      [SHOT_TIMES.S03.startSec, SHOT_TIMES.S04.endSec],
      [620, 775],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const kalamX = interpolate(
      globalSec,
      [SHOT_TIMES.S03.startSec, SHOT_TIMES.S04.endSec],
      [455, 585],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const rutBump = Math.sin(frame * 0.68) * 4.5;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="calm"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            <KalamCharacter
              x={kalamX}
              y={kalamY}
              pose="sideWalk"
              walkPhase={frame * 0.25}
              tomatoBasketOnHead={true}
              lookX={3}
              expression="shocked"
            />
            <BicycleWithCages
              x={bikeX}
              y={GROUND_Y + rutBump}
              muddyWheels={true}
              handlebarWobble={Math.sin(frame * 0.58) * 15}
              wheelSpin={frame * 3}
              showHens={true}
            />
            <HabulCharacter
              x={bikeX - 18}
              y={bikeRiderY + rutBump}
              pose="sideWalk"
              walkPhase={frame * 0.16}
              bodyLean={14}
              headTilt={-5}
              lookX={-3}
              expression="scared"
              sweatDrop={true}
              tremble={globalSec >= SHOT_TIMES.S04.startSec}
              mouthOpen={habulMouth}
              showShadow={false}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={18} color="#fef3c7" />
        <CinematicVignette strength={0.25} />
      </AbsoluteFill>
    );
  }

  // S05–S07 (18.46s – 33.05s): Kalam warning ("চাটনি হইয়া যাইব!") & Habul losing balance
  if (globalSec < SHOT_TIMES.S07.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S05.startSec),
        endSec: toLocalSec(SHOT_TIMES.S05.endSec),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 690,
        focusY: 472,
        handheldIntensity: 1.4,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S06.startSec),
        endSec: toLocalSec(SHOT_TIMES.S06.endSec),
        fromZoom: 1.44,
        toZoom: 1.54,
        focusX: 785,
        focusY: 478,
        handheldIntensity: 1.8,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S07.startSec),
        endSec: toLocalSec(SHOT_TIMES.S07.endSec),
        fromZoom: 1.54,
        toZoom: 1.68,
        focusX: 865,
        focusY: 472,
        handheldIntensity: 2.4,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const bikeX = interpolate(
      globalSec,
      [SHOT_TIMES.S05.startSec, SHOT_TIMES.S07.endSec],
      [775, 920],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const kalamX = interpolate(
      globalSec,
      [SHOT_TIMES.S05.startSec, SHOT_TIMES.S07.endSec],
      [585, 690],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const rutBump = Math.sin(frame * 0.72) * 5;
    const isHabulReply = globalSec >= SHOT_TIMES.S07.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="calm"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            <KalamCharacter
              x={kalamX}
              y={kalamY}
              pose="front"
              tomatoBasketOnHead={true}
              lookX={3}
              pointingRight={!isHabulReply}
              gesture={isHabulReply ? "handsOnHead" : "idle"}
              expression={isHabulReply ? "shocked" : "angry"}
              mouthOpen={kalamMouth}
            />
            <BicycleWithCages
              x={bikeX}
              y={GROUND_Y + rutBump}
              muddyWheels={true}
              handlebarWobble={Math.sin(frame * 0.75) * 19}
              wheelSpin={frame * 3}
              showHens={true}
            />
            <HabulCharacter
              x={bikeX - 18}
              y={bikeRiderY + rutBump}
              pose="sideWalk"
              walkPhase={frame * 0.14}
              bodyLean={14}
              lookX={isHabulReply ? -3 : 3}
              expression="scared"
              sweatDrop={true}
              tremble={true}
              mouthOpen={habulMouth}
              showShadow={false}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={18} color="#fef3c7" />
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S08–S09 (33.05s – 40.43s): Ditch warning -> front wheel hits ditch (x=1080) -> somersault & MudSplashVfx!
  if (globalSec < SHOT_TIMES.S09.endSec) {
    const hitSec = Number((MUD_SPLASH_SEC - 0.25).toFixed(3));
    const splashSec = MUD_SPLASH_SEC;
    const landSec = Number((MUD_SPLASH_SEC + 0.48).toFixed(3));
    const hitFrame = toLocalFrame(hitSec);
    const splashFrame = toLocalFrame(splashSec);
    const landFrame = toLocalFrame(landSec);

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S08.startSec),
        endSec: toLocalSec(SHOT_TIMES.S08.endSec),
        fromZoom: 1.44,
        toZoom: 1.56,
        focusX: 860,
        focusY: 482,
        handheldIntensity: 1.8,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S09.startSec),
        endSec: toLocalSec(SHOT_TIMES.S09.endSec),
        fromZoom: 1.38,
        toZoom: 1.24,
        focusX: 1025,
        focusY: 495,
      },
    ];
    const shakeEvents: ShakeEvent[] = [
      { startFrame: splashFrame, durationFrames: 14, intensity: 14 },
      { startFrame: landFrame, durationFrames: 12, intensity: 18 },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const anticipation = computeAnticipation(frame, hitFrame, FPS, {
      windupFrames: 7,
      windupAmount: 10,
      squashAmount: 0.16,
    });
    const landSquash = computeSquashStretch(frame, landFrame, FPS, 0.22);

    const bikeX = interpolate(globalSec, [SHOT_TIMES.S08.startSec, hitSec], [920, 1005], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const bikeTipRot = interpolate(globalSec, [hitSec, hitSec + 0.35], [0, -48], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const bikeCrashY = interpolate(globalSec, [hitSec, hitSec + 0.35], [GROUND_Y, GROUND_Y + 14], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const inFlight = globalSec >= hitSec && globalSec < landSec;
    const hasLanded = globalSec >= landSec;

    const flightT = interpolate(globalSec, [hitSec, landSec], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const habulArc = computeArcPosition(
      flightT,
      { x: 990, y: bikeRiderY },
      { x: DITCH_X, y: habulDitchY },
      235
    );
    const flightRot = 720 * flightT;

    const splashProgress = interpolate(
      globalSec,
      [splashSec, SHOT_TIMES.S09.endSec],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

    const roosterT = interpolate(
      globalSec,
      [splashSec + 0.04, SHOT_TIMES.S09.endSec - 0.06],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const roosterArc = computeArcPosition(
      roosterT,
      { x: 940, y: 580 },
      { x: DITCH_X + 20, y: habulDitchY - 71 },
      145
    );

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS} shakeEvents={shakeEvents}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="calm"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            <KalamCharacter
              x={705}
              y={kalamY}
              pose="front"
              tomatoBasketOnHead={true}
              lookX={3}
              pointingRight={globalSec < hitSec}
              gesture={globalSec < hitSec ? "idle" : "handsOnHead"}
              expression={globalSec < hitSec ? "angry" : "shocked"}
              mouthOpen={kalamMouth}
            />

            <g
              transform={`translate(${bikeX}, ${bikeCrashY}) rotate(${bikeTipRot}) translate(${-bikeX}, ${-bikeCrashY})`}
            >
              <BicycleWithCages
                x={bikeX}
                y={bikeCrashY + (globalSec < hitSec ? anticipation.offset * 0.4 : 0)}
                muddyWheels={true}
                handlebarWobble={globalSec < hitSec ? Math.sin(frame * 0.8) * 20 : -15}
                wheelSpin={globalSec < hitSec ? frame * 4 : 0}
                showHens={globalSec < splashSec}
              />
            </g>

            {!inFlight && !hasLanded && (
              <HabulCharacter
                x={bikeX - 18}
                y={bikeRiderY}
                pose="sideWalk"
                walkPhase={frame * 0.14}
                bodyLean={16}
                squashX={anticipation.squashX}
                squashY={anticipation.squashY}
                lookX={3}
                expression="scared"
                sweatDrop={true}
                mouthOpen={habulMouth}
                showShadow={false}
              />
            )}

            {inFlight && (
              <g
                transform={`translate(${habulArc.x}, ${habulArc.y + 82}) rotate(${flightRot}) translate(${-habulArc.x}, ${-(habulArc.y + 82)})`}
              >
                <HabulCharacter
                  x={habulArc.x}
                  y={habulArc.y}
                  pose="front"
                  gesture="armsOutPanic"
                  expression="scared"
                  sweatDrop={true}
                  mouthOpen={habulMouth}
                  showShadow={false}
                />
              </g>
            )}

            {hasLanded && (
              <HabulCharacter
                x={DITCH_X}
                y={habulDitchY}
                pose="kneel"
                muddy={true}
                barefoot={true}
                gesture="armsOutPanic"
                expression="shocked"
                squashX={landSquash.scaleX}
                squashY={landSquash.scaleY}
                mouthOpen={habulMouth}
              />
            )}

            {globalSec >= splashSec + 0.04 && (
              <RoosterProp
                x={roosterArc.x}
                y={roosterArc.y}
                scale={0.95}
                flapSpeed={0.95}
                pecking={roosterT > 0.88}
                angry={true}
              />
            )}

            <MudSplashVfx x={DITCH_X} y={730} scale={1.38} progress={splashProgress} />
          </svg>
        </CameraShotRig>
        <SpeedLines
          startFrame={hitFrame}
          durationFrames={7}
          direction="radial"
          color="#fef08a"
          opacity={0.78}
        />
        <DustMotes count={18} color="#fef3c7" />
        <CinematicVignette strength={0.28} />
      </AbsoluteFill>
    );
  }

  // S10–S11 (40.43s – 48.52s): Rooster pecking Habul's shiny bald head + Kalam chuckling
  if (globalSec < SHOT_TIMES.S11.endSec) {
    const peckShakeFrame = toLocalFrame(SHOT_TIMES.S10.startSec + 0.65);
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S10.startSec),
        endSec: toLocalSec(SHOT_TIMES.S10.endSec),
        fromZoom: 1.66,
        toZoom: 1.88,
        focusX: DITCH_X,
        focusY: 490,
        shakeEvents: [{ startFrame: peckShakeFrame, durationFrames: 10, intensity: 8 }],
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S11.startSec),
        endSec: toLocalSec(SHOT_TIMES.S11.endSec),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 935,
        focusY: 485,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const headBob = Math.sin(frame * 0.25) * 2.5;
    const isTwoShot = globalSec >= SHOT_TIMES.S11.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="calm"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            <KalamCharacter
              x={790}
              y={kalamY}
              pose="front"
              tomatoBasketOnHead={true}
              lookX={3}
              expression={isTwoShot ? "relieved" : "shocked"}
              gesture="handOnHeart"
              headTilt={isTwoShot ? -5 : 0}
            />
            <g transform="translate(935, 704) rotate(-26) translate(-935, -704)">
              <BicycleWithCages
                x={935}
                y={704}
                muddyWheels={true}
                wheelSpin={0}
                handlebarWobble={-14}
                showHens={true}
              />
            </g>

            <HabulCharacter
              x={DITCH_X}
              y={habulDitchY}
              pose="kneel"
              muddy={true}
              barefoot={true}
              expression={isTwoShot ? "scared" : "crying"}
              gesture={isTwoShot ? "plead" : "comfortReach"}
              tears={true}
              tremble={true}
              lookX={-3}
              mouthOpen={habulMouth}
            />
            <RoosterProp
              x={DITCH_X + 20}
              y={habulDitchY - 71 + headBob}
              scale={0.95}
              pecking={true}
              angry={true}
              flapSpeed={0.85}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={16} color="#fef3c7" />
        <CinematicVignette strength={0.27} />
      </AbsoluteFill>
    );
  }

  // S12–S13 (48.52s – 57.58s): Habul mud-spitting rant ("থুঃ থুঃ! ... শিং মাছ সাঁতার কাটব!")
  if (globalSec < SHOT_TIMES.S13.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S12.startSec),
        endSec: toLocalSec(SHOT_TIMES.S12.endSec),
        fromZoom: 1.72,
        toZoom: 1.85,
        focusX: DITCH_X,
        focusY: 488,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S13.startSec),
        endSec: toLocalSec(SHOT_TIMES.S13.endSec),
        fromZoom: 1.50,
        toZoom: 1.60,
        focusX: 945,
        focusY: 482,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const headBob = Math.sin(frame * 0.25) * 2.5;
    const spitStart = SHOT_TIMES.S12.startSec + 0.55;
    const spitT = interpolate(globalSec, [spitStart, spitStart + 1.1], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const isPart2 = globalSec >= SHOT_TIMES.S13.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="calm"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            <KalamCharacter
              x={790}
              y={kalamY}
              pose="front"
              tomatoBasketOnHead={true}
              lookX={3}
              expression="relieved"
              gesture={isPart2 ? "handOnHeart" : "idle"}
            />
            <g transform="translate(935, 704) rotate(-26) translate(-935, -704)">
              <BicycleWithCages
                x={935}
                y={704}
                muddyWheels={true}
                wheelSpin={0}
                handlebarWobble={-14}
                showHens={true}
              />
            </g>

            <HabulCharacter
              x={DITCH_X}
              y={habulDitchY}
              pose="kneel"
              muddy={true}
              barefoot={true}
              expression="angry"
              gesture={isPart2 ? "plead" : "comfortReach"}
              lookX={-3}
              mouthOpen={habulMouth}
            />
            <RoosterProp
              x={DITCH_X + 20}
              y={habulDitchY - 71 + headBob}
              scale={0.95}
              pecking={globalSec > spitStart + 1.4}
              angry={true}
              flapSpeed={0.6}
            />

            {spitT > 0 && spitT < 1 && (
              <g opacity={1 - spitT * 0.7}>
                {[0, 1, 2].map((i) => {
                  const pt = computeArcPosition(
                    spitT,
                    { x: DITCH_X - 18, y: habulDitchY - 12 },
                    { x: DITCH_X - 110 - i * 24, y: 695 + i * 8 },
                    22 + i * 8
                  );
                  return (
                    <circle
                      key={i}
                      cx={pt.x}
                      cy={pt.y}
                      r={5 - i * 0.8}
                      fill="#78350f"
                      stroke="#0f172a"
                      strokeWidth={2}
                    />
                  );
                })}
              </g>
            )}
          </svg>
        </CameraShotRig>
        <DustMotes count={16} color="#fef3c7" />
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S14–S15 (57.58s – 65.76s): Kalam chuckles & plucks RoosterProp smoothly down to ground y=GROUND_Y-6
  if (globalSec < SHOT_TIMES.S15.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S14.startSec),
        endSec: toLocalSec(SHOT_TIMES.S14.endSec),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 985,
        focusY: 472,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S15.startSec),
        endSec: toLocalSec(SHOT_TIMES.S15.endSec),
        fromZoom: 1.54,
        toZoom: 1.62,
        focusX: 1015,
        focusY: 478,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const kalamX = 955; // 125px left of Habul (1080)
    const grabSec = SHOT_TIMES.S15.startSec - 0.8;
    const handSec = grabSec + 1.35;
    const settleSec = handSec + 1.45;

    const pluckT = interpolate(globalSec, [grabSec, handSec], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const lowerT = interpolate(globalSec, [handSec, settleSec], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const roosterPos =
      globalSec < handSec
        ? computeArcPosition(
            pluckT,
            { x: DITCH_X + 20, y: habulDitchY - 71 },
            { x: 1048, y: 495 },
            52
          )
        : computeArcPosition(
            lowerT,
            { x: 1048, y: 495 },
            { x: 915, y: GROUND_Y - 6 },
            36
          );

    const kalamGesture =
      globalSec < grabSec - 0.5
        ? "handOnHeart"
        : globalSec < handSec
          ? "waveOff"
          : globalSec < settleSec
            ? "comfortReach"
            : "idle";
    const followHead = computeFollowThrough(frame, toLocalFrame(grabSec + 0.1), FPS, {
      amplitude: 8,
    });

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="calm"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            {/* Tomato basket set safely clear of crashed bicycle rear wheel */}
            <TomatoBasketProp x={720} y={GROUND_Y} scale={0.94} />

            <g transform="translate(880, 700) rotate(-14) translate(-880, -700)">
              <BicycleWithCages
                x={880}
                y={700}
                muddyWheels={true}
                wheelSpin={0}
                showHens={true}
              />
            </g>

            <KalamCharacter
              x={kalamX}
              y={kalamY}
              pose="front"
              tomatoBasketOnHead={false}
              lookX={3}
              expression="relieved"
              gesture={kalamGesture}
              bodyLean={globalSec < settleSec ? 8 : 4}
              mouthOpen={kalamMouth}
            />

            <HabulCharacter
              x={DITCH_X}
              y={habulDitchY}
              pose="kneel"
              muddy={true}
              barefoot={true}
              lookX={-3}
              expression="ashamed"
              gesture="plead"
              followThroughLag={followHead}
            />

            <RoosterProp
              x={roosterPos.x}
              y={roosterPos.y}
              scale={0.92}
              flipX={globalSec >= grabSec + 0.2}
              pecking={globalSec < grabSec + 0.1}
              angry={globalSec < settleSec}
              flapSpeed={globalSec < settleSec ? 0.9 : 0.28}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={18} color="#fef3c7" />
        <CinematicVignette strength={0.25} />
      </AbsoluteFill>
    );
  }

  // S16–S20 (65.76s – 89.16s): Rohim Chacha arrives with pushcart stuck in mud & emotional plea (mood="sad")
  if (globalSec < SHOT_TIMES.S20.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S16.startSec),
        endSec: toLocalSec(SHOT_TIMES.S16.endSec),
        fromZoom: 1.14,
        toZoom: 1.28,
        focusX: 690,
        focusY: 490,
        handheldIntensity: 0.9,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S17.startSec),
        endSec: toLocalSec(SHOT_TIMES.S17.endSec),
        fromZoom: 1.30,
        toZoom: 1.44,
        focusX: 730,
        focusY: 485,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S18.startSec),
        endSec: toLocalSec(SHOT_TIMES.S18.endSec),
        fromZoom: 1.66,
        toZoom: 1.82,
        focusX: 465,
        focusY: 465,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S19.startSec),
        endSec: toLocalSec(SHOT_TIMES.S19.endSec),
        fromZoom: 1.42,
        toZoom: 1.54,
        focusX: 740,
        focusY: 475,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S20.startSec),
        endSec: toLocalSec(SHOT_TIMES.S20.endSec),
        fromZoom: 1.70,
        toZoom: 1.88,
        focusX: 465,
        focusY: 460,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const stuckSec = SHOT_TIMES.S16.endSec - 0.6;
    const isRolling = globalSec < stuckSec;
    const cartX = interpolate(
      globalSec,
      [SHOT_TIMES.S16.startSec, stuckSec],
      [340, 620],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const rohimX = cartX - 170;
    const isPlea = globalSec >= SHOT_TIMES.S18.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="sad"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            <PushcartProp x={cartX} y={GROUND_Y} rolling={isRolling} />
            <RohimChachaCharacter
              x={rohimX}
              y={rohimY}
              pose={isRolling ? "sideWalk" : "front"}
              walkPhase={isRolling ? frame * 0.24 : 0}
              bodyLean={isPlea ? 6 : 14}
              headTilt={isPlea ? 6 : 0}
              gesture={
                isRolling
                  ? "idle"
                  : globalSec >= SHOT_TIMES.S20.startSec
                    ? "handOnHeart"
                    : isPlea
                      ? "plead"
                      : "holdHandRight"
              }
              expression={isPlea ? "crying" : "sad"}
              tears={isPlea}
              sweatBeads={true}
              lookX={3}
              mouthOpen={rohimMouth}
            />

            <TomatoBasketProp x={765} y={GROUND_Y} scale={0.94} />
            <KalamCharacter
              x={955}
              y={kalamY}
              pose="front"
              lookX={-3}
              expression="sad"
              gesture="idle"
            />
            <HabulCharacter
              x={DITCH_X}
              y={habulGroundY}
              pose="front"
              muddy={true}
              barefoot={true}
              lookX={-3}
              expression={isPlea ? "angry" : "sad"}
              gesture="handOnHeart"
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={18} color="#fef3c7" />
        <CinematicVignette strength={isPlea ? 0.32 : 0.28} />
      </AbsoluteFill>
    );
  }

  // S21–S22 (89.16s – 97.25s): Angry Habul threatens shoe-beating!
  if (globalSec < SHOT_TIMES.S22.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S21.startSec),
        endSec: toLocalSec(SHOT_TIMES.S21.endSec),
        fromZoom: 1.62,
        toZoom: 1.76,
        focusX: 1035,
        focusY: 465,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S22.startSec),
        endSec: toLocalSec(SHOT_TIMES.S22.endSec),
        fromZoom: 1.56,
        toZoom: 1.68,
        focusX: 1015,
        focusY: 468,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const isPeak = globalSec >= SHOT_TIMES.S22.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="calm"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            <PushcartProp x={620} y={GROUND_Y} rolling={false} />
            <RohimChachaCharacter
              x={450}
              y={rohimY}
              pose="front"
              lookX={3}
              expression="sad"
              gesture="idle"
              sweatBeads={true}
            />
            <TomatoBasketProp x={765} y={GROUND_Y} scale={0.94} />
            <KalamCharacter
              x={955}
              y={kalamY}
              pose="front"
              lookX={3}
              expression="shocked"
              gesture="waveOff"
            />
            <HabulCharacter
              x={DITCH_X}
              y={habulGroundY}
              pose="front"
              muddy={true}
              barefoot={true}
              lookX={-3}
              expression="angry"
              gesture={isPeak ? "armsOutPanic" : "plead"}
              bodyLean={-4}
              tremble={true}
              mouthOpen={habulMouth}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={18} color="#fef3c7" />
        <CinematicVignette strength={0.28} />
      </AbsoluteFill>
    );
  }

  // S23–S28 (97.25s – 121.12s): Kalam's fox metaphor, shoulder touch, & "zip your lip" plan
  if (globalSec < SHOT_TIMES.S28.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S23.startSec),
        endSec: toLocalSec(SHOT_TIMES.S23.endSec),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 1015,
        focusY: 468,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S24.startSec),
        endSec: toLocalSec(SHOT_TIMES.S24.endSec),
        fromZoom: 1.58,
        toZoom: 1.68,
        focusX: 1015,
        focusY: 465,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S25.startSec),
        endSec: toLocalSec(SHOT_TIMES.S25.endSec),
        fromZoom: 1.74,
        toZoom: 1.84,
        focusX: DITCH_X,
        focusY: 458,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S26.startSec),
        endSec: toLocalSec(SHOT_TIMES.S26.endSec),
        fromZoom: 1.82,
        toZoom: 1.92,
        focusX: 955,
        focusY: 455,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S27.startSec),
        endSec: toLocalSec(SHOT_TIMES.S27.endSec),
        fromZoom: 1.52,
        toZoom: 1.62,
        focusX: 1015,
        focusY: 468,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S28.startSec),
        endSec: toLocalSec(SHOT_TIMES.S28.endSec),
        fromZoom: 1.78,
        toZoom: 1.88,
        focusX: 955,
        focusY: 455,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const inS25 = globalSec >= SHOT_TIMES.S25.startSec && globalSec < SHOT_TIMES.S25.endSec;
    const inPlan = globalSec >= SHOT_TIMES.S26.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <UttarParaMudRoadBackdrop />
            <AmbientSceneLayer
              {...ambientPreset}
              mood="calm"
              scatterAtFrames={[splashStartleFrame]}
              cameraZoom={zoom}
              fps={FPS}
            />
            <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

            <PushcartProp x={620} y={GROUND_Y} rolling={false} />
            <RohimChachaCharacter
              x={450}
              y={rohimY}
              pose="front"
              lookX={3}
              expression="sad"
              gesture="idle"
            />
            <TomatoBasketProp x={765} y={GROUND_Y} scale={0.94} />

            <KalamCharacter
              x={955}
              y={kalamY}
              pose="front"
              lookX={3}
              expression={inPlan ? "relieved" : "gentle"}
              gesture={
                globalSec >= SHOT_TIMES.S27.startSec ? "handOnHeart" : "comfortReach"
              }
              headTilt={inPlan ? -5 : -3}
              bodyLean={inPlan ? 6 : 2}
              mouthOpen={kalamMouth}
            />
            <HabulCharacter
              x={DITCH_X}
              y={habulGroundY}
              pose="front"
              muddy={true}
              barefoot={true}
              lookX={-3}
              expression={
                inS25
                  ? "sad"
                  : globalSec >= SHOT_TIMES.S27.startSec
                    ? "gentle"
                    : inPlan
                      ? "shocked"
                      : "ashamed"
              }
              gesture={inS25 ? "plead" : "idle"}
              headTilt={inS25 ? -6 : 8}
              mouthOpen={habulMouth}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={18} color="#fef3c7" />
        <CinematicVignette strength={0.25} />
      </AbsoluteFill>
    );
  }

  // S29 (121.12s – 124.87s): Both walk right off toward Matobbor's house
  const shots: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S29.startSec),
      endSec: toLocalSec(SHOT_TIMES.S29.endSec),
      fromZoom: 1.18,
      toZoom: 1.04,
      focusX: 1020,
      focusY: 495,
    },
  ];
  const zoom = computeActiveZoom(shots, localSec);
  const kalamWalkX = interpolate(
    globalSec,
    [SHOT_TIMES.S29.startSec, SHOT_TIMES.S29.endSec],
    [955, 1380],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const habulWalkX = interpolate(
    globalSec,
    [SHOT_TIMES.S29.startSec, SHOT_TIMES.S29.endSec],
    [DITCH_X, 1510],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <UttarParaMudRoadBackdrop />
          <AmbientSceneLayer
            {...ambientPreset}
            mood="calm"
            scatterAtFrames={[splashStartleFrame]}
            cameraZoom={zoom}
            fps={FPS}
          />
          <LazyCowProp x={1620} y={515} scale={0.45} chewing={true} tailSwat={true} />

          <PushcartProp x={620} y={GROUND_Y} rolling={false} />
          <TomatoBasketProp x={655} y={608} scale={0.85} />
          <RohimChachaCharacter
            x={450}
            y={rohimY}
            pose="front"
            lookX={3}
            expression="gentle"
            gesture="waveOff"
          />
          <BicycleWithCages x={820} y={GROUND_Y} muddyWheels={true} wheelSpin={0} />

          <KalamCharacter
            x={kalamWalkX}
            y={kalamY}
            pose="sideWalk"
            walkPhase={frame * 0.28}
            lookX={3}
            expression="relieved"
            mouthOpen={kalamMouth}
          />
          <HabulCharacter
            x={habulWalkX}
            y={habulGroundY}
            pose="sideWalk"
            walkPhase={frame * 0.28 + 1.4}
            muddy={true}
            barefoot={true}
            lookX={3}
            expression="neutral"
          />
        </svg>
      </CameraShotRig>
      <DustMotes count={20} color="#fef3c7" />
      <CinematicVignette strength={0.22} />
    </AbsoluteFill>
  );
};
