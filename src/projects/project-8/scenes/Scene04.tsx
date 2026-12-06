import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  MoonlightShaft,
  SpeedLines,
} from "../../../components/Atmosphere";
import { LampMoths } from "../../../components/AmbientLife";
import { computeFollowThrough } from "../../../lib/cartoonMotion";
import {
  FantasyShadowOverlay,
  GamchaProp,
  KalaNuru,
  KeroseneKupiProp,
  MahoganyCashChest,
  MalekMaster,
  Ratan,
  groundYFor,
} from "../components/Cast";
import {
  MalekStoreExteriorBG,
  MalekStoreInteriorNightBG,
  PROJECT8_COORDINATES,
} from "../components/Backdrops";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";
import { buildSceneShots, computeActiveZoom, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s4Start;
const SCENE_END = SCENE_TIMES.s4End;
const GROUND_Y = PROJECT8_COORDINATES.groundY;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const ratanMouth = getCharacterMouth("ratan", globalSec);
  const nuruMouth = getCharacterMouth("nuru", globalSec);

  const ratanY = groundYFor("ratan", GROUND_Y);
  const nuruY = groundYFor("nuru", GROUND_Y);

  // Key story beats (segments 63..83)
  const shadowStartSec = seg(66).startSec; // 562.09s
  const reachCashSec = seg(69).startSec; // 588.14s
  const flashbackStartSec = seg(70).startSec; // 597.68s
  const flashbackEndSec = seg(70).endSec + 0.4; // 608.88s
  const fenceBreakSec = seg(72).startSec + 0.3; // 617.71s
  const standDefiantSec = seg(78).startSec; // 681.52s

  const fenceBreakFrame = toLocalFrame(fenceBreakSec);
  const defiantFrame = toLocalFrame(standDefiantSec);
  const defiantFollow = computeFollowThrough(frame, defiantFrame, FPS, {
    delayFrames: 2,
    amplitude: 5,
  });

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        if (midSec < shadowStartSec) {
          return idx === 0
            ? { fromZoom: 1.0, toZoom: 1.1, focusX: 900, focusY: 485 }
            : { fromZoom: 1.48, toZoom: 1.62, focusX: 840, focusY: 525 };
        }
        if (midSec < reachCashSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.42, toZoom: 1.54, focusX: 730, focusY: 500 }
            : { fromZoom: 1.8, toZoom: 1.92, focusX: 780, focusY: 495 };
        }
        if (midSec < flashbackStartSec) {
          return { fromZoom: 1.66, toZoom: 1.82, focusX: 940, focusY: 495 };
        }
        if (midSec < flashbackEndSec) {
          return { fromZoom: 1.0, toZoom: 1.12, focusX: 960, focusY: 470 };
        }
        if (midSec < fenceBreakSec) {
          return { fromZoom: 1.88, toZoom: 2.0, focusX: 820, focusY: 470 };
        }
        if (midSec < seg(74).startSec) {
          return {
            fromZoom: 1.32,
            toZoom: 1.44,
            focusX: 1320,
            focusY: 485,
            shakeEvents: [
              { startFrame: fenceBreakFrame, durationFrames: 10, intensity: 9 },
            ],
          };
        }
        if (midSec < standDefiantSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.76, toZoom: 1.88, focusX: 1270, focusY: 465 }
            : { fromZoom: 1.68, toZoom: 1.8, focusX: 920, focusY: 475 };
        }
        return idx % 2 === 0
          ? { fromZoom: 1.84, toZoom: 1.98, focusX: 945, focusY: 460 }
          : { fromZoom: 1.48, toZoom: 1.6, focusX: 1085, focusY: 475 };
      }),
    [
      fenceBreakFrame,
      fenceBreakSec,
      flashbackEndSec,
      flashbackStartSec,
      reachCashSec,
      shadowStartSec,
      standDefiantSec,
    ]
  );

  const activeZoom = computeActiveZoom(shots, localSec);
  void activeZoom;

  // Mutually exclusive phases — zero cross-fade ghosting!
  const isFlashbackPhase =
    globalSec >= flashbackStartSec && globalSec < flashbackEndSec;
  const isTemptationPhase =
    globalSec >= shadowStartSec && globalSec < flashbackStartSec;
  const isShamePullback =
    globalSec >= flashbackEndSec && globalSec < fenceBreakSec;
  const isFenceBroken = globalSec >= fenceBreakSec;
  const isDefiant = globalSec >= standDefiantSec;

  const reachT = interpolate(
    globalSec,
    [reachCashSec, flashbackStartSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const nuruEnterT = interpolate(
    globalSec,
    [fenceBreakSec, fenceBreakSec + 3.5],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const nuruX = interpolate(nuruEnterT, [0, 1], [1540, 1280]);

  const ratanX = isTemptationPhase
    ? interpolate(reachT, [0, 1], [740, 885])
    : isShamePullback
      ? interpolate(
          globalSec,
          [flashbackEndSec, flashbackEndSec + 0.5],
          [885, 820],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : isDefiant
        ? interpolate(
            globalSec,
            [standDefiantSec, standDefiantSec + 0.5],
            [895, 935],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : isFenceBroken
          ? interpolate(
              globalSec,
              [fenceBreakSec, fenceBreakSec + 0.6],
              [820, 895],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )
          : 740;
  const ratanPose =
    globalSec < seg(69).startSec || isShamePullback ? "kneel" : "front";

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {isFlashbackPhase ? (
            /* Dedicated Mutually-Exclusive Warm Daylight Flashback Frame */
            <g>
              <MalekStoreExteriorBG timeOfDay="lateMorning" />
              <MalekMaster
                x={710}
                y={groundYFor("malek", GROUND_Y)}
                hasGamcha={false}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                rimLightColor="#fef08a"
                rimLightOpacity={0.45}
              />
              <Ratan
                variant="ragged"
                mudSmudges={true}
                x={840}
                y={ratanY}
                lookX={-3}
                expression="crying"
                tears={true}
                gesture="plead"
                rimLightColor="#fef08a"
                rimLightOpacity={0.45}
              />
              <GamchaProp
                x={785 + Math.sin(frame * 0.4) * 12}
                y={455}
                scale={0.8}
                rot={-14}
                variant="white"
              />
              {/* Warm Memory Vignette Frame */}
              <rect
                x={18}
                y={18}
                width={1884}
                height={1044}
                rx={24}
                fill="none"
                stroke="#fde68a"
                strokeWidth={18}
                opacity={0.65}
              />
            </g>
          ) : (
            <g>
              <MalekStoreInteriorNightBG fenceBroken={isFenceBroken} />

              {/* Subtle indoor LampMoths circling Kupi flame (no outdoor StrayCat/Fireflies) */}
              <LampMoths x={645} y={632} count={4} />

              {/* Flickering Kerosene Kupi Lamp on Floor Near Counter */}
              <KeroseneKupiProp x={645} y={692} scale={1.08} state="lit" />

              {/* Open Mahogany Cash Chest Glowing Under Moonlight & Kupi */}
              <MahoganyCashChest
                x={1060}
                y={555}
                scale={1.04}
                state="open"
              />

              {/* Eerie Inner Greed Shadow During Temptation Phase */}
              {isTemptationPhase && (
                <FantasyShadowOverlay
                  x={565}
                  y={505}
                  scale={1.25}
                  opacity={0.88}
                  pointDir={1}
                />
              )}

              {/* Ratan Wrestling Hunger vs Honor */}
              <Ratan
                variant="ragged"
                mudSmudges={true}
                x={ratanX}
                y={ratanY}
                pose={ratanPose}
                lookX={isFenceBroken ? 3 : 3}
                expression={
                  isDefiant
                    ? "angry"
                    : isShamePullback
                      ? "ashamed"
                      : isFenceBroken
                        ? "scared"
                        : "sad"
                }
                gesture={
                  isDefiant
                    ? "handOnHeart"
                    : isShamePullback
                      ? "coverFace"
                      : globalSec >= reachCashSec && isTemptationPhase
                        ? "comfortReach"
                        : isFenceBroken
                          ? "plead"
                          : "idle"
                }
                sweatDrop={
                  isTemptationPhase ||
                  (isFenceBroken && !isDefiant)
                }
                tremble={globalSec >= seg(76).startSec && !isDefiant}
                headTilt={
                  isShamePullback ? 14 : isDefiant ? -4 + defiantFollow : 4
                }
                bodyLean={isDefiant ? 5 : 2}
                mouthOpen={ratanMouth}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.36}
              />

              {/* Kala Nuru Prying Through Rear Planks */}
              {isFenceBroken && (
                <KalaNuru
                  x={nuruX}
                  y={nuruY}
                  pose={nuruEnterT < 0.96 ? "sideWalk" : "front"}
                  walkPhase={nuruEnterT < 0.96 ? frame * 0.35 : 0}
                  flip={true}
                  lookX={-3}
                  knifeMode="waist"
                  holdingCrowbar={true}
                  expression={isDefiant ? "angry" : "creepy"}
                  gesture={nuruMouth > 0.12 ? "comfortReach" : "idle"}
                  bodyLean={-3}
                  mouthOpen={nuruMouth}
                  rimLightColor="#93c5fd"
                  rimLightOpacity={0.32}
                />
              )}
            </g>
          )}
        </svg>

        {!isFlashbackPhase && <MoonlightShaft opacity={0.22} />}
        <SpeedLines
          startFrame={defiantFrame}
          durationFrames={6}
          direction="radial"
          color="#fde047"
          opacity={0.62}
        />
        <DustMotes
          count={16}
          color={
            isFlashbackPhase
              ? "rgba(254, 240, 138, 0.55)"
              : "rgba(147, 197, 253, 0.4)"
          }
        />

        {isDefiant && (
          <DramaticSpotlight
            xPct={50}
            yPct={46}
            color="rgba(251, 191, 36, 0.16)"
            darkness={0.58}
          />
        )}
      </CameraShotRig>

      <CinematicVignette strength={isFlashbackPhase ? 0.25 : 0.54} />
    </AbsoluteFill>
  );
};
