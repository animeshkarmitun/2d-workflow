import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LAYER_MAP,
  PROJECT14_COORDINATES,
  ShikdarCourtyardBackdrop,
} from "../components/Backdrops";
import {
  AlamgirCharacter,
  CourtyardGoat,
  LatifaCharacter,
  MakbulCharacter,
  RahelaCharacter,
  TekkaCharacter,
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

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s6Start).toFixed(3));

// Key scene-local beat timings (s6Start = 641.6s)
const TUCK_TAPE_SEC = localSecOf(seg(101).startSec + 1.1); // ~7.59s
const ALAMGIR_APOLOGY_START = localSecOf(seg(102).startSec); // ~11.11s
const ALAMGIR_APOLOGY_END = localSecOf(seg(102).endSec); // ~16.79s
const ALAMGIR_GATE_WALK_START = localSecOf(seg(103).startSec); // ~17.09s
const MAKBUL_CALL_START = localSecOf(seg(104).startSec); // ~19.92s
const MAKBUL_WALK_START = localSecOf(seg(105).startSec); // ~27.12s
const SHOULDER_CONTACT_SEC = MAKBUL_WALK_START + 1.5; // ~28.62s
const SHOULDER_CONTACT_FRAME = Math.round(SHOULDER_CONTACT_SEC * FPS);

const ALAMGIR_HUMBLE_START = localSecOf(seg(107).startSec); // ~40.34s
const RAHELA_SPEAK_START = localSecOf(seg(108).startSec); // ~46.48s
const RAHELA_WIPE_START = localSecOf(seg(109).startSec); // ~53.66s
const MAKBUL_ASK_LATIFA_START = localSecOf(seg(110).startSec); // ~58.60s
const LATIFA_SHY_NOD_START = localSecOf(seg(111).startSec); // ~65.37s
const LATIFA_SPEAK_START = localSecOf(seg(112).startSec); // ~72.52s
const TEKKA_CHEER_START = localSecOf(seg(113).startSec); // ~79.38s
const TEKKA_CHEER_END = localSecOf(seg(113).endSec); // ~87.38s

const HUG_WALK_START = localSecOf(seg(114).startSec); // ~87.68s
const HUG_CONTACT_SEC = HUG_WALK_START + 0.95; // ~88.63s
const HUG_CONTACT_FRAME = Math.round(HUG_CONTACT_SEC * FPS);
const ALAMGIR_PROMISE_START = localSecOf(seg(116).startSec); // ~101.53s

// Stage X anchors (ground horizon y = 695)
const TEKKA_X = 640;
const LATIFA_INIT_X = 875;
const LATIFA_X = 830;
const RAHELA_X = 974;
const MAKBUL_INIT_X = 760;
const MAKBUL_SHOULDER_X = 1230;
const MAKBUL_HUG_X = 1255;
const ALAMGIR_START_X = 920;
const ALAMGIR_APOLOGY_X = 1245;
const ALAMGIR_CONTACT_X = 1358;
const ALAMGIR_HUG_X = 1352;

