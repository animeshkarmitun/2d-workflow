import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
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
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LAYER_MAP,
  CurtainForegroundStrip,
  DrawingRoomBackdrop,
  DrawingRoomTableForeground,
  PROJECT14_COORDINATES,
  SofaForegroundCushion,
} from "../components/Backdrops";
import {
  AlamgirCharacter,
  LatifaCharacter,
  MakbulCharacter,
  RahelaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s3Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s3Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s3Start).toFixed(3));

// Key timings relative to s3Start (260.28s)
const TAPE_HIDE_START = localSecOf(seg(38).startSec); // 7.29s
const TAPE_HIDDEN_SEC = 9.2;
const SHARBAT_ENTER_START = localSecOf(seg(39).startSec) - 0.3; // 11.93s
const ICE_CLINK_SEC = localSecOf(seg(39).startSec + 0.1); // 12.33s
const ICE_CLINK_FRAME = Math.round(ICE_CLINK_SEC * FPS);
const SHARBAT_PLACED_SEC = 18.8;

const ALAMGIR_SHARBAT_PRAISE_START = localSecOf(seg(41).startSec); // 23.07s
const ALAMGIR_SHARBAT_PRAISE_END = localSecOf(seg(41).endSec); // 29.47s
const MAKBUL_PLAN_ASK_START = localSecOf(seg(42).startSec); // 29.77s
const MAKBUL_PLAN_ASK_END = localSecOf(seg(42).endSec); // 36.59s

const ALAMGIR_DESIGN_ASK_START = localSecOf(seg(44).startSec); // 41.99s
const ALAMGIR_DESIGN_ASK_END = localSecOf(seg(44).endSec); // 48.71s
const MAKBUL_MODERN_START = localSecOf(seg(45).startSec); // 49.01s
const MAKBUL_MODERN_END = localSecOf(seg(45).endSec); // 56.87s
const ALAMGIR_SIZE_ASK_START = localSecOf(seg(46).startSec); // 57.17s
const ALAMGIR_SIZE_ASK_END = localSecOf(seg(46).endSec); // 64.21s

const PARENTS_GLANCE_START = localSecOf(seg(47).startSec); // 64.51s
const ALAMGIR_BED_PUNCH_START = localSecOf(seg(48).startSec); // 69.93s
const BOING_SEC = localSecOf(seg(48).endSec - 0.15); // 75.86s
const BOING_FRAME = Math.round(BOING_SEC * FPS);

const RAHELA_GASP_START = localSecOf(seg(49).startSec); // 76.26s
const RAHELA_SCOLD_END = localSecOf(seg(50).endSec); // 90.40s
const ALAMGIR_CONFUSED_START = localSecOf(seg(51).startSec); // 90.70s
const ALAMGIR_CONFUSED_END = localSecOf(seg(51).endSec); // 95.42s
const MAKBUL_COUGH_START = localSecOf(seg(52).startSec); // 95.72s
const MAKBUL_DURABILITY_END = localSecOf(seg(53).endSec); // 108.27s

const KNOCK_SEC = localSecOf(seg(54).startSec + 0.8); // 109.37s
const KNOCK_FRAME = Math.round(KNOCK_SEC * FPS);
const ALAMGIR_TEAK_BOAST_START = localSecOf(seg(55).startSec); // 112.79s
const ALAMGIR_TEAK_BOAST_END = localSecOf(seg(56).endSec); // 124.00s
const MAKBUL_BSC_SHOCK_START = localSecOf(seg(57).startSec); // 124.30s
const MAKBUL_BSC_SHOCK_END = localSecOf(seg(57).endSec); // 130.22s

const LATIFA_GIGGLE_START = localSecOf(seg(58).startSec); // 130.52s
const LATIFA_GIGGLE_END = localSecOf(seg(59).endSec); // 141.14s
const RAHELA_WRAP_START = localSecOf(seg(60).startSec); // 141.44s

