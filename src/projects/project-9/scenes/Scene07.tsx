import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DispensaryVerandahNightBackdrop,
  MoralEndCard,
  PROJECT9_AMBIENT_MAP,
  PROJECT9_COORDINATES,
} from "../components/Backdrops";
import {
  FazluCharacter,
  KheerPotProp,
  MokbulCharacter,
  PlateProp,
  SujonCharacter,
  groundYFor,
} from "../components/Cast";
import {
  END_CARD_TEXT,
  FPS,
  SCENE_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  TOTAL_DURATION_SEC,
  getCharacterMouth,
} from "../storyData";
import {
  buildSceneShots,
  computeActiveZoom,
  isSegActive,
  seg,
} from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s7Start;
const SCENE_END = SCENE_TIMES.s7End;
const GROUND_Y = PROJECT9_COORDINATES.groundY;
const VERANDAH_Y = PROJECT9_COORDINATES.verandahTopY;
const CHOWKI_TOP_Y = PROJECT9_COORDINATES.verandahChowkiTopY;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const fazluMouth = getCharacterMouth("fazlu", globalSec);
  const mokbulMouth = getCharacterMouth("mokbul", globalSec);
  const sujonMouth = getCharacterMouth("sujon", globalSec);

  // Story beat timestamps (segments 82..96 + starry sky outro + MoralEndCard)
  const fazluArriveStartSec = seg(83).startSec;
  const fazluArriveEndSec = seg(83).startSec + 3.2;
  const propsSetSec = seg(86).startSec;
  const sujonApologySec = seg(87).startSec;
  const fazluLaughPatSec = seg(88).startSec + 1.0; // matches s7-hearty-laugh
  const fazluProverbSec = seg(89).startSec;
  const sujonPromiseSec = seg(91).startSec;
  const mokbulCenterSec = seg(92).startSec;
  const moralSpeechEndSec = seg(95).endSec;
  const trioHugSec = seg(96).startSec + 0.8;
  const skyPanStartSec = seg(96).startSec + 5.2;
  const endCardStartSec = TOTAL_DURATION_SEC - 5.6;

  const laughFrame = toLocalFrame(fazluLaughPatSec);
  const hugFrame = toLocalFrame(trioHugSec + 0.8);

  // Dynamic shot sequence (cuts every 3-5.4s)
  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        // Seg 82: Establishing lantern-lit evening verandah
        if (midSec < fazluArriveStartSec) {
          return idx === 0
            ? { fromZoom: 1.0, toZoom: 1.12, focusX: 960, focusY: 465 }
            : { fromZoom: 1.46, toZoom: 1.56, focusX: 960, focusY: 485 };
        }
        // Seg 83..85: Fazlu arrives in clean panjabi with kheer pot; Mokbul welcomes
        if (midSec < propsSetSec) {
          if (midSec < seg(84).startSec) {
            return { fromZoom: 1.38, toZoom: 1.52, focusX: 620, focusY: 470 };
          }
          if (midSec < seg(85).startSec) {
            return { fromZoom: 1.78, toZoom: 1.9, focusX: 535, focusY: 440 };
          }
          return { fromZoom: 1.52, toZoom: 1.64, focusX: 920, focusY: 460 };
        }
        // Seg 86..87: Sujon bows deeply asking forgiveness
        if (midSec < seg(88).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.54, toZoom: 1.64, focusX: 600, focusY: 460 }
            : { fromZoom: 1.86, toZoom: 1.98, focusX: 660, focusY: 440 };
        }
        // Seg 88..90: Fazlu laughs heartily, pats Sujon's shoulder & shares proverb
        if (midSec < sujonPromiseSec) {
          if (midSec < fazluProverbSec) {
            return {
              fromZoom: 1.5,
              toZoom: 1.62,
              focusX: 600,
              focusY: 455,
              shakeEvents: [
                { startFrame: laughFrame, durationFrames: 12, intensity: 4 },
              ],
            };
          }
          return idx % 2 === 0
            ? { fromZoom: 1.84, toZoom: 1.94, focusX: 535, focusY: 435 }
            : { fromZoom: 1.52, toZoom: 1.62, focusX: 600, focusY: 455 };
        }
        // Seg 91: Sujon nods gratefully
        if (midSec < mokbulCenterSec) {
          return { fromZoom: 1.85, toZoom: 1.96, focusX: 660, focusY: 440 };
        }
        // Seg 92..95: Mokbul steps center — tight close-up delivering final moral
        if (midSec < moralSpeechEndSec + 0.3) {
          if (midSec < seg(93).startSec) {
            return { fromZoom: 1.58, toZoom: 1.78, focusX: 960, focusY: 440 };
          }
          return idx % 2 === 0
            ? { fromZoom: 1.88, toZoom: 2.02, focusX: 960, focusY: 425 }
            : { fromZoom: 1.9, toZoom: 2.0, focusX: 960, focusY: 428 };
        }
        // Seg 96 & End Tail: Trio embrace then smooth zoom-out into starry sky
        if (midSec < skyPanStartSec) {
          return { fromZoom: 1.46, toZoom: 1.58, focusX: 800, focusY: 460 };
        }
        return { fromZoom: 1.45, toZoom: 1.0, focusX: 960, focusY: 340 };
      }),
    [
      fazluArriveStartSec,
      fazluProverbSec,
      laughFrame,
      mokbulCenterSec,
      moralSpeechEndSec,
      propsSetSec,
      skyPanStartSec,
      sujonPromiseSec,
    ]
  );

  // Mutually exclusive MoralEndCard for the final ~5.6 seconds (zero cross-fade ghosting)
  if (globalSec >= endCardStartSec) {
    return (
      <MoralEndCard
        title={STORY_TITLE}
        subtitle={STORY_SUBTITLE}
        proverb={END_CARD_TEXT}
        badgeText="সমাপ্ত"
      />
    );
  }

  const activeZoom = computeActiveZoom(shots, localSec);

  // Starry sky pan-up progress during final seconds
  const starrySkyPanProgress = interpolate(
    globalSec,
    [skyPanStartSec, endCardStartSec - 0.5],
    [0, 1],
    {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const verandahShiftY = starrySkyPanProgress * 220;

  // Fazlu walking onto verandah (x=535 -> 125px from Sujon x=660 for pat) & stepping to x=565 for hug (95px)
  const fazluEnterT = interpolate(
    globalSec,
    [fazluArriveStartSec, fazluArriveEndSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fazluHugT = interpolate(
    globalSec,
    [trioHugSec, trioHugSec + 0.9],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fazluX =
    globalSec < fazluArriveStartSec
      ? 180
      : globalSec < trioHugSec
        ? interpolate(fazluEnterT, [0, 1], [180, 535])
        : interpolate(fazluHugT, [0, 1], [535, 565]);
  const fazluGroundY =
    fazluX < 285
      ? GROUND_Y
      : interpolate(fazluX, [285, 340], [GROUND_Y, VERANDAH_Y], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const fazluWalking =
    (globalSec >= fazluArriveStartSec && fazluEnterT < 0.96) ||
    (globalSec >= trioHugSec && fazluHugT < 0.96);

  // Sujon positioning: starts near chowki right (1240), moves to 660 (clearing chowki x=785) for bow/pat (125px) & hug (95px from Fazlu x=565)
  const sujonApproachT = interpolate(
    globalSec,
    [seg(85).startSec + 1.0, propsSetSec + 0.8],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const sujonX = interpolate(sujonApproachT, [0, 1], [1240, 660]);
  const sujonWalking =
    globalSec >= seg(85).startSec + 1.0 && sujonApproachT < 0.96;

  // Mokbul positioning: verandah right-center (1040) -> center (960) for moral -> 1040 beside hugging pair
  const mokbulCenterT = interpolate(
    globalSec,
    [mokbulCenterSec, mokbulCenterSec + 1.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const mokbulStepSideT = interpolate(
    globalSec,
    [trioHugSec, trioHugSec + 1.0],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const mokbulX =
    globalSec < mokbulCenterSec
      ? 1040
      : globalSec < trioHugSec
        ? interpolate(mokbulCenterT, [0, 1], [1040, 960])
        : interpolate(mokbulStepSideT, [0, 1], [960, 1040]);
  const mokbulWalking =
    (globalSec >= mokbulCenterSec && mokbulCenterT < 0.96) ||
    (globalSec >= trioHugSec && mokbulStepSideT < 0.96);

  const propsOnChowki = globalSec >= propsSetSec;
  const isFazluPatting =
    globalSec >= fazluLaughPatSec && globalSec < mokbulCenterSec;
  const isHugging = globalSec >= trioHugSec + 0.8;
  const isMoralDelivery =
    globalSec >= mokbulCenterSec + 1.2 && globalSec < trioHugSec;
  const mokbulLookX = isMoralDelivery ? 0 : -3;

  // 12-principle squash/stretch on hearty laugh & hug embrace
  const laughSquash = computeSquashStretch(frame, laughFrame, FPS, 0.12);
  const hugSquash = computeSquashStretch(frame, hugFrame, FPS, 0.11);
  const fazluFollow = computeFollowThrough(frame, laughFrame, FPS, {
    delayFrames: 2,
    amplitude: 4,
  });
  const sujonFollow = computeFollowThrough(frame, hugFrame, FPS, {
    delayFrames: 3,
    amplitude: 4,
  });

  const fazluY = groundYFor("fazlu", fazluGroundY);
  const sujonY = groundYFor("sujon", VERANDAH_Y);
  const mokbulY = groundYFor("mokbul", VERANDAH_Y);

  // Clean fade to dark right before MoralEndCard mounts (no ghosting)
  const outroFade =
    globalSec >= endCardStartSec - 0.5
      ? interpolate(
          globalSec,
          [endCardStartSec - 0.5, endCardStartSec],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <DispensaryVerandahNightBackdrop
            starrySkyPanProgress={starrySkyPanProgress}
          />

          {/* Verandah-anchored ambient life, props & characters (glide cleanly together during sky pan) */}
          <g transform={`translate(0, ${verandahShiftY})`}>
            <AmbientSceneLayer
              {...PROJECT9_AMBIENT_MAP.scene7}
              cameraZoom={activeZoom}
              fps={FPS}
            />
            {/* Extra Snack Plate & Kheer Pot placed on Chowki Table (y = 618) */}
            {propsOnChowki && (
              <>
                <PlateProp
                  x={855}
                  y={CHOWKI_TOP_Y - 2}
                  scale={0.92}
                  items="muriPeyaju"
                  showShadow={false}
                />
                <KheerPotProp
                  x={962}
                  y={CHOWKI_TOP_Y - 2}
                  scale={0.94}
                  steaming={true}
                  showShadow={false}
                />
              </>
            )}

            {/* Fazlu in Clean Crisp Panjabi */}
            {globalSec >= fazluArriveStartSec && (
              <FazluCharacter
                x={fazluX}
                y={fazluY}
                pose={fazluWalking ? "sideWalk" : "front"}
                walkPhase={fazluWalking ? frame * 0.36 : 0}
                lookX={3}
                cleanPanjabi={true}
                kheerPot={!propsOnChowki}
                expression="relieved"
                gesture={
                  isHugging
                    ? "hugRight"
                    : isFazluPatting
                      ? "comfortReach"
                      : fazluMouth > 0.12
                        ? "handOnHeart"
                        : "idle"
                }
                bodyLean={isHugging || isFazluPatting ? 3 : 0}
                headTilt={isSegActive(88, globalSec) ? -4 : 0}
                squashX={Number(
                  (laughSquash.scaleX * hugSquash.scaleX).toFixed(4)
                )}
                squashY={Number(
                  (laughSquash.scaleY * hugSquash.scaleY).toFixed(4)
                )}
                followThroughLag={fazluFollow}
                mouthOpen={fazluMouth}
                rimLightColor="#fde68a"
                rimLightOpacity={0.38}
              />
            )}

            {/* Sujon Apologizing, Listening & Embracing Fazlu */}
            <SujonCharacter
              x={sujonX}
              y={sujonY}
              pose={sujonWalking ? "sideWalk" : "front"}
              flip={sujonWalking}
              walkPhase={sujonWalking ? frame * 0.36 : 0}
              lookX={-3}
              plate={!propsOnChowki}
              expression={
                globalSec >= fazluProverbSec
                  ? "relieved"
                  : globalSec >= propsSetSec
                    ? "ashamed"
                    : "gentle"
              }
              gesture={
                isHugging
                  ? "hugLeft"
                  : globalSec >= propsSetSec && globalSec < fazluProverbSec
                    ? "plead"
                    : sujonMouth > 0.12 || globalSec >= fazluProverbSec
                      ? "handOnHeart"
                      : "idle"
              }
              tears={
                globalSec >= sujonApologySec && globalSec < fazluProverbSec
              }
              headTilt={
                isHugging
                  ? -3
                  : globalSec >= propsSetSec && globalSec < fazluProverbSec
                    ? 10
                    : -2
              }
              bodyLean={
                isHugging
                  ? -3
                  : globalSec >= propsSetSec && globalSec < fazluProverbSec
                    ? -4
                    : 0
              }
              squashX={hugSquash.scaleX}
              squashY={hugSquash.scaleY}
              followThroughLag={sujonFollow}
              mouthOpen={sujonMouth}
              rimLightColor="#fde68a"
              rimLightOpacity={0.38}
            />

            {/* Mokbul Doctor with Warm Evening Shawl */}
            <MokbulCharacter
              x={mokbulX}
              y={mokbulY}
              pose={mokbulWalking ? "sideWalk" : "front"}
              flip={mokbulWalking && globalSec < trioHugSec}
              walkPhase={mokbulWalking ? frame * 0.34 : 0}
              lookX={mokbulLookX}
              hasShawl={true}
              expression={
                isSegActive(85, globalSec) || isHugging
                  ? "relieved"
                  : "gentle"
              }
              gesture={
                isMoralDelivery || isHugging
                  ? "handOnHeart"
                  : mokbulMouth > 0.12
                    ? mokbulLookX === -3
                      ? "reachLeft"
                      : "comfortReach"
                    : "idle"
              }
              headTilt={isMoralDelivery ? 0 : -2}
              mouthOpen={mokbulMouth}
              rimLightColor="#fde68a"
              rimLightOpacity={0.38}
            />
          </g>
        </svg>

        <DustMotes count={18} color="rgba(254, 240, 138, 0.44)" />
      </CameraShotRig>

      <FirelightPulse intensity={0.14} />
      <CinematicVignette strength={0.32} />

      {outroFade > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#020617",
            opacity: outroFade,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
