import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  MokbulCharacter,
  NurbanuCharacter,
  SujonCharacter,
  groundYFor,
} from "../components/Cast";
import {
  DispensaryInteriorBackdrop,
  PROJECT9_COORDINATES,
} from "../components/Backdrops";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";
import { buildSceneShots, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s2Start;
const SCENE_END = SCENE_TIMES.s2End;
const GROUND_Y = PROJECT9_COORDINATES.groundY;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const mokbulMouth = getCharacterMouth("mokbul", globalSec);
  const sujonMouth = getCharacterMouth("sujon", globalSec);
  const nurbanuMouth = getCharacterMouth("nurbanu", globalSec);

  const mokbulY = groundYFor("mokbul", GROUND_Y);
  const sujonY = groundYFor("sujon", GROUND_Y);
  const nurbanuY = groundYFor("nurbanu", GROUND_Y);

  // Key dramatic timestamps from GLOBAL_VOICE_SEGMENTS & TIMED_SFX_CUES
  const bottleHitSec = seg(15).startSec + 3.4;
  const nurbanuEnterSec = seg(21).startSec + 0.5;
  const sujonStepSec = seg(27).startSec;
  const gripSec = seg(29).startSec + 0.65;
  const releaseGripSec = seg(31).startSec;

  const bottleHitFrame = toLocalFrame(bottleHitSec);
  const gripFrame = toLocalFrame(gripSec);

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        // Seg 15: Wide dispensary establishing + Sujon slamming bottle near shelf
        if (midSec < seg(16).startSec) {
          return idx === 0
            ? { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 480 }
            : {
                fromZoom: 1.48,
                toZoom: 1.62,
                focusX: 1340,
                focusY: 480,
                shakeEvents: [
                  { startFrame: bottleHitFrame, durationFrames: 10, intensity: 10 },
                ],
              };
        }
        // Seg 16: Sujon ranting at cabinet
        if (midSec < seg(17).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.94, toZoom: 2.04, focusX: 1365, focusY: 455 }
            : { fromZoom: 1.46, toZoom: 1.56, focusX: 1050, focusY: 475 };
        }
        // Segs 17..18: Mokbul calmly writing prescription & chiding Sujon
        if (midSec < seg(19).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.22, toZoom: 1.32, focusX: 1030, focusY: 475 }
            : { fromZoom: 2.02, toZoom: 2.12, focusX: 755, focusY: 445 };
        }
        // Seg 19: Sujon complaining about Fazlu
        if (midSec < seg(20).startSec) {
          return { fromZoom: 1.94, toZoom: 2.04, focusX: 1365, focusY: 455 };
        }
        // Seg 20: Mokbul's wisdom ("ঘা হইছে মানুষের পায়ে...")
        if (midSec < seg(21).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.22, toZoom: 1.32, focusX: 1030, focusY: 475 }
            : { fromZoom: 2.02, toZoom: 2.12, focusX: 755, focusY: 445 };
        }
        // Segs 21..22: Curtain rustles -> Nurbanu rushes in crying
        if (midSec < seg(23).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.38,
                toZoom: 1.52,
                focusX: 430,
                focusY: 475,
                handheldIntensity: 0.4,
              }
            : { fromZoom: 1.86, toZoom: 1.98, focusX: 465, focusY: 458 };
        }
        // Seg 23: Mokbul comforting Nurbanu
        if (midSec < seg(24).startSec) {
          return { fromZoom: 1.5, toZoom: 1.62, focusX: 640, focusY: 470 };
        }
        // Seg 24: Nurbanu explaining shallow-tubewell pipe mistake
        if (midSec < seg(25).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.86, toZoom: 1.98, focusX: 465, focusY: 458 }
            : { fromZoom: 1.48, toZoom: 1.58, focusX: 650, focusY: 475 };
        }
        // Seg 25: Sujon gasps in shock
        if (midSec < seg(26).startSec) {
          return { fromZoom: 1.94, toZoom: 2.04, focusX: 1365, focusY: 452 };
        }
        // Seg 26: Nurbanu weeping about Chaitra saline water
        if (midSec < seg(27).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.82, toZoom: 1.94, focusX: 465, focusY: 458 }
            : { fromZoom: 1.44, toZoom: 1.54, focusX: 740, focusY: 475 };
        }
        // Seg 27: Sujon steps forward threatening public shalish
        if (midSec < seg(28).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.54,
                toZoom: 1.68,
                focusX: 1080,
                focusY: 470,
                handheldIntensity: 0.45,
              }
            : { fromZoom: 1.88, toZoom: 2.0, focusX: 1058, focusY: 452 };
        }
        // Segs 28..29: Mokbul rises swiftly and grips Sujon's wrist!
        if (midSec < seg(30).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.52,
                toZoom: 1.66,
                focusX: 985,
                focusY: 475,
                handheldIntensity: 0.55,
                shakeEvents: [
                  { startFrame: gripFrame, durationFrames: 12, intensity: 11 },
                ],
              }
            : { fromZoom: 1.88, toZoom: 2.0, focusX: 910, focusY: 445 };
        }
        // Segs 30..32: Mokbul's firm dignity lesson + heading out
        return idx % 2 === 0
          ? { fromZoom: 1.86, toZoom: 1.98, focusX: 910, focusY: 445 }
          : { fromZoom: 1.46, toZoom: 1.56, focusX: 780, focusY: 475 };
      }),
    [bottleHitFrame, gripFrame]
  );

  // Shelf bottle rattle on Sujon's slam
  const bottleShake =
    globalSec >= bottleHitSec && globalSec < bottleHitSec + 1.8
      ? interpolate(
          globalSec,
          [bottleHitSec, bottleHitSec + 0.25, bottleHitSec + 1.8],
          [0, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  // Nurbanu entry from curtained doorway (x=250 -> 465)
  const nurbanuPresent = globalSec >= nurbanuEnterSec;
  const nurbanuWalkT = interpolate(
    globalSec,
    [nurbanuEnterSec, nurbanuEnterSec + 1.65],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const nurbanuX = interpolate(nurbanuWalkT, [0, 1], [250, 465]);
  const nurbanuWalking = nurbanuPresent && nurbanuWalkT < 0.96;

  // Sujon steps from cabinet (1300) toward center (1058) on seg 27
  const sujonStepT = interpolate(
    globalSec,
    [sujonStepSec, sujonStepSec + 1.6],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const sujonX = interpolate(sujonStepT, [0, 1], [1300, 1058]);
  const sujonStepping =
    globalSec >= sujonStepSec && sujonStepT < 0.95;

  // Mokbul rises & steps from desk (805) to 910 to lock wrists with Sujon (1058)
  const mokbulStepT = interpolate(
    globalSec,
    [seg(28).startSec, gripSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const mokbulX = interpolate(mokbulStepT, [0, 1], [805, 910]);
  const mokbulStepping =
    globalSec >= seg(28).startSec && mokbulStepT < 0.95;

  // Exact physical wrist-grip window (seg 29..31)
  const isGrippingWrist =
    globalSec >= gripSec && globalSec < releaseGripSec;
  const gripAntic = computeAnticipation(frame, gripFrame, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.12,
  });
  const gripSquash = computeSquashStretch(frame, gripFrame, FPS, 0.14);
  const sujonGripFollow = computeFollowThrough(frame, gripFrame, FPS, {
    delayFrames: 2,
    amplitude: 5,
  });

  // Eyelines: Nurbanu (x=465) always looks right (+3).
  // Mokbul looks left (-3) when comforting Nurbanu (segs 22..26), right (+3) toward Sujon otherwise.
  // Sujon always looks left (-3).
  const mokbulLookX =
    globalSec >= seg(22).startSec && globalSec < seg(27).startSec ? -3 : 3;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <DispensaryInteriorBackdrop bottleShake={bottleShake} />

          {/* Nurbanu enters through doorway (Segs 21..32, x = 465, lookX = 3) */}
          {nurbanuPresent && (
            <NurbanuCharacter
              x={nurbanuX}
              y={nurbanuY}
              pose={nurbanuWalking ? "sideWalk" : "front"}
              walkPhase={nurbanuWalking ? frame * 0.4 : 0}
              lookX={3}
              expression={
                globalSec >= seg(31).startSec
                  ? "relieved"
                  : globalSec >= seg(27).startSec
                    ? "scared"
                    : "crying"
              }
              gesture={
                globalSec >= seg(31).startSec
                  ? "handOnHeart"
                  : globalSec >= seg(24).startSec
                    ? "plead"
                    : "coverFace"
              }
              tears={globalSec < seg(31).startSec}
              tremble={globalSec >= seg(21).startSec && globalSec < seg(27).startSec}
              headTilt={globalSec >= seg(24).startSec && globalSec < seg(31).startSec ? 5 : 0}
              bodyLean={nurbanuWalking ? 4 : 2}
              mouthOpen={nurbanuMouth}
            />
          )}

          {/* Mokbul Doctor (x = 805 -> 910) */}
          <MokbulCharacter
            x={mokbulX}
            y={mokbulY}
            pose={mokbulStepping ? "sideWalk" : "front"}
            walkPhase={mokbulStepping ? frame * 0.36 : 0}
            lookX={mokbulLookX}
            prescriptionPad={globalSec < seg(22).startSec}
            expression={
              globalSec >= seg(28).startSec && globalSec < seg(31).startSec
                ? "angry"
                : "gentle"
            }
            gesture={
              isGrippingWrist
                ? "holdHandRight"
                : mokbulLookX === -3
                  ? "reachLeft"
                  : globalSec >= seg(31).startSec
                    ? "handOnHeart"
                    : globalSec >= seg(20).startSec &&
                        globalSec < seg(21).startSec
                      ? "comfortReach"
                      : "idle"
            }
            headTilt={
              mokbulLookX === -3
                ? -6
                : globalSec >= seg(30).startSec
                  ? 3
                  : 0
            }
            bodyLean={isGrippingWrist ? 5 : 2}
            squashX={
              gripAntic.phase === "windup"
                ? gripAntic.squashX
                : gripSquash.scaleX
            }
            squashY={
              gripAntic.phase === "windup"
                ? gripAntic.squashY
                : gripSquash.scaleY
            }
            mouthOpen={mokbulMouth}
          />

          {/* Sujon (x = 1300 -> 1058, lookX = -3) */}
          <SujonCharacter
            x={sujonX}
            y={sujonY}
            pose={sujonStepping ? "sideWalk" : "front"}
            flip={sujonStepping}
            walkPhase={sujonStepping ? frame * 0.42 : 0}
            lookX={-3}
            medicineBottle={
              globalSec >= seg(15).startSec + 1.5 &&
              globalSec < bottleHitSec + 1.0
            }
            expression={
              isGrippingWrist
                ? "shocked"
                : globalSec >= releaseGripSec
                  ? "ashamed"
                  : globalSec >= seg(25).startSec &&
                      globalSec < seg(27).startSec
                    ? "shocked"
                    : "angry"
            }
            gesture={
              isGrippingWrist
                ? "holdHandLeft"
                : globalSec >= releaseGripSec
                  ? "idle"
                  : globalSec >= seg(27).startSec
                    ? "armsOutPanic"
                    : globalSec >= seg(25).startSec &&
                        globalSec < seg(26).startSec
                      ? "armsOutPanic"
                      : globalSec >= seg(16).startSec &&
                          globalSec < seg(17).startSec
                        ? "waveOff"
                        : "idle"
            }
            sweatDrop={
              isGrippingWrist ||
              (globalSec >= seg(25).startSec && globalSec < seg(27).startSec)
            }
            tremble={globalSec >= seg(27).startSec && globalSec < gripSec}
            headTilt={
              globalSec >= releaseGripSec
                ? 9
                : isGrippingWrist
                  ? -4 + sujonGripFollow
                  : 0
            }
            bodyLean={isGrippingWrist ? -3 : -4}
            squashX={gripSquash.scaleX}
            squashY={gripSquash.scaleY}
            followThroughLag={sujonGripFollow}
            mouthOpen={sujonMouth}
          />
        </svg>

        <SpeedLines
          startFrame={bottleHitFrame}
          durationFrames={5}
          direction="left"
          color="#fef3c7"
          opacity={0.68}
        />
        <SpeedLines
          startFrame={gripFrame}
          durationFrames={6}
          direction="radial"
          color="#fbbf24"
          opacity={0.78}
        />

        <DustMotes count={18} color="rgba(254, 243, 199, 0.48)" />

        {isGrippingWrist && (
          <DramaticSpotlight
            xPct={52}
            yPct={45}
            color="rgba(251, 191, 36, 0.14)"
            darkness={0.46}
          />
        )}
      </CameraShotRig>

      <CinematicVignette strength={isGrippingWrist ? 0.38 : 0.24} />
    </AbsoluteFill>
  );
};
