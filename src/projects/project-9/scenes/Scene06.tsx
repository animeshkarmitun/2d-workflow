import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  CanalBundBackdrop,
  PROJECT9_AMBIENT_MAP,
  PROJECT9_COORDINATES,
} from "../components/Backdrops";
import {
  FazluCharacter,
  MokbulCharacter,
  RohmatCharacter,
  SpadeProp,
  SujonCharacter,
  groundYFor,
} from "../components/Cast";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";
import {
  buildSceneShots,
  computeActiveZoom,
  isSegActive,
  seg,
} from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s6Start;
const SCENE_END = SCENE_TIMES.s6End;
const GROUND_Y = PROJECT9_COORDINATES.groundY;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const fazluMouth = getCharacterMouth("fazlu", globalSec);
  const rohmatMouth = getCharacterMouth("rohmat", globalSec);
  const mokbulMouth = getCharacterMouth("mokbul", globalSec);
  const sujonMouth = getCharacterMouth("sujon", globalSec);

  const fazluY = groundYFor("fazlu", GROUND_Y);
  const rohmatY = groundYFor("rohmat", GROUND_Y);
  const mokbulY = groundYFor("mokbul", GROUND_Y);
  const sujonY = groundYFor("sujon", GROUND_Y);

  // Story beat timestamps (segments 73..81)
  const claySettleSec = seg(73).startSec + 2.4;
  const rohmatEnterSec = seg(74).startSec;
  const holdHandsStartSec = seg(75).startSec + 0.6;
  const holdHandsContactSec = seg(75).startSec + 2.6;
  const cornerCutSec = seg(78).startSec;
  const mokbulTouchShoulderSec = seg(78).startSec + 4.4;
  const sujonConfessSec = seg(80).startSec;
  const mokbulAdviceSec = seg(81).startSec;

  const claySettleFrame = toLocalFrame(claySettleSec);
  const holdContactFrame = toLocalFrame(holdHandsContactSec);
  const shoulderTouchFrame = toLocalFrame(mokbulTouchShoulderSec);

  // Dynamic shot sequence (cuts every 3-5.4s)
  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        // Seg 73: Golden dusk canal & repaired bamboo-clay bund
        if (midSec < rohmatEnterSec) {
          return idx === 0
            ? {
                fromZoom: 1.04,
                toZoom: 1.15,
                focusX: 1120,
                focusY: 475,
                shakeEvents: [
                  {
                    startFrame: claySettleFrame,
                    durationFrames: 10,
                    intensity: 4,
                  },
                ],
              }
            : {
                fromZoom: 1.46,
                toZoom: 1.58,
                focusX: 1070,
                focusY: 470,
              };
        }
        // Seg 74: Rohmat marvels at clear canal water
        if (midSec < seg(75).startSec) {
          return { fromZoom: 1.5, toZoom: 1.64, focusX: 1180, focusY: 460 };
        }
        // Seg 75..77: Rohmat grasps Fazlu's hands warmly
        if (midSec < cornerCutSec) {
          if (midSec < seg(76).startSec) {
            return { fromZoom: 1.48, toZoom: 1.62, focusX: 1070, focusY: 475 };
          }
          if (midSec < seg(77).startSec) {
            return idx % 2 === 0
              ? { fromZoom: 1.85, toZoom: 1.96, focusX: 1146, focusY: 445 }
              : { fromZoom: 1.52, toZoom: 1.64, focusX: 1070, focusY: 475 };
          }
          return { fromZoom: 1.84, toZoom: 1.94, focusX: 995, focusY: 445 };
        }
        // Seg 78..79: Cut to corner where Sujon stands ashamed & Mokbul comforts
        if (midSec < sujonConfessSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.48, toZoom: 1.6, focusX: 460, focusY: 470 }
            : { fromZoom: 1.82, toZoom: 1.94, focusX: 395, focusY: 445 };
        }
        // Seg 80: Tight close-up on tearful Sujon confessing
        if (midSec < mokbulAdviceSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.88, toZoom: 2.02, focusX: 520, focusY: 450 }
            : { fromZoom: 1.54, toZoom: 1.64, focusX: 458, focusY: 465 };
        }
        // Seg 81: Mokbul warm closing guidance
        return { fromZoom: 1.82, toZoom: 1.94, focusX: 395, focusY: 445 };
      }),
    [
      claySettleFrame,
      cornerCutSec,
      mokbulAdviceSec,
      rohmatEnterSec,
      sujonConfessSec,
    ]
  );

  const activeZoom = computeActiveZoom(shots, localSec);

  // Fazlu & Rohmat positioning + physical hand-holding contact (~151px apart)
  const clayPatSquash = computeSquashStretch(
    frame,
    claySettleFrame,
    FPS,
    0.1
  );
  const fazluPatLean =
    globalSec < seg(74).startSec
      ? interpolate(
          globalSec,
          [SCENE_START, claySettleSec, seg(74).startSec],
          [7, 5, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  const rohmatEnterT = interpolate(
    globalSec,
    [rohmatEnterSec, rohmatEnterSec + 2.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const rohmatApproachT = interpolate(
    globalSec,
    [holdHandsStartSec, holdHandsContactSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Fazlu x=995, Rohmat x=1146 -> exact 151px (~150 * scale) for holdHandRight + holdHandLeft
  const rohmatX =
    globalSec < holdHandsStartSec
      ? interpolate(rohmatEnterT, [0, 1], [1420, 1255])
      : interpolate(rohmatApproachT, [0, 1], [1255, 1146]);
  const rohmatWalking =
    (globalSec >= rohmatEnterSec && rohmatEnterT < 0.96) ||
    (globalSec >= holdHandsStartSec && rohmatApproachT < 0.96);
  const isHoldingHands =
    globalSec >= holdHandsContactSec && globalSec < cornerCutSec + 1.0;

  const holdBounce = computeSquashStretch(frame, holdContactFrame, FPS, 0.1);
  const rohmatFollow = computeFollowThrough(frame, holdContactFrame, FPS, {
    delayFrames: 2,
    amplitude: 4,
  });

  // Mokbul & Sujon corner positioning + shoulder comfort (~125px apart)
  const mokbulWalkT = interpolate(
    globalSec,
    [cornerCutSec + 0.8, mokbulTouchShoulderSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  // Mokbul x=395, Sujon x=520 -> exact 125px (~125 * scale) for comfortReach shoulder pat
  const mokbulX = interpolate(mokbulWalkT, [0, 1], [210, 395]);
  const mokbulWalking =
    globalSec >= cornerCutSec + 0.8 && mokbulWalkT < 0.96;
  const isMokbulComforting = globalSec >= mokbulTouchShoulderSec;
  const shoulderSquash = computeSquashStretch(
    frame,
    shoulderTouchFrame,
    FPS,
    0.09
  );
  const sujonFollow = computeFollowThrough(frame, shoulderTouchFrame, FPS, {
    delayFrames: 3,
    amplitude: 4,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <CanalBundBackdrop timeOfDay="dusk" bundState="repaired" />

          <AmbientSceneLayer
            {...PROJECT9_AMBIENT_MAP.scene6}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Left Bund Corner: Penitent Sujon & Comforting Mokbul (cut in at seg 78 so no left-edge sliver during seg 74-75) */}
          {globalSec >= cornerCutSec && (
            <>
              <SujonCharacter
                x={520}
                y={sujonY}
                lookX={-3}
                expression={globalSec >= sujonConfessSec ? "sad" : "ashamed"}
                gesture={
                  globalSec >= sujonConfessSec && globalSec < mokbulAdviceSec
                    ? "plead"
                    : "handOnHeart"
                }
                headTilt={globalSec >= sujonConfessSec ? 10 : 8}
                bodyLean={-3}
                tears={globalSec >= sujonConfessSec}
                squashX={shoulderSquash.scaleX}
                squashY={shoulderSquash.scaleY}
                followThroughLag={sujonFollow}
                mouthOpen={sujonMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.28}
              />

              <MokbulCharacter
                x={mokbulX}
                y={mokbulY}
                pose={mokbulWalking ? "sideWalk" : "front"}
                walkPhase={mokbulWalking ? frame * 0.34 : 0}
                lookX={3}
                umbrella="folded"
                expression="gentle"
                gesture={isMokbulComforting ? "comfortReach" : "idle"}
                bodyLean={isMokbulComforting ? 3 : 0}
                headTilt={isSegActive(81, globalSec) ? -3 : 0}
                mouthOpen={mokbulMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.28}
              />
            </>
          )}

          {/* Planted Spade on Fazlu's Left Side (zero collision with right-hand clasp) */}
          <SpadeProp
            x={905}
            y={GROUND_Y - 10}
            scale={0.96}
            rot={-10}
            muddy={true}
            showShadow={true}
          />

          {/* Repaired Bund Right-Center: Fazlu & Grateful Rohmat */}
          <FazluCharacter
            x={995}
            y={fazluY}
            lookX={3}
            headGamcha={false}
            spade={false}
            sweatDrop={globalSec < cornerCutSec}
            expression="relieved"
            gesture={
              isHoldingHands
                ? "holdHandRight"
                : fazluMouth > 0.12
                  ? "handOnHeart"
                  : globalSec < seg(74).startSec
                    ? "comfortReach"
                    : "idle"
            }
            headTilt={isHoldingHands ? 4 : -1}
            bodyLean={isHoldingHands ? 2 : fazluPatLean}
            squashX={Number(
              (clayPatSquash.scaleX * holdBounce.scaleX).toFixed(4)
            )}
            squashY={Number(
              (clayPatSquash.scaleY * holdBounce.scaleY).toFixed(4)
            )}
            mouthOpen={fazluMouth}
            rimLightColor="#fde68a"
            rimLightOpacity={0.32}
          />

          <RohmatCharacter
            x={rohmatX}
            y={rohmatY}
            pose={
              globalSec >= rohmatEnterSec && rohmatEnterT < 0.96
                ? "sideRun"
                : rohmatWalking
                  ? "sideWalk"
                  : "front"
            }
            flip={rohmatWalking}
            walkPhase={rohmatWalking ? frame * 0.38 : 0}
            lookX={-3}
            expression={isHoldingHands ? "gentle" : "relieved"}
            gesture={
              isHoldingHands
                ? "holdHandLeft"
                : rohmatMouth > 0.12
                  ? "handOnHeart"
                  : "idle"
            }
            tears={isSegActive(76, globalSec)}
            headTilt={isHoldingHands ? -4 : 0}
            bodyLean={isHoldingHands ? -4 : 0}
            squashX={holdBounce.scaleX}
            squashY={holdBounce.scaleY}
            followThroughLag={rohmatFollow}
            mouthOpen={rohmatMouth}
            rimLightColor="#fde68a"
            rimLightOpacity={0.32}
          />
        </svg>

        <DustMotes count={22} color="rgba(253, 224, 71, 0.52)" />
      </CameraShotRig>

      <CinematicVignette strength={0.26} />
    </AbsoluteFill>
  );
};
