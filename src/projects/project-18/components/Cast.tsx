import React from "react";
import {
  useCharacterMotion,
  type BespokeCharacterPose,
  type UseCharacterMotionOptions,
} from "../../../lib/useCharacterMotion";
import { CARTOON_SPRINGS, onTwos } from "../../../lib/cartoonMotion";
import {
  BanglaKhataProp,
  BrassBicycleBell,
  Diary2008Prop,
  HurricaneLanternProp,
  OilCanProp,
  RotaryPhoneProp,
  TiffinCarrierProp,
} from "./Props";

export { CARTOON_SPRINGS, onTwos };
export type { BespokeCharacterPose, UseCharacterMotionOptions };

const OUTLINE = "#0f172a";
const OUTER_STROKE = 4.2;
const INNER_STROKE = 2.4;
const HAND_STROKE = 2.8;

// ===========================================================================
// 1. SHARED PROP, GESTURE & EXPRESSION TYPES
// ===========================================================================

export type StoryGesture =
  | "idle"
  | "plead"
  | "handOnHeart"
  | "comfortReach"
  | "reachLeft"
  | "holdHandRight"
  | "holdHandLeft"
  | "hugLeft"
  | "hugRight"
  | "coverFace"
  | "clutchChest"
  | "steerWheel"
  | "carryFather"
  | "holdTiffin"
  | "holdKhata"
  | "holdDiary"
  | "holdBell"
  | "holdLantern"
  | "holdOilCan"
  | "holdPhone"
  | "wipeBell"
  | "waveOff"
  | "point"
  | "holdCoins"
  | "holdParatha"
  | "holdGlass"
  | "holdHandlebars";

export type StoryExpression =
  | "warmSmile"
  | "joyfulLaugh"
  | "calm"
  | "sad"
  | "crying"
  | "panicking"
  | "angry"
  | "ashamed"
  | "pain"
  | "relieved"
  | "shocked"
  | "smug"
  | "tired";

export interface BaseCastProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: "left" | "right";
  flipX?: boolean;
  pose?: BespokeCharacterPose;
  /** Seated hip height above local ground y=0 (96 chair/car seat, 30 pirhi/step, 0 mat) */
  seatHeight?: number;
  mouthOpen?: number;
  walkPhase?: number;
  tremble?: boolean;
  headTilt?: number;
  bodyLean?: number;
  squashX?: number;
  squashY?: number;
  followThroughLag?: number;
  animateOnTwos?: boolean;
  blinkOffset?: number;
  lookX?: number;
  lookY?: number;
  tears?: boolean;
  sweatDrop?: boolean;
  wet?: boolean;
  rimLightColor?: string;
  rimLightOpacity?: number;
  showShadow?: boolean;
  gesture?: StoryGesture;
  expression?: StoryExpression;
}

// ===========================================================================
// 2. BESPOKE SVG ANATOMY, PIVOTS & 4-FINGERED HANDS
// ===========================================================================

type HandShape = "open" | "point" | "cup" | "grip" | "folded";

interface ArmSpec {
  leftElbow: [number, number];
  leftHand: [number, number];
  leftHandAngle: number;
  leftHandShape: HandShape;
  rightElbow: [number, number];
  rightHand: [number, number];
  rightHandAngle: number;
  rightHandShape: HandShape;
}

/**
 * Pivot torso lean cleanly at the hip joint (hipY), never at character feet (0, 0).
 */
const pivotBody = (
  m: { breathY: number; bodyRotation: number },
  hipY = -110
): string => `translate(0, ${m.breathY}) rotate(${m.bodyRotation} 0 ${hipY})`;

/**
 * Pivot head tilt inside the torso group at base of neck (neckY) so head/neck
 * NEVER detach or float away during bodyLean or headTilt.
 */
const pivotHead = (
  m: { talkBobY: number; headRotation: number },
  neckY = -222,
  headScale = 1.18
): string =>
  `translate(0, ${neckY}) translate(0, ${m.talkBobY}) rotate(${m.headRotation}) scale(${headScale}) translate(0, ${-neckY})`;

const GroundShadow: React.FC<{ rx?: number; ry?: number; show?: boolean }> = ({
  rx = 34,
  ry = 7.5,
  show = true,
}) =>
  show ? (
    <ellipse cx={0} cy={1.5} rx={rx} ry={ry} fill="rgba(2, 6, 23, 0.28)" />
  ) : null;

/**
 * Hand-crafted 4-fingered cartoon hand with opposing thumb + knuckle creases.
 */
