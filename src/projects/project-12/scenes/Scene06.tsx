import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  CourtyardDuskBackdrop,
  PROJECT12_AMBIENT_MAP,
  PROJECT12_COORDINATES,
  RedBriefcaseProp,
  TossedVelvetCoatProp,
} from "../components/Backdrops";
import {
  JulhasCharacter,
  KaderCharacter,
  MemberCharacter,
  MotiCharacter,
  VillagerCharacter,
  ZohraCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s6Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s6Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s6Start).toFixed(3)),
  ...extra,
});

// Key timed SFX & action beats (local seconds & frames)
const CANE_TAP_SEC = Number(
  (seg(84).startSec + 1.6 - SCENE_TIMES.s6Start).toFixed(3)
); // ~15.51s (567.52s global)
const CANE_TAP_FRAME = Math.round(CANE_TAP_SEC * FPS);

const GAMCHA_DROP_SEC = Number(
  (seg(86).startSec + 2.4 - SCENE_TIMES.s6Start).toFixed(3)
); // ~28.75s (580.76s global)

const JACKET_RIP_SEC = Number(
  (seg(88).startSec + 2.2 - SCENE_TIMES.s6Start).toFixed(3)
); // ~41.68s (593.69s global)
const JACKET_RIP_FRAME = Math.round(JACKET_RIP_SEC * FPS);

const KNEEL_START_SEC = Number(
  (seg(89).startSec - SCENE_TIMES.s6Start).toFixed(3)
); // ~47.91s
const KNEEL_IMPACT_SEC = Number(
  (seg(89).startSec + 2.1 - SCENE_TIMES.s6Start).toFixed(3)
); // ~50.01s
const KNEEL_IMPACT_FRAME = Math.round(KNEEL_IMPACT_SEC * FPS);

const LIFT_START_SEC = Number(
  (seg(96).startSec + 0.5 - SCENE_TIMES.s6Start).toFixed(3)
); // ~103.10s
const RISE_UP_SEC = Number(
  (seg(96).startSec + 4.4 - SCENE_TIMES.s6Start).toFixed(3)
); // ~107.00s
const RISE_UP_FRAME = Math.round(RISE_UP_SEC * FPS);

// Actor X anchors (180-degree eyeline: left group looks right, right group looks left)
const VILLAGER_L_X = 275;
const ZOHRA_X = 395;
const MOTI_X = 690;
const BRIEFCASE_X = 900; // right beside hurricane lantern (960) under warm pool
const JULHAS_START_X = 1095;
const JULHAS_KNEEL_X = 795; // 105px from Moti (690) — real physical contact at Moti's feet
const COAT_LAND_X = 1215;
const KADER_X = 1275;
const MEMBER_X = 1445;
const VILLAGER_R_X = 1615;

