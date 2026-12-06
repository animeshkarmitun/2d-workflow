import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer, Fireflies } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  ChutuCharacter,
  FairVisitorCharacter,
  KarimCharacter,
  MotiCharacter,
  groundYFor,
} from "../components/Cast";
import {
  BoishakhiMelaBackdrop,
  PROJECT7_COORDINATES,
  SCENE_AMBIENT_MAP,
} from "../components/Backdrops";
import { KhomaKolosh, RasgullaPlate } from "../components/Props";
import {
  END_CARD_TEXT,
  FPS,
  PLAQUE_TEXT,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s7Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) =>
  Math.max(0, Math.round((gSec - SCENE_START) * FPS));

const GROUND_Y = PROJECT7_COORDINATES.groundY;
const PEDESTAL_POS = PROJECT7_COORDINATES.pedestalPos;
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const SCENE07_SHOTS: CameraShot[] = [
  // S106: Festive wide establishing of Boishakhi Mela, Ferris wheel & Khoma Kolosh
  {
    startSec: toLocalSec(SHOT_TIMES.S106.startSec),
    endSec: toLocalSec(SHOT_TIMES.S106.endSec),
    fromZoom: 1.02,
    toZoom: 1.12,
    focusX: 960,
    focusY: 465,
  },
  // S107: Medium push onto gleaming Khoma Kolosh on crimson-draped pedestal
  {
    startSec: toLocalSec(SHOT_TIMES.S107.startSec),
    endSec: toLocalSec(SHOT_TIMES.S107.endSec),
    fromZoom: 1.42,
    toZoom: 1.56,
    focusX: 960,
    focusY: 515,
  },
  // S108: Fair crowd admiring and clapping at the mosaic pitcher
  {
    startSec: toLocalSec(SHOT_TIMES.S108.startSec),
    endSec: toLocalSec(SHOT_TIMES.S108.endSec),
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 700,
    focusY: 485,
  },
  // S109: Plaque insert close-up ("ভুল স্বীকারের খাঁটি মাটি দিয়ে তৈরি")
  {
    startSec: toLocalSec(SHOT_TIMES.S109.startSec),
    endSec: toLocalSec(SHOT_TIMES.S109.endSec),
    fromZoom: 1.88,
    toZoom: 1.98,
    focusX: 1085,
    focusY: 605,
  },
  // S110: Karim proudly explaining the story to fair visitors
  {
    startSec: toLocalSec(SHOT_TIMES.S110.startSec),
    endSec: toLocalSec(SHOT_TIMES.S110.endSec),
    fromZoom: 1.56,
    toZoom: 1.66,
    focusX: 650,
    focusY: 475,
  },
  // S111: Moti & Chutu beside stall enjoying RasgullaPlate with nostalgic gratitude
  {
    startSec: toLocalSec(SHOT_TIMES.S111.startSec),
    endSec: toLocalSec(SHOT_TIMES.S111.endSec),
    fromZoom: 1.54,
    toZoom: 1.64,
    focusX: 1320,
    focusY: 480,
  },
  // S112: Tight close-up on Chutu ("সেদিন যদি ময়না বুড়ির বুদ্ধিতে মিথ্যা কইতাম...")
  {
    startSec: toLocalSec(SHOT_TIMES.S112.startSec),
    endSec: toLocalSec(SHOT_TIMES.S112.endSec),
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 1385,
    focusY: 458,
  },
  // S113: Two-shot Moti listening warmly beside Chutu
  {
    startSec: toLocalSec(SHOT_TIMES.S113.startSec),
    endSec: toLocalSec(SHOT_TIMES.S113.endSec),
    fromZoom: 1.52,
    toZoom: 1.6,
    focusX: 1320,
    focusY: 475,
  },
  // S114: Core Moral Climax — Moti steps close with hand on Chutu's shoulder (~130px)
  {
    startSec: toLocalSec(SHOT_TIMES.S114.startSec),
    endSec: toLocalSec(SHOT_TIMES.S114.endSec),
    fromZoom: 1.56,
    toZoom: 1.66,
    focusX: 1320,
    focusY: 472,
  },
  // S115: Tight emotional close-up on Moti ("অকপটে নিজের ভুল স্বীকার কইরা মাথা নত করে...")
  {
    startSec: toLocalSec(SHOT_TIMES.S115.startSec),
    endSec: toLocalSec(SHOT_TIMES.S115.endSec),
    fromZoom: 1.88,
    toZoom: 1.96,
    focusX: 1255,
    focusY: 452,
  },
  // S116: Tight reaction close-up on Chutu tearing up with pride
  {
    startSec: toLocalSec(SHOT_TIMES.S116.startSec),
    endSec: toLocalSec(SHOT_TIMES.S116.endSec),
    fromZoom: 1.86,
    toZoom: 1.95,
    focusX: 1385,
    focusY: 458,
  },
  // S117: Golden two-shot moral climax ("ভুল স্বীকার কোনো দুর্বলতা না...")
  {
    startSec: toLocalSec(SHOT_TIMES.S117.startSec),
    endSec: toLocalSec(SHOT_TIMES.S117.endSec),
    fromZoom: 1.6,
    toZoom: 1.72,
    focusX: 1320,
    focusY: 468,
  },
  // S118: Chutu kneels touching Moti's feet in পায়ে হাত দিয়ে সালাম
  {
    startSec: toLocalSec(SHOT_TIMES.S118.startSec),
    endSec: toLocalSec(SHOT_TIMES.S118.endSec),
    fromZoom: 1.58,
    toZoom: 1.68,
    focusX: 1265,
    focusY: 495,
  },
  // S119: Loving closing embrace (Moti x=1225, Chutu x=1327 — 102px contact!)
  {
    startSec: toLocalSec(SHOT_TIMES.S119.startSec),
    endSec: toLocalSec(SHOT_TIMES.S119.endSec),
    fromZoom: 1.66,
    toZoom: 1.76,
    focusX: 1276,
    focusY: 468,
  },
  // S120: Happy Chutu enjoying Rasgulla ("আহা-হা! মামার হাতের জাদু আর রসগোল্লা...")
  {
    startSec: toLocalSec(SHOT_TIMES.S120.startSec),
    endSec: toLocalSec(SHOT_TIMES.S120.endSec),
    fromZoom: 1.54,
    toZoom: 1.64,
    focusX: 1290,
    focusY: 472,
  },
  // S121: Cheerful laughter beside Moti's stall
  {
    startSec: toLocalSec(SHOT_TIMES.S121.startSec),
    endSec: toLocalSec(SHOT_TIMES.S121.endSec),
    fromZoom: 1.48,
    toZoom: 1.56,
    focusX: 1280,
    focusY: 475,
  },
  // S122: Moti chuckles about measuring Chutu's new tin roof
  {
    startSec: toLocalSec(SHOT_TIMES.S122.startSec),
    endSec: toLocalSec(SHOT_TIMES.S122.endSec),
    fromZoom: 1.42,
    toZoom: 1.32,
    focusX: 1250,
    focusY: 478,
  },
  // S123: Crimson sunset camera pullback across whole fair & sparkling Khoma Kolosh
  {
    startSec: toLocalSec(SHOT_TIMES.S123.startSec),
    endSec: toLocalSec(SHOT_TIMES.S123.endSec),
    fromZoom: 1.32,
    toZoom: 1.0,
    focusX: 960,
    focusY: 485,
  },
];