// Stage anchors
const MAKBUL_X = 640;
const ALAMGIR_SOFA_X = 960;
const ALAMGIR_SEATED_Y = PROJECT14_COORDINATES.drawingRoomSofaSeatY - 133; // 472 (torso rests cleanly on sofa seat y=605)
const RAHELA_X = 1280;
const LATIFA_X = 1545;

const SCENE3_SHOTS: CameraShot[] = [
  // Seg 37–38 (0..12.08s): Alamgir sits on sofa; hides yellow tape behind bolster
  s3Shot("S073", { fromZoom: 1.04, toZoom: 1.14, focusX: 960, focusY: 475 }),
  s3Shot("S074", { fromZoom: 1.48, toZoom: 1.60, focusX: 960, focusY: 485 }),
  s3Shot("S075", { fromZoom: 1.62, toZoom: 1.78, focusX: 885, focusY: 505 }),

  // Seg 39–41 (12.08..29.62s): Rahela brings cold lemon sharbat; Alamgir praises it
  s3Shot("S076", {
    fromZoom: 1.48,
    toZoom: 1.60,
    focusX: 1085,
    focusY: 480,
    shakeEvents: [{ startFrame: ICE_CLINK_FRAME, durationFrames: 6, intensity: 3.5 }],
  }),
  s3Shot("S077", { fromZoom: 1.86, toZoom: 1.98, focusX: 1120, focusY: 460 }),
  s3Shot("S078", { fromZoom: 1.46, toZoom: 1.56, focusX: 1030, focusY: 475 }),
  s3Shot("S079", { fromZoom: 1.88, toZoom: 2.00, focusX: ALAMGIR_SOFA_X, focusY: 445 }),
  s3Shot("S080", { fromZoom: 1.46, toZoom: 1.56, focusX: 920, focusY: 475 }),

  // Seg 42–43 (29.62..41.84s): Makbul asks about "new life" plan; Alamgir thinks bed design
  s3Shot("S081", { fromZoom: 1.88, toZoom: 2.02, focusX: MAKBUL_X, focusY: 455 }),
  s3Shot("S082", { fromZoom: 1.48, toZoom: 1.58, focusX: 800, focusY: 475 }),
  s3Shot("S083", { fromZoom: 1.85, toZoom: 1.98, focusX: ALAMGIR_SOFA_X, focusY: 445 }),

  // Seg 44–46 (41.84..64.36s): New style vs old style & size dimensions!
  s3Shot("S084", { fromZoom: 1.88, toZoom: 2.00, focusX: ALAMGIR_SOFA_X, focusY: 445 }),
  s3Shot("S085", { fromZoom: 1.46, toZoom: 1.56, focusX: 800, focusY: 475 }),
  s3Shot("S086", { fromZoom: 1.88, toZoom: 2.02, focusX: MAKBUL_X, focusY: 455 }),
  s3Shot("S087", { fromZoom: 1.48, toZoom: 1.58, focusX: 940, focusY: 475 }),
  s3Shot("S088", { fromZoom: 1.88, toZoom: 2.02, focusX: ALAMGIR_SOFA_X, focusY: 445 }),
  s3Shot("S089", { fromZoom: 1.48, toZoom: 1.58, focusX: 960, focusY: 475 }),

  // Seg 47–48 (64.36..76.135s): Parents glance puzzled -> "পাঁচ হাত বাই ছয় হাত... কড়িকাঠ!"
  s3Shot("S090", { fromZoom: 1.50, toZoom: 1.62, focusX: 960, focusY: 475 }),
  s3Shot("S091", { fromZoom: 1.86, toZoom: 1.96, focusX: RAHELA_X, focusY: 455 }),
  s3Shot("S092", { fromZoom: 1.88, toZoom: 2.04, focusX: ALAMGIR_SOFA_X, focusY: 445 }),
  s3Shot("S093", {
    fromZoom: 1.92,
    toZoom: 2.06,
    focusX: ALAMGIR_SOFA_X,
    focusY: 445,
    handheldIntensity: 0.4,
    shakeEvents: [{ startFrame: BOING_FRAME, durationFrames: 11, intensity: 10.0 }],
  }),

  // Seg 49–50 (76.135..90.55s): Curtain jumps! Rahela gasps with aanchal over mouth!
  s3Shot("S094", {
    fromZoom: 1.12,
    toZoom: 1.24,
    focusX: 1160,
    focusY: 470,
    handheldIntensity: 0.75,
    shakeEvents: [{ startFrame: BOING_FRAME, durationFrames: 10, intensity: 8.5 }],
  }),
  s3Shot("S095", { fromZoom: 1.90, toZoom: 2.04, focusX: RAHELA_X, focusY: 455 }),
  s3Shot("S096", { fromZoom: 1.94, toZoom: 2.08, focusX: RAHELA_X, focusY: 455 }),
  s3Shot("S097", { fromZoom: 1.50, toZoom: 1.62, focusX: 1120, focusY: 475 }),

  // Seg 51–53 (90.55..108.42s): Alamgir innocently confused; Makbul clears throat sweating
  s3Shot("S098", { fromZoom: 1.90, toZoom: 2.02, focusX: ALAMGIR_SOFA_X, focusY: 445 }),
  s3Shot("S099", { fromZoom: 1.88, toZoom: 2.02, focusX: MAKBUL_X, focusY: 455 }),
  s3Shot("S100", { fromZoom: 1.48, toZoom: 1.58, focusX: 800, focusY: 475 }),
  s3Shot("S101", { fromZoom: 1.90, toZoom: 2.04, focusX: MAKBUL_X, focusY: 455 }),

  // Seg 54–56 (108.42..124.15s): Alamgir slaps armrest proudly ("বিশ বছরে এক চুলও টাল খাইব না!")
  s3Shot("S102", {
    fromZoom: 1.52,
    toZoom: 1.66,
    focusX: 930,
    focusY: 485,
    handheldIntensity: 0.5,
    shakeEvents: [{ startFrame: KNOCK_FRAME, durationFrames: 10, intensity: 8.5 }],
  }),
  s3Shot("S103", { fromZoom: 1.88, toZoom: 2.02, focusX: ALAMGIR_SOFA_X, focusY: 445 }),
  s3Shot("S104", { fromZoom: 1.48, toZoom: 1.58, focusX: 820, focusY: 475 }),
  s3Shot("S105", { fromZoom: 1.90, toZoom: 2.04, focusX: ALAMGIR_SOFA_X, focusY: 445 }),

  // Seg 57 (124.15..130.37s): Makbul stunned ("এইটা কেমন বিএসসি!")
  s3Shot("S106", { fromZoom: 1.92, toZoom: 2.06, focusX: MAKBUL_X, focusY: 455 }),
  s3Shot("S107", { fromZoom: 1.48, toZoom: 1.58, focusX: 960, focusY: 475 }),

  // Seg 58–59 (130.37..141.29s): Cut to x=1520 behind bead curtain -> Latifa giggling!
  s3Shot("S108", { fromZoom: 1.52, toZoom: 1.65, focusX: 1470, focusY: 465 }),
  s3Shot("S109", { fromZoom: 1.90, toZoom: 2.04, focusX: LATIFA_X, focusY: 455 }),
  s3Shot("S110", { fromZoom: 1.88, toZoom: 2.00, focusX: LATIFA_X, focusY: 455 }),

  // Seg 60 (141.29..146.94s): Rahela reassures Makbul
  s3Shot("S111", { fromZoom: 1.50, toZoom: 1.60, focusX: 1120, focusY: 475 }),
  s3Shot("S112", { fromZoom: 1.12, toZoom: 1.04, focusX: 960, focusY: 475 }),
];

