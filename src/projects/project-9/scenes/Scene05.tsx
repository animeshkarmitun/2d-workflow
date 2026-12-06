import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes, SpeedLines } from "../../../components/Atmosphere";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BeelBorderBackdrop,
  PROJECT9_AMBIENT_MAP,
  PROJECT9_COORDINATES,
} from "../components/Backdrops";
import {
  FazluCharacter,
  MokbulCharacter,
  PipeCarryProp,
  SujonCharacter,
  VillagerCharacter,
  groundYFor,
} from "../components/Cast";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";
import {
  buildSceneShots,
  computeActiveZoom,
  isSegActive,
  seg,
} from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s5Start;
const SCENE_END = SCENE_TIMES.s5End;
const GROUND_Y = PROJECT9_COORDINATES.groundY;
const MOUND_GROUND_Y = 642;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  // Voice mouth activities
  const fazluMouth = getCharacterMouth("fazlu", globalSec);
  const mokbulMouth = getCharacterMouth("mokbul", globalSec);
  const sujonMouth = getCharacterMouth("sujon", globalSec);
  const villagerMouth = getCharacterMouth("villager", globalSec);

  // Story beat timestamps (segments 62..72)
  const dashToMoundStart = seg(62).startSec + 1.8;
  const dashToMoundEnd = seg(62).startSec + 4.0;
  const lineCorrectedSec = seg(63).startSec + 1.2;
  const digImpact1Sec = seg(62).startSec + 2.2; // matches s5-spade-digging
  const digImpact2Sec = seg(63).startSec + 4.5; // matches s5-spade-digging-2
  const finishDigSec = seg(64).startSec;
  const sujonEnterSec = seg(65).startSec;
  const pipeClankSec = seg(65).startSec + 0.5; // matches s5-pipe-clank
  const sujonArriveSec = seg(65).startSec + 3.4;
  const fazluShoulderSpadeSec = seg(67).startSec + 1.2;
  const fazluCallSec = seg(68).startSec;
  const sujonDropPipeSec = seg(69).startSec;
  const villagerAdmireSec = seg(70).startSec;
  const mokbulWinkSec = seg(71).startSec + 2.5; // matches s5-comic-whistle-flute (~+2.8s)
  const mokbulReplySec = seg(72).startSec;

  const digImpact1Frame = toLocalFrame(digImpact1Sec);
  const digImpact2Frame = toLocalFrame(digImpact2Sec);
  const pipeClankFrame = toLocalFrame(pipeClankSec);
  const shoulderSpadeFrame = toLocalFrame(fazluShoulderSpadeSec);
  const dropPipeFrame = toLocalFrame(sujonDropPipeSec);
  const winkFrame = toLocalFrame(mokbulWinkSec);

  // Dynamic shot sequence (cuts every 3-5.4s)
  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        // Seg 62: Fazlu ties gamcha & bounds onto the high mound
        if (midSec < seg(63).startSec) {
          return idx === 0
            ? {
                fromZoom: 1.04,
                toZoom: 1.22,
                focusX: 1020,
                focusY: 470,
                handheldIntensity: 1.4,
              }
            : {
                fromZoom: 1.44,
                toZoom: 1.58,
                focusX: 1240,
                focusY: 455,
                handheldIntensity: 1.8,
                shakeEvents: [
                  {
                    startFrame: digImpact1Frame,
                    durationFrames: 12,
                    intensity: 7,
                  },
                ],
              };
        }
        // Seg 63: Digging & planting red flags on high mound
        if (midSec < finishDigSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.48,
                toZoom: 1.62,
                focusX: 1280,
                focusY: 455,
                handheldIntensity: 1.6,
                shakeEvents: [
                  {
                    startFrame: digImpact2Frame,
                    durationFrames: 14,
                    intensity: 8,
                  },
                ],
              }
            : {
                fromZoom: 1.76,
                toZoom: 1.88,
                focusX: 1280,
                focusY: 420,
              };
        }
        // Seg 64: Fazlu & Mokbul happy exchange
        if (midSec < sujonEnterSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.82, toZoom: 1.92, focusX: 1280, focusY: 425 }
            : { fromZoom: 1.44, toZoom: 1.54, focusX: 960, focusY: 465 };
        }
        // Seg 65..66: Sujon & pipe laborers arrive scoffing
        if (midSec < seg(67).startSec) {
          if (midSec < sujonArriveSec) {
            return {
              fromZoom: 1.08,
              toZoom: 1.22,
              focusX: 480,
              focusY: 475,
              handheldIntensity: 1.2,
              shakeEvents: [
                {
                  startFrame: pipeClankFrame,
                  durationFrames: 10,
                  intensity: 6,
                },
              ],
            };
          }
          return {
            fromZoom: 1.85,
            toZoom: 1.96,
            focusX: 405,
            focusY: 455,
          };
        }
        // Seg 67..68: Fazlu smiles warmly & calls Sujon over
        if (midSec < sujonDropPipeSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.82, toZoom: 1.94, focusX: 1280, focusY: 425 }
            : { fromZoom: 1.48, toZoom: 1.58, focusX: 980, focusY: 465 };
        }
        // Seg 69: Sujon shocked & lowers pipe
        if (midSec < villagerAdmireSec) {
          return {
            fromZoom: 1.88,
            toZoom: 2.02,
            focusX: 405,
            focusY: 455,
            shakeEvents: [
              {
                startFrame: dropPipeFrame,
                durationFrames: 10,
                intensity: 5.5,
              },
            ],
          };
        }
        // Seg 70: Laborer points admiringly to elevated mound
        if (midSec < seg(71).startSec) {
          return { fromZoom: 1.48, toZoom: 1.62, focusX: 330, focusY: 470 };
        }
        // Seg 71..72: Tight close-up on Mokbul's sly wink & final punchline
        if (midSec < mokbulReplySec) {
          return midSec < mokbulWinkSec - 0.3
            ? { fromZoom: 1.52, toZoom: 1.62, focusX: 525, focusY: 465 }
            : { fromZoom: 1.86, toZoom: 1.98, focusX: 660, focusY: 445 };
        }
        return idx % 2 === 0
          ? { fromZoom: 1.88, toZoom: 1.96, focusX: 660, focusY: 445 }
          : { fromZoom: 1.48, toZoom: 1.58, focusX: 550, focusY: 465 };
      }),
    [
      digImpact1Frame,
      digImpact2Frame,
      dropPipeFrame,
      finishDigSec,
      mokbulReplySec,
      mokbulWinkSec,
      pipeClankFrame,
      sujonArriveSec,
      sujonDropPipeSec,
      sujonEnterSec,
      villagerAdmireSec,
    ]
  );

  const activeZoom = computeActiveZoom(shots, localSec);

  // Backdrop line state switches cleanly once Fazlu erases old chalk & plants flags
  const lineState: "old" | "corrected" =
    globalSec >= lineCorrectedSec ? "corrected" : "old";

  // Fazlu movement from old chalk line (x=820, groundY=695) onto high mound (x=1280, groundY=642)
  const dashT = interpolate(
    globalSec,
    [dashToMoundStart, dashToMoundEnd],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fazluPos =
    globalSec < dashToMoundStart
      ? { x: 820, y: GROUND_Y }
      : computeArcPosition(
          dashT,
          { x: 820, y: GROUND_Y },
          { x: 1280, y: MOUND_GROUND_Y },
          58
        );
  const fazluDashing = dashT > 0 && dashT < 0.96;
  const isDigging =
    globalSec >= dashToMoundEnd && globalSec < finishDigSec;

  // 12-principle digging anticipation + squash/stretch + follow-through
  const digAnticipation = computeAnticipation(frame, digImpact1Frame, FPS, {
    windupFrames: 7,
    windupAmount: 10,
    squashAmount: 0.14,
  });
  const digSquash1 = computeSquashStretch(frame, digImpact1Frame, FPS, 0.16);
  const digSquash2 = computeSquashStretch(frame, digImpact2Frame, FPS, 0.16);
  const digCycle = isDigging ? Math.sin(frame * 0.45) : 0;
  const shoulderSquash = computeSquashStretch(
    frame,
    shoulderSpadeFrame,
    FPS,
    0.12
  );
  const fazluFollow = computeFollowThrough(
    frame,
    isDigging ? digImpact2Frame : shoulderSpadeFrame,
    FPS,
    { delayFrames: 3, amplitude: 5 }
  );

  const fazluSquashX = Number(
    (
      digAnticipation.squashX *
      digSquash1.scaleX *
      digSquash2.scaleX *
      shoulderSquash.scaleX
    ).toFixed(4)
  );
  const fazluSquashY = Number(
    (
      digAnticipation.squashY *
      digSquash1.scaleY *
      digSquash2.scaleY *
      shoulderSquash.scaleY
    ).toFixed(4)
  );

  const fazluSpadeMode: "held" | "shoulder" | "planted" =
    globalSec >= fazluCallSec
      ? "planted"
      : globalSec >= fazluShoulderSpadeSec
        ? "shoulder"
        : "held";

  // Sujon + 2 pipe-carrying UP workers entrance
  const sujonArrived = globalSec >= sujonEnterSec;
  const sujonWalkT = interpolate(
    globalSec,
    [sujonEnterSec, sujonArriveSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const sujonX = interpolate(sujonWalkT, [0, 1], [-120, 405]);
  const villager0X = interpolate(sujonWalkT, [0, 1], [-330, 175]);
  const villager1X = interpolate(sujonWalkT, [0, 1], [-225, 290]);
  const groupWalking = sujonArrived && sujonWalkT < 0.96;

  const sujonDroppedPipe = globalSec >= sujonDropPipeSec;
  const sujonShockSquash = computeSquashStretch(
    frame,
    dropPipeFrame,
    FPS,
    0.14
  );
  const sujonFollow = computeFollowThrough(frame, dropPipeFrame, FPS, {
    delayFrames: 2,
    amplitude: 5,
  });

  // Mokbul shifts slightly closer toward Sujon for the final reaction beat
  const mokbulShiftT = interpolate(
    globalSec,
    [seg(71).startSec, seg(71).startSec + 1.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const mokbulX = interpolate(mokbulShiftT, [0, 1], [620, 660]);
  const isMokbulWinking =
    globalSec >= mokbulWinkSec && globalSec < mokbulReplySec + 2.2;
  const winkBounce = computeSquashStretch(frame, winkFrame, FPS, 0.08);

  const fazluY = groundYFor("fazlu", fazluPos.y);
  const mokbulY = groundYFor("mokbul", GROUND_Y);
  const sujonY = groundYFor("sujon", GROUND_Y);
  const villagerY = groundYFor("villager", GROUND_Y);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <BeelBorderBackdrop lineState={lineState} />

          {/* Living background birds startled by pipe clank */}
          <AmbientSceneLayer
            {...PROJECT9_AMBIENT_MAP.scene5}
            scatterAtFrames={[pipeClankFrame]}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Mokbul Doctor standing calmly on left-center observing */}
          <MokbulCharacter
            x={mokbulX}
            y={mokbulY}
            lookX={
              globalSec >= seg(65).startSec && globalSec < fazluCallSec
                ? -3
                : globalSec >= seg(71).startSec
                  ? -3
                  : 3
            }
            umbrella="folded"
            expression="gentle"
            gesture={
              mokbulMouth > 0.12
                ? "comfortReach"
                : isMokbulWinking
                  ? "handOnHeart"
                  : "idle"
            }
            wink={isMokbulWinking}
            headTilt={isMokbulWinking ? -4 : 0}
            squashX={winkBounce.scaleX}
            squashY={winkBounce.scaleY}
            mouthOpen={mokbulMouth}
          />

          {/* Union Parishad Laborers & Sujon Entering from Left */}
          {sujonArrived && (
            <>
              <VillagerCharacter
                variant={0}
                x={villager0X}
                y={villagerY}
                pose={groupWalking ? "sideWalk" : "front"}
                walkPhase={groupWalking ? frame * 0.36 : 0}
                lookX={3}
                pipeCarry={!sujonDroppedPipe}
                expression={
                  globalSec >= villagerAdmireSec ? "relieved" : "neutral"
                }
                gesture={
                  isSegActive(70, globalSec) || villagerMouth > 0.12
                    ? "comfortReach"
                    : "idle"
                }
                bodyLean={isSegActive(70, globalSec) ? 4 : 0}
                mouthOpen={villagerMouth}
              />
              <VillagerCharacter
                variant={1}
                x={villager1X}
                y={villagerY}
                pose={groupWalking ? "sideWalk" : "front"}
                walkPhase={groupWalking ? frame * 0.36 + 1.2 : 0}
                lookX={3}
                pipeCarry={!sujonDroppedPipe}
                expression={
                  globalSec >= villagerAdmireSec ? "gentle" : "sad"
                }
                gesture={
                  globalSec >= villagerAdmireSec ? "handOnHeart" : "idle"
                }
                headTilt={globalSec >= villagerAdmireSec ? -4 : 2}
              />

              {/* Lowered Galvanized Pipe on Ground after Sujon's Shock */}
              {sujonDroppedPipe && (
                <PipeCarryProp
                  x={295}
                  y={GROUND_Y - 12}
                  scale={0.96}
                  rot={2}
                />
              )}

              <SujonCharacter
                x={sujonX}
                y={sujonY}
                pose={groupWalking ? "sideWalk" : "front"}
                walkPhase={groupWalking ? frame * 0.38 : 0}
                lookX={3}
                pipeCarry={!sujonDroppedPipe}
                expression={
                  globalSec >= seg(71).startSec
                    ? "ashamed"
                    : sujonDroppedPipe
                      ? "shocked"
                      : "angry"
                }
                gesture={
                  globalSec >= seg(71).startSec
                    ? "handOnHeart"
                    : sujonDroppedPipe
                      ? "armsOutPanic"
                      : isSegActive(66, globalSec)
                        ? "waveOff"
                        : "idle"
                }
                sweatDrop={sujonDroppedPipe}
                headTilt={
                  globalSec >= seg(71).startSec
                    ? 6
                    : sujonFollow * 0.4
                }
                bodyLean={
                  sujonDroppedPipe && globalSec < seg(71).startSec ? -4 : 2
                }
                squashX={sujonShockSquash.scaleX}
                squashY={sujonShockSquash.scaleY}
                followThroughLag={sujonFollow}
                mouthOpen={sujonMouth}
              />
            </>
          )}

          {/* Fazlu working energetically on the high mound */}
          <FazluCharacter
            x={fazluPos.x}
            y={fazluY}
            pose={fazluDashing ? "sideRun" : "front"}
            walkPhase={fazluDashing ? frame * 0.48 : 0}
            lookX={fazluDashing ? 3 : -3}
            headGamcha={true}
            spade={fazluSpadeMode}
            tapeFlag={globalSec < lineCorrectedSec}
            sweatDrop={globalSec < fazluCallSec}
            expression="relieved"
            gesture={
              globalSec >= fazluCallSec && globalSec < seg(69).startSec
                ? "reachLeft"
                : fazluMouth > 0.12
                  ? "handOnHeart"
                  : isDigging
                    ? "comfortReach"
                    : "idle"
            }
            bodyLean={
              isDigging
                ? 8 + digCycle * 6 + digAnticipation.offset * 0.4
                : globalSec >= fazluCallSec
                  ? -3
                  : 0
            }
            headTilt={isDigging ? 4 : -2}
            squashX={fazluSquashX}
            squashY={fazluSquashY}
            followThroughLag={fazluFollow}
            animateOnTwos={fazluDashing || isDigging}
            mouthOpen={fazluMouth}
          />
        </svg>

        {/* Action smear lines during Fazlu's dash and digging impacts */}
        <SpeedLines
          startFrame={toLocalFrame(dashToMoundStart)}
          durationFrames={6}
          direction="right"
          color="#fef3c7"
          opacity={0.62}
        />
        <SpeedLines
          startFrame={digImpact1Frame}
          durationFrames={5}
          direction="radial"
          color="#fef08a"
          opacity={0.55}
        />
        <SpeedLines
          startFrame={digImpact2Frame}
          durationFrames={5}
          direction="radial"
          color="#fef08a"
          opacity={0.55}
        />

        <DustMotes count={18} color="rgba(254, 243, 199, 0.45)" />
      </CameraShotRig>

      <CinematicVignette strength={0.2} />
    </AbsoluteFill>
  );
};
