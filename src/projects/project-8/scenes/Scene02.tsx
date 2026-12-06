import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BystanderVillager,
  GamchaProp,
  JalilMember,
  KalaNuru,
  MahoganyCashChest,
  MalekMaster,
  Ratan,
  groundYFor,
} from "../components/Cast";
import {
  MalekStoreExteriorBG,
  PROJECT8_AMBIENT_MAP,
  PROJECT8_COORDINATES,
} from "../components/Backdrops";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";
import { buildSceneShots, computeActiveZoom, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s2Start;
const SCENE_END = SCENE_TIMES.s2End;
const GROUND_Y = PROJECT8_COORDINATES.groundY;
const VERANDA_Y = PROJECT8_COORDINATES.verandaTopY;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const malekMouth = getCharacterMouth("malek", globalSec);
  const ratanMouth = getCharacterMouth("ratan", globalSec);
  const jalilMouth = getCharacterMouth("jalil", globalSec);
  const bystanderMouth = getCharacterMouth("bystander", globalSec);
  const nuruMouth = getCharacterMouth("nuru", globalSec);

  const malekStepY = groundYFor("malek", VERANDA_Y);
  const malekGroundY = groundYFor("malek", GROUND_Y);
  const ratanGroundY = groundYFor("ratan", GROUND_Y);
  const jalilGroundY = groundYFor("jalil", GROUND_Y);
  const bystanderY = groundYFor("bystander", GROUND_Y);
  const nuruY = groundYFor("nuru", GROUND_Y);

  // Key story beats in Scene 2 (segments 20..43)
  const flingSec = seg(21).startSec + 6.5; // Jalil flings Ratan onto veranda steps (~189.76s)
  const malekDescendSec = seg(26).startSec; // 228.38s
  const pullUpSec = seg(30).startSec + 0.8; // 254.96s
  const gamchaWipeSec = seg(30).startSec + 4.8; // 258.96s
  const proclaimSec = seg(32).startSec; // 274.23s
  const jalilLeaveSec = seg(37).startSec + 3.8; // 314.68s
  const ratanCrySec = seg(38).startSec; // 317.46s
  const nuruWatchSec = seg(41).startSec; // 344.01s

  const flingFrame = toLocalFrame(flingSec);
  const pullUpFrame = toLocalFrame(pullUpSec);

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        // Opening exterior + Jalil dragging Ratan to Master's store
        if (midSec < flingSec) {
          return idx === 0
            ? { fromZoom: 1.0, toZoom: 1.12, focusX: 780, focusY: 465 }
            : { fromZoom: 1.32, toZoom: 1.44, focusX: 740, focusY: 490 };
        }
        // Ratan flung to steps + Jalil barking accusations
        if (midSec < seg(24).startSec) {
          return midSec < seg(22).startSec
            ? {
                fromZoom: 1.48,
                toZoom: 1.62,
                focusX: 830,
                focusY: 510,
                shakeEvents: [
                  { startFrame: flingFrame, durationFrames: 12, intensity: 11 },
                ],
              }
            : idx % 2 === 0
              ? { fromZoom: 1.75, toZoom: 1.88, focusX: 525, focusY: 455 }
              : { fromZoom: 1.45, toZoom: 1.56, focusX: 740, focusY: 490 };
        }
        // Ratan bracing for beatings
        if (midSec < seg(25).startSec) {
          return { fromZoom: 1.86, toZoom: 1.98, focusX: 835, focusY: 530 };
        }
        // Malek Master closes chest & walks out calmly
        if (midSec < seg(27).startSec) {
          return { fromZoom: 1.54, toZoom: 1.68, focusX: 690, focusY: 455 };
        }
        // Malek stops Jalil
        if (midSec < pullUpSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.72, toZoom: 1.84, focusX: 685, focusY: 455 }
            : { fromZoom: 1.56, toZoom: 1.68, focusX: 555, focusY: 470 };
        }
        // Hand hold pull-up & Gamcha wipe!
        if (midSec < proclaimSec) {
          return midSec < gamchaWipeSec
            ? { fromZoom: 1.55, toZoom: 1.68, focusX: 768, focusY: 495 }
            : { fromZoom: 1.82, toZoom: 1.96, focusX: 775, focusY: 450 };
        }
        // Malek's loud public declaration ("এই গোটা চকবাজারে...")
        if (midSec < seg(35).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.82, toZoom: 1.94, focusX: 695, focusY: 445 }
            : { fromZoom: 1.18, toZoom: 1.3, focusX: 835, focusY: 480 };
        }
        // Bystanders stunned + Jalil storming off
        if (midSec < ratanCrySec) {
          return midSec < seg(37).startSec
            ? { fromZoom: 1.58, toZoom: 1.7, focusX: 1120, focusY: 475 }
            : { fromZoom: 1.46, toZoom: 1.58, focusX: 460, focusY: 475 };
        }
        // Ratan crying in gratitude + Malek comforting
        if (midSec < nuruWatchSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.88, toZoom: 2.02, focusX: 840, focusY: 455 }
            : { fromZoom: 1.56, toZoom: 1.68, focusX: 765, focusY: 470 };
        }
        // Cut to Kala Nuru spying behind fence on right
        return idx % 2 === 0
          ? { fromZoom: 1.45, toZoom: 1.62, focusX: 1480, focusY: 470 }
          : { fromZoom: 1.86, toZoom: 2.02, focusX: 1545, focusY: 445 };
      }),
    [flingFrame, flingSec, gamchaWipeSec, nuruWatchSec, proclaimSec, pullUpSec, ratanCrySec]
  );

  const activeZoom = computeActiveZoom(shots, localSec);

  // Mutually exclusive phases for Ratan & Malek positions
  const isFlingApproach = globalSec < flingSec;
  const isRatanOnGround = globalSec >= flingSec && globalSec < pullUpSec;
  const isPullingUp = globalSec >= pullUpSec && globalSec < gamchaWipeSec;
  const isGamchaWipe = globalSec >= gamchaWipeSec && globalSec < proclaimSec;
  const isProclaimAndAfter = globalSec >= proclaimSec;

  // Ratan fling arc to ground in front of steps
  const flingT = interpolate(
    globalSec,
    [flingSec, flingSec + 0.55],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const flungArc = computeArcPosition(
    flingT,
    { x: 645, y: ratanGroundY },
    { x: 838, y: ratanGroundY },
    44
  );
  const flingLandSquash = computeSquashStretch(
    frame,
    flingFrame + Math.round(0.55 * FPS),
    FPS,
    0.16
  );

  // Pull-up motion (contact distance ~152 * 0.98 ≈ 148px: Malek x=692, Ratan x=840)
  const pullAntic = computeAnticipation(frame, pullUpFrame, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.12,
  });
  const pullRiseT = interpolate(
    globalSec,
    [pullUpSec, pullUpSec + 1.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const standFollow = computeFollowThrough(frame, pullUpFrame + 16, FPS, {
    delayFrames: 2,
    amplitude: 4,
  });

  // Malek X & Y transitions cleanly
  const malekWalkOutT = interpolate(
    globalSec,
    [malekDescendSec, malekDescendSec + 2.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const malekX =
    globalSec < malekDescendSec
      ? 690
      : globalSec < pullUpSec
        ? interpolate(malekWalkOutT, [0, 1], [690, 692])
        : isProclaimAndAfter
          ? interpolate(
              globalSec,
              [proclaimSec, proclaimSec + 0.6],
              [692, 712],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )
          : 692;
  const malekY = interpolate(
    globalSec,
    [malekDescendSec, malekDescendSec + 1.6],
    [malekStepY, malekGroundY],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Ratan X & Y
  const ratanX = isFlingApproach
    ? interpolate(
        globalSec,
        [SCENE_START, flingSec],
        [450, 645],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : isRatanOnGround
      ? flungArc.x
      : 840; // ~148px apart from Malek x=692 during holdHand, ~128px from Malek x=712 during comfortReach!
  const ratanY = isRatanOnGround ? flungArc.y : ratanGroundY;
  const ratanPose =
    isFlingApproach
      ? "sideWalk"
      : isRatanOnGround || (isPullingUp && pullRiseT < 0.5) || isGamchaWipe
        ? "kneel"
        : "front";

  // Jalil leaves after seg 37
  const jalilLeftT = interpolate(
    globalSec,
    [jalilLeaveSec, jalilLeaveSec + 3.2],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const jalilVisible = jalilLeftT < 0.99;
  const jalilX = isFlingApproach
    ? interpolate(
        globalSec,
        [SCENE_START, flingSec],
        [335, 530],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : globalSec >= jalilLeaveSec
      ? interpolate(jalilLeftT, [0, 1], [530, 80])
      : 530;
  const jalilPose =
    isFlingApproach || globalSec >= jalilLeaveSec ? "sideWalk" : "front";

  // Kala Nuru enters edge when watching in final beats
  const nuruVisible = globalSec >= nuruWatchSec - 4;
  const gamchaSwishX = isGamchaWipe ? Math.sin(frame * 0.45) * 14 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <MalekStoreExteriorBG timeOfDay="lateMorning" />

          <AmbientSceneLayer
            {...PROJECT8_AMBIENT_MAP.scene2}
            mood={isProclaimAndAfter ? "hopeful" : "tense"}
            scatterAtFrames={[flingFrame]}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Cash Chest visible inside doorway threshold */}
          <MahoganyCashChest
            x={755}
            y={VERANDA_Y}
            scale={0.78}
            state={globalSec < malekDescendSec ? "open" : "closed"}
          />

          {/* Market Spectators on Right Forecourt */}
          <BystanderVillager
            variant={0}
            x={1065}
            y={bystanderY}
            lookX={-3}
            expression={
              isProclaimAndAfter ? "shocked" : "neutral"
            }
            gesture={
              bystanderMouth > 0.1
                ? "plead"
                : isProclaimAndAfter
                  ? "handOnHeart"
                  : "idle"
            }
            mouthOpen={bystanderMouth}
            bodyLean={-2}
          />
          <BystanderVillager
            variant={1}
            x={1185}
            y={bystanderY}
            lookX={-3}
            expression={isProclaimAndAfter ? "gentle" : "angry"}
            gesture={isProclaimAndAfter ? "idle" : "waveOff"}
            bodyLean={2}
          />

          {/* Kala Nuru lurking near right bamboo fence */}
          {nuruVisible && (
            <KalaNuru
              x={1545}
              y={nuruY}
              flip={true}
              lookX={-3}
              knifeMode="waist"
              expression="creepy"
              gesture={nuruMouth > 0.12 ? "handOnHeart" : "idle"}
              headTilt={-5}
              bodyLean={-4}
              mouthOpen={nuruMouth}
            />
          )}

          {/* Jalil Member */}
          {jalilVisible && (
            <JalilMember
              x={jalilX}
              y={jalilGroundY}
              pose={jalilPose}
              flip={globalSec >= jalilLeaveSec}
              walkPhase={jalilPose === "sideWalk" ? frame * 0.36 : 0}
              lookX={globalSec >= jalilLeaveSec ? -3 : 3}
              holdingStick={true}
              expression={
                globalSec >= seg(37).startSec
                  ? "angry"
                  : jalilMouth > 0.1
                    ? "angry"
                    : "neutral"
              }
              gesture={
                jalilMouth > 0.12
                  ? "waveOff"
                  : isProclaimAndAfter
                    ? "armsOutPanic"
                    : "idle"
              }
              pointingRight={
                globalSec >= seg(22).startSec && globalSec < seg(24).startSec
              }
              mouthOpen={jalilMouth}
              bodyLean={globalSec >= jalilLeaveSec ? 5 : 2}
            />
          )}

          {/* Malek Master */}
          <MalekMaster
            x={malekX}
            y={malekY}
            hasGamcha={!isGamchaWipe}
            pose={
              globalSec >= malekDescendSec &&
              globalSec < malekDescendSec + 2.3
                ? "sideWalk"
                : "front"
            }
            walkPhase={
              globalSec >= malekDescendSec &&
              globalSec < malekDescendSec + 2.3
                ? frame * 0.3
                : 0
            }
            lookX={
              globalSec >= seg(32).startSec && globalSec < seg(35).startSec
                ? 0
                : 3
            }
            expression={
              globalSec >= seg(27).startSec && globalSec < pullUpSec
                ? "neutral"
                : "gentle"
            }
            gesture={
              isPullingUp
                ? "holdHandRight"
                : isGamchaWipe
                  ? "comfortReach"
                  : globalSec >= ratanCrySec && globalSec < nuruWatchSec
                    ? "comfortReach"
                    : globalSec >= seg(32).startSec &&
                        globalSec < seg(35).startSec
                      ? "handOnHeart"
                      : "idle"
            }
            bodyLean={isPullingUp ? 5 : 2}
            squashX={isPullingUp ? pullAntic.squashX : 1}
            squashY={isPullingUp ? pullAntic.squashY : 1}
            mouthOpen={malekMouth}
            rimLightColor={isProclaimAndAfter ? "#fbbf24" : undefined}
            rimLightOpacity={isProclaimAndAfter ? 0.35 : 0}
          />

          {/* Ratan */}
          <Ratan
            variant="ragged"
            mudSmudges={!isProclaimAndAfter}
            mouthBlood={globalSec < gamchaWipeSec}
            x={ratanX}
            y={ratanY}
            pose={ratanPose}
            walkPhase={ratanPose === "sideWalk" ? frame * 0.36 : 0}
            lookX={-3}
            expression={
              isRatanOnGround
                ? "ashamed"
                : isPullingUp || isGamchaWipe
                  ? "shocked"
                  : globalSec >= ratanCrySec
                    ? "crying"
                    : "relieved"
            }
            gesture={
              isPullingUp
                ? "holdHandLeft"
                : isRatanOnGround
                  ? "coverFace"
                  : globalSec >= ratanCrySec
                    ? "plead"
                    : "idle"
            }
            tears={globalSec >= ratanCrySec && globalSec < nuruWatchSec}
            tremble={globalSec >= ratanCrySec && globalSec < seg(40).startSec}
            headTilt={
              isRatanOnGround ? 12 : standFollow * 0.6
            }
            bodyLean={isRatanOnGround ? 8 : -2}
            squashX={isRatanOnGround ? flingLandSquash.scaleX : 1}
            squashY={isRatanOnGround ? flingLandSquash.scaleY : 1}
            mouthOpen={ratanMouth}
            rimLightColor={isProclaimAndAfter ? "#fbbf24" : undefined}
            rimLightOpacity={isProclaimAndAfter ? 0.38 : 0}
          />

          {/* Gamcha wiping Ratan's cheek directly from Malek's extended right hand */}
          {isGamchaWipe && (
            <GamchaProp
              x={798 + gamchaSwishX}
              y={508}
              scale={0.78}
              rot={-22 + gamchaSwishX * 0.5}
              variant="white"
            />
          )}
        </svg>

        <SpeedLines
          startFrame={flingFrame}
          durationFrames={6}
          direction="right"
          color="#fde68a"
          opacity={0.7}
        />

        <DustMotes count={16} color="rgba(254, 243, 199, 0.5)" />

        {globalSec >= proclaimSec && globalSec < ratanCrySec && (
          <DramaticSpotlight
            xPct={42}
            yPct={44}
            color="rgba(251, 191, 36, 0.2)"
            darkness={0.42}
          />
        )}
      </CameraShotRig>

      <CinematicVignette strength={globalSec >= nuruWatchSec ? 0.44 : 0.22} />
    </AbsoluteFill>
  );
};
