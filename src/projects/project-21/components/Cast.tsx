import React from "react";
import { useCharacterMotion } from "../../../lib/useCharacterMotion";
import {
  useSmoothArmPose,
  type ArmJointPose,
  type GestureKeyframe,
} from "../../../lib/smoothArm";

export type Wf3Expression =
  | "neutral"
  | "warm"
  | "calm"
  | "proud"
  | "smug"
  | "defensive"
  | "annoyed"
  | "serious"
  | "hurt"
  | "worried"
  | "sad"
  | "shocked"
  | "angry"
  | "happy";

export type Wf3Gesture =
  | "idle"
  | "gesturingOut"
  | "handOnChest"
  | "pointingUp"
  | "calmOpenPalm"
  | "dismissiveWave"
  | "shockedRaise"
  | "leaningWarn"
  | "holdingPhone"
  | "thinkingChin";

export interface Wf3CharacterProps {
  x: number;
  y: number;
  scale?: number;
  /** Default artwork faces RIGHT (3/4 profile). Set flipX={true} to face LEFT toward a partner. */
  flipX?: boolean;
  expression?: Wf3Expression;
  gesture?: Wf3Gesture;
  gestureKeyframes?: readonly GestureKeyframe<Wf3Gesture>[];
  timeSec?: number;
  fps?: number;
  mouthOpen?: number;
  holdShockMouth?: boolean;
  headTilt?: number;
  bodyLean?: number;
  lookX?: number;
  lookY?: number;
  tremble?: boolean;
  tears?: boolean;
  sweatDrop?: boolean;
  angerMark?: boolean;
  blinkOffset?: number;
  /** Optional outfit variation (e.g. Rayhan wearing casual henley at home in Scene 9). */
  variant?: "office" | "casual";
}

const OUTLINE = "#18181b";
const STROKE_W = 2.9;

interface CharacterPalette {
  skin: string;
  skinShadow: string;
  blush: string;
  hair: string;
  hairLight?: string;
  hairAccent?: string;
  shirt: string;
  shirtShadow: string;
  jacket?: string;
  jacketShadow?: string;
  pocketSquare?: string;
  tie?: string;
  tieStripe?: string;
  lanyardColor?: string;
  isPanjabi?: boolean;
  hasGlasses?: boolean;
  glassesShape?: "rect" | "round" | "tortoise";
  glassesColor?: string;
  hasMustache?: boolean;
  mustacheColor?: string;
  hasFullBeard?: boolean;
  beardColor?: string;
  hasAgeLines?: boolean;
  browThickness: number;
  hairStyle:
    | "youngParted"
    | "managerNeat"
    | "sajibWavy"
    | "chairmanSilver"
    | "nabilGentle"
    | "babaElder";
  jawStyle: "sharp" | "broad" | "soft" | "mature" | "oval" | "warmElder";
  noseStyle: "straight" | "strong" | "rounded" | "elder";
  torsoWidth: number;
  neckWidth: number;
  headScale: number;
}

const FAR_ARM_POSES: Record<Wf3Gesture, ArmJointPose> = {
  idle: { elbowX: 22, elbowY: 90, wristX: 26, wristY: 195, handRotate: 12, showHand: false },
  handOnChest: { elbowX: 22, elbowY: 90, wristX: 26, wristY: 195, handRotate: 12, showHand: false },
  leaningWarn: { elbowX: 24, elbowY: 88, wristX: 30, wristY: 190, handRotate: 10, showHand: false },
  dismissiveWave: { elbowX: 24, elbowY: 88, wristX: 30, wristY: 190, handRotate: 10, showHand: false },
  holdingPhone: { elbowX: 22, elbowY: 90, wristX: 26, wristY: 195, handRotate: 12, showHand: false },
  thinkingChin: { elbowX: 22, elbowY: 90, wristX: 26, wristY: 195, handRotate: 12, showHand: false },
  gesturingOut: { elbowX: 60, elbowY: 52, wristX: 112, wristY: 12, handRotate: -30, showHand: true, handVariant: "open" },
  calmOpenPalm: { elbowX: 58, elbowY: 54, wristX: 108, wristY: 16, handRotate: -26, showHand: true, handVariant: "open" },
  pointingUp: { elbowX: 60, elbowY: 32, wristX: 86, wristY: -34, handRotate: -12, showHand: true, handVariant: "point" },
  shockedRaise: { elbowX: 58, elbowY: 36, wristX: 84, wristY: -28, handRotate: -20, showHand: true, handVariant: "open" },
};

const NEAR_ARM_POSES: Record<Wf3Gesture, ArmJointPose> = {
  idle: { elbowX: -22, elbowY: 98, wristX: -10, wristY: 210, handRotate: 10, showHand: false },
  calmOpenPalm: { elbowX: -20, elbowY: 98, wristX: -8, wristY: 208, handRotate: 10, showHand: false },
  pointingUp: { elbowX: -20, elbowY: 98, wristX: -8, wristY: 208, handRotate: 10, showHand: false },
  handOnChest: { elbowX: -8, elbowY: 118, wristX: 76, wristY: 60, handRotate: -36, showHand: true, handVariant: "open" },
  gesturingOut: { elbowX: -4, elbowY: 112, wristX: 94, wristY: 80, handRotate: -18, showHand: true, handVariant: "open" },
  leaningWarn: { elbowX: -2, elbowY: 110, wristX: 96, wristY: 76, handRotate: -14, showHand: true, handVariant: "point" },
  dismissiveWave: { elbowX: -4, elbowY: 108, wristX: 94, wristY: 68, handRotate: -40, showHand: true, handVariant: "open" },
  shockedRaise: { elbowX: -6, elbowY: 98, wristX: 64, wristY: 18, handRotate: -44, showHand: true, handVariant: "open" },
  holdingPhone: { elbowX: -42, elbowY: 68, wristX: 16, wristY: -78, handRotate: -26, showHand: true, handVariant: "open" },
  thinkingChin: { elbowX: -18, elbowY: 104, wristX: 46, wristY: -12, handRotate: -24, showHand: true, handVariant: "open" },
};

/** Seamless curved sleeve tube with rounded elbow caps (zero boxy corners/elbow gaps). */
const SleeveSegment: React.FC<{
  d: string;
  fill: string;
  width: number;
  outlineColor?: string;
  outlineExtra?: number;
}> = ({ d, fill, width, outlineColor = OUTLINE, outlineExtra = STROKE_W * 2 }) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={d} stroke={outlineColor} strokeWidth={width + outlineExtra} />
    <path d={d} stroke={fill} strokeWidth={width} />
  </g>
);

