import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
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
  PROJECT12_AMBIENT_MAP,
  PROJECT12_COORDINATES,
  RedBriefcaseProp,
  VillageRoadYardBackdrop,
  YellowCngAuto,
} from "../components/Backdrops";
import {
  JulhasCharacter,
  KaderCharacter,
  MotiCharacter,
  TekkaCharacter,
  VillagerCharacter,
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

// Local SFX & Action timings (relative to s2Start = 115.44s)
const CNG_ARRIVE_SEC = Number((seg(17).startSec + 2.4 - SCENE_TIMES.s2Start).toFixed(3)); // 10.73s
const CNG_ARRIVE_FRAME = Math.round(CNG_ARRIVE_SEC * FPS);
const CNG_STOP_SEC = 14.2;
const CNG_STOP_FRAME = Math.round(CNG_STOP_SEC * FPS);
const HORN_HONK_SEC = Number((seg(18).startSec - 0.35 - SCENE_TIMES.s2Start).toFixed(3)); // 15.48s
const HORN_HONK_FRAME = Math.round(HORN_HONK_SEC * FPS);
const TRUMPET_ENTRY_SEC = Number((seg(19).startSec - 0.3 - SCENE_TIMES.s2Start).toFixed(3)); // 22.07s
const TRUMPET_ENTRY_FRAME = Math.round(TRUMPET_ENTRY_SEC * FPS);

const MOTI_RUSH_SEC = Number((seg(23).startSec - SCENE_TIMES.s2Start).toFixed(3)); // 49.72s
const MOTI_RUSH_FRAME = Math.round(MOTI_RUSH_SEC * FPS);
const JULHAS_RECOIL_FRAME = MOTI_RUSH_FRAME + 12;

const MOTI_WAIT_X = 1085;
const MOTI_HUG_X = 925;
const TEKKA_X = 1235;
const KADER_X = 1380;

const SCENE2_SHOTS: CameraShot[] = [
  // Seg 16 (0..8.155s): Scorching noon road, betel-nut grove & tethered cow
  s2Shot("S032", { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 470 }),
  s2Shot("S033", { fromZoom: 1.48, toZoom: 1.6, focusX: 390, focusY: 510 }),

  // Seg 17 (8.155..15.68s): Waiting crowd & yellow CNG speeding in
  s2Shot("S034", { fromZoom: 1.38, toZoom: 1.48, focusX: 1260, focusY: 470 }),
  s2Shot("S035", {
    fromZoom: 1.04,
    toZoom: 1.16,
    focusX: 660,
    focusY: 485,
    handheldIntensity: 0.75,
    shakeEvents: [
      { startFrame: CNG_STOP_FRAME, durationFrames: 10, intensity: 7.5 },
    ],
  }),

  // Seg 18 (15.68..22.22s): Tekka yells as CNG honks to a halt
  s2Shot("S036", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: TEKKA_X,
    focusY: 458,
    shakeEvents: [
      { startFrame: HORN_HONK_FRAME, durationFrames: 6, intensity: 4.5 },
    ],
  }),
  s2Shot("S037", { fromZoom: 1.46, toZoom: 1.56, focusX: 820, focusY: 485 }),

  // Seg 19 (22.22..30.865s): Julhas steps out in velvet coat, sunglasses & red briefcase
  s2Shot("S038", {
    fromZoom: 1.55,
    toZoom: 1.7,
    focusX: 640,
    focusY: 475,
    shakeEvents: [
      { startFrame: TRUMPET_ENTRY_FRAME, durationFrames: 6, intensity: 4.0 },
    ],
  }),
  s2Shot("S039", { fromZoom: 1.76, toZoom: 1.9, focusX: 755, focusY: 465 }),

  // Seg 20 (30.865..35.83s): Underarm sweat stains & heat steam despite swagger
  s2Shot("S040", { fromZoom: 1.88, toZoom: 2.0, focusX: 760, focusY: 465 }),

  // Seg 21 (35.83..44.7s): Julhas complains about dirty mud spoiling his shoe
  s2Shot("S041", { fromZoom: 1.85, toZoom: 1.96, focusX: 760, focusY: 455 }),
  s2Shot("S042", { fromZoom: 1.46, toZoom: 1.56, focusX: 930, focusY: 475 }),

  // Seg 22 (44.7..49.57s): Moti beams and opens arms for a hug
  s2Shot("S043", { fromZoom: 1.84, toZoom: 1.96, focusX: MOTI_WAIT_X, focusY: 448 }),

  // Seg 23 (49.57..55.07s): Moti rushes in; Julhas throws BOTH hands up backing away!
  s2Shot("S044", {
    fromZoom: 1.42,
    toZoom: 1.56,
    focusX: 840,
    focusY: 472,
    handheldIntensity: 0.9,
    shakeEvents: [
      { startFrame: JULHAS_RECOIL_FRAME, durationFrames: 9, intensity: 6.5 },
    ],
  }),
  s2Shot("S045", { fromZoom: 1.56, toZoom: 1.68, focusX: 815, focusY: 472 }),

  // Seg 24 (55.07..62.17s): "Hey Dad, stop! Don't touch my coat!"
  s2Shot("S046", { fromZoom: 1.88, toZoom: 2.0, focusX: 705, focusY: 450 }),
  s2Shot("S047", { fromZoom: 1.48, toZoom: 1.58, focusX: 825, focusY: 470 }),

  // Seg 25 (62.17..67.77s): Moti backs off respectfully, reaches for heavy briefcase
  s2Shot("S048", { fromZoom: 1.84, toZoom: 1.94, focusX: MOTI_HUG_X, focusY: 448 }),
  s2Shot("S049", { fromZoom: 1.48, toZoom: 1.58, focusX: 825, focusY: 475 }),

  // Seg 26 (67.77..73.43s): "Never! Million pounds inside!"
  s2Shot("S050", { fromZoom: 1.88, toZoom: 2.0, focusX: 705, focusY: 452 }),
  s2Shot("S051", { fromZoom: 1.5, toZoom: 1.6, focusX: 815, focusY: 475 }),

  // Seg 27 (73.43..81.16s): Tekka whispers to Kader about Julhas's sweaty armpits
  s2Shot("S052", { fromZoom: 1.52, toZoom: 1.64, focusX: 1305, focusY: 468 }),
  s2Shot("S053", { fromZoom: 1.86, toZoom: 1.96, focusX: TEKKA_X, focusY: 455 }),

  // Seg 28 (81.16..88.18s): Kader smirks slyly ("চকচকা মাকাল ফল...")
  s2Shot("S054", { fromZoom: 1.88, toZoom: 2.0, focusX: KADER_X, focusY: 448 }),
  s2Shot("S055", { fromZoom: 1.48, toZoom: 1.58, focusX: 1305, focusY: 468 }),

  // Seg 29 (88.18..92.72s): Bystander marvels at Julhas's English fireworks
  s2Shot("S056", { fromZoom: 1.78, toZoom: 1.9, focusX: 1525, focusY: 460 }),

  // Seg 30 (92.72..99.09s): Julhas tells Dad to tip driver ("I only carry British pounds!")
  s2Shot("S057", { fromZoom: 1.86, toZoom: 1.96, focusX: 710, focusY: 452 }),
  s2Shot("S058", { fromZoom: 1.38, toZoom: 1.04, focusX: 960, focusY: 475 }),
];