const CartoonHand: React.FC<{
  x: number;
  y: number;
  angleDeg?: number;
  skin: string;
  skinShade: string;
  shape?: HandShape;
  mirrorThumb?: boolean;
  scale?: number;
}> = ({
  x,
  y,
  angleDeg = 0,
  skin,
  skinShade,
  shape = "open",
  mirrorThumb = false,
  scale = 1,
}) => {
  const sy = mirrorThumb ? -scale : scale;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angleDeg}) scale(${scale}, ${sy})`}>
      {shape === "point" && (
        <g>
          <path
            d="M -6 -6 C 2 -8, 10 -6, 13 -1 L 24 -2 C 27 -2, 27 3, 23 3 L 12 4 C 13 8, 9 11, 2 10 L -6 8 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={HAND_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -2 -5 Q 4 -12 9 -7 Q 6 -3 1 -2"
            fill={skinShade}
            stroke={OUTLINE}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <path
            d="M 8 4 Q 12 6 9 9 M 4 5 Q 8 7 5 10"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
        </g>
      )}
      {shape === "grip" && (
        <g>
          <path
            d="M -6 -6 C 0 -9, 10 -8, 12 -3 C 14 2, 12 9, 4 9 L -6 7 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={HAND_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M 3 -6 L 10 -4 M 4 -2 L 11 0 M 4 2 L 11 4 M 3 6 L 9 7"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <path
            d="M -3 -5 Q 4 -12 9 -6 Q 6 -2 -1 -1 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        </g>
      )}
      {shape === "folded" && (
        <g>
          <path
            d="M -6 -5 Q 4 -8 14 -3 L 17 2 Q 16 7 7 8 L -6 6 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={HAND_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -1 -5 Q 5 -11 11 -6"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={2.1}
            strokeLinecap="round"
          />
          <path
            d="M 5 -3 L 14 -1 M 5 1 L 15 2 M 4 5 L 12 6"
            stroke={OUTLINE}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      )}
      {(shape === "open" || shape === "cup") && (
        <g>
          <path
            d={
              shape === "cup"
                ? "M -6 -5 C 0 -7, 7 -6, 12 -4 L 19 -5 C 22 -5, 22 -2, 18 -1 L 21 1 C 23 2, 22 5, 18 4 L 20 6 C 21 8, 19 10, 15 8 L 16 9 C 17 11, 14 12, 9 10 L -5 7 Z"
                : "M -6 -5 C 0 -8, 7 -7, 11 -5 L 20 -8 C 23 -9, 24 -5, 20 -4 L 13 -2 L 22 -2 C 25 -2, 25 2, 21 2 L 13 2 L 21 4 C 24 5, 23 8, 19 7 L 12 5 L 17 8 C 19 10, 17 12, 13 10 L 4 8 L -5 6 Z"
            }
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={HAND_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -3 -5 Q 2 -13 8 -10 Q 10 -8 4 -3"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={2.3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 10 -2 L 16 -2 M 10 2 L 16 3 M 9 6 L 14 7"
            stroke={OUTLINE}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
};

/**
 * Articulated two-segment arm with sleeve, optional bangles/watch, and 4-fingered hand.
 */
const ArmLimb: React.FC<{
  shoulder: [number, number];
  elbow: [number, number];
  hand: [number, number];
  handAngle: number;
  handShape: HandShape;
  sleeveColor: string;
  sleeveShade?: string;
  skin: string;
  skinShade: string;
  upperWidth?: number;
  foreWidth?: number;
  sleeveFraction?: number;
  mirrorThumb?: boolean;
  bangles?: readonly string[];
  watchColor?: string;
  watchFace?: string;
  renderMode?: "full" | "upper" | "forearm";
}> = ({
  shoulder,
  elbow,
  hand,
  handAngle,
  handShape,
  sleeveColor,
  sleeveShade,
  skin,
  skinShade,
  upperWidth = 15,
  foreWidth = 12,
  sleeveFraction = 0.68,
  mirrorThumb = false,
  bangles,
  watchColor,
  watchFace = "#fef3c7",
  renderMode = "full",
}) => {
  const [sx, sy] = shoulder;
  const [ex, ey] = elbow;
  const [hx, hy] = hand;

  const sleeveEndX =
    sleeveFraction <= 1
      ? sx + (ex - sx) * sleeveFraction
      : ex + (hx - ex) * Math.min(0.9, sleeveFraction - 1);
  const sleeveEndY =
    sleeveFraction <= 1
      ? sy + (ey - sy) * sleeveFraction
      : ey + (hy - ey) * Math.min(0.9, sleeveFraction - 1);

  const wx = ex + (hx - ex) * 0.82;
  const wy = ey + (hy - ey) * 0.82;
  const foreAngle = (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI;
  const showUpper = renderMode === "full" || renderMode === "upper";
  const showForearm = renderMode === "full" || renderMode === "forearm";

  return (
    <g>
      {showUpper && showForearm && (
        <>
          <path
            d={`M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={foreWidth + 7.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`}
            fill="none"
            stroke={skin}
            strokeWidth={foreWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {showUpper && !showForearm && (
        <>
          <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={OUTLINE} strokeWidth={foreWidth + 7.5} strokeLinecap="round" />
          <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={skin} strokeWidth={foreWidth} strokeLinecap="round" />
        </>
      )}
      {!showUpper && showForearm && (
        <>
          <line x1={ex} y1={ey} x2={hx} y2={hy} stroke={OUTLINE} strokeWidth={foreWidth + 7.5} strokeLinecap="round" />
          <line x1={ex} y1={ey} x2={hx} y2={hy} stroke={skin} strokeWidth={foreWidth} strokeLinecap="round" />
        </>
      )}

      {/* Sleeve segment */}
      {sleeveFraction <= 1
        ? showUpper && (
            <>
              <line x1={sx} y1={sy} x2={sleeveEndX} y2={sleeveEndY} stroke={OUTLINE} strokeWidth={upperWidth + 7.5} strokeLinecap="round" />
              <line x1={sx} y1={sy} x2={sleeveEndX} y2={sleeveEndY} stroke={sleeveColor} strokeWidth={upperWidth} strokeLinecap="round" />
            </>
          )
        : (
          <>
            {showUpper && (
              <>
                <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={OUTLINE} strokeWidth={upperWidth + 7.5} strokeLinecap="round" />
                <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={sleeveColor} strokeWidth={upperWidth} strokeLinecap="round" />
              </>
            )}
            {showForearm && (
              <>
                <line x1={ex} y1={ey} x2={sleeveEndX} y2={sleeveEndY} stroke={OUTLINE} strokeWidth={upperWidth + 5.5} strokeLinecap="round" />
                <line x1={ex} y1={ey} x2={sleeveEndX} y2={sleeveEndY} stroke={sleeveColor} strokeWidth={upperWidth - 2} strokeLinecap="round" />
              </>
            )}
          </>
        )}

      {sleeveShade && showUpper && (
        <line
          x1={sx}
          y1={sy + 2}
          x2={sleeveFraction <= 1 ? sleeveEndX : ex}
          y2={(sleeveFraction <= 1 ? sleeveEndY : ey) + 2}
          stroke={sleeveShade}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.45}
        />
      )}

      {showForearm && bangles && bangles.length > 0 && (
        <g transform={`translate(${wx}, ${wy}) rotate(${foreAngle})`}>
          {bangles.map((col, idx) => (
            <rect
              key={idx}
              x={-idx * 3.4}
              y={-7.5}
              width={2.8}
              height={15}
              rx={1.2}
              fill={col}
              stroke={OUTLINE}
              strokeWidth={1.1}
            />
          ))}
        </g>
      )}

      {showForearm && watchColor && (
        <g transform={`translate(${wx}, ${wy}) rotate(${foreAngle})`}>
          <rect x={-4} y={-8} width={7} height={16} rx={2} fill={watchColor} stroke={OUTLINE} strokeWidth={1.5} />
          <circle cx={-0.5} cy={0} r={3.6} fill={watchFace} stroke={OUTLINE} strokeWidth={1.2} />
        </g>
      )}

      {showForearm && (
        <CartoonHand
          x={hx}
          y={hy}
          angleDeg={handAngle}
          skin={skin}
          skinShade={skinShade}
          shape={handShape}
          mirrorThumb={mirrorThumb}
        />
      )}
    </g>
  );
};

// ===========================================================================
// 3. SHARED ARM CHOREOGRAPHY BUILDER (Guarantees Two-Arm Separation)
// ===========================================================================

function computeArmSpec(
  gesture: StoryGesture,
  isWalking: boolean,
  leftArmDeg: number,
  rightArmDeg: number,
  shoulderY = -212
): ArmSpec {
  const dy = shoulderY - -212;
  const p = (x: number, y: number): [number, number] => [x, y + dy];

  switch (gesture) {
    case "plead":
      return {
        leftElbow: p(-40, -176),
        leftHand: p(14, -174),
        leftHandAngle: -28,
        leftHandShape: "folded",
        rightElbow: p(46, -172),
        rightHand: p(38, -168),
        rightHandAngle: -145,
        rightHandShape: "folded",
      };
    case "handOnHeart":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-26, -134),
        leftHandAngle: 84,
        leftHandShape: "open",
        rightElbow: p(42, -178),
        rightHand: p(6, -196),
        rightHandAngle: -155,
        rightHandShape: "cup",
      };
    case "clutchChest":
      return {
        leftElbow: p(-42, -178),
        leftHand: p(-6, -186),
        leftHandAngle: -18,
        leftHandShape: "grip",
        rightElbow: p(42, -176),
        rightHand: p(14, -192),
        rightHandAngle: -148,
        rightHandShape: "grip",
      };
    case "coverFace":
      return {
        leftElbow: p(-42, -192),
        leftHand: p(-10, -252),
        leftHandAngle: -62,
        leftHandShape: "cup",
        rightElbow: p(44, -192),
        rightHand: p(20, -250),
        rightHandAngle: -115,
        rightHandShape: "cup",
      };
    case "comfortReach":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-28, -134),
        leftHandAngle: 80,
        leftHandShape: "open",
        rightElbow: p(44, -194),
        rightHand: p(78, -192),
        rightHandAngle: -6,
        rightHandShape: "open",
      };
    case "reachLeft":
      return {
        leftElbow: p(-44, -194),
        leftHand: p(-76, -190),
        leftHandAngle: 185,
        leftHandShape: "open",
        rightElbow: p(36, -172),
        rightHand: p(28, -132),
        rightHandAngle: 88,
        rightHandShape: "open",
      };
    case "holdHandRight":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-30, -132),
        leftHandAngle: 85,
        leftHandShape: "open",
        rightElbow: p(40, -172),
        rightHand: p(70, -148),
        rightHandAngle: 18,
        rightHandShape: "cup",
      };
    case "holdHandLeft":
      return {
        leftElbow: p(-40, -172),
        leftHand: p(-70, -148),
        leftHandAngle: 162,
        leftHandShape: "cup",
        rightElbow: p(36, -174),
        rightHand: p(30, -132),
        rightHandAngle: 85,
        rightHandShape: "open",
      };
    case "hugRight":
      return {
        leftElbow: p(-34, -180),
        leftHand: p(26, -190),
        leftHandAngle: -10,
        leftHandShape: "open",
        rightElbow: p(46, -190),
        rightHand: p(84, -184),
        rightHandAngle: -8,
        rightHandShape: "open",
      };
    case "hugLeft":
      return {
        leftElbow: p(-46, -190),
        leftHand: p(-84, -184),
        leftHandAngle: 188,
        leftHandShape: "open",
        rightElbow: p(34, -180),
        rightHand: p(-26, -190),
        rightHandAngle: 190,
        rightHandShape: "open",
      };
    case "steerWheel":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(44, -184),
        leftHandAngle: -16,
        leftHandShape: "grip",
        rightElbow: p(42, -168),
        rightHand: p(66, -170),
        rightHandAngle: -10,
        rightHandShape: "grip",
      };
    case "carryFather":
      return {
        leftElbow: p(-32, -174),
        leftHand: p(46, -170),
        leftHandAngle: -20,
        leftHandShape: "grip",
        rightElbow: p(42, -178),
        rightHand: p(72, -164),
        rightHandAngle: 15,
        rightHandShape: "grip",
      };
    case "holdTiffin":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-26, -132),
        leftHandAngle: 86,
        leftHandShape: "open",
        rightElbow: p(40, -172),
        rightHand: p(52, -168),
        rightHandAngle: 12,
        rightHandShape: "grip",
      };
    case "holdKhata":
      return {
        leftElbow: p(-38, -176),
        leftHand: p(8, -166),
        leftHandAngle: -14,
        leftHandShape: "grip",
        rightElbow: p(46, -172),
        rightHand: p(48, -166),
        rightHandAngle: 185,
        rightHandShape: "grip",
      };
    case "holdDiary":
      return {
        leftElbow: p(-38, -174),
        leftHand: p(10, -166),
        leftHandAngle: -12,
        leftHandShape: "cup",
        rightElbow: p(46, -174),
        rightHand: p(54, -166),
        rightHandAngle: 185,
        rightHandShape: "cup",
      };
    case "holdBell":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-26, -134),
        leftHandAngle: 82,
        leftHandShape: "open",
        rightElbow: p(42, -182),
        rightHand: p(52, -194),
        rightHandAngle: -28,
        rightHandShape: "cup",
      };
    case "wipeBell":
      return {
        leftElbow: p(-38, -174),
        leftHand: p(18, -174),
        leftHandAngle: -10,
        leftHandShape: "cup",
        rightElbow: p(44, -178),
        rightHand: p(34, -186),
        rightHandAngle: -152,
        rightHandShape: "grip",
      };
    case "holdLantern":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-26, -134),
        leftHandAngle: 85,
        leftHandShape: "open",
        rightElbow: p(44, -186),
        rightHand: p(66, -184),
        rightHandAngle: 8,
        rightHandShape: "grip",
      };
    case "holdOilCan":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-28, -134),
        leftHandAngle: 86,
        leftHandShape: "open",
        rightElbow: p(42, -174),
        rightHand: p(58, -162),
        rightHandAngle: 10,
        rightHandShape: "grip",
      };
    case "holdPhone":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-28, -132),
        leftHandAngle: 84,
        leftHandShape: "open",
        rightElbow: p(44, -186),
        rightHand: p(26, -246),
        rightHandAngle: -115,
        rightHandShape: "grip",
      };
    case "waveOff":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-26, -134),
        leftHandAngle: 84,
        leftHandShape: "open",
        rightElbow: p(46, -198),
        rightHand: p(68, -236),
        rightHandAngle: -56,
        rightHandShape: "open",
      };
    case "point":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-26, -134),
        leftHandAngle: 84,
        leftHandShape: "open",
        rightElbow: p(44, -194),
        rightHand: p(80, -196),
        rightHandAngle: -6,
        rightHandShape: "point",
      };
    case "holdCoins":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-26, -134),
        leftHandAngle: 84,
        leftHandShape: "open",
        rightElbow: p(40, -176),
        rightHand: p(52, -166),
        rightHandAngle: 0,
        rightHandShape: "cup",
      };
    case "holdParatha":
      return {
        leftElbow: p(-38, -176),
        leftHand: p(12, -166),
        leftHandAngle: -12,
        leftHandShape: "cup",
        rightElbow: p(44, -174),
        rightHand: p(44, -166),
        rightHandAngle: 185,
        rightHandShape: "cup",
      };
    case "holdGlass":
      return {
        leftElbow: p(-36, -174),
        leftHand: p(-26, -134),
        leftHandAngle: 84,
        leftHandShape: "open",
        rightElbow: p(40, -178),
        rightHand: p(52, -186),
        rightHandAngle: -12,
        rightHandShape: "grip",
      };
    case "holdHandlebars":
      return {
        leftElbow: p(-32, -178),
        leftHand: p(42, -184),
        leftHandAngle: -16,
        leftHandShape: "grip",
        rightElbow: p(44, -176),
        rightHand: p(68, -180),
        rightHandAngle: -8,
        rightHandShape: "grip",
      };
    case "idle":
    default: {
      const swingL = isWalking ? leftArmDeg * 0.8 : 0;
      const swingR = isWalking ? rightArmDeg * 0.8 : 0;
      return {
        leftElbow: p(-38 + swingL * 0.4, -174),
        leftHand: p(-38 + swingL, -132),
        leftHandAngle: 94 - swingL * 0.6,
        leftHandShape: "open",
        rightElbow: p(36 + swingR * 0.4, -172),
        rightHand: p(32 + swingR, -132),
        rightHandAngle: 78 - swingR * 0.6,
        rightHandShape: "open",
      };
    }
  }
}

// ===========================================================================
// 4. SHARED FACE DETAILS (Eyes, Mouth, Tears/Sweat/Raindrops, Held Inline Props)
// ===========================================================================

const CharacterEyes: React.FC<{
  positions: [number, number];
  y: number;
  eyeScaleY: number;
  lookX: number;
  lookY: number;
  rx?: number;
  ry?: number;
  pupilR?: number;
  eyelashes?: boolean;
  elderLid?: boolean;
  skinShade?: string;
  expression?: StoryExpression;
}> = ({
  positions,
  y,
  eyeScaleY,
  lookX,
  lookY,
  rx = 6.8,
  ry = 7.8,
  pupilR = 3.7,
  eyelashes = false,
  elderLid = false,
  skinShade = "#cca07a",
  expression = "warmSmile",
}) => {
  const closed = expression === "pain" || expression === "tired";
  const wide = expression === "panicking" || expression === "shocked";
  const activeRy = wide ? ry * 1.15 : ry;

  return (
    <>
      {positions.map((ex, idx) => (
        <g key={idx} transform={`translate(${ex}, ${y}) scale(1, ${eyeScaleY})`}>
          {closed ? (
            <path
              d={`M ${-rx} 1 Q 0 ${expression === "pain" ? -4 : 4} ${rx} 1`}
              fill="none"
              stroke={OUTLINE}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          ) : (
            <>
              <ellipse
                cx={0}
                cy={0}
                rx={rx}
                ry={activeRy}
                fill="#ffffff"
                stroke={OUTLINE}
                strokeWidth={2.3}
              />
              {elderLid && (
                <path
                  d={`M ${-rx + 1} ${-activeRy * 0.45} Q 0 ${-activeRy * 0.9} ${rx - 1} ${-activeRy * 0.45}`}
                  fill="none"
                  stroke={skinShade}
                  strokeWidth={1.6}
                />
              )}
              {eyelashes && (
                <g stroke={OUTLINE} strokeWidth={1.8} strokeLinecap="round">
                  <line
                    x1={idx === 0 ? -rx + 1 : rx - 1}
                    y1={-activeRy * 0.4}
                    x2={idx === 0 ? -rx - 2.5 : rx + 2.5}
                    y2={-activeRy * 0.75}
                  />
                  <line
                    x1={idx === 0 ? -rx * 0.6 : rx * 0.6}
                    y1={-activeRy * 0.78}
                    x2={idx === 0 ? -rx * 0.85 : rx * 0.85}
                    y2={-activeRy * 1.1}
                  />
                </g>
              )}
              <circle
                cx={lookX * 0.55}
                cy={0.4 + lookY * 0.4}
                r={wide ? pupilR * 0.82 : pupilR}
                fill="#0f172a"
              />
              <circle cx={lookX * 0.55 + 1.3} cy={lookY * 0.4 - 1.4} r={1.45} fill="#ffffff" />
              <circle cx={lookX * 0.55 - 1.1} cy={lookY * 0.4 + 1.3} r={0.7} fill="#ffffff" opacity={0.85} />
            </>
          )}
        </g>
      ))}
    </>
  );
};

const CharacterMouth: React.FC<{
  x: number;
  y: number;
  mouthOpen: number;
  expression: StoryExpression;
  lipColor?: string;
}> = ({ x, y, mouthOpen, expression, lipColor }) => {
  const openH = mouthOpen * 8.2;
  const isOpen =
    expression === "shocked" ||
    expression === "panicking" ||
    expression === "joyfulLaugh" ||
    openH > 2.0;

  if (isOpen) {
    const h = Math.max(
      expression === "shocked" || expression === "panicking" ? 5.8 : 3.0,
      openH
    );
    const w = expression === "joyfulLaugh" ? 8.2 : 6.6;
    return (
      <g transform={`translate(${x}, ${y})`}>
        <ellipse
          cx={0}
          cy={1}
          rx={w}
          ry={Math.min(7.8, 2.2 + h * 0.64)}
          fill="#7f1d1d"
          stroke={OUTLINE}
          strokeWidth={2}
        />
        {h > 3.5 && (
          <path d={`M ${-w * 0.5} 2.6 Q 0 ${1 + h * 0.36} ${w * 0.5} 2.6 Z`} fill="#fb7185" />
        )}
        <path
          d={`M ${-w * 0.58} ${-h * 0.22} L ${w * 0.58} ${-h * 0.22}`}
          stroke="#f8fafc"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </g>
    );
  }

  const d =
    expression === "warmSmile" || expression === "relieved"
      ? "M -8 -1 Q 0 6 9 -1"
      : expression === "smug"
        ? "M -7 1 Q 1 4 9 -3"
        : expression === "calm" || expression === "tired"
          ? "M -7 1 Q 0 1 7 1"
          : expression === "angry" || expression === "pain"
            ? "M -8 4 Q 0 -4 8 4"
            : "M -7 3 Q 0 -3 8 3";

  return (
    <g transform={`translate(${x}, ${y})`}>
      {lipColor && (
        <path d={d} fill="none" stroke={lipColor} strokeWidth={3.2} strokeLinecap="round" opacity={0.8} />
      )}
      <path d={d} fill="none" stroke={OUTLINE} strokeWidth={2.3} strokeLinecap="round" />
    </g>
  );
};

const FaceDrops: React.FC<{
  frame: number;
  tears?: boolean;
  sweatDrop?: boolean;
  wet?: boolean;
}> = ({ frame, tears, sweatDrop, wet }) => {
  const dropPhase = (frame % 24) / 24;
  return (
    <g pointerEvents="none">
      {tears &&
        [
          [-3, -258],
          [18, -258],
        ].map(([tx, ty], i) => {
          const yOff = (frame * 0.9 + i * 8) % 18;
          return (
            <g key={i} transform={`translate(${tx}, ${ty + yOff})`}>
              <path
                d="M 0 -5 C 3 0, 4 5, 0 7 C -4 5, -3 0, 0 -5 Z"
                fill="#7dd3fc"
                stroke="#0284c7"
                strokeWidth={1.3}
                opacity={0.92}
              />
              <circle cx={-1} cy={2} r={1.1} fill="#f8fafc" />
            </g>
          );
        })}
      {(sweatDrop || wet) && (
        <g transform={`translate(-20, ${-280 + dropPhase * 9})`}>
          <path
            d="M 0 -7 C 4 0, 5 6, 0 8 C -5 6, -4 0, 0 -7 Z"
            fill="#bae6fd"
            stroke="#0284c7"
            strokeWidth={1.5}
          />
          <circle cx={-1} cy={2} r={1.3} fill="#ffffff" />
        </g>
      )}
      {wet && (
        <g opacity={0.75}>
          <path d="M 16 -288 Q 20 -282 17 -278" stroke="#bae6fd" strokeWidth={2} strokeLinecap="round" />
          <path d="M -8 -292 Q -4 -286 -7 -282" stroke="#bae6fd" strokeWidth={2} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

function getBrowTilt(expression: StoryExpression): number {
  switch (expression) {
    case "angry":
      return 14;
    case "sad":
    case "crying":
    case "ashamed":
    case "pain":
    case "panicking":
      return -12;
    case "smug":
      return 6;
    default:
      return 2;
  }
}

/**
 * Renders handheld props locked directly into the character's torso/hand space.
 */
const InlineHeldProp: React.FC<{ gesture: StoryGesture; yShift?: number }> = ({
  gesture,
  yShift = 0,
}) => {
  const y = yShift;
  switch (gesture) {
    case "holdTiffin":
      return <TiffinCarrierProp x={55} y={-130 + y} scale={0.92} />;
    case "holdKhata":
      return <BanglaKhataProp x={28} y={-166 + y} scale={0.76} />;
    case "holdDiary":
      return <Diary2008Prop x={32} y={-168 + y} scale={0.42} open={true} />;
    case "holdBell":
      return <BrassBicycleBell x={56} y={-202 + y} scale={0.48} condition="rusty" />;
    case "wipeBell":
      return (
        <g>
          <BrassBicycleBell x={26} y={-180 + y} scale={0.45} condition="rusty" wetDrops={true} />
          <path d="M 24 -194 Q 36 -196 42 -184 L 30 -178 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={2} />
        </g>
      );
    case "holdLantern":
      return <HurricaneLanternProp x={68} y={-136 + y} scale={0.92} lit={true} />;
    case "holdOilCan":
      return <OilCanProp x={64} y={-164 + y} scale={0.95} />;
    case "holdPhone":
      return (
        <g transform={`translate(28, ${-248 + y}) rotate(-18)`}>
          <rect x={-5} y={-12} width={10} height={24} rx={3} fill="#0f172a" stroke="#38bdf8" strokeWidth={1.6} />
        </g>
      );
    case "holdCoins":
      return (
        <g transform={`translate(56, ${-170 + y})`}>
          <rect x={-10} y={-4} width={22} height={11} rx={1.5} fill="#86efac" stroke={OUTLINE} strokeWidth={1.8} />
          <circle cx={-4} cy={-5} r={4} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.5} />
          <circle cx={4} cy={-6} r={4} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={1.5} />
        </g>
      );
    case "holdParatha":
      return (
        <g transform={`translate(28, ${-166 + y})`}>
          <polygon points="-24,6 24,6 18,-8 -18,-8" fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
          <ellipse cx={-4} cy={-8} rx={11} ry={4} fill="#f59e0b" stroke={OUTLINE} strokeWidth={1.8} />
          <ellipse cx={8} cy={-7} rx={7} ry={3.5} fill="#fef08a" stroke={OUTLINE} strokeWidth={1.6} />
        </g>
      );
    case "holdGlass":
      return (
        <g transform={`translate(54, ${-192 + y})`}>
          <polygon points="-7,-13 7,-13 5,11 -5,11" fill="#e0f2fe" fillOpacity={0.82} stroke={OUTLINE} strokeWidth={2.2} />
          <polygon points="-5.5,-2 5.5,-2 4.5,10 -4.5,10" fill="#38bdf8" fillOpacity={0.5} />
        </g>
      );
    default:
      return null;
  }
};

// ===========================================================================
// 5. CHARACTER 1: ARUN (1996 38yo loving father / 2026 68yo frail silver-haired father)
// ===========================================================================

export interface ArunProps extends BaseCastProps {
  ageVariant?: "1996" | "2026";
  outfit?: "shirtLungi" | "shirtTrousers" | "panjabi";
  showGamcha?: boolean;
  showOmegaWatch?: boolean;
}

export const Arun: React.FC<ArunProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  flipX,
  pose = "threeQuarter",
  seatHeight = 96,
  mouthOpen = 0,
  walkPhase = 0,
  tremble = false,
  headTilt = 0,
  bodyLean = 0,
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  blinkOffset = 6,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  wet = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  gesture = "idle",
  expression = "warmSmile",
  ageVariant = "1996",
  outfit,
  showGamcha = false,
  showOmegaWatch = false,
}) => {
  const isElder = ageVariant === "2026";
  const resolvedOutfit = outfit ?? (isElder ? "panjabi" : "shirtLungi");
  const elderStoop = isElder
    ? pose === "kneel"
      ? Math.min(4, bodyLean + 2)
      : bodyLean + 6
    : bodyLean;

  const m = useCharacterMotion({
    x,
    y,
    scale,
    facing,
    flipX,
    pose,
    mouthOpen,
    walkPhase,
    tremble,
    headTilt,
    bodyLean: elderStoop,
    squashX,
    squashY,
    followThroughLag,
    animateOnTwos,
    blinkOffset,
    footAnchorY: 0,
  });

  const skin = isElder ? "#dfb28d" : "#e3b38d";
  const skinShade = "#c4946e";
  const skinHi = "#f6d6bc";
  const shirt =
    resolvedOutfit === "panjabi"
      ? "#fef3c7"
      : resolvedOutfit === "shirtTrousers"
        ? "#e0f2fe"
        : "#f8fafc";
  const shirtShade =
    resolvedOutfit === "panjabi"
      ? "#fde68a"
      : resolvedOutfit === "shirtTrousers"
        ? "#bae6fd"
        : "#cbd5e1";
  const hairCol = isElder ? "#e2e8f0" : "#18181b";
  const lowerCol =
    resolvedOutfit === "shirtLungi"
      ? "#0f766e"
      : resolvedOutfit === "panjabi"
        ? "#f1f5f9"
        : "#334155";
  const lowerShade =
    resolvedOutfit === "shirtLungi"
      ? "#115e59"
      : resolvedOutfit === "panjabi"
        ? "#cbd5e1"
        : "#1e293b";
  const sandalCol = "#5c4033";

  const isSeated = pose === "seated";
  const isKneel = pose === "kneel";
  const isWalking = pose === "sideWalk" || pose === "sideRun";
  const torsoShiftY = isSeated ? 110 - seatHeight : isKneel ? 44 : 0;
  const arms = computeArmSpec(gesture, isWalking, m.leftArmDeg, m.rightArmDeg);
  const frontLeftArm =
    gesture === "plead" ||
    gesture === "holdKhata" ||
    gesture === "holdDiary" ||
    gesture === "clutchChest" ||
    gesture === "coverFace";
  const browTilt = getBrowTilt(expression);

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={isSeated ? 36 : 31} show={showShadow} />

      {/* LEGS / LUNGI / PANJABI PYJAMA */}
      {isSeated ? (
        <g>
          <path
            d={`M -10 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -10`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M -10 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -10`}
            fill="none"
            stroke={lowerShade}
            strokeWidth={17}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M 22 -8 L 44 -4 L 44 0 L 22 0 Z" fill={sandalCol} stroke={OUTLINE} strokeWidth={2.8} />
          <path
            d={`M 2 ${-seatHeight + 2} L 46 ${-seatHeight + 10} L 44 -8`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={26}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M 2 ${-seatHeight + 2} L 46 ${-seatHeight + 10} L 44 -8`}
            fill="none"
            stroke={lowerCol}
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M 35 -6 L 59 -2 L 58 1 L 34 1 Z" fill={sandalCol} stroke={OUTLINE} strokeWidth={3} />
        </g>
      ) : isKneel ? (
        <g>
          <path d="M -14 -64 L -16 -6 L -44 -2" fill="none" stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -14 -64 L -16 -6 L -44 -2" fill="none" stroke={lowerShade} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 8 -64 L 16 -5 L -16 -1" fill="none" stroke={OUTLINE} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 8 -64 L 16 -5 L -16 -1" fill="none" stroke={lowerCol} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={-20} cy={-2} rx={8} ry={4} fill={sandalCol} stroke={OUTLINE} strokeWidth={2.6} />
        </g>
      ) : resolvedOutfit === "shirtLungi" && !isWalking ? (
        /* Classic Old Dhaka checkered lungi silhouette */
        <g>
          <path
            d="M -25 -112 L 26 -112 L 30 -12 L -28 -12 Z"
            fill={lowerCol}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {/* Subtle lungi plaid checks */}
          <path d="M -26 -82 L 28 -82 M -27 -52 L 29 -52 M -6 -110 L -6 -14 M 12 -110 L 12 -14" stroke="#134e4a" strokeWidth={2.2} opacity={0.7} />
          <path d="M -26 -112 L -28 -12 L -14 -12 L -12 -112 Z" fill={lowerShade} opacity={0.5} />
          {/* Feet in leather sandals */}
          <path d="M -18 -12 L -18 0 L 2 0 L -2 -12 Z" fill={sandalCol} stroke={OUTLINE} strokeWidth={3} />
          <path d="M 6 -12 L 6 0 L 28 0 L 22 -12 Z" fill={sandalCol} stroke={OUTLINE} strokeWidth={3} />
        </g>
      ) : (
        <g>
          <g transform={`translate(-10, -110) rotate(${m.leftLegDeg})`}>
            <path d="M -9 0 L -7 98 L 9 98 L 10 0 Z" fill={lowerShade} stroke={OUTLINE} strokeWidth={OUTER_STROKE} strokeLinejoin="round" />
            <path d="M -7 98 L -7 107 L 17 107 L 11 98 Z" fill={sandalCol} stroke={OUTLINE} strokeWidth={3.2} />
          </g>
          <g transform={`translate(11, -110) rotate(${m.rightLegDeg})`}>
            <path d="M -10 0 L -8 100 L 9 100 L 11 0 Z" fill={lowerCol} stroke={OUTLINE} strokeWidth={OUTER_STROKE} strokeLinejoin="round" />
            <path d="M -8 100 L -8 110 L 18 110 L 12 100 Z" fill={sandalCol} stroke={OUTLINE} strokeWidth={3.4} />
          </g>
        </g>
      )}

      {/* TORSO + NESTED HEAD (Joint & Pivot Integrity) */}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -110)}`}>
        {/* Left/back arm */}
        <ArmLimb
          shoulder={[-23, -214]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor={shirtShade}
          skin={skinShade}
          skinShade={skinShade}
          sleeveFraction={resolvedOutfit === "panjabi" ? 1.55 : 0.68}
          mirrorThumb={true}
          watchColor={showOmegaWatch ? "#78350f" : undefined}
          watchFace="#fef08a"
          renderMode={frontLeftArm ? "upper" : "full"}
        />

        {/* Torso silhouette */}
        <path
          d={
            resolvedOutfit === "panjabi"
              ? "M -26 -224 Q -30 -150 -26 -86 L 28 -86 Q 31 -150 26 -224 Q 0 -234 -26 -224 Z"
              : "M -25 -224 Q -28 -166 -22 -110 L 24 -110 Q 29 -166 25 -224 Q 0 -234 -25 -224 Z"
          }
          fill={shirt}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        {/* Cel-shading crescent */}
        <path
          d="M -23 -221 Q -26 -166 -20 -112 L -7 -112 Q -13 -168 -10 -222 Z"
          fill={shirtShade}
          opacity={0.55}
        />

        {/* Shirt/Panjabi placket & pocket */}
        <line x1={5} y1={-222} x2={5} y2={resolvedOutfit === "panjabi" ? -156 : -114} stroke={OUTLINE} strokeWidth={2.2} />
        {[-204, -186, -168].map((by, i) => (
          <circle key={i} cx={5} cy={by} r={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={1.2} />
        ))}
        {resolvedOutfit !== "panjabi" && (
          <rect x={-16} y={-196} width={14} height={16} rx={2} fill={shirtShade} stroke={OUTLINE} strokeWidth={2} />
        )}

        {/* Collar */}
        <polygon points="-12,-229 5,-216 -4,-213 -16,-222" fill={shirt} stroke={OUTLINE} strokeWidth={2.3} />
        <polygon points="16,-228 5,-216 14,-213 21,-221" fill={shirt} stroke={OUTLINE} strokeWidth={2.3} />

        {/* Optional classic red-checked shoulder gamcha */}
        {showGamcha && (
          <g>
            <path
              d="M -25 -224 Q -14 -180 -18 -134 L -6 -134 Q -2 -180 -13 -226 Z"
              fill="#dc2626"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />
            <path d="M -21 -200 L -8 -200 M -20 -174 L -7 -174 M -19 -150 L -7 -150" stroke="#fef3c7" strokeWidth={2.2} />
          </g>
        )}

        {/* HEAD GROUP (Pivoted at neckY = -225) */}
        <g transform={pivotHead(m, -225)}>
          <rect x={-8} y={-243} width={18} height={25} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3.2} />
          <ellipse cx={-23} cy={-266} rx={5.5} ry={8} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />

          {/* Cheek & jawline contour */}
          <path
            d="M -23 -272 C -25 -297, 23 -300, 26 -272 C 28 -252, 18 -236, 5 -235 C -12 -235, -22 -248, -23 -272 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -21 -271 C -22 -252, -11 -237, 2 -237 C -8 -242, -13 -255, -13 -275 C -13 -284, -9 -290, -3 -293 C -15 -292, -22 -284, -21 -271 Z"
            fill="#0f172a"
            opacity={0.12}
          />
          <ellipse cx={12} cy={-282} rx={7} ry={3.5} fill={skinHi} opacity={0.42} />

          {/* Hair (dark parted 1996 vs silver-white receding 2026) */}
          <path
            d={
              isElder
                ? "M -24 -272 C -26 -296, 2 -305, 21 -292 C 27 -287, 27 -277, 23 -275 C 16 -284, 2 -286, -10 -281 C -16 -278, -20 -270, -24 -272 Z"
                : "M -24 -272 C -27 -298, 2 -308, 22 -294 C 28 -289, 28 -276, 24 -274 C 19 -283, 6 -286, -8 -281 C -16 -278, -20 -270, -24 -272 Z"
            }
            fill={hairCol}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />

          {/* Signature warm mustache */}
          <path
            d="M -2 -252 Q 7 -256 17 -251 Q 10 -248 6 -249 Q 1 -249 -2 -252 Z"
            fill={isElder ? "#cbd5e1" : "#1e293b"}
            stroke={OUTLINE}
            strokeWidth={1.3}
          />

          {/* Eyes */}
          <CharacterEyes
            positions={[-2, 16]}
            y={-268}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            elderLid={isElder}
            skinShade={skinShade}
            expression={expression}
          />

          {/* Rectangular spectacles for 2026 elder Arun */}
          {isElder && (
            <g stroke={OUTLINE} strokeWidth={2.4} fill="none">
              <rect x={-11} y={-276} width={17} height={15} rx={3} fill="rgba(224,242,254,0.22)" />
              <rect x={8} y={-276} width={17} height={15} rx={3} fill="rgba(224,242,254,0.22)" />
              <line x1={6} y1={-269} x2={8} y2={-269} />
              <line x1={-22} y1={-270} x2={-11} y2={-269} />
            </g>
          )}

          {/* Nose */}
          <path d="M 8 -263 Q 13 -258 8 -254" fill="none" stroke={OUTLINE} strokeWidth={2.1} strokeLinecap="round" />

          {/* Brows */}
          <path
            d={`M -9 ${-279 + browTilt * 0.22} Q -2 ${-282 - browTilt * 0.18} 4 ${-279 - browTilt * 0.22}`}
            fill="none"
            stroke={isElder ? "#64748b" : OUTLINE}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <path
            d={`M 10 ${-279 - browTilt * 0.22} Q 16 ${-282 - browTilt * 0.18} 23 ${-279 + browTilt * 0.22}`}
            fill="none"
            stroke={isElder ? "#64748b" : OUTLINE}
            strokeWidth={2.4}
            strokeLinecap="round"
          />

          <CharacterMouth x={7} y={-246} mouthOpen={m.mouthOpenNorm} expression={expression} />

          {rimLightColor && (
            <path
              d="M 4 -297 C 18 -296, 26 -284, 25 -264"
              fill="none"
              stroke={rimLightColor}
              strokeWidth={3.2}
              strokeLinecap="round"
              opacity={rimLightOpacity}
            />
          )}

          <FaceDrops frame={m.frame} tears={tears} sweatDrop={sweatDrop} wet={wet} />
        </g>

        <InlineHeldProp gesture={gesture} />

        {/* Right/front arm */}
        <ArmLimb
          shoulder={[21, -212]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor={shirt}
          sleeveShade={shirtShade}
          skin={skin}
          skinShade={skinShade}
          sleeveFraction={resolvedOutfit === "panjabi" ? 1.55 : 0.68}
        />

        {frontLeftArm && (
          <ArmLimb
            shoulder={[-23, -214]}
            elbow={arms.leftElbow}
            hand={arms.leftHand}
            handAngle={arms.leftHandAngle}
            handShape={arms.leftHandShape}
            sleeveColor={shirtShade}
            skin={skinShade}
            skinShade={skinShade}
            sleeveFraction={resolvedOutfit === "panjabi" ? 1.55 : 0.68}
            mirrorThumb={true}
            watchColor={showOmegaWatch ? "#78350f" : undefined}
            renderMode="forearm"
          />
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 6. CHARACTER 2: MITA (1996 32yo warm mother / 2026 62yo caring elderly mother)
// ===========================================================================

export interface MitaProps extends BaseCastProps {
  ageVariant?: "1996" | "2026";
  showShawl?: boolean;
}

export const Mita: React.FC<MitaProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "left",
  flipX,
  pose = "threeQuarter",
  seatHeight = 96,
  mouthOpen = 0,
  walkPhase = 0,
  tremble = false,
  headTilt = 0,
  bodyLean = 0,
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  blinkOffset = 18,
  lookX = -2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  wet = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  gesture = "idle",
  expression = "warmSmile",
  ageVariant = "1996",
  showShawl = false,
}) => {
  const isElder = ageVariant === "2026";
  const m = useCharacterMotion({
    x,
    y,
    scale,
    facing,
    flipX,
    pose,
    mouthOpen,
    walkPhase,
    tremble,
    headTilt,
    bodyLean,
    squashX,
    squashY,
    followThroughLag,
    animateOnTwos,
    blinkOffset,
    footAnchorY: 0,
  });

  const skin = "#ebc3a1";
  const skinShade = "#d0a27e";
  const skinHi = "#fbe2ca";
  const sareeBase = isElder ? "#f1f5f9" : "#eab308"; // Cream-lavender 2026 vs Mustard cotton 1996
  const sareeBorder = isElder ? "#7e22ce" : "#991b1b";
  const blouseCol = isElder ? "#c4b5fd" : "#991b1b";
  const hairCol = isElder ? "#64748b" : "#18181b";
  const bangles = isElder
    ? (["#e2e8f0", "#fbbf24"] as const)
    : (["#dc2626", "#fbbf24", "#dc2626", "#16a34a"] as const);

  const isSeated = pose === "seated";
  const isKneel = pose === "kneel";
  const isWalking = pose === "sideWalk" || pose === "sideRun";
  const torsoShiftY = isSeated ? 105 - seatHeight : isKneel ? 40 : 0;
  const arms = computeArmSpec(gesture, isWalking, m.leftArmDeg, m.rightArmDeg, -206);
  const frontLeftArm =
    gesture === "plead" ||
    gesture === "coverFace" ||
    gesture === "clutchChest";
  const browTilt = getBrowTilt(expression);

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={isSeated ? 36 : 32} show={showShadow} />

      {/* SAREE LOWER DRAPE */}
      {isSeated ? (
        <g>
          <path
            d={`M -16 ${-seatHeight} L 42 ${-seatHeight + 8} L 40 -4 L -12 -4 Z`}
            fill={sareeBase}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path d={`M 34 ${-seatHeight + 10} L 34 -4`} stroke={sareeBorder} strokeWidth={5} />
          <ellipse cx={26} cy={-2} rx={11} ry={4.5} fill={skinShade} stroke={OUTLINE} strokeWidth={2.5} />
          <ellipse cx={42} cy={-1} rx={11} ry={4.5} fill={skin} stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      ) : isKneel ? (
        <g>
          {/* Back kneeling leg & saree fold grounded at y=0 */}
          <path
            d="M -14 -68 L -12 -10 L -46 -3 L -44 -14 L -24 -16 L -24 -68 Z"
            fill={sareeBorder}
            stroke={OUTLINE}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          <ellipse cx={-44} cy={-3} rx={8} ry={4} fill={skinShade} stroke={OUTLINE} strokeWidth={2.4} />
          {/* Front bent-knee saree drape (-68 hip -> +18,-6 knee -> -22,-2 trailing shin/foot) */}
          <path
            d="M -18 -70 L 18 -68 L 24 -8 C 24 -2, 16 0, 4 0 L -24 0 L -22 -14 L 4 -15 L -14 -68 Z"
            fill={sareeBase}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {/* Saree hem border along kneeling knee & shin */}
          <path
            d="M 16 -64 L 22 -8 C 22 -3, 15 -1, 4 -1 L -22 -1"
            fill="none"
            stroke={sareeBorder}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={-22} cy={-2} rx={9} ry={4} fill={skin} stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      ) : (
        <g>
          <path
            d="M -24 -110 L 24 -110 L 32 -8 L -28 -8 Z"
            fill={sareeBase}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {/* Saree pleats & bottom border */}
          <path d="M -28 -18 L 32 -18 L 32 -8 L -28 -8 Z" fill={sareeBorder} stroke={OUTLINE} strokeWidth={2.6} />
          <path d="M -4 -108 L -6 -16 M 8 -108 L 10 -16" stroke={sareeBorder} strokeWidth={2} opacity={0.65} />
          <ellipse cx={-12} cy={-2} rx={10} ry={4.5} fill={skinShade} stroke={OUTLINE} strokeWidth={2.5} />
          <ellipse cx={16} cy={-2} rx={10} ry={4.5} fill={skin} stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      )}

      {/* TORSO + NESTED HEAD */}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -108)}`}>
        <ArmLimb
          shoulder={[-22, -206]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor={blouseCol}
          skin={skinShade}
          skinShade={skinShade}
          upperWidth={13.5}
          foreWidth={10.5}
          sleeveFraction={0.55}
          mirrorThumb={true}
          bangles={bangles}
          renderMode={frontLeftArm ? "upper" : "full"}
        />

        {/* Blouse & Saree Aanchal */}
        <path
          d="M -23 -216 Q -27 -164 -23 -108 L 23 -108 Q 27 -164 23 -216 Q 0 -224 -23 -216 Z"
          fill={blouseCol}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path
          d="M -23 -215 L -16 -218 L 24 -110 L -23 -108 Z"
          fill={sareeBase}
          stroke={OUTLINE}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        <path
          d="M -22 -215 L -15 -218 L 22 -112 L 13 -110 Z"
          fill={sareeBorder}
          stroke={OUTLINE}
          strokeWidth={2}
        />

        {showShawl && (
          <path
            d="M -26 -216 Q 0 -202 26 -216 L 28 -148 Q 0 -138 -28 -148 Z"
            fill="#94a3b8"
            opacity={0.86}
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
        )}

        {/* HEAD GROUP */}
        <g transform={pivotHead(m, -218)}>
          {/* Hair Braid (1996) or Elder Bun / Khopa (2026) */}
          {!isElder ? (
            <g transform={`translate(-20, -252) rotate(${m.hairLagDeg})`}>
              <path
                d="M 0 0 Q -10 26 -6 56 Q -2 64 4 56 Q 6 26 2 0 Z"
                fill={hairCol}
                stroke={OUTLINE}
                strokeWidth={3.2}
              />
              <circle cx={-1} cy={58} r={4.5} fill="#dc2626" stroke={OUTLINE} strokeWidth={1.8} />
            </g>
          ) : (
            <circle cx={-26} cy={-266} r={14} fill={hairCol} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          )}

          {/* Neck */}
          <rect x={-7} y={-236} width={15} height={22} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />
          <ellipse cx={-21} cy={-258} rx={4.5} ry={7} fill={skinShade} stroke={OUTLINE} strokeWidth={2.6} />

          {/* Feminine oval face */}
          <path
            d="M -21 -264 C -23 -289, 21 -290, 23 -264 C 24 -245, 14 -231, 3 -230 C -11 -230, -20 -244, -21 -264 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <ellipse cx={11} cy={-274} rx={6} ry={3} fill={skinHi} opacity={0.42} />
          <ellipse cx={14} cy={-249} rx={4.8} ry={2.6} fill="#fb7185" opacity={0.24} />

          {/* Hair front */}
          <path
            d="M -22 -264 C -25 -290, 2 -299, 20 -286 C 25 -280, 24 -268, 21 -266 C 14 -276, 2 -280, -11 -274 C -17 -270, -19 -263, -22 -264 Z"
            fill={hairCol}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {isElder && (
            <path d="M -8 -286 Q 8 -289 16 -280" fill="none" stroke="#e2e8f0" strokeWidth={3} strokeLinecap="round" />
          )}

          {/* Maroon Tip / Bindi */}
          <circle cx={7} cy={-276} r={2.8} fill="#b91c1c" />

          <CharacterEyes
            positions={[-2, 15]}
            y={-260}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            rx={6.4}
            ry={7.4}
            eyelashes={true}
            elderLid={isElder}
            skinShade={skinShade}
            expression={expression}
          />

          <path d="M 8 -254 Q 11 -250 8 -247" fill="none" stroke={OUTLINE} strokeWidth={1.9} strokeLinecap="round" />

          <path
            d={`M -8 ${-271 + browTilt * 0.2} Q -2 ${-274 - browTilt * 0.16} 4 ${-271 - browTilt * 0.2}`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2.1}
            strokeLinecap="round"
          />
          <path
            d={`M 9 ${-271 - browTilt * 0.2} Q 15 ${-274 - browTilt * 0.16} 21 ${-271 + browTilt * 0.2}`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2.1}
            strokeLinecap="round"
          />

          <CharacterMouth
            x={7}
            y={-240}
            mouthOpen={m.mouthOpenNorm}
            expression={expression}
            lipColor="#be123c"
          />

          {rimLightColor && (
            <path
              d="M 4 -289 C 17 -288, 24 -276, 23 -256"
              fill="none"
              stroke={rimLightColor}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={rimLightOpacity}
            />
          )}

          <FaceDrops frame={m.frame} tears={tears} sweatDrop={sweatDrop} wet={wet} />
        </g>

        <InlineHeldProp gesture={gesture} yShift={8} />

        <ArmLimb
          shoulder={[20, -206]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor={blouseCol}
          skin={skin}
          skinShade={skinShade}
          upperWidth={13.5}
          foreWidth={10.5}
          sleeveFraction={0.55}
          bangles={bangles}
        />

        {frontLeftArm && (
          <ArmLimb
            shoulder={[-22, -206]}
            elbow={arms.leftElbow}
            hand={arms.leftHand}
            handAngle={arms.leftHandAngle}
            handShape={arms.leftHandShape}
            sleeveColor={blouseCol}
            skin={skinShade}
            skinShade={skinShade}
            upperWidth={13.5}
            foreWidth={10.5}
            sleeveFraction={0.55}
            mirrorThumb={true}
            bangles={bangles}
            renderMode="forearm"
          />
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 7. CHARACTER 3: OYON (Age 10 / Age 12 / Age 40 Corporate Executive)
// ===========================================================================

export interface OyonProps extends BaseCastProps {
  ageVariant?: "10" | "12" | "40";
  outfit?: "schoolUniform" | "casual" | "corporateSuit" | "rolledShirt";
  showSchoolBag?: boolean;
}

export const Oyon: React.FC<OyonProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  flipX,
  pose = "threeQuarter",
  seatHeight = 96,
  mouthOpen = 0,
  walkPhase = 0,
  tremble = false,
  headTilt = 0,
  bodyLean = 0,
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  blinkOffset = 14,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  wet = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  gesture = "idle",
  expression = "warmSmile",
  ageVariant = "40",
  outfit,
  showSchoolBag = false,
}) => {
  const isChild10 = ageVariant === "10";
  const isTeen12 = ageVariant === "12";
  const isYoung = isChild10 || isTeen12;
  const ageScale = isChild10 ? 0.68 : isTeen12 ? 0.79 : 1.0;

  const resolvedOutfit =
    outfit ?? (isYoung ? "schoolUniform" : "corporateSuit");

  const m = useCharacterMotion({
    x,
    y,
    scale: scale * ageScale,
    facing,
    flipX,
    pose,
    mouthOpen,
    walkPhase,
    tremble,
    headTilt,
    bodyLean,
    squashX,
    squashY,
    followThroughLag,
    animateOnTwos,
    blinkOffset,
    footAnchorY: 0,
  });

  const skin = "#ebc09b";
  const skinShade = "#ce9d75";
  const skinHi = "#fbe0c6";

  const topCol =
    resolvedOutfit === "schoolUniform"
      ? "#bae6fd"
      : resolvedOutfit === "corporateSuit"
        ? "#1e293b"
        : resolvedOutfit === "rolledShirt"
          ? "#f8fafc"
          : "#3b82f6";
  const topShade =
    resolvedOutfit === "schoolUniform"
      ? "#7dd3fc"
      : resolvedOutfit === "corporateSuit"
        ? "#0f172a"
        : resolvedOutfit === "rolledShirt"
          ? "#cbd5e1"
          : "#1d4ed8";
  const pantsCol =
    resolvedOutfit === "schoolUniform"
      ? "#1e3a8a"
      : resolvedOutfit === "corporateSuit"
        ? "#0f172a"
        : "#334155";
  const pantsShade = "#0f172a";
  const shoeCol = isYoung ? "#f8fafc" : "#18181b";

  const isSeated = pose === "seated";
  const isKneel = pose === "kneel";
  const isWalking = pose === "sideWalk" || pose === "sideRun";
  const torsoShiftY = isSeated ? 110 - seatHeight : isKneel ? 44 : 0;
  const arms = computeArmSpec(gesture, isWalking, m.leftArmDeg, m.rightArmDeg);
  const frontLeftArm =
    gesture === "plead" ||
    gesture === "holdKhata" ||
    gesture === "holdDiary" ||
    gesture === "coverFace" ||
    gesture === "steerWheel" ||
    gesture === "carryFather";
  const browTilt = getBrowTilt(expression);

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={isSeated ? 36 : 31} show={showShadow} />

      {/* LEGS (Shorts for 10yo schoolboy, trousers for 12yo & 40yo) */}
      {isSeated ? (
        <g>
          <path d={`M -10 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -10`} fill="none" stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M -10 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -10`} fill="none" stroke={isChild10 ? skinShade : pantsShade} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M 2 ${-seatHeight + 2} L 46 ${-seatHeight + 10} L 44 -8`} fill="none" stroke={OUTLINE} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M 2 ${-seatHeight + 2} L 46 ${-seatHeight + 10} L 44 -8`} fill="none" stroke={isChild10 ? skin : pantsCol} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
          {isChild10 && (
            <path d={`M -2 ${-seatHeight} L 34 ${-seatHeight + 8}`} fill="none" stroke={pantsCol} strokeWidth={24} strokeLinecap="round" />
          )}
          <path d="M 35 -6 L 60 -2 L 58 2 L 34 2 Z" fill={shoeCol} stroke={OUTLINE} strokeWidth={3} />
        </g>
      ) : isKneel ? (
        <g>
          <path d="M -14 -64 L -16 -6 L -44 -2" fill="none" stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -14 -64 L -16 -6 L -44 -2" fill="none" stroke={pantsShade} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 8 -64 L 16 -5 L -16 -1" fill="none" stroke={OUTLINE} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 8 -64 L 16 -5 L -16 -1" fill="none" stroke={pantsCol} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={-20} cy={-2} rx={8} ry={4} fill={shoeCol} stroke={OUTLINE} strokeWidth={2.6} />
        </g>
      ) : (
        <g>
          <g transform={`translate(-10, -110) rotate(${m.leftLegDeg})`}>
            {isChild10 ? (
              <>
                <rect x={-9} y={0} width={18} height={46} rx={3} fill={pantsCol} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
                <rect x={-7} y={46} width={14} height={54} fill={skinShade} stroke={OUTLINE} strokeWidth={3.4} />
              </>
            ) : (
              <path d="M -9 0 L -7 98 L 9 98 L 10 0 Z" fill={pantsShade} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
            )}
            <path d="M -7 98 L -7 108 L 18 108 L 11 98 Z" fill={shoeCol} stroke={OUTLINE} strokeWidth={3.2} />
          </g>
          <g transform={`translate(11, -110) rotate(${m.rightLegDeg})`}>
            {isChild10 ? (
              <>
                <rect x={-10} y={0} width={20} height={48} rx={3} fill={pantsCol} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
                <rect x={-7} y={48} width={14} height={54} fill={skin} stroke={OUTLINE} strokeWidth={3.4} />
              </>
            ) : (
              <path d="M -10 0 L -8 100 L 9 100 L 11 0 Z" fill={pantsCol} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
            )}
            <path d="M -8 100 L -8 110 L 19 110 L 12 100 Z" fill={shoeCol} stroke={OUTLINE} strokeWidth={3.4} />
          </g>
        </g>
      )}

      {/* TORSO + NESTED HEAD */}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -110)}`}>
        {/* School backpack behind back if schoolboy */}
        {showSchoolBag && (
          <g transform="translate(-26, -180)">
            <rect x={-16} y={-28} width={24} height={62} rx={7} fill="#dc2626" stroke={OUTLINE} strokeWidth={3.4} />
            <rect x={-14} y={-10} width={14} height={22} rx={3} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
          </g>
        )}

        <ArmLimb
          shoulder={[-23, -214]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor={topShade}
          skin={skinShade}
          skinShade={skinShade}
          sleeveFraction={resolvedOutfit === "corporateSuit" ? 1.65 : 0.62}
          mirrorThumb={true}
          watchColor={!isYoung ? "#0f172a" : undefined}
          watchFace="#38bdf8"
          renderMode={frontLeftArm ? "upper" : "full"}
        />

        {/* Torso */}
        <path
          d="M -26 -224 Q -29 -166 -23 -110 L 25 -110 Q 30 -166 26 -224 Q 0 -234 -26 -224 Z"
          fill={topCol}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path
          d="M -24 -221 Q -27 -166 -21 -112 L -8 -112 Q -14 -168 -11 -222 Z"
          fill={topShade}
          opacity={0.5}
        />

        {/* Corporate Suit White Shirt V & Tie */}
        {resolvedOutfit === "corporateSuit" ? (
          <g>
            <polygon points="-10,-226 14,-226 6,-172" fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.2} />
            <polygon points="1,-222 8,-222 10,-166 5,-156 0,-166" fill="#1d4ed8" stroke={OUTLINE} strokeWidth={2} />
          </g>
        ) : (
          <line x1={5} y1={-222} x2={5} y2={-114} stroke={OUTLINE} strokeWidth={2} />
        )}

        <polygon points="-12,-229 5,-216 -4,-213 -16,-222" fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.2} />
        <polygon points="16,-228 5,-216 14,-213 21,-221" fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.2} />

        {/* HEAD GROUP */}
        <g transform={pivotHead(m, -225, isChild10 ? 1.32 : isTeen12 ? 1.24 : 1.16)}>
          <rect x={-8} y={-243} width={18} height={24} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3.2} />
          <ellipse cx={-23} cy={-266} rx={5.5} ry={8} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />

          <path
            d="M -23 -272 C -25 -297, 23 -300, 26 -272 C 28 -252, 18 -236, 5 -235 C -12 -235, -22 -248, -23 -272 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <ellipse cx={12} cy={-282} rx={7} ry={3.5} fill={skinHi} opacity={0.42} />

          {/* Light executive stubble at age 40 */}
          {!isYoung && (
            <path
              d="M -16 -254 C -13 -241, -4 -236, 6 -236 C 17 -236, 22 -244, 22 -253 C 17 -247, 11 -243, 5 -243 C -3 -243, -11 -248, -16 -254 Z"
              fill="#334155"
              opacity={0.35}
            />
          )}

          {/* Hair — tousled bangs for 10/12yo, sharp styled quiff for 40yo */}
          <path
            d={
              isYoung
                ? "M -24 -272 C -27 -298, 2 -308, 22 -294 C 28 -288, 26 -275, 22 -274 C 14 -282, 4 -280, -4 -274 C -10 -280, -18 -272, -24 -272 Z"
                : "M -24 -272 C -28 -302, 4 -312, 24 -295 C 29 -288, 27 -276, 23 -274 C 18 -285, 4 -287, -9 -282 C -17 -279, -20 -270, -24 -272 Z"
            }
            fill="#0f172a"
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />

          <CharacterEyes
            positions={[-2, 16]}
            y={-268}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            rx={isChild10 ? 7.4 : 6.8}
            ry={isChild10 ? 8.4 : 7.8}
            expression={expression}
          />

          <path d="M 8 -262 Q 12 -258 8 -254" fill="none" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />

          <path
            d={`M -9 ${-279 + browTilt * 0.22} Q -2 ${-282 - browTilt * 0.18} 4 ${-279 - browTilt * 0.22}`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <path
            d={`M 10 ${-279 - browTilt * 0.22} Q 16 ${-282 - browTilt * 0.18} 23 ${-279 + browTilt * 0.22}`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2.4}
            strokeLinecap="round"
          />

          <CharacterMouth x={7} y={-247} mouthOpen={m.mouthOpenNorm} expression={expression} />

          {rimLightColor && (
            <path
              d="M 4 -297 C 18 -296, 26 -284, 25 -264"
              fill="none"
              stroke={rimLightColor}
              strokeWidth={3.2}
              strokeLinecap="round"
              opacity={rimLightOpacity}
            />
          )}

          <FaceDrops frame={m.frame} tears={tears} sweatDrop={sweatDrop} wet={wet} />
        </g>

        <InlineHeldProp gesture={gesture} />

        <ArmLimb
          shoulder={[21, -212]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor={topCol}
          sleeveShade={topShade}
          skin={skin}
          skinShade={skinShade}
          sleeveFraction={resolvedOutfit === "corporateSuit" ? 1.65 : 0.62}
        />

        {frontLeftArm && (
          <ArmLimb
            shoulder={[-23, -214]}
            elbow={arms.leftElbow}
            hand={arms.leftHand}
            handAngle={arms.leftHandAngle}
            handShape={arms.leftHandShape}
            sleeveColor={topShade}
            skin={skinShade}
            skinShade={skinShade}
            sleeveFraction={resolvedOutfit === "corporateSuit" ? 1.65 : 0.62}
            mirrorThumb={true}
            watchColor={!isYoung ? "#0f172a" : undefined}
            renderMode="forearm"
          />
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 8. SUPPORTING CAST: Nandini, Rahat, Watchmaker, Darowan, Doctor
// ===========================================================================

export const Nandini: React.FC<BaseCastProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  flipX,
  pose = "threeQuarter",
  seatHeight = 0,
  mouthOpen = 0,
  walkPhase = 0,
  tremble = false,
  headTilt = 0,
  bodyLean = 0,
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  blinkOffset = 22,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  gesture = "idle",
  expression = "warmSmile",
}) => {
  const m = useCharacterMotion({
    x,
    y,
    scale,
    facing,
    flipX,
    pose,
    mouthOpen,
    walkPhase,
    tremble,
    headTilt,
    bodyLean,
    squashX,
    squashY,
    followThroughLag,
    animateOnTwos,
    blinkOffset,
    footAnchorY: 0,
  });

  const skin = "#e5b690";
  const skinShade = "#c6946e";
  const saree = "#0d9488";
  const border = "#f59e0b";
  const isSeated = pose === "seated";
  const isKneel = pose === "kneel";
  const torsoShiftY = isSeated ? 105 - seatHeight : isKneel ? 40 : 0;
  const arms = computeArmSpec(gesture, false, m.leftArmDeg, m.rightArmDeg, -206);
  const browTilt = getBrowTilt(expression);

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={34} show={showShadow} />
      {isSeated ? (
        <path
          d={`M -16 ${-seatHeight} L 42 ${-seatHeight + 8} L 40 -4 L -12 -4 Z`}
          fill={saree}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
        />
      ) : isKneel ? (
        <g>
          <path
            d="M -14 -68 L -12 -10 L -46 -3 L -44 -14 L -24 -16 L -24 -68 Z"
            fill={border}
            stroke={OUTLINE}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          <ellipse cx={-44} cy={-3} rx={8} ry={4} fill={skinShade} stroke={OUTLINE} strokeWidth={2.4} />
          <path
            d="M -18 -70 L 18 -68 L 24 -8 C 24 -2, 16 0, 4 0 L -24 0 L -22 -14 L 4 -15 L -14 -68 Z"
            fill={saree}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M 16 -64 L 22 -8 C 22 -3, 15 -1, 4 -1 L -22 -1"
            fill="none"
            stroke={border}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={-22} cy={-2} rx={9} ry={4} fill={skin} stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      ) : (
        <path d="M -24 -110 L 24 -110 L 30 -8 L -28 -8 Z" fill={saree} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
      )}

      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -108)}`}>
        <ArmLimb
          shoulder={[-22, -206]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor="#115e59"
          skin={skinShade}
          skinShade={skinShade}
          sleeveFraction={0.55}
          mirrorThumb={true}
          bangles={["#fbbf24", "#0d9488"]}
        />
        <path d="M -23 -216 Q -27 -164 -23 -108 L 23 -108 Q 27 -164 23 -216 Q 0 -224 -23 -216 Z" fill="#115e59" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        <path d="M -23 -215 L -16 -218 L 24 -110 L -23 -108 Z" fill={saree} stroke={OUTLINE} strokeWidth={3.4} />
        <path d="M -22 -215 L -15 -218 L 22 -112 L 13 -110 Z" fill={border} stroke={OUTLINE} strokeWidth={1.8} />

        <g transform={pivotHead(m, -218)}>
          <circle cx={-25} cy={-264} r={13} fill="#18181b" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          <rect x={-7} y={-236} width={15} height={22} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />
          <path d="M -21 -264 C -23 -289, 21 -290, 23 -264 C 24 -245, 14 -231, 3 -230 C -11 -230, -20 -244, -21 -264 Z" fill={skin} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          <path d="M -22 -264 C -25 -290, 2 -299, 20 -286 C 25 -280, 24 -268, 21 -266 C 14 -276, 2 -280, -11 -274 C -17 -270, -19 -263, -22 -264 Z" fill="#18181b" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          <circle cx={7} cy={-276} r={2.5} fill="#0f766e" />
          <CharacterEyes positions={[-2, 15]} y={-260} eyeScaleY={m.eyeScaleY} lookX={lookX} lookY={lookY} rx={6.4} ry={7.4} eyelashes={true} expression={expression} />
          <path d="M 8 -254 Q 11 -250 8 -247" fill="none" stroke={OUTLINE} strokeWidth={1.9} strokeLinecap="round" />
          <path d={`M -8 ${-271 + browTilt * 0.2} Q -2 ${-274 - browTilt * 0.16} 4 ${-271 - browTilt * 0.2}`} fill="none" stroke={OUTLINE} strokeWidth={2.1} strokeLinecap="round" />
          <path d={`M 9 ${-271 - browTilt * 0.2} Q 15 ${-274 - browTilt * 0.16} 21 ${-271 + browTilt * 0.2}`} fill="none" stroke={OUTLINE} strokeWidth={2.1} strokeLinecap="round" />
          <CharacterMouth x={7} y={-240} mouthOpen={m.mouthOpenNorm} expression={expression} lipColor="#9f1239" />
          {rimLightColor && (
            <path d="M 4 -289 C 17 -288, 24 -276, 23 -256" fill="none" stroke={rimLightColor} strokeWidth={3} strokeLinecap="round" opacity={rimLightOpacity} />
          )}
          <FaceDrops frame={m.frame} tears={tears} sweatDrop={sweatDrop} />
        </g>

        <ArmLimb
          shoulder={[20, -206]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor="#115e59"
          skin={skin}
          skinShade={skinShade}
          sleeveFraction={0.55}
          bangles={["#fbbf24", "#0d9488"]}
        />
      </g>
    </g>
  );
};

