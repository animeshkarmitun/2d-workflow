import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  OldStudyBackdrop,
  PROJECT11_AMBIENT_MAP,
  PROJECT11_COORDINATES,
} from "../components/Backdrops";
import {
  ArifCharacter,
  RabeyaCharacter,
  SalehCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
  seg,
} from "../storyData";

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const s1Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s1Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s1Start).toFixed(3)),
  ...extra,
});

// Paper rustle SFX starts at seg(9).startSec + 2.6 (~91.41s)
const PAPER_RUSTLE_SEC = Number((seg(9).startSec + 2.6 - SCENE_TIMES.s1Start).toFixed(3));
const PAPER_RUSTLE_FRAME = Math.round(PAPER_RUSTLE_SEC * FPS);

// Phase boundaries (local seconds, mutually exclusive)
const FLASHBACK_START_SEC = Number(
  (SHOT_TIMES.S11.startSec - SCENE_TIMES.s1Start).toFixed(3)
); // 45.79s
const PRESENT_RETURN_SEC = Number(
  (SHOT_TIMES.S21.startSec - SCENE_TIMES.s1Start).toFixed(3)
); // 88.51s

const SCENE1_SHOTS: CameraShot[] = [
  // seg 0: Morning study, Best Teacher award & certificate
  s1Shot("S01", { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 465 }),
  s1Shot("S02", { fromZoom: 1.85, toZoom: 1.96, focusX: 430, focusY: 185 }),
  s1Shot("S03", { fromZoom: 1.38, toZoom: 1.48, focusX: 690, focusY: 430 }),
  // seg 1: Saleh's portrait with black ribbon & dried marigold garland
  s1Shot("S04", { fromZoom: 1.88, toZoom: 2.0, focusX: 1312, focusY: 465 }),
  s1Shot("S05", { fromZoom: 1.46, toZoom: 1.56, focusX: 1120, focusY: 470 }),
  // seg 2: Rabeya wiping spectacles & sighing
  s1Shot("S06", { fromZoom: 1.85, toZoom: 1.95, focusX: 960, focusY: 440 }),
  s1Shot("S07", { fromZoom: 1.52, toZoom: 1.62, focusX: 1030, focusY: 465 }),
  // seg 3: Rabeya speaking quietly to Saleh's memory
  s1Shot("S08", { fromZoom: 1.86, toZoom: 1.96, focusX: 960, focusY: 442 }),
  s1Shot("S09", { fromZoom: 1.48, toZoom: 1.58, focusX: 1120, focusY: 470 }),
  s1Shot("S10", { fromZoom: 1.82, toZoom: 1.94, focusX: 960, focusY: 445 }),
  // seg 4–8: Sepia flashback on verandah with steaming teacup
  s1Shot("S11", { fromZoom: 1.04, toZoom: 1.12, focusX: 960, focusY: 470 }),
  s1Shot("S12", { fromZoom: 1.85, toZoom: 1.96, focusX: 1120, focusY: 460 }),
  s1Shot("S13", { fromZoom: 1.86, toZoom: 1.95, focusX: 780, focusY: 445 }),
  s1Shot("S14", { fromZoom: 1.48, toZoom: 1.56, focusX: 950, focusY: 470 }),
  s1Shot("S15", { fromZoom: 1.86, toZoom: 1.96, focusX: 1120, focusY: 440 }),
  s1Shot("S16", { fromZoom: 1.48, toZoom: 1.58, focusX: 950, focusY: 470 }),
  s1Shot("S17", { fromZoom: 1.88, toZoom: 1.98, focusX: 780, focusY: 445 }),
  s1Shot("S18", { fromZoom: 1.5, toZoom: 1.58, focusX: 950, focusY: 470 }),
  s1Shot("S19", { fromZoom: 1.86, toZoom: 1.95, focusX: 1120, focusY: 440 }),
  s1Shot("S20", { fromZoom: 1.55, toZoom: 1.12, focusX: 960, focusY: 470 }),
  // seg 9–13: Return to present — Arif enters briskly with legal papers
  s1Shot("S21", {
    fromZoom: 1.06,
    toZoom: 1.15,
    focusX: 1240,
    focusY: 475,
    handheldIntensity: 0.7,
    shakeEvents: [
      { startFrame: PAPER_RUSTLE_FRAME, durationFrames: 8, intensity: 4.5 },
    ],
  }),
  s1Shot("S22", { fromZoom: 1.85, toZoom: 1.95, focusX: 1450, focusY: 455 }),
  s1Shot("S23", { fromZoom: 1.88, toZoom: 1.98, focusX: 1450, focusY: 438 }),
  s1Shot("S24", { fromZoom: 1.48, toZoom: 1.56, focusX: 1205, focusY: 470 }),
  s1Shot("S25", { fromZoom: 1.86, toZoom: 1.94, focusX: 1450, focusY: 440 }),
  s1Shot("S26", { fromZoom: 1.88, toZoom: 1.96, focusX: 960, focusY: 445 }),
  s1Shot("S27", { fromZoom: 1.86, toZoom: 1.95, focusX: 960, focusY: 442 }),
  s1Shot("S28", { fromZoom: 1.46, toZoom: 1.54, focusX: 1210, focusY: 470 }),
  s1Shot("S29", { fromZoom: 1.9, toZoom: 2.0, focusX: 960, focusY: 442 }),
  s1Shot("S30", { fromZoom: 1.86, toZoom: 1.95, focusX: 1450, focusY: 438 }),
  s1Shot("S31", { fromZoom: 1.46, toZoom: 1.06, focusX: 1180, focusY: 475 }),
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

const OpeningTitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = spring({
    frame,
    fps: FPS,
    config: { damping: 10, stiffness: 260, mass: 0.6 },
  });
  const fadeOut = interpolate(frame, [68, 90], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (fadeOut <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: 54,
        pointerEvents: "none",
        opacity: fadeOut,
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          padding: "22px 56px",
          borderRadius: 24,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.92))",
          border: "4px solid #f59e0b",
          boxShadow: "0 18px 42px rgba(2, 6, 23, 0.58)",
          textAlign: "center",
          transform: `scale(${0.78 + pop * 0.22})`,
        }}
      >
        <div
          style={{
            fontSize: 56,
            fontWeight: 700,
            color: "#fef08a",
            lineHeight: 1.15,
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 24,
            fontWeight: 600,
            color: "#7dd3fc",
            letterSpacing: "0.04em",
          }}
        >
          {STORY_SUBTITLE}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s1Start + localSec;
  const currentZoom = getActiveZoom(SCENE1_SHOTS, localSec);

  const rabeyaMouth = getCharacterMouth("rabeya", globalSec);
  const salehMouth = getCharacterMouth("saleh", globalSec);
  const arifMouth = getCharacterMouth("arif", globalSec);

  // Mutually exclusive sub-phases (prevents cross-fade ghosting)
  const isOpeningStudyPhase = localSec < FLASHBACK_START_SEC;
  const isFlashbackPhase =
    localSec >= FLASHBACK_START_SEC && localSec < PRESENT_RETURN_SEC;
  const isReturnPresentPhase = localSec >= PRESENT_RETURN_SEC;

  const rabeyaStandY = groundYFor("rabeya", PROJECT11_COORDINATES.groundY);
  const salehStandY = groundYFor("saleh", PROJECT11_COORDINATES.groundY);
  const arifStandY = groundYFor("arif", PROJECT11_COORDINATES.groundY);

  // Opening study Rabeya gentle wipe -> heart -> plead
  const isWipingGlasses = localSec >= 24.8 && localSec < 31.2;
  const isHoldingCloth = localSec >= 24.8 && localSec < 34.4;

  // Present return: Arif brisk walk-in from screen-right (88.51s -> 91.25s)
  const arifEnterX = interpolate(
    localSec,
    [PRESENT_RETURN_SEC, 91.25],
    [1780, PROJECT11_COORDINATES.arifStudyPos.x],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const isArifWalkingIn = isReturnPresentPhase && localSec < 91.25;
  const arifWalkPhase = isArifWalkingIn ? (localSec - PRESENT_RETURN_SEC) * 6.8 : 0;

  // Paper rustle anticipation, squash-and-stretch, and follow-through on Arif
  const arifAntic = computeAnticipation(frame, PAPER_RUSTLE_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.1,
  });
  const arifSquash = computeSquashStretch(frame, PAPER_RUSTLE_FRAME, FPS, 0.12);
  const arifFollowLag = computeFollowThrough(frame, PAPER_RUSTLE_FRAME, FPS, {
    amplitude: 5.5,
  });

  // Arif gesture / expression progression (distinct from Rabeya — zero twin acting)
  const arifSpeakingAngry =
    (localSec >= 96.8 && localSec < 112.8) || localSec >= 126.8;
  const arifPointingFolder = localSec >= 105.6 && localSec < 112.8;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isFlashbackPhase ? "#e6c38d" : "#fef3c7",
      }}
    >
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <div
          style={{
            width: 1920,
            height: 1080,
            position: "relative",
            filter: isFlashbackPhase
              ? "sepia(0.68) brightness(0.95) contrast(1.04)"
              : undefined,
          }}
        >
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0 }}
          >
            <OldStudyBackdrop isFlashback={isFlashbackPhase} />

            {/* Ambient layer matched to present vs flashback */}
            {isFlashbackPhase ? (
              <AmbientSceneLayer
                {...PROJECT11_AMBIENT_MAP.scene1Flashback}
                cameraZoom={currentZoom}
                fps={FPS}
              />
            ) : (
              <AmbientSceneLayer
                {...PROJECT11_AMBIENT_MAP.scene1}
                scatterAtFrames={isReturnPresentPhase ? [PAPER_RUSTLE_FRAME] : []}
                cameraZoom={currentZoom}
                fps={FPS}
              />
            )}

            {/* Phase 1: Morning study & Saleh portrait mourning (0..45.79s) */}
            {isOpeningStudyPhase && (
              <g>
                <RabeyaCharacter
                  x={PROJECT11_COORDINATES.rabeyaStudyPos.x}
                  y={rabeyaStandY}
                  variant="dignified"
                  lookX={3}
                  lookY={localSec >= 14.4 && localSec < 25.0 ? 0 : 1}
                  holdingSpectaclesCloth={isHoldingCloth}
                  expression={localSec < 14.5 ? "neutral" : "sad"}
                  gesture={
                    isWipingGlasses
                      ? "cough"
                      : localSec >= 31.2 && localSec < 38.1
                        ? "handOnHeart"
                        : localSec >= 38.1 && localSec < 42.0
                          ? "plead"
                          : localSec >= 42.0
                            ? "handOnHeart"
                            : "idle"
                  }
                  headTilt={
                    localSec >= 24.8 && localSec < 34.0
                      ? 6
                      : localSec >= 34.0
                        ? 5
                        : 2
                  }
                  bodyLean={localSec >= 34.0 ? 2 : 0}
                  tears={localSec >= 29.8}
                  mouthOpen={rabeyaMouth}
                />
              </g>
            )}

            {/* Phase 2: Sepia Flashback — Rabeya & Saleh on sunlit verandah (45.79..88.51s) */}
            {isFlashbackPhase && (
              <g>
                <RabeyaCharacter
                  x={PROJECT11_COORDINATES.flashbackRabeyaPos.x}
                  y={rabeyaStandY}
                  variant="dignified"
                  lookX={3}
                  expression={localSec < 54.0 ? "gentle" : "sad"}
                  gesture={
                    localSec >= 54.0 && localSec < 62.8
                      ? "plead"
                      : localSec >= 73.2 && localSec < 81.3
                        ? "comfortReach"
                        : localSec >= 81.3
                          ? "handOnHeart"
                          : "idle"
                  }
                  bodyLean={localSec >= 54.0 && localSec < 81.3 ? 3 : 0}
                  headTilt={localSec >= 73.2 && localSec < 81.3 ? 4 : 0}
                  mouthOpen={rabeyaMouth}
                />
                <SalehCharacter
                  x={PROJECT11_COORDINATES.flashbackSalehPos.x}
                  y={salehStandY}
                  flip={true}
                  lookX={-3}
                  holdingTeacup={true}
                  expression="gentle"
                  gesture={
                    (localSec >= 62.8 && localSec < 73.2) || localSec >= 81.4
                      ? "waveOff"
                      : "idle"
                  }
                  bodyLean={
                    (localSec >= 62.8 && localSec < 73.2) || localSec >= 81.4
                      ? -3
                      : 0
                  }
                  headTilt={localSec >= 62.8 && localSec < 73.2 ? -3 : 2}
                  mouthOpen={salehMouth}
                />
              </g>
            )}

            {/* Phase 3: Return to Present — Arif enters briskly with legal papers (88.51..135.14s) */}
            {isReturnPresentPhase && (
              <g>
                <RabeyaCharacter
                  x={PROJECT11_COORDINATES.rabeyaStudyPos.x}
                  y={rabeyaStandY}
                  variant="dignified"
                  lookX={3}
                  expression={
                    localSec < 96.8
                      ? "shocked"
                      : localSec >= 122.0
                        ? "crying"
                        : "sad"
                  }
                  gesture={
                    localSec < 96.8
                      ? "idle"
                      : localSec >= 112.8 && localSec < 126.8
                        ? "plead"
                        : "handOnHeart"
                  }
                  headTilt={
                    localSec < 96.8
                      ? -2
                      : localSec >= 126.8
                        ? 10
                        : 5
                  }
                  bodyLean={localSec >= 112.8 && localSec < 126.8 ? 4 : 1}
                  tears={localSec >= 113.5}
                  mouthOpen={rabeyaMouth}
                />
                <ArifCharacter
                  x={arifEnterX}
                  y={arifStandY}
                  variant="office"
                  flip={true}
                  pose={isArifWalkingIn ? "sideWalk" : "front"}
                  walkPhase={arifWalkPhase}
                  lookX={-3}
                  holdingLegalFolder={true}
                  expression="angry"
                  pointingRight={arifPointingFolder}
                  gesture={
                    isArifWalkingIn
                      ? "idle"
                      : arifPointingFolder
                        ? "idle"
                        : localSec < 105.7 || localSec >= 126.8
                          ? "waveOff"
                          : "idle"
                  }
                  bodyLean={arifSpeakingAngry ? -5 : -2}
                  headTilt={localSec >= 112.8 && localSec < 126.8 ? -4 : 0}
                  squashX={
                    localSec >= 91.0 && localSec < 92.6
                      ? arifAntic.squashX * arifSquash.scaleX
                      : 1
                  }
                  squashY={
                    localSec >= 91.0 && localSec < 92.6
                      ? arifAntic.squashY * arifSquash.scaleY
                      : 1
                  }
                  followThroughLag={arifFollowLag}
                  mouthOpen={arifMouth}
                />
              </g>
            )}
          </svg>

          <SpeedLines
            startFrame={PAPER_RUSTLE_FRAME}
            durationFrames={4}
            direction="left"
            color="#fef3c7"
            opacity={0.48}
            count={14}
          />
          <DustMotes
            count={22}
            color={isFlashbackPhase ? "#fde68a" : "#fef9c3"}
          />
        </div>
      </CameraShotRig>

      {isReturnPresentPhase && localSec >= 112.5 && (
        <DramaticSpotlight
          xPct={48}
          yPct={45}
          color="rgba(254, 243, 199, 0.1)"
          darkness={0.32}
        />
      )}
      <CinematicVignette strength={isFlashbackPhase ? 0.28 : 0.2} />
      <OpeningTitleCard />
    </AbsoluteFill>
  );
};
