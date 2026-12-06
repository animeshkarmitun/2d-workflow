import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  FirelightPulse,
  MoonlightShaft,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  KalaNuru,
  KeroseneKupiProp,
  MahoganyCashChest,
  NightGuard,
  OilTinProp,
  Ratan,
  groundYFor,
} from "../components/Cast";
import {
  MalekStoreInteriorNightBG,
  PROJECT8_COORDINATES,
} from "../components/Backdrops";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";
import { buildSceneShots, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s5Start;
const SCENE_END = SCENE_TIMES.s5End;
const GROUND_Y = PROJECT8_COORDINATES.groundY;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const ratanMouth = getCharacterMouth("ratan", globalSec);
  const nuruMouth = getCharacterMouth("nuru", globalSec);
  const guardMouth = getCharacterMouth("guard", globalSec);

  const ratanY = groundYFor("ratan", GROUND_Y);
  const nuruY = groundYFor("nuru", GROUND_Y);
  const guardY = groundYFor("guard", GROUND_Y);

  // Key action beats (segments 84..104)
  const lungeSec = seg(86).startSec; // 721.07s
  const kupiTipSec = seg(86).startSec + 3.2; // 724.27s
  const slashSec = seg(90).startSec + 0.3; // 746.94s
  const tinHitSec = seg(93).startSec + 4.8; // 774.04s
  const kickSec = seg(95).startSec + 2.5; // 787.68s
  const hugChestSec = seg(97).startSec + 2.0; // 802.03s
  const guardAlertSec = seg(99).startSec; // 818.44s
  const nuruFleeSec = seg(102).startSec; // 836.21s
  const passOutSec = seg(104).startSec; // 848.64s

  const lungeFrame = toLocalFrame(lungeSec);
  const slashFrame = toLocalFrame(slashSec);
  const tinHitFrame = toLocalFrame(tinHitSec);
  const kickFrame = toLocalFrame(kickSec);
  const guardFrame = toLocalFrame(guardAlertSec);

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        if (midSec < lungeSec) {
          return idx === 0
            ? { fromZoom: 1.56, toZoom: 1.72, focusX: 1180, focusY: 465 }
            : { fromZoom: 1.82, toZoom: 1.96, focusX: 1180, focusY: 455 };
        }
        if (midSec < slashSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.12,
                toZoom: 1.24,
                focusX: 640,
                focusY: 510,
                handheldIntensity: 0.6,
                shakeEvents: [
                  { startFrame: lungeFrame + 24, durationFrames: 10, intensity: 10 },
                ],
              }
            : { fromZoom: 1.48, toZoom: 1.62, focusX: 980, focusY: 495, handheldIntensity: 0.55 };
        }
        if (midSec < tinHitSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.48,
                toZoom: 1.62,
                focusX: 980,
                focusY: 475,
                handheldIntensity: 0.65,
                shakeEvents: [
                  { startFrame: slashFrame, durationFrames: 12, intensity: 14 },
                ],
              }
            : { fromZoom: 1.84, toZoom: 1.98, focusX: 900, focusY: 465, handheldIntensity: 0.45 };
        }
        if (midSec < kickSec) {
          return {
            fromZoom: 1.44,
            toZoom: 1.58,
            focusX: 1060,
            focusY: 475,
            handheldIntensity: 0.65,
            shakeEvents: [
              { startFrame: tinHitFrame, durationFrames: 14, intensity: 15 },
            ],
          };
        }
        if (midSec < guardAlertSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.15,
                toZoom: 1.26,
                focusX: 740,
                focusY: 520,
                handheldIntensity: 0.55,
                shakeEvents: [
                  { startFrame: kickFrame, durationFrames: 14, intensity: 14 },
                ],
              }
            : { fromZoom: 1.76, toZoom: 1.9, focusX: 1020, focusY: 530 };
        }
        if (midSec < passOutSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.24, toZoom: 1.36, focusX: 1360, focusY: 480, handheldIntensity: 0.4 }
            : { fromZoom: 1.46, toZoom: 1.58, focusX: 1480, focusY: 475 };
        }
        return idx % 2 === 0
          ? { fromZoom: 1.52, toZoom: 1.66, focusX: 1015, focusY: 545 }
          : { fromZoom: 1.78, toZoom: 1.92, focusX: 1030, focusY: 560 };
      }),
    [guardAlertSec, kickFrame, kickSec, lungeFrame, lungeSec, passOutSec, slashFrame, slashSec, tinHitFrame, tinHitSec]
  );

  const isFireIgnited = globalSec >= kupiTipSec;
  const isRatanSlashed = globalSec >= slashSec;
  const isTinThrown = globalSec >= tinHitSec - 0.5 && globalSec < tinHitSec + 1.4;
  const isChestOnFloor = globalSec >= kickSec;
  const isHuggingChest = globalSec >= hugChestSec;
  const isGuardOutside = globalSec >= guardAlertSec;
  const isNuruFleeing = globalSec >= nuruFleeSec;
  const isPassedOut = globalSec >= passOutSec;

  // Smooth Kupi tipping arc (645 -> 430)
  const kupiTipT = interpolate(
    globalSec,
    [kupiTipSec - 0.45, kupiTipSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const kupiArcPos = computeArcPosition(
    kupiTipT,
    { x: 645, y: 692 },
    { x: 430, y: 692 },
    68
  );

  const dawnProg = isPassedOut
    ? interpolate(globalSec, [passOutSec, SCENE_END], [0, 0.95], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Ratan position & knockback arcs
  const kickArcT = interpolate(globalSec, [kickSec, kickSec + 0.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const kickArc = computeArcPosition(
    kickArcT,
    { x: 915, y: ratanY },
    { x: 985, y: ratanY },
    38
  );
  const kickSquash = computeSquashStretch(
    frame,
    kickFrame + Math.round(0.5 * FPS),
    FPS,
    0.18
  );
  const tinAntic = computeAnticipation(frame, tinHitFrame, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const nuruHitSquash = computeSquashStretch(frame, tinHitFrame, FPS, 0.2);
  const hitFollow = computeFollowThrough(frame, slashFrame, FPS, {
    delayFrames: 2,
    amplitude: 6,
  });

  // Thrown Oil Tin arc from Ratan to Nuru's head
  const tinFlyT = interpolate(
    globalSec,
    [tinHitSec - 0.45, tinHitSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const tinPos = computeArcPosition(
    tinFlyT,
    { x: 920, y: 520 },
    { x: 1125, y: 390 },
    85
  );

  // Nuru flee sprint out rear broken fence (stops cleanly before Guard at x=1690)
  const fleeT = interpolate(
    globalSec,
    [nuruFleeSec, nuruFleeSec + 2.6],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const nuruPresent = fleeT < 0.98;
  const nuruX = isNuruFleeing
    ? interpolate(fleeT, [0, 1], [1185, 1525])
    : globalSec >= lungeSec
      ? 1185
      : 1235;
  const nuruFleeOpacity = isNuruFleeing
    ? interpolate(fleeT, [0.68, 0.98], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const guardApproachT = interpolate(
    globalSec,
    [guardAlertSec, guardAlertSec + 1.8],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const guardX = interpolate(guardApproachT, [0, 1], [1820, 1690]);

  const ratanX = isChestOnFloor ? kickArc.x : 915;
  const ratanPosY = isChestOnFloor ? kickArc.y : ratanY;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <MalekStoreInteriorNightBG
            fenceBroken={true}
            fireCorner={isFireIgnited}
            dawnBreak={dawnProg}
          />

          {/* Tipped or Standing Kupi Lamp with smooth tumble arc */}
          <KeroseneKupiProp
            x={kupiArcPos.x}
            y={kupiArcPos.y}
            scale={1.06}
            rot={isFireIgnited ? 0 : kupiTipT * 62}
            state={isFireIgnited ? "tipped" : "lit"}
          />

          {/* NightGuard Outside Broken Rear Fence with Lantern & Whistle (clear of Nuru's escape path) */}
          {isGuardOutside && (
            <NightGuard
              x={guardX}
              y={guardY}
              flip={true}
              lookX={-3}
              holdingLantern={true}
              holdingWhistle={true}
              expression="angry"
              gesture="comfortReach"
              mouthOpen={guardMouth}
              rimLightColor="#fbbf24"
              rimLightOpacity={0.45}
            />
          )}

          {/* Cash Chest: on counter before kick, knocked onto floor beside Ratan after kick */}
          <MahoganyCashChest
            x={isChestOnFloor ? 1055 : 1060}
            y={isChestOnFloor ? GROUND_Y : 555}
            scale={1.02}
            state={isChestOnFloor ? "bloodstained" : "open"}
          />

          {/* Ratan Fighting & Shielding Cashbox */}
          <Ratan
            variant="ragged"
            mudSmudges={true}
            mouthBlood={isRatanSlashed}
            x={ratanX}
            y={ratanPosY}
            pose={isChestOnFloor ? "kneel" : "front"}
            lookX={isPassedOut ? 0 : 3}
            expression={
              isPassedOut
                ? "sick"
                : isRatanSlashed
                  ? "scared"
                  : "angry"
            }
            gesture={
              isHuggingChest
                ? "hugRight"
                : isChestOnFloor
                  ? "plead"
                  : isRatanSlashed
                    ? "armsOutPanic"
                    : "waveOff"
            }
            sweatDrop={isRatanSlashed && !isPassedOut}
            headTilt={
              isPassedOut
                ? 16
                : isRatanSlashed
                  ? -4 + hitFollow * 0.6
                  : 0
            }
            bodyLean={isPassedOut ? 14 : isHuggingChest ? 8 : 4}
            squashX={
              isChestOnFloor
                ? kickSquash.scaleX
                : tinAntic.phase === "windup"
                  ? tinAntic.squashX
                  : 1
            }
            squashY={
              isChestOnFloor
                ? kickSquash.scaleY
                : tinAntic.phase === "windup"
                  ? tinAntic.squashY
                  : 1
            }
            mouthOpen={isPassedOut ? 0 : ratanMouth}
            rimLightColor={isFireIgnited ? "#fb923c" : "#93c5fd"}
            rimLightOpacity={isFireIgnited ? 0.66 : 0.35}
          />

          {/* Crimson Slash Blood Streaks on Ratan's Upper Left Arm */}
          {isRatanSlashed && (
            <g
              transform={`translate(${ratanX - 38}, ${
                isChestOnFloor ? ratanPosY + 46 : ratanPosY + 8
              })`}
            >
              <path
                d="M -6 -10 L 8 10 M 2 -12 L -8 8"
                stroke="#dc2626"
                strokeWidth={4.5}
                strokeLinecap="round"
              />
              <circle cx={-3} cy={14} r={4.5} fill="#991b1b" />
              <circle cx={5} cy={18} r={3} fill="#dc2626" />
            </g>
          )}

          {/* Thrown Oil Tin Flying & Slamming Nuru */}
          {isTinThrown && (
            <OilTinProp
              x={tinPos.x}
              y={tinPos.y}
              scale={0.94}
              rot={tinFlyT * 210}
              dented={globalSec >= tinHitSec}
              showShadow={false}
            />
          )}

          {/* Kala Nuru Attacking -> Slammed -> Fleeing */}
          {nuruPresent && (
            <g opacity={nuruFleeOpacity}>
              <KalaNuru
                x={nuruX}
                y={nuruY}
                pose={isNuruFleeing ? "sideRun" : "front"}
                walkPhase={isNuruFleeing ? frame * 0.62 : 0}
                flip={!isNuruFleeing}
                lookX={isNuruFleeing ? 3 : -3}
                knifeMode={
                  isNuruFleeing || (globalSec >= kickSec && !isGuardOutside)
                    ? "waist"
                    : "raised"
                }
                expression={isNuruFleeing ? "scared" : "angry"}
                gesture={
                  isNuruFleeing
                    ? "idle"
                    : globalSec >= kickSec && !isGuardOutside
                      ? "comfortReach"
                      : "waveOff"
                }
                squashX={nuruHitSquash.scaleX}
                squashY={nuruHitSquash.scaleY}
                bodyLean={isNuruFleeing ? 8 : -4}
                mouthOpen={nuruMouth}
                rimLightColor={isFireIgnited ? "#fb923c" : "#93c5fd"}
                rimLightOpacity={isFireIgnited ? 0.62 : 0.35}
              />
            </g>
          )}
        </svg>

        {isFireIgnited && <FirelightPulse intensity={0.28} />}
        {!isFireIgnited && <MoonlightShaft opacity={0.2} />}

        <SpeedLines
          startFrame={slashFrame}
          durationFrames={6}
          direction="left"
          color="#fca5a5"
          opacity={0.78}
        />
        <SpeedLines
          startFrame={tinHitFrame}
          durationFrames={6}
          direction="right"
          color="#fde047"
          opacity={0.8}
        />
        <SpeedLines
          startFrame={toLocalFrame(nuruFleeSec)}
          durationFrames={8}
          direction="right"
          color="#cbd5e1"
          opacity={0.72}
        />

        <DustMotes
          count={20}
          color={
            isFireIgnited
              ? "rgba(251, 146, 60, 0.5)"
              : "rgba(147, 197, 253, 0.35)"
          }
        />

        {isPassedOut && (
          <DramaticSpotlight
            xPct={54}
            yPct={58}
            color="rgba(254, 240, 138, 0.22)"
            darkness={0.5}
          />
        )}
      </CameraShotRig>

      <CinematicVignette strength={0.5} />
    </AbsoluteFill>
  );
};
