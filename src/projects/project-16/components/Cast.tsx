import React from "react";
import {
  useCharacterMotion,
  type BespokeCharacterPose,
  type UseCharacterMotionOptions,
} from "../../../lib/useCharacterMotion";
import { CARTOON_SPRINGS, onTwos } from "../../../lib/cartoonMotion";

// Re-export motion helpers so scenes can stay aligned on Cast imports
export { CARTOON_SPRINGS, onTwos };
export type { BespokeCharacterPose, UseCharacterMotionOptions };

const OUTLINE = "#0f172a";
const OUTER_STROKE = 4.2;
const INNER_STROKE = 2.5;
const HAND_STROKE = 2.8;

// ===========================================================================
// 1. SHARED PROP & POSE TYPES
// ===========================================================================

export interface BaseCastProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: "left" | "right";
  flipX?: boolean;
  pose?: BespokeCharacterPose;
  /** Seated hip height above local ground y=0 (default 96 for chairs/sofa/bed; use 30 for veranda step, 0 for mat) */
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
  rimLightColor?: string;
  rimLightOpacity?: number;
  showShadow?: boolean;
}

export type MahmudGesture =
  | "idle"
  | "rubbingForehead"
  | "plead"
  | "comfortReach"
  | "reachLeft"
  | "holdHandRight"
  | "holdHandLeft"
  | "holdingPaper"
  | "holdingWaterGlass"
  | "wipeTears";

export type MahmudExpression =
  | "calmSmile"
  | "stressedSweat"
  | "hopeful"
  | "heartbrokenBlank"
  | "tenderSad"
  | "embarrassed";

export type RupaGesture =
  | "idle"
  | "animatedPointing"
  | "holdingBowl"
  | "holdingTray"
  | "holdingTiffin"
  | "coveringMouth"
  | "combHair"
  | "holdHandRight"
  | "holdHandLeft"
  | "hugFeet"
  | "handOnHeart"
  | "gossipLean";

export type RupaExpression =
  | "excitedGossip"
  | "obliviousSmile"
  | "guiltyTears"
  | "cryingSob"
  | "shockedGasp"
  | "calmPoise"
  | "dismissive";

export type AmenaGesture =
  | "idle"
  | "holdingBox"
  | "comfortReach"
  | "wipeEyes"
  | "seatedPat";

export type AmenaExpression =
  | "sadSilent"
  | "affectionate"
  | "worried"
  | "crying";

export type JabbarGesture =
  | "idle"
  | "pointing"
  | "holdingPenPaper"
  | "tearingPaper"
  | "holdingLock"
  | "patBack"
  | "comfortReach"
  | "armsCrossed";

export type JabbarExpression =
  | "businessPleased"
  | "furiousGlare"
  | "respectfulNod"
  | "shocked";

export type JorinaGesture =
  | "idle"
  | "gossipGesture"
  | "holdingPaanBox"
  | "coverSmirk"
  | "waveOff";

export type JorinaExpression = "nosySmirk" | "shockedGossip" | "amused";

export type KaderGesture =
  | "idle"
  | "plead"
  | "pointAngry"
  | "packingBox"
  | "armsOutPanic";

export type KaderExpression =
  | "supportive"
  | "helplessSad"
  | "angry"
  | "joyful";

export type CustomerGesture = "idle" | "mockPoint" | "waveOff" | "sipWater";

export type CustomerExpression = "mockingGrin" | "amused" | "smug";

// ===========================================================================
// 2. BESPOKE SVG ANATOMY & HAND-CRAFTED PROP HELPERS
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
 * Pivot body lean at the hip/waist joint instead of character feet (0, 0).
 */
const pivotBody = (
  m: { breathY: number; bodyRotation: number },
  hipY = -112
): string => `translate(0, ${m.breathY}) rotate(${m.bodyRotation} 0 ${hipY})`;

/**
 * Pivot head tilt AND apply cute storybook head proportion scale at the base of the neck,
 * keeping heads/necks anchored cleanly on shoulders while giving Project 13-14 cartoon charm.
 */
const pivotHead = (
  m: { talkBobY: number; headRotation: number },
  neckY = -214,
  headScale = 1.24
): string =>
  `translate(0, ${neckY}) translate(0, ${m.talkBobY}) rotate(${m.headRotation}) scale(${headScale}) translate(0, ${-neckY})`;

/**
 * Big luminous storybook cartoon eyes matching Project 13-14 appeal.
 */
const CuteCartoonEyes: React.FC<{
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
}> = ({
  positions,
  y,
  eyeScaleY,
  lookX,
  lookY,
  rx = 7.0,
  ry = 8.0,
  pupilR = 3.8,
  eyelashes = false,
  elderLid = false,
  skinShade = "#cca07a",
}) => (
  <>
    {positions.map((ex, idx) => (
      <g key={idx} transform={`translate(${ex}, ${y}) scale(1, ${eyeScaleY})`}>
        <ellipse
          cx={0}
          cy={0}
          rx={rx}
          ry={ry}
          fill="#ffffff"
          stroke={OUTLINE}
          strokeWidth={2.3}
        />
        {elderLid && (
          <path
            d={`M ${-rx + 1} ${-ry * 0.45} Q 0 ${-ry * 0.9} ${rx - 1} ${-ry * 0.45}`}
            fill="none"
            stroke={skinShade}
            strokeWidth={1.6}
          />
        )}
        {eyelashes && (
          <g stroke={OUTLINE} strokeWidth={1.9} strokeLinecap="round">
            <line
              x1={idx === 0 ? -rx + 1 : rx - 1}
              y1={-ry * 0.4}
              x2={idx === 0 ? -rx - 2.5 : rx + 2.5}
              y2={-ry * 0.75}
            />
            <line
              x1={idx === 0 ? -rx * 0.6 : rx * 0.6}
              y1={-ry * 0.78}
              x2={idx === 0 ? -rx * 0.85 : rx * 0.85}
              y2={-ry * 1.1}
            />
          </g>
        )}
        <circle cx={lookX * 0.55} cy={0.5 + lookY * 0.4} r={pupilR} fill="#0f172a" />
        <circle cx={lookX * 0.55 + 1.3} cy={lookY * 0.4 - 1.4} r={1.45} fill="#ffffff" />
        <circle cx={lookX * 0.55 - 1.2} cy={lookY * 0.4 + 1.4} r={0.7} fill="#ffffff" opacity={0.85} />
      </g>
    ))}
  </>
);

/**
 * Hand-crafted 4-fingered cartoon hand with distinct articulated thumb and finger lines.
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
  ringColor?: string;
}> = ({
  x,
  y,
  angleDeg = 0,
  skin,
  skinShade,
  shape = "open",
  mirrorThumb = false,
  scale = 1,
  ringColor,
}) => {
  const sy = mirrorThumb ? -scale : scale;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angleDeg}) scale(${scale}, ${sy})`}>
      {shape === "point" && (
        <g>
          {/* Palm & curled lower fingers */}
          <path
            d="M -6 -6 C 2 -8, 10 -6, 13 -1 L 24 -2 C 27 -2, 27 3, 23 3 L 12 4 C 13 8, 9 11, 2 10 L -6 8 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={HAND_STROKE}
            strokeLinejoin="round"
          />
          {/* Thumb tucked up */}
          <path
            d="M -2 -5 Q 4 -12 9 -7 Q 6 -3 1 -2"
            fill={skinShade}
            stroke={OUTLINE}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          {/* Curled finger creases */}
          <path
            d="M 8 4 Q 12 6 9 9 M 4 5 Q 8 7 5 10"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.8}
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
          {/* 4 curled finger ridges */}
          <path
            d="M 3 -6 L 10 -4 M 4 -2 L 11 0 M 4 2 L 11 4 M 3 6 L 9 7"
            stroke={OUTLINE}
            strokeWidth={1.9}
            strokeLinecap="round"
          />
          {/* Opposing thumb */}
          <path
            d="M -3 -5 Q 4 -12 9 -6 Q 6 -2 -1 -1 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={2.3}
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
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <path
            d="M 5 -3 L 14 -1 M 5 1 L 15 2 M 4 5 L 12 6"
            stroke={OUTLINE}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
        </g>
      )}

      {(shape === "open" || shape === "cup") && (
        <g>
          {/* Palm + 4 distinct cartoon fingers */}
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
          {/* Distinct thumb */}
          <path
            d="M -3 -5 Q 2 -13 8 -10 Q 10 -8 4 -3"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Finger separation creases */}
          <path
            d="M 10 -2 L 16 -2 M 10 2 L 16 3 M 9 6 L 14 7"
            stroke={OUTLINE}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </g>
      )}

      {ringColor && (
        <ellipse
          cx={11}
          cy={1.5}
          rx={2.7}
          ry={2.1}
          fill={ringColor}
          stroke={OUTLINE}
          strokeWidth={1.3}
        />
      )}
    </g>
  );
};