function getCameraZoomAtFrame(shots: CameraShot[], sec: number): number {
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

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE3_SHOTS, localSec);

  const alamgirMouth = getCharacterMouth("alamgir", globalSec);
  const makbulMouth = getCharacterMouth("makbul", globalSec);
  const rahelaMouth = getCharacterMouth("rahela", globalSec);
  const latifaMouth = getCharacterMouth("latifa", globalSec);

  const makbulBaseY = groundYFor("makbul", PROJECT14_COORDINATES.groundY);
  const rahelaBaseY = groundYFor("rahela", PROJECT14_COORDINATES.groundY);
  const latifaBaseY = groundYFor("latifa", PROJECT14_COORDINATES.groundY);

  // ---------------- Yellow Tape Hiding Behind Bolster (seg 37..38) ----------------
  const hidingTape =
    localSec >= TAPE_HIDE_START && localSec < TAPE_HIDDEN_SEC;
  const tapeTuckProgress = interpolate(
    localSec,
    [TAPE_HIDE_START, TAPE_HIDDEN_SEC],
    [0, 1],
    {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const tuckedTapeX = 875 + (795 - 875) * tapeTuckProgress;
  const tuckedTapeY = 550 + (588 - 550) * tapeTuckProgress;

  // ---------------- Sharbat Serving (seg 39..40) ----------------
  const sharbatStepIn = interpolate(
    localSec,
    [SHARBAT_ENTER_START, 14.0],
    [0, 1],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const sharbatStepBack = interpolate(localSec, [19.2, 22.0], [0, 1], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rahelaX =
    localSec < 19.2
      ? RAHELA_X + (1110 - RAHELA_X) * sharbatStepIn
      : 1110 + (RAHELA_X - 1110) * sharbatStepBack;
  const rahelaWalkingSharbat =
    (localSec >= SHARBAT_ENTER_START && localSec < 14.0) ||
    (localSec >= 19.2 && localSec < 22.0);
  const rahelaHoldingSharbat =
    localSec >= SHARBAT_ENTER_START && localSec < SHARBAT_PLACED_SEC;
  const sharbatOnTable = localSec >= SHARBAT_PLACED_SEC;

  // ---------------- Peak Comedy Impact Motion (seg 48..49 & seg 54) ----------------
  const boingSquash = computeSquashStretch(frame, BOING_FRAME, FPS, 0.18);
  const boingFollow = computeFollowThrough(frame, BOING_FRAME, FPS, {
    amplitude: 10,
  });

  const knockAnt = computeAnticipation(frame, KNOCK_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const knockSquash = computeSquashStretch(frame, KNOCK_FRAME, FPS, 0.16);
  const knockFollow = computeFollowThrough(frame, KNOCK_FRAME, FPS, {
    amplitude: 8,
  });

  // Curtain jump at boing + parting at seg 58..59 for Latifa's giggle
  const curtainBoingBounce =
    frame >= BOING_FRAME && frame <= BOING_FRAME + 20
      ? Math.sin(((frame - BOING_FRAME) / 20) * Math.PI) * 0.28
      : 0;
  const curtainLatifaPart = interpolate(
    localSec,
    [LATIFA_GIGGLE_START - 0.5, LATIFA_GIGGLE_START + 0.8],
    [0, 0.45],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const curtainCloseEnd = interpolate(
    localSec,
    [LATIFA_GIGGLE_END + 0.5, LATIFA_GIGGLE_END + 2.0],
    [0.45, 0.08],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const curtainParted =
    localSec < LATIFA_GIGGLE_START - 0.5
      ? curtainBoingBounce
      : localSec <= LATIFA_GIGGLE_END + 0.5
        ? curtainLatifaPart
        : curtainCloseEnd;

  // ---------------- Character Acting States ----------------
  const isBoingShockWindow =
    localSec >= BOING_SEC && localSec <= RAHELA_SCOLD_END;
  const isKnockWindow =
    localSec >= KNOCK_SEC - 0.2 && localSec <= KNOCK_SEC + 1.4;
  const isMisunderstandingPeak =
    localSec >= ALAMGIR_BED_PUNCH_START && localSec <= MAKBUL_BSC_SHOCK_END;

  // Alamgir
  const alamgirExpression =
    localSec >= ALAMGIR_SHARBAT_PRAISE_START &&
    localSec <= ALAMGIR_SHARBAT_PRAISE_END
      ? "relieved"
      : localSec >= ALAMGIR_CONFUSED_START &&
          localSec <= ALAMGIR_CONFUSED_END
        ? "shocked"
        : localSec >= ALAMGIR_TEAK_BOAST_START &&
            localSec <= ALAMGIR_TEAK_BOAST_END
          ? "relieved"
          : isKnockWindow
            ? "relieved"
            : "gentle";

  const alamgirGesture = hidingTape
    ? "reachLeft"
    : localSec >= ALAMGIR_SHARBAT_PRAISE_START &&
        localSec <= ALAMGIR_SHARBAT_PRAISE_END
      ? "comfortReach"
      : localSec >= ALAMGIR_BED_PUNCH_START && localSec < RAHELA_GASP_START
        ? "armsOutPanic"
        : localSec >= ALAMGIR_CONFUSED_START &&
            localSec <= ALAMGIR_CONFUSED_END
          ? "armsOutPanic"
          : isKnockWindow
            ? "waveOff"
            : localSec >= ALAMGIR_TEAK_BOAST_START &&
                localSec <= ALAMGIR_TEAK_BOAST_END
              ? "handOnHeart"
              : localSec >= ALAMGIR_DESIGN_ASK_START &&
                  localSec <= ALAMGIR_SIZE_ASK_END
                ? "plead"
                : "idle";

  // Makbul
  const makbulExpression =
    localSec >= MAKBUL_PLAN_ASK_START && localSec <= MAKBUL_PLAN_ASK_END
      ? "gentle"
      : localSec >= MAKBUL_MODERN_START && localSec <= MAKBUL_MODERN_END
        ? "relieved"
        : localSec >= PARENTS_GLANCE_START &&
            localSec < ALAMGIR_BED_PUNCH_START
          ? "shocked"
          : isBoingShockWindow
            ? "shocked"
            : localSec >= MAKBUL_COUGH_START &&
                localSec <= MAKBUL_DURABILITY_END
              ? "ashamed"
              : localSec >= MAKBUL_BSC_SHOCK_START &&
                  localSec <= MAKBUL_BSC_SHOCK_END
                ? "shocked"
                : "neutral";

  const makbulGesture =
    localSec >= MAKBUL_MODERN_START && localSec <= MAKBUL_MODERN_END
      ? "handOnHeart"
      : isBoingShockWindow
        ? "armsOutPanic"
        : localSec >= MAKBUL_COUGH_START && localSec <= MAKBUL_DURABILITY_END
          ? "cough"
          : localSec >= MAKBUL_BSC_SHOCK_START &&
              localSec <= MAKBUL_BSC_SHOCK_END
            ? "handsOnHead"
            : localSec >= MAKBUL_PLAN_ASK_START &&
                localSec <= MAKBUL_PLAN_ASK_END
              ? "comfortReach"
              : "idle";

  // Rahela
  const rahelaScandalized = isBoingShockWindow;
  const rahelaExpression = rahelaScandalized
    ? "scared"
    : localSec >= PARENTS_GLANCE_START && localSec < ALAMGIR_BED_PUNCH_START
      ? "shocked"
      : localSec >= MAKBUL_BSC_SHOCK_START &&
          localSec <= MAKBUL_BSC_SHOCK_END
        ? "shocked"
        : localSec >= RAHELA_WRAP_START
          ? "relieved"
          : "gentle";

  const rahelaGesture = rahelaHoldingSharbat
    ? "comfortReach"
    : rahelaScandalized
      ? "idle"
      : localSec >= PARENTS_GLANCE_START && localSec < ALAMGIR_BED_PUNCH_START
        ? "plead"
        : localSec >= RAHELA_WRAP_START
          ? "comfortReach"
          : "idle";

  // Latifa giggling behind doorway bead curtain (seg 58..59)
  const showLatifa = localSec >= LATIFA_GIGGLE_START - 0.8;
  const latifaGiggleBob =
    localSec >= LATIFA_GIGGLE_START && localSec <= LATIFA_GIGGLE_END
      ? Math.sin(frame * 0.65) * 2.5
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE3_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* 1. Drawing Room Backdrop with dynamic sharbat pitcher & parting curtain */}
          <DrawingRoomBackdrop
            sharbatOnTable={sharbatOnTable}
            curtainParted={curtainParted}
            hideCurtain={showLatifa}
          />

          {/* 2. Ambient Layer */}
          <AmbientSceneLayer
            setting={AMBIENT_LAYER_MAP.scene3.setting}
            mood={AMBIENT_LAYER_MAP.scene3.mood}
            wind={AMBIENT_LAYER_MAP.scene3.wind}
            wallY={AMBIENT_LAYER_MAP.scene3.wallY}
            groundY={AMBIENT_LAYER_MAP.scene3.groundY}
            lampPos={AMBIENT_LAYER_MAP.scene3.lampPos}
            steamPos={AMBIENT_LAYER_MAP.scene3.steamPos}
            fanPos={AMBIENT_LAYER_MAP.scene3.fanPos}
            scatterAtFrames={[BOING_FRAME, KNOCK_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* 3. Latifa giggling behind doorway beads (rendered BEFORE CurtainForegroundStrip) */}
          {showLatifa && (
            <LatifaCharacter
              x={LATIFA_X}
              y={latifaBaseY + latifaGiggleBob}
              flipX={true}
              lookX={3}
              lookY={0}
              expression="relieved"
              gesture="coverFace"
              mouthOpen={latifaMouth}
              headTilt={-5 + latifaGiggleBob * 0.8}
              bodyLean={5}
              showShadow={false}
            />
          )}
          {showLatifa && <CurtainForegroundStrip curtainParted={curtainParted} />}

          {/* 4. Alamgir seated awkwardly on carved teak sofa (x = 960) */}
          <AlamgirCharacter
            x={ALAMGIR_SOFA_X}
            y={ALAMGIR_SEATED_Y}
            scale={0.98}
            pose="kneel"
            tapeMode={localSec < TAPE_HIDE_START ? "inHand" : "none"}
            expression={alamgirExpression}
            gesture={alamgirGesture}
            mouthOpen={alamgirMouth}
            squashX={
              frame >= KNOCK_FRAME && frame < KNOCK_FRAME + 16
                ? knockSquash.scaleX
                : knockAnt.squashX
            }
            squashY={
              frame >= KNOCK_FRAME && frame < KNOCK_FRAME + 16
                ? knockSquash.scaleY
                : knockAnt.squashY
            }
            followThroughLag={knockFollow}
            headTilt={
              localSec >= ALAMGIR_CONFUSED_START &&
              localSec <= ALAMGIR_CONFUSED_END
                ? -8
                : isKnockWindow
                  ? -4
                  : 0
            }
            bodyLean={isKnockWindow ? 6 : 0}
            lookX={
              localSec >= MAKBUL_PLAN_ASK_START &&
              localSec <= MAKBUL_MODERN_END
                ? -3
                : 0
            }
            lookY={0}
            showShadow={false}
          />

          {/* Animated yellow measuring tape sliding behind left sofa bolster at seg 38 */}
          {hidingTape && (
            <g transform={`translate(${tuckedTapeX}, ${tuckedTapeY}) rotate(-18)`}>
              <rect
                x={-13}
                y={-13}
                width={26}
                height={26}
                rx={8}
                fill="#facc15"
                stroke="#0f172a"
                strokeWidth={3}
              />
              <circle cx={0} cy={0} r={5} fill="#334155" />
            </g>
          )}

          {/* Foreground sofa bolster cushion hides the tucked yellow tape */}
          <SofaForegroundCushion />

          {/* Center coffee table & sweets sit cleanly in front of Alamgir's knees/shoes */}
          <DrawingRoomTableForeground sharbatOnTable={sharbatOnTable} />

          {/* 5. Makbul Shikdar (left side interrogating, x = 640) */}
          <MakbulCharacter
            x={MAKBUL_X}
            y={makbulBaseY}
            flipX={false}
            expression={makbulExpression}
            gesture={makbulGesture}
            mouthOpen={makbulMouth}
            sweatDrop={
              isBoingShockWindow ||
              (localSec >= MAKBUL_COUGH_START &&
                localSec <= MAKBUL_BSC_SHOCK_END)
            }
            squashX={
              frame >= BOING_FRAME && frame < BOING_FRAME + 16
                ? boingSquash.scaleX
                : 1
            }
            squashY={
              frame >= BOING_FRAME && frame < BOING_FRAME + 16
                ? boingSquash.scaleY
                : 1
            }
            followThroughLag={boingFollow}
            headTilt={
              localSec >= PARENTS_GLANCE_START &&
              localSec < ALAMGIR_BED_PUNCH_START
                ? 7
                : localSec >= MAKBUL_COUGH_START &&
                    localSec <= MAKBUL_DURABILITY_END
                  ? 6
                  : 0
            }
            bodyLean={isBoingShockWindow ? -7 : 2}
            lookX={3}
            lookY={0}
            showShadow={true}
          />

          {/* 6. Rahela Begum (right side, steps in with sharbat glass -> gasps with aanchal) */}
          <RahelaCharacter
            x={rahelaX}
            y={rahelaBaseY}
            flipX={true}
            pose={rahelaWalkingSharbat ? "sideWalk" : "front"}
            walkPhase={
              rahelaWalkingSharbat
                ? (frame - SHARBAT_ENTER_START * FPS) * 0.34
                : 0
            }
            holdingSharbatGlass={rahelaHoldingSharbat}
            aanchalCoverMouth={rahelaScandalized}
            expression={rahelaExpression}
            gesture={rahelaGesture}
            mouthOpen={rahelaMouth}
            tremble={
              localSec >= RAHELA_GASP_START && localSec <= RAHELA_SCOLD_END
            }
            squashX={
              frame >= BOING_FRAME && frame < BOING_FRAME + 16
                ? boingSquash.scaleX
                : 1
            }
            squashY={
              frame >= BOING_FRAME && frame < BOING_FRAME + 16
                ? boingSquash.scaleY
                : 1
            }
            followThroughLag={boingFollow}
            headTilt={
              localSec >= PARENTS_GLANCE_START &&
              localSec < ALAMGIR_BED_PUNCH_START
                ? -7
                : rahelaScandalized
                  ? -6
                  : 0
            }
            bodyLean={rahelaScandalized ? -6 : 2}
            lookX={3}
            lookY={0}
            showShadow={true}
          />
        </svg>
      </CameraShotRig>

      {/* SpeedLines on bed-size shock & firm armrest slap */}
      <SpeedLines
        startFrame={BOING_FRAME}
        durationFrames={6}
        direction="radial"
        color="#fef08a"
        opacity={0.62}
      />
      <SpeedLines
        startFrame={KNOCK_FRAME}
        durationFrames={5}
        direction="radial"
        color="#fbbf24"
        opacity={0.58}
      />

      {isMisunderstandingPeak && (
        <DramaticSpotlight
          xPct={50}
          yPct={45}
          color="rgba(254, 243, 199, 0.14)"
          darkness={0.34}
        />
      )}
      <DustMotes count={14} color="#fef3c7" />
      <CinematicVignette strength={0.24} />
    </AbsoluteFill>
  );
};
