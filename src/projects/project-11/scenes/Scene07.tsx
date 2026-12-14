import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CARTOON_SPRINGS,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  PROJECT11_AMBIENT_MAP,
  SchoolCampusBackdrop,
} from "../components/Backdrops";
import {
  RabeyaCharacter,
  SchoolChildCharacter,
  SumiCharacter,
  TanvirCharacter,
  groundYFor,
} from "../components/Cast";
import {
  END_CARD_TEXT,
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
} from "../storyData";

const s7Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s7Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s7Start).toFixed(3)),
  ...extra,
});

const SHAWL_DRAPE_SEC = 680.8 - SCENE_TIMES.s7Start; // ~32.67s
const SHAWL_DRAPE_FRAME = Math.round(SHAWL_DRAPE_SEC * FPS);
const STROKE_CHILD_SEC = 690.04 - SCENE_TIMES.s7Start; // ~41.91s
const STROKE_CHILD_FRAME = Math.round(STROKE_CHILD_SEC * FPS);
const END_FADE_START_SEC = 744.8 - SCENE_TIMES.s7Start; // ~96.67s
const END_CARD_START_SEC = 97.5;
const END_CARD_START_FRAME = Math.round(END_CARD_START_SEC * FPS);

const SCENE7_SHOTS: CameraShot[] = [
  // seg 71 (648.48-658.24s): Wide sunset campus & blooming garden
  s7Shot("S153", { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 460 }),
  s7Shot("S154", { fromZoom: 1.08, toZoom: 1.15, focusX: 1020, focusY: 465 }),
  // seg 72 (658.64-666.56s): Architectural signboard "রাবেয়া খাতুন শিক্ষাঙ্গন ও শান্তি নিবাস"
  s7Shot("S155", { fromZoom: 1.42, toZoom: 1.58, focusX: 650, focusY: 335 }),
  s7Shot("S156", { fromZoom: 1.38, toZoom: 1.32, focusX: 900, focusY: 505 }),
  // seg 73 (666.96-677.28s): Courtyard garden with Rabeya, smiling kids, Tanvir & Sumi
  s7Shot("S157", { fromZoom: 1.32, toZoom: 1.4, focusX: 980, focusY: 515 }),
  s7Shot("S158", { fromZoom: 1.4, toZoom: 1.48, focusX: 840, focusY: 515 }),
  // seg 74 (677.68-683.60s): Sumi drapes warm shawl over Rabeya's shoulders
  s7Shot("S159", { fromZoom: 1.72, toZoom: 1.84, focusX: 1020, focusY: 465 }),
  s7Shot("S160", { fromZoom: 1.84, toZoom: 1.9, focusX: 990, focusY: 455 }),
  // seg 75 (683.90-689.74s): Sumi smiles warmly beside Rabeya
  s7Shot("S161", { fromZoom: 1.8, toZoom: 1.9, focusX: 1085, focusY: 445 }),
  s7Shot("S162", { fromZoom: 1.56, toZoom: 1.66, focusX: 1015, focusY: 465 }),
  // seg 76 (690.04-696.84s): Rabeya lovingly strokes children's head
  s7Shot("S163", { fromZoom: 1.68, toZoom: 1.82, focusX: 895, focusY: 480 }),
  s7Shot("S164", { fromZoom: 1.74, toZoom: 1.85, focusX: 880, focusY: 475 }),
  // seg 77-78 (697.14-718.00s): Rabeya's serene reflection on true home & love
  s7Shot("S165", { fromZoom: 1.85, toZoom: 1.98, focusX: 960, focusY: 425 }),
  s7Shot("S166", { fromZoom: 1.48, toZoom: 1.56, focusX: 865, focusY: 470 }),
  s7Shot("S167", { fromZoom: 1.9, toZoom: 2.04, focusX: 960, focusY: 420 }),
  s7Shot("S168", { fromZoom: 1.58, toZoom: 1.68, focusX: 1210, focusY: 455 }),
  s7Shot("S169", { fromZoom: 1.86, toZoom: 1.96, focusX: 960, focusY: 425 }),
  // seg 79 (718.40-729.76s): Tanvir's proud tribute
  s7Shot("S170", { fromZoom: 1.8, toZoom: 1.92, focusX: 1320, focusY: 440 }),
  s7Shot("S171", { fromZoom: 1.54, toZoom: 1.64, focusX: 900, focusY: 470 }),
  s7Shot("S172", { fromZoom: 1.84, toZoom: 1.96, focusX: 1320, focusY: 435 }),
  // seg 80-81 + END_TAIL_SEC (730.16-755.00s): Majestic sunset pull-back & moral card
  s7Shot("S173", { fromZoom: 1.36, toZoom: 1.28, focusX: 960, focusY: 505 }),
  s7Shot("S174", { fromZoom: 1.28, toZoom: 1.2, focusX: 960, focusY: 495 }),
  s7Shot("S175", { fromZoom: 1.2, toZoom: 1.1, focusX: 960, focusY: 485 }),
  s7Shot("S176", { fromZoom: 1.1, toZoom: 1.0, focusX: 960, focusY: 470 }),
  s7Shot("S177", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 460 }),
  s7Shot("S178", { fromZoom: 1.0, toZoom: 1.0, focusX: 960, focusY: 460 }),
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

