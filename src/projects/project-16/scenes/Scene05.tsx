import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  SpeedLines,
} from "../../../components/Atmosphere";
import { DipToBlack, ImpactFlash } from "../../../components/SceneTransition";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";
import {
  PROJECT16_AMBIENT_CONFIG,
  ParlorBaithakkhanaBackdrop,
} from "../components/Backdrops";
import {
  Jabbar,
  Mahmud,
  Rupa,
  type JabbarExpression,
  type JabbarGesture,
  type MahmudExpression,
  type MahmudGesture,
  type RupaExpression,
  type RupaGesture,
} from "../components/Cast";

const S5_START = SCENE_TIMES.s5Start;
const TOTAL_FRAMES = SCENE_FRAMES.s5End - SCENE_FRAMES.s5Start;

const localSec = (globalSec: number): number =>
  Number((globalSec - S5_START).toFixed(3));

const shotSpan = (shotId: string) => ({
  startSec: localSec(SHOT_TIMES[shotId].startSec),
  endSec: localSec(SHOT_TIMES[shotId].endSec),
});

const SEG39_START = localSec(seg(39).startSec);
const SEG40_START = localSec(seg(40).startSec);
const SEG41_START = localSec(seg(41).startSec);
const SEG42_START = localSec(seg(42).startSec);
const SEG43_START = localSec(seg(43).startSec);
const SEG44_START = localSec(seg(44).startSec);
const SEG45_START = localSec(seg(45).startSec);
const SEG46_START = localSec(seg(46).startSec);

const SHOCK_SEC = localSec(seg(41).endSec + 0.35);
const GLASS_SHATTER_SEC = localSec(seg(41).endSec + 0.55);
const PAPER_RIP_SEC = localSec(seg(44).startSec + 0.85);

const SHOCK_FRAME = Math.round(SHOCK_SEC * FPS);
const GLASS_SHATTER_FRAME = Math.round(GLASS_SHATTER_SEC * FPS);
const PAPER_RIP_FRAME = Math.round(PAPER_RIP_SEC * FPS);

const SCENE05_SHAKE_EVENTS: ShakeEvent[] = [
  { startFrame: SHOCK_FRAME, durationFrames: 10, intensity: 11 },
  { startFrame: GLASS_SHATTER_FRAME, durationFrames: 14, intensity: 15 },
  { startFrame: PAPER_RIP_FRAME, durationFrames: 14, intensity: 16 },
];