/** Illustrated 5-finger cartoon hand anchored at wrist (0,0). Fixed outer-edge index pointing & phone grip! */
const FiveFingerHand: React.FC<{
  skin: string;
  skinShadow: string;
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
  variant?: "open" | "point" | "phoneGrip";
}> = ({ skin, skinShadow, x, y, rotate = 0, scale = 1, variant = "open" }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
    {variant === "phoneGrip" ? (
      <>
        {/* Compact curled hand gripping the back/outer edge of the smartphone */}
        <path
          d="M -9,14 C -13,2 -12,-14 -4,-18 C 3,-20 9,-16 10,-6 L 10,12 C 9,19 -2,21 -9,14 Z"
          fill={skin}
          stroke={OUTLINE}
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        {/* 4 compact curled fingers wrapping cleanly along outer spine of phone */}
        <rect x={-13} y={-15} width={11} height={6.5} rx={3.2} fill={skin} stroke={OUTLINE} strokeWidth={2.0} />
        <rect x={-14} y={-8} width={12} height={6.8} rx={3.3} fill={skin} stroke={OUTLINE} strokeWidth={2.0} />
        <rect x={-14} y={-0.6} width={11.5} height={6.8} rx={3.3} fill={skin} stroke={OUTLINE} strokeWidth={2.0} />
        <rect x={-12} y={6.8} width={10} height={6.2} rx={3.0} fill={skinShadow} stroke={OUTLINE} strokeWidth={2.0} />
        {/* Subtle inner thumb pad tucking along side */}
        <path
          d="M 2,12 C 7,10 10,4 8,-2"
          fill="none"
          stroke={skinShadow}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </>
    ) : variant === "point" ? (
      <>
        <path
          d="M -10,-6 Q 0,-12 14,-8 Q 22,2 16,14 Q 2,18 -10,10 Z"
          fill={skin}
          stroke={OUTLINE}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <path
          d="M -9,-4 L -9,-34 C -9,-40 -1,-40 -1,-34 L 0,-7"
          fill={skin}
          stroke={OUTLINE}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x={1} y={-9} width={8} height={11} rx={4} fill={skinShadow} stroke={OUTLINE} strokeWidth={2.1} />
        <rect x={8} y={-7} width={7.5} height={11} rx={3.8} fill={skinShadow} stroke={OUTLINE} strokeWidth={2.1} />
        <rect x={14} y={-4} width={7} height={10} rx={3.5} fill={skinShadow} stroke={OUTLINE} strokeWidth={2.1} />
        <path
          d="M -8,4 Q 2,-1 11,1 C 15,2 14,9 8,9 L -4,10"
          fill={skin}
          stroke={OUTLINE}
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ) : (
      <>
        <path
          d="M -8,-7
             C -4,-17 3,-26 7,-29 C 11,-31 14,-23 10,-12
             L 15,-33 C 18,-38 24,-35 22,-27 L 17,-10
             L 26,-29 C 30,-33 35,-28 32,-21 L 23,-6
             L 32,-20 C 36,-23 40,-18 36,-12 L 24,1
             L 34,-5 C 38,-7 40,-1 35,3 L 21,11
             C 13,16 2,17 -6,11 Z"
          fill={skin}
          stroke={OUTLINE}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <path
          d="M 3,-3 Q 12,-1 16,5"
          fill="none"
          stroke={skinShadow}
          strokeWidth={1.9}
          strokeLinecap="round"
        />
      </>
    )}
  </g>
);

