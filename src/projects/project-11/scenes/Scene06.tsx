import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CinematicVignette,
  DramaticSpotlight,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import { ArifDrawingRoomBackdrop } from "../components/Backdrops";
import {
  ArifCharacter,
  PoliceGuardCharacter,
  SharminCharacter,
  TanvirCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const s6Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s6Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s6Start).toFixed(3)),
  ...extra,
});

const TABLE_KNOCK_SEC = 580.37 - SCENE_TIMES.s6Start; // ~27.65s
const TABLE_KNOCK_FRAME = Math.round(TABLE_KNOCK_SEC * FPS);
const DOC_PULL_SEC = 601.94 - SCENE_TIMES.s6Start; // ~49.22s
const DOC_PULL_FRAME = Math.round(DOC_PULL_SEC * FPS);
const ARIF_KNEEL_SEC = 627.5 - SCENE_TIMES.s6Start; // ~74.78s
const ARIF_KNEEL_FRAME = Math.round(ARIF_KNEEL_SEC * FPS);

const SCENE6_SHOTS: CameraShot[] = [
  // seg 60 (553.07-562.51s): Wide drawing room, open door + police guard, Tanvir enters
  s6Shot("S131", { fromZoom: 1.0, toZoom: 1.1, focusX: 840, focusY: 480 }),
  s6Shot("S132", { fromZoom: 1.45, toZoom: 1.56, focusX: 1030, focusY: 475 }),
  // seg 61 (562.91-570.51s): Trembling Arif & Sharmin; stern Magistrate Tanvir
  s6Shot("S133", {
    fromZoom: 1.58,
    toZoom: 1.72,
    focusX: 1295,
    focusY: 455,
    handheldIntensity: 0.7,
  }),
  s6Shot("S134", { fromZoom: 1.85, toZoom: 1.98, focusX: 740, focusY: 435 }),
  // seg 62 (570.81-580.57s): Sharmin stammers false excuses
  s6Shot("S135", { fromZoom: 1.84, toZoom: 1.96, focusX: 1435, focusY: 440 }),
  s6Shot("S136", { fromZoom: 1.58, toZoom: 1.70, focusX: 1280, focusY: 455 }),
  // seg 63 (580.87-589.19s): Tanvir slams/knocks on table and silences Sharmin
  s6Shot("S137", {
    fromZoom: 1.62,
    toZoom: 1.78,
    focusX: 980,
    focusY: 485,
    handheldIntensity: 1.4,
    shakeEvents: [
      { startFrame: TABLE_KNOCK_FRAME, durationFrames: 12, intensity: 14 },
    ],
  }),
  s6Shot("S138", {
    fromZoom: 1.88,
    toZoom: 2.06,
    focusX: 940,
    focusY: 430,
    handheldIntensity: 1.1,
  }),
  // seg 64 (589.59-597.34s): Arif folds hands begging for forgiveness
  s6Shot("S139", { fromZoom: 1.82, toZoom: 1.98, focusX: 1160, focusY: 438 }),
  s6Shot("S140", { fromZoom: 1.52, toZoom: 1.64, focusX: 1050, focusY: 465 }),
  // seg 65 (597.74-607.26s): Tanvir pulls out official government document
  s6Shot("S141", { fromZoom: 1.62, toZoom: 1.74, focusX: 1160, focusY: 460 }),
  s6Shot("S142", { fromZoom: 1.78, toZoom: 1.92, focusX: 970, focusY: 468 }),
  // seg 66-67 (607.56-626.52s): Tanvir shows lifetime honor & govt shelter approval
  s6Shot("S143", { fromZoom: 1.78, toZoom: 1.90, focusX: 970, focusY: 455 }),
  s6Shot("S144", { fromZoom: 1.64, toZoom: 1.76, focusX: 1295, focusY: 450 }),
  s6Shot("S145", { fromZoom: 1.86, toZoom: 1.98, focusX: 940, focusY: 430 }),
  s6Shot("S146", { fromZoom: 1.48, toZoom: 1.58, focusX: 1090, focusY: 470 }),
  s6Shot("S147", { fromZoom: 1.88, toZoom: 2.02, focusX: 940, focusY: 430 }),
  // seg 68-69 (626.92-639.54s): Arif drops to knees striking forehead in shame
  s6Shot("S148", {
    fromZoom: 1.72,
    toZoom: 1.88,
    focusX: 1150,
    focusY: 495,
    handheldIntensity: 1.2,
    shakeEvents: [
      { startFrame: ARIF_KNEEL_FRAME + 4, durationFrames: 11, intensity: 12 },
    ],
  }),
  s6Shot("S149", {
    fromZoom: 1.88,
    toZoom: 2.0,
    focusX: 1150,
    focusY: 472,
    handheldIntensity: 0.8,
  }),
  s6Shot("S150", { fromZoom: 1.48, toZoom: 1.58, focusX: 1060, focusY: 485 }),
  // seg 70 (639.94-647.78s): Pale Sharmin leans against right wall in defeat
  s6Shot("S151", { fromZoom: 1.85, toZoom: 2.02, focusX: 1520, focusY: 440 }),
  s6Shot("S152", { fromZoom: 1.12, toZoom: 1.02, focusX: 980, focusY: 480 }),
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

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;
  const currentZoom = getActiveZoom(SCENE6_SHOTS, localSec);

  const tanvirMouth = getCharacterMouth("tanvir", globalSec);
  const arifMouth = getCharacterMouth("arif", globalSec);
  const sharminMouth = getCharacterMouth("sharmin", globalSec);

  // Mutually exclusive phases
  const isEntryExcusePhase = globalSec < 580.0;
  const isKnockRebukePhase = globalSec >= 580.0 && globalSec < 589.39;
  const isBegAndDocPhase = globalSec >= 589.39 && globalSec < 626.72;
  const isShameCollapsePhase = globalSec >= 626.72;

  // Tanvir entrance walk (0..2.6s) then steps forward before table knock
  const tanvirEnterX = interpolate(localSec, [0, 2.6], [480, 740], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tanvirWalkingEntry = localSec < 2.6;
  const tanvirKnockStepX = interpolate(
    localSec,
    [TABLE_KNOCK_SEC - 1.1, TABLE_KNOCK_SEC - 0.15],
    [740, 940],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const tanvirWalkingToTable =
    localSec >= TABLE_KNOCK_SEC - 1.1 && localSec < TABLE_KNOCK_SEC - 0.15;

  // Motion physics for table knock, doc pull, and Arif's collapse
  const knockAntic = computeAnticipation(frame, TABLE_KNOCK_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const knockSq = computeSquashStretch(frame, TABLE_KNOCK_FRAME + 4, FPS, 0.15);
  const knockFollow = computeFollowThrough(frame, TABLE_KNOCK_FRAME + 3, FPS, {
    amplitude: 6,
  });

  const docPullSq = computeSquashStretch(frame, DOC_PULL_FRAME, FPS, 0.1);
  const arifKneelAntic = computeAnticipation(frame, ARIF_KNEEL_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.15,
  });
  const arifKneelSq = computeSquashStretch(
    frame,
    ARIF_KNEEL_FRAME + 5,
    FPS,
    0.16
  );
  const arifKneelFollow = computeFollowThrough(
    frame,
    ARIF_KNEEL_FRAME + 3,
    FPS,
    { amplitude: 7 }
  );

  const sharminRetreatX = interpolate(
    globalSec,
    [626.72, 629.2],
    [1435, 1520],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Arif alternating head-strike gestures while kneeling in seg 68-70
  const arifStrikeToggle = Math.floor((localSec - ARIF_KNEEL_SEC) * 1.4) % 2 === 0;

  const policeY = groundYFor("policeGuard", 695);
  const tanvirY = groundYFor("tanvir", 695);
  const arifY = groundYFor("arif", 695);
  const sharminY = groundYFor("sharmin", 695);

  return (
    <AbsoluteFill style={{ backgroundColor: "#e2e8f0", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE6_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <ArifDrawingRoomBackdrop />

          {/* Police Guard standing alert near open main doorway */}
          <PoliceGuardCharacter
            x={265}
            y={policeY}
            lookX={3}
            expression="neutral"
            gesture="idle"
            bodyLean={0}
          />

          {/* Phase 1 (seg 60-62): Tanvir enters sternly, Arif & Sharmin tremble and make excuses */}
          {isEntryExcusePhase && (
            <g>
              <TanvirCharacter
                x={tanvirWalkingEntry ? tanvirEnterX : tanvirKnockStepX}
                y={tanvirY}
                variant="magistrate"
                pose={
                  tanvirWalkingEntry || tanvirWalkingToTable
                    ? "sideWalk"
                    : "front"
                }
                walkPhase={
                  tanvirWalkingEntry || tanvirWalkingToTable
                    ? localSec * 5.6
                    : 0
                }
                lookX={3}
                expression="angry"
                gesture={localSec >= 10.0 ? "handOnHeart" : "idle"}
                bodyLean={3}
                headTilt={-2}
                mouthOpen={tanvirMouth}
              />

              <ArifCharacter
                x={1160}
                y={arifY}
                variant="casual"
                lookX={-3}
                expression={globalSec >= 570.6 ? "ashamed" : "scared"}
                gesture={
                  globalSec >= 562.7 && globalSec < 570.6
                    ? "armsOutPanic"
                    : "idle"
                }
                tremble={true}
                sweatDrop={true}
                bodyLean={3}
                headTilt={globalSec >= 570.6 ? 6 : 2}
                mouthOpen={arifMouth}
              />

              <SharminCharacter
                x={1435}
                y={sharminY}
                lookX={-3}
                expression={globalSec >= 570.6 ? "scared" : "shocked"}
                gesture={globalSec >= 570.6 ? "plead" : "handOnHeart"}
                sweatDrop={true}
                bodyLean={-5}
                headTilt={-4}
                mouthOpen={sharminMouth}
              />
            </g>
          )}

          {/* Phase 2 (seg 63): Tanvir slams/knocks on glass center table and rebukes Sharmin */}
          {isKnockRebukePhase && (
            <g>
              <TanvirCharacter
                x={940}
                y={tanvirY}
                variant="magistrate"
                pose="front"
                lookX={3}
                expression="angry"
                pointingRight={localSec >= TABLE_KNOCK_SEC + 0.6}
                gesture={localSec < TABLE_KNOCK_SEC + 0.6 ? "waveOff" : "idle"}
                bodyLean={7}
                headTilt={-4}
                squashX={
                  localSec < TABLE_KNOCK_SEC + 0.12
                    ? knockAntic.squashX
                    : knockSq.scaleX
                }
                squashY={
                  localSec < TABLE_KNOCK_SEC + 0.12
                    ? knockAntic.squashY
                    : knockSq.scaleY
                }
                followThroughLag={knockFollow}
                mouthOpen={tanvirMouth}
              />

              <ArifCharacter
                x={1160}
                y={arifY}
                variant="casual"
                lookX={-3}
                expression="shocked"
                gesture="handsOnHead"
                tremble={true}
                sweatDrop={true}
                bodyLean={-4}
                headTilt={-3}
                squashX={knockSq.scaleX}
                squashY={knockSq.scaleY}
                mouthOpen={arifMouth}
              />

              <SharminCharacter
                x={1435}
                y={sharminY}
                lookX={-3}
                expression="scared"
                gesture="coverFace"
                tremble={false}
                sweatDrop={true}
                bodyLean={-6}
                headTilt={5}
                mouthOpen={sharminMouth}
              />
            </g>
          )}

          {/* Phase 3 (seg 64-67): Arif folds hands begging; Tanvir pulls out official government document */}
          {isBegAndDocPhase && (
            <g>
              <TanvirCharacter
                x={940}
                y={tanvirY}
                variant="magistrate"
                pose="front"
                lookX={3}
                expression={globalSec >= 618.0 ? "neutral" : "angry"}
                gesture={
                  globalSec >= DOC_PULL_SEC + SCENE_TIMES.s6Start
                    ? "comfortReach"
                    : "idle"
                }
                holdingOfficialDoc={localSec >= DOC_PULL_SEC}
                bodyLean={3}
                headTilt={-3}
                squashX={localSec >= DOC_PULL_SEC ? docPullSq.scaleX : 1}
                squashY={localSec >= DOC_PULL_SEC ? docPullSq.scaleY : 1}
                mouthOpen={tanvirMouth}
              />

              <ArifCharacter
                x={1160}
                y={arifY}
                variant="casual"
                lookX={-3}
                expression={globalSec >= 611.0 ? "shocked" : "crying"}
                gesture={globalSec >= 611.0 ? "handsOnHead" : "plead"}
                tears={globalSec < 611.0}
                tremble={true}
                sweatDrop={globalSec >= 611.0}
                bodyLean={globalSec < 611.0 ? 5 : -3}
                headTilt={globalSec < 611.0 ? 8 : 0}
                mouthOpen={arifMouth}
              />

              <SharminCharacter
                x={1435}
                y={sharminY}
                lookX={-3}
                expression={globalSec >= 611.0 ? "ashamed" : "scared"}
                gesture={globalSec >= 611.0 ? "handOnHeart" : "coverFace"}
                sweatDrop={true}
                bodyLean={-6}
                headTilt={4}
                mouthOpen={sharminMouth}
              />
            </g>
          )}

          {/* Phase 4 (seg 68-70): Arif collapses to knees striking forehead; pale Sharmin leans against right wall */}
          {isShameCollapsePhase && (
            <g>
              <TanvirCharacter
                x={940}
                y={tanvirY}
                variant="magistrate"
                pose="front"
                lookX={3}
                expression="neutral"
                holdingOfficialDoc={true}
                gesture="idle"
                bodyLean={1}
                headTilt={-2}
                mouthOpen={tanvirMouth}
              />

              <ArifCharacter
                x={1150}
                y={arifY}
                variant="casual"
                pose={localSec < ARIF_KNEEL_SEC ? "front" : "kneel"}
                lookX={-3}
                expression="crying"
                gesture={
                  localSec < ARIF_KNEEL_SEC
                    ? "armsOutPanic"
                    : arifStrikeToggle
                      ? "handsOnHead"
                      : "coverFace"
                }
                tears={true}
                tremble={true}
                bodyLean={6}
                headTilt={10}
                squashX={
                  localSec < ARIF_KNEEL_SEC + 0.15
                    ? arifKneelAntic.squashX
                    : arifKneelSq.scaleX
                }
                squashY={
                  localSec < ARIF_KNEEL_SEC + 0.15
                    ? arifKneelAntic.squashY
                    : arifKneelSq.scaleY
                }
                followThroughLag={arifKneelFollow}
                mouthOpen={arifMouth}
              />

              <SharminCharacter
                x={sharminRetreatX}
                y={sharminY}
                lookX={-3}
                expression={globalSec >= 639.9 ? "ashamed" : "scared"}
                gesture="handOnHeart"
                sweatDrop={true}
                bodyLean={-7}
                headTilt={6}
                mouthOpen={sharminMouth}
              />
            </g>
          )}
        </svg>

        <SpeedLines
          startFrame={TABLE_KNOCK_FRAME}
          durationFrames={5}
          direction="radial"
          color="#fef08a"
          opacity={0.72}
        />
        <SpeedLines
          startFrame={ARIF_KNEEL_FRAME + 2}
          durationFrames={5}
          direction="radial"
          color="#f8fafc"
          opacity={0.62}
        />
        <DramaticSpotlight
          xPct={currentZoom > 1.7 ? 50 : 54}
          yPct={45}
          color="rgba(226, 232, 240, 0.14)"
          darkness={0.34}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.28} />
    </AbsoluteFill>
  );
};
