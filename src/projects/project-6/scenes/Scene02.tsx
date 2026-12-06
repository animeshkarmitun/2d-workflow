import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  BarekCharacter,
  HabulCharacter,
  KalamCharacter,
  MatobborCharacter,
  MokhlesCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  MatobborCourtyardBackdrop,
  PROJECT6_COORDINATES,
} from "../components/Backdrops";
import {
  BrassPaanBoxProp,
  BrassSpittoonProp,
  HookahProp,
  MeasuringTapeProp,
} from "../components/Props";
import { FPS, SCENE_TIMES, SHOT_TIMES, getCharacterMouth } from "../storyData";

const SCENE_START = SCENE_TIMES.s2Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));

const GROUND_Y = PROJECT6_COORDINATES.groundY;
const PLINTH_Y = PROJECT6_COORDINATES.courtyard.plinthTopY;
const SEAT_Y = PROJECT6_COORDINATES.courtyard.takhtaposh.seatY;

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

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const matobborMouth = getCharacterMouth("matobbor", globalSec);
  const barekMouth = getCharacterMouth("barek", globalSec);
  const kalamMouth = getCharacterMouth("kalam", globalSec);
  const habulMouth = getCharacterMouth("habul", globalSec);
  const mokhlesMouth = getCharacterMouth("mokhles", globalSec);

  const matobborY = groundYFor("matobbor", SEAT_Y);
  const barekY = groundYFor("barek", PLINTH_Y);
  const kalamY = groundYFor("kalam", GROUND_Y);
  const habulY = groundYFor("habul", GROUND_Y);
  const mokhlesGroundY = groundYFor("mokhles", GROUND_Y);
  const mokhlesChalkY = groundYFor("mokhles", 718);

  const ambientPreset = AMBIENT_LOCATIONS.Scene2_Courtyard;

  // S30–S34 (124.87s – 147.78s): Mokhles measuring chalk boundary beside blue-tarp brick pile & bragging
  if (globalSec < SHOT_TIMES.S34.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S30.startSec),
        endSec: toLocalSec(SHOT_TIMES.S30.endSec),
        fromZoom: 1.02,
        toZoom: 1.15,
        focusX: 860,
        focusY: 500,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S31.startSec),
        endSec: toLocalSec(SHOT_TIMES.S31.endSec),
        fromZoom: 1.36,
        toZoom: 1.50,
        focusX: 660,
        focusY: 508,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S32.startSec),
        endSec: toLocalSec(SHOT_TIMES.S32.endSec),
        fromZoom: 1.52,
        toZoom: 1.65,
        focusX: 840,
        focusY: 480,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S33.startSec),
        endSec: toLocalSec(SHOT_TIMES.S33.endSec),
        fromZoom: 1.28,
        toZoom: 1.38,
        focusX: 1120,
        focusY: 490,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S34.startSec),
        endSec: toLocalSec(SHOT_TIMES.S34.endSec),
        fromZoom: 1.50,
        toZoom: 1.64,
        focusX: 1340,
        focusY: 480,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const isKneeling = globalSec < SHOT_TIMES.S32.startSec;
    const mokhlesX = interpolate(
      globalSec,
      [SHOT_TIMES.S30.startSec, SHOT_TIMES.S32.startSec],
      [760, 840],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const isMatobborSpeaking = globalSec >= SHOT_TIMES.S34.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MatobborCourtyardBackdrop highNoon={false} showBoundaryChalk={true} showPortraitAndGun={false} />
            <AmbientSceneLayer {...ambientPreset} cameraZoom={zoom} fps={FPS} />

            <MeasuringTapeProp x={645} y={718} scale={0.92} showChalkTin={true} />
            <MokhlesCharacter
              x={mokhlesX}
              y={isKneeling ? mokhlesChalkY : mokhlesGroundY}
              pose={isKneeling ? "kneel" : "front"}
              tapeInHand={true}
              gamchaMode="neck"
              lookX={isKneeling && globalSec < SHOT_TIMES.S31.startSec ? -3 : 3}
              gesture={
                isKneeling
                  ? "comfortReach"
                  : isMatobborSpeaking
                    ? "idle"
                    : "comfortReach"
              }
              expression={isMatobborSpeaking ? "gentle" : "relieved"}
              mouthOpen={mokhlesMouth}
            />

            <BarekCharacter
              x={1225}
              y={barekY}
              pose="front"
              bodyLean={10}
              lookX={isMatobborSpeaking ? 3 : -3}
              fanInHand={true}
              gesture="idle"
              expression="gentle"
            />
            <MatobborCharacter
              x={1430}
              y={matobborY}
              pose="kneel"
              paanStain={true}
              lookX={-3}
              expression="relieved"
              gesture={isMatobborSpeaking ? "waveOff" : "idle"}
              mouthOpen={matobborMouth}
              showShadow={false}
            />
            <BrassPaanBoxProp x={1305} y={634} scale={0.9} />
            <HookahProp x={1535} y={PLINTH_Y} scale={0.88} flipX={false} smoking={true} />
            <BrassSpittoonProp x={1195} y={GROUND_Y} scale={0.95} />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef3c7" />
        <CinematicVignette strength={0.2} />
      </AbsoluteFill>
    );
  }

  // S35–S39 (147.78s – 166.88s): Barek flattering Matobbor & Matobbor bragging
  if (globalSec < SHOT_TIMES.S39.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S35.startSec),
        endSec: toLocalSec(SHOT_TIMES.S35.endSec),
        fromZoom: 1.52,
        toZoom: 1.62,
        focusX: 1320,
        focusY: 480,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S36.startSec),
        endSec: toLocalSec(SHOT_TIMES.S36.endSec),
        fromZoom: 1.62,
        toZoom: 1.74,
        focusX: 1410,
        focusY: 475,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S37.startSec),
        endSec: toLocalSec(SHOT_TIMES.S37.endSec),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 1320,
        focusY: 482,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S38.startSec),
        endSec: toLocalSec(SHOT_TIMES.S38.endSec),
        fromZoom: 1.58,
        toZoom: 1.70,
        focusX: 1255,
        focusY: 478,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S39.startSec),
        endSec: toLocalSec(SHOT_TIMES.S39.endSec),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 1325,
        focusY: 482,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const isMatobborPrompt =
      globalSec >= SHOT_TIMES.S36.startSec && globalSec < SHOT_TIMES.S38.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MatobborCourtyardBackdrop highNoon={false} showBoundaryChalk={true} showPortraitAndGun={false} />
            <AmbientSceneLayer {...ambientPreset} cameraZoom={zoom} fps={FPS} />

            <BarekCharacter
              x={1225}
              y={barekY}
              pose="front"
              bodyLean={12}
              headTilt={6}
              lookX={3}
              fanInHand={true}
              gesture="comfortReach"
              expression="relieved"
              mouthOpen={barekMouth}
            />
            <MatobborCharacter
              x={1430}
              y={matobborY}
              pose="kneel"
              paanStain={true}
              lookX={-3}
              headTilt={-6}
              expression="relieved"
              gesture={isMatobborPrompt ? "waveOff" : "handOnHeart"}
              mouthOpen={matobborMouth}
              showShadow={false}
            />
            <BrassPaanBoxProp x={1305} y={634} scale={0.9} />
            <HookahProp x={1535} y={PLINTH_Y} scale={0.88} flipX={false} smoking={true} />
            <BrassSpittoonProp x={1195} y={GROUND_Y} scale={0.95} />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef3c7" />
        <CinematicVignette strength={0.2} />
      </AbsoluteFill>
    );
  }

  // S40–S41 (166.88s – 174.51s): Matobbor bragging ("বাঘে-মহিষে এক ঘাটে পানি খায়!") -> pullback
  if (globalSec < SHOT_TIMES.S41.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S40.startSec),
        endSec: toLocalSec(SHOT_TIMES.S40.endSec),
        fromZoom: 1.65,
        toZoom: 1.78,
        focusX: 1420,
        focusY: 470,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S41.startSec),
        endSec: toLocalSec(SHOT_TIMES.S41.endSec),
        fromZoom: 1.24,
        toZoom: 1.14,
        focusX: 980,
        focusY: 495,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MatobborCourtyardBackdrop highNoon={false} showBoundaryChalk={true} showPortraitAndGun={false} />
            <AmbientSceneLayer {...ambientPreset} cameraZoom={zoom} fps={FPS} />

            <BarekCharacter
              x={1225}
              y={barekY}
              pose="front"
              bodyLean={10}
              lookX={3}
              fanInHand={true}
              gesture="comfortReach"
              expression="relieved"
            />
            <MatobborCharacter
              x={1430}
              y={matobborY}
              pose="kneel"
              paanStain={true}
              lookX={-3}
              headTilt={-8}
              expression="relieved"
              gesture="handOnHeart"
              mouthOpen={matobborMouth}
              showShadow={false}
            />
            <BrassPaanBoxProp x={1305} y={634} scale={0.9} />
            <HookahProp x={1535} y={PLINTH_Y} scale={0.88} flipX={false} smoking={true} />
            <BrassSpittoonProp x={1195} y={GROUND_Y} scale={0.95} />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef3c7" />
        <CinematicVignette strength={0.2} />
      </AbsoluteFill>
    );
  }

  // S42–S43 (174.51s – 181.17s): Kalam enters pulling muddy Habul by sleeve/arm (pullGap 115 -> 138)
  if (globalSec < SHOT_TIMES.S43.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S42.startSec),
        endSec: toLocalSec(SHOT_TIMES.S42.endSec),
        fromZoom: 1.18,
        toZoom: 1.38,
        focusX: 840,
        focusY: 495,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S43.startSec),
        endSec: toLocalSec(SHOT_TIMES.S43.endSec),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 480,
        focusY: 478,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const arriveEnd = SHOT_TIMES.S42.startSec + 1.85;
    const isWalking = globalSec < arriveEnd;
    const kalamX = interpolate(
      globalSec,
      [SHOT_TIMES.S42.startSec, arriveEnd],
      [290, 540],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const pullGap = interpolate(
      globalSec,
      [arriveEnd - 0.25, arriveEnd + 0.25],
      [115, 138],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const habulX = kalamX - pullGap;
    const isHabulGreeting = globalSec >= SHOT_TIMES.S43.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MatobborCourtyardBackdrop highNoon={false} showBoundaryChalk={true} showPortraitAndGun={false} />
            <AmbientSceneLayer {...ambientPreset} cameraZoom={zoom} fps={FPS} />

            <HabulCharacter
              x={habulX}
              y={habulY}
              pose="front"
              walkPhase={isWalking ? frame * 0.34 : 0}
              muddy={true}
              barefoot={true}
              lookX={3}
              headTilt={isHabulGreeting ? 12 : 8}
              bodyLean={isWalking ? 6 : 0}
              gesture="holdHandRight"
              expression="ashamed"
              mouthOpen={habulMouth}
            />
            <KalamCharacter
              x={kalamX}
              y={kalamY}
              pose="front"
              walkPhase={isWalking ? frame * 0.34 : 0}
              lookX={3}
              headTilt={isWalking ? 6 : 14}
              bodyLean={isWalking ? 8 : 10}
              gesture={isHabulGreeting ? "plead" : "holdHandLeft"}
              expression="gentle"
              mouthOpen={kalamMouth}
            />

            <BarekCharacter
              x={1225}
              y={barekY}
              pose="front"
              bodyLean={10}
              lookX={-3}
              fanInHand={true}
              gesture="idle"
              expression="neutral"
            />
            <MatobborCharacter
              x={1430}
              y={matobborY}
              pose="kneel"
              paanStain={true}
              lookX={-3}
              expression="neutral"
              gesture="idle"
              showShadow={false}
            />
            <BrassPaanBoxProp x={1305} y={634} scale={0.9} />
            <HookahProp x={1535} y={PLINTH_Y} scale={0.88} flipX={false} smoking={true} />
            <BrassSpittoonProp x={1195} y={GROUND_Y} scale={0.95} />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef3c7" />
        <CinematicVignette strength={0.2} />
      </AbsoluteFill>
    );
  }

  // S44–S45 (181.17s – 189.59s): Matobbor squints annoyed at "কাদার ভূত" while Barek peeks
  if (globalSec < SHOT_TIMES.S45.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S44.startSec),
        endSec: toLocalSec(SHOT_TIMES.S44.endSec),
        fromZoom: 1.52,
        toZoom: 1.64,
        focusX: 1340,
        focusY: 480,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S45.startSec),
        endSec: toLocalSec(SHOT_TIMES.S45.endSec),
        fromZoom: 1.68,
        toZoom: 1.80,
        focusX: 1410,
        focusY: 472,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MatobborCourtyardBackdrop highNoon={false} showBoundaryChalk={true} showPortraitAndGun={false} />
            <AmbientSceneLayer {...ambientPreset} cameraZoom={zoom} fps={FPS} />

            <HabulCharacter
              x={402}
              y={habulY}
              pose="front"
              muddy={true}
              barefoot={true}
              lookX={3}
              expression="ashamed"
              gesture="holdHandRight"
            />
            <KalamCharacter
              x={540}
              y={kalamY}
              pose="front"
              lookX={3}
              headTilt={14}
              bodyLean={10}
              gesture="plead"
              expression="gentle"
            />

            <BarekCharacter
              x={1225}
              y={barekY}
              pose="front"
              bodyLean={10}
              lookX={-3}
              fanInHand={true}
              gesture="comfortReach"
              expression="shocked"
            />
            <MatobborCharacter
              x={1430}
              y={matobborY}
              pose="kneel"
              paanStain={true}
              lookX={-3}
              headTilt={-6}
              expression="angry"
              gesture="waveOff"
              mouthOpen={matobborMouth}
              showShadow={false}
            />
            <BrassPaanBoxProp x={1305} y={634} scale={0.9} />
            <HookahProp x={1535} y={PLINTH_Y} scale={0.88} flipX={false} smoking={true} />
            <BrassSpittoonProp x={1195} y={GROUND_Y} scale={0.95} />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef3c7" />
        <CinematicVignette strength={0.22} />
      </AbsoluteFill>
    );
  }

  // S46–S48 (189.59s – 202.11s): Habul hesitates ("উত্তর পাড়ার রাস্তায়—"), Kalam hushes him & begs Matobbor's wisdom
  if (globalSec < SHOT_TIMES.S48.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S46.startSec),
        endSec: toLocalSec(SHOT_TIMES.S46.endSec),
        fromZoom: 1.52,
        toZoom: 1.64,
        focusX: 475,
        focusY: 472,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S47.startSec),
        endSec: toLocalSec(SHOT_TIMES.S47.endSec),
        fromZoom: 1.56,
        toZoom: 1.66,
        focusX: 490,
        focusY: 470,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S48.startSec),
        endSec: toLocalSec(SHOT_TIMES.S48.endSec),
        fromZoom: 1.48,
        toZoom: 1.60,
        focusX: 505,
        focusY: 475,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const isHabulSlip = globalSec < SHOT_TIMES.S47.startSec;
    const isHushing =
      globalSec >= SHOT_TIMES.S47.startSec && globalSec < SHOT_TIMES.S48.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MatobborCourtyardBackdrop highNoon={false} showBoundaryChalk={true} showPortraitAndGun={false} />
            <AmbientSceneLayer {...ambientPreset} cameraZoom={zoom} fps={FPS} />

            <HabulCharacter
              x={402}
              y={habulY}
              pose="front"
              muddy={true}
              barefoot={true}
              lookX={3}
              headTilt={isHabulSlip ? 4 : 10}
              expression={isHabulSlip ? "sad" : "ashamed"}
              gesture={isHabulSlip ? "plead" : "holdHandRight"}
              mouthOpen={habulMouth}
            />
            <KalamCharacter
              x={540}
              y={kalamY}
              pose="front"
              lookX={isHabulSlip || isHushing ? -3 : 3}
              headTilt={isHushing ? -4 : 14}
              bodyLean={isHushing ? -4 : 10}
              gesture={isHushing ? "holdHandLeft" : isHabulSlip ? "handsOnHead" : "plead"}
              expression={isHabulSlip ? "shocked" : isHushing ? "angry" : "gentle"}
              mouthOpen={kalamMouth}
            />

            <BarekCharacter
              x={1225}
              y={barekY}
              pose="front"
              bodyLean={10}
              lookX={-3}
              fanInHand={true}
              gesture="comfortReach"
              expression="neutral"
            />
            <MatobborCharacter
              x={1430}
              y={matobborY}
              pose="kneel"
              paanStain={true}
              lookX={-3}
              expression="neutral"
              gesture="idle"
              showShadow={false}
            />
            <BrassPaanBoxProp x={1305} y={634} scale={0.9} />
            <HookahProp x={1535} y={PLINTH_Y} scale={0.88} flipX={false} smoking={true} />
            <BrassSpittoonProp x={1195} y={GROUND_Y} scale={0.95} />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef3c7" />
        <CinematicVignette strength={0.22} />
      </AbsoluteFill>
    );
  }

  // S49–S53 (202.11s – 225.92s): Matobbor puffs up ("তিন পুরুষ!"), Kalam flatters & Barek chimes in ("পুরা হাইকোর্ট!")
  if (globalSec < SHOT_TIMES.S53.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S49.startSec),
        endSec: toLocalSec(SHOT_TIMES.S49.endSec),
        fromZoom: 1.60,
        toZoom: 1.74,
        focusX: 1410,
        focusY: 470,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S50.startSec),
        endSec: toLocalSec(SHOT_TIMES.S50.endSec),
        fromZoom: 1.74,
        toZoom: 1.88,
        focusX: 1420,
        focusY: 465,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S51.startSec),
        endSec: toLocalSec(SHOT_TIMES.S51.endSec),
        fromZoom: 1.54,
        toZoom: 1.64,
        focusX: 505,
        focusY: 470,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S52.startSec),
        endSec: toLocalSec(SHOT_TIMES.S52.endSec),
        fromZoom: 1.26,
        toZoom: 1.36,
        focusX: 980,
        focusY: 485,
      },
      {
        startSec: toLocalSec(SHOT_TIMES.S53.startSec),
        endSec: toLocalSec(SHOT_TIMES.S53.endSec),
        fromZoom: 1.56,
        toZoom: 1.68,
        focusX: 1320,
        focusY: 475,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const inKalamPraise =
      globalSec >= SHOT_TIMES.S51.startSec && globalSec < SHOT_TIMES.S53.startSec;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MatobborCourtyardBackdrop highNoon={false} showBoundaryChalk={true} showPortraitAndGun={false} />
            <AmbientSceneLayer {...ambientPreset} cameraZoom={zoom} fps={FPS} />

            <HabulCharacter
              x={402}
              y={habulY}
              pose="front"
              muddy={true}
              barefoot={true}
              lookX={3}
              headTilt={6}
              expression="neutral"
              gesture="idle"
            />
            <KalamCharacter
              x={540}
              y={kalamY}
              pose="front"
              lookX={3}
              headTilt={inKalamPraise ? 8 : 6}
              bodyLean={inKalamPraise ? 6 : 4}
              expression="relieved"
              gesture={inKalamPraise ? "comfortReach" : "plead"}
              mouthOpen={kalamMouth}
            />

            <BarekCharacter
              x={1225}
              y={barekY}
              pose="front"
              bodyLean={10}
              lookX={3}
              fanInHand={true}
              gesture="comfortReach"
              expression="relieved"
              mouthOpen={barekMouth}
            />
            <MatobborCharacter
              x={1430}
              y={matobborY}
              pose="kneel"
              paanStain={true}
              lookX={-3}
              headTilt={-8}
              expression="relieved"
              gesture={globalSec < SHOT_TIMES.S50.startSec ? "waveOff" : "handOnHeart"}
              mouthOpen={matobborMouth}
              showShadow={false}
            />
            <BrassPaanBoxProp x={1305} y={634} scale={0.9} />
            <HookahProp x={1535} y={PLINTH_Y} scale={0.88} flipX={false} smoking={true} />
            <BrassSpittoonProp x={1195} y={GROUND_Y} scale={0.95} />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef3c7" />
        <CinematicVignette strength={0.22} />
      </AbsoluteFill>
    );
  }

  // S54–S55 (225.92s – 233.43s): Conspiratorial push-in on Kalam dropping "তমিজ শিকদারে লইয়া..."
  const shots: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S54.startSec),
      endSec: toLocalSec(SHOT_TIMES.S54.endSec),
      fromZoom: 1.64,
      toZoom: 1.76,
      focusX: 528,
      focusY: 462,
    },
    {
      startSec: toLocalSec(SHOT_TIMES.S55.startSec),
      endSec: toLocalSec(SHOT_TIMES.S55.endSec),
      fromZoom: 1.78,
      toZoom: 1.92,
      focusX: 540,
      focusY: 452,
    },
  ];
  const zoom = computeActiveZoom(shots, localSec);
  const isTightest = globalSec >= SHOT_TIMES.S55.startSec;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <MatobborCourtyardBackdrop highNoon={false} showBoundaryChalk={true} showPortraitAndGun={false} />
          <AmbientSceneLayer {...ambientPreset} cameraZoom={zoom} fps={FPS} />

          <HabulCharacter
            x={402}
            y={habulY}
            pose="front"
            muddy={true}
            barefoot={true}
            lookX={3}
            expression="shocked"
            gesture="idle"
          />
          <KalamCharacter
            x={540}
            y={kalamY}
            pose="front"
            lookX={3}
            headTilt={isTightest ? -8 : -6}
            bodyLean={isTightest ? 12 : 10}
            expression="gentle"
            gesture={isTightest ? "handOnHeart" : "comfortReach"}
            mouthOpen={kalamMouth}
          />
        </svg>
      </CameraShotRig>
      <DustMotes count={12} color="#fef3c7" />
      <CinematicVignette strength={0.26} />
    </AbsoluteFill>
  );
};