/**
 * Two-segment articulated arm with sleeve cuff, optional bangles/wristwatch, and 4-fingered hand.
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
  bangleJitter?: number;
  watchColor?: string;
  ringColor?: string;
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
  sleeveFraction = 0.72,
  mirrorThumb = false,
  bangles,
  bangleJitter = 0,
  watchColor,
  ringColor,
  renderMode = "full",
}) => {
  const [sx, sy] = shoulder;
  const [ex, ey] = elbow;
  const [hx, hy] = hand;

  // Sleeve end point along shoulder->elbow->hand
  const sleeveEndX =
    sleeveFraction <= 1
      ? sx + (ex - sx) * sleeveFraction
      : ex + (hx - ex) * Math.min(0.92, sleeveFraction - 1);
  const sleeveEndY =
    sleeveFraction <= 1
      ? sy + (ey - sy) * sleeveFraction
      : ey + (hy - ey) * Math.min(0.92, sleeveFraction - 1);

  const wristT = 0.85;
  const wx = ex + (hx - ex) * wristT;
  const wy = ey + (hy - ey) * wristT;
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
          <line
            x1={sx}
            y1={sy}
            x2={ex}
            y2={ey}
            stroke={OUTLINE}
            strokeWidth={foreWidth + 7.5}
            strokeLinecap="round"
          />
          <line
            x1={sx}
            y1={sy}
            x2={ex}
            y2={ey}
            stroke={skin}
            strokeWidth={foreWidth}
            strokeLinecap="round"
          />
        </>
      )}

      {!showUpper && showForearm && (
        <>
          <line
            x1={ex}
            y1={ey}
            x2={hx}
            y2={hy}
            stroke={OUTLINE}
            strokeWidth={foreWidth + 7.5}
            strokeLinecap="round"
          />
          <line
            x1={ex}
            y1={ey}
            x2={hx}
            y2={hy}
            stroke={skin}
            strokeWidth={foreWidth}
            strokeLinecap="round"
          />
        </>
      )}

      {/* Sleeve segment */}
      {sleeveFraction <= 1 ? (
        showUpper && (
          <>
            <line
              x1={sx}
              y1={sy}
              x2={sleeveEndX}
              y2={sleeveEndY}
              stroke={OUTLINE}
              strokeWidth={upperWidth + 7.5}
              strokeLinecap="round"
            />
            <line
              x1={sx}
              y1={sy}
              x2={sleeveEndX}
              y2={sleeveEndY}
              stroke={sleeveColor}
              strokeWidth={upperWidth}
              strokeLinecap="round"
            />
          </>
        )
      ) : (
        <>
          {showUpper && (
            <>
              <line
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke={OUTLINE}
                strokeWidth={upperWidth + 7.5}
                strokeLinecap="round"
              />
              <line
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke={sleeveColor}
                strokeWidth={upperWidth}
                strokeLinecap="round"
              />
            </>
          )}
          {showForearm && (
            <>
              <line
                x1={ex}
                y1={ey}
                x2={sleeveEndX}
                y2={sleeveEndY}
                stroke={OUTLINE}
                strokeWidth={upperWidth + 5.5}
                strokeLinecap="round"
              />
              <line
                x1={ex}
                y1={ey}
                x2={sleeveEndX}
                y2={sleeveEndY}
                stroke={sleeveColor}
                strokeWidth={upperWidth - 2}
                strokeLinecap="round"
              />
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

      {/* Optional wrist bangles (Rupa / Amena) */}
      {showForearm && bangles && bangles.length > 0 && (
        <g transform={`translate(${wx}, ${wy}) rotate(${foreAngle})`}>
          {bangles.map((col, idx) => (
            <rect
              key={idx}
              x={-idx * 3.4 + (idx % 2 === 0 ? bangleJitter : -bangleJitter)}
              y={-7.5}
              width={2.8}
              height={15}
              rx={1.3}
              fill={col}
              stroke={OUTLINE}
              strokeWidth={1.1}
            />
          ))}
        </g>
      )}

      {/* Optional wristwatch (Jabbar) */}
      {showForearm && watchColor && (
        <g transform={`translate(${wx}, ${wy}) rotate(${foreAngle})`}>
          <rect
            x={-4}
            y={-8}
            width={7}
            height={16}
            rx={2}
            fill={watchColor}
            stroke={OUTLINE}
            strokeWidth={1.5}
          />
          <circle cx={-0.5} cy={0} r={3.5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.2} />
        </g>
      )}

      {/* Bespoke 4-fingered cartoon hand */}
      {showForearm && (
        <CartoonHand
          x={hx}
          y={hy}
          angleDeg={handAngle}
          skin={skin}
          skinShade={skinShade}
          shape={handShape}
          mirrorThumb={mirrorThumb}
          ringColor={ringColor}
        />
      )}
    </g>
  );
};

/**
 * Shared tear drops & sweat drop accents.
 */
const FaceEmoteDrops: React.FC<{
  frame: number;
  tears?: boolean;
  sweatDrop?: boolean;
  tearPositions?: [[number, number], [number, number]];
  sweatPos?: [number, number];
}> = ({
  frame,
  tears,
  sweatDrop,
  tearPositions = [
    [-4, -258],
    [18, -258],
  ],
  sweatPos = [-22, -280],
}) => {
  const dropPhase = (frame % 24) / 24;
  return (
    <g pointerEvents="none">
      {tears &&
        tearPositions.map(([tx, ty], i) => {
          const yOff = ((frame * 0.9 + i * 8) % 18);
          return (
            <g key={i} transform={`translate(${tx}, ${ty + yOff})`}>
              <path
                d="M 0 -5 C 3 0, 4 5, 0 7 C -4 5, -3 0, 0 -5 Z"
                fill="#7dd3fc"
                stroke="#0284c7"
                strokeWidth={1.3}
                opacity={0.9}
              />
              <circle cx={-1} cy={2} r={1.1} fill="#f8fafc" />
            </g>
          );
        })}
      {sweatDrop && (
        <g transform={`translate(${sweatPos[0]}, ${sweatPos[1] + dropPhase * 9})`}>
          <path
            d="M 0 -7 C 4 0, 5 6, 0 8 C -5 6, -4 0, 0 -7 Z"
            fill="#bae6fd"
            stroke="#0284c7"
            strokeWidth={1.5}
          />
          <circle cx={-1} cy={2} r={1.3} fill="#ffffff" />
        </g>
      )}
    </g>
  );
};

/**
 * Shared ground contact shadow at local y = 0.
 */
const GroundShadow: React.FC<{ rx?: number; ry?: number; show?: boolean }> = ({
  rx = 34,
  ry = 7,
  show = true,
}) =>
  show ? (
    <ellipse cx={0} cy={1} rx={rx} ry={ry} fill="rgba(2, 6, 23, 0.28)" />
  ) : null;

/**
 * Expressive mouth renderer driven by RMS mouthOpenNorm + emotional curve.
 */
const CartoonMouth: React.FC<{
  x: number;
  y: number;
  mouthOpen: number;
  mode: "smile" | "sad" | "frown" | "openShock" | "smirk" | "flat" | "sob";
  lipColor?: string;
}> = ({ x, y, mouthOpen, mode, lipColor }) => {
  const openH = mouthOpen * 8.0;
  if (mode === "openShock" || openH > 2.2) {
    const h = Math.max(mode === "openShock" ? 5.5 : 2.6, openH);
    const w = mode === "sob" ? 7.2 : 6.4;
    return (
      <g transform={`translate(${x}, ${y})`}>
        <ellipse
          cx={0}
          cy={1}
          rx={w}
          ry={Math.min(7.4, 2.2 + h * 0.62)}
          fill="#7f1d1d"
          stroke={OUTLINE}
          strokeWidth={2}
        />
        {h > 3.8 && (
          <path
            d={`M ${-w * 0.5} 2.5 Q 0 ${1 + h * 0.36} ${w * 0.5} 2.5 Z`}
            fill="#fb7185"
          />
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
    mode === "smile"
      ? "M -8 -1 Q 0 6 9 -1"
      : mode === "smirk"
        ? "M -7 1 Q 1 4 9 -3"
        : mode === "sad" || mode === "sob"
          ? "M -7 3 Q 0 -3 8 3"
          : mode === "frown"
            ? "M -8 4 Q 0 -4 8 4"
            : "M -7 1 Q 0 1 7 1";

  return (
    <g transform={`translate(${x}, ${y})`}>
      {lipColor && (
        <path d={d} fill="none" stroke={lipColor} strokeWidth={3.2} strokeLinecap="round" opacity={0.8} />
      )}
      <path
        d={d}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={2.3}
        strokeLinecap="round"
      />
    </g>
  );
};

// ===========================================================================
// 3. BESPOKE PROPS HELD IN HANDS (CARRIED BY CHARACTERS)
// ===========================================================================

const PaperProp: React.FC<{ x: number; y: number; torn?: boolean }> = ({
  x,
  y,
  torn = false,
}) => (
  <g transform={`translate(${x}, ${y})`}>
    {torn ? (
      <>
        <polygon
          points="-26,-16 -2,-16 3,-4 -4,10 2,20 -26,20"
          fill="#fefce8"
          stroke={OUTLINE}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <polygon
          points="14,-16 38,-16 38,20 12,20 17,9 11,-4"
          fill="#fefce8"
          stroke={OUTLINE}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      </>
    ) : (
      <g>
        <rect
          x={-22}
          y={-18}
          width={44}
          height={36}
          rx={2}
          fill="#fefce8"
          stroke={OUTLINE}
          strokeWidth={2.4}
        />
        <rect x={-17} y={-13} width={34} height={7} rx={1} fill="#fde68a" stroke={OUTLINE} strokeWidth={1.3} />
        <line x1={-16} y1={1} x2={16} y2={1} stroke="#64748b" strokeWidth={1.8} />
        <line x1={-16} y1={7} x2={14} y2={7} stroke="#64748b" strokeWidth={1.8} />
        <line x1={-16} y1={13} x2={8} y2={13} stroke="#94a3b8" strokeWidth={1.8} />
      </g>
    )}
  </g>
);

const WaterGlassProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <polygon
      points="-8,-14 8,-14 6,12 -6,12"
      fill="#e0f2fe"
      fillOpacity={0.78}
      stroke={OUTLINE}
      strokeWidth={2.2}
      strokeLinejoin="round"
    />
    <polygon points="-6.5,-2 6.5,-2 5.5,11 -5.5,11" fill="#38bdf8" fillOpacity={0.45} />
    <ellipse cx={0} cy={-14} rx={8} ry={2.2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={1.8} />
  </g>
);

const NaruBowlProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <path
      d="M -18 0 Q -16 17 0 18 Q 16 17 18 0 Z"
      fill="#cbd5e1"
      stroke={OUTLINE}
      strokeWidth={2.5}
    />
    <ellipse cx={0} cy={0} rx={18} ry={5} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.2} />
    {/* Coconut & jaggery naru balls */}
    <circle cx={-7} cy={-2} r={5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.6} />
    <circle cx={4} cy={-3} r={5} fill="#92400e" stroke={OUTLINE} strokeWidth={1.6} />
    <circle cx={-1} cy={-6} r={5} fill="#fde68a" stroke={OUTLINE} strokeWidth={1.6} />
    <circle cx={9} cy={-1} r={4.5} fill="#78350f" stroke={OUTLINE} strokeWidth={1.6} />
  </g>
);

const SemaiTeaTrayProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Metal serving tray */}
    <ellipse cx={0} cy={4} rx={36} ry={8} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.5} />
    <ellipse cx={0} cy={2} rx={32} ry={6} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={1.6} />
    {/* Semai bowl */}
    <path d="M -22 1 Q -20 11 -10 11 Q 0 11 2 1 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth={2} />
    <ellipse cx={-10} cy={1} rx={12} ry={3.5} fill="#fde047" stroke={OUTLINE} strokeWidth={1.8} />
    {/* Two tea cups */}
    <rect x={6} y={-8} width={11} height={11} rx={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
    <ellipse cx={11.5} cy={-8} rx={5.5} ry={1.8} fill="#92400e" stroke={OUTLINE} strokeWidth={1.5} />
    <rect x={20} y={-7} width={10} height={10} rx={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
    <ellipse cx={25} cy={-7} rx={5} ry={1.7} fill="#92400e" stroke={OUTLINE} strokeWidth={1.5} />
  </g>
);

const TiffinCarrierProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Wire frame & handle */}
    <path
      d="M -11 2 L -11 -24 Q 0 -32 11 -24 L 11 2"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={2.6}
      strokeLinecap="round"
    />
    {/* 3 stacked stainless tiers */}
    {[0, -9, -18].map((dy, i) => (
      <g key={i} transform={`translate(0, ${dy})`}>
        <rect
          x={-10}
          y={0}
          width={20}
          height={9}
          rx={2}
          fill={i % 2 === 0 ? "#cbd5e1" : "#e2e8f0"}
          stroke={OUTLINE}
          strokeWidth={2.1}
        />
      </g>
    ))}
    <ellipse cx={0} cy={-18} rx={10} ry={2.5} fill="#f1f5f9" stroke={OUTLINE} strokeWidth={1.8} />
  </g>
);

const HeirloomJewelryBoxProp: React.FC<{ x: number; y: number; open?: boolean }> = ({
  x,
  y,
  open = true,
}) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Open lid angled back */}
    {open && (
      <g transform="translate(0, -10) rotate(-18)">
        <rect
          x={-22}
          y={-15}
          width={44}
          height={15}
          rx={3}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        <rect x={-18} y={-12} width={36} height={9} rx={2} fill="#991b1b" />
      </g>
    )}
    {/* Velvet cushion + gold bangles + mohors inside */}
    {open && (
      <g>
        <ellipse cx={-9} cy={-9} rx={7} ry={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
        <ellipse cx={-7} cy={-10} rx={7} ry={4} fill="none" stroke="#fef08a" strokeWidth={2.2} />
        <circle cx={6} cy={-9} r={4} fill="#facc15" stroke={OUTLINE} strokeWidth={1.6} />
        <circle cx={14} cy={-8} r={3.6} fill="#eab308" stroke={OUTLINE} strokeWidth={1.6} />
      </g>
    )}
    {/* Wooden box base */}
    <rect
      x={-23}
      y={-9}
      width={46}
      height={20}
      rx={3}
      fill="#92400e"
      stroke={OUTLINE}
      strokeWidth={2.6}
    />
    <rect x={-19} y={-5} width={38} height={12} rx={1} fill="#78350f" stroke={OUTLINE} strokeWidth={1.4} />
    {/* Brass front latch */}
    <rect x={-4} y={-8} width={8} height={7} rx={1.5} fill="#facc15" stroke={OUTLINE} strokeWidth={1.7} />
  </g>
);

const IronPadlockProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <path
      d="M -9 -2 L -9 -15 Q 0 -25 9 -15 L 9 -2"
      fill="none"
      stroke="#475569"
      strokeWidth={5.5}
      strokeLinecap="round"
    />
    <path
      d="M -9 -2 L -9 -15 Q 0 -25 9 -15 L 9 -2"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={2.2}
      strokeLinecap="round"
    />
    <rect
      x={-14}
      y={-3}
      width={28}
      height={24}
      rx={4}
      fill="#334155"
      stroke={OUTLINE}
      strokeWidth={2.8}
    />
    <rect x={-10} y={2} width={20} height={14} rx={2} fill="#1e293b" />
    <circle cx={0} cy={8} r={2.8} fill="#94a3b8" />
    <rect x={-1.5} y={9} width={3} height={6} fill="#94a3b8" />
  </g>
);

const PaanBoxProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={6} rx={17} ry={6} fill="#b45309" stroke={OUTLINE} strokeWidth={2.4} />
    <rect x={-17} y={-3} width={34} height={9} fill="#d97706" stroke={OUTLINE} strokeWidth={2.4} />
    <ellipse cx={0} cy={-3} rx={17} ry={5.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.2} />
    {/* Green betel leaves tucked inside */}
    <path d="M -8 -4 Q 0 -12 8 -4 Q 0 0 -8 -4 Z" fill="#15803d" stroke={OUTLINE} strokeWidth={1.6} />
  </g>
);

// ===========================================================================
// 4. CHARACTER 1: MAHMUD (30yo slim hardworking shopkeeper)
// ===========================================================================

export interface MahmudProps extends BaseCastProps {
  gesture?: MahmudGesture;
  expression?: MahmudExpression;
}