// All 29 shots of Scene 6 (S146..S174)
const SCENE6_SHOTS: CameraShot[] = [
  // seg 82: Dim hurricane glow, fading smoke, villagers stifling laughs
  s6Shot("S146", { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 495 }),
  s6Shot("S147", { fromZoom: 1.54, toZoom: 1.66, focusX: 840, focusY: 595 }),
  // seg 83: Zohra mocking the "British Bank alarm briefcase"
  s6Shot("S148", { fromZoom: 1.85, toZoom: 1.96, focusX: 395, focusY: 445 }),
  s6Shot("S149", { fromZoom: 1.46, toZoom: 1.56, focusX: 460, focusY: 470 }),
  // seg 84: Member trembling in anger taps his cane sharply
  s6Shot("S150", {
    fromZoom: 1.52,
    toZoom: 1.66,
    focusX: 1410,
    focusY: 465,
    handheldIntensity: 0.6,
    shakeEvents: [
      { startFrame: CANE_TAP_FRAME, durationFrames: 9, intensity: 7.5 },
    ],
  }),
  // seg 85: Member confronting Moti about patched lungis & soap
  s6Shot("S151", { fromZoom: 1.88, toZoom: 1.98, focusX: 1445, focusY: 430 }),
  s6Shot("S152", { fromZoom: 1.38, toZoom: 1.48, focusX: 1110, focusY: 505 }),
  // seg 86: Moti frozen in shame, gamcha slips, tears well up
  s6Shot("S153", { fromZoom: 1.88, toZoom: 1.98, focusX: 690, focusY: 430 }),
  s6Shot("S154", { fromZoom: 1.46, toZoom: 1.56, focusX: 885, focusY: 470 }),
  // seg 87: Moti heart-broken ("আমার সারা জীবনের মান-সম্মান...")
  s6Shot("S155", { fromZoom: 1.9, toZoom: 2.02, focusX: 690, focusY: 432 }),
  s6Shot("S156", { fromZoom: 1.85, toZoom: 1.95, focusX: 1095, focusY: 435 }),
  // seg 88: Julhas breaks down & rips off velvet coat -> torn sando genji
  s6Shot("S157", {
    fromZoom: 1.36,
    toZoom: 1.48,
    focusX: 1110,
    focusY: 485,
    handheldIntensity: 0.55,
    shakeEvents: [
      { startFrame: JACKET_RIP_FRAME, durationFrames: 8, intensity: 6.5 },
    ],
  }),
  s6Shot("S158", { fromZoom: 1.76, toZoom: 1.88, focusX: 1095, focusY: 455 }),
  // seg 89: Julhas steps in and drops to his knees clasping Moti's feet
  s6Shot("S159", { fromZoom: 1.48, toZoom: 1.58, focusX: 840, focusY: 505 }),
  s6Shot("S160", {
    fromZoom: 1.66,
    toZoom: 1.78,
    focusX: 765,
    focusY: 525,
    shakeEvents: [
      { startFrame: KNEEL_IMPACT_FRAME, durationFrames: 7, intensity: 4.5 },
    ],
  }),
  // seg 90: Julhas weeping, confessing 14 hours underground dishwashing
  s6Shot("S161", { fromZoom: 1.92, toZoom: 2.04, focusX: 795, focusY: 482 }),
  s6Shot("S162", { fromZoom: 1.54, toZoom: 1.64, focusX: 760, focusY: 475 }),
  // seg 91: Moti stunned ("চৌদ্দ ঘণ্টা বাসন মাজস?!")
  s6Shot("S163", { fromZoom: 1.88, toZoom: 2.0, focusX: 690, focusY: 432 }),
  s6Shot("S164", { fromZoom: 1.42, toZoom: 1.5, focusX: 1020, focusY: 475 }),
  // seg 92: Julhas confessing borrowed coat to protect Moti's pride
  s6Shot("S165", { fromZoom: 1.92, toZoom: 2.05, focusX: 795, focusY: 484 }),
  s6Shot("S166", { fromZoom: 1.88, toZoom: 2.0, focusX: 690, focusY: 435 }),
  // seg 93: Courtyard falls silent; Zohra's expression softens
  s6Shot("S167", { fromZoom: 1.08, toZoom: 1.16, focusX: 960, focusY: 485 }),
  s6Shot("S168", { fromZoom: 1.65, toZoom: 1.76, focusX: 395, focusY: 455 }),
  // seg 94: Kader defends Julhas's honest hard work
  s6Shot("S169", { fromZoom: 1.76, toZoom: 1.86, focusX: 1275, focusY: 445 }),
  s6Shot("S170", { fromZoom: 1.44, toZoom: 1.54, focusX: 1340, focusY: 465 }),
  // seg 95: Member acknowledges honest sweat
  s6Shot("S171", { fromZoom: 1.84, toZoom: 1.94, focusX: 1445, focusY: 440 }),
  s6Shot("S172", { fromZoom: 1.38, toZoom: 1.46, focusX: 1060, focusY: 480 }),
  // seg 96: Moti reaches down gently & lifts Julhas ("উঠ বাজান...")
  s6Shot("S173", { fromZoom: 1.74, toZoom: 1.86, focusX: 748, focusY: 478 }),
  s6Shot("S174", { fromZoom: 1.58, toZoom: 1.34, focusX: 780, focusY: 475 }),
];

function getActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

const SlippedGamchaProp: React.FC<{ x: number; y: number; rotation?: number }> = ({
  x,
  y,
  rotation = 0,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation})`}>
    <ellipse cx={0} cy={7} rx={36} ry={7} fill="rgba(2, 6, 23, 0.35)" />
    <path
      d="M -34 2 C -20 -8, 6 -4, 34 4 L 28 12 C 4 8, -18 10, -36 9 Z"
      fill="#b91c1c"
      stroke="#0f172a"
      strokeWidth={2.8}
      strokeLinejoin="round"
    />
    <line x1={-22} y1={3} x2={-16} y2={9} stroke="#fde68a" strokeWidth={2.5} />
    <line x1={12} y1={3} x2={18} y2={10} stroke="#fde68a" strokeWidth={2.5} />
  </g>
);

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;
  const currentZoom = getActiveZoom(SCENE6_SHOTS, localSec);

  const motiMouth = getCharacterMouth("moti", globalSec);
  const julhasMouth = getCharacterMouth("julhas", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);
  const zohraMouth = getCharacterMouth("zohra", globalSec);
  const memberMouth = getCharacterMouth("member", globalSec);

  const villagerLY = groundYFor("bystander", PROJECT12_COORDINATES.groundY);
  const zohraY = groundYFor("zohra", PROJECT12_COORDINATES.groundY);
  const motiY = groundYFor("moti", PROJECT12_COORDINATES.groundY);
  const julhasY = groundYFor("julhas", PROJECT12_COORDINATES.groundY);
  const kaderY = groundYFor("kader", PROJECT12_COORDINATES.groundY);
  const memberY = groundYFor("member", PROJECT12_COORDINATES.groundY);
  const villagerRY = groundYFor("bystander", PROJECT12_COORDINATES.groundY);

  // Mutually exclusive costume phase at sfx-jacket-rip-toss (593.69s global)
  const isTornSandoPhase = localSec >= JACKET_RIP_SEC;

  // Parabolic arc for TossedVelvetCoatProp flying onto the dirt at y = 695
  const coatFlightT = interpolate(
    localSec,
    [JACKET_RIP_SEC, JACKET_RIP_SEC + 0.68],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const coatPos = computeArcPosition(
    coatFlightT,
    { x: JULHAS_START_X, y: 545 },
    { x: COAT_LAND_X, y: PROJECT12_COORDINATES.groundY },
    145
  );
  const coatRot = interpolate(coatFlightT, [0, 1], [-18, 6]);
  const coatSettleFrame = Math.round((JACKET_RIP_SEC + 0.68) * FPS);
  const coatSquash = computeSquashStretch(frame, coatSettleFrame, FPS, 0.14);

  // Moti's shoulder gamcha slips off onto the yard dirt during seg 86
  const isGamchaDropped = localSec >= GAMCHA_DROP_SEC;
  const gamchaFlightT = interpolate(
    localSec,
    [GAMCHA_DROP_SEC, GAMCHA_DROP_SEC + 0.45],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const gamchaPos = computeArcPosition(
    gamchaFlightT,
    { x: MOTI_X - 18, y: 525 },
    { x: MOTI_X - 58, y: PROJECT12_COORDINATES.groundY },
    28
  );

  // Member cane tap anticipation + squash + follow-through
  const memberAntic = computeAnticipation(frame, CANE_TAP_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.1,
  });
  const memberSquash = computeSquashStretch(frame, CANE_TAP_FRAME, FPS, 0.12);
  const memberFollow = computeFollowThrough(frame, CANE_TAP_FRAME, FPS, {
    amplitude: 5,
  });

  // Julhas jacket-rip anticipation + squash + follow-through
  const ripAntic = computeAnticipation(frame, JACKET_RIP_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.12,
  });
  const ripSquash = computeSquashStretch(frame, JACKET_RIP_FRAME, FPS, 0.15);
  const ripFollow = computeFollowThrough(frame, JACKET_RIP_FRAME, FPS, {
    amplitude: 6,
  });

  // Julhas walks to Moti's feet (1095 -> 795) and drops to kneel at KNEEL_IMPACT_SEC
  const isWalkingToFeet =
    localSec >= KNEEL_START_SEC && localSec < KNEEL_IMPACT_SEC;
  const isKneeling =
    localSec >= KNEEL_IMPACT_SEC && localSec < RISE_UP_SEC;
  const isRisenComfort = localSec >= RISE_UP_SEC;

  const julhasX =
    localSec < KNEEL_START_SEC
      ? JULHAS_START_X
      : localSec < KNEEL_IMPACT_SEC
        ? interpolate(
            localSec,
            [KNEEL_START_SEC, KNEEL_IMPACT_SEC],
            [JULHAS_START_X, JULHAS_KNEEL_X],
            {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }
          )
        : isRisenComfort
          ? JULHAS_KNEEL_X + 20 // ~125px from Moti (690) when standing in comfort reach
          : JULHAS_KNEEL_X;

  const julhasWalkPhase = isWalkingToFeet
    ? (localSec - KNEEL_START_SEC) * 7.2
    : 0;

  // Kneel drop anticipation + heavy impact squash
  const kneelAntic = computeAnticipation(frame, KNEEL_IMPACT_FRAME, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const kneelSquash = computeSquashStretch(frame, KNEEL_IMPACT_FRAME, FPS, 0.18);
  const riseSquash = computeSquashStretch(frame, RISE_UP_FRAME, FPS, 0.12);
  const riseFollow = computeFollowThrough(frame, RISE_UP_FRAME, FPS, {
    amplitude: 4.5,
  });

  const julhasSquashX =
    localSec < KNEEL_START_SEC
      ? ripAntic.squashX * ripSquash.scaleX
      : isWalkingToFeet
        ? kneelAntic.squashX
        : isKneeling
          ? kneelSquash.scaleX
          : riseSquash.scaleX;

  const julhasSquashY =
    localSec < KNEEL_START_SEC
      ? ripAntic.squashY * ripSquash.scaleY
      : isWalkingToFeet
        ? kneelAntic.squashY
        : isKneeling
          ? kneelSquash.scaleY
          : riseSquash.scaleY;

  const julhasFollow =
    localSec < KNEEL_START_SEC
      ? ripFollow
      : isRisenComfort
        ? riseFollow
        : 0;

  // Story emotion progression
  const isMockingBeat = localSec < 14.0;
  const isMemberAngryBeat = localSec >= 13.8 && localSec < 26.2;
  const isMotiShamedBeat = localSec >= 26.2 && localSec < 39.3;
  const isCourtyardSoftened = localSec >= 79.0;
  const isMotiSoftening = localSec >= LIFT_START_SEC;

  const spotlightX =
    localSec >= 14 && localSec < 26
      ? 68
      : localSec >= 47
        ? 42
        : 48;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE6_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Locked dusk/night courtyard continuity from Scene 5 */}
          <CourtyardDuskBackdrop phase="aftermath" />

          {/* Night ambient fireflies & moths (auto-suppressed on tight close-ups) */}
          <AmbientSceneLayer
            {...PROJECT12_AMBIENT_MAP.scene6}
            scatterAtFrames={[CANE_TAP_FRAME, JACKET_RIP_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Spilled red briefcase with patched lungis, soap, salt & yellow dishwashing gloves */}
          <RedBriefcaseProp
            x={BRIEFCASE_X}
            y={PROJECT12_COORDINATES.groundY}
            scale={0.86}
            state="spilledOpen"
          />

          {/* Moti's slipped shoulder gamcha lying on dirt after seg 86 */}
          {isGamchaDropped && (
            <SlippedGamchaProp
              x={gamchaPos.x}
              y={gamchaPos.y}
              rotation={gamchaFlightT < 1 ? -16 * (1 - gamchaFlightT) : -8}
            />
          )}

          {/* Left Group (looking right toward center, 180-deg eyeline) */}
          <VillagerCharacter
            x={VILLAGER_L_X}
            y={villagerLY}
            variant={2}
            lookX={3}
            rimLightColor="#93c5fd"
            rimLightOpacity={0.3}
            expression={
              isMockingBeat
                ? "relieved"
                : isCourtyardSoftened
                  ? "gentle"
                  : "sad"
            }
            gesture={
              isMockingBeat
                ? "coverFace"
                : isCourtyardSoftened && localSec < 85.0
                  ? "handOnHeart"
                  : "idle"
            }
            headTilt={isMockingBeat ? -4 : 4}
            bodyLean={isMockingBeat ? 3 : 0}
          />

          <ZohraCharacter
            x={ZOHRA_X}
            y={zohraY}
            lookX={3}
            chewingPaan={localSec < 64}
            rimLightColor="#93c5fd"
            rimLightOpacity={0.32}
            expression={
              isMockingBeat
                ? "creepy"
                : isCourtyardSoftened
                  ? "gentle"
                  : "neutral"
            }
            gesture={
              isMockingBeat
                ? "waveOff"
                : isCourtyardSoftened
                  ? "handOnHeart"
                  : "idle"
            }
            headTilt={isMockingBeat ? -5 : isCourtyardSoftened ? 6 : 2}
            bodyLean={isMockingBeat ? 4 : 1}
            mouthOpen={zohraMouth}
          />

          <MotiCharacter
            x={MOTI_X}
            y={motiY}
            withShawl={false}
            withShoulderGamcha={!isGamchaDropped}
            lookX={3}
            rimLightColor="#93c5fd"
            rimLightOpacity={0.32}
            expression={
              isMotiSoftening
                ? "gentle"
                : localSec >= 63.98 && localSec < 69.67
                  ? "sad"
                  : isMotiShamedBeat || localSec >= 39.3
                    ? localSec >= 74 && localSec < 79
                      ? "crying"
                      : "ashamed"
                    : "shocked"
            }
            gesture={
              isMotiSoftening
                ? "comfortReach"
                : localSec >= 32.26 && localSec < 39.3
                  ? "handOnHeart"
                  : localSec >= 74 && localSec < 102
                    ? "handOnHeart"
                    : "idle"
            }
            headTilt={
              isMotiSoftening
                ? 7
                : isMotiShamedBeat
                  ? 13
                  : localSec >= 39.3
                    ? 9
                    : 4
            }
            bodyLean={isMotiSoftening ? 7 : localSec >= 26.2 ? 3 : 0}
            tears={localSec >= 27.5}
            tremble={localSec >= 26.2 && localSec < 36.5}
            mouthOpen={motiMouth}
          />

          {/* Julhas: Mutually exclusive londonSuit -> sandoTorn transition at sfx-jacket-rip-toss */}
          {!isTornSandoPhase ? (
            <JulhasCharacter
              x={JULHAS_START_X}
              y={julhasY}
              variant="londonSuit"
              flip={true}
              lookX={3}
              rimLightColor="#93c5fd"
              rimLightOpacity={0.32}
              expression={localSec >= 35.7 ? "crying" : "ashamed"}
              gesture={
                localSec >= 39.3
                  ? "armsOutPanic"
                  : localSec >= 26.2
                    ? "coverFace"
                    : "idle"
              }
              headTilt={localSec >= 39.3 ? -4 : 11}
              bodyLean={localSec >= 39.3 ? -4 : 4}
              squashX={ripAntic.squashX}
              squashY={ripAntic.squashY}
              sweatDrop={localSec < 39.3}
              tremble={localSec >= 35.7}
              mouthOpen={julhasMouth}
            />
          ) : (
            <JulhasCharacter
              x={julhasX}
              y={julhasY}
              variant="sandoTorn"
              flip={true}
              lookX={3}
              rimLightColor="#93c5fd"
              rimLightOpacity={0.34}
              pose={
                isWalkingToFeet
                  ? "sideWalk"
                  : isKneeling
                    ? "kneel"
                    : "front"
              }
              walkPhase={julhasWalkPhase}
              expression={isRisenComfort ? "relieved" : "crying"}
              gesture={
                isRisenComfort
                  ? "handOnHeart"
                  : isKneeling
                    ? localSec >= 69.67 && localSec < 79.0
                      ? "plead"
                      : "hugRight"
                    : "armsOutPanic"
              }
              headTilt={
                isRisenComfort ? 4 : isKneeling ? -6 : 6
              }
              bodyLean={
                isRisenComfort ? 4 : isKneeling ? 5 : 2
              }
              squashX={julhasSquashX}
              squashY={julhasSquashY}
              followThroughLag={julhasFollow}
              tears={!isRisenComfort}
              tremble={isKneeling && localSec < 84}
              mouthOpen={julhasMouth}
            />
          )}

          {/* Tossed velvet coat flying in parabolic arc onto yard dirt (y = 695) */}
          {isTornSandoPhase && (
            <g
              transform={`translate(${coatPos.x}, ${coatPos.y}) scale(${coatSquash.scaleX}, ${coatSquash.scaleY}) translate(${-coatPos.x}, ${-coatPos.y})`}
            >
              <TossedVelvetCoatProp
                x={coatPos.x}
                y={coatPos.y}
                scale={0.95}
                rotation={coatRot}
              />
            </g>
          )}

          {/* Right Group (looking left toward Moti & Julhas, 180-deg eyeline) */}
          <KaderCharacter
            x={KADER_X}
            y={kaderY}
            flip={true}
            lookX={3}
            rimLightColor="#93c5fd"
            rimLightOpacity={0.3}
            expression={
              localSec >= 84.5 ? "gentle" : isMockingBeat ? "neutral" : "sad"
            }
            gesture={
              localSec >= 85.1 && localSec < 94.5
                ? "plead"
                : localSec >= 94.5
                  ? "handOnHeart"
                  : "idle"
            }
            headTilt={localSec >= 85.1 && localSec < 94.5 ? -3 : 3}
            bodyLean={localSec >= 85.1 && localSec < 94.5 ? 4 : 0}
            mouthOpen={kaderMouth}
          />

          <MemberCharacter
            x={MEMBER_X}
            y={memberY}
            withCane={true}
            flip={true}
            lookX={3}
            rimLightColor="#93c5fd"
            rimLightOpacity={0.32}
            expression={
              isMemberAngryBeat
                ? "angry"
                : localSec >= 94.4
                  ? "gentle"
                  : "neutral"
            }
            gesture="idle"
            tremble={isMemberAngryBeat}
            headTilt={
              localSec >= 94.4 ? 5 : isMemberAngryBeat ? -4 : 0
            }
            bodyLean={isMemberAngryBeat ? 5 : 1}
            squashX={memberAntic.squashX * memberSquash.scaleX}
            squashY={memberAntic.squashY * memberSquash.scaleY}
            followThroughLag={memberFollow}
            mouthOpen={memberMouth}
          />

          <VillagerCharacter
            x={VILLAGER_R_X}
            y={villagerRY}
            variant={0}
            flip={true}
            lookX={3}
            rimLightColor="#93c5fd"
            rimLightOpacity={0.28}
            expression={
              isMockingBeat
                ? "relieved"
                : isCourtyardSoftened
                  ? "gentle"
                  : "sad"
            }
            gesture={
              isMockingBeat
                ? "handOnHeart"
                : isCourtyardSoftened
                  ? "idle"
                  : "armsOutPanic"
            }
            headTilt={isMockingBeat ? -3 : 4}
          />
        </svg>

        {/* Subtle emotional speed-lines burst when Julhas rips off his fake velvet coat */}
        <SpeedLines
          startFrame={JACKET_RIP_FRAME}
          durationFrames={5}
          direction="radial"
          color="#bae6fd"
          opacity={0.55}
        />

        <DustMotes count={18} color="#fde68a" />
        <DramaticSpotlight
          xPct={spotlightX}
          yPct={48}
          color="rgba(253, 224, 71, 0.16)"
          darkness={0.48}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.56} />
    </AbsoluteFill>
  );
};
