import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  RainOverlay,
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
  PROJECT11_AMBIENT_MAP,
  PROJECT11_COORDINATES,
  ServiceBalconyBackdrop,
} from "../components/Backdrops";
import {
  ArifCharacter,
  RabeyaCharacter,
  SharminCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const OUTLINE = "#0f172a";

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s3Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s3Start).toFixed(3)),
  ...extra,
});

// Exact local timing anchors synced with seg 28 & seg 35 SFX cues
const BOTTLE_DROP_START_SEC = 25.08;
const BOTTLE_SHATTER_SEC = 25.58; // global ~264.35s (sfx-glass-bottle-shatter)
const BOTTLE_SHATTER_FRAME = Math.round(BOTTLE_SHATTER_SEC * FPS); // 614f

const TRUNK_THROW_START_SEC = 79.45;
const TRUNK_SLAM_SEC = 80.0; // global ~318.77s (sfx-trunk-thud-wet)
const TRUNK_SLAM_FRAME = Math.round(TRUNK_SLAM_SEC * FPS); // 1920f

const SCENE3_SHOTS: CameraShot[] = [
  // seg 26: Evening storm, cramped service balcony
  s3Shot("S57", {
    fromZoom: 1.0,
    toZoom: 1.08,
    focusX: 960,
    focusY: 495,
    handheldIntensity: 0.4,
  }),
  s3Shot("S58", { fromZoom: 1.46, toZoom: 1.56, focusX: 1360, focusY: 475 }),
  // seg 27: Broken washing machine, cartons, spiderwebs; Rabeya shivering
  s3Shot("S59", { fromZoom: 1.32, toZoom: 1.42, focusX: 620, focusY: 475 }),
  s3Shot("S60", { fromZoom: 1.85, toZoom: 1.96, focusX: 1350, focusY: 435 }),
  // seg 28: Cold gust triggers violent asthma cough & bottle slips from shaking hand
  s3Shot("S61", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 1350,
    focusY: 435,
    handheldIntensity: 1.2,
  }),
  s3Shot("S62", {
    fromZoom: 1.55,
    toZoom: 1.85,
    focusX: 1120,
    focusY: 540,
    shakeEvents: [
      { startFrame: BOTTLE_SHATTER_FRAME, durationFrames: 10, intensity: 8 },
    ],
  }),
  // seg 29: Shattered bottle insert & Sharmin + Arif storm onto balcony
  s3Shot("S63", {
    fromZoom: 1.85,
    toZoom: 1.96,
    focusX: 930,
    focusY: 585,
    shakeEvents: [
      { startFrame: BOTTLE_SHATTER_FRAME, durationFrames: 8, intensity: 6 },
    ],
  }),
  s3Shot("S64", {
    fromZoom: 1.12,
    toZoom: 1.24,
    focusX: 860,
    focusY: 485,
    handheldIntensity: 0.9,
  }),
  // seg 30: Furious Sharmin yells
  s3Shot("S65", {
    fromZoom: 1.85,
    toZoom: 1.98,
    focusX: 640,
    focusY: 440,
    handheldIntensity: 1.1,
  }),
  s3Shot("S66", { fromZoom: 1.48, toZoom: 1.56, focusX: 560, focusY: 465 }),
  // seg 31: Rabeya apologizes gently in tears
  s3Shot("S67", { fromZoom: 1.86, toZoom: 1.96, focusX: 1350, focusY: 438 }),
  s3Shot("S68", { fromZoom: 1.46, toZoom: 1.54, focusX: 1020, focusY: 475 }),
  // seg 32: Sharmin gives ultimatum
  s3Shot("S69", {
    fromZoom: 1.88,
    toZoom: 2.04,
    focusX: 640,
    focusY: 438,
    handheldIntensity: 1.2,
  }),
  s3Shot("S70", { fromZoom: 1.55, toZoom: 1.66, focusX: 550, focusY: 465 }),
  // seg 33: Arif stammers weakly
  s3Shot("S71", { fromZoom: 1.62, toZoom: 1.72, focusX: 465, focusY: 445 }),
  s3Shot("S72", { fromZoom: 1.86, toZoom: 1.94, focusX: 1350, focusY: 440 }),
  // seg 34: Sharmin snaps back harshly
  s3Shot("S73", {
    fromZoom: 1.9,
    toZoom: 2.02,
    focusX: 640,
    focusY: 438,
    handheldIntensity: 1.3,
  }),
  s3Shot("S74", { fromZoom: 1.5, toZoom: 1.6, focusX: 540, focusY: 465 }),
  // seg 35: Sharmin fetches & throws tin trunk + torn sarees onto wet floor
  s3Shot("S75", { fromZoom: 1.15, toZoom: 1.25, focusX: 680, focusY: 485 }),
  s3Shot("S76", {
    fromZoom: 1.55,
    toZoom: 1.72,
    focusX: 775,
    focusY: 545,
    shakeEvents: [
      { startFrame: TRUNK_SLAM_FRAME, durationFrames: 12, intensity: 12 },
    ],
  }),
  // seg 36: Rabeya speaks heartbrokenly
  s3Shot("S77", { fromZoom: 1.88, toZoom: 2.02, focusX: 1350, focusY: 438 }),
  s3Shot("S78", { fromZoom: 1.5, toZoom: 1.6, focusX: 560, focusY: 465 }),
  // seg 37: Rabeya gathers bundle & walks out slowly into rain
  s3Shot("S79", { fromZoom: 1.48, toZoom: 1.58, focusX: 1120, focusY: 500 }),
  s3Shot("S80", { fromZoom: 1.12, toZoom: 1.02, focusX: 900, focusY: 485 }),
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

