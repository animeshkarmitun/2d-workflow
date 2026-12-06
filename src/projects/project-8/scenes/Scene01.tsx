import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  BystanderVillager,
  GafurButcher,
  JalilMember,
  Ratan,
  groundYFor,
} from "../components/Cast";
import {
  ChawkBazaarMorningBG,
  PROJECT8_AMBIENT_MAP,
  PROJECT8_COORDINATES,
} from "../components/Backdrops";
import {
  FPS,
  SCENE_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
} from "../storyData";
import { buildSceneShots, computeActiveZoom, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s1Start;
const SCENE_END = SCENE_TIMES.s1End;
const GROUND_Y = PROJECT8_COORDINATES.groundY;
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const OpeningTitleBanner: React.FC<{ localSec: number }> = ({ localSec }) => {
  const frame = useCurrentFrame();
  if (localSec >= 3.4) return null;

  const pop = spring({
    frame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(localSec, [2.6, 3.35], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(pop, [0, 1], [0.82, 1]);

  return (
    <div
      style={{
        position: "absolute",
        top: 46,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          padding: "14px 52px 12px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.9)",
          border: "3.5px solid #fbbf24",
          boxShadow: "0 16px 36px rgba(2, 6, 23, 0.58)",
          textAlign: "center",
          transform: `scale(${scale})`,
          opacity: Math.min(1, pop) * fadeOut,
        }}
      >
        <div
          style={{
            color: "#fef08a",
            fontSize: 44,
            fontWeight: 700,
            fontFamily: FONT_STACK,
            lineHeight: 1.15,
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            color: "#fde68a",
            fontSize: 18,
            fontWeight: 600,
            fontFamily: FONT_STACK,
            letterSpacing: "0.08em",
            opacity: 0.9,
          }}
        >
          {STORY_SUBTITLE}
        </div>
      </div>
    </div>
  );
};

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const ratanMouth = getCharacterMouth("ratan", globalSec);
  const gafurMouth = getCharacterMouth("gafur", globalSec);
  const jalilMouth = getCharacterMouth("jalil", globalSec);
  const bystanderMouth = getCharacterMouth("bystander", globalSec);

  const ratanY = groundYFor("ratan", GROUND_Y);
  const gafurY = groundYFor("gafur", GROUND_Y);
  const jalilY = groundYFor("jalil", GROUND_Y);
  const bystanderY = groundYFor("bystander", GROUND_Y);

  // Key dramatic timing milestones from GLOBAL_VOICE_SEGMENTS
  const dragStartSec = seg(1).startSec; // 12.52s
  const jalilEnterSec = seg(8).startSec; // 75.67s
  const slapSec = seg(13).startSec + 0.15; // 117.26s
  const riseStartSec = seg(17).startSec + 0.6; // 149.65s

  const slapFrame = toLocalFrame(slapSec);
  const jalilTapFrame = toLocalFrame(jalilEnterSec + 2.2);
  const riseFrame = toLocalFrame(riseStartSec);

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        // S01..S02: Wide Chawk Bazaar establishing + jilapi steam / stalls
        if (midSec < dragStartSec) {
          return idx === 0
            ? { fromZoom: 1.0, toZoom: 1.1, focusX: 920, focusY: 485 }
            : { fromZoom: 1.32, toZoom: 1.44, focusX: 620, focusY: 495 };
        }
        // Dragging Ratan out
        if (midSec < seg(2).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.28,
                toZoom: 1.4,
                focusX: 1120,
                focusY: 480,
                handheldIntensity: 0.45,
              }
            : {
                fromZoom: 1.56,
                toZoom: 1.68,
                focusX: 1050,
                focusY: 465,
                handheldIntensity: 0.55,
              };
        }
        // Gafur shouting accusation
        if (midSec < seg(3).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.78, toZoom: 1.9, focusX: 1135, focusY: 445 }
            : { fromZoom: 1.52, toZoom: 1.62, focusX: 1045, focusY: 470 };
        }
        // Ratan panicking protest
        if (midSec < seg(4).startSec) {
          return { fromZoom: 1.84, toZoom: 1.96, focusX: 955, focusY: 465 };
        }
        // Gafur scoff + Bystander accusation + back-and-forth
        if (midSec < seg(5).startSec) {
          return { fromZoom: 1.48, toZoom: 1.58, focusX: 1045, focusY: 475 };
        }
        if (midSec < seg(6).startSec) {
          return { fromZoom: 1.68, toZoom: 1.8, focusX: 555, focusY: 465 };
        }
        if (midSec < seg(7).startSec) {
          return { fromZoom: 1.54, toZoom: 1.66, focusX: 1120, focusY: 460 };
        }
        if (midSec < jalilEnterSec) {
          return { fromZoom: 1.85, toZoom: 1.96, focusX: 955, focusY: 465 };
        }
        // Jalil Member pushes in with cane
        if (midSec < seg(9).startSec) {
          return {
            fromZoom: 1.26,
            toZoom: 1.38,
            focusX: 880,
            focusY: 485,
            shakeEvents: [
              { startFrame: jalilTapFrame, durationFrames: 9, intensity: 6 },
            ],
          };
        }
        // Jalil close-ups & two-shot
        if (midSec < seg(11).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.82, toZoom: 1.94, focusX: 735, focusY: 455 }
            : { fromZoom: 1.44, toZoom: 1.54, focusX: 900, focusY: 475 };
        }
        // Ratan pleading
        if (midSec < seg(12).startSec) {
          return { fromZoom: 1.88, toZoom: 2.0, focusX: 955, focusY: 465 };
        }
        // Gafur snap & SLAP impact!
        if (midSec < seg(13).startSec) {
          return {
            fromZoom: 1.62,
            toZoom: 1.76,
            focusX: 1045,
            focusY: 455,
            handheldIntensity: 0.45,
          };
        }
        if (midSec < seg(14).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.35,
                toZoom: 1.48,
                focusX: 890,
                focusY: 495,
                handheldIntensity: 0.75,
                shakeEvents: [
                  { startFrame: slapFrame, durationFrames: 14, intensity: 14 },
                ],
              }
            : { fromZoom: 1.52, toZoom: 1.64, focusX: 785, focusY: 535 };
        }
        // Crowd laughing / Gafur threatening
        if (midSec < seg(16).startSec) {
          return midSec < seg(15).startSec
            ? { fromZoom: 1.58, toZoom: 1.68, focusX: 545, focusY: 475 }
            : { fromZoom: 1.72, toZoom: 1.84, focusX: 1135, focusY: 455 };
        }
        // Ratan groaning in dust -> rising with burning eyes -> bitter vow close-up
        if (midSec < seg(17).startSec) {
          return { fromZoom: 1.9, toZoom: 2.02, focusX: 825, focusY: 550 };
        }
        if (midSec < seg(18).startSec) {
          return { fromZoom: 1.5, toZoom: 1.62, focusX: 825, focusY: 495 };
        }
        return idx % 2 === 0
          ? { fromZoom: 1.88, toZoom: 2.04, focusX: 825, focusY: 455 }
          : { fromZoom: 1.96, toZoom: 2.08, focusX: 825, focusY: 445 };
      }),
    [dragStartSec, jalilEnterSec, jalilTapFrame, slapFrame]
  );

  const activeZoom = computeActiveZoom(shots, localSec);

  // Mutually exclusive phases
  const isPreDrag = globalSec < dragStartSec;
  const isDragged = globalSec >= dragStartSec && globalSec < slapSec;
  const isPostSlapGround = globalSec >= slapSec && globalSec < riseStartSec;
  const isPostRiseVow = globalSec >= riseStartSec;

  // Dragging walk progress (12.52s -> 22.0s: x 1460 -> 1045)
  const dragProg = interpolate(
    globalSec,
    [dragStartSec, dragStartSec + 8.5],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const preDragApproach = interpolate(
    globalSec,
    [dragStartSec - 0.5, dragStartSec + 0.5],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const gafurX = isPreDrag
    ? interpolate(preDragApproach, [0, 1], [1480, 1460])
    : isDragged
      ? interpolate(dragProg, [0, 1], [1460, 1130])
      : 1130;

  // Slap anticipation (right before slapSec) & parabolic knockback (x 965 -> 825)
  const slapAntic = computeAnticipation(frame, slapFrame, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const slapT = interpolate(
    globalSec,
    [slapSec, slapSec + 0.55],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fallArc = computeArcPosition(
    slapT,
    { x: 965, y: ratanY },
    { x: 825, y: ratanY },
    48
  );
  const fallLandSquash = computeSquashStretch(
    frame,
    slapFrame + Math.round(0.55 * FPS),
    FPS,
    0.18
  );
  const riseFollow = computeFollowThrough(frame, riseFrame, FPS, {
    delayFrames: 2,
    amplitude: 5,
  });

  const ratanX = isPreDrag
    ? interpolate(preDragApproach, [0, 1], [1350, 1295])
    : isDragged
      ? gafurX - 165
      : isPostSlapGround
        ? fallArc.x
        : 825;
  const ratanPosY = isPostSlapGround ? fallArc.y : ratanY;
  const ratanPose =
    isPostSlapGround
      ? "kneel"
      : isDragged && dragProg < 0.95
        ? "sideWalk"
        : "front";

  // Jalil enters from left (seg 8) cleanly separated from Ratan (>= 200px)
  const jalilPresent = globalSec >= jalilEnterSec;
  const jalilEntryT = interpolate(
    globalSec,
    [jalilEnterSec, jalilEnterSec + 2.8],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const jalilX = interpolate(jalilEntryT, [0, 1], [190, 615]);
  const jalilPose =
    jalilPresent && jalilEntryT < 0.96 ? "sideWalk" : "front";

  // Pebble tossing arc during crowd mockery (seg 13..15)
  const showPebbles =
    globalSec >= slapSec + 0.8 && globalSec < seg(15).endSec;
  const pebbleCycle = ((frame - slapFrame) % 36) / 36;
  const pebble1 = computeArcPosition(
    pebbleCycle,
    { x: 540, y: 520 },
    { x: 765, y: 690 },
    120
  );
  const pebble2 = computeArcPosition(
    (pebbleCycle + 0.45) % 1,
    { x: 645, y: 515 },
    { x: 805, y: 692 },
    105
  );

  // Crowd reaction animation
  const crowdMocking =
    globalSec >= slapSec + 0.4 && globalSec < seg(16).startSec;
  const laughBob = crowdMocking ? Math.abs(Math.sin(frame * 0.48)) * 5 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <ChawkBazaarMorningBG timeOfDay="morning" />

          <AmbientSceneLayer
            {...PROJECT8_AMBIENT_MAP.scene1}
            scatterAtFrames={[slapFrame, jalilTapFrame]}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Market Bystanders Watching & Mocking on Left */}
          <BystanderVillager
            variant={0}
            x={345}
            y={bystanderY - laughBob * 0.5}
            lookX={3}
            expression={crowdMocking ? "relieved" : "neutral"}
            gesture={crowdMocking ? "waveOff" : "idle"}
            bodyLean={2}
          />
          <BystanderVillager
            variant={1}
            x={475}
            y={bystanderY - laughBob}
            lookX={3}
            expression={crowdMocking ? "gentle" : "angry"}
            gesture={crowdMocking ? "armsOutPanic" : "handOnHeart"}
            mouthOpen={bystanderMouth}
            bodyLean={-2}
          />
          {!jalilPresent && (
            <BystanderVillager
              variant={2}
              x={615}
              y={bystanderY}
              lookX={3}
              expression="neutral"
              gesture="plead"
              bodyLean={1}
            />
          )}

          {/* Jalil Member Pushing Through Market */}
          {jalilPresent && (
            <JalilMember
              x={jalilX}
              y={jalilY}
              pose={jalilPose}
              walkPhase={jalilPose === "sideWalk" ? frame * 0.38 : 0}
              lookX={3}
              holdingStick={true}
              stickAngleDeg={
                globalSec >= jalilEnterSec + 1.8 &&
                globalSec < jalilEnterSec + 3.0
                  ? Math.sin(frame * 0.7) * 14
                  : 8
              }
              expression={
                globalSec >= seg(9).startSec && globalSec < seg(13).startSec
                  ? "angry"
                  : "neutral"
              }
              gesture={
                jalilMouth > 0.15
                  ? "waveOff"
                  : isPostRiseVow
                    ? "idle"
                    : "handOnHeart"
              }
              pointingRight={
                globalSec >= seg(9).startSec && globalSec < seg(11).endSec
              }
              mouthOpen={jalilMouth}
              bodyLean={3}
            />
          )}

          {/* Ratan (Dragged -> Slapped into Dust -> Bitter Defiant Rise) */}
          <Ratan
            variant="ragged"
            mudSmudges={true}
            mouthBlood={isPostSlapGround || isPostRiseVow}
            x={ratanX}
            y={ratanPosY}
            pose={ratanPose}
            walkPhase={ratanPose === "sideWalk" ? frame * 0.42 : 0}
            lookX={isPostRiseVow ? -3 : 3}
            expression={
              isDragged
                ? "scared"
                : isPostSlapGround
                  ? "crying"
                  : isPostRiseVow
                    ? "angry"
                    : "sad"
            }
            gesture={
              isDragged
                ? "plead"
                : isPostSlapGround
                  ? "coverFace"
                  : isPostRiseVow
                    ? "handOnHeart"
                    : "idle"
            }
            tears={
              globalSec >= seg(11).startSec && globalSec < riseStartSec
            }
            tremble={isDragged}
            sweatDrop={isDragged}
            headTilt={
              isPostSlapGround ? 12 : isPostRiseVow ? -4 + riseFollow : 0
            }
            bodyLean={
              isDragged ? -6 : isPostSlapGround ? 10 : isPostRiseVow ? 5 : 0
            }
            squashX={isPostSlapGround ? fallLandSquash.scaleX : 1}
            squashY={isPostSlapGround ? fallLandSquash.scaleY : 1}
            mouthOpen={ratanMouth}
            rimLightColor={isPostRiseVow ? "#f97316" : undefined}
            rimLightOpacity={isPostRiseVow ? 0.52 : 0}
          />

          {/* Gafur Butcher Holding Cleaver & Raising Hand to Slap */}
          <GafurButcher
            x={gafurX}
            y={gafurY}
            pose={
              isDragged && dragProg < 0.95 ? "sideWalk" : "front"
            }
            walkPhase={isDragged && dragProg < 0.95 ? frame * 0.36 : 0}
            flip={true}
            lookX={-3}
            holdingCleaver={true}
            cleaverAngleDeg={
              globalSec >= seg(15).startSec && globalSec < seg(16).startSec
                ? -48 + Math.sin(frame * 0.4) * 10
                : -26
            }
            expression={isPostRiseVow ? "neutral" : "angry"}
            gesture={
              slapAntic.phase === "windup"
                ? "waveOff"
                : isDragged
                  ? "comfortReach"
                  : gafurMouth > 0.12
                    ? "comfortReach"
                    : "idle"
            }
            bodyLean={
              slapAntic.phase === "windup" ? -10 : isDragged ? -4 : -2
            }
            squashX={slapAntic.squashX}
            squashY={slapAntic.squashY}
            mouthOpen={gafurMouth}
          />

          {/* Thrown Mud Pebbles Arcing at Ratan */}
          {showPebbles && (
            <g>
              <circle
                cx={pebble1.x}
                cy={pebble1.y}
                r={7}
                fill="#57361a"
                stroke="#0f172a"
                strokeWidth={2.4}
              />
              <circle
                cx={pebble2.x}
                cy={pebble2.y}
                r={5.5}
                fill="#78350f"
                stroke="#0f172a"
                strokeWidth={2.2}
              />
            </g>
          )}
        </svg>

        <SpeedLines
          startFrame={slapFrame}
          durationFrames={7}
          direction="left"
          color="#fef08a"
          opacity={0.78}
        />

        <DustMotes count={18} color="rgba(254, 243, 199, 0.55)" />

        {isPostRiseVow && (
          <DramaticSpotlight
            xPct={42}
            yPct={44}
            color="rgba(249, 115, 22, 0.16)"
            darkness={0.58}
          />
        )}
      </CameraShotRig>

      <OpeningTitleBanner localSec={localSec} />
      <CinematicVignette strength={isPostRiseVow ? 0.48 : 0.24} />
    </AbsoluteFill>
  );
};