export const Rahat: React.FC<BaseCastProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "left",
  flipX,
  pose = "seated",
  seatHeight = 96,
  mouthOpen = 0,
  walkPhase = 0,
  tremble = false,
  headTilt = 0,
  bodyLean = 0,
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  blinkOffset = 26,
  lookX = -2,
  lookY = 0,
  showShadow = false,
  gesture = "waveOff",
  expression = "smug",
}) => {
  const m = useCharacterMotion({
    x,
    y,
    scale: scale * 0.82,
    facing,
    flipX,
    pose,
    mouthOpen,
    walkPhase,
    tremble,
    headTilt,
    bodyLean,
    squashX,
    squashY,
    followThroughLag,
    animateOnTwos,
    blinkOffset,
    footAnchorY: 0,
  });
  const skin = "#f1c7a6";
  const skinShade = "#d4a480";
  const isSeated = pose === "seated";
  const torsoShiftY = isSeated ? 110 - seatHeight : 0;
  const arms = computeArmSpec(gesture, false, m.leftArmDeg, m.rightArmDeg);
  const browTilt = getBrowTilt(expression);

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={30} show={showShadow} />
      {!isSeated && (
        <g>
          <rect x={-18} y={-110} width={16} height={100} fill="#1e293b" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          <rect x={4} y={-110} width={16} height={100} fill="#334155" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        </g>
      )}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -110)}`}>
        <ArmLimb shoulder={[-23, -214]} elbow={arms.leftElbow} hand={arms.leftHand} handAngle={arms.leftHandAngle} handShape={arms.leftHandShape} sleeveColor="#7f1d1d" skin={skinShade} skinShade={skinShade} sleeveFraction={0.7} mirrorThumb={true} />
        <path d="M -25 -224 Q -28 -166 -22 -110 L 24 -110 Q 29 -166 25 -224 Q 0 -234 -25 -224 Z" fill="#991b1b" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        <polygon points="-8,-226 12,-226 4,-184" fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
        <polygon points="1,-222 7,-222 8,-182 4,-174 0,-182" fill="#f59e0b" stroke={OUTLINE} strokeWidth={1.6} />

        <g transform={pivotHead(m, -225, 1.24)}>
          <rect x={-8} y={-243} width={18} height={24} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3.2} />
          <path d="M -23 -272 C -25 -297, 23 -300, 26 -272 C 28 -252, 18 -236, 5 -235 C -12 -235, -22 -248, -23 -272 Z" fill={skin} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          {/* Slicked rich kid hairstyle */}
          <path d="M -24 -272 C -27 -302, 8 -314, 26 -292 C 30 -286, 26 -274, 22 -274 C 14 -286, -2 -284, -14 -278 C -19 -275, -21 -270, -24 -272 Z" fill="#0f172a" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          <CharacterEyes positions={[-2, 16]} y={-268} eyeScaleY={m.eyeScaleY} lookX={lookX} lookY={lookY} expression={expression} />
          <path d="M 8 -262 Q 12 -258 8 -254" fill="none" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />
          <path d={`M -9 ${-279 + browTilt * 0.22} Q -2 ${-282 - browTilt * 0.18} 4 ${-279 - browTilt * 0.22}`} fill="none" stroke={OUTLINE} strokeWidth={2.4} strokeLinecap="round" />
          <path d={`M 10 ${-279 - browTilt * 0.22} Q 16 ${-282 - browTilt * 0.18} 23 ${-279 + browTilt * 0.22}`} fill="none" stroke={OUTLINE} strokeWidth={2.4} strokeLinecap="round" />
          <CharacterMouth x={7} y={-247} mouthOpen={m.mouthOpenNorm} expression={expression} />
        </g>

        <ArmLimb shoulder={[21, -212]} elbow={arms.rightElbow} hand={arms.rightHand} handAngle={arms.rightHandAngle} handShape={arms.rightHandShape} sleeveColor="#991b1b" skin={skin} skinShade={skinShade} sleeveFraction={0.7} />
      </g>
    </g>
  );
};

export const Watchmaker: React.FC<BaseCastProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "left",
  flipX,
  pose = "seated",
  seatHeight = 90,
  mouthOpen = 0,
  walkPhase = 0,
  tremble = false,
  headTilt = 0,
  bodyLean = 4,
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  blinkOffset = 31,
  lookX = -2,
  lookY = 0,
  showShadow = true,
  gesture = "idle",
  expression = "calm",
}) => {
  const m = useCharacterMotion({
    x,
    y,
    scale,
    facing,
    flipX,
    pose,
    mouthOpen,
    walkPhase,
    tremble,
    headTilt,
    bodyLean,
    squashX,
    squashY,
    followThroughLag,
    animateOnTwos,
    blinkOffset,
    footAnchorY: 0,
  });
  const skin = "#dda882";
  const skinShade = "#bd8963";
  const isSeated = pose === "seated";
  const torsoShiftY = isSeated ? 110 - seatHeight : 0;
  const arms = computeArmSpec(gesture, false, m.leftArmDeg, m.rightArmDeg);
  const browTilt = getBrowTilt(expression);

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={34} show={showShadow} />
      {isSeated ? (
        <g>
          <path d={`M -10 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -10`} fill="none" stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M -10 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -10`} fill="none" stroke="#334155" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M 2 ${-seatHeight + 2} L 46 ${-seatHeight + 10} L 44 -8`} fill="none" stroke={OUTLINE} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M 2 ${-seatHeight + 2} L 46 ${-seatHeight + 10} L 44 -8`} fill="none" stroke="#475569" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : (
        <g>
          <rect x={-18} y={-110} width={16} height={102} fill="#334155" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          <rect x={4} y={-110} width={16} height={102} fill="#475569" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        </g>
      )}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -110)}`}>
        <ArmLimb shoulder={[-23, -214]} elbow={arms.leftElbow} hand={arms.leftHand} handAngle={arms.leftHandAngle} handShape={arms.leftHandShape} sleeveColor="#cbd5e1" skin={skinShade} skinShade={skinShade} sleeveFraction={0.7} mirrorThumb={true} />
        {/* Striped shirt + brown craft waistcoat */}
        <path d="M -26 -224 Q -29 -166 -23 -110 L 25 -110 Q 30 -166 26 -224 Q 0 -234 -26 -224 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        <path d="M -25 -224 L -6 -224 L -4 -110 L -23 -110 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        <path d="M 8 -224 L 25 -224 L 25 -110 L 6 -110 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={3} />

        <g transform={pivotHead(m, -225)}>
          <rect x={-8} y={-243} width={18} height={24} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3.2} />
          <path d="M -23 -272 C -25 -297, 23 -300, 26 -272 C 28 -252, 18 -236, 5 -235 C -12 -235, -22 -248, -23 -272 Z" fill={skin} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          {/* Grey hair + full silver-streaked beard */}
          <path d="M -24 -272 C -25 -294, 0 -300, 19 -290 C 26 -285, 25 -276, 22 -275 C 12 -284, -4 -285, -15 -278 Z" fill="#94a3b8" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          <path d="M -18 -254 C -15 -236, 20 -236, 22 -254 C 15 -246, 5 -244, -6 -246 Z" fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.2} />
          <CharacterEyes positions={[-2, 16]} y={-268} eyeScaleY={m.eyeScaleY} lookX={lookX} lookY={lookY} elderLid={true} skinShade={skinShade} expression={expression} />
          {/* Round watchmaker glasses */}
          <circle cx={-2} cy={-268} r={8.5} fill="none" stroke="#1e293b" strokeWidth={2.4} />
          <circle cx={16} cy={-268} r={8.5} fill="rgba(254,240,138,0.22)" stroke="#1e293b" strokeWidth={2.8} />
          <line x1={6.5} y1={-268} x2={7.5} y2={-268} stroke="#1e293b" strokeWidth={2.4} />
          <path d="M 8 -262 Q 12 -258 8 -254" fill="none" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />
          <path d={`M -9 ${-279 + browTilt * 0.2} Q -2 ${-282 - browTilt * 0.16} 4 ${-279 - browTilt * 0.2}`} fill="none" stroke="#475569" strokeWidth={2.3} strokeLinecap="round" />
          <path d={`M 10 ${-279 - browTilt * 0.2} Q 16 ${-282 - browTilt * 0.16} 23 ${-279 + browTilt * 0.2}`} fill="none" stroke="#475569" strokeWidth={2.3} strokeLinecap="round" />
          <CharacterMouth x={7} y={-247} mouthOpen={m.mouthOpenNorm} expression={expression} />
        </g>

        <InlineHeldProp gesture={gesture} />
        <ArmLimb shoulder={[21, -212]} elbow={arms.rightElbow} hand={arms.rightHand} handAngle={arms.rightHandAngle} handShape={arms.rightHandShape} sleeveColor="#fef3c7" skin={skin} skinShade={skinShade} sleeveFraction={0.7} />
      </g>
    </g>
  );
};

export const Darowan: React.FC<BaseCastProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "left",
  flipX,
  pose = "threeQuarter",
  mouthOpen = 0,
  walkPhase = 0,
  tremble = false,
  headTilt = 0,
  bodyLean = 0,
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  blinkOffset = 35,
  lookX = -2,
  lookY = 0,
  showShadow = true,
  gesture = "idle",
  expression = "sad",
}) => {
  const m = useCharacterMotion({
    x,
    y,
    scale,
    facing,
    flipX,
    pose,
    mouthOpen,
    walkPhase,
    tremble,
    headTilt,
    bodyLean,
    squashX,
    squashY,
    followThroughLag,
    animateOnTwos,
    blinkOffset,
    footAnchorY: 0,
  });
  const skin = "#d49c74";
  const skinShade = "#b37c56";
  const khaki = "#a16207";
  const khakiShade = "#854d0e";
  const arms = computeArmSpec(gesture, false, m.leftArmDeg, m.rightArmDeg);
  const browTilt = getBrowTilt(expression);

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={34} show={showShadow} />
      <g transform={`translate(-10, -110) rotate(${m.leftLegDeg})`}>
        <path d="M -10 0 L -8 100 L 10 100 L 11 0 Z" fill={khakiShade} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        <path d="M -8 100 L -8 110 L 18 110 L 12 100 Z" fill="#18181b" stroke={OUTLINE} strokeWidth={3.2} />
      </g>
      <g transform={`translate(11, -110) rotate(${m.rightLegDeg})`}>
        <path d="M -11 0 L -9 100 L 10 100 L 12 0 Z" fill={khaki} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        <path d="M -9 100 L -9 110 L 19 110 L 13 100 Z" fill="#18181b" stroke={OUTLINE} strokeWidth={3.4} />
      </g>

      <g transform={pivotBody(m, -110)}>
        <ArmLimb shoulder={[-23, -214]} elbow={arms.leftElbow} hand={arms.leftHand} handAngle={arms.leftHandAngle} handShape={arms.leftHandShape} sleeveColor={khakiShade} skin={skinShade} skinShade={skinShade} sleeveFraction={0.75} mirrorThumb={true} />
        <path d="M -27 -224 Q -30 -166 -24 -110 L 26 -110 Q 31 -166 27 -224 Q 0 -234 -27 -224 Z" fill={khaki} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        <rect x={-25} y={-114} width={52} height={9} rx={2} fill="#18181b" stroke={OUTLINE} strokeWidth={2.2} />
        <line x1={5} y1={-222} x2={5} y2={-114} stroke={OUTLINE} strokeWidth={2.2} />
        {[-204, -184, -164].map((by, i) => (
          <circle key={i} cx={5} cy={by} r={2.3} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.1} />
        ))}

        <g transform={pivotHead(m, -225)}>
          <rect x={-8} y={-243} width={18} height={24} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3.2} />
          <path d="M -23 -272 C -25 -297, 23 -300, 26 -272 C 28 -252, 18 -236, 5 -235 C -12 -235, -22 -248, -23 -272 Z" fill={skin} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          {/* Caretaker uniform peaked cap */}
          <path d="M -25 -278 L 24 -278 L 20 -302 Q 0 -308 -22 -300 Z" fill="#1e3a8a" stroke={OUTLINE} strokeWidth={OUTER_STROKE} strokeLinejoin="round" />
          <path d="M -18 -278 L 32 -274 L 24 -282 Z" fill="#0f172a" stroke={OUTLINE} strokeWidth={2.6} />
          <circle cx={4} cy={-291} r={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.5} />
          {/* Thick handlebar mustache */}
          <path d="M -6 -250 Q 6 -257 20 -250 Q 12 -245 6 -247 Q 0 -245 -6 -250 Z" fill="#334155" stroke={OUTLINE} strokeWidth={1.6} />
          <CharacterEyes positions={[-2, 16]} y={-268} eyeScaleY={m.eyeScaleY} lookX={lookX} lookY={lookY} elderLid={true} skinShade={skinShade} expression={expression} />
          <path d="M 8 -262 Q 12 -258 8 -254" fill="none" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />
          <path d={`M -9 ${-279 + browTilt * 0.2} Q -2 ${-282 - browTilt * 0.16} 4 ${-279 - browTilt * 0.2}`} fill="none" stroke={OUTLINE} strokeWidth={2.4} strokeLinecap="round" />
          <path d={`M 10 ${-279 - browTilt * 0.2} Q 16 ${-282 - browTilt * 0.16} 23 ${-279 + browTilt * 0.2}`} fill="none" stroke={OUTLINE} strokeWidth={2.4} strokeLinecap="round" />
          <CharacterMouth x={7} y={-246} mouthOpen={m.mouthOpenNorm} expression={expression} />
        </g>

        <ArmLimb shoulder={[21, -212]} elbow={arms.rightElbow} hand={arms.rightHand} handAngle={arms.rightHandAngle} handShape={arms.rightHandShape} sleeveColor={khaki} skin={skin} skinShade={skinShade} sleeveFraction={0.75} />
      </g>
    </g>
  );
};

export const Doctor: React.FC<BaseCastProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "left",
  flipX,
  pose = "threeQuarter",
  mouthOpen = 0,
  walkPhase = 0,
  tremble = false,
  headTilt = 0,
  bodyLean = 0,
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  blinkOffset = 40,
  lookX = -2,
  lookY = 0,
  showShadow = true,
  gesture = "idle",
  expression = "warmSmile",
}) => {
  const m = useCharacterMotion({
    x,
    y,
    scale,
    facing,
    flipX,
    pose,
    mouthOpen,
    walkPhase,
    tremble,
    headTilt,
    bodyLean,
    squashX,
    squashY,
    followThroughLag,
    animateOnTwos,
    blinkOffset,
    footAnchorY: 0,
  });
  const skin = "#e5b895";
  const skinShade = "#cca07a";
  const arms = computeArmSpec(gesture, false, m.leftArmDeg, m.rightArmDeg);
  const browTilt = getBrowTilt(expression);

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={34} show={showShadow} />
      <g transform={`translate(-10, -110) rotate(${m.leftLegDeg})`}>
        <path d="M -9 0 L -7 98 L 9 98 L 10 0 Z" fill="#1e293b" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        <path d="M -7 98 L -7 108 L 17 108 L 11 98 Z" fill="#0f172a" stroke={OUTLINE} strokeWidth={3.2} />
      </g>
      <g transform={`translate(11, -110) rotate(${m.rightLegDeg})`}>
        <path d="M -10 0 L -8 100 L 9 100 L 11 0 Z" fill="#334155" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
        <path d="M -8 100 L -8 110 L 18 110 L 12 100 Z" fill="#0f172a" stroke={OUTLINE} strokeWidth={3.4} />
      </g>

      <g transform={pivotBody(m, -110)}>
        <ArmLimb shoulder={[-23, -214]} elbow={arms.leftElbow} hand={arms.leftHand} handAngle={arms.leftHandAngle} handShape={arms.leftHandShape} sleeveColor="#e2e8f0" skin={skinShade} skinShade={skinShade} sleeveFraction={1.65} mirrorThumb={true} />

        {/* White clinical coat over shirt & tie */}
        <path d="M -27 -224 Q -31 -140 -26 -62 L 28 -62 Q 32 -140 27 -224 Q 0 -234 -27 -224 Z" fill="#f8fafc" stroke={OUTLINE} strokeWidth={OUTER_STROKE} strokeLinejoin="round" />
        <path d="M -25 -220 L -11 -220 L -11 -64 L -24 -64 Z" fill="#e2e8f0" opacity={0.6} />
        <polygon points="-10,-226 14,-226 6,-172" fill="#bae6fd" stroke={OUTLINE} strokeWidth={2.2} />
        <polygon points="1,-222 7,-222 8,-172 4,-164 0,-172" fill="#0369a1" stroke={OUTLINE} strokeWidth={1.6} />

        {/* Stethoscope draped around neck */}
        <path d="M -14 -226 Q -18 -175 -6 -160 Q 14 -165 18 -224" fill="none" stroke="#1e293b" strokeWidth={4.5} strokeLinecap="round" />
        <circle cx={-6} cy={-158} r={6} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.2} />

        <g transform={pivotHead(m, -225)}>
          <rect x={-8} y={-243} width={18} height={24} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3.2} />
          <path d="M -23 -272 C -25 -297, 23 -300, 26 -272 C 28 -252, 18 -236, 5 -235 C -12 -235, -22 -248, -23 -272 Z" fill={skin} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          <path d="M -24 -272 C -27 -298, 2 -308, 22 -294 C 28 -289, 28 -276, 24 -274 C 19 -283, 6 -286, -8 -281 C -16 -278, -20 -270, -24 -272 Z" fill="#1e293b" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
          <CharacterEyes positions={[-2, 16]} y={-268} eyeScaleY={m.eyeScaleY} lookX={lookX} lookY={lookY} expression={expression} />
          <rect x={-10} y={-275} width={16} height={13} rx={2.5} fill="none" stroke="#334155" strokeWidth={2.1} />
          <rect x={8} y={-275} width={16} height={13} rx={2.5} fill="none" stroke="#334155" strokeWidth={2.1} />
          <line x1={6} y1={-269} x2={8} y2={-269} stroke="#334155" strokeWidth={2.1} />
          <path d="M 8 -262 Q 12 -258 8 -254" fill="none" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />
          <path d={`M -9 ${-279 + browTilt * 0.2} Q -2 ${-282 - browTilt * 0.16} 4 ${-279 - browTilt * 0.2}`} fill="none" stroke={OUTLINE} strokeWidth={2.3} strokeLinecap="round" />
          <path d={`M 10 ${-279 - browTilt * 0.2} Q 16 ${-282 - browTilt * 0.16} 23 ${-279 + browTilt * 0.2}`} fill="none" stroke={OUTLINE} strokeWidth={2.3} strokeLinecap="round" />
          <CharacterMouth x={7} y={-247} mouthOpen={m.mouthOpenNorm} expression={expression} />
        </g>

        <ArmLimb shoulder={[21, -212]} elbow={arms.rightElbow} hand={arms.rightHand} handAngle={arms.rightHandAngle} handShape={arms.rightHandShape} sleeveColor="#f8fafc" sleeveShade="#e2e8f0" skin={skin} skinShade={skinShade} sleeveFraction={1.65} />
      </g>
    </g>
  );
};
