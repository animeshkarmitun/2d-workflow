import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
} from "../../../lib/cartoonMotion";
import {
  ModernDiningBackdrop,
  PROJECT11_AMBIENT_MAP,
  PROJECT11_COORDINATES,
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
  seg,
} from "../storyData";

const s2Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s2Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s2Start).toFixed(3)),
  ...extra,
});

// Local second landmarks aligned with storyData.ts seg 14..25
const ARIF_SNAP_SEC = Number((seg(24).startSec - SCENE_TIMES.s2Start).toFixed(3)); // ~88.01s
const ARIF_SNAP_FRAME = Math.round(ARIF_SNAP_SEC * FPS);
const RISE_ACTION_SEC = 98.4;
const RISE_ACTION_FRAME = Math.round(RISE_ACTION_SEC * FPS);

const SCENE2_SHOTS: CameraShot[] = [
  // seg 14–15: Modern dining room establishing + table food contrast
  s2Shot("S32", { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 465 }),
  s2Shot("S33", { fromZoom: 1.36, toZoom: 1.44, focusX: 960, focusY: 515 }),
  s2Shot("S34", { fromZoom: 1.72, toZoom: 1.88, focusX: 960, focusY: 545 }),
  s2Shot("S35", { fromZoom: 1.82, toZoom: 1.92, focusX: 745, focusY: 470 }),
  // seg 16–17: Sharmin sneering & taunting over deed / 2000 taka medicine cost
  s2Shot("S36", { fromZoom: 1.86, toZoom: 1.98, focusX: 1475, focusY: 440 }),
  s2Shot("S37", { fromZoom: 1.36, toZoom: 1.44, focusX: 1120, focusY: 515 }),
  s2Shot("S38", { fromZoom: 1.88, toZoom: 2.02, focusX: 1475, focusY: 440 }),
  s2Shot("S39", { fromZoom: 1.86, toZoom: 1.96, focusX: 715, focusY: 448 }),
  s2Shot("S40", { fromZoom: 1.36, toZoom: 1.44, focusX: 1080, focusY: 515 }),
  // seg 18–19: Rabeya's asthma tightens; inhaler bag insert; weak plea
  s2Shot("S41", { fromZoom: 1.88, toZoom: 2.0, focusX: 715, focusY: 448 }),
  s2Shot("S42", { fromZoom: 1.78, toZoom: 1.9, focusX: 335, focusY: 435 }),
  s2Shot("S43", { fromZoom: 1.88, toZoom: 2.02, focusX: 715, focusY: 448 }),
  s2Shot("S44", { fromZoom: 1.38, toZoom: 1.46, focusX: 1080, focusY: 515 }),
  // seg 20–21: Sharmin shouts mocking pension spent on school books
  s2Shot("S45", {
    fromZoom: 1.88,
    toZoom: 2.04,
    focusX: 1475,
    focusY: 438,
    handheldIntensity: 0.9,
  }),
  s2Shot("S46", { fromZoom: 1.86, toZoom: 1.96, focusX: 715, focusY: 448 }),
  s2Shot("S47", { fromZoom: 1.38, toZoom: 1.48, focusX: 1290, focusY: 515 }),
  s2Shot("S48", { fromZoom: 1.88, toZoom: 2.0, focusX: 1475, focusY: 440 }),
  // seg 22–23: Arif head-bowed eating silently; Rabeya pleads to son
  s2Shot("S49", { fromZoom: 1.38, toZoom: 1.46, focusX: 960, focusY: 515 }),
  s2Shot("S50", { fromZoom: 1.74, toZoom: 1.86, focusX: 1210, focusY: 448 }),
  s2Shot("S51", { fromZoom: 1.88, toZoom: 2.0, focusX: 715, focusY: 448 }),
  s2Shot("S52", { fromZoom: 1.76, toZoom: 1.86, focusX: 1210, focusY: 448 }),
  // seg 24–25: Arif snaps irritably; tear hits plate; Rabeya rises silently
  s2Shot("S53", {
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 1210,
    focusY: 442,
    shakeEvents: [
      { startFrame: ARIF_SNAP_FRAME, durationFrames: 7, intensity: 4 },
    ],
  }),
  s2Shot("S54", { fromZoom: 1.88, toZoom: 1.98, focusX: 715, focusY: 448 }),
  s2Shot("S55", { fromZoom: 1.86, toZoom: 1.96, focusX: 785, focusY: 545 }),
  s2Shot("S56", { fromZoom: 1.36, toZoom: 1.06, focusX: 960, focusY: 505 }),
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

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;
  const currentZoom = getActiveZoom(SCENE2_SHOTS, localSec);

  const rabeyaMouth = getCharacterMouth("rabeya", globalSec);
  const sharminMouth = getCharacterMouth("sharmin", globalSec);
  const arifMouth = getCharacterMouth("arif", globalSec);

  const rabeyaStandY = groundYFor("rabeya", PROJECT11_COORDINATES.groundY);
  const arifStandY = groundYFor("arif", PROJECT11_COORDINATES.groundY);
  const sharminStandY = groundYFor("sharmin", PROJECT11_COORDINATES.groundY);

  // Mutually exclusive acting phase flags for clarity
  const isInitialServePhase = localSec < 18.8;
  const isSharminTauntPhase = localSec >= 18.8 && localSec < 38.3;
  const isAsthmaPleaPhase = localSec >= 38.3 && localSec < 54.5;
  const isSharminShoutPhase = localSec >= 54.5 && localSec < 70.2;
  const isArifSilentPhase = localSec >= 70.2 && localSec < 87.9;
  const isSnapAndRisePhase = localSec >= 87.9;

  // Rabeya gentle anticipation + stand-up step-back (98..103s)
  const riseAntic = computeAnticipation(frame, RISE_ACTION_FRAME, FPS, {
    windupFrames: 9,
    windupAmount: 1,
    squashAmount: 0.1,
  });
  const riseFollowLag = computeFollowThrough(frame, RISE_ACTION_FRAME, FPS, {
    amplitude: 4.5,
  });
  const rabeyaX = interpolate(
    localSec,
    [98.4, 102.6],
    [PROJECT11_COORDINATES.rabeyaDiningPos.x, 668],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Falling tear droplet onto Rabeya's chipped plate (x=805, y=552) during seg 25
  const showTearDrop = localSec >= 95.8 && localSec < 98.4;
  const tearDropT = interpolate(localSec, [95.9, 97.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tearDropY = interpolate(tearDropT, [0, 1], [474, 550]);
  const tearSplashR = interpolate(localSec, [97.4, 98.3], [2, 16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tearSplashOp = interpolate(localSec, [97.4, 98.3], [0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rabeya expression & gesture (distinct from Sharmin & Arif)
  const rabeyaExpression = isInitialServePhase
    ? "sad"
    : isSharminTauntPhase
      ? "sad"
      : isAsthmaPleaPhase
        ? "sick"
        : "crying";

  const rabeyaGesture = isInitialServePhase
    ? "idle"
    : isSharminTauntPhase
      ? "handOnHeart"
      : isAsthmaPleaPhase
        ? localSec < 46.3
          ? "handOnHeart"
          : "cough"
        : isSharminShoutPhase || isArifSilentPhase
          ? "plead"
          : localSec < 98.4
            ? "handOnHeart"
            : "idle";

  const rabeyaHeadTilt = isInitialServePhase
    ? 8
    : isSharminTauntPhase
      ? 6
      : isAsthmaPleaPhase
        ? 9
        : isSnapAndRisePhase && localSec >= 98.5
          ? 2
          : 7;

  const rabeyaBodyLean = isInitialServePhase
    ? 4
    : isAsthmaPleaPhase
      ? 5
      : isSnapAndRisePhase && localSec >= 98.5
        ? -1
        : 3;

  // Sharmin expression & gesture (never mirrors Rabeya)
  const sharminExpression = isInitialServePhase
    ? "gentle"
    : isSharminTauntPhase || isSharminShoutPhase
      ? "angry"
      : isAsthmaPleaPhase
        ? "angry"
        : "neutral";

  const sharminGesture = isInitialServePhase
    ? "idle"
    : isSharminTauntPhase
      ? localSec < 27.4
        ? "waveOff"
        : "idle"
      : isSharminShoutPhase
        ? "waveOff"
        : "idle";

  const sharminPointing = isSharminTauntPhase && localSec >= 27.4;

  // Arif expression & gesture (avoids eye contact until seg 24 snap)
  const isArifSnapping = isSnapAndRisePhase && localSec < 95.8;
  const arifExpression = isArifSnapping
    ? "angry"
    : isArifSilentPhase || localSec >= 95.8
      ? "ashamed"
      : "neutral";

  const arifHeadTilt = isArifSnapping ? -2 : isArifSilentPhase ? 11 : 7;
  const arifLookX = isArifSnapping ? -3 : isArifSilentPhase ? 0 : -2;
  const arifLookY = isArifSilentPhase ? 2 : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#e2e8f0" }}>
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <ModernDiningBackdrop />

          {/* Interior subtle ambient fan + warm steam over curry platter (auto-suppressed on close-ups) */}
          <AmbientSceneLayer
            {...PROJECT11_AMBIENT_MAP.scene2}
            fanPos={{ x: 1460, y: 64 }}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Rabeya (left of glass dining table, worn faded saree) */}
          <RabeyaCharacter
            x={rabeyaX}
            y={rabeyaStandY}
            variant="worn"
            lookX={3}
            lookY={isInitialServePhase || localSec >= 95.5 ? 2 : 0}
            expression={rabeyaExpression}
            gesture={rabeyaGesture}
            headTilt={rabeyaHeadTilt}
            bodyLean={rabeyaBodyLean}
            tremble={isAsthmaPleaPhase || (isSharminShoutPhase && localSec < 63)}
            sweatDrop={isAsthmaPleaPhase}
            tears={localSec >= 55.0}
            squashX={localSec >= 97.8 ? riseAntic.squashX : 1}
            squashY={localSec >= 97.8 ? riseAntic.squashY : 1}
            followThroughLag={localSec >= 98.0 ? riseFollowLag : 0}
            mouthOpen={rabeyaMouth}
          />

          {/* Arif (right of dining table, eating silently then snapping) */}
          <ArifCharacter
            x={PROJECT11_COORDINATES.arifDiningPos.x}
            y={arifStandY}
            variant="office"
            flip={true}
            lookX={arifLookX}
            lookY={arifLookY}
            holdingSpoon={true}
            expression={arifExpression}
            gesture={isArifSnapping ? "waveOff" : "idle"}
            headTilt={arifHeadTilt}
            bodyLean={isArifSnapping ? -4 : 3}
            mouthOpen={arifMouth}
          />

          {/* Sharmin (far right behind Arif, holding tray at first then taunting) */}
          <SharminCharacter
            x={PROJECT11_COORDINATES.sharminDiningPos.x}
            y={sharminStandY}
            flip={true}
            lookX={-3}
            holdingServingTray={isInitialServePhase}
            expression={sharminExpression}
            pointingRight={sharminPointing}
            gesture={sharminGesture}
            bodyLean={
              isSharminShoutPhase
                ? -6
                : isSharminTauntPhase
                  ? -5
                  : -1
            }
            headTilt={isSharminShoutPhase ? -4 : 0}
            mouthOpen={sharminMouth}
          />

          {/* Falling tear drop & ripple on Rabeya's chipped plate (seg 25) */}
          {showTearDrop && (
            <g>
              {localSec < 97.45 && (
                <path
                  d={`M 805 ${tearDropY - 12} Q 799 ${tearDropY - 2} 805 ${tearDropY + 5} Q 811 ${tearDropY - 2} 805 ${tearDropY - 12} Z`}
                  fill="#7dd3fc"
                  stroke="#0284c7"
                  strokeWidth={1.6}
                />
              )}
              {localSec >= 97.4 && (
                <ellipse
                  cx={805}
                  cy={552}
                  rx={tearSplashR}
                  ry={tearSplashR * 0.35}
                  fill="none"
                  stroke="#7dd3fc"
                  strokeWidth={2.5}
                  opacity={tearSplashOp}
                />
              )}
            </g>
          )}
        </svg>

        <DustMotes count={14} color="#f8fafc" />
      </CameraShotRig>

      {(isSharminShoutPhase || isSnapAndRisePhase) && (
        <DramaticSpotlight
          xPct={isArifSnapping ? 62 : 42}
          yPct={45}
          color="rgba(254, 240, 138, 0.1)"
          darkness={0.34}
        />
      )}
      <CinematicVignette strength={isAsthmaPleaPhase || isSharminShoutPhase ? 0.32 : 0.22} />
    </AbsoluteFill>
  );
};