export const Mahmud: React.FC<MahmudProps> = ({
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
  blinkOffset = 8,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  gesture = "idle",
  expression = "calmSmile",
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
  const skinHighlight = "#f6d8be";
  const shirt = "#4A90E2";
  const shirtShade = "#2E6DB4";
  const trousers = "#2C3E50";
  const trouserShade = "#1A2530";
  const sandal = "#5C4033";

  const isSeated = pose === "seated";
  const isKneel = pose === "kneel";
  const isWalking = pose === "sideWalk" || pose === "sideRun";
  const torsoShiftY = isSeated ? 110 - seatHeight : isKneel ? 44 : 0;
  const mahmudFrontLeftArm = gesture === "plead" || gesture === "holdingPaper";

  const arms = React.useMemo((): ArmSpec => {
    switch (gesture) {
      case "rubbingForehead":
        return {
          leftElbow: [-36, -172],
          leftHand: [-22, -136],
          leftHandAngle: 12,
          leftHandShape: "grip",
          rightElbow: [42, -204],
          rightHand: [18, -262],
          rightHandAngle: -115,
          rightHandShape: "cup",
        };
      case "plead":
        return {
          leftElbow: [-42, -178],
          leftHand: [14, -174],
          leftHandAngle: -28,
          leftHandShape: "folded",
          rightElbow: [46, -174],
          rightHand: [36, -170],
          rightHandAngle: -145,
          rightHandShape: "folded",
        };
      case "comfortReach":
        return {
          leftElbow: [-36, -174],
          leftHand: [-30, -132],
          leftHandAngle: 80,
          leftHandShape: "open",
          rightElbow: [42, -196],
          rightHand: [72, -192],
          rightHandAngle: -8,
          rightHandShape: "open",
        };
      case "reachLeft":
        return {
          leftElbow: [-44, -194],
          leftHand: [-72, -188],
          leftHandAngle: 185,
          leftHandShape: "open",
          rightElbow: [36, -172],
          rightHand: [28, -130],
          rightHandAngle: 88,
          rightHandShape: "open",
        };
      case "holdHandRight":
        return {
          leftElbow: [-36, -174],
          leftHand: [-30, -132],
          leftHandAngle: 85,
          leftHandShape: "open",
          rightElbow: [40, -174],
          rightHand: [66, -148],
          rightHandAngle: 22,
          rightHandShape: "cup",
        };
      case "holdHandLeft":
        return {
          leftElbow: [-40, -174],
          leftHand: [-66, -148],
          leftHandAngle: 158,
          leftHandShape: "cup",
          rightElbow: [36, -174],
          rightHand: [30, -132],
          rightHandAngle: 85,
          rightHandShape: "open",
        };
      case "holdingPaper":
        return {
          leftElbow: [-42, -176],
          leftHand: [0, -166],
          leftHandAngle: -10,
          leftHandShape: "grip",
          rightElbow: [48, -172],
          rightHand: [44, -164],
          rightHandAngle: 185,
          rightHandShape: "grip",
        };
      case "holdingWaterGlass":
        return {
          leftElbow: [-34, -172],
          leftHand: [-26, -132],
          leftHandAngle: 88,
          leftHandShape: "open",
          rightElbow: [38, -178],
          rightHand: [48, -184],
          rightHandAngle: -15,
          rightHandShape: "grip",
        };
      case "wipeTears":
        return {
          leftElbow: [-36, -174],
          leftHand: [-26, -132],
          leftHandAngle: 82,
          leftHandShape: "grip",
          rightElbow: [42, -192],
          rightHand: [24, -242],
          rightHandAngle: -120,
          rightHandShape: "cup",
        };
      case "idle":
      default: {
        const swingL = isWalking ? m.leftArmDeg * 0.8 : 0;
        const swingR = isWalking ? m.rightArmDeg * 0.8 : 0;
        return {
          leftElbow: [-40 + swingL * 0.4, -174],
          leftHand: [-40 + swingL, -132],
          leftHandAngle: 96 - swingL * 0.6,
          leftHandShape: "open",
          rightElbow: [36 + swingR * 0.4, -172],
          rightHand: [32 + swingR, -132],
          rightHandAngle: 78 - swingR * 0.6,
          rightHandShape: "open",
        };
      }
    }
  }, [gesture, isWalking, m.leftArmDeg, m.rightArmDeg]);

  const mouthMode =
    expression === "calmSmile" || expression === "hopeful"
      ? "smile"
      : expression === "heartbrokenBlank"
        ? "flat"
        : expression === "embarrassed"
          ? "sad"
          : "sad";

  const browTilt =
    expression === "stressedSweat" ||
    expression === "tenderSad" ||
    expression === "embarrassed"
      ? -12
      : expression === "heartbrokenBlank"
        ? -6
        : 2;

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={isSeated ? 36 : 30} show={showShadow} />

      {/* LEGS (standing / walking / seated / kneel) */}
      {isSeated ? (
        <g>
          {/* Back thigh & shin */}
          <path
            d={`M -10 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -10`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={24}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M -10 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -10`}
            fill="none"
            stroke={trouserShade}
            strokeWidth={16}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Back sandal */}
          <path
            d="M 22 -8 L 44 -4 L 44 0 L 22 0 Z"
            fill={sandal}
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          {/* Front thigh & shin */}
          <path
            d={`M 2 ${-seatHeight + 2} L 46 ${-seatHeight + 10} L 44 -8`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M 2 ${-seatHeight + 2} L 46 ${-seatHeight + 10} L 44 -8`}
            fill="none"
            stroke={trousers}
            strokeWidth={17}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Front leather sandal */}
          <path
            d="M 35 -6 L 59 -2 L 58 1 L 34 1 Z"
            fill={sandal}
            stroke={OUTLINE}
            strokeWidth={3}
          />
        </g>
      ) : isKneel ? (
        <g>
          {/* Back knee & trailing shin */}
          <path
            d="M -14 -64 L -16 -6 L -44 -2"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={24}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -14 -64 L -16 -6 L -44 -2"
            fill="none"
            stroke={trouserShade}
            strokeWidth={16}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Front knee & trailing shin */}
          <path
            d="M 8 -64 L 16 -5 L -16 -1"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 8 -64 L 16 -5 L -16 -1"
            fill="none"
            stroke={trousers}
            strokeWidth={17}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={-20} cy={-2} rx={8} ry={4} fill={sandal} stroke={OUTLINE} strokeWidth={2.6} />
        </g>
      ) : (
        <g>
          {/* Back leg */}
          <g transform={`translate(-10, -110) rotate(${m.leftLegDeg})`}>
            <path
              d="M -9 0 L -7 98 L 9 98 L 10 0 Z"
              fill={trouserShade}
              stroke={OUTLINE}
              strokeWidth={OUTER_STROKE}
              strokeLinejoin="round"
            />
            <path
              d="M -7 98 L -7 107 L 17 107 L 11 98 Z"
              fill={sandal}
              stroke={OUTLINE}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
          </g>
          {/* Front leg */}
          <g transform={`translate(11, -110) rotate(${m.rightLegDeg})`}>
            <path
              d="M -10 0 L -8 100 L 9 100 L 11 0 Z"
              fill={trousers}
              stroke={OUTLINE}
              strokeWidth={OUTER_STROKE}
              strokeLinejoin="round"
            />
            <line x1={0} y1={16} x2={1} y2={92} stroke={trouserShade} strokeWidth={2.2} opacity={0.55} />
            <path
              d="M -8 100 L -8 110 L 18 110 L 12 100 Z"
              fill={sandal}
              stroke={OUTLINE}
              strokeWidth={3.4}
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {/* UPPER BODY & HEAD */}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -110)}`}>
        {/* Back/left arm behind torso */}
        <ArmLimb
          shoulder={[-23, -214]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor={shirtShade}
          skin={skinShade}
          skinShade={skinShade}
          sleeveFraction={0.68}
          mirrorThumb={true}
          renderMode={mahmudFrontLeftArm ? "upper" : "full"}
        />

        {/* Torso — slim tailored folded-sleeve cotton shirt */}
        <path
          d="M -25 -224 Q -28 -166 -22 -110 L 24 -110 Q 29 -166 25 -224 Q 0 -234 -25 -224 Z"
          fill={shirt}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        {/* Cel-shading crescent on left/back torso */}
        <path
          d="M -23 -221 Q -26 -166 -20 -112 L -7 -112 Q -13 -168 -10 -222 Z"
          fill={shirtShade}
          opacity={0.55}
        />
        {/* Shirt placket, buttons & chest pocket with pen */}
        <line x1={5} y1={-222} x2={5} y2={-114} stroke={OUTLINE} strokeWidth={2.2} />
        {[-204, -184, -164, -144].map((by, i) => (
          <circle key={i} cx={5} cy={by} r={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={1.2} />
        ))}
        <rect
          x={-16}
          y={-196}
          width={14}
          height={16}
          rx={2}
          fill={shirtShade}
          stroke={OUTLINE}
          strokeWidth={2}
        />
        {/* Pocket pen */}
        <line x1={-12} y1={-203} x2={-10} y2={-191} stroke="#0f172a" strokeWidth={2.5} strokeLinecap="round" />
        <line x1={-12} y1={-203} x2={-11} y2={-199} stroke="#fbbf24" strokeWidth={2} />

        {/* Crisp white shirt collar */}
        <polygon
          points="-12,-229 5,-216 -4,-213 -16,-222"
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        <polygon
          points="16,-228 5,-216 14,-213 21,-221"
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        {/* Belt */}
        <rect x={-23} y={-114} width={48} height={8} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.2} />
        <rect x={2} y={-115} width={8} height={10} rx={1.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.8} />

        {/* HEAD GROUP */}
        <g transform={pivotHead(m, -225)}>
          {/* Neck */}
          <rect
            x={-8}
            y={-243}
            width={18}
            height={25}
            rx={5}
            fill={skinShade}
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Back Ear */}
          <ellipse cx={-23} cy={-266} rx={5.5} ry={8} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />

          {/* Soft rounded male cheek & jaw */}
          <path
            d="M -23 -272 C -25 -297, 23 -300, 26 -272 C 28 -252, 18 -236, 5 -235 C -12 -235, -22 -248, -23 -272 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {/* Subtle cel-shading crescent (clean storybook look) */}
          <path
            d="M -21 -271 C -22 -252, -11 -237, 2 -237 C -8 -242, -13 -255, -13 -275 C -13 -284, -9 -290, -3 -293 C -15 -292, -22 -284, -21 -271 Z"
            fill="#0f172a"
            opacity={0.11}
          />
          {/* Soft brow/cheek highlight & warm blush */}
          <ellipse cx={12} cy={-282} rx={7} ry={3.5} fill={skinHighlight} opacity={0.4} />
          <ellipse cx={16} cy={-255} rx={5.2} ry={2.8} fill="#fb7185" opacity={0.2} />

          {/* Neat soft short beard & moustache */}
          <path
            d="M -17 -255 C -15 -242, -5 -236, 6 -236 C 17 -237, 22 -245, 23 -254 C 20 -248, 13 -243, 6 -243 C -4 -243, -12 -248, -17 -255 Z"
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <path
            d="M -3 -252 Q 6 -255 16 -251 Q 10 -249 6 -249 Q 1 -249 -3 -252 Z"
            fill="#1e293b"
          />

          {/* Neat parted black hair */}
          <path
            d="M -24 -272 C -27 -298, 2 -308, 22 -294 C 28 -289, 28 -276, 24 -274 C 19 -283, 6 -286, -8 -281 C -16 -278, -20 -270, -24 -272 Z"
            fill="#18181b"
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -6 -294 Q 7 -297 16 -289"
            fill="none"
            stroke="#475569"
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.55}
          />

          {/* Big luminous storybook cartoon eyes */}
          <CuteCartoonEyes
            positions={[-2, 16]}
            y={-268}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            rx={6.8}
            ry={7.8}
            pupilR={3.7}
          />

          {/* Cute minimal curved nose */}
          <path
            d="M 8 -262 Q 12 -258 8 -255"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2}
            strokeLinecap="round"
          />

          {/* Expressive friendly eyebrows */}
          <path
            d={`M -9 ${-279 + browTilt * 0.22} Q -2 ${-282 - browTilt * 0.18} 4 ${-279 - browTilt * 0.22}`}
            fill="none"
            stroke="#0f172a"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <path
            d={`M 10 ${-279 - browTilt * 0.22} Q 16 ${-282 - browTilt * 0.18} 23 ${-279 + browTilt * 0.22}`}
            fill="none"
            stroke="#0f172a"
            strokeWidth={2.4}
            strokeLinecap="round"
          />

          {/* Mouth */}
          <CartoonMouth
            x={7}
            y={-248}
            mouthOpen={m.mouthOpenNorm}
            mode={mouthMode}
          />

          {/* Rim light highlight */}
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

          <FaceEmoteDrops frame={m.frame} tears={tears} sweatDrop={sweatDrop} />
        </g>

        {/* Props attached between/to hands */}
        {gesture === "holdingPaper" && <PaperProp x={22} y={-166} />}
        {gesture === "holdingWaterGlass" && <WaterGlassProp x={52} y={-190} />}

        {/* Front/right arm */}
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
          sleeveFraction={0.68}
        />

        {mahmudFrontLeftArm && (
          <ArmLimb
            shoulder={[-23, -214]}
            elbow={arms.leftElbow}
            hand={arms.leftHand}
            handAngle={arms.leftHandAngle}
            handShape={arms.leftHandShape}
            sleeveColor={shirtShade}
            skin={skinShade}
            skinShade={skinShade}
            sleeveFraction={0.68}
            mirrorThumb={true}
            renderMode="forearm"
          />
        )}

        {rimLightColor && (
          <path
            d="M 22 -224 Q 29 -190 26 -140"
            fill="none"
            stroke={rimLightColor}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={rimLightOpacity * 0.8}
          />
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 5. CHARACTER 2: RUPA (24yo lively wife, animated bangles + costume="loud"|"calm")
// ===========================================================================

export interface RupaProps extends BaseCastProps {
  costume?: "loud" | "calm";
  gesture?: RupaGesture;
  expression?: RupaExpression;
}

export const Rupa: React.FC<RupaProps> = ({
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
  blinkOffset = 22,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  costume = "loud",
  gesture = "idle",
  expression = "obliviousSmile",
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

  const skin = "#f3c7a2";
  const skinShade = "#dba278";
  const skinHighlight = "#ffe3c9";

  const isLoud = costume === "loud";
  const sariMain = isLoud ? "#E91E63" : "#80CBC4";
  const sariShade = isLoud ? "#AD1457" : "#4DB6AC";
  const sariBorder = isLoud ? "#FBC02D" : "#F8FAFC";
  const blouseColor = isLoud ? "#880E4F" : "#26A69A";

  const loudBangles = ["#ef4444", "#fbbf24", "#ec4899", "#22c55e", "#f59e0b"];
  const calmBangles = ["#f8fafc", "#26A69A"];
  const bangles = isLoud ? loudBangles : calmBangles;
  const bangleJitter = isLoud ? Math.sin(m.frame * 0.45) * 1.4 : 0;

  const isSeated = pose === "seated";
  const isKneel = pose === "kneel";
  const isWalking = pose === "sideWalk" || pose === "sideRun";
  const torsoShiftY = isSeated ? 104 - seatHeight : isKneel ? 42 : 0;
  // In kneel, pivot lean at the hips (0, -112) and cap pitch so waist stays locked & face stays readable
  const kneelPitch = isKneel
    ? Number(Math.max(-12, Math.min(18, m.bodyRotation * 0.62)).toFixed(2))
    : 0;
  const rupaBodyTransform = isKneel
    ? `translate(0, ${m.breathY}) rotate(${kneelPitch} 0 -112)`
    : pivotBody(m, -112);
  const rupaHeadTransform = isKneel
    ? `translate(0, ${m.talkBobY}) rotate(${Number((m.headRotation - kneelPitch * 0.42).toFixed(2))} 0 -212)`
    : pivotHead(m, -212);
  const rupaFrontLeftArm =
    gesture === "hugFeet" || gesture === "holdingTiffin" || gesture === "holdingTray";

  const arms = React.useMemo((): ArmSpec => {
    switch (gesture) {
      case "animatedPointing":
        return {
          leftElbow: [-36, -166],
          leftHand: [-28, -124],
          leftHandAngle: 120,
          leftHandShape: "open",
          rightElbow: [40, -182],
          rightHand: [66, -196],
          rightHandAngle: -16,
          rightHandShape: "point",
        };
      case "holdingBowl":
        return {
          leftElbow: [-36, -166],
          leftHand: [6, -158],
          leftHandAngle: 0,
          leftHandShape: "cup",
          rightElbow: [42, -166],
          rightHand: [40, -164],
          rightHandAngle: 185,
          rightHandShape: "cup",
        };
      case "holdingTray":
        return {
          leftElbow: [-38, -168],
          leftHand: [-6, -162],
          leftHandAngle: 0,
          leftHandShape: "cup",
          rightElbow: [44, -168],
          rightHand: [50, -162],
          rightHandAngle: 180,
          rightHandShape: "cup",
        };
      case "holdingTiffin":
        return {
          leftElbow: [-34, -166],
          leftHand: [-22, -138],
          leftHandAngle: 45,
          leftHandShape: "grip",
          rightElbow: [36, -164],
          rightHand: [44, -134],
          rightHandAngle: 75,
          rightHandShape: "grip",
        };
      case "coveringMouth":
        return {
          leftElbow: [-34, -168],
          leftHand: [-18, -156],
          leftHandAngle: 15,
          leftHandShape: "open",
          rightElbow: [40, -186],
          rightHand: [18, -228],
          rightHandAngle: -115,
          rightHandShape: "cup",
        };
      case "combHair":
        return {
          leftElbow: [-38, -182],
          leftHand: [-26, -214],
          leftHandAngle: -75,
          leftHandShape: "cup",
          rightElbow: [42, -206],
          rightHand: [26, -264],
          rightHandAngle: -125,
          rightHandShape: "grip",
        };
      case "holdHandRight":
        return {
          leftElbow: [-34, -166],
          leftHand: [-26, -124],
          leftHandAngle: 85,
          leftHandShape: "open",
          rightElbow: [38, -164],
          rightHand: [64, -142],
          rightHandAngle: 18,
          rightHandShape: "cup",
        };
      case "holdHandLeft":
        return {
          leftElbow: [-38, -164],
          leftHand: [-64, -142],
          leftHandAngle: 162,
          leftHandShape: "cup",
          rightElbow: [34, -166],
          rightHand: [26, -124],
          rightHandAngle: 85,
          rightHandShape: "open",
        };
      case "hugFeet":
        return {
          leftElbow: [18, -138],
          leftHand: [42, -76],
          leftHandAngle: 62,
          leftHandShape: "cup",
          rightElbow: [34, -132],
          rightHand: [60, -72],
          rightHandAngle: 52,
          rightHandShape: "cup",
        };
      case "handOnHeart":
        return {
          leftElbow: [-34, -166],
          leftHand: [-28, -126],
          leftHandAngle: 85,
          leftHandShape: "open",
          rightElbow: [38, -172],
          rightHand: [12, -176],
          rightHandAngle: -165,
          rightHandShape: "open",
        };
      case "gossipLean":
        return {
          leftElbow: [-36, -168],
          leftHand: [-26, -134],
          leftHandAngle: 65,
          leftHandShape: "open",
          rightElbow: [42, -184],
          rightHand: [32, -220],
          rightHandAngle: -115,
          rightHandShape: "cup",
        };
      case "idle":
      default: {
        const swingL = isWalking ? m.leftArmDeg * 0.75 : 0;
        const swingR = isWalking ? m.rightArmDeg * 0.75 : 0;
        return {
          leftElbow: [-40 + swingL * 0.4, -164],
          leftHand: [-40 + swingL, -124],
          leftHandAngle: 96 - swingL * 0.5,
          leftHandShape: "open",
          rightElbow: [36 + swingR * 0.4, -164],
          rightHand: [32 + swingR, -124],
          rightHandAngle: 82 - swingR * 0.5,
          rightHandShape: "open",
        };
      }
    }
  }, [gesture, isWalking, m.leftArmDeg, m.rightArmDeg]);

  const mouthMode =
    expression === "excitedGossip" || expression === "obliviousSmile" || expression === "calmPoise"
      ? "smile"
      : expression === "shockedGasp"
        ? "openShock"
        : expression === "cryingSob"
          ? "sob"
          : expression === "dismissive"
            ? "smirk"
            : "sad";

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={isSeated ? 34 : 29} show={showShadow} />

      {/* SARI SKIRT / LEGS */}
      {isSeated ? (
        <g>
          {/* Seated sari wrap over forward-bent knees down to feet */}
          <path
            d={`M -20 ${-seatHeight - 4} Q 18 ${-seatHeight - 2} 44 ${-seatHeight + 6} L 40 -10 L -2 -10 L -14 ${-seatHeight + 10} Z`}
            fill={sariMain}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d={`M 36 ${-seatHeight + 6} L 32 -10 L 40 -10 L 44 ${-seatHeight + 6} Z`}
            fill={sariBorder}
            stroke={OUTLINE}
            strokeWidth={2}
          />
          {/* Grounded feet & payel */}
          <ellipse cx={28} cy={-4} rx={11} ry={4.5} fill={skinShade} stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={42} cy={-2} rx={12} ry={5} fill={skin} stroke={OUTLINE} strokeWidth={3} />
          <line x1={32} y1={-6} x2={44} y2={-6} stroke="#cbd5e1" strokeWidth={2} />
        </g>
      ) : isKneel ? (
        <g>
          {/* Back folded calf & tucked foot resting on floor */}
          <path
            d="M 10 -20 C -6 -20, -28 -16, -44 -8 C -48 -5, -46 0, -34 0 L 14 0 C 20 0, 20 -16, 10 -20 Z"
            fill={sariShade}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {/* Tucked bare heel / toes + silver payel */}
          <ellipse cx={-44} cy={-4} rx={10} ry={4.5} fill={skin} stroke={OUTLINE} strokeWidth={2.8} />
          <path d="M -38 -8 Q -35 -5 -33 -8" fill="none" stroke="#cbd5e1" strokeWidth={2} />

          {/* Organic curved saree-wrapped thighs & resting front knee */}
          <path
            d="M -21 -74 C -25 -52, -14 -24, 2 -12 C 12 -4, 28 -2, 28 -12 C 28 -24, 18 -46, 19 -74 Z"
            fill={sariMain}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {/* Cel-shading on back thigh & hip crease */}
          <path
            d="M -20 -72 C -23 -50, -13 -24, 2 -13 C -4 -26, -7 -48, -6 -72 Z"
            fill={sariShade}
            opacity={0.48}
          />
          {/* Curved saree pleat lines over bent knee */}
          <path
            d="M -10 -62 Q 0 -36 16 -14 M -2 -66 Q 10 -40 22 -16"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.8}
            strokeLinecap="round"
            opacity={0.48}
          />
          {/* Golden/teal woven border curving gracefully along trailing lower hem */}
          <path
            d="M -42 -6 Q -12 -10 24 -8 L 24 -1 Q -12 -3 -40 0 Z"
            fill={sariBorder}
            stroke={OUTLINE}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <g>
          {/* Graceful pleated sari drape */}
          <path
            d="M -22 -114 C -26 -64, -25 -22, -21 -8 L 22 -8 C 25 -28, 25 -70, 21 -114 Z"
            fill={sariMain}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {/* Cel-shading & vertical sari pleats */}
          <path d="M -20 -110 L -19 -14 L -6 -14 L -8 -110 Z" fill={sariShade} opacity={0.5} />
          <path d="M -2 -108 L -3 -15 M 5 -108 L 6 -15 M 11 -108 L 13 -15" stroke={OUTLINE} strokeWidth={1.8} opacity={0.5} />
          {/* Woven gold/teal sari hem */}
          <path
            d="M -21 -19 L 22 -19 L 22 -8 L -21 -8 Z"
            fill={sariBorder}
            stroke={OUTLINE}
            strokeWidth={2.2}
          />
          {/* Feet & delicate payel */}
          <g transform={`translate(-8, -10) rotate(${m.leftLegDeg * 0.45})`}>
            <ellipse cx={1} cy={8} rx={9} ry={4} fill={skinShade} stroke={OUTLINE} strokeWidth={2.8} />
          </g>
          <g transform={`translate(10, -10) rotate(${m.rightLegDeg * 0.45})`}>
            <ellipse cx={3} cy={9} rx={10} ry={4.2} fill={skin} stroke={OUTLINE} strokeWidth={3} />
          </g>
        </g>
      )}

      {/* TORSO & HEAD */}
      <g transform={`translate(0, ${torsoShiftY}) ${rupaBodyTransform}`}>
        {/* Left/back arm with bangles */}
        <ArmLimb
          shoulder={[-20, -204]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor={blouseColor}
          skin={skinShade}
          skinShade={skinShade}
          upperWidth={12}
          foreWidth={10}
          sleeveFraction={0.55}
          mirrorThumb={true}
          bangles={bangles}
          bangleJitter={bangleJitter}
          renderMode={rupaFrontLeftArm ? "upper" : "full"}
        />

        {/* Blouse & Sari Pallu Torso */}
        <path
          d="M -21 -210 Q -22 -164 -21 -112 L 22 -112 Q 24 -164 21 -210 Q 0 -218 -21 -210 Z"
          fill={blouseColor}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        {/* Diagonal draped sari aanchal / pallu */}
        <path
          d="M -21 -210 L 8 -209 L 22 -112 L -21 -112 Z"
          fill={sariMain}
          stroke={OUTLINE}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        {/* Golden/teal pallu border stripe */}
        <path
          d="M -21 -210 L -11 -210 L 4 -112 L -7 -112 Z"
          fill={sariBorder}
          stroke={OUTLINE}
          strokeWidth={1.8}
        />
        {/* Waist fold cel-shade */}
        <path d="M -21 -162 Q 0 -158 22 -162 L 22 -112 L -21 -112 Z" fill={sariShade} opacity={0.22} />

        {/* HEAD GROUP */}
        <g transform={rupaHeadTransform}>
          {/* Trailing braided hair (beni) kept anchored inside neck-pivoted head group */}
          {isLoud && (
            <g transform={`translate(-18, -234) rotate(${m.hairLagDeg * 0.45})`}>
              <path
                d="M 0 0 Q -12 30 -8 64 Q -4 84 -10 96"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={11}
                strokeLinecap="round"
              />
              <path
                d="M 0 0 Q -12 30 -8 64 Q -4 84 -10 96"
                fill="none"
                stroke="#18181b"
                strokeWidth={7}
                strokeLinecap="round"
              />
              <circle cx={-10} cy={96} r={3.5} fill="#E91E63" stroke={OUTLINE} strokeWidth={1.5} />
            </g>
          )}
          {/* Neck */}
          <rect
            x={-7}
            y={-229}
            width={15}
            height={26}
            rx={5}
            fill={skinShade}
            stroke={OUTLINE}
            strokeWidth={3}
          />
          {/* Tiny gold chain/mangalsutra */}
          <path d="M -6 -213 Q 1 -207 8 -213" fill="none" stroke="#fbbf24" strokeWidth={2} />

          {/* Back hair bun (khopa) */}
          <circle cx={-19} cy={-258} r={14} fill="#18181b" stroke={OUTLINE} strokeWidth={3.8} />
          {isLoud && (
            <path
              d="M -25 -270 Q -32 -258 -25 -246"
              fill="none"
              stroke="#fefce8"
              strokeWidth={4}
              strokeDasharray="3 4"
              strokeLinecap="round"
            />
          )}

          {/* Soft ghomta veil over head in Scene 7 ("calm") */}
          {!isLoud && (
            <path
              d="M -26 -248 C -30 -284, -4 -298, 22 -276 C 24 -264, 18 -248, -12 -220 L -24 -226 Z"
              fill={sariMain}
              stroke={OUTLINE}
              strokeWidth={OUTER_STROKE}
              strokeLinejoin="round"
            />
          )}

          {/* Cute rounder heart face */}
          <path
            d="M -21 -257 C -23 -281, 21 -284, 24 -257 C 25 -240, 15 -225, 4 -224 C -10 -224, -20 -237, -21 -257 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {/* Subtle cel-shade & cute rosy cheek blush */}
          <path
            d="M -19 -256 C -20 -239, -10 -227, 1 -227 C -8 -232, -12 -245, -12 -261 C -12 -269, -8 -274, -3 -277 C -14 -276, -20 -268, -19 -256 Z"
            fill="#0f172a"
            opacity={0.1}
          />
          <ellipse cx={15} cy={-243} rx={5.8} ry={3.2} fill="#fb7185" opacity={0.34} />
          <ellipse cx={-6} cy={-243} rx={4.5} ry={2.6} fill="#fb7185" opacity={0.22} />
          <ellipse cx={10} cy={-266} rx={6} ry={3.2} fill={skinHighlight} opacity={0.38} />

          {/* Glossy black parted hair framing forehead */}
          <path
            d="M -22 -257 C -24 -284, 4 -292, 21 -276 C 24 -272, 24 -264, 22 -262 C 15 -271, 2 -272, -9 -265 C -15 -261, -19 -255, -22 -257 Z"
            fill="#18181b"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          {!isLoud && (
            <path
              d="M -22 -260 C -22 -287, 5 -293, 22 -276"
              fill="none"
              stroke={sariBorder}
              strokeWidth={3.8}
              strokeLinecap="round"
            />
          )}

          {/* Red forehead tip / bindi */}
          <circle cx={7} cy={-269} r={3.2} fill="#D32F2F" stroke="#7f1d1d" strokeWidth={0.8} />

          {/* Big bright storybook eyes with cute lashes */}
          <CuteCartoonEyes
            positions={[-2, 15]}
            y={-254}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            rx={6.9}
            ry={7.9}
            pupilR={3.8}
            eyelashes={true}
          />

          {/* Soft arched brows */}
          <path
            d="M -8 -265 Q -2 -269 4 -265"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <path
            d="M 10 -265 Q 16 -269 21 -265"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2}
            strokeLinecap="round"
          />

          {/* Cute tiny curved nose & tiny gold nose pin */}
          <path
            d="M 8 -250 Q 12 -246 8 -244"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.9}
            strokeLinecap="round"
          />
          <circle cx={6} cy={-246} r={1.4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={0.7} />

          {/* Mouth */}
          <CartoonMouth
            x={7}
            y={-236}
            mouthOpen={m.mouthOpenNorm}
            mode={mouthMode}
            lipColor={isLoud ? "#e11d48" : "#be123c"}
          />

          {/* Comb in hair when combHair */}
          {gesture === "combHair" && (
            <rect
              x={16}
              y={-278}
              width={16}
              height={6}
              rx={1.5}
              fill="#ec4899"
              stroke={OUTLINE}
              strokeWidth={1.6}
              transform="rotate(-35 24 -275)"
            />
          )}

          {rimLightColor && (
            <path
              d="M 2 -284 C 16 -282, 23 -270, 22 -250"
              fill="none"
              stroke={rimLightColor}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={rimLightOpacity}
            />
          )}

          <FaceEmoteDrops
            frame={m.frame}
            tears={tears}
            sweatDrop={sweatDrop}
            tearPositions={[
              [-3, -245],
              [16, -245],
            ]}
            sweatPos={[-18, -266]}
          />
        </g>

        {/* Props */}
        {gesture === "holdingBowl" && <NaruBowlProp x={24} y={-166} />}
        {gesture === "holdingTray" && <SemaiTeaTrayProp x={24} y={-166} />}
        {gesture === "holdingTiffin" && <TiffinCarrierProp x={45} y={-106} />}

        {/* Front/right arm with animated bangles */}
        <ArmLimb
          shoulder={[18, -202]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor={blouseColor}
          skin={skin}
          skinShade={skinShade}
          upperWidth={12}
          foreWidth={10}
          sleeveFraction={0.55}
          bangles={bangles}
          bangleJitter={bangleJitter}
        />
        {rupaFrontLeftArm && (
          <ArmLimb
            shoulder={[-20, -204]}
            elbow={arms.leftElbow}
            hand={arms.leftHand}
            handAngle={arms.leftHandAngle}
            handShape={arms.leftHandShape}
            sleeveColor={blouseColor}
            skin={skinShade}
            skinShade={skinShade}
            upperWidth={12}
            foreWidth={10}
            sleeveFraction={0.55}
            mirrorThumb={true}
            bangles={bangles}
            bangleJitter={bangleJitter}
            renderMode="forearm"
          />
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 6. CHARACTER 3: AMENA BEGUM (55yo gentle mother, hideJewelry toggle)
// ===========================================================================

export interface AmenaProps extends BaseCastProps {
  hideJewelry?: boolean;
  boxOpen?: boolean;
  gesture?: AmenaGesture;
  expression?: AmenaExpression;
}

export const Amena: React.FC<AmenaProps> = ({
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
  blinkOffset = 35,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  hideJewelry = false,
  boxOpen = true,
  gesture = "idle",
  expression = "affectionate",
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

  const skin = "#e7ba96";
  const skinShade = "#cca07a";
  const skinHighlight = "#f7dbc0";
  const sariMain = "#FDF6E3";
  const sariShade = "#E7D9B9";
  const maroonBorder = "#881337";
  const greenBorder = "#14532d";

  const goldBangles = hideJewelry ? undefined : ["#facc15", "#eab308"];
  const isSeated = pose === "seated";
  const isKneel = pose === "kneel";
  const torsoShiftY = isSeated ? 104 - seatHeight : isKneel ? 42 : 0;

  const arms = React.useMemo((): ArmSpec => {
    switch (gesture) {
      case "holdingBox":
        return {
          leftElbow: [-40, -166],
          leftHand: [-6, -158],
          leftHandAngle: 0,
          leftHandShape: "cup",
          rightElbow: [46, -164],
          rightHand: [48, -156],
          rightHandAngle: 180,
          rightHandShape: "cup",
        };
      case "comfortReach":
        return {
          leftElbow: [-36, -164],
          leftHand: [-28, -124],
          leftHandAngle: 88,
          leftHandShape: "open",
          rightElbow: [44, -182],
          rightHand: [70, -176],
          rightHandAngle: -6,
          rightHandShape: "open",
        };
      case "wipeEyes":
        return {
          leftElbow: [-36, -166],
          leftHand: [-26, -124],
          leftHandAngle: 85,
          leftHandShape: "open",
          rightElbow: [42, -184],
          rightHand: [20, -236],
          rightHandAngle: -120,
          rightHandShape: "cup",
        };
      case "seatedPat":
        return {
          leftElbow: [-34, -154],
          leftHand: [-18, -118],
          leftHandAngle: 45,
          leftHandShape: "open",
          rightElbow: [42, -174],
          rightHand: [64, -162],
          rightHandAngle: 12,
          rightHandShape: "open",
        };
      case "idle":
      default:
        return {
          leftElbow: [-36, -166],
          leftHand: [-26, -124],
          leftHandAngle: 88,
          leftHandShape: "open",
          rightElbow: [38, -164],
          rightHand: [28, -124],
          rightHandAngle: 85,
          rightHandShape: "open",
        };
    }
  }, [gesture]);

  const mouthMode =
    expression === "affectionate"
      ? "smile"
      : expression === "crying"
        ? "sob"
        : "sad";

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={isSeated ? 38 : 34} show={showShadow} />

      {/* SARI SKIRT / LEGS */}
      {isSeated ? (
        seatHeight <= 40 ? (
          <g>
            {/* Floor-mat sitting (shitalpati): tucked cross-legged saree lap resting cleanly on mat */}
            <path
              d={`M -28 ${-seatHeight - 10} Q -4 ${-seatHeight - 14} 38 ${-seatHeight - 4} Q 52 ${-seatHeight + 2} 44 ${-seatHeight + 12} L -26 ${-seatHeight + 10} Q -36 ${-seatHeight + 2} -28 ${-seatHeight - 10} Z`}
              fill={sariMain}
              stroke={OUTLINE}
              strokeWidth={OUTER_STROKE}
              strokeLinejoin="round"
            />
            <path
              d={`M -26 ${-seatHeight + 4} L 42 ${-seatHeight + 6} L 40 ${-seatHeight + 12} L -26 ${-seatHeight + 10} Z`}
              fill={maroonBorder}
              stroke={OUTLINE}
              strokeWidth={2}
            />
            <ellipse cx={32} cy={-seatHeight + 10} rx={12} ry={5} fill={skin} stroke={OUTLINE} strokeWidth={2.8} />
          </g>
        ) : (
          <g>
            <path
              d={`M -26 ${-seatHeight - 4} Q 20 ${-seatHeight - 2} 46 ${-seatHeight + 6} L 42 -10 L -6 -10 L -20 ${-seatHeight + 10} Z`}
              fill={sariMain}
              stroke={OUTLINE}
              strokeWidth={OUTER_STROKE}
              strokeLinejoin="round"
            />
            <path
              d={`M 36 ${-seatHeight + 6} L 32 -10 L 42 -10 L 46 ${-seatHeight + 6} Z`}
              fill={maroonBorder}
              stroke={OUTLINE}
              strokeWidth={2}
            />
            <ellipse cx={28} cy={-4} rx={11} ry={4.5} fill={skinShade} stroke={OUTLINE} strokeWidth={2.8} />
            <ellipse cx={42} cy={-2} rx={12} ry={5} fill={skin} stroke={OUTLINE} strokeWidth={3} />
          </g>
        )
      ) : isKneel ? (
        <g>
          <path
            d="M -26 -64 L -50 -2 L 18 -2 L 18 -64 Z"
            fill={sariMain}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
          />
          <path d="M -50 -10 L 18 -10 L 18 -2 L -50 -2 Z" fill={maroonBorder} stroke={OUTLINE} strokeWidth={2} />
        </g>
      ) : (
        <g>
          <path
            d="M -28 -114 C -31 -62, -29 -22, -25 -8 L 26 -8 C 29 -28, 29 -68, 25 -114 Z"
            fill={sariMain}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path d="M -26 -110 L -24 -18 L -8 -18 L -11 -110 Z" fill={sariShade} opacity={0.55} />
          {/* Maroon + forest-green double sari hem */}
          <path d="M -25 -22 L 26 -22 L 26 -13 L -25 -13 Z" fill={greenBorder} stroke={OUTLINE} strokeWidth={1.8} />
          <path d="M -25 -14 L 26 -14 L 26 -8 L -25 -8 Z" fill={maroonBorder} stroke={OUTLINE} strokeWidth={2.2} />
          <ellipse cx={-9} cy={-4} rx={10} ry={4} fill={skinShade} stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={12} cy={-3} rx={10.5} ry={4.2} fill={skin} stroke={OUTLINE} strokeWidth={3} />
        </g>
      )}

      {/* FULLER MOTHERLY TORSO & HEAD */}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -112)}`}>
        <ArmLimb
          shoulder={[-24, -200]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor="#f3e8d2"
          skin={skinShade}
          skinShade={skinShade}
          upperWidth={15}
          foreWidth={11}
          sleeveFraction={0.62}
          mirrorThumb={true}
          bangles={goldBangles}
          renderMode={gesture === "holdingBox" ? "upper" : "full"}
        />

        {/* Fuller sari torso */}
        <path
          d="M -27 -208 C -31 -168, -30 -132, -27 -112 L 27 -112 C 30 -136, 30 -170, 26 -208 Q 0 -218 -27 -208 Z"
          fill={sariMain}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path d="M -26 -206 L -25 -114 L -10 -114 L -12 -208 Z" fill={sariShade} opacity={0.55} />
        {/* Maroon & green pallu drape across chest */}
        <path
          d="M -27 -208 L -12 -208 L 12 -112 L -2 -112 Z"
          fill={maroonBorder}
          stroke={OUTLINE}
          strokeWidth={2}
        />
        <path d="M -14 -208 L -8 -208 L 16 -112 L 10 -112 Z" fill={greenBorder} />

        {/* HEAD GROUP */}
        <g transform={pivotHead(m, -208)}>
          {/* Neck connecting ghomta to torso smoothly */}
          <rect x={-8} y={-230} width={16} height={26} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />
          {/* Pallu hood / ghomta draped softly over head down onto shoulders */}
          <path
            d="M -27 -242 C -32 -284, -2 -296, 22 -276 C 24 -264, 18 -236, -6 -206 L -28 -206 Z"
            fill={sariMain}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -25 -258 C -26 -288, 2 -294, 21 -276"
            fill="none"
            stroke={maroonBorder}
            strokeWidth={5}
            strokeLinecap="round"
          />

          {/* Rounder gentle motherly face */}
          <path
            d="M -20 -255 C -22 -278, 21 -280, 24 -255 C 25 -238, 16 -223, 4 -222 C -10 -222, -19 -234, -20 -255 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -18 -254 C -19 -237, -9 -225, 2 -225 C -6 -230, -10 -243, -10 -259 C -10 -267, -6 -272, -1 -275 C -12 -274, -19 -266, -18 -254 Z"
            fill="#0f172a"
            opacity={0.1}
          />
          <ellipse cx={14} cy={-242} rx={5} ry={2.8} fill="#fb7185" opacity={0.25} />
          <ellipse cx={10} cy={-264} rx={6} ry={3} fill={skinHighlight} opacity={0.35} />

          {/* Silver-streaked parted hair */}
          <path
            d="M -19 -258 C -20 -279, 5 -284, 19 -272 C 12 -273, 0 -270, -10 -262 Z"
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          <path d="M -11 -270 Q 1 -276 12 -271" stroke="#cbd5e1" strokeWidth={2.2} fill="none" />

          {/* Gold ear stud (hidden after sacrifice) */}
          {!hideJewelry && (
            <circle cx={-17} cy={-248} r={2.8} fill="#facc15" stroke={OUTLINE} strokeWidth={1.3} />
          )}

          {/* Big warm storybook eyes with soft upper lid */}
          <CuteCartoonEyes
            positions={[-1, 15]}
            y={-252}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            rx={6.4}
            ry={7.4}
            pupilR={3.5}
            elderLid={true}
            skinShade={skinShade}
          />

          {/* Warm brows */}
          <path
            d="M -6 -262 Q 0 -265 5 -261 M 10 -261 Q 15 -265 20 -262"
            fill="none"
            stroke="#334155"
            strokeWidth={2}
            strokeLinecap="round"
          />

          {/* Soft minimal nose */}
          <path d="M 8 -249 Q 12 -245 8 -242" fill="none" stroke={OUTLINE} strokeWidth={1.9} strokeLinecap="round" />

          <CartoonMouth x={7} y={-234} mouthOpen={m.mouthOpenNorm} mode={mouthMode} />

          {rimLightColor && (
            <path
              d="M 2 -284 C 16 -282, 23 -268, 22 -248"
              fill="none"
              stroke={rimLightColor}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={rimLightOpacity}
            />
          )}

          <FaceEmoteDrops
            frame={m.frame}
            tears={tears}
            sweatDrop={sweatDrop}
            tearPositions={[
              [-2, -244],
              [16, -244],
            ]}
            sweatPos={[-16, -264]}
          />
        </g>

        {/* Heirloom Jewelry Box prop */}
        {gesture === "holdingBox" && <HeirloomJewelryBoxProp x={22} y={-162} open={boxOpen} />}

        {/* Front/right arm */}
        <ArmLimb
          shoulder={[22, -198]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor="#f3e8d2"
          skin={skin}
          skinShade={skinShade}
          upperWidth={15}
          foreWidth={11}
          sleeveFraction={0.62}
          bangles={goldBangles}
        />
        {gesture === "holdingBox" && (
          <ArmLimb
            shoulder={[-24, -200]}
            elbow={arms.leftElbow}
            hand={arms.leftHand}
            handAngle={arms.leftHandAngle}
            handShape={arms.leftHandShape}
            sleeveColor="#f3e8d2"
            skin={skinShade}
            skinShade={skinShade}
            upperWidth={15}
            foreWidth={11}
            sleeveFraction={0.62}
            mirrorThumb={true}
            bangles={goldBangles}
            renderMode="forearm"
          />
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 7. CHARACTER 4: JABBAR MAHAJAN (50yo heavy-set stern wholesaler)
// ===========================================================================

export interface JabbarProps extends BaseCastProps {
  gesture?: JabbarGesture;
  expression?: JabbarExpression;
}

export const Jabbar: React.FC<JabbarProps> = ({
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
  blinkOffset = 48,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  gesture = "idle",
  expression = "businessPleased",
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

  const skin = "#deb08b";
  const skinShade = "#c28c63";
  const skinHighlight = "#f2ceb0";
  const panjabi = "#FFF8E1";
  const panjabiShade = "#E6DEC0";
  const mujibVest = "#3E2723";
  const vestShade = "#271714";
  const pajama = "#F5F5F4";

  const isSeated = pose === "seated";
  const isWalking = pose === "sideWalk" || pose === "sideRun";
  const torsoShiftY = isSeated ? 108 - seatHeight : 0;

  const arms = React.useMemo((): ArmSpec => {
    switch (gesture) {
      case "pointing":
        return {
          leftElbow: [-46, -178],
          leftHand: [-36, -138],
          leftHandAngle: 60,
          leftHandShape: "grip",
          rightElbow: [50, -196],
          rightHand: [82, -204],
          rightHandAngle: -10,
          rightHandShape: "point",
        };
      case "holdingPenPaper":
        return {
          leftElbow: [-46, -178],
          leftHand: [-4, -166],
          leftHandAngle: 0,
          leftHandShape: "cup",
          rightElbow: [50, -176],
          rightHand: [40, -172],
          rightHandAngle: -145,
          rightHandShape: "grip",
        };
      case "tearingPaper":
        return {
          leftElbow: [-48, -182],
          leftHand: [-16, -174],
          leftHandAngle: 20,
          leftHandShape: "grip",
          rightElbow: [54, -182],
          rightHand: [48, -174],
          rightHandAngle: 160,
          rightHandShape: "grip",
        };
      case "holdingLock":
        return {
          leftElbow: [-44, -174],
          leftHand: [-36, -132],
          leftHandAngle: 85,
          leftHandShape: "grip",
          rightElbow: [46, -178],
          rightHand: [58, -158],
          rightHandAngle: 35,
          rightHandShape: "grip",
        };
      case "patBack":
      case "comfortReach":
        return {
          leftElbow: [-44, -174],
          leftHand: [-36, -132],
          leftHandAngle: 85,
          leftHandShape: "open",
          rightElbow: [48, -192],
          rightHand: [76, -186],
          rightHandAngle: -8,
          rightHandShape: "open",
        };
      case "armsCrossed":
        return {
          leftElbow: [-46, -174],
          leftHand: [16, -162],
          leftHandAngle: -8,
          leftHandShape: "grip",
          rightElbow: [48, -170],
          rightHand: [-16, -156],
          rightHandAngle: 175,
          rightHandShape: "grip",
        };
      case "idle":
      default: {
        const swingL = isWalking ? m.leftArmDeg * 0.7 : 0;
        const swingR = isWalking ? m.rightArmDeg * 0.7 : 0;
        return {
          leftElbow: [-46 + swingL * 0.4, -174],
          leftHand: [-42 + swingL, -130],
          leftHandAngle: 95 - swingL * 0.5,
          leftHandShape: "open",
          rightElbow: [46 + swingR * 0.4, -172],
          rightHand: [40 + swingR, -130],
          rightHandAngle: 82 - swingR * 0.5,
          rightHandShape: "open",
        };
      }
    }
  }, [gesture, isWalking, m.leftArmDeg, m.rightArmDeg]);

  const mouthMode =
    expression === "businessPleased" || expression === "respectfulNod"
      ? "smile"
      : expression === "furiousGlare"
        ? "frown"
        : "openShock";

  const browAngle = expression === "furiousGlare" ? 16 : expression === "shocked" ? -10 : 2;

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={isSeated ? 42 : 38} show={showShadow} />

      {/* LEGS (loose white pajama + dark shoes) */}
      {isSeated ? (
        <g>
          <path
            d={`M -12 ${-seatHeight} L 36 ${-seatHeight + 6} L 32 -10`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={28}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M -12 ${-seatHeight} L 36 ${-seatHeight + 6} L 32 -10`}
            fill="none"
            stroke="#d6d3d1"
            strokeWidth={20}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M 24 -9 L 48 -4 L 48 0 L 24 0 Z" fill="#1c1917" stroke={OUTLINE} strokeWidth={3} />

          <path
            d={`M 4 ${-seatHeight + 2} L 50 ${-seatHeight + 10} L 46 -8`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={29}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M 4 ${-seatHeight + 2} L 50 ${-seatHeight + 10} L 46 -8`}
            fill="none"
            stroke={pajama}
            strokeWidth={21}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M 38 -7 L 64 -2 L 62 1 L 36 1 Z" fill="#292524" stroke={OUTLINE} strokeWidth={3.2} />
        </g>
      ) : (
        <g>
          <g transform={`translate(-12, -110) rotate(${m.leftLegDeg * 0.8})`}>
            <path
              d="M -12 0 L -9 98 L 11 98 L 12 0 Z"
              fill="#e7e5e4"
              stroke={OUTLINE}
              strokeWidth={OUTER_STROKE}
            />
            <path d="M -9 98 L -9 109 L 19 109 L 13 98 Z" fill="#1c1917" stroke={OUTLINE} strokeWidth={3.2} />
          </g>
          <g transform={`translate(14, -110) rotate(${m.rightLegDeg * 0.8})`}>
            <path
              d="M -13 0 L -10 100 L 11 100 L 13 0 Z"
              fill={pajama}
              stroke={OUTLINE}
              strokeWidth={OUTER_STROKE}
            />
            <path d="M -10 100 L -10 110 L 20 110 L 14 100 Z" fill="#292524" stroke={OUTLINE} strokeWidth={3.4} />
          </g>
        </g>
      )}

      {/* HEAVY-SET TORSO & HEAD */}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -110)}`}>
        {/* Back/left arm with gold wristwatch */}
        <ArmLimb
          shoulder={[-31, -214]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor={panjabiShade}
          skin={skinShade}
          skinShade={skinShade}
          upperWidth={16}
          foreWidth={13}
          sleeveFraction={1.85}
          mirrorThumb={true}
          watchColor="#fbbf24"
          renderMode={
            gesture === "armsCrossed" || gesture === "holdingPenPaper" || gesture === "tearingPaper"
              ? "upper"
              : "full"
          }
        />

        {/* Long Cream Panjabi skirt + broad belly */}
        <path
          d="M -33 -226 C -41 -175, -40 -128, -32 -88 L 36 -88 C 43 -130, 42 -175, 34 -226 Q 2 -236 -33 -226 Z"
          fill={panjabi}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path d="M -31 -222 C -38 -175, -36 -130, -30 -90 L -14 -90 C -19 -130, -19 -175, -16 -224 Z" fill={panjabiShade} opacity={0.6} />

        {/* Dark brown Mujib vest */}
        <path
          d="M -33 -226 C -39 -188, -39 -150, -32 -122 L 35 -122 C 41 -152, 40 -190, 34 -226 L 16 -228 L 8 -204 L -2 -228 Z"
          fill={mujibVest}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path d="M -31 -224 L -16 -224 L -14 -124 L -30 -124 Z" fill={vestShade} opacity={0.55} />
        {/* Vest buttons & front pocket */}
        <line x1={8} y1={-204} x2={8} y2={-124} stroke={OUTLINE} strokeWidth={2.4} />
        {[-190, -170, -150, -132].map((by, i) => (
          <circle key={i} cx={8} cy={by} r={2.4} fill="#78350f" stroke={OUTLINE} strokeWidth={1.3} />
        ))}
        <rect x={-22} y={-166} width={17} height={15} rx={2} fill={vestShade} stroke={OUTLINE} strokeWidth={2} />
        <line x1={-22} y1={-194} x2={-8} y2={-194} stroke="#facc15" strokeWidth={2} />

        {/* HEAD GROUP */}
        <g transform={pivotHead(m, -226)}>
          {/* Thick neck */}
          <rect x={-12} y={-246} width={27} height={26} rx={6} fill={skinShade} stroke={OUTLINE} strokeWidth={3.4} />
          <ellipse cx={-26} cy={-268} rx={6} ry={9} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />

          {/* Rounder expressive elder uncle face */}
          <path
            d="M -26 -272 C -28 -302, 27 -305, 30 -272 C 32 -250, 22 -234, 6 -233 C -13 -233, -25 -246, -26 -272 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -24 -270 C -25 -249, -12 -236, 2 -236 C -8 -242, -13 -255, -13 -277 C -13 -287, -8 -294, -2 -297 C -16 -295, -25 -285, -24 -270 Z"
            fill="#0f172a"
            opacity={0.11}
          />
          <ellipse cx={12} cy={-285} rx={8} ry={3.8} fill={skinHighlight} opacity={0.38} />

          {/* Receding salt-and-pepper side hair */}
          <path
            d="M -27 -272 C -28 -290, -16 -302, -4 -300 C -11 -290, -15 -280, -16 -270 Z"
            fill="#334155"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <path d="M -23 -284 Q -17 -290 -11 -292" stroke="#cbd5e1" strokeWidth={2.4} fill="none" />
          <path d="M 18 -294 C 26 -290, 29 -280, 27 -272" fill="#334155" stroke={OUTLINE} strokeWidth={2.6} />

          {/* Big expressive cartoon eyes + clean glasses */}
          <CuteCartoonEyes
            positions={[-1, 18]}
            y={-270}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            rx={6.4}
            ry={7.2}
            pupilR={3.3}
          />

          {/* Clean cartoon rectangular glasses */}
          <g>
            <rect
              x={-10}
              y={-279}
              width={18}
              height={15}
              rx={4}
              fill="rgba(224, 242, 254, 0.22)"
              stroke="#1e293b"
              strokeWidth={2.8}
            />
            <rect
              x={10}
              y={-279}
              width={18}
              height={15}
              rx={4}
              fill="rgba(224, 242, 254, 0.22)"
              stroke="#1e293b"
              strokeWidth={2.8}
            />
            <line x1={8} y1={-273} x2={10} y2={-273} stroke="#1e293b" strokeWidth={2.6} />
            <line x1={-24} y1={-270} x2={-10} y2={-273} stroke="#1e293b" strokeWidth={2.4} />
          </g>

          {/* Expressive brows */}
          <path
            d={`M -9 ${-285 + browAngle * 0.2} Q -2 ${-287 + browAngle * 0.25} 5 ${-283 + browAngle * 0.3}`}
            fill="none"
            stroke="#1e293b"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path
            d={`M 12 ${-283 + browAngle * 0.3} Q 19 ${-287 + browAngle * 0.25} 26 ${-285 + browAngle * 0.2}`}
            fill="none"
            stroke="#1e293b"
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Soft rounded nose */}
          <path d="M 9 -263 Q 13 -258 9 -255" fill="none" stroke={OUTLINE} strokeWidth={2.1} strokeLinecap="round" />

          {/* Thick salt-and-pepper handlebar moustache */}
          <path
            d="M -7 -250 Q 9 -260 25 -249 Q 22 -244 14 -248 Q 8 -245 3 -248 Q -4 -244 -7 -250 Z"
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={2.2}
          />
          <path d="M -2 -250 Q 9 -255 20 -250" stroke="#cbd5e1" strokeWidth={1.8} fill="none" />

          <CartoonMouth x={9} y={-240} mouthOpen={m.mouthOpenNorm} mode={mouthMode} />

          {rimLightColor && (
            <path
              d="M 4 -300 C 20 -298, 29 -284, 28 -262"
              fill="none"
              stroke={rimLightColor}
              strokeWidth={3.2}
              strokeLinecap="round"
              opacity={rimLightOpacity}
            />
          )}

          <FaceEmoteDrops frame={m.frame} tears={tears} sweatDrop={sweatDrop} sweatPos={[-22, -288]} />
        </g>

        {/* Props */}
        {gesture === "holdingPenPaper" && (
          <g>
            <PaperProp x={18} y={-166} />
            <line x1={38} y1={-172} x2={20} y2={-162} stroke="#0f172a" strokeWidth={3.5} strokeLinecap="round" />
            <line x1={38} y1={-172} x2={33} y2={-169} stroke="#fbbf24" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
        {gesture === "tearingPaper" && <PaperProp x={16} y={-172} torn={true} />}
        {gesture === "holdingLock" && <IronPadlockProp x={60} y={-136} />}

        {/* Front/right arm with stone ring */}
        <ArmLimb
          shoulder={[30, -212]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor={panjabi}
          sleeveShade={panjabiShade}
          skin={skin}
          skinShade={skinShade}
          upperWidth={16}
          foreWidth={13}
          sleeveFraction={1.85}
          ringColor="#dc2626"
        />
        {(gesture === "armsCrossed" || gesture === "holdingPenPaper" || gesture === "tearingPaper") && (
          <ArmLimb
            shoulder={[-31, -214]}
            elbow={arms.leftElbow}
            hand={arms.leftHand}
            handAngle={arms.leftHandAngle}
            handShape={arms.leftHandShape}
            sleeveColor={panjabiShade}
            skin={skinShade}
            skinShade={skinShade}
            upperWidth={16}
            foreWidth={13}
            sleeveFraction={1.85}
            mirrorThumb={true}
            watchColor="#fbbf24"
            renderMode="forearm"
          />
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 8. CHARACTER 5: JORINA KHALA (48yo gossipy neighbor, paan-stained red lips)
// ===========================================================================

export interface JorinaProps extends BaseCastProps {
  gesture?: JorinaGesture;
  expression?: JorinaExpression;
}

export const Jorina: React.FC<JorinaProps> = ({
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
  blinkOffset = 61,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  gesture = "idle",
  expression = "nosySmirk",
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

  const skin = "#D49B6A";
  const skinShade = "#AA7446";
  const skinHighlight = "#EAB88C";
  const sariPurple = "#7B1FA2";
  const sariShade = "#4A148C";
  const mustard = "#F59E0B";

  const isSeated = pose === "seated";
  const torsoShiftY = isSeated ? 104 - seatHeight : 0;

  const arms = React.useMemo((): ArmSpec => {
    switch (gesture) {
      case "gossipGesture":
        return {
          leftElbow: [-36, -166],
          leftHand: [-26, -128],
          leftHandAngle: 60,
          leftHandShape: "grip",
          rightElbow: [40, -178],
          rightHand: [58, -190],
          rightHandAngle: -22,
          rightHandShape: "open",
        };
      case "holdingPaanBox":
        return {
          leftElbow: [-32, -170],
          leftHand: [6, -162],
          leftHandAngle: 0,
          leftHandShape: "cup",
          rightElbow: [42, -170],
          rightHand: [36, -170],
          rightHandAngle: 170,
          rightHandShape: "cup",
        };
      case "coverSmirk":
        return {
          leftElbow: [-38, -168],
          leftHand: [-30, -138],
          leftHandAngle: 45,
          leftHandShape: "open",
          rightElbow: [40, -184],
          rightHand: [18, -222],
          rightHandAngle: -115,
          rightHandShape: "cup",
        };
      case "waveOff":
        return {
          leftElbow: [-36, -166],
          leftHand: [-26, -126],
          leftHandAngle: 88,
          leftHandShape: "open",
          rightElbow: [42, -184],
          rightHand: [62, -200],
          rightHandAngle: -38,
          rightHandShape: "open",
        };
      case "idle":
      default:
        return {
          leftElbow: [-35, -166],
          leftHand: [-26, -124],
          leftHandAngle: 88,
          leftHandShape: "open",
          rightElbow: [38, -164],
          rightHand: [28, -124],
          rightHandAngle: 75,
          rightHandShape: "open",
        };
    }
  }, [gesture]);

  const mouthMode =
    expression === "shockedGossip"
      ? "openShock"
      : expression === "amused"
        ? "smile"
        : "smirk";

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={isSeated ? 36 : 32} show={showShadow} />

      {/* PURPLE & MUSTARD SARI SKIRT */}
      {isSeated ? (
        seatHeight <= 40 ? (
          <g>
            {/* Floor-mat sitting (shitalpati): tucked cross-legged saree lap resting cleanly on mat */}
            <path
              d={`M -26 ${-seatHeight - 10} Q -2 ${-seatHeight - 14} 36 ${-seatHeight - 4} Q 48 ${-seatHeight + 2} 42 ${-seatHeight + 12} L -24 ${-seatHeight + 10} Q -34 ${-seatHeight + 2} -26 ${-seatHeight - 10} Z`}
              fill={sariPurple}
              stroke={OUTLINE}
              strokeWidth={OUTER_STROKE}
              strokeLinejoin="round"
            />
            <path
              d={`M -24 ${-seatHeight + 4} L 40 ${-seatHeight + 6} L 38 ${-seatHeight + 12} L -24 ${-seatHeight + 10} Z`}
              fill={mustard}
              stroke={OUTLINE}
              strokeWidth={2}
            />
            <ellipse cx={30} cy={-seatHeight + 10} rx={11.5} ry={4.8} fill={skin} stroke={OUTLINE} strokeWidth={2.8} />
          </g>
        ) : (
          <g>
            <path
              d={`M -24 ${-seatHeight - 4} Q 18 ${-seatHeight - 2} 44 ${-seatHeight + 6} L 40 -10 L -4 -10 L -18 ${-seatHeight + 10} Z`}
              fill={sariPurple}
              stroke={OUTLINE}
              strokeWidth={OUTER_STROKE}
              strokeLinejoin="round"
            />
            <path
              d={`M 35 ${-seatHeight + 6} L 31 -10 L 40 -10 L 44 ${-seatHeight + 6} Z`}
              fill={mustard}
              stroke={OUTLINE}
              strokeWidth={2}
            />
            <ellipse cx={28} cy={-4} rx={11} ry={4.5} fill={skinShade} stroke={OUTLINE} strokeWidth={2.8} />
            <ellipse cx={42} cy={-2} rx={12} ry={5} fill={skin} stroke={OUTLINE} strokeWidth={3} />
          </g>
        )
      ) : (
        <g>
          <path
            d="M -25 -114 C -29 -64, -27 -22, -23 -8 L 24 -8 C 28 -28, 27 -70, 23 -114 Z"
            fill={sariPurple}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path d="M -23 -110 L -21 -18 L -8 -18 L -10 -110 Z" fill={sariShade} opacity={0.5} />
          {/* Printed mustard border & subtle dots */}
          <path d="M -23 -20 L 24 -20 L 24 -8 L -23 -8 Z" fill={mustard} stroke={OUTLINE} strokeWidth={2.2} />
          {[-12, 0, 12].map((dx, i) => (
            <circle key={i} cx={dx} cy={-48 - i * 8} r={3} fill={mustard} opacity={0.7} />
          ))}
          <ellipse cx={-8} cy={-4} rx={9.5} ry={4} fill={skinShade} stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={12} cy={-3} rx={10} ry={4.2} fill={skin} stroke={OUTLINE} strokeWidth={3} />
        </g>
      )}

      {/* TORSO & HEAD */}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -112)}`}>
        <ArmLimb
          shoulder={[-22, -200]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor={mustard}
          skin={skinShade}
          skinShade={skinShade}
          upperWidth={14}
          foreWidth={11}
          sleeveFraction={0.58}
          mirrorThumb={true}
          bangles={["#fbbf24", "#7B1FA2"]}
          renderMode={gesture === "holdingPaanBox" ? "upper" : "full"}
        />

        <path
          d="M -25 -208 C -28 -168, -28 -134, -24 -112 L 24 -112 C 28 -136, 27 -170, 24 -208 Q 0 -216 -25 -208 Z"
          fill={mustard}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path
          d="M -25 -208 L 4 -208 L 24 -112 L -24 -112 Z"
          fill={sariPurple}
          stroke={OUTLINE}
          strokeWidth={2.8}
        />
        <path d="M -25 -208 L -14 -208 L 6 -112 L -5 -112 Z" fill={mustard} stroke={OUTLINE} strokeWidth={1.8} />

        {/* HEAD GROUP */}
        <g transform={pivotHead(m, -212)}>
          <rect x={-7} y={-228} width={16} height={24} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />
          {/* Messy oiled bun */}
          <circle cx={-20} cy={-255} r={13} fill="#18181b" stroke={OUTLINE} strokeWidth={3.6} />

          {/* Cute round gossipy face */}
          <path
            d="M -20 -254 C -22 -277, 21 -279, 24 -254 C 25 -236, 15 -223, 4 -222 C -10 -222, -19 -234, -20 -254 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -18 -253 C -19 -237, -9 -225, 2 -225 C -6 -230, -10 -243, -10 -259 C -10 -267, -6 -272, -1 -274 C -12 -274, -19 -266, -18 -253 Z"
            fill="#0f172a"
            opacity={0.1}
          />
          <ellipse cx={13} cy={-242} rx={5.2} ry={3} fill="#fb7185" opacity={0.28} />
          <ellipse cx={10} cy={-264} rx={5.5} ry={3} fill={skinHighlight} opacity={0.35} />

          {/* Hair + bindi */}
          <path
            d="M -20 -256 C -21 -280, 4 -286, 20 -272 C 13 -272, 1 -269, -11 -261 Z"
            fill="#18181b"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <circle cx={7} cy={-265} r={2.5} fill="#881337" />

          {/* Big bright cartoon eyes + arched brows */}
          <CuteCartoonEyes
            positions={[-1, 15]}
            y={-252}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            rx={6.5}
            ry={7.4}
            pupilR={3.5}
          />
          <path d="M -7 -263 Q -1 -268 5 -262" fill="none" stroke={OUTLINE} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M 10 -262 Q 16 -268 21 -263" fill="none" stroke={OUTLINE} strokeWidth={2.2} strokeLinecap="round" />

          <path d="M 8 -249 Q 12 -245 8 -242" fill="none" stroke={OUTLINE} strokeWidth={1.9} strokeLinecap="round" />

          {/* Soft paan-tinted lips */}
          <CartoonMouth
            x={7}
            y={-233}
            mouthOpen={m.mouthOpenNorm}
            mode={mouthMode}
            lipColor="#881337"
          />

          {rimLightColor && (
            <path
              d="M 2 -280 C 16 -278, 23 -266, 22 -246"
              fill="none"
              stroke={rimLightColor}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={rimLightOpacity}
            />
          )}
          <FaceEmoteDrops frame={m.frame} tears={tears} sweatDrop={sweatDrop} />
        </g>

        {gesture === "holdingPaanBox" && <PaanBoxProp x={22} y={-162} />}

        <ArmLimb
          shoulder={[20, -198]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor={mustard}
          skin={skin}
          skinShade={skinShade}
          upperWidth={14}
          foreWidth={11}
          sleeveFraction={0.58}
          bangles={["#fbbf24", "#7B1FA2"]}
        />
        {gesture === "holdingPaanBox" && (
          <ArmLimb
            shoulder={[-22, -200]}
            elbow={arms.leftElbow}
            hand={arms.leftHand}
            handAngle={arms.leftHandAngle}
            handShape={arms.leftHandShape}
            sleeveColor={mustard}
            skin={skinShade}
            skinShade={skinShade}
            upperWidth={14}
            foreWidth={11}
            sleeveFraction={0.58}
            mirrorThumb={true}
            bangles={["#fbbf24", "#7B1FA2"]}
            renderMode="forearm"
          />
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 9. CHARACTER 6: KADER BHAI (28yo loyal shop assistant, gamcha on shoulder)
// ===========================================================================

export interface KaderProps extends BaseCastProps {
  gesture?: KaderGesture;
  expression?: KaderExpression;
}

export const Kader: React.FC<KaderProps> = ({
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
  blinkOffset = 75,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  gesture = "idle",
  expression = "supportive",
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

  const skin = "#dca278";
  const skinShade = "#be8256";
  const skinHighlight = "#f0c29e";
  const shirt = "#607D8B";
  const shirtShade = "#455A64";
  const pants = "#1e293b";
  const gamcha = "#D84315";

  const isSeated = pose === "seated";
  const isWalking = pose === "sideWalk" || pose === "sideRun";
  const torsoShiftY = isSeated ? 106 - seatHeight : 0;

  const arms = React.useMemo((): ArmSpec => {
    switch (gesture) {
      case "plead":
        return {
          leftElbow: [-40, -174],
          leftHand: [12, -170],
          leftHandAngle: -25,
          leftHandShape: "folded",
          rightElbow: [42, -170],
          rightHand: [32, -166],
          rightHandAngle: -145,
          rightHandShape: "folded",
        };
      case "pointAngry":
        return {
          leftElbow: [-36, -170],
          leftHand: [-28, -132],
          leftHandAngle: 85,
          leftHandShape: "grip",
          rightElbow: [42, -188],
          rightHand: [72, -194],
          rightHandAngle: -10,
          rightHandShape: "point",
        };
      case "packingBox":
        return {
          leftElbow: [-42, -172],
          leftHand: [-10, -158],
          leftHandAngle: 0,
          leftHandShape: "cup",
          rightElbow: [48, -170],
          rightHand: [48, -158],
          rightHandAngle: 180,
          rightHandShape: "cup",
        };
      case "armsOutPanic":
        return {
          leftElbow: [-42, -184],
          leftHand: [-62, -196],
          leftHandAngle: -145,
          leftHandShape: "open",
          rightElbow: [44, -184],
          rightHand: [66, -196],
          rightHandAngle: -32,
          rightHandShape: "open",
        };
      case "idle":
      default: {
        const swingL = isWalking ? m.leftArmDeg * 0.8 : 0;
        const swingR = isWalking ? m.rightArmDeg * 0.8 : 0;
        return {
          leftElbow: [-38 + swingL * 0.4, -170],
          leftHand: [-38 + swingL, -128],
          leftHandAngle: 95 - swingL * 0.5,
          leftHandShape: "open",
          rightElbow: [34 + swingR * 0.4, -170],
          rightHand: [30 + swingR, -128],
          rightHandAngle: 80 - swingR * 0.5,
          rightHandShape: "open",
        };
      }
    }
  }, [gesture, isWalking, m.leftArmDeg, m.rightArmDeg]);

  const mouthMode =
    expression === "joyful" || expression === "supportive"
      ? "smile"
      : expression === "angry"
        ? "frown"
        : "sad";

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={29} show={showShadow} />

      {/* LEAN LEGS */}
      {isSeated ? (
        <g>
          <path
            d={`M -9 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -8`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M -9 ${-seatHeight} L 34 ${-seatHeight + 6} L 30 -8`}
            fill="none"
            stroke="#0f172a"
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M 2 ${-seatHeight + 2} L 44 ${-seatHeight + 10} L 42 -8`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={23}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M 2 ${-seatHeight + 2} L 44 ${-seatHeight + 10} L 42 -8`}
            fill="none"
            stroke={pants}
            strokeWidth={15}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={46} cy={-2} rx={11} ry={4} fill="#334155" stroke={OUTLINE} strokeWidth={2.8} />
        </g>
      ) : (
        <g>
          <g transform={`translate(-9, -108) rotate(${m.leftLegDeg})`}>
            <path d="M -8 0 L -7 96 L 8 96 L 9 0 Z" fill="#0f172a" stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
            <path d="M -7 96 L -7 106 L 15 106 L 10 96 Z" fill="#334155" stroke={OUTLINE} strokeWidth={3} />
          </g>
          <g transform={`translate(10, -108) rotate(${m.rightLegDeg})`}>
            <path d="M -9 0 L -7 98 L 8 98 L 9 0 Z" fill={pants} stroke={OUTLINE} strokeWidth={OUTER_STROKE} />
            <path d="M -7 98 L -7 108 L 16 108 L 10 98 Z" fill="#475569" stroke={OUTLINE} strokeWidth={3.2} />
          </g>
        </g>
      )}

      {/* TORSO & HEAD */}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -108)}`}>
        <ArmLimb
          shoulder={[-21, -206]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor={shirtShade}
          skin={skinShade}
          skinShade={skinShade}
          upperWidth={13}
          foreWidth={11}
          sleeveFraction={0.55}
          mirrorThumb={true}
          renderMode={gesture === "plead" || gesture === "packingBox" ? "upper" : "full"}
        />

        <path
          d="M -22 -214 Q -24 -162 -20 -108 L 21 -108 Q 24 -162 22 -214 Q 0 -224 -22 -214 Z"
          fill={shirt}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path d="M -21 -212 L -19 -110 L -7 -110 L -9 -214 Z" fill={shirtShade} opacity={0.55} />
        <line x1={4} y1={-214} x2={4} y2={-110} stroke={OUTLINE} strokeWidth={2.2} />

        {/* Red-orange checkered Gamcha draped over left shoulder */}
        <g transform={`translate(-14, -214) rotate(${m.hairLagDeg * 0.4})`}>
          <path
            d="M -6 -2 Q 4 -4 10 10 L 12 68 L -4 66 L -8 12 Z"
            fill={gamcha}
            stroke={OUTLINE}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <path
            d="M -4 14 L 10 14 M -5 30 L 11 30 M -4 46 L 11 46 M 2 4 L 3 64"
            stroke="#fef3c7"
            strokeWidth={2}
            opacity={0.75}
          />
        </g>

        {/* HEAD GROUP */}
        <g transform={pivotHead(m, -216)}>
          <rect x={-7} y={-234} width={16} height={24} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />
          <ellipse cx={-20} cy={-258} rx={5} ry={7.5} fill={skinShade} stroke={OUTLINE} strokeWidth={2.8} />

          {/* Cute friendly youthful face */}
          <path
            d="M -21 -263 C -23 -287, 22 -289, 24 -263 C 25 -245, 15 -230, 4 -229 C -10 -229, -20 -241, -21 -263 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -19 -262 C -19 -244, -9 -232, 2 -232 C -6 -237, -10 -250, -10 -267 C -10 -276, -6 -282, -1 -284 C -12 -284, -19 -275, -19 -262 Z"
            fill="#0f172a"
            opacity={0.11}
          />
          <ellipse cx={14} cy={-249} rx={4.8} ry={2.6} fill="#fb7185" opacity={0.2} />
          <ellipse cx={10} cy={-272} rx={6} ry={3.2} fill={skinHighlight} opacity={0.35} />

          {/* Messy side-swept hair */}
          <path
            d="M -22 -262 C -25 -288, 0 -298, 21 -284 C 26 -279, 25 -270, 21 -267 C 16 -276, 6 -277, -4 -271 L -10 -276 L -15 -264 Z"
            fill="#0f172a"
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />

          {/* Big earnest cartoon eyes */}
          <CuteCartoonEyes
            positions={[-1, 15]}
            y={-259}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            rx={6.8}
            ry={7.8}
            pupilR={3.7}
          />
          <path
            d={`M -7 ${-270 + (expression === "angry" ? 3 : 0)} Q -1 -274 4 -270`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          <path
            d={`M 10 -270 Q 16 -274 21 ${-270 + (expression === "angry" ? 3 : 0)}`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2.3}
            strokeLinecap="round"
          />

          <path d="M 8 -254 Q 12 -250 8 -247" fill="none" stroke={OUTLINE} strokeWidth={1.9} strokeLinecap="round" />

          <CartoonMouth x={7} y={-240} mouthOpen={m.mouthOpenNorm} mode={mouthMode} />

          {rimLightColor && (
            <path
              d="M 4 -289 C 17 -287, 24 -274, 23 -254"
              fill="none"
              stroke={rimLightColor}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={rimLightOpacity}
            />
          )}
          <FaceEmoteDrops frame={m.frame} tears={tears} sweatDrop={sweatDrop} />
        </g>

        {/* Packing electronics box */}
        {gesture === "packingBox" && (
          <g transform="translate(20, -160)">
            <rect x={-26} y={-16} width={52} height={32} rx={3} fill="#d97706" stroke={OUTLINE} strokeWidth={2.8} />
            <line x1={-26} y1={-4} x2={26} y2={-4} stroke={OUTLINE} strokeWidth={2.2} />
            <rect x={-10} y={-10} width={20} height={8} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.5} />
          </g>
        )}

        <ArmLimb
          shoulder={[19, -204]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor={shirt}
          sleeveShade={shirtShade}
          skin={skin}
          skinShade={skinShade}
          upperWidth={13}
          foreWidth={11}
          sleeveFraction={0.55}
        />
        {(gesture === "plead" || gesture === "packingBox") && (
          <ArmLimb
            shoulder={[-21, -206]}
            elbow={arms.leftElbow}
            hand={arms.leftHand}
            handAngle={arms.leftHandAngle}
            handShape={arms.leftHandShape}
            sleeveColor={shirtShade}
            skin={skinShade}
            skinShade={skinShade}
            upperWidth={13}
            foreWidth={11}
            sleeveFraction={0.55}
            mirrorThumb={true}
            renderMode="forearm"
          />
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 10. CHARACTER 7: CUSTOMER (55yo teasing village customer, striped lungi)
// ===========================================================================

export interface CustomerProps extends BaseCastProps {
  gesture?: CustomerGesture;
  expression?: CustomerExpression;
}

export const Customer: React.FC<CustomerProps> = ({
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
  bodyLean = 4, // slightly hunched elder posture
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  blinkOffset = 88,
  lookX = 2,
  lookY = 0,
  tears = false,
  sweatDrop = false,
  rimLightColor,
  rimLightOpacity = 0.35,
  showShadow = true,
  gesture = "idle",
  expression = "mockingGrin",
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

  const skin = "#d89e72";
  const skinShade = "#ba7e52";
  const skinHighlight = "#ecc09b";
  const fatua = "#E2E8F0";
  const fatuaShade = "#CBD5E1";
  const lungiMain = "#0F766E";
  const lungiStripe = "#CCFBF1";

  const isSeated = pose === "seated";
  const isWalking = pose === "sideWalk" || pose === "sideRun";
  const torsoShiftY = isSeated ? 104 - seatHeight : 0;

  const arms = React.useMemo((): ArmSpec => {
    switch (gesture) {
      case "mockPoint":
        return {
          leftElbow: [-40, -166],
          leftHand: [-40, -124],
          leftHandAngle: 88,
          leftHandShape: "grip",
          rightElbow: [40, -184],
          rightHand: [66, -190],
          rightHandAngle: -14,
          rightHandShape: "point",
        };
      case "waveOff":
        return {
          leftElbow: [-40, -166],
          leftHand: [-40, -124],
          leftHandAngle: 88,
          leftHandShape: "grip",
          rightElbow: [42, -184],
          rightHand: [64, -200],
          rightHandAngle: -40,
          rightHandShape: "open",
        };
      case "sipWater":
        return {
          leftElbow: [-40, -166],
          leftHand: [-40, -124],
          leftHandAngle: 88,
          leftHandShape: "grip",
          rightElbow: [38, -180],
          rightHand: [32, -214],
          rightHandAngle: -105,
          rightHandShape: "grip",
        };
      case "idle":
      default: {
        const swingL = isWalking ? m.leftArmDeg * 0.75 : 0;
        const swingR = isWalking ? m.rightArmDeg * 0.75 : 0;
        return {
          leftElbow: [-40 + swingL * 0.4, -166],
          leftHand: [-40 + swingL, -124],
          leftHandAngle: 90 - swingL * 0.5,
          leftHandShape: "grip",
          rightElbow: [36 + swingR * 0.4, -166],
          rightHand: [32 + swingR, -124],
          rightHandAngle: 80 - swingR * 0.5,
          rightHandShape: "open",
        };
      }
    }
  }, [gesture, isWalking, m.leftArmDeg, m.rightArmDeg]);

  const mouthMode = expression === "mockingGrin" || expression === "smug" ? "smirk" : "smile";

  return (
    <g transform={m.rootTransform}>
      <GroundShadow rx={30} show={showShadow} />

      {/* STRIPED LUNGI & SANDALS */}
      {isSeated ? (
        <g>
          <path
            d={`M -22 ${-seatHeight - 4} Q 18 ${-seatHeight - 2} 44 ${-seatHeight + 6} L 40 -14 L -4 -14 L -16 ${-seatHeight + 10} Z`}
            fill={lungiMain}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <line x1={-6} y1={-seatHeight + 16} x2={38} y2={-seatHeight + 16} stroke={lungiStripe} strokeWidth={3} />
          <line x1={-4} y1={-36} x2={40} y2={-36} stroke={lungiStripe} strokeWidth={3} />
          <ellipse cx={28} cy={-3} rx={11} ry={4.2} fill="#334155" stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={42} cy={-2} rx={12} ry={4.5} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
        </g>
      ) : (
        <g>
          <path
            d="M -22 -114 L -24 -16 L 23 -16 L 21 -114 Z"
            fill={lungiMain}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {/* Striped lungi pattern */}
          {[-96, -74, -52, -30].map((ly, i) => (
            <line key={i} x1={-22} y1={ly} x2={22} y2={ly} stroke={lungiStripe} strokeWidth={2.6} opacity={0.85} />
          ))}
          <line x1={3} y1={-114} x2={4} y2={-16} stroke="#134E4A" strokeWidth={3} />
          {/* Ankles & rubber sandals */}
          <rect x={-12} y={-16} width={8} height={11} fill={skinShade} stroke={OUTLINE} strokeWidth={2.2} />
          <rect x={8} y={-16} width={8} height={11} fill={skin} stroke={OUTLINE} strokeWidth={2.2} />
          <ellipse cx={-6} cy={-3} rx={10} ry={4} fill="#334155" stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={14} cy={-2} rx={11} ry={4.2} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
        </g>
      )}

      {/* TORSO & HEAD */}
      <g transform={`translate(0, ${torsoShiftY}) ${pivotBody(m, -110)}`}>
        {/* Cloth market bag held in left hand */}
        <g transform={`translate(${arms.leftHand[0] - 4}, ${arms.leftHand[1] + 22})`}>
          <path d="M -8 -22 Q 0 -30 8 -22" fill="none" stroke="#92400e" strokeWidth={2.5} />
          <rect x={-11} y={-20} width={22} height={26} rx={3} fill="#b45309" stroke={OUTLINE} strokeWidth={2.4} />
          <line x1={-7} y1={-10} x2={7} y2={-10} stroke="#fef3c7" strokeWidth={2} />
        </g>

        <ArmLimb
          shoulder={[-21, -204]}
          elbow={arms.leftElbow}
          hand={arms.leftHand}
          handAngle={arms.leftHandAngle}
          handShape={arms.leftHandShape}
          sleeveColor={fatuaShade}
          skin={skinShade}
          skinShade={skinShade}
          upperWidth={13}
          foreWidth={11}
          sleeveFraction={0.62}
          mirrorThumb={true}
        />

        {/* Cotton fatua */}
        <path
          d="M -23 -212 Q -25 -162 -22 -106 L 23 -106 Q 26 -162 23 -212 Q 0 -222 -23 -212 Z"
          fill={fatua}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path d="M -22 -210 L -20 -108 L -8 -108 L -10 -212 Z" fill={fatuaShade} opacity={0.65} />
        {/* Mandarin collar & short placket */}
        <rect x={-10} y={-218} width={22} height={8} rx={2} fill={fatua} stroke={OUTLINE} strokeWidth={2.2} />
        <line x1={4} y1={-210} x2={4} y2={-165} stroke={OUTLINE} strokeWidth={2.2} />

        {/* HEAD GROUP */}
        <g transform={pivotHead(m, -214)}>
          <rect x={-7} y={-232} width={16} height={24} rx={5} fill={skinShade} stroke={OUTLINE} strokeWidth={3} />
          <ellipse cx={-20} cy={-258} rx={5} ry={8} fill={skinShade} stroke={OUTLINE} strokeWidth={2.8} />

          {/* Rounder friendly village uncle face */}
          <path
            d="M -21 -263 C -23 -288, 21 -291, 24 -263 C 25 -243, 15 -227, 4 -226 C -10 -226, -20 -239, -21 -263 Z"
            fill={skin}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M -19 -261 C -20 -242, -10 -229, 2 -229 C -6 -235, -10 -249, -10 -268 C -10 -277, -6 -283, -1 -286 C -12 -285, -19 -276, -19 -261 Z"
            fill="#0f172a"
            opacity={0.11}
          />
          <ellipse cx={10} cy={-274} rx={6} ry={3} fill={skinHighlight} opacity={0.32} />

          {/* Sparse grey-black hair */}
          <path
            d="M -21 -264 C -23 -286, -6 -294, 10 -289 C 2 -284, -7 -278, -14 -265 Z"
            fill="#475569"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <path d="M -13 -280 Q -4 -285 4 -283" stroke="#cbd5e1" strokeWidth={2} fill="none" />

          {/* Expressive cartoon eyes */}
          <CuteCartoonEyes
            positions={[-1, 15]}
            y={-259}
            eyeScaleY={m.eyeScaleY}
            lookX={lookX}
            lookY={lookY}
            rx={6.4}
            ry={7.2}
            pupilR={3.3}
          />
          <path d="M -7 -270 Q 0 -273 5 -269 M 10 -269 Q 16 -273 21 -270" fill="none" stroke="#334155" strokeWidth={2.1} strokeLinecap="round" />

          <path d="M 8 -254 Q 12 -250 8 -247" fill="none" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />

          {/* Thin curved moustache */}
          <path d="M -2 -243 Q 8 -248 19 -242" fill="none" stroke="#334155" strokeWidth={3} strokeLinecap="round" />

          <CartoonMouth x={8} y={-236} mouthOpen={m.mouthOpenNorm} mode={mouthMode} />

          {rimLightColor && (
            <path
              d="M 4 -288 C 17 -286, 23 -272, 22 -252"
              fill="none"
              stroke={rimLightColor}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={rimLightOpacity}
            />
          )}
          <FaceEmoteDrops frame={m.frame} tears={tears} sweatDrop={sweatDrop} />
        </g>

        {gesture === "sipWater" && <WaterGlassProp x={34} y={-224} />}

        <ArmLimb
          shoulder={[20, -202]}
          elbow={arms.rightElbow}
          hand={arms.rightHand}
          handAngle={arms.rightHandAngle}
          handShape={arms.rightHandShape}
          sleeveColor={fatua}
          sleeveShade={fatuaShade}
          skin={skin}
          skinShade={skinShade}
          upperWidth={13}
          foreWidth={11}
          sleeveFraction={0.62}
        />
      </g>
    </g>
  );
};

// ===========================================================================
// 11. UNIFIED CAST DISPATCHER
// ===========================================================================

export type CastMemberProps =
  | ({ character: "mahmud" } & MahmudProps)
  | ({ character: "rupa" } & RupaProps)
  | ({ character: "amena" } & AmenaProps)
  | ({ character: "jabbar" } & JabbarProps)
  | ({ character: "jorina" } & JorinaProps)
  | ({ character: "kader" } & KaderProps)
  | ({ character: "customer" } & CustomerProps);

export const CastMember: React.FC<CastMemberProps> = (props) => {
  switch (props.character) {
    case "mahmud":
      return <Mahmud {...props} />;
    case "rupa":
      return <Rupa {...props} />;
    case "amena":
      return <Amena {...props} />;
    case "jabbar":
      return <Jabbar {...props} />;
    case "jorina":
      return <Jorina {...props} />;
    case "kader":
      return <Kader {...props} />;
    case "customer":
      return <Customer {...props} />;
  }
};