const FONT_STACK =
  "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif";

const MoralEndCardOverlay: React.FC<{ startFrame: number }> = ({
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, frame - startFrame);

  const cardPop = spring({
    frame: rel,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const textReveal = interpolate(rel, [8, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgePop = spring({
    frame: Math.max(0, rel - 16),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 110, // Keeps card centered cleanly above y = 780 subtitle zone
        fontFamily: FONT_STACK,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          padding: "46px 72px",
          borderRadius: 32,
          background:
            "linear-gradient(155deg, rgba(41, 22, 12, 0.96), rgba(15, 23, 42, 0.98))",
          border: "4px solid #fbbf24",
          boxShadow: "0 28px 68px rgba(2, 6, 23, 0.82)",
          textAlign: "center",
          transform: `scale(${0.86 + cardPop * 0.14})`,
          opacity: Math.min(1, cardPop * 1.25),
        }}
      >
        <div
          style={{
            fontSize: 56,
            fontWeight: 700,
            color: "#fbbf24",
            letterSpacing: "0.01em",
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            color: "#fde68a",
            marginTop: 6,
            marginBottom: 22,
            opacity: textReveal,
          }}
        >
          {STORY_SUBTITLE}
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            color: "#fef9c3",
            lineHeight: 1.52,
            marginBottom: 32,
            opacity: textReveal,
            transform: `translateY(${(1 - textReveal) * 14}px)`,
          }}
        >
          {END_CARD_TEXT}
        </div>
        <div
          style={{
            display: "inline-block",
            padding: "11px 54px",
            borderRadius: 999,
            backgroundColor: "#fbbf24",
            color: "#0f172a",
            fontSize: 30,
            fontWeight: 700,
            border: "3px solid #fef3c7",
            transform: `scale(${0.75 + badgePop * 0.25})`,
            opacity: Math.min(1, badgePop * 1.3),
          }}
        >
          সমাপ্ত
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s7Start + localSec;
  const currentZoom = getActiveZoom(SCENE7_SHOTS, localSec);

  const rabeyaMouth = getCharacterMouth("rabeya", globalSec);
  const sumiMouth = getCharacterMouth("sumi", globalSec);
  const tanvirMouth = getCharacterMouth("tanvir", globalSec);

  // Mutually exclusive phases across Scene 7
  const isGardenEstablishPhase = globalSec < 677.48;
  const isDrapeShawlPhase = globalSec >= 677.48 && globalSec < 689.89;
  const isStrokeChildAndReflectPhase = globalSec >= 689.89 && globalSec < 729.96;
  const isSunsetPullbackPhase = globalSec >= 729.96;

  // Sumi steps beside Rabeya (1140 -> 1085) to drape shawl (~125px apart)
  const sumiShawlX = interpolate(
    globalSec,
    [677.48, 679.2],
    [1140, 1085],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const sumiReturnX = interpolate(
    globalSec,
    [689.89, 691.5],
    [1085, 1140],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const shawlSettleSq = computeSquashStretch(
    frame,
    SHAWL_DRAPE_FRAME,
    FPS,
    0.09
  );
  const shawlFollow = computeFollowThrough(frame, SHAWL_DRAPE_FRAME, FPS, {
    amplitude: 4,
  });
  const strokeChildFollow = computeFollowThrough(
    frame,
    STROKE_CHILD_FRAME + 3,
    FPS,
    { amplitude: 3.5 }
  );

  const isShawlDrapedOnRabeya = globalSec >= 680.8;

  // Fade to dark golden evening overlay before Moral End Card
  const endFadeOpacity =
    localSec >= END_FADE_START_SEC
      ? interpolate(
          localSec,
          [END_FADE_START_SEC, END_FADE_START_SEC + 1.4],
          [0, 0.88],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }
        )
      : 0;

  const rabeyaGardenY = groundYFor("rabeya", 665); // seated in garden armchair
  const childY = groundYFor("schoolChild", 695);
  const sumiY = groundYFor("sumi", 695);
  const tanvirY = groundYFor("tanvir", 695);

  const renderGardenChildren = (isStrokingBeat: boolean) => (
    <g>
      <SchoolChildCharacter
        x={585}
        y={childY}
        variant={0}
        holdingSlate={true}
        lookX={3}
        expression="relieved"
        gesture="idle"
        headTilt={-3}
        bodyLean={2}
      />
      <SchoolChildCharacter
        x={700}
        y={childY}
        variant={1}
        holdingSlate={false}
        lookX={3}
        expression="gentle"
        gesture="handOnHeart"
        headTilt={3}
        bodyLean={3}
      />
      <SchoolChildCharacter
        x={isStrokingBeat ? 835 : 810}
        y={childY}
        variant={2}
        holdingSlate={true}
        lookX={3}
        expression="gentle"
        gesture={isStrokingBeat ? "plead" : "idle"}
        headTilt={-4}
        bodyLean={4}
      />
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#fbbf24", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE7_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <SchoolCampusBackdrop />

          <AmbientSceneLayer
            {...PROJECT11_AMBIENT_MAP.scene7}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Phase 1 (seg 71-73): Campus establish, Rabeya reading with kids, Sumi holding shawl, Tanvir with coffee */}
          {isGardenEstablishPhase && (
            <g>
              {renderGardenChildren(false)}

              <RabeyaCharacter
                x={960}
                y={rabeyaGardenY}
                variant="sereneWhite"
                holdingBook={true}
                drapedShawl={false}
                lookX={-3}
                expression="relieved"
                gesture="idle"
                headTilt={-2}
                showShadow={false}
                mouthOpen={rabeyaMouth}
              />

              <SumiCharacter
                x={1140}
                y={sumiY}
                isDoctorCoat={false}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                holdingShawlToDrape={true}
                bodyLean={2}
                mouthOpen={sumiMouth}
              />

              <TanvirCharacter
                x={1320}
                y={tanvirY}
                variant="magistrate"
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
                holdingCoffee={true}
                bodyLean={2}
                mouthOpen={tanvirMouth}
              />
            </g>
          )}

          {/* Phase 2 (seg 74-75): PHYSICAL CONTACT #1 — Sumi drapes warm shawl over Rabeya (~125px apart) */}
          {isDrapeShawlPhase && (
            <g>
              {renderGardenChildren(false)}

              <RabeyaCharacter
                x={960}
                y={rabeyaGardenY}
                variant="sereneWhite"
                holdingBook={true}
                drapedShawl={isShawlDrapedOnRabeya}
                lookX={3}
                expression="relieved"
                gesture="idle"
                headTilt={-2}
                squashX={isShawlDrapedOnRabeya ? shawlSettleSq.scaleX : 1}
                squashY={isShawlDrapedOnRabeya ? shawlSettleSq.scaleY : 1}
                followThroughLag={isShawlDrapedOnRabeya ? shawlFollow : 0}
                showShadow={false}
                mouthOpen={rabeyaMouth}
              />

              <SumiCharacter
                x={sumiShawlX}
                y={sumiY}
                isDoctorCoat={false}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture={
                  isShawlDrapedOnRabeya && globalSec >= 683.9
                    ? "handOnHeart"
                    : "comfortReach"
                }
                holdingShawlToDrape={!isShawlDrapedOnRabeya}
                bodyLean={3}
                headTilt={3}
                squashX={isShawlDrapedOnRabeya ? shawlSettleSq.scaleX : 1}
                squashY={isShawlDrapedOnRabeya ? shawlSettleSq.scaleY : 1}
                mouthOpen={sumiMouth}
              />

              <TanvirCharacter
                x={1320}
                y={tanvirY}
                variant="magistrate"
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                holdingCoffee={true}
                bodyLean={2}
                mouthOpen={tanvirMouth}
              />
            </g>
          )}

          {/* Phase 3 (seg 76-79): PHYSICAL CONTACT #2 — Rabeya strokes child's head (~115px apart), reflection & Tanvir's tribute */}
          {isStrokeChildAndReflectPhase && (
            <g>
              {renderGardenChildren(globalSec < 705.5)}

              <RabeyaCharacter
                x={960}
                y={rabeyaGardenY}
                variant="sereneWhite"
                holdingBook={false}
                drapedShawl={true}
                lookX={globalSec >= 718.2 ? 3 : -3}
                expression="relieved"
                gesture={globalSec < 705.5 ? "reachLeft" : "handOnHeart"}
                headTilt={globalSec < 705.5 ? -3 : 2}
                bodyLean={globalSec < 705.5 ? -4 : 0}
                followThroughLag={strokeChildFollow}
                showShadow={false}
                mouthOpen={rabeyaMouth}
              />

              <SumiCharacter
                x={sumiReturnX}
                y={sumiY}
                isDoctorCoat={false}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture={globalSec >= 705.5 ? "handOnHeart" : "idle"}
                bodyLean={2}
                headTilt={2}
                mouthOpen={sumiMouth}
              />

              <TanvirCharacter
                x={1320}
                y={tanvirY}
                variant="magistrate"
                flip={true}
                lookX={3}
                expression="gentle"
                gesture={globalSec >= 718.2 ? "handOnHeart" : "idle"}
                holdingCoffee={true}
                bodyLean={3}
                headTilt={globalSec >= 718.2 ? 2 : 0}
                mouthOpen={tanvirMouth}
              />
            </g>
          )}

          {/* Phase 4 (seg 80-81 + end tail): Slow majestic golden sunset pull-back */}
          {isSunsetPullbackPhase && (
            <g>
              {renderGardenChildren(false)}

              <RabeyaCharacter
                x={960}
                y={rabeyaGardenY}
                variant="sereneWhite"
                holdingBook={true}
                drapedShawl={true}
                lookX={-3}
                expression="relieved"
                gesture="idle"
                headTilt={-2}
                showShadow={false}
                mouthOpen={rabeyaMouth}
              />

              <SumiCharacter
                x={1140}
                y={sumiY}
                isDoctorCoat={false}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                bodyLean={2}
                mouthOpen={sumiMouth}
              />

              <TanvirCharacter
                x={1320}
                y={tanvirY}
                variant="magistrate"
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
                holdingCoffee={true}
                bodyLean={2}
                mouthOpen={tanvirMouth}
              />
            </g>
          )}
        </svg>

        <DustMotes count={26} color="#fef08a" />
        <DramaticSpotlight
          xPct={68}
          yPct={32}
          color="rgba(254, 240, 138, 0.22)"
          darkness={0.18}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.22} />

      {/* Smooth fade to dark golden backdrop at 744.8s -> Moral End Card */}
      {endFadeOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at center, rgba(67, 20, 7, 0.92), rgba(2, 6, 23, 0.98))",
            opacity: endFadeOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {localSec >= END_CARD_START_SEC && (
        <MoralEndCardOverlay startFrame={END_CARD_START_FRAME} />
      )}
    </AbsoluteFill>
  );
};