// All 29 shots of Scene 6 (S177..S205)
const SCENE6_SHOTS: CameraShot[] = [
  // Seg 100–101: Peaceful golden courtyard & Alamgir tucking tape walking to gate
  s6Shot("S177", { fromZoom: 1.04, toZoom: 1.12, focusX: 880, focusY: 480 }),
  s6Shot("S178", { fromZoom: 1.38, toZoom: 1.48, focusX: 540, focusY: 530 }),
  s6Shot("S179", { fromZoom: 1.46, toZoom: 1.56, focusX: 1080, focusY: 485 }),

  // Seg 102–103: Alamgir apologizes humbly, walks toward gate
  s6Shot("S180", { fromZoom: 1.88, toZoom: 1.98, focusX: ALAMGIR_APOLOGY_X, focusY: 445 }),
  s6Shot("S181", { fromZoom: 1.48, toZoom: 1.56, focusX: 880, focusY: 470 }),
  s6Shot("S182", { fromZoom: 1.45, toZoom: 1.55, focusX: ALAMGIR_CONTACT_X, focusY: 480 }),

  // Seg 104–107: Makbul calls out, walks to Alamgir, warm hand on shoulder
  s6Shot("S183", { fromZoom: 1.88, toZoom: 1.98, focusX: MAKBUL_INIT_X, focusY: 445 }),
  s6Shot("S184", { fromZoom: 1.5, toZoom: 1.62, focusX: 1295, focusY: 475 }),
  s6Shot("S185", { fromZoom: 1.86, toZoom: 1.96, focusX: MAKBUL_SHOULDER_X, focusY: 445 }),
  s6Shot("S186", { fromZoom: 1.9, toZoom: 2.0, focusX: ALAMGIR_CONTACT_X, focusY: 450 }),
  s6Shot("S187", { fromZoom: 1.88, toZoom: 1.96, focusX: ALAMGIR_CONTACT_X, focusY: 445 }),
  s6Shot("S188", { fromZoom: 1.5, toZoom: 1.58, focusX: 1295, focusY: 475 }),

  // Seg 108–112: Rahela wipes happy tears; Makbul asks Latifa; Latifa blushes & nods
  s6Shot("S189", { fromZoom: 1.88, toZoom: 1.98, focusX: RAHELA_X, focusY: 450 }),
  s6Shot("S190", { fromZoom: 1.46, toZoom: 1.55, focusX: 830, focusY: 480 }),
  s6Shot("S191", { fromZoom: 1.9, toZoom: 2.0, focusX: RAHELA_X, focusY: 450 }),
  s6Shot("S192", { fromZoom: 1.48, toZoom: 1.58, focusX: 1030, focusY: 475 }),
  s6Shot("S193", { fromZoom: 1.86, toZoom: 1.96, focusX: MAKBUL_SHOULDER_X, focusY: 445 }),
  s6Shot("S194", { fromZoom: 1.95, toZoom: 2.05, focusX: LATIFA_X, focusY: 455 }),
  s6Shot("S195", { fromZoom: 1.48, toZoom: 1.56, focusX: 905, focusY: 475 }),
  s6Shot("S196", { fromZoom: 1.92, toZoom: 2.02, focusX: LATIFA_X, focusY: 455 }),
  s6Shot("S197", { fromZoom: 1.88, toZoom: 1.98, focusX: ALAMGIR_CONTACT_X, focusY: 445 }),

  // Seg 113–116: Tekka beams, father-son hug, Makbul & Alamgir emotional vow
  s6Shot("S198", { fromZoom: 1.86, toZoom: 1.96, focusX: TEKKA_X, focusY: 450 }),
  s6Shot("S199", { fromZoom: 1.12, toZoom: 1.15, focusX: 960, focusY: 485 }),
  s6Shot("S200", { fromZoom: 1.54, toZoom: 1.64, focusX: 1304, focusY: 475 }),
  s6Shot("S201", { fromZoom: 1.85, toZoom: 1.94, focusX: 1304, focusY: 455 }),
  s6Shot("S202", { fromZoom: 1.88, toZoom: 1.98, focusX: MAKBUL_HUG_X, focusY: 445 }),
  s6Shot("S203", { fromZoom: 1.46, toZoom: 1.54, focusX: 820, focusY: 480 }),
  s6Shot("S204", { fromZoom: 1.88, toZoom: 1.98, focusX: ALAMGIR_HUG_X, focusY: 445 }),
  s6Shot("S205", { fromZoom: 1.15, toZoom: 1.04, focusX: 980, focusY: 485 }),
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

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;
  const currentZoom = getActiveZoom(SCENE6_SHOTS, localSec);

  const alamgirMouth = getCharacterMouth("alamgir", globalSec);
  const makbulMouth = getCharacterMouth("makbul", globalSec);
  const rahelaMouth = getCharacterMouth("rahela", globalSec);
  const latifaMouth = getCharacterMouth("latifa", globalSec);
  const tekkaMouth = getCharacterMouth("tekka", globalSec);

  const groundY = PROJECT14_COORDINATES.groundY;
  const alamgirY = groundYFor("alamgir", groundY);
  const makbulY = groundYFor("makbul", groundY);
  const rahelaY = groundYFor("rahela", groundY);
  const latifaY = groundYFor("latifa", groundY);
  const tekkaY = groundYFor("tekka", groundY);

  // ---------------- Alamgir Choreography ----------------
  const isAlamgirFirstWalk =
    localSec >= TUCK_TAPE_SEC && localSec < ALAMGIR_APOLOGY_START;
  const isAlamgirGateWalk =
    localSec >= ALAMGIR_GATE_WALK_START && localSec < MAKBUL_CALL_START;

  const alamgirX =
    localSec < TUCK_TAPE_SEC
      ? ALAMGIR_START_X
      : localSec < ALAMGIR_APOLOGY_START
        ? interpolate(
            localSec,
            [TUCK_TAPE_SEC, ALAMGIR_APOLOGY_START],
            [ALAMGIR_START_X, ALAMGIR_APOLOGY_X],
            { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : localSec < ALAMGIR_GATE_WALK_START
          ? ALAMGIR_APOLOGY_X
          : localSec < MAKBUL_CALL_START
            ? interpolate(
                localSec,
                [ALAMGIR_GATE_WALK_START, MAKBUL_CALL_START],
                [ALAMGIR_APOLOGY_X, ALAMGIR_CONTACT_X],
                { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              )
            : localSec < HUG_CONTACT_SEC
              ? ALAMGIR_CONTACT_X
              : ALAMGIR_HUG_X;

  const alamgirIsWalking = isAlamgirFirstWalk || isAlamgirGateWalk;
  const alamgirIsHug = localSec >= HUG_CONTACT_SEC;

  const shoulderSquash = computeSquashStretch(frame, SHOULDER_CONTACT_FRAME, FPS, 0.08);
  const shoulderFollow = computeFollowThrough(frame, SHOULDER_CONTACT_FRAME, FPS, {
    amplitude: 4,
  });
  const hugSquash = computeSquashStretch(frame, HUG_CONTACT_FRAME, FPS, 0.11);
  const hugFollow = computeFollowThrough(frame, HUG_CONTACT_FRAME, FPS, {
    amplitude: 5,
  });

  const alamgirTapeMode = localSec < TUCK_TAPE_SEC ? "inHand" : "none";
  const alamgirExpression =
    localSec < ALAMGIR_HUMBLE_START - 0.5
      ? "ashamed"
      : alamgirIsHug
        ? "relieved"
        : "relieved";
  const alamgirGesture = alamgirIsHug
    ? "hugLeft"
    : localSec >= ALAMGIR_APOLOGY_START && localSec < ALAMGIR_GATE_WALK_START
      ? "plead"
      : localSec >= ALAMGIR_HUMBLE_START && localSec < RAHELA_SPEAK_START
        ? "handOnHeart"
        : "idle";
  const alamgirHeadTilt =
    localSec < SHOULDER_CONTACT_SEC
      ? 10
      : localSec < ALAMGIR_HUMBLE_START
        ? 6
        : alamgirIsHug
          ? 6
          : -2;

  // ---------------- Makbul Choreography ----------------
  const makbulIsWalkingToShoulder =
    localSec >= MAKBUL_WALK_START && localSec < SHOULDER_CONTACT_SEC;
  const makbulIsSteppingToHug =
    localSec >= HUG_WALK_START && localSec < HUG_CONTACT_SEC;

  const hugAnticipation = computeAnticipation(frame, HUG_CONTACT_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 6,
    squashAmount: 0.09,
  });

  const makbulX =
    localSec < MAKBUL_WALK_START
      ? MAKBUL_INIT_X
      : localSec < SHOULDER_CONTACT_SEC
        ? interpolate(
            localSec,
            [MAKBUL_WALK_START, SHOULDER_CONTACT_SEC],
            [MAKBUL_INIT_X, MAKBUL_SHOULDER_X],
            { easing: Easing.inOut(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        : localSec < HUG_WALK_START
          ? MAKBUL_SHOULDER_X
          : interpolate(
              localSec,
              [HUG_WALK_START, HUG_CONTACT_SEC],
              [MAKBUL_SHOULDER_X, MAKBUL_HUG_X],
              { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );

  const makbulIsShoulderContact =
    localSec >= SHOULDER_CONTACT_SEC && localSec < MAKBUL_ASK_LATIFA_START;
  const makbulIsHug = localSec >= HUG_CONTACT_SEC;

  const makbulGesture = makbulIsHug
    ? "hugRight"
    : makbulIsShoulderContact
      ? "comfortReach"
      : localSec >= MAKBUL_CALL_START && localSec < MAKBUL_WALK_START
        ? "waveOff"
        : localSec >= MAKBUL_ASK_LATIFA_START && localSec < LATIFA_SHY_NOD_START
          ? "reachLeft"
          : "idle";

  const makbulLookX: number =
    localSec >= MAKBUL_ASK_LATIFA_START && localSec < TEKKA_CHEER_END
      ? -3
      : 3;

  const makbulSquashX = makbulIsHug
    ? hugSquash.scaleX
    : makbulIsSteppingToHug
      ? hugAnticipation.squashX
      : shoulderSquash.scaleX;
  const makbulSquashY = makbulIsHug
    ? hugSquash.scaleY
    : makbulIsSteppingToHug
      ? hugAnticipation.squashY
      : shoulderSquash.scaleY;

  // ---------------- Rahela, Latifa & Tekka ----------------
  const latifaX =
    localSec < SHOULDER_CONTACT_SEC
      ? LATIFA_INIT_X
      : interpolate(
          localSec,
          [SHOULDER_CONTACT_SEC, SHOULDER_CONTACT_SEC + 1.2],
          [LATIFA_INIT_X, LATIFA_X],
          { easing: Easing.out(Easing.quad), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

  const latifaShyNod =
    localSec >= LATIFA_SHY_NOD_START && localSec < LATIFA_SPEAK_START
      ? Math.sin((localSec - LATIFA_SHY_NOD_START) * 5.2) * 5
      : 0;

  const rahelaTears = localSec >= RAHELA_SPEAK_START;
  const rahelaGesture = alamgirIsHug
    ? "holdHandLeft"
    : localSec >= RAHELA_WIPE_START && localSec < MAKBUL_ASK_LATIFA_START
      ? "cough" // gentle hand-to-cheek/face wipe motion while smiling
      : localSec >= RAHELA_SPEAK_START
        ? "handOnHeart"
        : "idle";

  const tekkaJoyful = localSec >= TEKKA_CHEER_START;

  return (
    <AbsoluteFill style={{ backgroundColor: "#fde68a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE6_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Golden Hour Shikdar Courtyard Backdrop */}
          <ShikdarCourtyardBackdrop weatherMode="golden" />

          {/* 2. Living Ambient Layer behind foreground actors */}
          <AmbientSceneLayer
            setting={AMBIENT_LAYER_MAP.scene6.setting}
            mood={AMBIENT_LAYER_MAP.scene6.mood}
            wind={AMBIENT_LAYER_MAP.scene6.wind}
            wallY={AMBIENT_LAYER_MAP.scene6.wallY}
            groundY={AMBIENT_LAYER_MAP.scene6.groundY}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* 3. Peaceful Goat munching tethered to wooden stake */}
          <CourtyardGoat
            x={PROJECT14_COORDINATES.courtyardGoatPos.x}
            y={PROJECT14_COORDINATES.courtyardGoatPos.y}
            munching={true}
            ropeToX={PROJECT14_COORDINATES.courtyardGoatStakePos.x}
            ropeToY={PROJECT14_COORDINATES.courtyardGoatStakePos.y}
          />

          {/* 4. Supporting Family Group (Tekka, Latifa, Rahela) */}
          <TekkaCharacter
            x={TEKKA_X}
            y={tekkaY}
            expression={tekkaJoyful ? "gentle" : "relieved"}
            gesture={tekkaJoyful ? "comfortReach" : "idle"}
            headTilt={tekkaJoyful ? -5 : 2}
            bodyLean={tekkaJoyful ? 4 : -1}
            lookX={3}
            lookY={0}
            mouthOpen={tekkaMouth}
          />

          <LatifaCharacter
            x={latifaX}
            y={latifaY}
            ghomta={true}
            expression="gentle"
            gesture={
              localSec >= LATIFA_SPEAK_START && localSec < TEKKA_CHEER_START
                ? "handOnHeart"
                : alamgirIsHug
                  ? "holdHandRight"
                  : "idle"
            }
            headTilt={
              localSec >= LATIFA_SHY_NOD_START
                ? 8 + latifaShyNod
                : 4
            }
            bodyLean={localSec >= LATIFA_SHY_NOD_START ? -3 : 2}
            lookX={3}
            lookY={localSec >= LATIFA_SHY_NOD_START && localSec < LATIFA_SPEAK_START ? 2 : 0}
            mouthOpen={latifaMouth}
          />

          <RahelaCharacter
            x={RAHELA_X}
            y={rahelaY}
            aanchalCoverMouth={false}
            tears={rahelaTears}
            expression={rahelaTears ? "relieved" : "gentle"}
            gesture={rahelaGesture}
            headTilt={rahelaTears ? -4 : 2}
            bodyLean={rahelaTears ? 3 : -2}
            lookX={3}
            lookY={0}
            mouthOpen={rahelaMouth}
          />

          {/* 5. Father-Son Lead Pair (Alamgir behind Makbul during shoulder contact & hug so Makbul's arm wraps over) */}
          <AlamgirCharacter
            x={alamgirX}
            y={alamgirY}
            pose={alamgirIsWalking ? "sideWalk" : "front"}
            walkPhase={alamgirIsWalking ? frame * 0.24 : 0}
            tapeMode={alamgirTapeMode}
            expression={alamgirExpression}
            gesture={alamgirGesture}
            tears={localSec >= ALAMGIR_PROMISE_START}
            headTilt={alamgirHeadTilt}
            bodyLean={alamgirIsHug ? -4 : localSec < SHOULDER_CONTACT_SEC ? 4 : -2}
            lookX={alamgirIsWalking ? 2 : -3}
            lookY={localSec < SHOULDER_CONTACT_SEC ? 3 : 0}
            squashX={alamgirIsHug ? hugSquash.scaleX : shoulderSquash.scaleX}
            squashY={alamgirIsHug ? hugSquash.scaleY : shoulderSquash.scaleY}
            followThroughLag={alamgirIsHug ? -hugFollow : -shoulderFollow}
            mouthOpen={alamgirMouth}
            rimLightColor="#fde68a"
            rimLightOpacity={0.28}
          />

          <MakbulCharacter
            x={makbulX}
            y={makbulY}
            pose={makbulIsWalkingToShoulder || makbulIsSteppingToHug ? "sideWalk" : "front"}
            walkPhase={
              makbulIsWalkingToShoulder || makbulIsSteppingToHug ? frame * 0.28 : 0
            }
            expression={
              localSec < SHOULDER_CONTACT_SEC
                ? "sad"
                : makbulIsHug
                  ? "relieved"
                  : "gentle"
            }
            gesture={makbulGesture}
            headTilt={
              makbulIsHug
                ? -3
                : makbulIsShoulderContact
                  ? -4
                  : localSec >= MAKBUL_ASK_LATIFA_START
                    ? 4
                    : 0
            }
            bodyLean={makbulIsHug ? 4 : makbulIsShoulderContact ? 3 : 0}
            lookX={makbulLookX}
            lookY={0}
            squashX={makbulSquashX}
            squashY={makbulSquashY}
            followThroughLag={makbulIsHug ? hugFollow : shoulderFollow}
            mouthOpen={makbulMouth}
            rimLightColor="#fde68a"
            rimLightOpacity={0.28}
          />
        </svg>

        <DustMotes count={22} color="#fef08a" />
        <DramaticSpotlight
          xPct={68}
          yPct={20}
          color="rgba(254, 240, 138, 0.16)"
          darkness={0.08}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.18} />
    </AbsoluteFill>
  );
};