function computeActiveZoom(sec: number): number {
  const active =
    SCENE07_SHOTS.find((s) => sec >= s.startSec && sec < s.endSec) ??
    SCENE07_SHOTS[SCENE07_SHOTS.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const isEndCard = globalSec >= SHOT_TIMES.S124.startSec;

  // Mutually exclusive End Card rendering (S124, after final caption ends)
  if (isEndCard) {
    const endFrame = Math.max(0, frame - toLocalFrame(SHOT_TIMES.S124.startSec));
    const cardPop = spring({
      frame: endFrame,
      fps: FPS,
      config: CARTOON_SPRINGS.popIn,
    });
    const subtitleReveal = spring({
      frame: Math.max(0, endFrame - 8),
      fps: FPS,
      config: CARTOON_SPRINGS.gentleEmotion,
    });
    const moralReveal = spring({
      frame: Math.max(0, endFrame - 16),
      fps: FPS,
      config: CARTOON_SPRINGS.gentleEmotion,
    });
    const badgeReveal = spring({
      frame: Math.max(0, endFrame - 28),
      fps: FPS,
      config: CARTOON_SPRINGS.popIn,
    });

    return (
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 38%, #7c2d12 0%, #451a03 52%, #1e1b4b 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT_STACK,
          overflow: "hidden",
        }}
      >
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <Fireflies
            count={20}
            area={{ x: 140, y: 110, w: 1640, h: 760 }}
            color="#fde047"
            opacity={0.78}
          />
        </svg>
        <DustMotes count={26} color="#fef08a" />

        <div
          style={{
            position: "relative",
            zIndex: 10,
            maxWidth: 1320,
            marginBottom: 40,
            padding: "56px 84px",
            borderRadius: 32,
            backgroundColor: "rgba(15, 23, 42, 0.84)",
            border: "5px solid #fbbf24",
            boxShadow: "0 24px 64px rgba(2, 6, 23, 0.72)",
            textAlign: "center",
            transform: `scale(${0.84 + cardPop * 0.16})`,
            opacity: Math.min(1, cardPop * 1.4),
          }}
        >
          <div
            style={{
              fontSize: 80,
              fontWeight: 700,
              color: "#fde047",
              letterSpacing: "0.02em",
              textShadow: "0 4px 18px rgba(2, 6, 23, 0.85)",
              marginBottom: 8,
            }}
          >
            {STORY_TITLE}
          </div>

          <div
            style={{
              fontSize: 32,
              fontWeight: 600,
              color: "#fdba74",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              opacity: subtitleReveal,
              transform: `translateY(${(1 - subtitleReveal) * 10}px)`,
              marginBottom: 26,
            }}
          >
            {STORY_SUBTITLE}
          </div>

          <div
            style={{
              width: 360,
              height: 4,
              margin: "0 auto 28px auto",
              borderRadius: 4,
              background:
                "linear-gradient(90deg, transparent, #fbbf24, transparent)",
            }}
          />

          <div
            style={{
              fontSize: 40,
              fontWeight: 600,
              color: "#fef9c3",
              lineHeight: 1.46,
              opacity: moralReveal,
              transform: `translateY(${(1 - moralReveal) * 16}px)`,
              marginBottom: 38,
            }}
          >
            {END_CARD_TEXT}
          </div>

          <div
            style={{
              display: "inline-block",
              padding: "12px 46px",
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

  const activeZoom = computeActiveZoom(localSec);
  const motiMouth = getCharacterMouth("moti", globalSec);
  const chutuMouth = getCharacterMouth("chutu", globalSec);
  const karimMouth = getCharacterMouth("karim", globalSec);

  const motiY = groundYFor("moti", GROUND_Y);
  const chutuY = groundYFor("chutu", GROUND_Y);
  const karimY = groundYFor("karim", GROUND_Y);
  const visitorY = groundYFor("visitor", GROUND_Y);
  const fairChildY = Math.round(GROUND_Y - 182 * 0.72);

  // Mutually exclusive story beats in Scene 7
  const isCrowdIntro = globalSec < SHOT_TIMES.S111.startSec;
  const isNostalgiaTalk =
    globalSec >= SHOT_TIMES.S111.startSec &&
    globalSec < SHOT_TIMES.S114.startSec;
  const isMoralClimax =
    globalSec >= SHOT_TIMES.S114.startSec &&
    globalSec < SHOT_TIMES.S118.startSec;
  const isFeetSalam =
    globalSec >= SHOT_TIMES.S118.startSec &&
    globalSec < SHOT_TIMES.S119.startSec;
  const isClosingHug =
    globalSec >= SHOT_TIMES.S119.startSec &&
    globalSec < SHOT_TIMES.S120.startSec;
  const isJoyOutro = globalSec >= SHOT_TIMES.S120.startSec;

  const isCrowdClapping =
    globalSec >= SHOT_TIMES.S108.startSec &&
    globalSec < SHOT_TIMES.S111.startSec;
  const crowdClapBob = isCrowdClapping
    ? Math.abs(Math.sin(frame * 0.45)) * 5
    : 0;

  const embraceFollowThrough = computeFollowThrough(
    frame,
    toLocalFrame(SHOT_TIMES.S119.startSec),
    FPS,
    { delayFrames: 2, amplitude: 5 }
  );
  const salamKneelFrame = toLocalFrame(SHOT_TIMES.S118.startSec) + 4;
  const salamAntic = computeAnticipation(frame, salamKneelFrame, FPS, {
    windupFrames: 4,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const salamSquash = computeSquashStretch(frame, salamKneelFrame + 3, FPS, 0.14);
  const salamFollow = computeFollowThrough(frame, salamKneelFrame + 3, FPS, {
    delayFrames: 2,
    amplitude: 6,
  });
  const joyBounce =
    globalSec >= SHOT_TIMES.S120.startSec &&
    globalSec < SHOT_TIMES.S122.startSec
      ? Math.abs(Math.sin(frame * 0.42)) * 8
      : 0;
  const rasgullaSquash = computeSquashStretch(
    frame,
    toLocalFrame(SHOT_TIMES.S120.startSec) + 2,
    FPS,
    0.1
  );

  const outroCurtain =
    globalSec >= SHOT_TIMES.S123.endSec - 0.5
      ? interpolate(
          globalSec,
          [SHOT_TIMES.S123.endSec - 0.5, SHOT_TIMES.S123.endSec],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE07_SHOTS} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <BoishakhiMelaBackdrop />

          <AmbientSceneLayer
            {...SCENE_AMBIENT_MAP.Scene7_BoishakhiMela}
            mood="hopeful"
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Hero Mosaic Pitcher on Center Pedestal + Wooden Plaque */}
          <KhomaKolosh
            x={PEDESTAL_POS.x}
            y={PEDESTAL_POS.y}
            showPedestal={true}
            showPlaque={true}
            plaqueText={PLAQUE_TEXT}
            sparkle={true}
          />

          {/* Celebration Rasgulla Plate on Right Display Counter (y=620, well above y=780) */}
          <RasgullaPlate x={1320} y={620} scale={0.95} />

          {/* Fair Crowd Visitors (consistent across Scene 7, clear of center pedestal & plaque) */}
          <FairVisitorCharacter
            variant="cityBabu"
            x={395}
            y={visitorY - crowdClapBob * 0.6}
            lookX={3}
            expression="relieved"
            gesture={isCrowdClapping ? "handOnHeart" : "comfortReach"}
            bodyLean={2}
            rimLightColor="#fb923c"
            rimLightOpacity={0.32}
          />
          <FairVisitorCharacter
            variant="villageWoman"
            x={525}
            y={visitorY}
            lookX={3}
            expression="gentle"
            gesture={isCrowdClapping ? "plead" : "idle"}
            bodyLean={-1}
            rimLightColor="#fb923c"
            rimLightOpacity={0.32}
          />
          <FairVisitorCharacter
            variant="fairChild"
            x={805}
            y={fairChildY - crowdClapBob}
            lookX={3}
            expression="relieved"
            gesture={isCrowdClapping ? "waveOff" : "handOnHeart"}
            headTilt={-4}
            bodyLean={3}
            rimLightColor="#fb923c"
            rimLightOpacity={0.34}
          />
          <FairVisitorCharacter
            variant="villageYouth"
            x={1520}
            y={visitorY - crowdClapBob * 0.5}
            lookX={-3}
            expression="gentle"
            gesture={isCrowdClapping ? "reachLeft" : "idle"}
            bodyLean={-3}
            rimLightColor="#fb923c"
            rimLightOpacity={0.32}
          />

          {/* Karim Mahajan proudly explaining the story of Khoma Kolosh */}
          <KarimCharacter
            x={680}
            y={karimY}
            lookX={3}
            expression={isCrowdIntro ? "relieved" : "gentle"}
            gesture={
              globalSec >= SHOT_TIMES.S110.startSec &&
              globalSec < SHOT_TIMES.S111.startSec
                ? "comfortReach"
                : "handOnHeart"
            }
            bodyLean={3}
            mouthOpen={karimMouth}
            rimLightColor="#fb923c"
            rimLightOpacity={0.34}
          />

          {/* Phase 1 (S106–S110): Moti & Chutu admiring their work from right of pedestal */}
          {isCrowdIntro && (
            <g>
              <MotiCharacter
                x={1255}
                y={motiY}
                shawl={true}
                lookX={-3}
                expression="gentle"
                gesture="handOnHeart"
                bodyLean={-2}
                rimLightColor="#fb923c"
                rimLightOpacity={0.35}
              />
              <ChutuCharacter
                x={1385}
                y={chutuY}
                lookX={-3}
                barefoot={false}
                rolledLungi={false}
                expression="relieved"
                gesture="idle"
                headTilt={-3}
                rimLightColor="#fb923c"
                rimLightOpacity={0.35}
              />
            </g>
          )}

          {/* Phase 2 (S111–S113): Nostalgic gratitude beside Rasgulla stall */}
          {isNostalgiaTalk && (
            <g>
              <MotiCharacter
                x={1255}
                y={motiY}
                shawl={true}
                lookX={3}
                expression="gentle"
                gesture="handOnHeart"
                tears={true}
                bodyLean={3}
                rimLightColor="#fb923c"
                rimLightOpacity={0.36}
              />
              <ChutuCharacter
                x={1385}
                y={chutuY}
                lookX={-3}
                barefoot={false}
                rolledLungi={false}
                expression="gentle"
                gesture="plead"
                tears={true}
                headTilt={-4}
                bodyLean={-2}
                mouthOpen={chutuMouth}
                rimLightColor="#fb923c"
                rimLightOpacity={0.36}
              />
            </g>
          )}

          {/* Phase 3 (S114–S117): Core Moral Climax — Moti hand on Chutu's shoulder */}
          {isMoralClimax && (
            <g>
              <MotiCharacter
                x={1255}
                y={motiY}
                shawl={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                tears={true}
                bodyLean={4}
                mouthOpen={motiMouth}
                rimLightColor="#fde047"
                rimLightOpacity={0.42}
              />
              <ChutuCharacter
                x={1385}
                y={chutuY}
                lookX={-3}
                barefoot={false}
                rolledLungi={false}
                expression="relieved"
                gesture="handOnHeart"
                tears={true}
                headTilt={-5}
                bodyLean={-2}
                rimLightColor="#fde047"
                rimLightOpacity={0.42}
              />
            </g>
          )}

          {/* Phase 4 (S118): Chutu kneels touching Moti's feet (পায়ে হাত দিয়ে সালাম) */}
          {isFeetSalam && (
            <g>
              <MotiCharacter
                x={1220}
                y={motiY}
                shawl={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                tears={true}
                bodyLean={5}
                headTilt={8}
                rimLightColor="#fde047"
                rimLightOpacity={0.42}
              />
              <ChutuCharacter
                x={1305}
                y={chutuY + salamAntic.offset * 5}
                pose="kneel"
                flip={true}
                lookX={3}
                barefoot={false}
                rolledLungi={false}
                expression="relieved"
                gesture="comfortReach"
                bodyLean={32}
                headTilt={-14}
                squashX={Number(
                  (salamSquash.scaleX * salamAntic.squashX).toFixed(4)
                )}
                squashY={Number(
                  (salamSquash.scaleY * salamAntic.squashY).toFixed(4)
                )}
                followThroughLag={salamFollow}
                tears={true}
                rimLightColor="#fde047"
                rimLightOpacity={0.42}
              />
            </g>
          )}

          {/* Phase 5 (S119): Loving closing embrace (Moti x=1225, Chutu x=1327 — 102px contact) */}
          {isClosingHug && (
            <g>
              <MotiCharacter
                x={1225}
                y={motiY}
                shawl={true}
                lookX={3}
                expression="relieved"
                gesture="hugRight"
                headTilt={-4}
                tears={true}
                bodyLean={3}
                followThroughLag={embraceFollowThrough}
                rimLightColor="#fde047"
                rimLightOpacity={0.45}
              />
              <ChutuCharacter
                x={1327}
                y={chutuY}
                lookX={-3}
                barefoot={false}
                rolledLungi={false}
                expression="relieved"
                gesture="hugLeft"
                headTilt={4}
                tears={true}
                bodyLean={-3}
                followThroughLag={-embraceFollowThrough}
                rimLightColor="#fde047"
                rimLightOpacity={0.45}
              />
            </g>
          )}

          {/* Phase 6 (S120–S123): Joyful Rasgulla celebration & crimson sunset pullback */}
          {isJoyOutro && (
            <g>
              <MotiCharacter
                x={1255}
                y={motiY - joyBounce * 0.4}
                shawl={true}
                lookX={3}
                expression="relieved"
                gesture={
                  globalSec >= SHOT_TIMES.S122.startSec
                    ? "comfortReach"
                    : "handOnHeart"
                }
                bodyLean={3}
                mouthOpen={motiMouth}
                rimLightColor="#fb923c"
                rimLightOpacity={0.38}
              />
              <ChutuCharacter
                x={1385}
                y={chutuY - joyBounce}
                lookX={-3}
                barefoot={false}
                rolledLungi={false}
                expression="relieved"
                gesture={
                  globalSec < SHOT_TIMES.S122.startSec
                    ? "armsOutPanic"
                    : "handOnHeart"
                }
                headTilt={-4}
                bodyLean={-2}
                squashX={rasgullaSquash.scaleX}
                squashY={rasgullaSquash.scaleY}
                mouthOpen={chutuMouth}
                rimLightColor="#fb923c"
                rimLightOpacity={0.38}
              />
            </g>
          )}
        </svg>

        <DustMotes count={28} color="#fde68a" />
      </CameraShotRig>

      {(isMoralClimax || isFeetSalam || isClosingHug) && (
        <DramaticSpotlight
          xPct={67}
          yPct={45}
          color="rgba(253, 224, 71, 0.16)"
          darkness={0.2}
        />
      )}

      <CinematicVignette strength={0.22} />

      {outroCurtain > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#451a03",
            opacity: outroCurtain,
            pointerEvents: "none",
            zIndex: 30,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
