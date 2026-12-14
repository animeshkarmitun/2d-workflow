import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DesertConstructionBackdrop,
  PROJECT10_AMBIENT_MAP,
} from "../components/Backdrops";
import { KaderCharacter, SumonCharacter, groundYFor } from "../components/Cast";
import {
  CrackedPhoneProp,
  RebarCageProp,
  TiffinBoxProp,
  TitleCardOverlay,
  WaterBottleProp,
} from "../components/StoryProps";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const s1Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s1Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s1Start).toFixed(3)),
  ...extra,
});

const REBAR_IMPACT_SEC = 29.85;
const REBAR_IMPACT_FRAME = Math.round(REBAR_IMPACT_SEC * FPS);

const SCENE1_SHOTS: CameraShot[] = [
  s1Shot("S01", { fromZoom: 1.0, toZoom: 1.08, focusX: 780, focusY: 480 }),
  s1Shot("S02", {
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 540,
    focusY: 470,
    handheldIntensity: 1.3,
  }),
  s1Shot("S03", {
    fromZoom: 1.88,
    toZoom: 1.96,
    focusX: 655,
    focusY: 425,
    handheldIntensity: 1.0,
  }),
  s1Shot("S04", { fromZoom: 1.05, toZoom: 1.12, focusX: 1120, focusY: 480 }),
  s1Shot("S05", { fromZoom: 1.62, toZoom: 1.74, focusX: 1545, focusY: 445 }),
  s1Shot("S06", { fromZoom: 1.45, toZoom: 1.52, focusX: 1160, focusY: 475 }),
  s1Shot("S07", {
    fromZoom: 1.56,
    toZoom: 1.48,
    focusX: 930,
    focusY: 540,
    shakeEvents: [
      { startFrame: REBAR_IMPACT_FRAME, durationFrames: 11, intensity: 10 },
    ],
  }),
  s1Shot("S08", { fromZoom: 1.46, toZoom: 1.58, focusX: 1310, focusY: 485 }),
  s1Shot("S09", { fromZoom: 1.86, toZoom: 1.96, focusX: 1365, focusY: 490 }),
  s1Shot("S10", { fromZoom: 1.48, toZoom: 1.56, focusX: 1390, focusY: 475 }),
  s1Shot("S11", { fromZoom: 1.86, toZoom: 1.94, focusX: 1225, focusY: 440 }),
  s1Shot("S12", { fromZoom: 1.72, toZoom: 1.82, focusX: 1545, focusY: 440 }),
  s1Shot("S13", { fromZoom: 1.48, toZoom: 1.56, focusX: 1385, focusY: 475 }),
  s1Shot("S14", { fromZoom: 1.55, toZoom: 1.64, focusX: 1390, focusY: 510 }),
  s1Shot("S15", { fromZoom: 1.78, toZoom: 1.86, focusX: 1545, focusY: 440 }),
  s1Shot("S16", { fromZoom: 1.46, toZoom: 1.54, focusX: 1385, focusY: 475 }),
  s1Shot("S17", { fromZoom: 1.84, toZoom: 1.92, focusX: 1545, focusY: 440 }),
  s1Shot("S18", { fromZoom: 1.88, toZoom: 1.98, focusX: 1220, focusY: 435 }),
  s1Shot("S19", { fromZoom: 1.5, toZoom: 1.58, focusX: 1385, focusY: 475 }),
  s1Shot("S20", { fromZoom: 1.78, toZoom: 1.88, focusX: 1255, focusY: 525 }),
  s1Shot("S21", { fromZoom: 1.86, toZoom: 1.94, focusX: 1220, focusY: 435 }),
  s1Shot("S22", { fromZoom: 1.48, toZoom: 1.56, focusX: 1385, focusY: 475 }),
  s1Shot("S23", { fromZoom: 1.88, toZoom: 1.96, focusX: 1220, focusY: 438 }),
  s1Shot("S24", { fromZoom: 1.82, toZoom: 1.92, focusX: 1545, focusY: 440 }),
  s1Shot("S25", { fromZoom: 1.5, toZoom: 1.58, focusX: 1385, focusY: 475 }),
  s1Shot("S26", { fromZoom: 1.86, toZoom: 1.95, focusX: 1220, focusY: 438 }),
  s1Shot("S27", { fromZoom: 1.5, toZoom: 1.56, focusX: 1385, focusY: 475 }),
  s1Shot("S28", { fromZoom: 1.82, toZoom: 1.9, focusX: 1545, focusY: 442 }),
  s1Shot("S29", { fromZoom: 1.48, toZoom: 1.56, focusX: 1385, focusY: 475 }),
  s1Shot("S30", { fromZoom: 1.12, toZoom: 1.04, focusX: 1320, focusY: 480 }),
];

function getActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s1Start + localSec;
  const currentZoom = getActiveZoom(SCENE1_SHOTS, localSec);

  const sumonMouth = getCharacterMouth("sumon", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);

  const isCarryPhase = localSec < 29.5;
  const isDropRestPhase = localSec >= 29.5 && localSec < 41.0;
  const isShadeMealPhase = localSec >= 41.0 && localSec < 78.5;
  const isPhoneStressPhase = localSec >= 78.5;

  // Carry walk X: 420 -> 760 over 2..20s, then holds & pants while Kader calls
  const sumonCarryX = interpolate(localSec, [0, 20.5, 29.5], [420, 760, 820], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isWalkingCarry = localSec < 20.6;
  const carryWalkPhase = isWalkingCarry ? localSec * 5.2 : 0;

  // Drop & stagger into shade
  const dropAntic = computeAnticipation(frame, REBAR_IMPACT_FRAME, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const dropSquash = computeSquashStretch(
    frame,
    REBAR_IMPACT_FRAME + 6,
    FPS,
    0.15
  );
  const dropArcT = interpolate(
    localSec,
    [29.65, 30.18],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const rebarPos = isCarryPhase
    ? {
        x: sumonCarryX + 8,
        y: 506 + (isWalkingCarry ? Math.abs(Math.cos(carryWalkPhase)) * -3 : 0),
        rot: -4,
      }
    : localSec < 30.2
      ? {
          ...computeArcPosition(
            dropArcT,
            { x: 828, y: 506 },
            { x: 930, y: 690 },
            34
          ),
          rot: interpolate(dropArcT, [0, 1], [-4, 4]),
        }
      : { x: 930, y: 690, rot: 4 };

  const shadeWalkX = interpolate(localSec, [30.6, 33.8], [820, 1360], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isWalkingToShade =
    isDropRestPhase && localSec >= 30.6 && localSec < 33.8;
  const isKneelDrinking = isDropRestPhase && localSec >= 33.8;

  // Kader entrance / position
  const kaderX = localSec < 21.0 ? 1680 : localSec < 41.0 ? 1560 : 1550;
  const sumonMealX = 1220;

  // Follow-through lag on Sumon's head during rebar drop & phone reveal
  const phonePullFrame = Math.round(78.8 * FPS);
  const sumonFollowLag =
    isDropRestPhase
      ? computeFollowThrough(frame, REBAR_IMPACT_FRAME, FPS, {
          amplitude: 6,
        })
      : computeFollowThrough(frame, phonePullFrame, FPS, { amplitude: 4 });

  // Bottle drink tilt animation in seg 3 (34.0..41.0s)
  const drinkTilt = interpolate(
    localSec,
    [34.2, 35.4, 38.8, 40.5],
    [-8, -36, -40, -16],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const sumonStandY = groundYFor("sumon", 695);
  const kaderStandY = groundYFor("kader", 695);

  return (
    <AbsoluteFill style={{ backgroundColor: "#fde68a" }}>
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <DesertConstructionBackdrop />

          {/* Ambient birds & dry wind leaves (auto-suppressed on close-ups) */}
          <AmbientSceneLayer
            {...PROJECT10_AMBIENT_MAP.scene1}
            scatterAtFrames={[REBAR_IMPACT_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Rebar cage resting on floor after 30.2s */}
          {!isCarryPhase && localSec >= 30.2 && (
            <RebarCageProp
              x={rebarPos.x}
              y={rebarPos.y}
              rot={rebarPos.rot}
              scale={1.04}
            />
          )}

          {/* Phase 1: Sumon carrying rebar left-to-right (0..29.5s) */}
          {isCarryPhase && (
            <g>
              <SumonCharacter
                x={sumonCarryX}
                y={sumonStandY}
                variant="workVest"
                tiredEyes={true}
                pose={isWalkingCarry ? "sideWalk" : "front"}
                walkPhase={carryWalkPhase}
                lookX={3}
                bodyLean={isWalkingCarry ? 4 : 6}
                headTilt={isWalkingCarry ? 4 : 7}
                expression="sad"
                gesture={isWalkingCarry ? "idle" : "plead"}
                sweatDrop={true}
                mouthOpen={sumonMouth}
              />
              <RebarCageProp
                x={rebarPos.x}
                y={rebarPos.y}
                rot={rebarPos.rot}
                scale={1.04}
                showShadow={false}
              />
              {localSec >= 20.5 && (
                <KaderCharacter
                  x={kaderX}
                  y={kaderStandY}
                  variant="workVest"
                  flip={true}
                  lookX={-3}
                  expression={localSec < 29.1 ? "angry" : "neutral"}
                  gesture={localSec < 29.1 ? "comfortReach" : "idle"}
                  bodyLean={-4}
                  mouthOpen={kaderMouth}
                />
              )}
            </g>
          )}

          {/* Phase 2: Rebar drop, stagger into shade, hot water bottle (29.5..41.0s) */}
          {isDropRestPhase && (
            <g>
              <SumonCharacter
                x={shadeWalkX}
                y={sumonStandY}
                variant="workVest"
                tiredEyes={true}
                pose={
                  isWalkingToShade
                    ? "sideWalk"
                    : isKneelDrinking
                      ? "kneel"
                      : "front"
                }
                walkPhase={isWalkingToShade ? localSec * 5.0 : 0}
                lookX={isKneelDrinking ? -2 : 3}
                expression={isKneelDrinking ? "sad" : "scared"}
                gesture={isKneelDrinking ? "handOnHeart" : "idle"}
                bodyLean={isKneelDrinking ? 5 : 2}
                headTilt={isKneelDrinking ? 6 : 0}
                sweatDrop={true}
                squashX={
                  localSec < 30.6
                    ? dropAntic.squashX * dropSquash.scaleX
                    : 1
                }
                squashY={
                  localSec < 30.6
                    ? dropAntic.squashY * dropSquash.scaleY
                    : 1
                }
                followThroughLag={sumonFollowLag}
                mouthOpen={sumonMouth}
              />
              {localSec < 30.2 && (
                <RebarCageProp
                  x={rebarPos.x}
                  y={rebarPos.y}
                  rot={rebarPos.rot}
                  scale={1.04}
                  showShadow={false}
                />
              )}
              {isKneelDrinking && (
                <WaterBottleProp
                  x={1386}
                  y={566}
                  rot={drinkTilt}
                  scale={1.02}
                  hotSteam={true}
                />
              )}
              <KaderCharacter
                x={kaderX}
                y={kaderStandY}
                variant="workVest"
                flip={true}
                lookX={-3}
                expression="gentle"
                gesture={localSec > 35.5 ? "comfortReach" : "idle"}
                bodyLean={-3}
                mouthOpen={kaderMouth}
              />
            </g>
          )}

          {/* Phase 3: Shading lunch & TiffinBox sharing (41.0..78.5s) */}
          {isShadeMealPhase && (
            <g>
              <TiffinBoxProp
                x={1385}
                y={695}
                open={localSec >= 56.2}
                scale={1.12}
              />
              <WaterBottleProp
                x={1145}
                y={695}
                rot={8}
                scale={0.95}
                hotSteam={true}
                showShadow={true}
              />
              <SumonCharacter
                x={sumonMealX}
                y={sumonStandY}
                variant="workVest"
                tiredEyes={true}
                lookX={3}
                expression={localSec < 63.0 ? "sad" : "crying"}
                gesture={
                  localSec < 48.5
                    ? "handOnHeart"
                    : localSec < 63.0
                      ? "idle"
                      : "plead"
                }
                bodyLean={localSec < 48.5 ? 3 : 5}
                headTilt={localSec >= 63.0 ? 8 : 4}
                sweatDrop={localSec < 62.0}
                tears={localSec >= 67.0}
                mouthOpen={sumonMouth}
              />
              <KaderCharacter
                x={kaderX}
                y={kaderStandY}
                variant="workVest"
                flip={true}
                lookX={-3}
                expression={localSec < 56.0 ? "gentle" : "sad"}
                gesture={
                  localSec >= 48.5 && localSec < 56.0
                    ? "comfortReach"
                    : localSec >= 63.2
                      ? "handOnHeart"
                      : "idle"
                }
                bodyLean={-4}
                headTilt={localSec >= 63.2 ? -4 : 0}
                mouthOpen={kaderMouth}
              />
            </g>
          )}

          {/* Phase 4: Cracked phone & bike demand stress (78.5..116.35s) */}
          {isPhoneStressPhase && (
            <g>
              <TiffinBoxProp x={1385} y={695} open={true} scale={1.12} />
              <SumonCharacter
                x={sumonMealX}
                y={sumonStandY}
                variant="workVest"
                tiredEyes={true}
                lookX={3}
                expression={
                  localSec >= 84.0 && localSec < 108.5 ? "crying" : "sad"
                }
                gesture={
                  localSec < 84.0
                    ? "comfortReach"
                    : localSec < 95.2
                      ? "plead"
                      : localSec < 108.5
                        ? "handOnHeart"
                        : "comfortReach"
                }
                bodyLean={4}
                headTilt={localSec >= 95.0 ? 7 : 3}
                tears={localSec >= 84.5}
                followThroughLag={sumonFollowLag}
                mouthOpen={sumonMouth}
              />
              <CrackedPhoneProp
                x={
                  localSec < 84.0 || localSec >= 108.5
                    ? sumonMealX + 104
                    : sumonMealX + 24
                }
                y={544}
                rot={-10}
                scale={1.2}
                screenOn={true}
              />
              <KaderCharacter
                x={kaderX}
                y={kaderStandY}
                variant="workVest"
                flip={true}
                lookX={-3}
                expression={
                  localSec >= 94.8 && localSec < 102.0
                    ? "shocked"
                    : localSec >= 108.5
                      ? "gentle"
                      : "sad"
                }
                gesture={
                  localSec >= 95.0 && localSec < 101.6
                    ? "waveOff"
                    : localSec >= 108.2
                      ? "comfortReach"
                      : "idle"
                }
                bodyLean={localSec >= 95.0 && localSec < 101.6 ? -6 : -3}
                mouthOpen={kaderMouth}
              />
            </g>
          )}
        </svg>

        <SpeedLines
          startFrame={REBAR_IMPACT_FRAME}
          durationFrames={6}
          direction="radial"
          color="#fef08a"
          opacity={0.68}
        />
        <DustMotes count={26} color="#fef3c7" />
      </CameraShotRig>

      <CinematicVignette strength={0.2} />
      <TitleCardOverlay fadeOutStartFrame={72} fadeOutEndFrame={94} />
    </AbsoluteFill>
  );
};