const SCENE05_SHOTS: CameraShot[] = [
  // Seg 36 (Narrator: parlor & 15-lakh deal setup)
  {
    ...shotSpan("S116"),
    fromZoom: 1.0,
    toZoom: 1.08,
    focusX: 960,
    focusY: 465,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S117"),
    fromZoom: 1.24,
    toZoom: 1.34,
    focusX: 980,
    focusY: 475,
    screenTargetX: 960,
    easing: "smooth",
  },
  {
    ...shotSpan("S118"),
    fromZoom: 1.36,
    toZoom: 1.48,
    focusX: 650,
    focusY: 455,
    screenTargetX: 700,
    easing: "smooth",
  },
  // Seg 37 (Mahmud hopeful pitch — frame Mahmud during his dialogue, including F:12913)
  {
    ...shotSpan("S119"),
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 640,
    focusY: 455,
    screenTargetX: 720,
    easing: "smooth",
  },
  {
    ...shotSpan("S120"),
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 590,
    focusY: 445,
    screenTargetX: 720,
    easing: "smooth",
  },
  {
    ...shotSpan("S121"),
    fromZoom: 1.54,
    toZoom: 1.62,
    focusX: 590,
    focusY: 450,
    screenTargetX: 720,
    easing: "outCubic",
  },
  // Seg 38 (Jabbar agrees & picks up pen — frame Jabbar)
  {
    ...shotSpan("S122"),
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 1330,
    focusY: 445,
    screenTargetX: 1200,
    easing: "smooth",
  },
  {
    ...shotSpan("S123"),
    fromZoom: 1.68,
    toZoom: 1.78,
    focusX: 1330,
    focusY: 465,
    screenTargetX: 1200,
    easing: "smooth",
  },
  // Seg 39 (Rupa enters serving semai & tea)
  {
    ...shotSpan("S124"),
    fromZoom: 1.06,
    toZoom: 1.16,
    focusX: 830,
    focusY: 470,
    screenTargetX: 960,
    easing: "linear",
  },
  {
    ...shotSpan("S125"),
    fromZoom: 1.46,
    toZoom: 1.56,
    focusX: 780,
    focusY: 445,
    screenTargetX: 720,
    easing: "linear",
  },
  {
    ...shotSpan("S126"),
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 860,
    focusY: 435,
    screenTargetX: 720,
    easing: "smooth",
  },
  {
    ...shotSpan("S127"),
    fromZoom: 1.42,
    toZoom: 1.48,
    focusX: 1090,
    focusY: 455,
    screenTargetX: 960,
    easing: "outCubic",
  },
  // Seg 40 (Jabbar asks how business is going — frame Jabbar)
  {
    ...shotSpan("S128"),
    fromZoom: 1.82,
    toZoom: 1.88,
    focusX: 1330,
    focusY: 445,
    screenTargetX: 1200,
    easing: "smooth",
  },
  {
    ...shotSpan("S129"),
    fromZoom: 1.78,
    toZoom: 1.86,
    focusX: 1330,
    focusY: 445,
    screenTargetX: 1200,
    easing: "smooth",
  },
  {
    ...shotSpan("S130"),
    fromZoom: 1.3,
    toZoom: 1.4,
    focusX: 960,
    focusY: 460,
    screenTargetX: 960,
    easing: "outCubic",
  },
  // Seg 41 (Rupa spills losses, installments, pawned wedding necklace)
  {
    ...shotSpan("S131"),
    fromZoom: 1.82,
    toZoom: 1.9,
    focusX: 860,
    focusY: 435,
    screenTargetX: 720,
    easing: "smooth",
  },
  {
    ...shotSpan("S132"),
    fromZoom: 1.88,
    toZoom: 1.96,
    focusX: 590,
    focusY: 445,
    screenTargetX: 700,
    easing: "smooth",
  },
  {
    ...shotSpan("S133"),
    fromZoom: 1.86,
    toZoom: 1.94,
    focusX: 860,
    focusY: 435,
    screenTargetX: 720,
    easing: "outCubic",
  },
  {
    ...shotSpan("S134"),
    fromZoom: 1.5,
    toZoom: 1.66,
    focusX: 1020,
    focusY: 445,
    screenTargetX: 960,
    easing: "smooth",
  },
  // Seg 42 (Freeze shock & Jabbar explodes — SNAP crash-zoom + Dutch tilt)
  {
    ...shotSpan("S135"),
    fromZoom: 1.45,
    toZoom: 2.02,
    focusX: 1290,
    focusY: 435,
    screenTargetX: 1220,
    fromRollDeg: 0,
    toRollDeg: 2.8,
    easing: "snap",
    handheldIntensity: 2.2,
  },
  {
    ...shotSpan("S136"),
    fromZoom: 1.92,
    toZoom: 2.04,
    focusX: 910,
    focusY: 435,
    screenTargetX: 960,
    fromRollDeg: -2.2,
    toRollDeg: -2.6,
    easing: "snap",
    handheldIntensity: 1.8,
  },
  // Seg 43 (Mahmud tries to explain)
  {
    ...shotSpan("S137"),
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 720,
    focusY: 435,
    screenTargetX: 700,
    fromRollDeg: 1.5,
    toRollDeg: 1.8,
    easing: "outCubic",
    handheldIntensity: 1.6,
  },
  {
    ...shotSpan("S138"),
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 1005,
    focusY: 445,
    screenTargetX: 960,
    fromRollDeg: 1.8,
    toRollDeg: 2.4,
    easing: "outCubic",
    handheldIntensity: 1.8,
  },
  // Seg 44 (Jabbar rips the contract!)
  {
    ...shotSpan("S139"),
    fromZoom: 1.55,
    toZoom: 2.06,
    focusX: 1290,
    focusY: 435,
    screenTargetX: 1220,
    fromRollDeg: 2.0,
    toRollDeg: 3.1,
    easing: "snap",
    handheldIntensity: 2.8,
  },
  {
    ...shotSpan("S140"),
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 815,
    focusY: 445,
    screenTargetX: 740,
    fromRollDeg: -2.0,
    toRollDeg: -1.5,
    easing: "outCubic",
    handheldIntensity: 1.5,
  },
  // Seg 45 (Mahmud begs at Jabbar's feet)
  {
    ...shotSpan("S141"),
    fromZoom: 1.88,
    toZoom: 2.0,
    focusX: 720,
    focusY: 435,
    screenTargetX: 700,
    fromRollDeg: 1.0,
    toRollDeg: 1.4,
    easing: "smooth",
    handheldIntensity: 1.4,
  },
  {
    ...shotSpan("S142"),
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 1290,
    focusY: 435,
    screenTargetX: 1220,
    fromRollDeg: 2.2,
    toRollDeg: 2.8,
    easing: "snap",
    handheldIntensity: 2.0,
  },
  // Seg 46 (Jabbar's 5-lakh ultimatum)
  {
    ...shotSpan("S143"),
    fromZoom: 1.15,
    toZoom: 1.25,
    focusX: 1000,
    focusY: 460,
    screenTargetX: 960,
    fromRollDeg: 2.0,
    toRollDeg: 2.0,
    easing: "outCubic",
    handheldIntensity: 1.6,
  },
  {
    ...shotSpan("S144"),
    fromZoom: 1.9,
    toZoom: 2.02,
    focusX: 1290,
    focusY: 435,
    screenTargetX: 1220,
    fromRollDeg: 2.4,
    toRollDeg: 3.0,
    easing: "snap",
    handheldIntensity: 2.0,
  },
  {
    ...shotSpan("S145"),
    fromZoom: 1.45,
    toZoom: 1.55,
    focusX: 815,
    focusY: 455,
    screenTargetX: 960,
    fromRollDeg: -1.2,
    toRollDeg: -0.6,
    easing: "smooth",
  },
];