const Wf3ActorBase: React.FC<Wf3CharacterProps & { palette: CharacterPalette }> = ({
  x,
  y,
  scale = 1,
  flipX = false,
  expression = "neutral",
  gesture = "idle",
  gestureKeyframes,
  timeSec = 0,
  fps = 24,
  mouthOpen = 0,
  holdShockMouth = false,
  headTilt = 0,
  bodyLean = 0,
  lookX = 0,
  lookY = 0,
  tremble = false,
  tears = false,
  sweatDrop = false,
  angerMark = false,
  blinkOffset = 10,
  palette,
}) => {
  const m = useCharacterMotion({
    x,
    y,
    scale,
    facing: "right",
    flipX,
    mouthOpen,
    headTilt,
    bodyLean,
    tremble,
    blinkOffset,
    footAnchorY: 0,
  });

  const hipY = 0;
  const shoulderY = -280;
  const neckY = -296;
  const headCenterY = -362;
  const tw = palette.torsoWidth;
  const nw = palette.neckWidth;

  const armColor = palette.jacket ?? palette.shirt;
  const farArmColor = palette.jacketShadow ?? palette.shirtShadow;
  const cuffColor = palette.jacket ? "#f8fafc" : palette.shirt;

  let farBrowD = "M 29,-40 Q 41,-45 52,-40";
  let nearBrowD = "M -13,-40 Q 1,-45 15,-40";
  let eyeHeight = 20;
  let pupilScale = 1;

  if (expression === "happy") {
    farBrowD = "M 28,-48 Q 42,-56 54,-47";
    nearBrowD = "M -14,-47 Q 1,-57 17,-48";
    eyeHeight = 19.5;
  } else if (expression === "proud" || expression === "smug") {
    farBrowD = "M 29,-44 Q 42,-51 53,-43";
    nearBrowD = "M -13,-41 Q 2,-49 16,-44";
    eyeHeight = 18;
  } else if (expression === "angry") {
    farBrowD = "M 27,-34 Q 40,-42 54,-49";
    nearBrowD = "M -14,-49 Q 2,-41 18,-32";
    eyeHeight = 14.5;
    pupilScale = 0.84;
  } else if (expression === "defensive" || expression === "annoyed") {
    farBrowD = "M 29,-37 Q 41,-41 53,-45";
    nearBrowD = "M -13,-45 Q 2,-40 16,-35";
    eyeHeight = 16.5;
  } else if (expression === "serious") {
    farBrowD = "M 29,-38 Q 41,-41 53,-44";
    nearBrowD = "M -13,-44 Q 2,-40 16,-36";
    eyeHeight = 17;
  } else if (expression === "hurt" || expression === "sad") {
    farBrowD = "M 29,-45 Q 41,-40 52,-34";
    nearBrowD = "M -13,-34 Q 1,-42 15,-46";
    eyeHeight = expression === "sad" ? 17.5 : 18.5;
  } else if (expression === "worried") {
    farBrowD = "M 29,-45 Q 41,-41 53,-35";
    nearBrowD = "M -13,-35 Q 1,-43 16,-46";
    eyeHeight = 21;
  } else if (expression === "shocked") {
    farBrowD = "M 28,-51 Q 42,-57 55,-49";
    nearBrowD = "M -15,-50 Q 1,-58 17,-51";
    eyeHeight = 24;
    pupilScale = 0.76;
  } else if (expression === "warm" || expression === "calm") {
    farBrowD = "M 29,-42 Q 41,-47 52,-42";
    nearBrowD = "M -13,-42 Q 1,-47 15,-42";
  }

  const farArm = useSmoothArmPose({
    keyframes: gestureKeyframes,
    fallbackGesture: gesture,
    poses: FAR_ARM_POSES,
    timeSec,
    fps,
    swayAmp: 4.4,
    swayPhaseOffset: blinkOffset * 0.25,
  });

  const nearArm = useSmoothArmPose({
    keyframes: gestureKeyframes,
    fallbackGesture: gesture,
    poses: NEAR_ARM_POSES,
    timeSec,
    fps,
    swayAmp: 4.0,
    swayPhaseOffset: blinkOffset * 0.25 + 1.4,
  });

  // Detect active phone-call hold for drawing smartphone prop smoothly glued to near wrist
  const activeGesture =
    gestureKeyframes && gestureKeyframes.length > 0
      ? [...gestureKeyframes].reverse().find((k) => timeSec >= k.startSec)?.gesture ?? gesture
      : gesture;
  const showPhoneProp = activeGesture === "holdingPhone" && nearArm.wristY < -35;

  const renderFarArm = () => {
    const sx = tw * 0.36;
    const sy = shoulderY + 34;
    const c1x = farArm.elbowX * 0.55;
    const c1y = farArm.elbowY * 0.92;
    const c2x = (farArm.elbowX + farArm.wristX) * 0.52;
    const c2y = (farArm.elbowY + farArm.wristY) * 0.58;

    return (
      <g transform={`translate(${sx}, ${sy})`}>
        <SleeveSegment
          d={`M 0,0 Q ${c1x.toFixed(1)},${c1y.toFixed(1)} ${farArm.elbowX},${farArm.elbowY} Q ${c2x.toFixed(1)},${c2y.toFixed(1)} ${farArm.wristX},${farArm.wristY}`}
          fill={farArmColor}
          width={39}
        />
        {farArm.handOpacity > 0.02 && (
          <g opacity={farArm.handOpacity}>
            <circle
              cx={farArm.wristX - 3}
              cy={farArm.wristY + 2}
              r={13}
              fill={cuffColor}
              stroke={OUTLINE}
              strokeWidth={2}
            />
            <FiveFingerHand
              skin={palette.skin}
              skinShadow={palette.skinShadow}
              x={farArm.wristX + 4}
              y={farArm.wristY - 3}
              rotate={farArm.handRotate}
              scale={0.94}
              variant={farArm.handVariant}
            />
          </g>
        )}
      </g>
    );
  };

  const renderNearArm = () => {
    const sx = -tw * 0.34;
    const sy = shoulderY + 34;
    const c1x = nearArm.elbowX - 18;
    const c1y = nearArm.elbowY * 0.68;
    const c2x = showPhoneProp
      ? nearArm.elbowX * 0.7 + nearArm.wristX * 0.3
      : (nearArm.elbowX + nearArm.wristX) * 0.48;
    const c2y = showPhoneProp
      ? nearArm.wristY + 62
      : Math.max(nearArm.elbowY, nearArm.wristY) + 8;
    // Align smartphone snugly along ear (-52,-356) -> cheek/mouth (-26,-307) diagonal in torso coords
    const phoneCenterX = nearArm.wristX + 3 + (tw - 172) * 0.24;
    const phoneCenterY = nearArm.wristY - 8;

    return (
      <g transform={`translate(${sx}, ${sy})`}>
        <SleeveSegment
          d={`M 0,0 Q ${c1x.toFixed(1)},${c1y.toFixed(1)} ${nearArm.elbowX},${nearArm.elbowY} Q ${c2x.toFixed(1)},${c2y.toFixed(1)} ${nearArm.wristX},${nearArm.wristY}`}
          fill={armColor}
          width={43}
        />
        {nearArm.handOpacity > 0.02 && (
          <g opacity={nearArm.handOpacity}>
            {showPhoneProp && (
              <g transform={`translate(${phoneCenterX.toFixed(1)}, ${phoneCenterY.toFixed(1)}) rotate(-26)`}>
                <rect x={-10.5} y={-30} width={21} height={60} rx={5} fill="#0f172a" stroke="#334155" strokeWidth={2.4} />
                {/* Subtle screen edge glow on cheek-facing side */}
                <rect x={6.5} y={-24} width={2.8} height={48} rx={1.2} fill="#7dd3fc" opacity={0.55} />
                {/* Minimal camera bump on dark back shell */}
                <rect x={-8} y={-25} width={7} height={13} rx={2} fill="#1e293b" stroke="#475569" strokeWidth={1.1} />
                <circle cx={-4.5} cy={-21} r={1.8} fill="#020617" />
                <circle cx={-4.5} cy={-15.5} r={1.8} fill="#020617" />
              </g>
            )}
            <circle
              cx={showPhoneProp ? nearArm.wristX - 4 : nearArm.wristX - 2}
              cy={showPhoneProp ? nearArm.wristY + 12 : nearArm.wristY + 1}
              r={13.5}
              fill={cuffColor}
              stroke={OUTLINE}
              strokeWidth={2}
            />
            <FiveFingerHand
              skin={palette.skin}
              skinShadow={palette.skinShadow}
              x={showPhoneProp ? phoneCenterX + 4 : nearArm.wristX + 8}
              y={showPhoneProp ? phoneCenterY + 6 : nearArm.wristY - 6}
              rotate={nearArm.handRotate}
              scale={showPhoneProp ? 0.98 : 1.04}
              variant={showPhoneProp ? "phoneGrip" : nearArm.handVariant}
            />
          </g>
        )}
      </g>
    );
  };

  const getHeadPath = () => {
    switch (palette.jawStyle) {
      case "sharp":
        return "M -52,-14 C -56,-64 -28,-90 10,-90 C 48,-90 61,-54 57,-10 C 54,26 38,54 12,59 C -22,58 -48,28 -52,-14 Z";
      case "broad":
        return "M -56,-14 C -60,-64 -30,-92 10,-92 C 50,-92 64,-56 60,-8 C 58,34 42,60 8,62 C -28,62 -52,36 -56,-14 Z";
      case "soft":
        return "M -54,-12 C -58,-62 -30,-90 8,-90 C 46,-90 62,-56 58,-10 C 56,28 38,58 6,60 C -28,60 -50,32 -54,-12 Z";
      case "mature":
        return "M -58,-12 C -62,-62 -32,-92 10,-92 C 50,-92 65,-56 62,-8 C 60,36 44,62 6,64 C -30,64 -54,36 -58,-12 Z";
      case "oval":
        return "M -53,-14 C -56,-62 -28,-89 9,-89 C 46,-89 61,-54 58,-10 C 56,30 37,59 9,61 C -24,60 -49,31 -53,-14 Z";
      case "warmElder":
        return "M -57,-12 C -60,-60 -30,-90 10,-90 C 48,-90 63,-54 60,-8 C 58,34 40,62 8,63 C -28,62 -52,34 -57,-12 Z";
    }
  };

  const getNosePath = () => {
    switch (palette.noseStyle) {
      case "straight":
        return "M 24,-18 L 37,2 Q 33,9 23,7";
      case "strong":
        return "M 23,-20 Q 37,-2 40,5 Q 34,12 22,9";
      case "rounded":
        return "M 24,-17 Q 34,-3 35,4 Q 31,10 22,8";
      case "elder":
        return "M 23,-20 Q 39,-2 41,6 Q 34,14 22,10";
    }
  };

  const renderMouth = () => {
    const open = m.mouthOpenNorm;
    if (open > 0.13) {
      const isAngrySpeak = expression === "angry";
      const isHappySpeak = expression === "happy";
      const isWarmSpeak = expression === "warm" || expression === "proud";
      const mh = (isAngrySpeak ? 10 : isHappySpeak ? 11 : 7) + open * (isAngrySpeak ? 19 : isHappySpeak ? 18 : 16);
      const mw = (isAngrySpeak ? 17 : isHappySpeak ? 20 : isWarmSpeak ? 16 : 14) + open * 8;
      const cornerLift = isHappySpeak ? -5.5 : isWarmSpeak ? -3.0 : 0;
      if (isHappySpeak || isWarmSpeak) {
        // Wide upturned smiling speaking D-mouth so joyful lines visibly beam!
        return (
          <g transform="translate(22, 22)">
            <path
              d={`M ${-mw * 0.62},${cornerLift} Q 0,${isHappySpeak ? 1.5 : 0.8} ${mw * 0.68},${cornerLift - 0.8} Q ${mw * 0.56},${mh} 0,${mh + 2} Q ${-mw * 0.5},${mh} ${-mw * 0.62},${cornerLift} Z`}
              fill="#6e1d26"
              stroke={OUTLINE}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <path
              d={`M ${-mw * 0.48},${cornerLift + 1.4} Q 0,${isHappySpeak ? 3.8 : 2.6} ${mw * 0.54},${cornerLift + 0.7} L ${mw * 0.42},${isHappySpeak ? 5.6 : 4.2} Q 0,${isHappySpeak ? 7.2 : 5.4} ${-mw * 0.36},${isHappySpeak ? 5.6 : 4.2} Z`}
              fill="#ffffff"
            />
            {mh > 10 && (
              <ellipse cx={1} cy={mh - 3.2} rx={mw * 0.32} ry={isHappySpeak ? 4.4 : 3.5} fill="#fb7185" />
            )}
          </g>
        );
      }
      return (
        <g transform="translate(22, 23)">
          <path
            d={`M ${-mw * 0.55},0 Q 0,-3 ${mw * 0.65},0 Q ${mw * 0.5},${mh} 0,${mh} Q ${-mw * 0.45},${mh} ${-mw * 0.55},0 Z`}
            fill="#581c22"
            stroke={OUTLINE}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path
            d={`M ${-mw * 0.38},1 Q 0,2.5 ${mw * 0.48},1 L ${mw * 0.38},${isAngrySpeak ? 5.6 : 4.5} Q 0,${isAngrySpeak ? 6.4 : 5.5} ${-mw * 0.28},${isAngrySpeak ? 5.6 : 4.5} Z`}
            fill="#ffffff"
          />
          {isAngrySpeak && mh > 14 && (
            <path
              d={`M ${-mw * 0.3},${mh - 4.5} L ${mw * 0.34},${mh - 4.5} L ${mw * 0.26},${mh - 1.3} L ${-mw * 0.24},${mh - 1.3} Z`}
              fill="#f1f5f9"
            />
          )}
          {!isAngrySpeak && mh > 11 && <ellipse cx={1} cy={mh - 4} rx={mw * 0.28} ry={3.5} fill="#e16a73" />}
        </g>
      );
    }
    if (expression === "shocked" && holdShockMouth) {
      return <ellipse cx={23} cy={26} rx={7.5} ry={10.5} fill="#581c22" stroke={OUTLINE} strokeWidth={2.5} />;
    }
    if (expression === "happy") {
      // Big beaming closed-speaking D-grin with crisp white teeth & tongue
      return (
        <g transform="translate(23, 21)">
          <path
            d="M -17,-1 Q 0,3 19,-2 Q 15,17 0,18 Q -14,16 -17,-1 Z"
            fill="#6e1d26"
            stroke={OUTLINE}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path
            d="M -14,0.4 Q 0,3.8 15.5,-0.5 L 13.5,5.2 Q 0,8 -12,5 Z"
            fill="#ffffff"
          />
          <ellipse cx={0} cy={12.8} rx={7.5} ry={3.8} fill="#fb7185" />
        </g>
      );
    }
    if (expression === "angry") {
      return (
        <g>
          <path d="M 10,30 Q 24,20 39,29" fill="none" stroke={OUTLINE} strokeWidth={3.1} strokeLinecap="round" />
          <path d="M 9,27 L 11,32 M 39,26 L 38,31" stroke={OUTLINE} strokeWidth={2.0} strokeLinecap="round" />
        </g>
      );
    }
    if (expression === "warm" || expression === "calm") {
      return <path d={expression === "warm" ? "M 9,22 Q 24,36 39,20" : "M 11,23 Q 24,33 37,22"} fill="none" stroke={OUTLINE} strokeWidth={2.7} strokeLinecap="round" />;
    }
    if (expression === "proud" || expression === "smug") {
      return <path d="M 14,25 Q 26,28 38,20" fill="none" stroke={OUTLINE} strokeWidth={2.7} strokeLinecap="round" />;
    }
    if (expression === "hurt" || expression === "sad" || expression === "worried" || expression === "serious" || expression === "defensive" || expression === "annoyed") {
      return <path d="M 13,27 Q 24,21 35,27" fill="none" stroke={OUTLINE} strokeWidth={2.7} strokeLinecap="round" />;
    }
    return <path d="M 13,25 Q 24,26 35,24" fill="none" stroke={OUTLINE} strokeWidth={2.7} strokeLinecap="round" />;
  };

  const renderHair = () => {
    switch (palette.hairStyle) {
      case "youngParted":
        return (
          <g>
            <path d="M -64,-6 C -74,-52 -46,-96 4,-96 C 46,-96 68,-68 62,-36 C 50,-50 28,-58 0,-54 C -24,-50 -36,-32 -42,-8 Z" fill={palette.hair} stroke={OUTLINE} strokeWidth={STROKE_W} strokeLinejoin="round" />
            <path d="M -42,-68 Q 2,-104 56,-62 Q 30,-52 4,-58 Q -22,-62 -42,-68 Z" fill={palette.hair} stroke={OUTLINE} strokeWidth={2.2} />
            <path d="M -20,-80 Q 12,-90 36,-72" fill="none" stroke={palette.hairLight ?? "#3f3f46"} strokeWidth={3.2} strokeLinecap="round" />
            <path d="M -44,-14 L -39,8 L -50,6 Z" fill={palette.hair} />
          </g>
        );
      case "managerNeat":
        return (
          <g>
            <path d="M -64,-4 C -74,-52 -46,-92 4,-92 C 48,-92 66,-62 60,-34 C 46,-48 22,-56 -6,-52 C -28,-48 -40,-28 -42,-4 Z" fill={palette.hair} stroke={OUTLINE} strokeWidth={STROKE_W} strokeLinejoin="round" />
            <path d="M -52,-14 Q -46,-36 -38,-44 M -46,-8 Q -42,-28 -32,-38" fill="none" stroke={palette.hairAccent ?? "#cbd5e1"} strokeWidth={2.8} strokeLinecap="round" opacity={0.78} />
            <path d="M -16,-78 Q 16,-84 42,-66" fill="none" stroke="#3f3f46" strokeWidth={2.6} strokeLinecap="round" />
          </g>
        );
      case "sajibWavy":
        return (
          <g>
            <path d="M -66,-2 C -78,-54 -52,-98 -2,-96 C 22,-98 44,-90 54,-76 C 68,-64 70,-44 62,-28 C 50,-46 30,-56 6,-52 C -16,-48 -28,-36 -40,-6 Z" fill={palette.hair} stroke={OUTLINE} strokeWidth={STROKE_W} strokeLinejoin="round" />
            <path d="M -30,-84 Q -8,-102 18,-86 M 12,-82 Q 32,-92 48,-72" fill="none" stroke="#374151" strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      case "chairmanSilver":
        return (
          <g>
            <path d="M -66,-4 C -74,-50 -48,-92 2,-94 C 24,-96 46,-86 58,-70 C 66,-56 66,-40 58,-30 C 44,-48 18,-56 -8,-52 C -32,-48 -42,-26 -44,-4 Z" fill={palette.hair} stroke={OUTLINE} strokeWidth={STROKE_W} strokeLinejoin="round" />
            <path d="M -46,-46 Q -20,-78 24,-78 M -36,-62 Q 0,-88 42,-70 M -54,-22 Q -46,-44 -28,-58" fill="none" stroke="#64748b" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
            <path d="M -22,-80 Q 12,-88 40,-72" fill="none" stroke="#ffffff" strokeWidth={3.4} strokeLinecap="round" opacity={0.85} />
          </g>
        );
      case "nabilGentle":
        return (
          <g>
            <path d="M -63,-4 C -72,-50 -44,-92 6,-92 C 44,-92 64,-64 58,-34 C 46,-50 22,-58 -4,-54 C -24,-50 -36,-32 -42,-8 Z" fill={palette.hair} stroke={OUTLINE} strokeWidth={STROKE_W} strokeLinejoin="round" />
            <path d="M -32,-76 Q 6,-96 44,-66" fill="none" stroke="#5c4033" strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      case "babaElder":
        return (
          <g>
            <path d="M -64,-2 C -72,-46 -44,-88 6,-88 C 44,-88 62,-62 56,-34 C 42,-48 18,-56 -6,-52 C -28,-48 -40,-26 -44,-4 Z" fill={palette.hair} stroke={OUTLINE} strokeWidth={STROKE_W} strokeLinejoin="round" />
            <path d="M -40,-54 Q -10,-76 30,-70 M -50,-28 Q -38,-50 -14,-62" fill="none" stroke="#94a3b8" strokeWidth={2.4} strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <g transform={m.rootTransform}>
      <g transform={`translate(0, ${m.breathY + m.talkBobY * 0.4}) rotate(${m.bodyRotation} 0 ${hipY})`}>
        {renderFarArm()}

        {/* Continuous rounded torso */}
        <path
          d={`M ${-tw * 0.49},${hipY + 20}
              L ${-tw * 0.49},${shoulderY + 56}
              C ${-tw * 0.49},${shoulderY + 6} ${-tw * 0.3},${shoulderY - 6} 0,${shoulderY - 8}
              C ${tw * 0.3},${shoulderY - 6} ${tw * 0.49},${shoulderY + 6} ${tw * 0.49},${shoulderY + 56}
              L ${tw * 0.47},${hipY + 20} Z`}
          fill={palette.shirt}
          stroke={OUTLINE}
          strokeWidth={STROKE_W}
          strokeLinejoin="round"
        />

        {/* Subtle cel-shading */}
        <path
          d={`M ${-tw * 0.48},${hipY + 18}
              L ${-tw * 0.48},${shoulderY + 56}
              C ${-tw * 0.48},${shoulderY + 14} ${-tw * 0.32},${shoulderY} ${-tw * 0.14},${shoulderY - 4}
              L ${-tw * 0.22},${hipY + 18} Z`}
          fill={palette.shirtShadow}
          opacity={0.42}
        />

        {/* Panjabi embroidered placket (Baba) */}
        {palette.isPanjabi ? (
          <g>
            <rect x={4} y={shoulderY + 14} width={22} height={116} rx={4} fill="#efe6d5" stroke="#b49a74" strokeWidth={2.2} />
            {[shoulderY + 38, shoulderY + 68, shoulderY + 98].map((by, i) => (
              <circle key={i} cx={15} cy={by} r={3.4} fill="#b49a74" />
            ))}
          </g>
        ) : (
          !palette.tie && (
            <g>
              <line x1={18} y1={shoulderY + 28} x2={17} y2={hipY + 10} stroke={OUTLINE} strokeWidth={1.8} opacity={0.35} />
              {[shoulderY + 64, shoulderY + 118, shoulderY + 172].map((by, i) => (
                <circle key={i} cx={17} cy={by} r={3.3} fill="#f8fafc" stroke={OUTLINE} strokeWidth={1.5} />
              ))}
            </g>
          )
        )}

        {/* Executive Blazer */}
        {palette.jacket && (
          <g>
            <path
              d={`M ${-tw * 0.49},${hipY + 20} L ${-tw * 0.49},${shoulderY + 56} C ${-tw * 0.49},${shoulderY + 8} ${-tw * 0.3},${shoulderY - 6} -22,${shoulderY - 8} L 12,${shoulderY + 104} L 4,${hipY + 20} Z`}
              fill={palette.jacket}
              stroke={OUTLINE}
              strokeWidth={STROKE_W}
              strokeLinejoin="round"
            />
            <path
              d={`M ${tw * 0.47},${hipY + 20} L ${tw * 0.49},${shoulderY + 56} C ${tw * 0.49},${shoulderY + 8} ${tw * 0.32},${shoulderY - 4} 26,${shoulderY - 6} L 24,${shoulderY + 100} L 30,${hipY + 20} Z`}
              fill={palette.jacketShadow ?? palette.jacket}
              stroke={OUTLINE}
              strokeWidth={STROKE_W}
              strokeLinejoin="round"
            />
            <path d={`M -22,${shoulderY - 8} L -39,${shoulderY + 34} L -16,${shoulderY + 42} L 12,${shoulderY + 104} L 2,${shoulderY + 30} Z`} fill={palette.jacketShadow ?? palette.jacket} stroke={OUTLINE} strokeWidth={2.4} strokeLinejoin="round" />
            <path d={`M 26,${shoulderY - 6} L 42,${shoulderY + 28} L 28,${shoulderY + 36} L 24,${shoulderY + 100} L 22,${shoulderY + 26} Z`} fill={palette.jacket} stroke={OUTLINE} strokeWidth={2.3} strokeLinejoin="round" />
            {palette.pocketSquare && (
              <g transform={`translate(${-tw * 0.31}, ${shoulderY + 114})`}>
                <path d="M 0,0 L 14,-14 L 26,-2 L 34,-12 L 42,0 Z" fill={palette.pocketSquare} stroke={OUTLINE} strokeWidth={2} strokeLinejoin="round" />
                <line x1={-4} y1={1} x2={46} y2={1} stroke={OUTLINE} strokeWidth={2.6} />
              </g>
            )}
          </g>
        )}

        {/* Office ID Lanyard (Nabil) */}
        {palette.lanyardColor && (
          <g>
            <path d={`M -22,${shoulderY + 12} L 14,${shoulderY + 136} L 42,${shoulderY + 12}`} fill="none" stroke={palette.lanyardColor} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            <rect x={-2} y={shoulderY + 134} width={34} height={44} rx={4} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
            <rect x={4} y={shoulderY + 142} width={22} height={14} rx={2} fill={palette.lanyardColor} opacity={0.7} />
          </g>
        )}

        {/* Compact natural neck tucked into collar & behind jaw */}
        <path
          d={`M ${-nw * 0.5},${neckY + 24} L ${-nw * 0.46},${neckY - 72} L ${nw * 0.48},${neckY - 72} L ${nw * 0.54},${neckY + 24} Q 4,${neckY + 36} ${-nw * 0.5},${neckY + 24} Z`}
          fill={palette.skin}
          stroke={OUTLINE}
          strokeWidth={STROKE_W}
          strokeLinejoin="round"
        />
        <path d={`M ${-nw * 0.44},${neckY - 12} Q 6,${neckY + 4} ${nw * 0.46},${neckY - 10} L ${nw * 0.46},${neckY - 50} L ${-nw * 0.46},${neckY - 50} Z`} fill={palette.skinShadow} opacity={0.42} />

        {/* Collar */}
        {palette.isPanjabi ? (
          <path d={`M ${-nw * 0.54},${shoulderY - 16} Q 4,${shoulderY + 2} ${nw * 0.56},${shoulderY - 14} L ${nw * 0.58},${shoulderY + 10} Q 4,${shoulderY + 26} ${-nw * 0.56},${shoulderY + 10} Z`} fill="#efe6d5" stroke={OUTLINE} strokeWidth={2.4} strokeLinejoin="round" />
        ) : (
          <path d={`M ${-nw * 0.58},${shoulderY - 12} Q 4,${shoulderY + 8} ${nw * 0.62},${shoulderY - 10} L ${nw * 0.7},${shoulderY + 16} Q 34,${shoulderY + 30} 18,${shoulderY + 18} Q -6,${shoulderY + 32} ${-nw * 0.72},${shoulderY + 16} Z`} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.5} strokeLinejoin="round" />
        )}

        {/* Tie */}
        {palette.tie && (
          <g>
            <path d={`M 6,${shoulderY + 14} L 26,${shoulderY + 14} L 21,${shoulderY + 34} L 11,${shoulderY + 34} Z`} fill={palette.tie} stroke={OUTLINE} strokeWidth={2.2} strokeLinejoin="round" />
            <path d={`M 11,${shoulderY + 34} L 21,${shoulderY + 34} L 30,${hipY - 16} L 16,${hipY + 8} L 3,${hipY - 16} Z`} fill={palette.tie} stroke={OUTLINE} strokeWidth={2.2} strokeLinejoin="round" />
            {palette.tieStripe && (
              <g stroke={palette.tieStripe} strokeWidth={3} opacity={0.65}>
                <line x1={9} y1={shoulderY + 72} x2={24} y2={shoulderY + 60} />
                <line x1={7} y1={shoulderY + 124} x2={26} y2={shoulderY + 110} />
                <line x1={6} y1={shoulderY + 178} x2={27} y2={shoulderY + 162} />
              </g>
            )}
          </g>
        )}

        {/* Head pivoted at neckY */}
        <g transform={`translate(0, ${neckY}) rotate(${m.headRotation}) translate(0, ${-neckY})`}>
          <g transform={`translate(2, ${headCenterY}) scale(${palette.headScale})`}>
            <path d={getHeadPath()} fill={palette.skin} stroke={OUTLINE} strokeWidth={STROKE_W} strokeLinejoin="round" />
            <path d="M -52,-14 C -54,-52 -32,-82 -10,-86 C -28,-66 -34,-28 -30,12 C -24,38 -10,54 8,58 C -26,60 -48,30 -52,-14 Z" fill={palette.skinShadow} opacity={0.24} />
            <ellipse cx={-6} cy={9} rx={expression === "happy" ? 16 : 12} ry={expression === "happy" ? 9.5 : 7.5} fill={expression === "happy" ? "#f43f5e" : palette.blush} opacity={expression === "happy" ? 0.34 : 0.32} />
            <ellipse cx={45} cy={7} rx={expression === "happy" ? 11.5 : 8.5} ry={expression === "happy" ? 7 : 5.5} fill={expression === "happy" ? "#f43f5e" : palette.blush} opacity={expression === "happy" ? 0.3 : 0.26} />

            {/* Crimson tension flush on upper face & cheeks when angry */}
            {expression === "angry" && (
              <g pointerEvents="none">
                <ellipse cx={12} cy={-38} rx={44} ry={22} fill="#dc2626" opacity={0.24} />
                <ellipse cx={-6} cy={10} rx={18} ry={10} fill="#dc2626" opacity={0.28} />
                <ellipse cx={44} cy={8} rx={12} ry={7} fill="#dc2626" opacity={0.24} />
                {/* Diagonal tension lines under brow */}
                <path d="M 17,-34 L 21,-26 M 27,-35 L 24,-26" stroke="#7f1d1d" strokeWidth={2.2} strokeLinecap="round" opacity={0.85} />
              </g>
            )}

            {palette.hasFullBeard && (
              <path
                d="M -40,18 Q -30,62 12,64 C 44,64 56,42 56,14 Q 44,32 22,34 Q -6,34 -28,12 Z"
                fill={palette.beardColor ?? "#e2e8f0"}
                stroke={OUTLINE}
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
            )}

            {palette.hasAgeLines && (
              <g stroke={palette.skinShadow} strokeWidth={1.9} fill="none" strokeLinecap="round" opacity={0.65}>
                <path d="M -2,-56 Q 18,-62 36,-56" />
                <path d="M 3,-65 Q 18,-69 32,-65" />
                <path d="M 4,14 Q -2,22 2,28" />
              </g>
            )}

            <path d="M -50,-7 C -64,-10 -65,16 -47,19" fill={palette.skin} stroke={OUTLINE} strokeWidth={STROKE_W} strokeLinecap="round" />
            <path d="M -51,1 Q -57,5 -50,12" fill="none" stroke={palette.skinShadow} strokeWidth={2} strokeLinecap="round" />

            {/* Eyes */}
            <g transform={`translate(${lookX * 1.3}, ${lookY * 1.2})`}>
              <g transform={`translate(2, -18) scale(1, ${m.eyeScaleY})`}>
                <ellipse cx={0} cy={0} rx={12} ry={eyeHeight * 0.54} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.5} />
                <circle cx={4 + lookX * 0.8} cy={expression === "happy" ? lookY * 0.6 - 1.2 : lookY * 0.6} r={5.3 * pupilScale} fill="#111827" />
                <circle cx={6 + lookX * 0.8} cy={(expression === "happy" ? -3.2 : -2) + lookY * 0.6} r={expression === "happy" ? 2.4 : 2} fill="#ffffff" />
                {expression === "happy" && (
                  <>
                    <circle cx={1.8 + lookX * 0.8} cy={1.8 + lookY * 0.6} r={1.1} fill="#ffffff" opacity={0.85} />
                    {/* Joyful cheek-push crescent under eye */}
                    <path d="M -12,6 Q 0,1 12,6 L 12,13 L -12,13 Z" fill={palette.skin} />
                    <path d="M -10,6.5 Q 0,1.6 10,6.5" fill="none" stroke={OUTLINE} strokeWidth={2.0} strokeLinecap="round" opacity={0.75} />
                  </>
                )}
              </g>
              <g transform={`translate(41, -19) scale(1, ${m.eyeScaleY})`}>
                <ellipse cx={0} cy={0} rx={10.2} ry={eyeHeight * 0.52} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.5} />
                <circle cx={3.5 + lookX * 0.8} cy={expression === "happy" ? lookY * 0.6 - 1.2 : lookY * 0.6} r={4.9 * pupilScale} fill="#111827" />
                <circle cx={5.5 + lookX * 0.8} cy={(expression === "happy" ? -3.2 : -2) + lookY * 0.6} r={expression === "happy" ? 2.1 : 1.8} fill="#ffffff" />
                {expression === "happy" && (
                  <>
                    <circle cx={1.6 + lookX * 0.8} cy={1.6 + lookY * 0.6} r={1.0} fill="#ffffff" opacity={0.85} />
                    <path d="M -10.5,5.8 Q 0,1.2 10.5,5.8 L 10.5,12.5 L -10.5,12.5 Z" fill={palette.skin} />
                    <path d="M -8.8,6.2 Q 0,1.8 8.8,6.2" fill="none" stroke={OUTLINE} strokeWidth={1.9} strokeLinecap="round" opacity={0.75} />
                  </>
                )}
              </g>
            </g>

            {/* Optional glistening tears (Scene 9 realization beat) */}
            {tears && (
              <g fill="#7dd3fc" stroke="#0284c7" strokeWidth={1.2}>
                <path d="M 4,-2 Q 1,8 5,13 Q 9,8 4,-2 Z" />
                <path d="M 42,-2 Q 39,7 43,12 Q 47,7 42,-2 Z" />
              </g>
            )}

            <path d={getNosePath()} fill="none" stroke={OUTLINE} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

            <path d={nearBrowD} fill="none" stroke={palette.hair === "#94a3b8" || palette.hair === "#cbd5e1" || palette.hair === "#e2e8f0" ? "#64748b" : palette.hair} strokeWidth={palette.browThickness} strokeLinecap="round" />
            <path d={farBrowD} fill="none" stroke={palette.hair === "#94a3b8" || palette.hair === "#cbd5e1" || palette.hair === "#e2e8f0" ? "#64748b" : palette.hair} strokeWidth={palette.browThickness - 0.3} strokeLinecap="round" />

            {palette.hasGlasses && (
              <g fill="rgba(255,255,255,0.12)" stroke={palette.glassesColor ?? "#334155"} strokeWidth={palette.glassesShape === "tortoise" ? 3.2 : 2.6}>
                {palette.glassesShape === "round" || palette.glassesShape === "tortoise" ? (
                  <>
                    <circle cx={2} cy={-18} r={15.5} />
                    <circle cx={41} cy={-19} r={14} />
                    <line x1={17} y1={-19} x2={27} y2={-19} />
                    <line x1={-48} y1={-12} x2={-13} y2={-18} />
                  </>
                ) : (
                  <>
                    <rect x={-14} y={-32} width={32} height={25} rx={6} />
                    <rect x={26} y={-32} width={29} height={25} rx={6} />
                    <line x1={18} y1={-20} x2={26} y2={-20} />
                    <line x1={-49} y1={-12} x2={-14} y2={-20} />
                  </>
                )}
              </g>
            )}

            {palette.hasMustache && (
              <path d="M 8,17 Q 23,8 40,16 Q 31,21 23,18 Q 15,21 8,17 Z" fill={palette.mustacheColor ?? palette.hair} stroke={OUTLINE} strokeWidth={1.7} strokeLinejoin="round" />
            )}

            {renderMouth()}
            {renderHair()}

            {/* Animated glistening forehead sweat drop (tension / stress / caught-out beats) */}
            {sweatDrop && (() => {
              const p1 = (timeSec * 0.62 + blinkOffset * 0.13) % 1;
              const p2 = (timeSec * 0.62 + blinkOffset * 0.13 + 0.52) % 1;
              const drawDrop = (p: number, bx: number, byStart: number, byEnd: number, sc: number) => {
                const dy = byStart + (byEnd - byStart) * p;
                const op = p < 0.14 ? p / 0.14 : p > 0.82 ? (1 - p) / 0.18 : 1;
                return (
                  <g transform={`translate(${bx}, ${dy.toFixed(1)}) scale(${sc})`} opacity={op.toFixed(2)}>
                    <path
                      d="M 0,-12 C 4.5,-3 8.5,2.5 8.5,7.5 C 8.5,12.5 4.7,16 0,16 C -4.7,16 -8.5,12.5 -8.5,7.5 C -8.5,2.5 -4.5,-3 0,-12 Z"
                      fill="#7dd3fc"
                      stroke="#0369a1"
                      strokeWidth={2.0}
                      strokeLinejoin="round"
                    />
                    <ellipse cx={-2.6} cy={6.2} rx={2.2} ry={3.8} fill="#ffffff" opacity={0.9} transform="rotate(-15 -2.6 6.2)" />
                  </g>
                );
              };
              return (
                <g pointerEvents="none">
                  {drawDrop(p1, -24, -52, -16, 1.05)}
                  {drawDrop(p2, -37, -42, -14, 0.72)}
                </g>
              );
            })()}

            {/* Classic pulsing 2D cross-vein anger mark at upper front temple */}
            {angerMark && (() => {
              const pulse = 1 + 0.11 * Math.sin(timeSec * 14);
              const markD =
                "M -11,-4 Q -4,-4 -4,-11 M 4,-11 Q 4,-4 11,-4 M 11,4 Q 4,4 4,11 M -4,11 Q -4,4 -11,4";
              return (
                <g transform={`translate(46, -64) scale(${pulse.toFixed(3)}) rotate(-12)`} pointerEvents="none">
                  <path d={markD} fill="none" stroke="#ffffff" strokeWidth={6.4} strokeLinecap="round" opacity={0.92} />
                  <path d={markD} fill="none" stroke="#ef4444" strokeWidth={3.5} strokeLinecap="round" />
                </g>
              );
            })()}
          </g>
        </g>

        {renderNearArm()}
      </g>
    </g>
  );
};

// ── 6 Distinct Bespoke Cast Members (Project 21) ─────────────────────────────

export const RayhanActor: React.FC<Wf3CharacterProps> = (props) => {
  const isCasual = props.variant === "casual";
  return (
    <Wf3ActorBase
      {...props}
      blinkOffset={props.blinkOffset ?? 8}
      palette={{
        skin: "#dda173",
        skinShadow: "#b77a4d",
        blush: "#df7960",
        hair: "#18181b",
        hairLight: "#3f3f46",
        shirt: isCasual ? "#475569" : "#7dd3fc",
        shirtShadow: isCasual ? "#334155" : "#38bdf8",
        tie: isCasual ? undefined : "#1e3a8a",
        tieStripe: isCasual ? undefined : "#60a5fa",
        browThickness: 4.7,
        hairStyle: "youngParted",
        jawStyle: "sharp",
        noseStyle: "straight",
        torsoWidth: 168,
        neckWidth: 42,
        headScale: 1.0,
      }}
    />
  );
};

export const KamalActor: React.FC<Wf3CharacterProps> = (props) => (
  <Wf3ActorBase
    {...props}
    blinkOffset={props.blinkOffset ?? 29}
    palette={{
      skin: "#ca8c60",
      skinShadow: "#9f6640",
      blush: "#d6725b",
      hair: "#27272a",
      hairAccent: "#cbd5e1",
      shirt: "#f8fafc",
      shirtShadow: "#e2e8f0",
      jacket: "#334155",
      jacketShadow: "#1e293b",
      tie: "#991b1b",
      hasGlasses: true,
      glassesShape: "rect",
      glassesColor: "#1e293b",
      hasMustache: true,
      mustacheColor: "#27272a",
      hasAgeLines: true,
      browThickness: 4.8,
      hairStyle: "managerNeat",
      jawStyle: "broad",
      noseStyle: "strong",
      torsoWidth: 188,
      neckWidth: 46,
      headScale: 1.02,
    }}
  />
);

export const SajibActor: React.FC<Wf3CharacterProps> = (props) => (
  <Wf3ActorBase
    {...props}
    blinkOffset={props.blinkOffset ?? 22}
    palette={{
      skin: "#d39367",
      skinShadow: "#ab6f46",
      blush: "#de785d",
      hair: "#1f2937",
      shirt: "#82b494",
      shirtShadow: "#5b8d6e",
      browThickness: 4.2,
      hairStyle: "sajibWavy",
      jawStyle: "soft",
      noseStyle: "rounded",
      torsoWidth: 170,
      neckWidth: 43,
      headScale: 0.99,
    }}
  />
);

export const ChairmanActor: React.FC<Wf3CharacterProps> = (props) => (
  <Wf3ActorBase
    {...props}
    blinkOffset={props.blinkOffset ?? 64}
    palette={{
      skin: "#d6a17a",
      skinShadow: "#b17b56",
      blush: "#d97b67",
      hair: "#cbd5e1",
      shirt: "#ffffff",
      shirtShadow: "#e2e8f0",
      jacket: "#1e293b",
      jacketShadow: "#0f172a",
      pocketSquare: "#f8fafc",
      tie: "#b45309",
      tieStripe: "#fbbf24",
      hasGlasses: true,
      glassesShape: "round",
      glassesColor: "#92400e",
      hasAgeLines: true,
      browThickness: 4.5,
      hairStyle: "chairmanSilver",
      jawStyle: "mature",
      noseStyle: "elder",
      torsoWidth: 196,
      neckWidth: 48,
      headScale: 1.03,
    }}
  />
);

export const NabilActor: React.FC<Wf3CharacterProps> = (props) => (
  <Wf3ActorBase
    {...props}
    blinkOffset={props.blinkOffset ?? 41}
    palette={{
      skin: "#c6895e",
      skinShadow: "#9d663e",
      blush: "#d4765e",
      hair: "#3b2f2f",
      shirt: "#e6d2b5",
      shirtShadow: "#c9b08e",
      tie: "#4d6b53",
      lanyardColor: "#2563eb",
      browThickness: 4.1,
      hairStyle: "nabilGentle",
      jawStyle: "oval",
      noseStyle: "rounded",
      torsoWidth: 166,
      neckWidth: 41,
      headScale: 0.99,
    }}
  />
);

export const BabaActor: React.FC<Wf3CharacterProps> = (props) => (
  <Wf3ActorBase
    {...props}
    blinkOffset={props.blinkOffset ?? 55}
    palette={{
      skin: "#cd956e",
      skinShadow: "#a16c49",
      blush: "#cf7762",
      hair: "#e2e8f0",
      shirt: "#f5efe2",
      shirtShadow: "#dfd4be",
      isPanjabi: true,
      hasGlasses: true,
      glassesShape: "tortoise",
      glassesColor: "#5c3a21",
      hasMustache: true,
      mustacheColor: "#cbd5e1",
      hasFullBeard: true,
      beardColor: "#e2e8f0",
      hasAgeLines: true,
      browThickness: 4.4,
      hairStyle: "babaElder",
      jawStyle: "warmElder",
      noseStyle: "elder",
      torsoWidth: 184,
      neckWidth: 46,
      headScale: 1.02,
    }}
  />
);
