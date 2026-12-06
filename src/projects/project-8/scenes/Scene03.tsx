import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { computeFollowThrough } from "../../../lib/cartoonMotion";
import {
  BrassKeyring,
  MahoganyCashChest,
  MalekMaster,
  Ratan,
  groundYFor,
} from "../components/Cast";
import {
  MalekStoreInteriorDayBG,
  PROJECT8_COORDINATES,
} from "../components/Backdrops";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";
import { buildSceneShots, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s3Start;
const SCENE_END = SCENE_TIMES.s3End;
const GROUND_Y = PROJECT8_COORDINATES.groundY;
const CHEST_POS = PROJECT8_COORDINATES.interiorChestPos;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const malekMouth = getCharacterMouth("malek", globalSec);
  const ratanMouth = getCharacterMouth("ratan", globalSec);

  const malekY = groundYFor("malek", GROUND_Y);
  const ratanY = groundYFor("ratan", GROUND_Y);

  // Key story beats (segments 44..62)
  const keyHandoverSec = seg(51).startSec + 1.5; // 428.99s
  const keyInsertStart = seg(51).startSec + 3.2; // 430.69s
  const keyInsertEnd = seg(51).endSec + 0.3; // 435.63s
  const panicSec = seg(53).startSec; // 447.07s
  const shoulderTouchSec = seg(56).startSec; // 476.18s
  const departSec = seg(60).startSec + 4.0; // 511.39s

  const touchFrame = toLocalFrame(shoulderTouchSec);
  const touchFollow = computeFollowThrough(frame, touchFrame + 4, FPS, {
    delayFrames: 2,
    amplitude: 4,
  });

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        if (midSec < seg(46).startSec) {
          return idx === 0
            ? { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 475 }
            : { fromZoom: 1.48, toZoom: 1.62, focusX: 940, focusY: 495 };
        }
        if (midSec < seg(51).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.68, toZoom: 1.8, focusX: 775, focusY: 465 }
            : { fromZoom: 1.52, toZoom: 1.64, focusX: 1120, focusY: 475 };
        }
        // Key handover + close-up insert
        if (midSec < panicSec) {
          if (midSec >= keyInsertStart && midSec < keyInsertEnd) {
            return { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 540 };
          }
          return { fromZoom: 1.54, toZoom: 1.66, focusX: 1190, focusY: 485 };
        }
        // Heartbeat panic close-up on Ratan
        if (midSec < shoulderTouchSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.88,
                toZoom: 2.02,
                focusX: 1295,
                focusY: 455,
                handheldIntensity: 0.45,
              }
            : { fromZoom: 1.66, toZoom: 1.78, focusX: 1140, focusY: 490 };
        }
        // Master touches Ratan's shoulder warmly
        if (midSec < departSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.58, toZoom: 1.7, focusX: 1230, focusY: 465 }
            : { fromZoom: 1.86, toZoom: 1.98, focusX: 1185, focusY: 455 };
        }
        // Master leaves with umbrella; Ratan alone staring at open cash chest
        return midSec < seg(62).startSec
          ? { fromZoom: 1.24, toZoom: 1.34, focusX: 820, focusY: 480 }
          : { fromZoom: 1.62, toZoom: 1.78, focusX: 1090, focusY: 500 };
      }),
    [departSec, keyInsertEnd, keyInsertStart, panicSec, shoulderTouchSec]
  );

  // Mutually exclusive close-up insert phase for BrassKeyring handover
  const isKeyInsertShot =
    globalSec >= keyInsertStart && globalSec < keyInsertEnd;

  // Malek approaches Ratan before handover, then departs left after seg 60
  const approachT = interpolate(
    globalSec,
    [seg(50).endSec, keyHandoverSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const departT = interpolate(
    globalSec,
    [departSec, departSec + 4.8],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const malekPresent = departT < 0.98;
  const malekX =
    globalSec < seg(50).endSec
      ? 755
      : globalSec < departSec
        ? interpolate(approachT, [0, 1], [755, 1170]) // ~125px from Ratan x=1295 for comfortReach!
        : interpolate(departT, [0, 1], [1170, 80]);
  const malekWalking =
    (globalSec >= seg(50).endSec && approachT < 0.96) ||
    (globalSec >= departSec && departT < 0.98);

  const ratanHoldingKeys = globalSec >= keyHandoverSec;
  const isPanicking = globalSec >= panicSec && globalSec < shoulderTouchSec;
  const isComforted = globalSec >= shoulderTouchSec && globalSec < departSec;
  const isAloneFrozen = globalSec >= departSec;

  // Heartbeat red pulse during panic
  const heartbeatPulse = isPanicking
    ? Math.max(0, Math.sin(frame * 0.55)) * 0.24
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {isKeyInsertShot ? (
            /* Dedicated Close-Up Insert: Heavy Brass Keyring with Articulated Hand */
            <g>
              <defs>
                <radialGradient id="p8-key-glow" cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="100%" stopColor="#1e1b4b" />
                </radialGradient>
              </defs>
              <rect width={1920} height={1080} fill="url(#p8-key-glow)" />
              <circle
                cx={960}
                cy={530}
                r={260}
                fill="rgba(251, 191, 36, 0.16)"
              />
              <BrassKeyring
                x={980}
                y={500}
                scale={2.5}
                rot={Math.sin(frame * 0.24) * 3}
                withHand={true}
              />
            </g>
          ) : (
            <g>
              <MalekStoreInteriorDayBG />

              {/* Open Mahogany Cash Chest on Countertop (`y = 555`) */}
              <MahoganyCashChest
                x={CHEST_POS.x}
                y={CHEST_POS.y}
                scale={1.06}
                state="open"
              />

              {/* Cloth Travel Bag on Counter Left */}
              <g transform="translate(720, 555)">
                <path
                  d="M -38 0 L -32 -44 L 32 -44 L 38 0 Z"
                  fill="#b45309"
                  stroke="#0f172a"
                  strokeWidth={3.8}
                />
                <path
                  d="M -16 -44 C -16 -60, 16 -60, 16 -44"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth={4}
                />
              </g>

              {/* Malek Master (Shawl on shoulder, later Umbrella on exit) */}
              {malekPresent && (
                <MalekMaster
                  x={malekX}
                  y={malekY}
                  hasShawl={true}
                  hasUmbrella={globalSec >= departSec - 1.5}
                  pose={malekWalking ? "sideWalk" : "front"}
                  flip={globalSec >= departSec}
                  walkPhase={malekWalking ? frame * 0.34 : 0}
                  lookX={globalSec >= departSec ? -3 : 3}
                  expression={
                    globalSec < seg(50).startSec ? "sad" : "gentle"
                  }
                  gesture={
                    isComforted
                      ? "comfortReach"
                      : globalSec >= keyHandoverSec && globalSec < panicSec
                        ? "comfortReach"
                        : malekMouth > 0.12
                          ? "handOnHeart"
                          : "idle"
                  }
                  bodyLean={isComforted ? 4 : 1}
                  mouthOpen={malekMouth}
                />
              )}

              {/* Ratan Receiving Keys & Trembling Before Open Cash Chest */}
              <Ratan
                variant="ragged"
                mudSmudges={false}
                holdingKeys={ratanHoldingKeys}
                x={1295}
                y={ratanY}
                lookX={-3}
                expression={
                  isPanicking
                    ? "scared"
                    : isComforted
                      ? "relieved"
                      : isAloneFrozen
                        ? "shocked"
                        : "gentle"
                }
                gesture={
                  isPanicking
                    ? "plead"
                    : isComforted
                      ? "handOnHeart"
                      : "idle"
                }
                tremble={isPanicking}
                sweatDrop={isPanicking || isAloneFrozen}
                headTilt={isComforted ? -3 + touchFollow : isAloneFrozen ? 6 : 0}
                bodyLean={isPanicking ? -4 : 0}
                mouthOpen={ratanMouth}
              />
            </g>
          )}
        </svg>

        <DustMotes count={18} color="rgba(254, 240, 138, 0.42)" />

        {heartbeatPulse > 0 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background: `radial-gradient(circle, transparent 42%, rgba(185, 28, 28, ${heartbeatPulse}) 100%)`,
            }}
          />
        )}

        {isAloneFrozen && (
          <DramaticSpotlight
            xPct={52}
            yPct={48}
            color="rgba(251, 191, 36, 0.18)"
            darkness={0.56}
          />
        )}
      </CameraShotRig>

      <CinematicVignette strength={isAloneFrozen ? 0.5 : 0.28} />
    </AbsoluteFill>
  );
};
