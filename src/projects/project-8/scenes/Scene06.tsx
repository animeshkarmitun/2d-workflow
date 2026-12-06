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
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BrassKeyring,
  BystanderVillager,
  GafurButcher,
  JalilMember,
  MahoganyCashChest,
  MalekMaster,
  NightGuard,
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

const SCENE_START = SCENE_TIMES.s6Start;
const SCENE_END = SCENE_TIMES.s6End;
const GROUND_Y = PROJECT8_COORDINATES.groundY;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const malekMouth = getCharacterMouth("malek", globalSec);
  const ratanMouth = getCharacterMouth("ratan", globalSec);
  const gafurMouth = getCharacterMouth("gafur", globalSec);
  const jalilMouth = getCharacterMouth("jalil", globalSec);
  const guardMouth = getCharacterMouth("guard", globalSec);
  const bystanderMouth = getCharacterMouth("bystander", globalSec);

  const malekY = groundYFor("malek", GROUND_Y);
  const ratanY = groundYFor("ratan", GROUND_Y);
  const gafurY = groundYFor("gafur", GROUND_Y);
  const jalilY = groundYFor("jalil", GROUND_Y);
  const guardY = groundYFor("guard", GROUND_Y);
  const bystanderY = groundYFor("bystander", GROUND_Y);

  // Key story beats (segments 105..123)
  const malekArriveSec = seg(111).startSec; // 915.91s
  const malekHugSec = seg(113).startSec; // 933.08s
  const keyReturnStart = seg(116).startSec; // 956.89s
  const keyReturnEnd = seg(116).endSec; // 964.49s
  const ashamedSec = seg(119).startSec; // 979.88s
  const gafurForgiveSec = seg(120).startSec; // 989.60s

  const arriveFrame = toLocalFrame(malekArriveSec);
  const hugFrame = toLocalFrame(malekHugSec);
  const forgiveFrame = toLocalFrame(gafurForgiveSec);

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        if (midSec < seg(107).startSec) {
          return idx === 0
            ? { fromZoom: 1.0, toZoom: 1.12, focusX: 880, focusY: 470 }
            : { fromZoom: 1.46, toZoom: 1.58, focusX: 745, focusY: 530 };
        }
        if (midSec < malekArriveSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.54, toZoom: 1.66, focusX: 1060, focusY: 470 }
            : { fromZoom: 1.76, toZoom: 1.88, focusX: 750, focusY: 525 };
        }
        if (midSec < malekHugSec) {
          return { fromZoom: 1.32, toZoom: 1.46, focusX: 560, focusY: 485 };
        }
        if (midSec < keyReturnStart) {
          return idx % 2 === 0
            ? { fromZoom: 1.62, toZoom: 1.78, focusX: 690, focusY: 515 }
            : { fromZoom: 1.88, toZoom: 2.02, focusX: 685, focusY: 500 };
        }
        if (midSec < keyReturnEnd) {
          return { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 540 };
        }
        if (midSec < ashamedSec) {
          return { fromZoom: 1.84, toZoom: 1.98, focusX: 720, focusY: 495 };
        }
        if (midSec < gafurForgiveSec) {
          return { fromZoom: 1.48, toZoom: 1.6, focusX: 1085, focusY: 475 };
        }
        return idx % 2 === 0
          ? { fromZoom: 1.58, toZoom: 1.7, focusX: 805, focusY: 500 }
          : { fromZoom: 1.44, toZoom: 1.56, focusX: 920, focusY: 485 };
      }),
    [ashamedSec, gafurForgiveSec, keyReturnEnd, keyReturnStart, malekArriveSec, malekHugSec]
  );

  const activeZoom = computeActiveZoom(shots, localSec);

  const isKeyInsert = globalSec >= keyReturnStart && globalSec < keyReturnEnd;
  const isMalekPresent = globalSec >= malekArriveSec;
  const isHugPhase = globalSec >= malekHugSec && globalSec < gafurForgiveSec;
  const isAshamedPhase = globalSec >= ashamedSec;
  const isGafurTouching = globalSec >= gafurForgiveSec;

  // Malek sprint in (915.9s -> 921.5s: x 90 -> 585), then kneels into hug at x=642 (93px from Ratan x=735!)
  const sprintT = interpolate(
    globalSec,
    [malekArriveSec, malekArriveSec + 4.2],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const hugApproachT = interpolate(
    globalSec,
    [malekHugSec, malekHugSec + 1.2],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const kneelAntic = computeAnticipation(frame, hugFrame + 12, FPS, {
    windupFrames: 6,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const kneelSquash = computeSquashStretch(frame, hugFrame + 18, FPS, 0.15);
  const hugFollow = computeFollowThrough(frame, hugFrame + 18, FPS, {
    delayFrames: 2,
    amplitude: 5,
  });

  const malekX = !isMalekPresent
    ? -150
    : globalSec < malekHugSec
      ? interpolate(sprintT, [0, 1], [-80, 560])
      : isGafurTouching
        ? interpolate(
            globalSec,
            [gafurForgiveSec, gafurForgiveSec + 0.5],
            [618, 605],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : interpolate(hugApproachT, [0, 1], [560, 618]); // ~117px contact hug with Ratan x=735 (heads clear)!

  // Gafur steps gently to x=852 (~117px from Ratan x=735) and kneels for comfortReach head pat!
  const gafurStepT = interpolate(
    globalSec,
    [gafurForgiveSec, gafurForgiveSec + 2.2],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const gafurX = isGafurTouching
    ? interpolate(gafurStepT, [0, 1], [1015, 852])
    : 1015;
  const gafurPatFollow = computeFollowThrough(frame, forgiveFrame + 24, FPS, {
    delayFrames: 2,
    amplitude: 4,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {isKeyInsert ? (
            <g>
              <defs>
                <radialGradient id="p8-return-key" cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="100%" stopColor="#334155" />
                </radialGradient>
              </defs>
              <rect width={1920} height={1080} fill="url(#p8-return-key)" />
              <BrassKeyring
                x={980}
                y={500}
                scale={2.45}
                rot={Math.sin(frame * 0.2) * 2.5}
                withHand={true}
              />
            </g>
          ) : (
            <g>
              <MalekStoreExteriorBG
                timeOfDay="dawn"
                brokenFence={true}
                stains={true}
              />

              <AmbientSceneLayer
                {...PROJECT8_AMBIENT_MAP.scene6}
                scatterAtFrames={[arriveFrame]}
                cameraZoom={activeZoom}
                fps={FPS}
              />

              {/* Background Market Spectators (well-spaced >= 165px apart) */}
              <BystanderVillager
                variant={0}
                x={290}
                y={bystanderY}
                lookX={3}
                expression={isAshamedPhase ? "relieved" : "shocked"}
                gesture={isAshamedPhase ? "handOnHeart" : "idle"}
                bodyLean={2}
              />
              <BystanderVillager
                variant={2}
                x={1520}
                y={bystanderY}
                lookX={-3}
                expression={isAshamedPhase ? "gentle" : "shocked"}
                gesture={bystanderMouth > 0.12 ? "plead" : "handOnHeart"}
                mouthOpen={bystanderMouth}
                bodyLean={-2}
              />
              <NightGuard
                x={1350}
                y={guardY}
                lookX={-3}
                holdingLantern={true}
                expression="relieved"
                gesture={guardMouth > 0.12 ? "comfortReach" : "idle"}
                mouthOpen={guardMouth}
              />

              {/* Intact Bloodstained Mahogany Cash Chest in Ratan's Lap */}
              <MahoganyCashChest
                x={775}
                y={GROUND_Y}
                scale={0.8}
                state="bloodstained"
              />

              {/* Bandaged Ratan seated/kneeling on ground hugging chest */}
              <Ratan
                variant="bandaged"
                mudSmudges={true}
                holdingKeys={
                  globalSec >= keyReturnStart - 2 && globalSec < keyReturnEnd
                }
                x={735}
                y={ratanY}
                pose="kneel"
                lookX={isGafurTouching ? 3 : -3}
                expression={
                  globalSec >= keyReturnStart
                    ? "relieved"
                    : "gentle"
                }
                gesture={isHugPhase ? "hugLeft" : "handOnHeart"}
                tears={isHugPhase}
                headTilt={isHugPhase ? -4 + hugFollow * 0.5 : -2}
                bodyLean={isHugPhase ? -4 : 0}
                mouthOpen={ratanMouth}
              />

              {/* Malek Master running in -> kneeling & hugging Ratan */}
              {isMalekPresent && (
                <MalekMaster
                  x={malekX}
                  y={malekY}
                  hasShawl={true}
                  pose={
                    globalSec < malekHugSec && sprintT < 0.96
                      ? "sideRun"
                      : globalSec >= malekHugSec
                        ? "kneel"
                        : "front"
                  }
                  walkPhase={
                    globalSec < malekHugSec && sprintT < 0.96
                      ? frame * 0.55
                      : 0
                  }
                  lookX={3}
                  expression={isHugPhase ? "crying" : "gentle"}
                  gesture={isHugPhase ? "hugRight" : "comfortReach"}
                  tears={globalSec >= malekHugSec}
                  headTilt={isHugPhase ? 4 + hugFollow * 0.4 : 0}
                  bodyLean={isHugPhase ? 6 : 2}
                  squashX={
                    globalSec >= malekHugSec
                      ? kneelSquash.scaleX * kneelAntic.squashX
                      : 1
                  }
                  squashY={
                    globalSec >= malekHugSec
                      ? kneelSquash.scaleY * kneelAntic.squashY
                      : 1
                  }
                  mouthOpen={malekMouth}
                />
              )}

              {/* Jalil Member Ashamed & Asking Forgiveness (cleanly clear of Gafur & Guard) */}
              <JalilMember
                x={1175}
                y={jalilY}
                lookX={-3}
                holdingStick={true}
                expression={isAshamedPhase ? "ashamed" : "shocked"}
                gesture={isAshamedPhase ? "plead" : "handsOnHead"}
                headTilt={isAshamedPhase ? 14 : 0}
                bodyLean={isAshamedPhase ? -6 : 2}
                mouthOpen={jalilMouth}
              />

              {/* Gafur Butcher Stepping Forward & Kneeling to Place Hand on Ratan's Head */}
              <GafurButcher
                x={gafurX}
                y={gafurY}
                pose={
                  isGafurTouching && gafurStepT < 0.95
                    ? "sideWalk"
                    : isGafurTouching && gafurStepT >= 0.95
                      ? "kneel"
                      : "front"
                }
                walkPhase={
                  isGafurTouching && gafurStepT < 0.95 ? frame * 0.34 : 0
                }
                flip={true}
                lookX={-3}
                holdingCleaver={false}
                expression={isAshamedPhase ? "ashamed" : "shocked"}
                gesture={
                  isGafurTouching && gafurStepT >= 0.85
                    ? "comfortReach"
                    : isAshamedPhase
                      ? "handOnHeart"
                      : "idle"
                }
                tears={isGafurTouching}
                headTilt={
                  isAshamedPhase ? 12 + gafurPatFollow * 0.4 : 0
                }
                bodyLean={isGafurTouching ? -6 : -2}
                mouthOpen={gafurMouth}
              />
            </g>
          )}
        </svg>

        <SpeedLines
          startFrame={arriveFrame}
          durationFrames={7}
          direction="right"
          color="#fef08a"
          opacity={0.72}
        />

        <DustMotes count={18} color="rgba(254, 240, 138, 0.52)" />

        {isHugPhase && (
          <DramaticSpotlight
            xPct={40}
            yPct={52}
            color="rgba(251, 191, 36, 0.22)"
            darkness={0.44}
          />
        )}
      </CameraShotRig>

      <CinematicVignette strength={0.28} />
    </AbsoluteFill>
  );
};