function getCameraZoomAtFrame(shots: CameraShot[], sec: number): number {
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
  const currentZoom = getCameraZoomAtFrame(SCENE2_SHOTS, localSec);

  const tekkaMouth = getCharacterMouth("tekka", globalSec);
  const julhasMouth = getCharacterMouth("julhas", globalSec);
  const motiMouth = getCharacterMouth("moti", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);
  const bystanderMouth = getCharacterMouth("bystander", globalSec);

  const motiY = groundYFor("moti", PROJECT12_COORDINATES.groundY);
  const julhasY = groundYFor("julhas", PROJECT12_COORDINATES.groundY);
  const tekkaY = groundYFor("tekka", PROJECT12_COORDINATES.groundY);
  const kaderY = groundYFor("kader", PROJECT12_COORDINATES.groundY);
  const bystanderY = groundYFor("bystander", PROJECT12_COORDINATES.groundY);

  // Yellow CNG auto drives in from left (8.4s -> 14.2s) and stops at cngStopPos (520, 695)
  const cngVisible = localSec >= 8.2;
  const isCngMoving = localSec >= 8.2 && localSec < CNG_STOP_SEC;
  const cngX = interpolate(
    localSec,
    [8.2, CNG_STOP_SEC],
    [-260, PROJECT12_COORDINATES.cngStopPos.x],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const cngHonking =
    localSec >= HORN_HONK_SEC && localSec <= HORN_HONK_SEC + 1.45;

  // Julhas emerges from CNG at 22.07s, struts to 760, then recoils to 698 when Moti rushes
  const julhasPresent = localSec >= TRUMPET_ENTRY_SEC;
  const isJulhasWalkingOut =
    localSec >= TRUMPET_ENTRY_SEC && localSec < 26.2;
  const julhasWalkX = interpolate(
    localSec,
    [TRUMPET_ENTRY_SEC, 26.2],
    [535, 760],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const julhasRecoilShift = interpolate(
    localSec,
    [MOTI_RUSH_SEC + 0.15, MOTI_RUSH_SEC + 1.2],
    [0, -64],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const julhasX = isJulhasWalkingOut ? julhasWalkX : 760 + julhasRecoilShift;
  const julhasWalkPhase = isJulhasWalkingOut
    ? (localSec - TRUMPET_ENTRY_SEC) * 5.8
    : 0;

  // Moti anticipation, dash-run to hug Julhas, and settle
  const isMotiRunning =
    localSec >= MOTI_RUSH_SEC && localSec < MOTI_RUSH_SEC + 1.6;
  const motiX = interpolate(
    localSec,
    [MOTI_RUSH_SEC, MOTI_RUSH_SEC + 1.6],
    [MOTI_WAIT_X, MOTI_HUG_X],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const motiWalkPhase = isMotiRunning
    ? (localSec - MOTI_RUSH_SEC) * 10.5
    : 0;

  const motiAntic = computeAnticipation(frame, MOTI_RUSH_FRAME, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const julhasRecoilSquash = computeSquashStretch(
    frame,
    JULHAS_RECOIL_FRAME,
    FPS,
    0.16
  );
  const julhasFollow = computeFollowThrough(frame, JULHAS_RECOIL_FRAME, FPS, {
    amplitude: 6,
  });

  // Julhas acting progression
  const isJulhasPanicking =
    localSec >= MOTI_RUSH_SEC + 0.1 && localSec < 57.5;
  const isJulhasWavingStop = localSec >= 57.5 && localSec < 63.0;
  const isJulhasClutchesBriefcase = localSec >= 67.5 && localSec < 75.5;

  const julhasGesture = isJulhasWalkingOut
    ? "idle"
    : isJulhasPanicking
      ? "armsOutPanic"
      : isJulhasWavingStop
        ? "waveOff"
        : isJulhasClutchesBriefcase
          ? "handOnHeart"
          : localSec >= 36.0 && localSec < 44.6
            ? "waveOff"
            : localSec >= 92.8
              ? "comfortReach"
              : "idle";

  const julhasExpression = isJulhasPanicking
    ? "scared"
    : localSec >= 35.8 && localSec < 44.6
      ? "angry"
      : isJulhasWavingStop || isJulhasClutchesBriefcase
        ? "angry"
        : "gentle";

  // Briefcase rests cleanly at Julhas's left foot during both-hands panic so arms never clip
  const briefcaseDropped = isJulhasPanicking;
  const briefcaseX = briefcaseDropped
    ? julhasX - 66
    : isJulhasClutchesBriefcase
      ? julhasX - 18
      : julhasX - 54;
  const briefcaseY = briefcaseDropped
    ? 693
    : isJulhasClutchesBriefcase
      ? 588
      : isJulhasWalkingOut
        ? 608 + Math.sin(julhasWalkPhase) * 3
        : 606;

  // Moti acting progression
  const motiGesture = isMotiRunning
    ? "idle"
    : localSec >= 44.8 && localSec < MOTI_RUSH_SEC
      ? "plead"
      : localSec >= MOTI_RUSH_SEC + 1.6 && localSec < 57.0
        ? "hugRight"
        : localSec >= 62.2 && localSec < 68.0
          ? "comfortReach"
          : "idle";

  // Tekka & Kader staggered reactions (zero twin acting!)
  const tekkaWhispering = localSec >= 73.4 && localSec < 81.2;
  const kaderSmirking = localSec >= 74.2 && localSec < 88.2;

  return (
    <AbsoluteFill style={{ backgroundColor: "#fde68a" }}>
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <div style={{ width: 1920, height: 1080, position: "relative" }}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0 }}
          >
            <VillageRoadYardBackdrop />

            <AmbientSceneLayer
              {...PROJECT12_AMBIENT_MAP.scene2}
              scatterAtFrames={[CNG_ARRIVE_FRAME, HORN_HONK_FRAME, MOTI_RUSH_FRAME]}
              cameraZoom={currentZoom}
              fps={FPS}
            />

            {/* Yellow CNG Auto arriving & parked */}
            {cngVisible && (
              <YellowCngAuto
                x={cngX}
                y={PROJECT12_COORDINATES.cngStopPos.y}
                scale={1.02}
                isMoving={isCngMoving}
                honking={cngHonking}
              />
            )}

            {/* Right-side Bystanders watching */}
            <VillagerCharacter
              variant={0}
              x={1525}
              y={bystanderY}
              flip={true}
              lookX={3}
              sweatDrop={true}
              expression={
                localSec >= 88.2 && localSec < 93.0
                  ? "shocked"
                  : localSec >= 49.8 && localSec < 62.0
                    ? "gentle"
                    : "neutral"
              }
              gesture={
                localSec >= 88.2 && localSec < 93.0
                  ? "handOnHeart"
                  : localSec >= 15.8 && localSec < 22.0
                    ? "comfortReach"
                    : "idle"
              }
              mouthOpen={bystanderMouth}
            />
            <VillagerCharacter
              variant={1}
              x={1665}
              y={bystanderY}
              flip={true}
              lookX={3}
              sweatDrop={true}
              expression={localSec >= 50.0 && localSec < 62.0 ? "shocked" : "neutral"}
              gesture={localSec >= 50.5 && localSec < 56.5 ? "coverFace" : "idle"}
            />

            {/* Kader (cool, skeptical, staggered from Tekka) */}
            <KaderCharacter
              x={KADER_X}
              y={kaderY}
              flip={true}
              lookX={3}
              sweatDrop={localSec < 70.0}
              expression={kaderSmirking ? "gentle" : "neutral"}
              gesture={
                localSec >= 81.2 && localSec < 88.2
                  ? "waveOff"
                  : "idle"
              }
              headTilt={kaderSmirking ? -5 : 1}
              bodyLean={kaderSmirking ? -3 : 0}
              mouthOpen={kaderMouth}
            />

            {/* Tekka (excitable, leaning/whispering to Kader) */}
            <TekkaCharacter
              x={TEKKA_X}
              y={tekkaY}
              flip={!tekkaWhispering}
              lookX={3}
              sweatDrop={true}
              expression={
                localSec >= 15.8 && localSec < 22.2
                  ? "shocked"
                  : tekkaWhispering
                    ? "gentle"
                    : "neutral"
              }
              gesture={
                localSec >= 15.8 && localSec < 22.2
                  ? "comfortReach"
                  : tekkaWhispering
                    ? "plead"
                    : localSec >= 50.2 && localSec < 57.0
                      ? "handsOnHead"
                      : "idle"
              }
              bodyLean={tekkaWhispering ? 5 : 0}
              headTilt={tekkaWhispering ? 4 : 0}
              mouthOpen={tekkaMouth}
            />

            {/* Moti Sordar (waits eagerly -> runs to hug Julhas -> backs off respectfully) */}
            <MotiCharacter
              x={motiX}
              y={motiY}
              flip={true}
              pose={isMotiRunning ? "sideRun" : "front"}
              walkPhase={motiWalkPhase}
              lookX={3}
              withShawl={true}
              withCane={!isMotiRunning}
              sweatDrop={localSec < 44.5}
              expression={
                localSec >= 55.2 && localSec < 62.5
                  ? "ashamed"
                  : localSec >= 44.7 && localSec < 55.2
                    ? "gentle"
                    : "neutral"
              }
              gesture={motiGesture}
              bodyLean={localSec >= 44.8 && localSec < 55.2 ? 6 : 0}
              headTilt={localSec >= 55.2 && localSec < 62.5 ? 6 : -2}
              squashX={
                localSec >= MOTI_RUSH_SEC - 0.35 && localSec < MOTI_RUSH_SEC + 0.9
                  ? motiAntic.squashX
                  : 1
              }
              squashY={
                localSec >= MOTI_RUSH_SEC - 0.35 && localSec < MOTI_RUSH_SEC + 0.9
                  ? motiAntic.squashY
                  : 1
              }
              mouthOpen={motiMouth}
            />

            {/* Julhas ("JJ") emerging in sweaty black velvet coat + cheap sunglasses */}
            {julhasPresent && (
              <>
                <JulhasCharacter
                  x={julhasX}
                  y={julhasY}
                  pose={isJulhasWalkingOut ? "sideWalk" : "front"}
                  walkPhase={julhasWalkPhase}
                  lookX={3}
                  variant="londonSuit"
                  sweatStains={true}
                  sweatDrop={true}
                  expression={julhasExpression}
                  gesture={julhasGesture}
                  bodyLean={isJulhasPanicking ? -7 : -2}
                  headTilt={localSec >= 35.8 && localSec < 44.6 ? 4 : -3}
                  squashX={julhasRecoilSquash.scaleX}
                  squashY={julhasRecoilSquash.scaleY}
                  followThroughLag={julhasFollow}
                  mouthOpen={julhasMouth}
                />
                <RedBriefcaseProp
                  x={briefcaseX}
                  y={briefcaseY}
                  scale={0.62}
                  rotation={briefcaseDropped ? -8 : 0}
                  state="closed"
                />
              </>
            )}
          </svg>

          {/* Speed lines on CNG arrival and Moti rush */}
          <SpeedLines
            startFrame={CNG_ARRIVE_FRAME}
            durationFrames={6}
            direction="right"
            color="#fef9c3"
            opacity={0.52}
            count={16}
          />
          <SpeedLines
            startFrame={MOTI_RUSH_FRAME}
            durationFrames={6}
            direction="left"
            color="#fef08a"
            opacity={0.62}
            count={16}
          />

          <DustMotes count={26} color="#fef08a" />
        </div>
      </CameraShotRig>

      {/* Harsh scorching noon sun glare */}
      <DramaticSpotlight
        xPct={81}
        yPct={12}
        color="rgba(254, 240, 138, 0.24)"
        darkness={0.14}
      />
      <CinematicVignette strength={0.16} />
    </AbsoluteFill>
  );
};
