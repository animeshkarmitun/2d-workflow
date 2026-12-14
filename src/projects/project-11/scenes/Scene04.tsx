import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  LightningFlash,
  PuddleRipples,
  RainOverlay,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  GovtBlackPajero,
  PROJECT11_AMBIENT_MAP,
  PROJECT11_COORDINATES,
  RainyBusStandBackdrop,
} from "../components/Backdrops";
import {
  PasserbyUmbrellaCharacter,
  RabeyaCharacter,
  TanvirCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const s4Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s4Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s4Start).toFixed(3)),
  ...extra,
});

// Exact local timing anchors synced with seg 38 thunder, seg 42 collapse, seg 43 Pajero brake
const THUNDER_FLASH_FRAME = 16; // global ~339.11s (sfx-thunder-rumble-distant)
const COLLAPSE_SEC = 57.06; // global ~395.50s
const COLLAPSE_FRAME = Math.round(COLLAPSE_SEC * FPS); // 1369f
const PAJERO_BRAKE_SEC = 69.0; // global ~407.44s (sfx-pajero-brake-screech)
const PAJERO_BRAKE_FRAME = Math.round(PAJERO_BRAKE_SEC * FPS); // 1656f

const SCENE4_SHOTS: CameraShot[] = [
  // seg 38: Heavy rain, neon reflections, tin-shed bus stand
  s4Shot("S81", {
    fromZoom: 1.0,
    toZoom: 1.08,
    focusX: 960,
    focusY: 490,
    handheldIntensity: 0.4,
  }),
  s4Shot("S82", { fromZoom: 1.15, toZoom: 1.25, focusX: 1020, focusY: 485 }),
  // seg 39: Rushing umbrella pedestrians ignore drenched Rabeya reaching bench
  s4Shot("S83", { fromZoom: 1.35, toZoom: 1.48, focusX: 820, focusY: 485 }),
  s4Shot("S84", { fromZoom: 1.45, toZoom: 1.58, focusX: 1040, focusY: 480 }),
  // seg 40: Emotional soliloquy looking up at rainy night sky
  s4Shot("S85", { fromZoom: 1.85, toZoom: 1.98, focusX: 1040, focusY: 435 }),
  s4Shot("S86", { fromZoom: 1.48, toZoom: 1.56, focusX: 980, focusY: 475 }),
  s4Shot("S87", { fromZoom: 1.92, toZoom: 2.06, focusX: 1040, focusY: 435 }),
  s4Shot("S88", { fromZoom: 1.25, toZoom: 1.15, focusX: 1040, focusY: 480 }),
  // seg 41: Remembering students while her own son abandoned her
  s4Shot("S89", { fromZoom: 1.86, toZoom: 1.98, focusX: 1040, focusY: 438 }),
  s4Shot("S90", { fromZoom: 1.48, toZoom: 1.56, focusX: 1040, focusY: 475 }),
  s4Shot("S91", { fromZoom: 1.9, toZoom: 2.04, focusX: 1040, focusY: 435 }),
  // seg 42: Violent cough & collapse onto bench
  s4Shot("S92", {
    fromZoom: 1.82,
    toZoom: 1.92,
    focusX: 1040,
    focusY: 440,
    handheldIntensity: 1.3,
  }),
  s4Shot("S93", {
    fromZoom: 1.65,
    toZoom: 1.82,
    focusX: 1055,
    focusY: 475,
    shakeEvents: [
      { startFrame: COLLAPSE_FRAME, durationFrames: 9, intensity: 7 },
    ],
  }),
  // seg 43: Govt Black Pajero races in & screeches to a halt
  s4Shot("S94", { fromZoom: 1.48, toZoom: 1.35, focusX: 1120, focusY: 485 }),
  s4Shot("S95", {
    fromZoom: 1.25,
    toZoom: 1.42,
    focusX: 1320,
    focusY: 490,
    handheldIntensity: 1.1,
    shakeEvents: [
      { startFrame: PAJERO_BRAKE_FRAME, durationFrames: 12, intensity: 11 },
    ],
  }),
  // seg 44: Tanvir shouts to driver & steps out with umbrella + torch
  s4Shot("S96", {
    fromZoom: 1.55,
    toZoom: 1.68,
    focusX: 1500,
    focusY: 465,
    handheldIntensity: 0.7,
  }),
  s4Shot("S97", { fromZoom: 1.35, toZoom: 1.46, focusX: 1320, focusY: 475 }),
  // seg 45: Tanvir runs to bus stand, shines flashlight & freezes in shock
  s4Shot("S98", {
    fromZoom: 1.42,
    toZoom: 1.58,
    focusX: 1200,
    focusY: 475,
    handheldIntensity: 0.9,
  }),
  s4Shot("S99", { fromZoom: 1.86, toZoom: 2.02, focusX: 1240, focusY: 438 }),
  // seg 46: Shocked recognition close-up & urgent rescue call
  s4Shot("S100", { fromZoom: 1.88, toZoom: 2.02, focusX: 1040, focusY: 455 }),
  s4Shot("S101", { fromZoom: 1.52, toZoom: 1.44, focusX: 1140, focusY: 475 }),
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

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;
  const currentZoom = getActiveZoom(SCENE4_SHOTS, localSec);

  const rabeyaMouth = getCharacterMouth("rabeya", globalSec);
  const tanvirMouth = getCharacterMouth("tanvir", globalSec);

  // Mutually exclusive sub-phases
  const isArrivalAndSoliloquyPhase = localSec < 53.0;
  const isCollapsePhase = localSec >= 53.0 && localSec < 61.0;
  const isRescuePhase = localSec >= 61.0;

  const rabeyaStandY = groundYFor("rabeya", PROJECT11_COORDINATES.roadSurfaceY);
  const passerbyStandY = groundYFor(
    "passerbyUmbrella",
    PROJECT11_COORDINATES.roadSurfaceY
  );
  const tanvirStandY = groundYFor("tanvir", PROJECT11_COORDINATES.roadSurfaceY);

  // Rabeya walking to bench (10.5..16.2s) then seated/hunched at x = 1040
  const isRabeyaWalkingToBench = localSec >= 10.2 && localSec < 16.0;
  const rabeyaEntryX = interpolate(localSec, [10.2, 16.0], [260, 1040], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rabeyaX =
    localSec < 10.2
      ? 260
      : localSec < 16.0
        ? rabeyaEntryX
        : PROJECT11_COORDINATES.rabeyaBenchPos.x;

  // Collapse physics on bench at COLLAPSE_SEC (57.06s)
  const collapseAntic = computeAnticipation(frame, COLLAPSE_FRAME, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const collapseSquash = computeSquashStretch(
    frame,
    COLLAPSE_FRAME + 4,
    FPS,
    0.14
  );
  const collapseLean = interpolate(
    localSec,
    [56.6, 57.5],
    [14, 26],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const collapseHeadTilt = interpolate(
    localSec,
    [56.6, 57.5],
    [8, 18],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const rabeyaFollow = computeFollowThrough(frame, COLLAPSE_FRAME, FPS, {
    amplitude: 5,
  });

  // 3 rushing umbrella pedestrians (staggered across seg 38-39)
  const p1X = interpolate(localSec, [4.5, 15.0], [-140, 2080], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p2X = interpolate(localSec, [8.8, 18.8], [2080, -140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p3X = interpolate(localSec, [12.4, 22.0], [-140, 2080], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Govt Black Pajero arrival from right (65.2 -> 69.0s)
  const pajeroX = interpolate(
    localSec,
    [65.2, PAJERO_BRAKE_SEC],
    [2260, PROJECT11_COORDINATES.pajeroStopPos.x],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const pajeroWheelSpin =
    localSec >= 65.2 && localSec < PAJERO_BRAKE_SEC
      ? -((localSec - 65.2) * 520)
      : 0;

  // Tanvir dash from car (76.6 -> 79.0s) then slight lean-in step in seg 46
  const isTanvirRunning = localSec >= 76.6 && localSec < 79.0;
  const tanvirX =
    localSec < 76.6
      ? interpolate(localSec, [73.5, 76.6], [1540, 1480], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : localSec < 79.0
        ? interpolate(localSec, [76.6, 79.0], [1480, 1240], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : interpolate(localSec, [89.0, 91.0], [1240, 1195], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

  const tanvirShockFollow = computeFollowThrough(
    frame,
    Math.round(80.6 * FPS),
    FPS,
    { amplitude: 5 }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <CameraShotRig shots={SCENE4_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <RainyBusStandBackdrop />

          {/* Rain ripples on wet asphalt puddles (strictly above y=780) */}
          <PuddleRipples
            ripples={[
              { cx: 490, cy: 726, rx: 110, ry: 12, phase: 0.1 },
              { cx: 160, cy: 738, rx: 85, ry: 10, phase: 0.5 },
              { cx: 1520, cy: 732, rx: 95, ry: 11, phase: 0.3 },
            ]}
          />

          <AmbientSceneLayer
            {...PROJECT11_AMBIENT_MAP.scene4}
            scatterAtFrames={[THUNDER_FLASH_FRAME, PAJERO_BRAKE_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Phase 1: Passing umbrella pedestrians & drenched Rabeya's soliloquy (0..53.0s) */}
          {isArrivalAndSoliloquyPhase && (
            <g>
              {/* Shivering drenched Rabeya walking to & huddled on bus stand bench */}
              {localSec >= 10.2 && (
                <RabeyaCharacter
                  x={rabeyaX}
                  y={rabeyaStandY}
                  variant="worn"
                  wetClothes={true}
                  holdingBundle={true}
                  pose={isRabeyaWalkingToBench ? "sideWalk" : "front"}
                  walkPhase={isRabeyaWalkingToBench ? localSec * 4.0 : 0}
                  lookX={isRabeyaWalkingToBench ? 3 : -2}
                  lookY={
                    localSec >= 20.0 && localSec < 40.5 ? -3 : 1
                  }
                  expression={
                    localSec >= 40.5 && localSec < 48.5 ? "sad" : "crying"
                  }
                  gesture={
                    isRabeyaWalkingToBench
                      ? "idle"
                      : localSec >= 30.0 && localSec < 40.5
                        ? "plead"
                        : localSec >= 44.5 && localSec < 49.0
                          ? "plead"
                          : "handOnHeart"
                  }
                  bodyLean={isRabeyaWalkingToBench ? 6 : 10}
                  headTilt={
                    isRabeyaWalkingToBench
                      ? 4
                      : localSec >= 20.0 && localSec < 36.0
                        ? -6
                        : localSec >= 48.5
                          ? 8
                          : 3
                  }
                  tremble={true}
                  tears={true}
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.4}
                  mouthOpen={rabeyaMouth}
                />
              )}

              {/* Staggered umbrella pedestrians hurrying past, ignoring Rabeya */}
              {localSec >= 4.5 && localSec <= 15.2 && (
                <PasserbyUmbrellaCharacter
                  x={p1X}
                  y={passerbyStandY}
                  umbrellaColor="#1e3a8a"
                  pose="sideWalk"
                  walkPhase={localSec * 6.8}
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.3}
                />
              )}
              {localSec >= 8.8 && localSec <= 19.0 && (
                <PasserbyUmbrellaCharacter
                  x={p2X}
                  y={passerbyStandY}
                  umbrellaColor="#7c2d12"
                  pose="sideWalk"
                  flip={true}
                  walkPhase={localSec * 7.2}
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.3}
                />
              )}
              {localSec >= 12.4 && localSec <= 22.2 && (
                <PasserbyUmbrellaCharacter
                  x={p3X}
                  y={passerbyStandY}
                  umbrellaColor="#0f766e"
                  pose="sideWalk"
                  walkPhase={localSec * 6.4}
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.3}
                />
              )}
            </g>
          )}

          {/* Phase 2: Violent asthma cough & collapse onto bench (53.0..61.0s) */}
          {isCollapsePhase && (
            <g>
              <RabeyaCharacter
                x={1015}
                y={groundYFor("rabeya", 666)}
                variant="worn"
                wetClothes={true}
                holdingBundle={true}
                expression="sick"
                gesture={localSec < 56.8 ? "cough" : "idle"}
                bodyLean={
                  localSec < 56.6
                    ? 14
                    : collapseLean + 4 + collapseAntic.offset * 4
                }
                headTilt={localSec < 56.6 ? 8 : collapseHeadTilt}
                squashX={
                  localSec >= 56.6
                    ? collapseAntic.squashX * collapseSquash.scaleX
                    : 1
                }
                squashY={
                  localSec >= 56.6
                    ? collapseAntic.squashY * collapseSquash.scaleY
                    : 1
                }
                followThroughLag={rabeyaFollow}
                tremble={localSec < 57.5}
                sweatDrop={localSec < 57.6}
                tears={localSec < 57.5}
                lookY={localSec >= 57.4 ? 4 : 1}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.4}
                mouthOpen={localSec >= 57.4 ? 0 : rabeyaMouth}
              />
            </g>
          )}

          {/* Phase 3: Govt Black Pajero screeches to halt & Tanvir discovers Rabeya (61.0..94.40s) */}
          {isRescuePhase && (
            <g>
              {/* Unconscious drenched Rabeya slumped on bench */}
              <RabeyaCharacter
                x={1015}
                y={groundYFor("rabeya", 666)}
                variant="worn"
                wetClothes={true}
                holdingBundle={true}
                expression="sick"
                gesture="idle"
                bodyLean={30}
                headTilt={20}
                lookY={4}
                rimLightColor={
                  localSec >= 78.8 ? "#fef08a" : "#93c5fd"
                }
                rimLightOpacity={localSec >= 78.8 ? 0.55 : 0.4}
                mouthOpen={0}
              />

              {/* Govt Black Pajero arriving from screen-right */}
              {localSec >= 65.0 && (
                <GovtBlackPajero
                  x={pajeroX}
                  y={PROJECT11_COORDINATES.pajeroStopPos.y}
                  headlightsOn={true}
                  brakeGlow={localSec >= 68.2}
                  wheelSpin={pajeroWheelSpin}
                />
              )}

              {/* Magistrate Tanvir (off-duty rain jacket, umbrella + flashlight) */}
              {localSec >= 70.6 && (
                <TanvirCharacter
                  x={tanvirX}
                  y={tanvirStandY}
                  variant="offduty"
                  holdingUmbrella={true}
                  holdingFlashlight={true}
                  pose={isTanvirRunning ? "sideRun" : "front"}
                  flip={isTanvirRunning}
                  walkPhase={isTanvirRunning ? (localSec - 76.6) * 8.4 : 0}
                  lookX={localSec < 73.6 ? 3 : -3}
                  expression={
                    localSec >= 80.5
                      ? "shocked"
                      : localSec < 76.6
                        ? "angry"
                        : "scared"
                  }
                  gesture={
                    isTanvirRunning
                      ? "idle"
                      : localSec < 73.6
                        ? "comfortReach"
                        : "reachLeft"
                  }
                  bodyLean={
                    isTanvirRunning
                      ? 10
                      : localSec >= 80.5
                        ? -6
                        : -2
                  }
                  headTilt={localSec >= 80.5 ? -3 : 0}
                  sweatDrop={localSec >= 80.5}
                  followThroughLag={tanvirShockFollow}
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.38}
                  mouthOpen={tanvirMouth}
                />
              )}
            </g>
          )}
        </svg>

        <RainOverlay intensity={70} windAngleDeg={15} opacity={0.6} />
        <LightningFlash flashFrame={THUNDER_FLASH_FRAME} />
        <SpeedLines
          startFrame={PAJERO_BRAKE_FRAME - 6}
          durationFrames={8}
          direction="left"
          color="#bae6fd"
          opacity={0.75}
        />
        <DramaticSpotlight
          xPct={54}
          yPct={45}
          color="rgba(147, 197, 253, 0.14)"
          darkness={0.44}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.4} />
    </AbsoluteFill>
  );
};
