import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DustMotes,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
} from "../../../lib/cartoonMotion";
import {
  BystanderVillager,
  DalMeasuringBowl,
  JalilMember,
  MahoganyCashChest,
  MalekMaster,
  Ratan,
  groundYFor,
} from "../components/Cast";
import {
  NewMalekRatanStoreBG,
  PROJECT8_AMBIENT_MAP,
  PROJECT8_COORDINATES,
} from "../components/Backdrops";
import {
  END_CARD_TEXT,
  FPS,
  SCENE_TIMES,
  STORY_TITLE,
  TOTAL_DURATION_SEC,
  getCharacterMouth,
} from "../storyData";
import { buildSceneShots, computeActiveZoom, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s7Start;
const SCENE_END = SCENE_TIMES.s7End;
const GROUND_Y = PROJECT8_COORDINATES.groundY;
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const malekMouth = getCharacterMouth("malek", globalSec);
  const ratanMouth = getCharacterMouth("ratan", globalSec);
  const jalilMouth = getCharacterMouth("jalil", globalSec);
  const bystanderMouth = getCharacterMouth("bystander", globalSec);

  const malekY = groundYFor("malek", GROUND_Y);
  const ratanY = groundYFor("ratan", GROUND_Y);
  const jalilY = groundYFor("jalil", GROUND_Y);
  const bystanderY = groundYFor("bystander", GROUND_Y);

  // Key story beats (segments 124..137 + END_TAIL_SEC)
  const patShoulderSec = seg(128).startSec + 2.0; // Jalil pats Ratan's shoulder (~1061.14s)
  const jalilLeaveSec = seg(130).startSec + 4.0; // Jalil leaves (~1076.88s)
  const sitTogetherSec = seg(131).startSec; // 1079.62s
  const moralSpeechSec = seg(135).startSec; // 1113.22s
  const finalZoomOutSec = seg(137).startSec; // 1136.23s
  const endCardStartSec = TOTAL_DURATION_SEC - 7.8; // ~1151.2s

  const patFrame = toLocalFrame(sitTogetherSec + 2.0);
  const patFollow = computeFollowThrough(frame, patFrame, FPS, {
    delayFrames: 2,
    amplitude: 4,
  });

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        if (midSec < seg(126).startSec) {
          return idx === 0
            ? { fromZoom: 1.0, toZoom: 1.12, focusX: 960, focusY: 420 }
            : { fromZoom: 1.48, toZoom: 1.62, focusX: 940, focusY: 475 };
        }
        if (midSec < jalilLeaveSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.62, toZoom: 1.74, focusX: 995, focusY: 475 }
            : { fromZoom: 1.44, toZoom: 1.56, focusX: 1030, focusY: 485 };
        }
        if (midSec < moralSpeechSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.56, toZoom: 1.68, focusX: 830, focusY: 470 }
            : { fromZoom: 1.82, toZoom: 1.94, focusX: 895, focusY: 455 };
        }
        if (midSec < finalZoomOutSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.8, toZoom: 1.92, focusX: 770, focusY: 450 }
            : { fromZoom: 1.52, toZoom: 1.64, focusX: 830, focusY: 470 };
        }
        // Final sunlit signboard zoom out
        return { fromZoom: 1.24, toZoom: 1.0, focusX: 960, focusY: 440 };
      }),
    [finalZoomOutSec, jalilLeaveSec, moralSpeechSec]
  );

  // Moral End Card overlay during final tail
  if (globalSec >= endCardStartSec) {
    const cardFrame = frame - toLocalFrame(endCardStartSec);
    const titlePop = spring({
      frame: cardFrame,
      fps: FPS,
      config: CARTOON_SPRINGS.popIn,
    });
    const moralReveal = interpolate(cardFrame, [10, 32], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const badgeReveal = spring({
      frame: Math.max(0, cardFrame - 24),
      fps: FPS,
      config: CARTOON_SPRINGS.popIn,
    });

    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#0f172a",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: FONT_STACK,
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            padding: "56px 76px",
            borderRadius: 32,
            background:
              "linear-gradient(155deg, rgba(30, 41, 59, 0.96), rgba(15, 23, 42, 0.98))",
            border: "4px solid #fbbf24",
            boxShadow: "0 28px 64px rgba(2, 6, 23, 0.72)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 48,
              fontWeight: 700,
              color: "#fbbf24",
              marginBottom: 24,
              transform: `scale(${0.86 + titlePop * 0.14})`,
              opacity: Math.min(1, titlePop * 1.2),
            }}
          >
            {STORY_TITLE}
          </div>

          <div
            style={{
              fontSize: 34,
              fontWeight: 600,
              color: "#fef9c3",
              lineHeight: 1.5,
              opacity: moralReveal,
              transform: `translateY(${(1 - moralReveal) * 14}px)`,
              marginBottom: 38,
            }}
          >
            {END_CARD_TEXT}
          </div>

          <div
            style={{
              display: "inline-block",
              padding: "12px 48px",
              borderRadius: 999,
              backgroundColor: "#fbbf24",
              color: "#0f172a",
              fontSize: 32,
              fontWeight: 700,
              border: "3px solid #fef3c7",
              transform: `scale(${0.75 + badgeReveal * 0.25})`,
              opacity: Math.min(1, badgeReveal * 1.3),
            }}
          >
            সমাপ্ত
          </div>
        </div>
        <CinematicVignette strength={0.34} />
      </AbsoluteFill>
    );
  }

  const activeZoom = computeActiveZoom(shots, localSec);

  const isJalilPatting =
    globalSec >= patShoulderSec && globalSec < jalilLeaveSec;
  const jalilDepartT = interpolate(
    globalSec,
    [jalilLeaveSec, jalilLeaveSec + 3.0],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const jalilVisible = jalilDepartT < 0.98;
  const jalilX = isJalilPatting
    ? 1020 // ~125px from Ratan x=895 for respectful reachLeft shoulder pat!
    : globalSec >= jalilLeaveSec
      ? interpolate(jalilDepartT, [0, 1], [1020, 1880])
      : 1095;

  const isSitTogether = globalSec >= sitTogetherSec;
  const isMoralDelivery = globalSec >= moralSpeechSec;

  const malekWalkInT = interpolate(
    globalSec,
    [sitTogetherSec, sitTogetherSec + 2.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const malekX = isSitTogether
    ? interpolate(malekWalkInT, [0, 1], [590, 770]) // ~125px from Ratan x=895 for warm head pat!
    : 590;

  const outroFade =
    globalSec >= endCardStartSec - 0.6
      ? interpolate(
          globalSec,
          [endCardStartSec - 0.6, endCardStartSec],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <NewMalekRatanStoreBG />

          <AmbientSceneLayer
            {...PROJECT8_AMBIENT_MAP.scene7}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Counter Props (Cash Chest left of Malek + Dal Measuring Bowl) */}
          <MahoganyCashChest
            x={625}
            y={555}
            scale={0.86}
            state="closed"
          />
          <DalMeasuringBowl x={1015} y={555} scale={0.96} fillLevel={1} />

          {/* Happy Respectful Villagers Outside Expanded Store */}
          <BystanderVillager
            variant={0}
            x={420}
            y={bystanderY}
            lookX={3}
            expression="relieved"
            gesture="idle"
            bodyLean={2}
          />
          <BystanderVillager
            variant={1}
            x={1450}
            y={bystanderY}
            lookX={-3}
            expression="gentle"
            gesture={bystanderMouth > 0.12 ? "comfortReach" : "idle"}
            mouthOpen={bystanderMouth}
            bodyLean={-2}
          />

          {/* Malek Master Smiling Beside Ratan & Delivering Moral */}
          <MalekMaster
            x={malekX}
            y={malekY}
            pose={isSitTogether && malekWalkInT < 0.96 ? "sideWalk" : "front"}
            walkPhase={
              isSitTogether && malekWalkInT < 0.96 ? frame * 0.34 : 0
            }
            lookX={isMoralDelivery ? 0 : 3}
            expression="gentle"
            gesture={
              isMoralDelivery
                ? "handOnHeart"
                : isSitTogether && malekWalkInT >= 0.9
                  ? "comfortReach"
                  : "idle"
            }
            bodyLean={isSitTogether ? 3 : 0}
            mouthOpen={malekMouth}
            rimLightColor="#fbbf24"
            rimLightOpacity={0.34}
          />

          {/* Ratan in Clean Crisp Fotua + Light Arm Bandage */}
          <Ratan
            variant="clean"
            x={895}
            y={ratanY}
            lookX={isSitTogether ? -3 : 3}
            expression="relieved"
            gesture={
              ratanMouth > 0.12
                ? "handOnHeart"
                : isSitTogether && !isMoralDelivery
                  ? "plead"
                  : "idle"
            }
            tears={globalSec >= seg(132).startSec && globalSec < moralSpeechSec}
            headTilt={isSitTogether ? -3 + patFollow * 0.4 : 0}
            bodyLean={isSitTogether ? -3 : 1}
            mouthOpen={ratanMouth}
            rimLightColor="#fbbf24"
            rimLightOpacity={0.34}
          />

          {/* Jalil Member Buying Dal Respectfully & Patting Ratan's Shoulder */}
          {jalilVisible && (
            <JalilMember
              x={jalilX}
              y={jalilY}
              pose={globalSec >= jalilLeaveSec ? "sideWalk" : "front"}
              walkPhase={globalSec >= jalilLeaveSec ? frame * 0.36 : 0}
              lookX={globalSec >= jalilLeaveSec ? 3 : -3}
              holdingStick={true}
              expression="gentle"
              gesture={isJalilPatting ? "reachLeft" : "idle"}
              bodyLean={isJalilPatting ? -4 : 0}
              mouthOpen={jalilMouth}
            />
          )}
        </svg>

        <DustMotes count={20} color="rgba(254, 240, 138, 0.56)" />
      </CameraShotRig>

      <CinematicVignette strength={0.22} />

      {outroFade > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#0f172a",
            opacity: outroFade,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