const FallingMedicineBottle: React.FC<{
  x: number;
  y: number;
  rot: number;
}> = ({ x, y, rot }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot})`}>
    <rect
      x={-8}
      y={-18}
      width={16}
      height={28}
      rx={4}
      fill="#b45309"
      stroke={OUTLINE}
      strokeWidth={3}
    />
    <rect
      x={-4}
      y={-26}
      width={8}
      height={8}
      rx={2}
      fill="#f8fafc"
      stroke={OUTLINE}
      strokeWidth={2.4}
    />
    <rect x={-7} y={-8} width={14} height={11} fill="#fef3c7" />
  </g>
);

const TossedTrunkAirborne: React.FC<{
  x: number;
  y: number;
  rot: number;
}> = ({ x, y, rot }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot})`}>
    <rect
      x={-68}
      y={-52}
      width={136}
      height={54}
      rx={5}
      fill="#475569"
      stroke={OUTLINE}
      strokeWidth={4}
    />
    <rect
      x={-68}
      y={-52}
      width={136}
      height={16}
      rx={3}
      fill="#64748b"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    <rect
      x={-12}
      y={-40}
      width={24}
      height={12}
      rx={2}
      fill="#fbbf24"
      stroke={OUTLINE}
      strokeWidth={2.2}
    />
    <path
      d="M 28 -50 C 46 -64, 72 -58, 86 -40 C 66 -32, 38 -34, 28 -50 Z"
      fill="#e2e8f0"
      stroke={OUTLINE}
      strokeWidth={3}
    />
  </g>
);

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;
  const currentZoom = getActiveZoom(SCENE3_SHOTS, localSec);

  const rabeyaMouth = getCharacterMouth("rabeya", globalSec);
  const sharminMouth = getCharacterMouth("sharmin", globalSec);
  const arifMouth = getCharacterMouth("arif", globalSec);

  // Mutually exclusive sub-phases (no cross-fade bleed)
  const isAloneShiverPhase = localSec < 26.6;
  const isConfrontationPhase = localSec >= 26.6 && localSec < 91.15;
  const isDeparturePhase = localSec >= 91.15;

  const rabeyaStandY = groundYFor("rabeya", PROJECT11_COORDINATES.groundY);
  const sharminStandY = groundYFor("sharmin", PROJECT11_COORDINATES.groundY);
  const arifStandY = groundYFor("arif", PROJECT11_COORDINATES.groundY);

  // Medicine bottle parabolic drop (25.08s -> 25.58s)
  const isBottleAirborne =
    localSec >= BOTTLE_DROP_START_SEC && localSec < BOTTLE_SHATTER_SEC;
  const bottleDropT = interpolate(
    localSec,
    [BOTTLE_DROP_START_SEC, BOTTLE_SHATTER_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const bottleArcPos = computeArcPosition(
    bottleDropT,
    { x: 1320, y: 525 },
    { x: PROJECT11_COORDINATES.shatteredBottlePos.x, y: 710 },
    44
  );

  // Trunk & sarees throw physics (seg 35)
  const isTrunkAirborne =
    localSec >= TRUNK_THROW_START_SEC && localSec < TRUNK_SLAM_SEC;
  const trunkArcT = interpolate(
    localSec,
    [TRUNK_THROW_START_SEC, TRUNK_SLAM_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const trunkArcPos = computeArcPosition(
    trunkArcT,
    { x: 580, y: 520 },
    { x: PROJECT11_COORDINATES.tossedTrunkPos.x, y: 705 },
    68
  );
  const trunkAntic = computeAnticipation(frame, TRUNK_SLAM_FRAME - 10, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const trunkSquash = computeSquashStretch(
    frame,
    TRUNK_SLAM_FRAME - 6,
    FPS,
    0.13
  );

  // Rabeya follow-through on bottle shatter & trunk slam
  const rabeyaFollow =
    localSec < 40
      ? computeFollowThrough(frame, BOTTLE_SHATTER_FRAME, FPS, { amplitude: 5 })
      : computeFollowThrough(frame, TRUNK_SLAM_FRAME, FPS, { amplitude: 4 });

  // Sharmin entry (27.0 -> 30.2s) & trunk-fetch motion (75.0 -> 79.5s)
  const sharminX =
    localSec < 30.2
      ? interpolate(localSec, [27.0, 30.2], [110, 640], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : localSec >= 74.5 && localSec < 81.2
        ? interpolate(
            localSec,
            [74.5, 76.6, 78.6, 80.2],
            [640, 320, 560, 640],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : PROJECT11_COORDINATES.sharminBalconyPos.x;

  const sharminIsMoving =
    (localSec >= 27.0 && localSec < 30.2) ||
    (localSec >= 74.5 && localSec < 78.6);
  const sharminWalkingLeft = localSec >= 74.5 && localSec < 76.6;

  // Arif entry behind Sharmin (28.2 -> 31.8s)
  const arifX =
    localSec < 31.8
      ? interpolate(localSec, [28.2, 31.8], [-50, 465], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : PROJECT11_COORDINATES.arifBalconyPos.x;
  const arifIsMoving = localSec >= 28.2 && localSec < 31.8;

  // Departure phase (seg 37): Rabeya kneels to pick up bundle (91.15..94.4s), stands & exits left
  const isKneelingForBundle = localSec >= 91.15 && localSec < 94.35;
  const isWalkingOut = localSec >= 94.65;
  const rabeyaExitX = isWalkingOut
    ? interpolate(localSec, [94.65, 99.5], [1220, 140], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : localSec >= 91.15
      ? interpolate(localSec, [91.15, 92.6], [1350, 1220], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : PROJECT11_COORDINATES.rabeyaBalconyPos.x;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig shots={SCENE3_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <ServiceBalconyBackdrop
            shatteredBottle={localSec >= BOTTLE_SHATTER_SEC}
            tossedTrunk={localSec >= TRUNK_SLAM_SEC}
          />

          <AmbientSceneLayer
            {...PROJECT11_AMBIENT_MAP.scene3}
            scatterAtFrames={[BOTTLE_SHATTER_FRAME, TRUNK_SLAM_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Phase 1: Rabeya shivering alone by chowki, coughs & drops bottle (0..26.6s) */}
          {isAloneShiverPhase && (
            <g>
              <RabeyaCharacter
                x={PROJECT11_COORDINATES.rabeyaBalconyPos.x}
                y={rabeyaStandY}
                variant="worn"
                hasShawl={true}
                holdingBottle={localSec < BOTTLE_DROP_START_SEC}
                lookX={-3}
                expression={
                  localSec >= BOTTLE_SHATTER_SEC
                    ? "scared"
                    : "sick"
                }
                gesture={
                  localSec >= 18.3 && localSec < BOTTLE_DROP_START_SEC
                    ? "cough"
                    : localSec >= BOTTLE_SHATTER_SEC
                      ? "armsOutPanic"
                      : "handOnHeart"
                }
                bodyLean={localSec >= 18.3 ? 13 : 8}
                headTilt={localSec >= 18.3 ? 9 : 6}
                tremble={true}
                sweatDrop={localSec >= 18.3}
                tears={localSec >= BOTTLE_SHATTER_SEC}
                followThroughLag={rabeyaFollow}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.35}
                mouthOpen={rabeyaMouth}
              />
              {isBottleAirborne && (
                <FallingMedicineBottle
                  x={bottleArcPos.x}
                  y={bottleArcPos.y}
                  rot={interpolate(bottleDropT, [0, 1], [10, 210])}
                />
              )}
            </g>
          )}

          {/* Phase 2: Sharmin storms in & confronts Rabeya with cowardly Arif behind (26.6..91.15s) */}
          {isConfrontationPhase && (
            <g>
              {/* Arif (behind Sharmin, distinct ashamed/scared acting — NEVER mirrors Sharmin) */}
              {localSec >= 28.2 && (
                <ArifCharacter
                  x={arifX}
                  y={arifStandY}
                  variant="casual"
                  pose={arifIsMoving ? "sideWalk" : "front"}
                  walkPhase={arifIsMoving ? localSec * 5.2 : 0}
                  lookX={3}
                  expression={
                    localSec >= 55.5 && localSec < 67.2
                      ? "scared"
                      : "ashamed"
                  }
                  gesture={
                    arifIsMoving
                      ? "idle"
                      : localSec >= 59.8 && localSec < 67.2
                        ? "plead"
                        : localSec >= 34.0 && localSec < 55.5
                          ? "handOnHeart"
                          : "idle"
                  }
                  bodyLean={localSec >= 70.5 ? 5 : -2}
                  headTilt={localSec >= 70.5 ? 14 : 8}
                  sweatDrop={localSec >= 42.0 && localSec < 75.0}
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.32}
                  mouthOpen={arifMouth}
                />
              )}

              {/* Sharmin (screen-left confronting right, angry commanding poses) */}
              {localSec >= 27.0 && (
                <SharminCharacter
                  x={sharminX}
                  y={sharminStandY}
                  pose={
                    sharminIsMoving
                      ? localSec < 30.2
                        ? "sideRun"
                        : "sideWalk"
                      : "front"
                  }
                  flip={sharminWalkingLeft}
                  walkPhase={sharminIsMoving ? localSec * 6.4 : 0}
                  lookX={3}
                  expression="angry"
                  pointingRight={
                    !sharminIsMoving &&
                    ((localSec >= 33.5 && localSec < 42.2) ||
                      (localSec >= 67.0 && localSec < 74.5))
                  }
                  gesture={
                    sharminIsMoving
                      ? "idle"
                      : localSec >= 51.0 && localSec < 60.0
                        ? "waveOff"
                        : localSec >= 81.5
                          ? "waveOff"
                          : "comfortReach"
                  }
                  bodyLean={
                    localSec >= 78.6 && localSec < 81.2
                      ? 8 + trunkAntic.offset * 6
                      : 6
                  }
                  headTilt={-4}
                  squashX={
                    localSec >= 78.5 && localSec < 81.2
                      ? trunkAntic.squashX * trunkSquash.scaleX
                      : 1
                  }
                  squashY={
                    localSec >= 78.5 && localSec < 81.2
                      ? trunkAntic.squashY * trunkSquash.scaleY
                      : 1
                  }
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.35}
                  mouthOpen={sharminMouth}
                />
              )}

              {/* Airborne trunk & sarees during throw */}
              {isTrunkAirborne && (
                <TossedTrunkAirborne
                  x={trunkArcPos.x}
                  y={trunkArcPos.y}
                  rot={interpolate(trunkArcT, [0, 1], [-18, 12])}
                />
              )}

              {/* Rabeya (screen-right looking left, pleading & heartbroken) */}
              <RabeyaCharacter
                x={PROJECT11_COORDINATES.rabeyaBalconyPos.x}
                y={rabeyaStandY}
                variant="worn"
                hasShawl={true}
                lookX={-3}
                expression={
                  localSec < 34.0
                    ? "scared"
                    : localSec >= 63.0 && localSec < 67.5
                      ? "sad"
                      : "crying"
                }
                gesture={
                  localSec >= 42.0 && localSec < 51.5
                    ? "plead"
                    : localSec >= 81.7
                      ? "handOnHeart"
                      : localSec >= 78.5 && localSec < 81.7
                        ? "coverFace"
                        : "plead"
                }
                bodyLean={4}
                headTilt={localSec >= 42.0 ? 7 : 4}
                tears={true}
                tremble={localSec < 52.0 || localSec >= 81.7}
                followThroughLag={rabeyaFollow}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.35}
                mouthOpen={rabeyaMouth}
              />
            </g>
          )}

          {/* Phase 3: Rabeya kneels for cloth bundle & silently walks out (91.15..99.67s) */}
          {isDeparturePhase && (
            <g>
              <ArifCharacter
                x={PROJECT11_COORDINATES.arifBalconyPos.x}
                y={arifStandY}
                variant="casual"
                lookX={3}
                expression="ashamed"
                gesture="idle"
                headTilt={14}
                bodyLean={4}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.32}
                mouthOpen={arifMouth}
              />
              <SharminCharacter
                x={PROJECT11_COORDINATES.sharminBalconyPos.x}
                y={sharminStandY}
                lookX={3}
                expression="angry"
                gesture="waveOff"
                bodyLean={4}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.35}
                mouthOpen={sharminMouth}
              />
              <RabeyaCharacter
                x={rabeyaExitX}
                y={rabeyaStandY}
                variant="worn"
                hasShawl={true}
                holdingBundle={localSec >= 94.0}
                pose={
                  isKneelingForBundle
                    ? "kneel"
                    : isWalkingOut
                      ? "sideWalk"
                      : "front"
                }
                flip={isWalkingOut}
                walkPhase={isWalkingOut ? (localSec - 94.65) * 4.2 : 0}
                lookX={-3}
                expression="crying"
                gesture={isKneelingForBundle ? "plead" : "idle"}
                tears={true}
                headTilt={isKneelingForBundle ? 8 : 5}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.35}
                mouthOpen={rabeyaMouth}
              />
            </g>
          )}
        </svg>

        <RainOverlay intensity={48} windAngleDeg={14} opacity={0.46} />
        <SpeedLines
          startFrame={BOTTLE_SHATTER_FRAME}
          durationFrames={5}
          direction="radial"
          color="#fef08a"
          opacity={0.62}
        />
        <SpeedLines
          startFrame={TRUNK_SLAM_FRAME}
          durationFrames={6}
          direction="radial"
          color="#bae6fd"
          opacity={0.72}
        />
        <DramaticSpotlight
          xPct={68}
          yPct={48}
          color="rgba(147, 197, 253, 0.12)"
          darkness={0.44}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.38} />
    </AbsoluteFill>
  );
};