const Scene05Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const { zoom } = useCameraState();
  const sec = frame / FPS;
  const globalSec = S5_START + sec;

  const afterShock = sec >= SHOCK_SEC;
  const afterRip = sec >= PAPER_RIP_SEC + 0.25;

  const mahmudMouth = getCharacterMouth("mahmud", globalSec);
  const jabbarMouth = getCharacterMouth("jabbar", globalSec);
  const rupaMouth = getCharacterMouth("rupa", globalSec);

  // Squash & anticipation for the sudden jump-up & recoil on shock
  const shockSquash = computeSquashStretch(frame, SHOCK_FRAME, FPS, 0.14);
  const rupaShockSquash = computeSquashStretch(frame, SHOCK_FRAME, FPS, 0.14);
  const jabbarRiseAntic = computeAnticipation(frame, SHOCK_FRAME, FPS, {
    windupFrames: 5,
    windupAmount: 1,
    squashAmount: 0.12,
  });
  const ripFollow = computeFollowThrough(frame, PAPER_RIP_FRAME, FPS, {
    delayFrames: 2,
    amplitude: 6,
  });

  const mahmudX = afterShock
    ? interpolate(frame, [SHOCK_FRAME, SHOCK_FRAME + 6], [590, 720], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 590;
  const jabbarX = afterShock
    ? interpolate(frame, [SHOCK_FRAME, SHOCK_FRAME + 6], [1330, 1290], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1330;

  // Mahmud state
  let mahmudGesture: MahmudGesture = "idle";
  let mahmudExpression: MahmudExpression = "calmSmile";
  let mahmudSweat = false;
  let mahmudTears = false;
  let mahmudLean = 0;
  let mahmudHeadTilt = 0;

  if (!afterShock) {
    if (sec < SEG39_START) {
      mahmudExpression = sec >= localSec(seg(37).startSec) ? "hopeful" : "calmSmile";
      mahmudHeadTilt = sec >= localSec(seg(38).startSec) ? 3 : 0;
    } else if (sec < SEG41_START) {
      mahmudExpression = sec >= SEG40_START ? "stressedSweat" : "calmSmile";
      mahmudSweat = sec >= SEG40_START + 2.5;
    } else {
      mahmudExpression = "stressedSweat";
      mahmudGesture = sec >= SEG41_START + 1.8 ? "rubbingForehead" : "idle";
      mahmudSweat = true;
      mahmudHeadTilt = 5;
    }
  } else {
    mahmudLean = sec >= SEG45_START ? 10 : 8;
    mahmudHeadTilt = sec >= SEG44_START ? 8 : 4;
    if (sec < SEG44_START) {
      mahmudGesture = "plead";
      mahmudExpression = "stressedSweat";
      mahmudSweat = true;
    } else if (sec < SEG46_START) {
      mahmudGesture = "plead";
      mahmudExpression = "heartbrokenBlank";
      mahmudTears = true;
    } else {
      mahmudGesture = "wipeTears";
      mahmudExpression = "heartbrokenBlank";
      mahmudTears = true;
    }
  }

  // Jabbar state
  let jabbarGesture: JabbarGesture = "holdingPenPaper";
  let jabbarExpression: JabbarExpression = "businessPleased";
  let jabbarTremble = false;
  let jabbarLean = 0;

  if (!afterShock) {
    if (sec >= SEG41_START + 3.0) {
      jabbarExpression = "shocked";
      jabbarGesture = "idle";
    } else {
      jabbarExpression = "businessPleased";
      jabbarGesture = "holdingPenPaper";
    }
  } else {
    jabbarTremble = true;
    jabbarLean = 6;
    if (sec >= PAPER_RIP_SEC - 0.5 && sec < PAPER_RIP_SEC + 1.6) {
      jabbarGesture = "tearingPaper";
      jabbarExpression = "furiousGlare";
    } else if (sec < SEG42_START + 1.4) {
      jabbarGesture = "pointing";
      jabbarExpression = "shocked";
    } else {
      jabbarGesture = "pointing";
      jabbarExpression = "furiousGlare";
    }
  }

  // Rupa entrance & state
  const rupaEnterStart = SEG39_START - 2.2;
  const rupaEnterEnd = SEG39_START + 1.2;
  const showRupa = sec >= rupaEnterStart;
  const rupaWalking = sec >= rupaEnterStart && sec < rupaEnterEnd;

  const rupaX = !afterShock
    ? interpolate(sec, [rupaEnterStart, rupaEnterEnd], [260, 860], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(frame, [SHOCK_FRAME, SHOCK_FRAME + 6], [860, 910], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  let rupaGesture: RupaGesture = "holdingTray";
  let rupaExpression: RupaExpression = "obliviousSmile";
  let rupaTears = false;
  let rupaTremble = false;
  let rupaLean = 0;
  let rupaHeadTilt = 0;

  if (!afterShock) {
    if (sec < SEG41_START) {
      rupaGesture = "holdingTray";
      rupaExpression = sec >= SEG39_START ? "excitedGossip" : "obliviousSmile";
    } else {
      // Animatedly spilling secrets during seg 41
      const alternatePoint = Math.floor((sec - SEG41_START) / 2.6) % 2 === 1;
      rupaGesture = alternatePoint ? "animatedPointing" : "holdingTray";
      rupaExpression = "excitedGossip";
      rupaLean = 5;
      rupaHeadTilt = -4;
    }
  } else {
    rupaGesture = "coveringMouth";
    rupaExpression = sec < SEG43_START ? "shockedGasp" : "guiltyTears";
    rupaTears = sec >= SEG43_START;
    rupaTremble = true;
    rupaLean = -4;
    rupaHeadTilt = -6;
  }

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ display: "block" }}
    >
      <ParlorBaithakkhanaBackdrop
        timeOfDay={afterShock ? "dusk" : "day"}
        papersTorn={afterRip}
      />

      <AmbientSceneLayer
        {...PROJECT16_AMBIENT_CONFIG.parlorDay}
        mood={afterShock ? "scary" : "tense"}
        cameraZoom={zoom}
        scatterAtFrames={[SHOCK_FRAME, PAPER_RIP_FRAME]}
        fps={FPS}
      />

      {/* Mahmud (seated before shock, jumps up pleading after shock) */}
      <Mahmud
        x={mahmudX}
        y={695}
        flipX={false}
        pose={afterShock ? "threeQuarter" : "seated"}
        seatHeight={96}
        mouthOpen={mahmudMouth}
        gesture={mahmudGesture}
        expression={mahmudExpression}
        sweatDrop={mahmudSweat}
        tears={mahmudTears}
        bodyLean={mahmudLean}
        headTilt={mahmudHeadTilt}
        squashX={afterShock ? shockSquash.scaleX : 1}
        squashY={afterShock ? shockSquash.scaleY : 1}
        lookX={afterShock ? 4 : 3}
        animateOnTwos={!afterShock}
      />

      {/* Rupa (enters at seg 39 serving semai & tea; freezes in horror after shock) */}
      {showRupa && (
        <Rupa
          x={rupaX}
          y={695}
          flipX={false}
          costume="loud"
          pose={rupaWalking ? "sideWalk" : "threeQuarter"}
          walkPhase={rupaWalking ? frame * 0.42 : 0}
          mouthOpen={rupaMouth}
          gesture={rupaGesture}
          expression={rupaExpression}
          tears={rupaTears}
          tremble={rupaTremble}
          bodyLean={rupaLean}
          headTilt={rupaHeadTilt}
          squashX={afterShock ? rupaShockSquash.scaleX : 1}
          squashY={afterShock ? rupaShockSquash.scaleY : 1}
          lookX={afterShock ? 3 : 2}
          animateOnTwos={!afterShock}
        />
      )}

      {/* Jabbar (seated across table before shock, stands furiously after shock) */}
      <Jabbar
        x={jabbarX}
        y={695}
        flipX={true}
        pose={afterShock ? "threeQuarter" : "seated"}
        seatHeight={96}
        mouthOpen={jabbarMouth}
        gesture={jabbarGesture}
        expression={jabbarExpression}
        tremble={jabbarTremble}
        bodyLean={jabbarLean}
        followThroughLag={ripFollow}
        squashX={jabbarRiseAntic.squashX}
        squashY={jabbarRiseAntic.squashY}
        lookX={3}
        animateOnTwos={!afterShock}
      />
    </svg>
  );
};

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  const afterShock = sec >= SHOCK_SEC;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <CameraShotRig
        shots={SCENE05_SHOTS}
        fps={FPS}
        shakeEvents={SCENE05_SHAKE_EVENTS}
      >
        <Scene05Stage />
      </CameraShotRig>

      {afterShock && (
        <DramaticSpotlight
          xPct={54}
          yPct={44}
          color="rgba(254, 226, 226, 0.13)"
          darkness={sec >= PAPER_RIP_SEC ? 0.62 : 0.5}
        />
      )}

      <CinematicVignette strength={afterShock ? 0.68 : 0.34} />

      <SpeedLines
        startFrame={SHOCK_FRAME}
        durationFrames={8}
        direction="radial"
        color="#fef2f2"
        opacity={0.74}
        count={20}
      />
      <SpeedLines
        startFrame={PAPER_RIP_FRAME}
        durationFrames={7}
        direction="left"
        color="#fde68a"
        opacity={0.68}
        count={16}
      />

      <ImpactFlash
        startFrame={SHOCK_FRAME}
        durationFrames={7}
        color="#fef2f2"
        peakOpacity={0.65}
      />
      <ImpactFlash
        startFrame={PAPER_RIP_FRAME}
        durationFrames={6}
        color="#fef2f2"
        peakOpacity={0.5}
      />

      <DipToBlack
        totalFrames={TOTAL_FRAMES}
        fadeInFrames={10}
        fadeOutFrames={12}
      />
    </AbsoluteFill>
  );
};
