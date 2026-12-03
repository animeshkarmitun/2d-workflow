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
  HabibCharacter,
  KalachanGoat,
  MasterCharacter,
  MontuCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  TeaCupProp,
  TeaStallBackdrop,
  VillageRoadBackdrop,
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

const SCENE_START = SCENE_TIMES.s1Start;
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

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const habibMouth = getCharacterMouth("habib", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);

  const habibY = groundYFor("habib", 695);
  const montuY = groundYFor("montu", 695);
  const masterY = groundYFor("master", 695);
  const kalachanY = groundYFor("kalachan", 695);

  const ambientBg01 = AMBIENT_LOCATIONS.BG01_day;

  // S01 (0.00s – 7.475s): Montu confused between two identical Sugar & Salt jars; Habib calls from stove
  if (globalSec < SHOT_TIMES.S01.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S01.startSec),
        endSec: toLocalSec(3.25),
        fromZoom: 1.15,
        toZoom: 1.24,
        focusX: 890,
        focusY: 485,
      },
      {
        startSec: toLocalSec(3.25),
        endSec: toLocalSec(SHOT_TIMES.S01.endSec),
        fromZoom: 1.26,
        toZoom: 1.38,
        focusX: 805,
        focusY: 470,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    // Montu alternates head tilt & eye glance between the two identical jars (at x=706 and x=783)
    const tiltOsc = Math.sin(frame * 0.14);
    const montuHeadTilt =
      globalSec >= 3.2 ? Number((tiltOsc * 13).toFixed(2)) : 4;
    const montuLookX = globalSec >= 3.2 ? (tiltOsc >= 0 ? 3 : -3) : -3;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="morning"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood={ambientBg01.mood}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            {/* Master waiting left on ground beside bench */}
            <MasterCharacter
              x={460}
              y={masterY}
              lookX={3}
              lookY={1}
              expression="neutral"
              gesture="idle"
              withUmbrella={true}
              withNewspaper={true}
              headTilt={4}
            />

            {/* Montu right next to the two identical jars comparing them */}
            <MontuCharacter
              x={845}
              y={montuY}
              flip={true}
              lookX={montuLookX}
              lookY={-1}
              headTilt={montuHeadTilt}
              bodyLean={globalSec >= 3.2 ? Number((-tiltOsc * 3).toFixed(2)) : 0}
              expression="neutral"
              gesture="plead"
              mouthOpen={montuMouth}
            />

            {/* Habib busy at stove, calling over shoulder toward counter */}
            <HabibCharacter
              x={1185}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode="shoulder"
              expression={globalSec < 3.1 ? "angry" : "neutral"}
              gesture={globalSec < 3.1 ? "waveOff" : "idle"}
              bodyLean={globalSec < 3.1 ? -4 : 0}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={18} color="#fef9c3" />
        <CinematicVignette strength={0.24} />
      </AbsoluteFill>
    );
  }

  // S02 (7.475s – 15.38s): Montu rushes in extending steaming tea to Master
  if (globalSec < SHOT_TIMES.S02.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S02.startSec),
        endSec: toLocalSec(10.25),
        fromZoom: 1.24,
        toZoom: 1.38,
        focusX: 650,
        focusY: 505,
      },
      {
        startSec: toLocalSec(10.25),
        endSec: toLocalSec(SHOT_TIMES.S02.endSec),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 615,
        focusY: 500,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const walkEndSec = 8.45;
    const isWalking = globalSec < walkEndSec;
    const montuX = interpolate(
      globalSec,
      [SHOT_TIMES.S02.startSec, walkEndSec],
      [940, 760],
      {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );
    const walkPhase = isWalking ? (globalSec - SHOT_TIMES.S02.startSec) * 14 : 0;
    const arrivalStopFrame = toLocalFrame(walkEndSec);
    const montuFollow = computeFollowThrough(frame, arrivalStopFrame, FPS, {
      amplitude: 6,
    });
    const montuSquash = computeSquashStretch(frame, arrivalStopFrame, FPS, 0.1);

    // Master leans slightly forward eagerly during Q&A
    const masterSpeaking = globalSec >= 10.25 && globalSec <= 12.55;
    const montuSpeaking = globalSec >= 12.7;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="morning"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood={ambientBg01.mood}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            {/* Habib at stove in background */}
            <HabibCharacter
              x={1210}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode="shoulder"
              expression="neutral"
              gesture="idle"
            />

            {/* Master left */}
            <MasterCharacter
              x={460}
              y={masterY}
              lookX={3}
              expression={masterSpeaking ? "gentle" : "neutral"}
              gesture={masterSpeaking ? "comfortReach" : "idle"}
              withUmbrella={true}
              withNewspaper={true}
              headTilt={masterSpeaking ? 4 : 0}
              bodyLean={masterSpeaking ? 3 : 0}
              mouthOpen={masterMouth}
            />

            {/* Montu walking in -> extending steaming teacup */}
            <MontuCharacter
              x={montuX}
              y={montuY}
              flip={true}
              lookX={3}
              pose={isWalking ? "sideWalk" : "front"}
              walkPhase={walkPhase}
              expression={montuSpeaking ? "relieved" : "gentle"}
              gesture={isWalking ? "idle" : "comfortReach"}
              headTilt={isWalking ? -3 : -4}
              followThroughLag={isWalking ? 0 : montuFollow}
              squashX={montuSquash.scaleX}
              squashY={montuSquash.scaleY}
              mouthOpen={montuMouth}
            />

            {/* Steaming tea cup held in Montu's extended hand */}
            <TeaCupProp
              x={isWalking ? montuX - 42 : 675}
              y={isWalking ? montuY + 46 : 556}
              scale={0.95}
              variant="glass"
              hasTea={true}
              steam={true}
              heldByHand="right"
            />
          </svg>
        </CameraShotRig>

        <SpeedLines
          startFrame={toLocalFrame(SHOT_TIMES.S02.startSec) + 2}
          durationFrames={7}
          direction="left"
          opacity={0.55}
        />
        <DustMotes count={16} color="#fef9c3" />
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S03 (15.38s – 19.54s): Tight close-up on Master sipping tea -> spit-take salt shock!
  if (globalSec < SHOT_TIMES.S03.endSec) {
    const shockSec = 16.15;
    const shockFrame = toLocalFrame(shockSec);
    const isShocked = globalSec >= shockSec;

    const shakeEvents: ShakeEvent[] = [
      { startFrame: shockFrame, durationFrames: 12, intensity: 11 },
    ];
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S03.startSec),
        endSec: toLocalSec(SHOT_TIMES.S03.endSec),
        fromZoom: 1.85,
        toZoom: 2.02,
        focusX: 460,
        focusY: 445,
        shakeEvents,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const glassesSpring = isShocked
      ? spring({
          frame: Math.max(0, frame - shockFrame),
          fps: FPS,
          config: CARTOON_SPRINGS.popIn,
        })
      : 0;
    const glassesJump = isShocked
      ? Math.round(Math.sin(Math.min(1, glassesSpring) * Math.PI) * 26 + glassesSpring * 6)
      : 0;
    const squash = computeSquashStretch(frame, shockFrame, FPS, 0.16);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="morning"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood="tense"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            <MasterCharacter
              x={460}
              y={masterY}
              lookX={3}
              lookY={isShocked ? -2 : 2}
              expression={isShocked ? "shocked" : "gentle"}
              gesture={isShocked ? "armsOutPanic" : "handOnHeart"}
              withUmbrella={true}
              withNewspaper={true}
              glassesJump={glassesJump}
              sweatDrop={isShocked}
              tremble={isShocked && globalSec < 17.4}
              headTilt={isShocked ? -8 : 6}
              bodyLean={isShocked ? -8 : 4}
              squashX={squash.scaleX}
              squashY={squash.scaleY}
              mouthOpen={masterMouth}
            />

            {/* Cup near mouth while sipping, lowered abruptly on salt shock */}
            <TeaCupProp
              x={isShocked ? 534 : 492}
              y={isShocked ? 548 : 482}
              rot={isShocked ? 18 : -10}
              scale={0.95}
              variant="glass"
              hasTea={true}
              steam={true}
              heldByHand="right"
            />
          </svg>
        </CameraShotRig>

        <SpeedLines
          startFrame={shockFrame}
          durationFrames={6}
          direction="radial"
          color="#fef08a"
          opacity={0.68}
        />
        <CinematicVignette strength={0.34} />
      </AbsoluteFill>
    );
  }

  // S04 (19.54s – 21.79s): Silent reaction two-shot — Montu cartoon jump & Habib snaps red gamcha
  if (globalSec < SHOT_TIMES.S04.endSec) {
    const snapSec = 20.35;
    const snapFrame = toLocalFrame(snapSec);
    const jumpEndFrame = toLocalFrame(21.45);
    const shakeEvents: ShakeEvent[] = [
      { startFrame: snapFrame, durationFrames: 10, intensity: 10 },
    ];
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S04.startSec),
        endSec: toLocalSec(SHOT_TIMES.S04.endSec),
        fromZoom: 1.38,
        toZoom: 1.44,
        focusX: 1020,
        focusY: 500,
        shakeEvents,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const ant = computeAnticipation(frame, snapFrame, FPS, {
      windupFrames: 7,
      windupAmount: 10,
      squashAmount: 0.16,
    });
    const jumpT = interpolate(frame, [snapFrame, jumpEndFrame], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const arcPos = computeArcPosition(
      jumpT,
      { x: 760, y: montuY },
      { x: 785, y: montuY },
      56
    );
    const landSquash = computeSquashStretch(frame, jumpEndFrame, FPS, 0.14);
    const montuFollow = computeFollowThrough(frame, snapFrame, FPS, {
      amplitude: 9,
    });

    const isAfterSnap = frame >= snapFrame;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="morning"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood="tense"
              scatterAtFrames={[snapFrame]}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            {/* Master off-left looking on */}
            <MasterCharacter
              x={460}
              y={masterY}
              lookX={3}
              expression="shocked"
              gesture="idle"
              withUmbrella={true}
              withNewspaper={true}
            />

            {/* Montu startled cartoon jump */}
            <MontuCharacter
              x={isAfterSnap ? arcPos.x : 760}
              y={isAfterSnap ? arcPos.y : montuY}
              flip={false}
              lookX={3}
              expression="scared"
              gesture={isAfterSnap ? "armsOutPanic" : "plead"}
              sweatDrop={true}
              headTilt={ant.phase === "windup" ? 8 : -8}
              followThroughLag={montuFollow}
              squashX={
                jumpT >= 1 ? landSquash.scaleX : ant.squashX
              }
              squashY={
                jumpT >= 1 ? landSquash.scaleY : ant.squashY
              }
            />

            {/* Habib snapping red gamcha in rage */}
            <HabibCharacter
              x={1280}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode={isAfterSnap ? "raisedSnap" : "inHand"}
              expression="angry"
              gesture={isAfterSnap ? "waveOff" : "idle"}
              bodyLean={isAfterSnap ? -7 : 3}
              headTilt={isAfterSnap ? -5 : 0}
            />
          </svg>
        </CameraShotRig>

        <SpeedLines
          startFrame={snapFrame}
          durationFrames={5}
          direction="left"
          color="#fef08a"
          opacity={0.72}
        />
        <CinematicVignette strength={0.32} />
      </AbsoluteFill>
    );
  }

  // S05 (21.79s – 30.585s): Dynamic cuts — Habib scolds, Montu pleads about jars, Master calms Habib
  if (globalSec < SHOT_TIMES.S05.endSec) {
    const cut1End = 24.55;
    const cut2End = 27.6;
    const scoldFrame = toLocalFrame(21.95);
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S05.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.56,
        toZoom: 1.7,
        focusX: 1185,
        focusY: 485,
        shakeEvents: [{ startFrame: scoldFrame, durationFrames: 10, intensity: 8 }],
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(cut2End),
        fromZoom: 1.54,
        toZoom: 1.66,
        focusX: 805,
        focusY: 485,
      },
      {
        startSec: toLocalSec(cut2End),
        endSec: toLocalSec(SHOT_TIMES.S05.endSec),
        fromZoom: 1.48,
        toZoom: 1.62,
        focusX: 590,
        focusY: 500,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const inCut1 = globalSec < cut1End;
    const inCut2 = globalSec >= cut1End && globalSec < cut2End;
    const inCut3 = globalSec >= cut2End;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="morning"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood={inCut3 ? "calm" : "tense"}
              scatterAtFrames={[scoldFrame]}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            {/* Master left */}
            <MasterCharacter
              x={460}
              y={masterY}
              lookX={3}
              expression={inCut3 ? "gentle" : "neutral"}
              gesture={inCut3 ? "comfortReach" : "idle"}
              withUmbrella={true}
              withNewspaper={true}
              headTilt={inCut3 ? 4 : 0}
              bodyLean={inCut3 ? 3 : 0}
              mouthOpen={masterMouth}
            />

            {/* Montu mid-left */}
            <MontuCharacter
              x={815}
              y={montuY}
              flip={inCut2}
              lookX={inCut2 ? 3 : inCut3 ? -3 : 3}
              expression={inCut3 ? "sad" : "ashamed"}
              gesture={inCut2 ? "plead" : inCut3 ? "handOnHeart" : "plead"}
              headTilt={inCut3 ? 6 : 10}
              bodyLean={inCut1 ? 5 : 0}
              sweatDrop={inCut1 || inCut2}
              mouthOpen={montuMouth}
            />

            {/* Habib right */}
            <HabibCharacter
              x={1245}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode={inCut1 ? "raisedSnap" : "inHand"}
              expression={inCut3 ? "neutral" : "angry"}
              gesture={inCut1 ? "waveOff" : "idle"}
              bodyLean={inCut1 ? -6 : 0}
              headTilt={inCut3 ? 4 : -3}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.28} />
      </AbsoluteFill>
    );
  }

  // S06 (30.585s – 37.40s): Kalachan chews Master's newspaper behind bench, Habib waves off, goat bleats & bolts!
  if (globalSec < SHOT_TIMES.S06.endSec) {
    const chaseSec = 34.25;
    const bleatStartSec = KALACHAN_BLEATS[0].startSec; // ~36.35
    const boltStartSec = 36.65;
    const chaseFrame = toLocalFrame(chaseSec);
    const boltFrame = toLocalFrame(boltStartSec);

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S06.startSec),
        endSec: toLocalSec(chaseSec),
        fromZoom: 1.42,
        toZoom: 1.56,
        focusX: 565,
        focusY: 530,
      },
      {
        startSec: toLocalSec(chaseSec),
        endSec: toLocalSec(SHOT_TIMES.S06.endSec),
        fromZoom: 1.2,
        toZoom: 1.28,
        focusX: 890,
        focusY: 535,
        shakeEvents: [{ startFrame: chaseFrame + 2, durationFrames: 9, intensity: 8 }],
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const isChasing = globalSec >= chaseSec;
    const isBolting = globalSec >= boltStartSec;
    const isBleating = globalSec >= bleatStartSec && globalSec <= KALACHAN_BLEATS[0].endSec;

    const goatX = isBolting
      ? interpolate(globalSec, [boltStartSec, SHOT_TIMES.S06.endSec], [645, 1620], {
          easing: Easing.in(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 630;
    const goatWalkPhase = isBolting ? (globalSec - boltStartSec) * 18 : 0;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="morning"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood="tense"
              scatterAtFrames={[chaseFrame + 2]}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            {/* Master shocked at chewed newspaper */}
            <MasterCharacter
              x={460}
              y={masterY}
              lookX={3}
              lookY={2}
              expression="shocked"
              gesture={isChasing ? "handOnHeart" : "armsOutPanic"}
              withUmbrella={true}
              withNewspaper={true}
              newspaperChewed={true}
              glassesJump={globalSec < 32.5 ? 10 : 0}
              headTilt={4}
              mouthOpen={masterMouth}
            />

            {/* Kalachan the goat sneaking behind/beside bench chewing newspaper, then bleating & bolting right */}
            <KalachanGoat
              x={goatX}
              y={kalachanY}
              flip={!isBleating && !isBolting}
              pose={isBolting ? "walk" : "stand"}
              walkPhase={goatWalkPhase}
              expression={isBleating ? "happy" : "chewing"}
              chewedItem="newspaper"
              mouthOpen={kalachanMouth}
              headTilt={isBleating ? -10 : 4}
            />

            {/* Montu watching near counter */}
            <MontuCharacter
              x={950}
              y={montuY}
              flip={true}
              lookX={3}
              expression="shocked"
              gesture="plead"
              bodyLean={-3}
            />

            {/* Habib snapping gamcha & shooing Kalachan away */}
            <HabibCharacter
              x={isChasing ? 1165 : 1225}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode={isChasing ? "raisedSnap" : "shoulder"}
              expression="angry"
              gesture={isChasing ? "waveOff" : "idle"}
              bodyLean={isChasing ? -7 : 0}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>

        <SpeedLines
          startFrame={boltFrame}
          durationFrames={7}
          direction="right"
          opacity={0.75}
        />
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S07 (37.40s – 39.70s): Title Card "মন্টুর চা" over VillageRoadBackdrop (BG05)
  const titlePop = spring({
    frame: Math.max(0, frame - toLocalFrame(SHOT_TIMES.S07.startSec)),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const titleScale = interpolate(titlePop, [0, 1], [0.76, 1]);
  const titleText = ON_SCREEN_TITLES[0].text;
  const shotsS07: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S07.startSec),
      endSec: toLocalSec(SHOT_TIMES.S07.endSec),
      fromZoom: 1.02,
      toZoom: 1.1,
      focusX: 960,
      focusY: 500,
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shotsS07} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <VillageRoadBackdrop titleCardMode={true} showTeaSmoke={true} />
          <AmbientSceneLayer
            setting={AMBIENT_LOCATIONS.BG05.setting}
            mood={AMBIENT_LOCATIONS.BG05.mood}
            cameraZoom={1.06}
            fps={FPS}
          />
        </svg>
      </CameraShotRig>

      <DustMotes count={22} color="#fef3c7" />
      <CinematicVignette strength={0.3} />

      {/* Centered Golden-Bordered Bangla Title Card */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 40,
        }}
      >
        <div
          style={{
            padding: "28px 72px",
            borderRadius: 28,
            backgroundColor: "rgba(15, 23, 42, 0.88)",
            border: "5px solid #fbbf24",
            boxShadow:
              "0 24px 60px rgba(2, 6, 23, 0.65), inset 0 0 28px rgba(251, 191, 36, 0.18)",
            transform: `scale(${titleScale})`,
            opacity: titlePop,
            textAlign: "center",
          }}
        >
          <div
            style={{
              color: "#fef3c7",
              fontSize: 96,
              fontWeight: 800,
              letterSpacing: 1,
              lineHeight: 1.15,
              textShadow: "0 4px 18px rgba(0, 0, 0, 0.6)",
              fontFamily:
                '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
            }}
          >
            {titleText}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
