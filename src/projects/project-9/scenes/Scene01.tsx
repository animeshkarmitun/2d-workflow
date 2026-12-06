import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BicycleProp,
  FazluCharacter,
  RohmatCharacter,
  SpadeProp,
  SujonCharacter,
  VillagerCharacter,
  groundYFor,
} from "../components/Cast";
import {
  CanalBundBackdrop,
  PROJECT9_AMBIENT_MAP,
  PROJECT9_COORDINATES,
} from "../components/Backdrops";
import {
  FPS,
  SCENE_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
} from "../storyData";
import { buildSceneShots, computeActiveZoom, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s1Start;
const SCENE_END = SCENE_TIMES.s1End;
const GROUND_Y = PROJECT9_COORDINATES.groundY;
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const OpeningTitleBanner: React.FC<{ localSec: number }> = ({ localSec }) => {
  const frame = useCurrentFrame();
  if (localSec >= 3.4) return null;

  const pop = spring({
    frame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(localSec, [2.6, 3.35], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(pop, [0, 1], [0.82, 1]);

  return (
    <div
      style={{
        position: "absolute",
        top: 46,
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
          padding: "14px 52px 12px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.9)",
          border: "3.5px solid #fbbf24",
          boxShadow: "0 16px 36px rgba(2, 6, 23, 0.58)",
          textAlign: "center",
          transform: `scale(${scale})`,
          opacity: Math.min(1, pop) * fadeOut,
        }}
      >
        <div
          style={{
            color: "#fef08a",
            fontSize: 44,
            fontWeight: 700,
            fontFamily: FONT_STACK,
            lineHeight: 1.15,
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            color: "#fde68a",
            fontSize: 18,
            fontWeight: 600,
            fontFamily: FONT_STACK,
            letterSpacing: "0.08em",
            opacity: 0.9,
          }}
        >
          {STORY_SUBTITLE}
        </div>
      </div>
    </div>
  );
};

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const fazluMouth = getCharacterMouth("fazlu", globalSec);
  const sujonMouth = getCharacterMouth("sujon", globalSec);
  const rohmatMouth = getCharacterMouth("rohmat", globalSec);
  const villagerMouth = getCharacterMouth("villager", globalSec);

  const fazluY = groundYFor("fazlu", GROUND_Y);
  const sujonY = groundYFor("sujon", GROUND_Y);
  const rohmatY = groundYFor("rohmat", GROUND_Y);
  const villagerY = groundYFor("villager", GROUND_Y - 14, 0.9);

  // Key dramatic beats aligned to GLOBAL_VOICE_SEGMENTS & TIMED_SFX_CUES
  const waterBurstSec = seg(1).startSec + 1.2;
  const sujonEnterSec = seg(5).startSec;
  const skidStopSec = seg(5).startSec + 1.35;
  const drumHitSec = seg(8).endSec - 0.05;
  const birdScatterSec = seg(9).startSec + 0.25;
  const grabSpadeSec = seg(12).startSec;
  const slamSpadeSec = seg(14).startSec + 1.35;
  const stormOffSec = seg(14).startSec + 2.45;

  const waterBurstFrame = toLocalFrame(waterBurstSec);
  const skidFrame = toLocalFrame(skidStopSec);
  const drumHitFrame = toLocalFrame(drumHitSec);
  const birdScatterFrame = toLocalFrame(birdScatterSec);
  const slamFrame = toLocalFrame(slamSpadeSec);

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        // S01..S02 (seg 0): Wide Sonapur morning canal -> medium Fazlu lounging by bamboo post
        if (midSec < seg(1).startSec) {
          return idx === 0
            ? { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 485 }
            : { fromZoom: 1.46, toZoom: 1.56, focusX: 540, focusY: 465 };
        }
        // Seg 1: Water gushing through breached bund into Rohmat's paddy seedbed
        if (midSec < seg(2).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.48, toZoom: 1.62, focusX: 1260, focusY: 540 }
            : { fromZoom: 1.54, toZoom: 1.66, focusX: 1440, focusY: 515 };
        }
        // Seg 2: Rohmat panicking over flooded seedlings
        if (midSec < seg(3).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.72,
                toZoom: 1.86,
                focusX: 1410,
                focusY: 465,
                handheldIntensity: 0.45,
              }
            : { fromZoom: 1.48, toZoom: 1.58, focusX: 1240, focusY: 500 };
        }
        // Seg 3: Fazlu scoffing casually while puffing biri
        if (midSec < seg(4).startSec) {
          return { fromZoom: 1.62, toZoom: 1.74, focusX: 525, focusY: 455 };
        }
        // Seg 4: Rohmat protesting knee-deep water
        if (midSec < sujonEnterSec) {
          return { fromZoom: 1.76, toZoom: 1.88, focusX: 1410, focusY: 465 };
        }
        // Seg 5: Sujon skidding in on bicycle with dust & anger
        if (midSec < seg(6).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.18,
                toZoom: 1.32,
                focusX: 1120,
                focusY: 495,
                handheldIntensity: 0.65,
                shakeEvents: [
                  { startFrame: skidFrame, durationFrames: 12, intensity: 11 },
                ],
              }
            : { fromZoom: 1.68, toZoom: 1.82, focusX: 915, focusY: 455 };
        }
        // Seg 6: Sujon yelling aggressively ("চোখ কি মাথায় উঠছে?!")
        if (midSec < seg(7).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.88,
                toZoom: 1.98,
                focusX: 905,
                focusY: 450,
                handheldIntensity: 0.4,
              }
            : { fromZoom: 1.48, toZoom: 1.58, focusX: 705, focusY: 470 };
        }
        // Seg 7: Fazlu snapping back ("অ্যাই ছোঁড়া...")
        if (midSec < seg(8).startSec) {
          return { fromZoom: 1.84, toZoom: 1.94, focusX: 505, focusY: 445 };
        }
        // Seg 8: Sujon hurling "অপদার্থ চাষী" insult + comic drum hit
        if (midSec < seg(9).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.52, toZoom: 1.64, focusX: 710, focusY: 465 }
            : {
                fromZoom: 1.9,
                toZoom: 2.02,
                focusX: 905,
                focusY: 450,
                shakeEvents: [
                  { startFrame: drumHitFrame, durationFrames: 10, intensity: 10 },
                ],
              };
        }
        // Seg 9: Tight close-up on Fazlu's stunned hurt face + villagers watching
        if (midSec < seg(10).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.92,
                toZoom: 2.04,
                focusX: 505,
                focusY: 440,
                shakeEvents: [
                  { startFrame: birdScatterFrame, durationFrames: 8, intensity: 6 },
                ],
              }
            : { fromZoom: 1.45, toZoom: 1.55, focusX: 540, focusY: 475 };
        }
        // Segs 10..11: Villagers murmuring in dismay
        if (midSec < seg(12).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.56, toZoom: 1.66, focusX: 310, focusY: 465 }
            : { fromZoom: 1.52, toZoom: 1.62, focusX: 675, focusY: 465 };
        }
        // Segs 12..13: Fazlu trembling with rage, grabbing spade & disowning canal
        if (midSec < seg(14).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.0,
                toZoom: 1.04,
                focusX: 960,
                focusY: 485,
                handheldIntensity: 0.35,
              }
            : {
                fromZoom: 1.48,
                toZoom: 1.58,
                focusX: 660,
                focusY: 470,
                handheldIntensity: 0.45,
              };
        }
        // Seg 14: Spade slam into mud + Fazlu storming off left + Sujon holding head
        return idx % 2 === 0
          ? {
              fromZoom: 1.52,
              toZoom: 1.66,
              focusX: 540,
              focusY: 505,
              handheldIntensity: 0.6,
              shakeEvents: [
                { startFrame: slamFrame, durationFrames: 14, intensity: 14 },
              ],
            }
          : { fromZoom: 1.44, toZoom: 1.56, focusX: 980, focusY: 485 };
      }),
    [birdScatterFrame, drumHitFrame, skidFrame, slamFrame, sujonEnterSec]
  );

  const activeZoom = computeActiveZoom(shots, localSec);

  // Mutually exclusive phases for Fazlu's spade & storm-off
  const isGrabbingSpade =
    globalSec >= grabSpadeSec && globalSec < slamSpadeSec;
  const isPostSlam = globalSec >= slamSpadeSec;
  const isStormingOff = globalSec >= stormOffSec;

  const slamAntic = computeAnticipation(frame, slamFrame, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const slamSquash = computeSquashStretch(frame, slamFrame, FPS, 0.16);
  const fazluFollow = computeFollowThrough(frame, slamFrame, FPS, {
    delayFrames: 3,
    amplitude: 5,
  });

  const stormWalkT = interpolate(
    globalSec,
    [stormOffSec, SCENE_END],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fazluX = isStormingOff
    ? interpolate(stormWalkT, [0, 1], [500, -140])
    : 500;

  // Sujon bicycle ride-in -> dismount
  const sujonHasEntered = globalSec >= sujonEnterSec;
  const sujonRidePhase =
    globalSec >= sujonEnterSec && globalSec < skidStopSec + 0.35;
  const bikeMoveT = interpolate(
    globalSec,
    [sujonEnterSec, skidStopSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const bikeX = interpolate(bikeMoveT, [0, 1], [1860, 1025]);
  const bikeRot =
    sujonRidePhase && bikeMoveT > 0.72 && bikeMoveT < 1
      ? interpolate(bikeMoveT, [0.72, 0.88, 1], [0, -6, 0])
      : 0;
  const sujonSkidSquash = computeSquashStretch(frame, skidFrame, FPS, 0.14);
  const sujonX = sujonRidePhase ? bikeX - 18 : 905;

  // Villagers gather once Sujon starts yelling
  const villagersPresent = globalSec >= seg(8).startSec;
  const villagerFade = interpolate(
    globalSec,
    [seg(8).startSec, seg(8).startSec + 0.6],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Rohmat reaction squash when breach bursts
  const rohmatStartle = computeSquashStretch(
    frame,
    waterBurstFrame + 8,
    FPS,
    0.12
  );
  const rohmatPanicking =
    globalSec >= waterBurstSec + 0.4 && globalSec < seg(6).startSec;

  const fazluAngryPeak = globalSec >= seg(7).startSec && !isStormingOff;
  const fazluInsultHit = globalSec >= seg(8).endSec && !isStormingOff;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <CanalBundBackdrop
            timeOfDay="morning"
            bundState="breached"
            waterBurstFrame={waterBurstFrame}
          />

          <AmbientSceneLayer
            {...PROJECT9_AMBIENT_MAP.scene1}
            scatterAtFrames={[drumHitFrame, birdScatterFrame]}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Gathering Villagers on Bund (Segs 8..14) — non-identical acting */}
          {villagersPresent && (
            <g opacity={villagerFade}>
              <VillagerCharacter
                variant={0}
                x={195}
                y={villagerY}
                scale={0.9}
                lookX={3}
                expression={
                  globalSec >= seg(9).startSec ? "shocked" : "neutral"
                }
                gesture={
                  globalSec >= seg(10).startSec && globalSec < seg(12).startSec
                    ? "coverFace"
                    : "idle"
                }
                mouthOpen={
                  globalSec >= seg(10).startSec && globalSec < seg(11).startSec
                    ? villagerMouth
                    : 0
                }
                bodyLean={2}
              />
              <VillagerCharacter
                variant={1}
                x={320}
                y={villagerY}
                scale={0.9}
                lookX={3}
                expression={globalSec >= seg(10).startSec ? "sad" : "neutral"}
                gesture={
                  globalSec >= seg(10).startSec ? "handOnHeart" : "idle"
                }
                bodyLean={-2}
              />
              <VillagerCharacter
                variant={2}
                x={755}
                y={villagerY}
                scale={0.9}
                lookX={-3}
                expression={globalSec >= seg(11).startSec ? "sad" : "neutral"}
                gesture={
                  globalSec >= seg(11).startSec && globalSec < seg(13).startSec
                    ? "plead"
                    : "idle"
                }
                mouthOpen={
                  globalSec >= seg(11).startSec && globalSec < seg(12).startSec
                    ? villagerMouth
                    : 0
                }
                headTilt={globalSec >= seg(11).startSec ? 6 : 0}
              />
            </g>
          )}

          {/* Rohmat Farmer by Flooded Seedbed (Screen Right, lookX = -3) */}
          <RohmatCharacter
            x={1405}
            y={rohmatY}
            pose={
              globalSec < waterBurstSec + 0.3
                ? "kneel"
                : isPostSlam
                  ? "kneel"
                  : "front"
            }
            lookX={-3}
            expression={
              rohmatPanicking
                ? "scared"
                : globalSec >= seg(6).startSec
                  ? "sad"
                  : "neutral"
            }
            gesture={
              rohmatPanicking
                ? globalSec >= seg(4).startSec
                  ? "plead"
                  : "armsOutPanic"
                : isPostSlam
                  ? "plead"
                  : "idle"
            }
            tremble={rohmatPanicking}
            sweatDrop={rohmatPanicking}
            squashX={rohmatStartle.scaleX}
            squashY={rohmatStartle.scaleY}
            mouthOpen={rohmatMouth}
          />

          {/* Planted Spade left in mud after Fazlu slams it */}
          {isPostSlam && (
            <SpadeProp
              x={565}
              y={GROUND_Y - 8}
              scale={0.98}
              rot={12}
              muddy={true}
              showShadow={true}
            />
          )}

          {/* Fazlu Leaning by Bamboo Post (x = 500, lookX = 3) -> Slams Spade -> Storms Off */}
          <FazluCharacter
            x={fazluX}
            y={fazluY}
            pose={isStormingOff ? "sideWalk" : "front"}
            flip={isStormingOff}
            walkPhase={isStormingOff ? frame * 0.42 : 0}
            lookX={3}
            biri={!fazluInsultHit && !isGrabbingSpade && !isPostSlam}
            spade={
              isGrabbingSpade
                ? "held"
                : isPostSlam
                  ? false
                  : "planted"
            }
            expression={
              fazluAngryPeak
                ? "angry"
                : globalSec >= seg(6).startSec
                  ? "shocked"
                  : globalSec >= seg(3).startSec
                    ? "relieved"
                    : "neutral"
            }
            gesture={
              slamAntic.phase === "windup"
                ? "waveOff"
                : isGrabbingSpade
                  ? globalSec >= seg(13).startSec
                    ? "armsOutPanic"
                    : "waveOff"
                  : globalSec >= seg(7).startSec && globalSec < seg(8).startSec
                    ? "waveOff"
                    : globalSec >= seg(3).startSec && globalSec < seg(4).startSec
                      ? "waveOff"
                      : "idle"
            }
            pointingRight={
              (globalSec >= seg(7).startSec && globalSec < seg(8).startSec) ||
              (globalSec >= seg(12).startSec && globalSec < seg(13).startSec)
            }
            tremble={
              (globalSec >= seg(9).startSec && globalSec < seg(14).startSec) ||
              slamAntic.phase === "windup"
            }
            headTilt={
              fazluInsultHit && globalSec < seg(12).startSec
                ? -4 + fazluFollow
                : 0
            }
            bodyLean={
              slamAntic.phase === "windup"
                ? -9
                : globalSec < seg(5).startSec
                  ? 4
                  : fazluAngryPeak
                    ? 5
                    : 0
            }
            squashX={
              slamAntic.phase === "windup"
                ? slamAntic.squashX
                : slamSquash.scaleX
            }
            squashY={
              slamAntic.phase === "windup"
                ? slamAntic.squashY
                : slamSquash.scaleY
            }
            followThroughLag={fazluFollow}
            mouthOpen={fazluMouth}
          />

          {/* Parked/Skidding Bicycle + Sujon (Screen Right, lookX = -3) */}
          {sujonHasEntered && (
            <g>
              <BicycleProp
                x={sujonRidePhase ? bikeX : 1030}
                y={GROUND_Y}
                scale={0.96}
                rot={bikeRot}
                flip={true}
                wheelSpinDeg={
                  sujonRidePhase ? (1 - bikeMoveT) * -720 : 0
                }
              />
              <SujonCharacter
                x={sujonX}
                y={sujonY}
                pose={sujonRidePhase ? "sideRun" : "front"}
                flip={sujonRidePhase}
                walkPhase={sujonRidePhase ? frame * 0.46 : 0}
                lookX={-3}
                expression={
                  isStormingOff
                    ? "scared"
                    : globalSec >= seg(6).startSec
                      ? "angry"
                      : "angry"
                }
                gesture={
                  isStormingOff
                    ? "handsOnHead"
                    : globalSec >= seg(8).startSec && globalSec < seg(9).startSec
                      ? "waveOff"
                      : globalSec >= seg(6).startSec &&
                          globalSec < seg(7).startSec
                        ? "armsOutPanic"
                        : "idle"
                }
                sweatDrop={isStormingOff}
                squashX={sujonSkidSquash.scaleX}
                squashY={sujonSkidSquash.scaleY}
                bodyLean={isStormingOff ? 4 : -4}
                mouthOpen={sujonMouth}
              />
            </g>
          )}
        </svg>

        {/* Fast Action SpeedLines on Bicycle Skid, Drum Hit, and Spade Slam */}
        <SpeedLines
          startFrame={toLocalFrame(sujonEnterSec + 0.4)}
          durationFrames={8}
          direction="left"
          color="#fef3c7"
          opacity={0.72}
        />
        <SpeedLines
          startFrame={drumHitFrame}
          durationFrames={5}
          direction="radial"
          color="#fde047"
          opacity={0.75}
        />
        <SpeedLines
          startFrame={slamFrame}
          durationFrames={6}
          direction="radial"
          color="#fef08a"
          opacity={0.82}
        />

        <DustMotes count={14} color="rgba(254, 243, 199, 0.52)" />

        {fazluInsultHit && globalSec < seg(13).startSec && (
          <DramaticSpotlight
            xPct={32}
            yPct={44}
            color="rgba(239, 68, 68, 0.14)"
            darkness={0.44}
          />
        )}
      </CameraShotRig>

      <OpeningTitleBanner localSec={localSec} />
      <CinematicVignette
        strength={fazluInsultHit ? 0.42 : 0.22}
      />
    </AbsoluteFill>
  );
};
