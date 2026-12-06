import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CharacterRig,
  resolveCharacterAppearance,
  type CharacterAppearance,
  type CharacterProps,
} from "../../../components/Characters";
import type { CharacterId } from "../storyData";

const OUTLINE = "#0f172a";

export const CHARACTER_BASE_SCALES: Record<CharacterId, number> = {
  malek: 1.0,
  ratan: 0.96,
  gafur: 1.07,
  jalil: 1.02,
  nuru: 0.98,
  bystander: 0.96,
  guard: 1.01,
} as const;

/**
 * Returns the exact `y` prop to anchor a character's feet cleanly on `groundY` (default 695,
 * safely clearing the y=780 subtitle zone on 1920x1080).
 */
export function groundYFor(
  character: CharacterId,
  groundY = 695,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export interface Project8CharacterProps extends CharacterProps {
  /** Alias for `flipX` so scene animators can pass either `flip` or `flipX`. */
  flip?: boolean;
  /** Ground contact shadow beneath feet (defaults to true). */
  showShadow?: boolean;
}

interface ComputedRigTransforms {
  rootTransform: string;
  bodyTransform: string;
  headTransform: string;
  leftLegTransform: string;
  rightLegTransform: string;
  leftWrist: { x: number; y: number };
  rightWrist: { x: number; y: number };
  isSide: boolean;
  isKneel: boolean;
  footShadowY: number;
}

/**
 * Mirrors CharacterRig's exact root/leg/torso/head/wrist transforms so layered role dress-up
 * and held props stay pixel-locked to `bodyLean`, `headTilt`, `flip`, `squashX/Y`, `walkPhase`, and `gesture`.
 */
function useRigTransforms(
  props: Project8CharacterProps,
  effectiveScale: number,
  blinkOffset: number
): ComputedRigTransforms {
  const rawFrame = useCurrentFrame();
  const {
    x = 0,
    y = 0,
    flipX = false,
    flip,
    expression = "neutral",
    pose = "front",
    gesture = "idle",
    mouthOpen = 0,
    walkPhase = 0,
    pointingRight = false,
    tremble = false,
    headTilt = 0,
    bodyLean = 0,
    squashX = 1,
    squashY = 1,
    followThroughLag = 0,
    animateOnTwos = false,
  } = props;

  const resolvedFlip = flipX || Boolean(flip);
  const frame = animateOnTwos ? Math.floor(rawFrame / 2) * 2 : rawFrame;
  const shakeX = tremble ? Math.sin(frame * 1.9) * 3 : 0;
  const shakeY = tremble ? Math.cos(frame * 2.3) * 1.5 : 0;
  const breathY = Math.sin(frame * 0.09 + blinkOffset) * 1.6;
  const talkBobY = -mouthOpen * 3.2;
  const effectiveHeadTilt =
    headTilt +
    (expression === "ashamed" && headTilt === 0 ? 10 : 0) +
    mouthOpen * 2.2 +
    followThroughLag * 0.55;

  const sx = resolvedFlip ? -effectiveScale : effectiveScale;

  if (pose === "sideWalk" || pose === "sideRun") {
    const isRun = pose === "sideRun";
    const stride = Math.sin(walkPhase) * (isRun ? 36 : 26);
    const bounce = Math.abs(Math.cos(walkPhase)) * (isRun ? 7 : 4);
    const lean = isRun ? 14 : 6;
    const armSwing = stride * (isRun ? 0.95 : 0.65);
    const backSwing = walkPhase === 0 ? 11 : -armSwing;
    const frontSwing = walkPhase === 0 ? -11 : armSwing;
    const footAnchorY = 183 + bounce;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const frontRad = toRad(frontSwing);
    const backRad = toRad(backSwing);

    return {
      rootTransform: `translate(${x}, ${y - bounce}) scale(${sx}, ${effectiveScale}) translate(0, ${footAnchorY}) scale(${squashX}, ${squashY}) translate(0, ${-footAnchorY})`,
      bodyTransform: `rotate(${lean})`,
      headTransform: `translate(8, -74)`,
      leftLegTransform: `translate(-7, 86) rotate(${-stride})`,
      rightLegTransform: `translate(7, 86) rotate(${stride})`,
      leftWrist: {
        x: -8 - Math.sin(backRad) * 72,
        y: -5 + Math.cos(backRad) * 72,
      },
      rightWrist: {
        x: 10 - Math.sin(frontRad) * 74,
        y: -5 + Math.cos(frontRad) * 74,
      },
      isSide: true,
      isKneel: false,
      footShadowY: footAnchorY,
    };
  }

  if (pose === "kneel") {
    const sobBob = Math.sin(frame * 0.25) * 2.5 + breathY * 0.6;
    const handY = gesture === "plead" ? 28 : 44;
    return {
      rootTransform: `translate(${x + shakeX}, ${y + 38 + shakeY}) scale(${sx}, ${effectiveScale}) translate(0, 144) scale(${squashX}, ${squashY}) translate(0, -144)`,
      bodyTransform: `translate(0, ${sobBob}) rotate(${8 + bodyLean})`,
      headTransform: `translate(4, ${-70 + talkBobY}) rotate(${effectiveHeadTilt})`,
      leftLegTransform: `translate(-12, 76)`,
      rightLegTransform: `translate(18, 76)`,
      leftWrist:
        gesture === "handsOnHead"
          ? { x: -26, y: -82 }
          : gesture === "coverFace"
            ? { x: -16, y: -50 }
            : gesture === "hugLeft"
              ? { x: -88, y: -12 }
              : gesture === "reachLeft"
                ? { x: -82, y: -34 }
                : gesture === "holdHandLeft"
                  ? { x: -76, y: 18 }
                  : { x: -18, y: handY },
      rightWrist:
        gesture === "handsOnHead"
          ? { x: 26, y: -82 }
          : gesture === "coverFace"
            ? { x: 16, y: -50 }
            : gesture === "comfortReach"
              ? { x: 82, y: -34 }
              : gesture === "hugRight"
                ? { x: 88, y: -12 }
                : gesture === "holdHandRight"
                  ? { x: 76, y: 18 }
                  : gesture === "handOnHeart"
                    ? { x: 14, y: 10 }
                    : { x: 18, y: handY },
      isSide: false,
      isKneel: true,
      footShadowY: 144,
    };
  }

  const legSwing = walkPhase !== 0 ? Math.sin(walkPhase) * 20 : 0;
  const gestureBob = Math.sin(frame * 0.16) * 3;
  const pointShake = pointingRight ? Math.sin(frame * 0.5) * 4 : 0;

  let leftArmRot = walkPhase !== 0 ? -legSwing * 0.75 : 12;
  let rightArmRot = walkPhase !== 0 ? legSwing * 0.75 : -12;
  if (gesture === "comfortReach") {
    leftArmRot = 12;
    rightArmRot = -68 + gestureBob * 0.5;
  } else if (gesture === "reachLeft") {
    leftArmRot = 68 - gestureBob * 0.5;
    rightArmRot = -12;
  } else if (gesture === "waveOff") {
    leftArmRot = 14;
    rightArmRot = -102 + Math.sin(frame * 0.35) * 14;
  } else if (gesture === "armsOutPanic") {
    leftArmRot = 52 + gestureBob * 0.8;
    rightArmRot = -52 - gestureBob * 0.8;
  } else if (gesture === "hugRight") {
    leftArmRot = 16;
    rightArmRot = -76;
  } else if (gesture === "hugLeft") {
    leftArmRot = 76;
    rightArmRot = -16;
  }

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const lRad = toRad(leftArmRot);
  const rRad = toRad(pointingRight ? -78 + pointShake : rightArmRot);

  let leftWrist = {
    x: -39 - Math.sin(lRad) * 77,
    y: -10 + Math.cos(lRad) * 77,
  };
  let rightWrist = {
    x: 39 - Math.sin(rRad) * 77,
    y: -10 + Math.cos(rRad) * 77,
  };

  if (!pointingRight) {
    if (gesture === "plead") {
      leftWrist = { x: -22, y: 18 + gestureBob * 0.5 };
      rightWrist = { x: 22, y: 18 + gestureBob * 0.5 };
    } else if (gesture === "handOnHeart") {
      rightWrist = { x: 14, y: 14 };
    } else if (gesture === "holdHandLeft") {
      leftWrist = { x: -76, y: 48 };
    } else if (gesture === "holdHandRight") {
      rightWrist = { x: 76, y: 48 };
    } else if (gesture === "coverFace") {
      leftWrist = { x: -20, y: -64 + gestureBob * 0.3 };
      rightWrist = { x: 20, y: -64 + gestureBob * 0.3 };
    } else if (gesture === "handsOnHead") {
      leftWrist = { x: -32, y: -112 + gestureBob * 0.3 };
      rightWrist = { x: 32, y: -112 + gestureBob * 0.3 };
    } else if (gesture === "cough") {
      rightWrist = { x: 16, y: -46 + Math.sin(frame * 0.6) * 3 };
    }
  }

  return {
    rootTransform: `translate(${x + shakeX}, ${y + shakeY}) scale(${sx}, ${effectiveScale}) translate(0, 182) scale(${squashX}, ${squashY}) translate(0, -182)`,
    bodyTransform: `translate(0, ${breathY}) rotate(${bodyLean})`,
    headTransform: `translate(0, ${-74 + talkBobY}) rotate(${effectiveHeadTilt})`,
    leftLegTransform: `translate(-15, 92) rotate(${legSwing})`,
    rightLegTransform: `translate(15, 92) rotate(${-legSwing})`,
    leftWrist,
    rightWrist,
    isSide: false,
    isKneel: false,
    footShadowY: 182,
  };
}

function forwardRigProps(
  props: Project8CharacterProps,
  effectiveScale: number,
  blinkOffset: number,
  appearance: CharacterAppearance
): CharacterProps {
  const {
    flip,
    flipX,
    scale: _s,
    showShadow: _sh,
    appearance: customApp,
    ...rest
  } = props;
  return {
    blinkOffset,
    ...rest,
    scale: effectiveScale,
    flipX: flipX ?? Boolean(flip),
    appearance: { ...appearance, ...customApp },
  };
}

const GroundContactShadow: React.FC<{
  t: ComputedRigTransforms;
  showShadow?: boolean;
}> = ({ t, showShadow = true }) => {
  if (!showShadow) return null;
  return (
    <g transform={t.rootTransform}>
      <ellipse cx={0} cy={t.footShadowY + 2} rx={64} ry={13} fill="rgba(2, 6, 23, 0.24)" />
    </g>
  );
};

/**
 * Shared Checkered Lungi overlay for rural villagers & young Ratan.
 */
const LungiOverlay: React.FC<{
  t: ComputedRigTransforms;
  baseColor: string;
  checkColor?: string;
  stripeColor?: string;
  sandalColor?: string;
  barefoot?: boolean;
  rolledUp?: boolean;
  skinShadow?: string;
}> = ({
  t,
  baseColor,
  checkColor,
  stripeColor,
  sandalColor = "#78350f",
  barefoot = false,
  rolledUp = false,
  skinShadow = "#c98b60",
}) => {
  const footFill = barefoot ? skinShadow : sandalColor;
  const hemY = rolledUp ? 136 : 162;

  if (t.isKneel) {
    return (
      <g transform={t.rootTransform}>
        <path
          d="M -34 72 L 34 72 L 38 134 L -38 134 Z"
          fill={baseColor}
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {checkColor && (
          <g opacity={0.45} stroke={checkColor} strokeWidth={2.4}>
            <line x1={-34} y1={94} x2={34} y2={94} />
            <line x1={-36} y1={114} x2={36} y2={114} />
            <line x1={-15} y1={72} x2={-16} y2={134} />
            <line x1={0} y1={72} x2={0} y2={134} />
            <line x1={15} y1={72} x2={16} y2={134} />
          </g>
        )}
      </g>
    );
  }

  if (t.isSide) {
    return (
      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          <g transform={t.leftLegTransform}>
            <ellipse cx={6} cy={82} rx={17} ry={6.8} fill={footFill} stroke={OUTLINE} strokeWidth={3} />
          </g>
          <g transform={t.rightLegTransform}>
            <ellipse cx={7} cy={82} rx={17} ry={6.8} fill={footFill} stroke={OUTLINE} strokeWidth={3} />
          </g>
          <path
            d={`M -28 74 L 32 74 L 37 ${hemY} C 20 ${hemY + 4}, -22 ${hemY + 4}, -33 ${hemY} Z`}
            fill={baseColor}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          {checkColor && (
            <g opacity={0.46} stroke={checkColor} strokeWidth={2.5}>
              <line x1={-28} y1={96} x2={32} y2={96} />
              <line x1={-30} y1={118} x2={34} y2={118} />
              <line x1={-10} y1={74} x2={-12} y2={hemY + 2} />
              <line x1={8} y1={74} x2={10} y2={hemY + 2} />
            </g>
          )}
          {stripeColor && (
            <line x1={-31} y1={hemY - 9} x2={35} y2={hemY - 9} stroke={stripeColor} strokeWidth={4.2} />
          )}
        </g>
      </g>
    );
  }

  return (
    <g transform={t.rootTransform}>
      <g transform={t.leftLegTransform}>
        <ellipse cx={2} cy={82} rx={16} ry={6.8} fill={footFill} stroke={OUTLINE} strokeWidth={3} />
      </g>
      <g transform={t.rightLegTransform}>
        <ellipse cx={2} cy={82} rx={16} ry={6.8} fill={footFill} stroke={OUTLINE} strokeWidth={3} />
      </g>

      <g transform={t.bodyTransform}>
        <path
          d={`M -42 74 L 42 74 L 44 ${hemY} C 22 ${hemY + 3}, -22 ${hemY + 3}, -44 ${hemY} Z`}
          fill={baseColor}
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {checkColor && (
          <g opacity={0.48} stroke={checkColor} strokeWidth={2.5}>
            {[94, 114, ...(rolledUp ? [] : [136])].map((ly) => (
              <line key={ly} x1={-42} y1={ly} x2={42} y2={ly} />
            ))}
            {[-26, -9, 9, 26].map((lx) => (
              <line key={lx} x1={lx} y1={74} x2={lx * 1.04} y2={hemY + 1} />
            ))}
          </g>
        )}
        <path d={`M -2 74 L -4 ${hemY + 1}`} fill="none" stroke={OUTLINE} strokeWidth={2.3} opacity={0.45} />
        {stripeColor && (
          <line x1={-43} y1={hemY - 9} x2={43} y2={hemY - 9} stroke={stripeColor} strokeWidth={4.2} />
        )}
        <path
          d="M -42 74 Q 0 82 42 74 L 42 84 Q 0 92 -42 84 Z"
          fill={baseColor}
          stroke={OUTLINE}
          strokeWidth={2.8}
        />
      </g>
    </g>
  );
};

// ===========================================================================
// HERO PROPS (Multi-part cel-shaded SVG props, #0f172a 4-4.5px strokes)
// ===========================================================================

/**
 * 1. MahoganyCashChest — Heavy carved mahogany cash chest (`মেহগনি ক্যাশবাক্স`)
 * supporting `closed`, `open` (100/500 taka note bundles + silver coins), and `bloodstained`.
 */
export const MahoganyCashChest: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  state?: "closed" | "open" | "bloodstained";
  showShadow?: boolean;
}> = ({ x = 0, y = 0, scale = 1, state = "closed", showShadow = true }) => {
  const isOpen = state === "open" || state === "bloodstained";
  const isBloody = state === "bloodstained";

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={4} rx={88} ry={14} fill="rgba(2, 6, 23, 0.34)" />
      )}

      {/* Open Hinged Lid Behind Box */}
      {isOpen && (
        <g>
          <path
            d="M -70 -54 L -56 -112 L 56 -112 L 70 -54 Z"
            fill="#5c210e"
            stroke={OUTLINE}
            strokeWidth={4.2}
            strokeLinejoin="round"
          />
          <rect
            x={-50}
            y={-102}
            width={100}
            height={42}
            rx={4}
            fill="#3f1408"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          {/* Inner brass hinges */}
          <rect x={-46} y={-58} width={14} height={8} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.2} />
          <rect x={32} y={-58} width={14} height={8} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.2} />
        </g>
      )}

      {/* Main Mahogany Box Body */}
      <path
        d="M -72 0 L -74 -54 L 74 -54 L 72 0 Z"
        fill="#7c2d12"
        stroke={OUTLINE}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {/* Woodgrain & Bevel Panel */}
      <rect x={-56} y={-44} width={112} height={34} rx={4} fill="#5c210e" stroke={OUTLINE} strokeWidth={2.8} />
      <path d="M -46 -32 Q 0 -36 46 -32" fill="none" stroke="#9a3412" strokeWidth={2.4} opacity={0.7} />
      <path d="M -44 -20 Q 10 -16 48 -22" fill="none" stroke="#9a3412" strokeWidth={2} opacity={0.6} />

      {/* Brass Corner Brackets */}
      <path d="M -74 -54 L -58 -54 L -58 -40 L -74 -40 Z" fill="#f59e0b" stroke={OUTLINE} strokeWidth={2.8} />
      <path d="M 58 -54 L 74 -54 L 74 -40 L 58 -40 Z" fill="#f59e0b" stroke={OUTLINE} strokeWidth={2.8} />
      <path d="M -72 0 L -56 0 L -56 -12 L -72 -12 Z" fill="#d97706" stroke={OUTLINE} strokeWidth={2.8} />
      <path d="M 56 0 L 72 0 L 72 -12 L 56 -12 Z" fill="#d97706" stroke={OUTLINE} strokeWidth={2.8} />

      {/* Open Cash Bundles (100 & 500 Taka Notes) & Silver Coins */}
      {isOpen ? (
        <g>
          {/* Inner Velvet Tray Rim */}
          <polygon
            points="-70,-54 -56,-68 56,-68 70,-54"
            fill="#451a03"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          {/* 500 Taka Greenish-Cream Bundles (Left) */}
          <g transform="translate(-32, -62) rotate(-6)">
            <rect x={-24} y={-16} width={48} height={20} rx={3} fill="#86efac" stroke={OUTLINE} strokeWidth={3} />
            <rect x={-22} y={-10} width={44} height={4} fill="#15803d" opacity={0.45} />
            <rect x={-7} y={-16} width={14} height={20} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
            <text x={0} y={-2} textAnchor="middle" fill="#0f172a" fontSize={10} fontWeight={700} fontFamily="'Hind Siliguri', sans-serif">
              ৫০০
            </text>
          </g>
          {/* 100 Taka Blue Note Bundles (Center) */}
          <g transform="translate(8, -66) rotate(4)">
            <rect x={-24} y={-16} width={48} height={20} rx={3} fill="#7dd3fc" stroke={OUTLINE} strokeWidth={3} />
            <rect x={-22} y={-10} width={44} height={4} fill="#0369a1" opacity={0.45} />
            <rect x={-7} y={-16} width={14} height={20} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
            <text x={0} y={-2} textAnchor="middle" fill="#0f172a" fontSize={10} fontWeight={700} fontFamily="'Hind Siliguri', sans-serif">
              ১০০
            </text>
          </g>
          {/* Silver Coins (`রূপার সিকি`, Right) */}
          <g transform="translate(46, -59)">
            {[0, -6, -12].map((cy, idx) => (
              <ellipse
                key={idx}
                cx={0}
                cy={cy}
                rx={12}
                ry={5}
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={2.5}
              />
            ))}
            <ellipse cx={-15} cy={-2} rx={10} ry={4.2} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.4} />
          </g>
          {/* Front Brass Escutcheon & Unlocked Hasp */}
          <rect x={-12} y={-50} width={24} height={20} rx={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3} />
          <circle cx={0} cy={-40} r={3.5} fill={OUTLINE} />
        </g>
      ) : (
        <g>
          {/* Closed Domed Mahogany Lid */}
          <path
            d="M -78 -54 C -76 -76, 76 -76, 78 -54 Z"
            fill="#9a3412"
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          <line x1={-66} y1={-62} x2={66} y2={-62} stroke="#fdba74" strokeWidth={2.5} opacity={0.4} />
          {/* Brass Hasp & Padlock */}
          <rect x={-12} y={-58} width={24} height={24} rx={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.2} />
          <path d="M -6 -36 C -8 -24, 8 -24, 6 -36" fill="none" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-10} y={-32} width={20} height={16} rx={3} fill="#d97706" stroke={OUTLINE} strokeWidth={3} />
          <circle cx={0} cy={-24} r={2.5} fill={OUTLINE} />
        </g>
      )}

      {/* Crimson Bloodstains (Scene 5-6) */}
      {isBloody && (
        <g opacity={0.92}>
          <path
            d="M -68 -48 C -52 -56, -42 -36, -54 -22 C -62 -16, -72 -32, -68 -48 Z"
            fill="#b91c1c"
            stroke={OUTLINE}
            strokeWidth={2.2}
          />
          <path
            d="M -46 -32 Q -42 -12 -48 -2"
            fill="none"
            stroke="#991b1b"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <circle cx={-34} cy={-16} r={5} fill="#dc2626" />
          <path
            d="M 22 -52 C 34 -54, 48 -42, 38 -28 C 30 -24, 18 -38, 22 -52 Z"
            fill="#991b1b"
          />
          <circle cx={60} cy={-14} r={4.5} fill="#b91c1c" />
        </g>
      )}
    </g>
  );
};

/**
 * 2. BrassKeyring — Heavy antique brass key bunch (`পিতলের চাবির গোছা`),
 * with optional close-up articulated hand & fingers gripping the ring.
 */
export const BrassKeyring: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  withHand?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, withHand = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Heavy Brass Ring */}
    <circle cx={0} cy={0} r={20} fill="none" stroke={OUTLINE} strokeWidth={11} />
    <circle cx={0} cy={0} r={20} fill="none" stroke="#f59e0b" strokeWidth={5.5} />
    <circle cx={-6} cy={-14} r={2.5} fill="#fef3c7" opacity={0.85} />

    {/* 3 Ornate Brass Keys Hanging from Ring */}
    {[
      { ang: -24, len: 52, col: "#fbbf24" },
      { ang: 4, len: 62, col: "#f59e0b" },
      { ang: 28, len: 48, col: "#d97706" },
    ].map((k, idx) => (
      <g key={idx} transform={`translate(0, 18) rotate(${k.ang})`}>
        <ellipse cx={0} cy={8} rx={9} ry={10} fill="none" stroke={OUTLINE} strokeWidth={5.5} />
        <ellipse cx={0} cy={8} rx={9} ry={10} fill="none" stroke={k.col} strokeWidth={2.5} />
        <rect x={-3} y={16} width={6} height={k.len - 16} rx={2} fill={k.col} stroke={OUTLINE} strokeWidth={2.8} />
        <path
          d={`M 3 ${k.len - 12} L 13 ${k.len - 12} L 13 ${k.len - 5} L 7 ${k.len - 5} L 7 ${k.len - 1} L 3 ${k.len - 1} Z`}
          fill={k.col}
          stroke={OUTLINE}
          strokeWidth={2.6}
        />
      </g>
    ))}

    {/* Detailed Close-Up Fingers & Wrist Cuff when `withHand` is true */}
    {withHand && (
      <g transform="translate(-8, -26)">
        <path
          d="M -42 -28 L -14 -8 L 28 -4 C 36 0, 38 12, 26 18 L 6 20 L -26 14 L -48 -6 Z"
          fill="#d69e76"
          stroke={OUTLINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {/* Distinct Thumb & Curled Fingers */}
        <path
          d="M -6 -2 C 8 -8, 22 -4, 24 6 C 24 14, 10 16, -2 10 Z"
          fill="#e5b895"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        {[12, 22, 30].map((fx, i) => (
          <rect
            key={i}
            x={fx - 18}
            y={12}
            width={10}
            height={18}
            rx={5}
            fill="#d69e76"
            stroke={OUTLINE}
            strokeWidth={3}
          />
        ))}
        {/* Shirt/Kurta Cuff */}
        <path
          d="M -68 -42 L -36 -22 L -48 2 L -82 -18 Z"
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={4}
        />
      </g>
    )}
  </g>
);

/**
 * 3. GamchaProp — Traditional woven cotton gamcha (`সাদা বা লাল গামছা`)
 * with crisp woven end-borders (`পাড়`) and fringed tassels.
 */
export const GamchaProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  variant?: "white" | "redCheck";
}> = ({ x = 0, y = 0, scale = 1, rot = 0, variant = "white" }) => {
  const baseFill = variant === "white" ? "#f8fafc" : "#dc2626";
  const borderFill = variant === "white" ? "#dc2626" : "#fef3c7";

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      <path
        d="M -28 -26 C -16 -30, 16 -24, 28 -18 C 34 4, 30 28, 22 44 C 4 40, -16 42, -30 36 C -34 14, -34 -8, -28 -26 Z"
        fill={baseFill}
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* Woven Striped Border (`পাড়`) */}
      <path
        d="M -26 22 Q 0 26 24 28"
        fill="none"
        stroke={borderFill}
        strokeWidth={6}
      />
      <path
        d="M -27 12 Q 0 16 26 18"
        fill="none"
        stroke={variant === "white" ? "#15803d" : "#fbbf24"}
        strokeWidth={3}
      />
      {variant === "redCheck" && (
        <g stroke="#fef3c7" strokeWidth={2.2} opacity={0.75}>
          <line x1={-12} y1={-24} x2={-12} y2={38} />
          <line x1={6} y1={-22} x2={6} y2={40} />
          <line x1={-30} y1={-4} x2={28} y2={0} />
        </g>
      )}
      {/* Fold Creases */}
      <path d="M -10 -18 Q -4 4 -8 24" fill="none" stroke="#94a3b8" strokeWidth={2.2} opacity={0.5} />
      {/* Fringed Tassels */}
      {[-22, -12, -2, 8, 18].map((tx) => (
        <line key={tx} x1={tx} y1={39} x2={tx - 2} y2={48} stroke={OUTLINE} strokeWidth={2.4} strokeLinecap="round" />
      ))}
    </g>
  );
};

/**
 * 4. KeroseneKupiProp — Traditional rural glass/tin kerosene lamp (`কেরোসিনের কুপি`),
 * supporting `lit` (warm flickering teardrop flame) or `tipped` (shattered + spilled burning oil).
 */
export const KeroseneKupiProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  state?: "lit" | "tipped";
}> = ({ x = 0, y = 0, scale = 1, rot = 0, state = "lit" }) => {
  const frame = useCurrentFrame();
  const flicker = 1 + Math.sin(frame * 0.55) * 0.14;
  const sway = Math.sin(frame * 0.42) * 3.2;

  if (state === "tipped") {
    return (
      <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
        {/* Spilled Kerosene Puddle */}
        <ellipse cx={26} cy={4} rx={52} ry={10} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.5} opacity={0.85} />
        {/* Tipped Tin-Glass Bottle */}
        <g transform="translate(-14, -10) rotate(78)">
          <path
            d="M -16 0 L -18 -26 L -8 -38 L 8 -38 L 18 -26 L 16 0 Z"
            fill="#b45309"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <rect x={-7} y={-46} width={14} height={9} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.8} />
        </g>
        {/* Shattered Glass Shards */}
        <polygon points="18,2 28,-8 34,4" fill="#bae6fd" stroke={OUTLINE} strokeWidth={2} opacity={0.8} />
        <polygon points="40,4 52,-4 48,8" fill="#e0f2fe" stroke={OUTLINE} strokeWidth={2} opacity={0.8} />
        {/* Sudden Igniting Flame Tongue */}
        <path
          d={`M 16 2 C 10 -22, ${24 + sway} -36, ${30 + sway} -54 C 42 -32, 54 -14, 46 2 Z`}
          fill="#ea580c"
          opacity={0.92}
        />
        <path
          d={`M 22 2 C 20 -14, ${28 + sway * 0.5} -26, ${31 + sway * 0.5} -36 C 38 -22, 42 -10, 38 2 Z`}
          fill="#fde047"
        />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Radial Warm Halo */}
      <circle cx={0} cy={-58} r={62 * flicker} fill="rgba(251, 191, 36, 0.2)" />
      {/* Ground Contact Shadow */}
      <ellipse cx={0} cy={2} rx={24} ry={6} fill="rgba(2, 6, 23, 0.35)" />
      {/* Tin/Glass Kerosene Reservoir */}
      <path
        d="M -18 0 L -21 -28 L -9 -42 L 9 -42 L 21 -28 L 18 0 Z"
        fill="#d97706"
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* Glass Kerosene Fill Highlight */}
      <path d="M -15 -24 L 15 -24 L 13 -6 L -13 -6 Z" fill="#fef08a" opacity={0.35} />
      {/* Brass Wick Collar & Cotton Wick */}
      <rect x={-9} y={-49} width={18} height={8} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3} />
      <rect x={-2.5} y={-55} width={5} height={7} fill="#0f172a" />
      {/* Flickering Teardrop Flame */}
      <g transform={`translate(0, -55) scale(${flicker})`}>
        <path
          d={`M 0 0 C -11 -10, ${-6 + sway * 0.4} -26, ${sway * 0.5} -34 C ${6 + sway * 0.4} -26, 11 -10, 0 0 Z`}
          fill="#f97316"
        />
        <path
          d={`M 0 -2 C -6 -9, ${-3 + sway * 0.2} -18, ${sway * 0.3} -24 C ${3 + sway * 0.2} -18, 6 -9, 0 -2 Z`}
          fill="#fef08a"
        />
      </g>
    </g>
  );
};

/**
 * 5. OilTinProp — Heavy 15L square mustard oil tin (`সরিষার তেলের টিন`)
 * with corrugated ridges, label badge, wire handle, and optional metallic impact dent.
 */
export const OilTinProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  dented?: boolean;
  showShadow?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, dented = false, showShadow = true }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={3} rx={36} ry={8} fill="rgba(2, 6, 23, 0.32)" />
    )}
    {/* Wire Bail Handle */}
    <path d="M -14 -92 C -14 -108, 14 -108, 14 -92" fill="none" stroke={OUTLINE} strokeWidth={4.5} />
    {/* Screw Cap */}
    <rect x={10} y={-99} width={14} height={8} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={3} />
    {/* Tin Body */}
    <path
      d={
        dented
          ? "M -30 0 L -32 -92 L 32 -92 L 26 -58 L 16 -46 L 28 -32 L 30 0 Z"
          : "M -30 0 L -30 -92 L 30 -92 L 30 0 Z"
      }
      fill="#eab308"
      stroke={OUTLINE}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
    {/* Metallic Side Shade */}
    <rect x={14} y={-90} width={14} height={88} fill="rgba(15, 23, 42, 0.14)" />
    {/* Horizontal Structural Ribs */}
    <line x1={-28} y1={-74} x2={28} y2={-74} stroke={OUTLINE} strokeWidth={2.5} opacity={0.55} />
    <line x1={-28} y1={-16} x2={28} y2={-16} stroke={OUTLINE} strokeWidth={2.5} opacity={0.55} />
    {/* Red & Cream Mustard Oil Label Emblem */}
    <rect x={-20} y={-62} width={40} height={34} rx={4} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.8} />
    <circle cx={0} cy={-45} r={10} fill="#fef08a" stroke={OUTLINE} strokeWidth={2} />
    <text x={0} y={-41} textAnchor="middle" fill="#0f172a" fontSize={10} fontWeight={700} fontFamily="'Hind Siliguri', sans-serif">
      তেল
    </text>
    {/* Metallic Impact Star-Flash when dented */}
    {dented && (
      <path
        d="M 24 -52 L 38 -62 L 32 -46 L 46 -40 L 30 -34 L 36 -20 L 22 -30"
        fill="#fef08a"
        stroke={OUTLINE}
        strokeWidth={2.5}
      />
    )}
  </g>
);

/**
 * 6. ButcherCleaverProp — Heavy curved Bengali butcher cleaver (`ধারালো দা`)
 * with riveted wooden grip, brass bolster, and beveled steel blade.
 */
export const ButcherCleaverProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  withHand?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, withHand = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Hardwood Handle */}
    <rect x={-7} y={-4} width={14} height={38} rx={5} fill="#78350f" stroke={OUTLINE} strokeWidth={3.8} />
    <circle cx={0} cy={10} r={2.2} fill="#fbbf24" />
    <circle cx={0} cy={22} r={2.2} fill="#fbbf24" />
    {/* Brass Bolster */}
    <rect x={-8} y={-10} width={16} height={8} rx={2} fill="#f59e0b" stroke={OUTLINE} strokeWidth={2.8} />
    {/* Broad Curved Steel Blade */}
    <path
      d="M -6 -10 L -10 -78 C -10 -94, 16 -102, 26 -88 C 32 -66, 22 -30, 8 -10 Z"
      fill="#cbd5e1"
      stroke={OUTLINE}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
    {/* Gleaming Beveled Cutting Edge */}
    <path
      d="M 18 -88 C 28 -68, 20 -34, 8 -14"
      fill="none"
      stroke="#f8fafc"
      strokeWidth={4}
      strokeLinecap="round"
    />
    {withHand && (
      <g transform="translate(0, 14)">
        {[ -8, 0, 8 ].map((fy, i) => (
          <rect
            key={i}
            x={-11}
            y={fy - 4}
            width={22}
            height={8}
            rx={4}
            fill="#d2966d"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
        ))}
      </g>
    )}
  </g>
);

/**
 * 7. HangingBeamScale — Traditional balanced brass grocery scale (`ঝুলন্ত দাঁড়িপাল্লা`)
 * with suspension chains, iron weights (`বাটখারা`), and optional dal heap.
 */
export const HangingBeamScale: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  tiltDeg?: number;
  leftWeight?: boolean;
  rightDal?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  tiltDeg = 0,
  leftWeight = true,
  rightDal = true,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Top Suspension Hook & Vertical Fulcrum Bar */}
    <path d="M 0 -22 C -8 -32, 8 -36, 6 -22" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
    <line x1={0} y1={-22} x2={0} y2={16} stroke={OUTLINE} strokeWidth={5} />
    <polygon points="-8,14 8,14 0,-2" fill="#f59e0b" stroke={OUTLINE} strokeWidth={2.8} />

    {/* Tilting Beam + Chains + Pans */}
    <g transform={`translate(0, 14) rotate(${tiltDeg})`}>
      <line x1={-94} y1={0} x2={94} y2={0} stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" />
      <line x1={-94} y1={0} x2={94} y2={0} stroke="#d97706" strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={0} cy={0} r={6} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.8} />

      {/* Left Pan (kept upright under tilt) */}
      <g transform={`translate(-90, 0) rotate(${-tiltDeg})`}>
        <line x1={0} y1={0} x2={-28} y2={78} stroke={OUTLINE} strokeWidth={2.6} />
        <line x1={0} y1={0} x2={28} y2={78} stroke={OUTLINE} strokeWidth={2.6} />
        <line x1={0} y1={0} x2={0} y2={78} stroke={OUTLINE} strokeWidth={2} opacity={0.7} />
        <path d="M -32 78 Q 0 96 32 78 Z" fill="#f59e0b" stroke={OUTLINE} strokeWidth={3.6} />
        {leftWeight && (
          <g transform="translate(0, 78)">
            <path d="M -12 0 L -9 -18 L 9 -18 L 12 0 Z" fill="#334155" stroke={OUTLINE} strokeWidth={2.8} />
            <circle cx={0} cy={-21} r={3.5} fill="#475569" stroke={OUTLINE} strokeWidth={2} />
          </g>
        )}
      </g>

      {/* Right Pan */}
      <g transform={`translate(90, 0) rotate(${-tiltDeg})`}>
        <line x1={0} y1={0} x2={-28} y2={78} stroke={OUTLINE} strokeWidth={2.6} />
        <line x1={0} y1={0} x2={28} y2={78} stroke={OUTLINE} strokeWidth={2.6} />
        <line x1={0} y1={0} x2={0} y2={78} stroke={OUTLINE} strokeWidth={2} opacity={0.7} />
        {rightDal && (
          <g transform="translate(0, 78)">
            <path d="M -24 0 C -18 -20, 18 -20, 24 0 Z" fill="#ea580c" stroke={OUTLINE} strokeWidth={2.6} />
            {[-10, -3, 4, 11, 0, -6, 7].map((dx, i) => (
              <circle key={i} cx={dx} cy={-6 - (i % 3) * 3} r={2} fill="#fed7aa" />
            ))}
          </g>
        )}
        <path d="M -32 78 Q 0 96 32 78 Z" fill="#f59e0b" stroke={OUTLINE} strokeWidth={3.6} />
      </g>
    </g>
  </g>
);

/**
 * 8. DalMeasuringBowl — Wooden/brass grocer bowl heaped with red masoor dal (`মসুর ডাল`).
 */
export const DalMeasuringBowl: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  fillLevel?: number;
}> = ({ x = 0, y = 0, scale = 1, fillLevel = 1 }) => {
  const heapH = 10 + Math.max(0.2, Math.min(1.2, fillLevel)) * 18;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={2} rx={40} ry={8} fill="rgba(2, 6, 23, 0.28)" />
      {/* Red Masoor Dal Mound */}
      <path
        d={`M -34 -24 C -20 ${-24 - heapH}, 20 ${-24 - heapH}, 34 -24 Z`}
        fill="#ea580c"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      {[-18, -10, -2, 6, 14, -12, 0, 10].map((dx, idx) => (
        <circle key={idx} cx={dx} cy={-26 - (idx % 3) * 4} r={2} fill="#fdba74" />
      ))}
      {/* Brass/Enamel Bowl */}
      <path
        d="M -40 -26 L 40 -26 C 36 0, 22 4, 0 4 C -22 4, -36 0, -40 -26 Z"
        fill="#d97706"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <ellipse cx={0} cy={-26} rx={40} ry={6} fill="none" stroke="#fef3c7" strokeWidth={2.4} opacity={0.65} />
    </g>
  );
};

/**
 * 9. StoreSignboard — Bright royal-blue wooden signboard (`"মালেক ও রতন স্টোর — সততাই মূলধন"`).
 */
export const StoreSignboard: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  text?: string;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  text = "মালেক ও রতন স্টোর — সততাই মূলধন",
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Iron Hanging Chains */}
    <line x1={-250} y1={-66} x2={-250} y2={-38} stroke={OUTLINE} strokeWidth={5} />
    <line x1={250} y1={-66} x2={250} y2={-38} stroke={OUTLINE} strokeWidth={5} />
    {/* Drop Shadow */}
    <rect x={-316} y={-34} width={640} height={84} rx={10} fill="rgba(2, 6, 23, 0.28)" />
    {/* Outer Blue Frame */}
    <rect x={-320} y={-40} width={640} height={84} rx={10} fill="#1d4ed8" stroke={OUTLINE} strokeWidth={4.5} />
    {/* Inner Gold Trim */}
    <rect x={-308} y={-30} width={616} height={64} rx={6} fill="#0284c7" stroke="#fbbf24" strokeWidth={3.5} />
    {/* Glossy Sunlight Diagonal Sheen */}
    <polygon points="-240,-30 -150,-30 -210,34 -300,34" fill="#ffffff" opacity={0.14} />
    {/* Brass Corner Rivets */}
    {[
      [-296, -18],
      [296, -18],
      [-296, 22],
      [296, 22],
    ].map(([rx, ry], idx) => (
      <circle key={idx} cx={rx} cy={ry} r={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
    ))}
    <text
      x={0}
      y={11}
      textAnchor="middle"
      fill="#ffffff"
      stroke={OUTLINE}
      strokeWidth={1.4}
      paintOrder="stroke"
      fontFamily="'Hind Siliguri', sans-serif"
      fontWeight={700}
      fontSize={31}
    >
      {text}
    </text>
  </g>
);

/**
 * 10. BloodyArmBandageOverlay — Detailed multi-wrap cloth bandage with crimson stain.
 */
export const BloodyArmBandageOverlay: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  intensity?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, intensity = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-13} y={-20} width={26} height={36} rx={6} fill="#f8fafc" stroke={OUTLINE} strokeWidth={3.2} />
    {/* Wrapped Gauze Crossings */}
    <path d="M -12 -10 L 12 -2 M -12 2 L 12 10 M -12 12 L 12 4" fill="none" stroke="#94a3b8" strokeWidth={2} />
    {/* Crimson Blood Seepage */}
    {intensity > 0 && (
      <g opacity={Math.min(1, intensity)}>
        <ellipse cx={1} cy={-1} rx={8} ry={10} fill="#dc2626" opacity={0.85} />
        <circle cx={-4} cy={8} r={3.5} fill="#991b1b" />
      </g>
    )}
    {/* Tie Knot */}
    <path d="M 11 4 L 18 1 L 16 9 Z" fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.2} />
  </g>
);

/**
 * 11. FantasyShadowOverlay — Eerie smoky dark inner-temptation silhouette (`মনের গহিন অন্ধকারের কালো ছায়া`)
 * whispering greed in Scene 4.
 */
export const FantasyShadowOverlay: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  opacity?: number;
  pointDir?: -1 | 1;
}> = ({ x = 0, y = 0, scale = 1, opacity = 0.84, pointDir = 1 }) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.14) * 6;
  const wisp = Math.cos(frame * 0.2) * 5;

  return (
    <g
      transform={`translate(${x}, ${y + hover}) scale(${pointDir * scale}, ${scale})`}
      opacity={opacity}
    >
      {/* Smoky Aura */}
      <ellipse cx={0} cy={-40} rx={68} ry={105} fill="rgba(2, 6, 23, 0.55)" />
      {/* Spectral Cloaked Silhouette */}
      <path
        d={`M -34 72 C -46 22, -40 -42, -26 -68 C -18 -96, 18 -96, 26 -68 C 42 -40, 48 16, ${36 + wisp} 72 C 18 54, -14 86, -34 72 Z`}
        fill="#020617"
        stroke="#4c1d95"
        strokeWidth={3}
      />
      {/* Tempting Extended Clawed Arm */}
      <path
        d={`M 24 -28 Q 62 -36 ${92 + wisp * 0.5} -18 L 78 -8 Q 48 -18 22 -8 Z`}
        fill="#020617"
        stroke="#4c1d95"
        strokeWidth={2.6}
      />
      {/* Glowing Amber/Violet Slit Eyes */}
      <polygon points="-14,-66 -2,-62 -12,-58" fill="#fbbf24" />
      <polygon points="14,-66 2,-62 12,-58" fill="#fbbf24" />
    </g>
  );
};

// ===========================================================================
// CAST CHARACTER WRAPPERS
// ===========================================================================

// ---------------------------------------------------------------------------
// 1. MalekMaster — মালেক মাস্টার (60yo retired teacher & store owner)
// ---------------------------------------------------------------------------

export interface MalekMasterProps extends Project8CharacterProps {
  hasShawl?: boolean;
  hasGamcha?: boolean;
  hasUmbrella?: boolean;
}

export const MalekMaster: React.FC<MalekMasterProps> = ({
  hasShawl = false,
  hasGamcha = false,
  hasUmbrella = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 17;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.malek;

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#f8fafc",
    outfitAccent: "#d97706",
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#1e1b4b", // Navy vest
    shawl: false, // Rendered cleanly with custom cel-shaded drape below
    pantsColor: "#f1f5f9",
    skinTone: "#e5b895",
    skinShadow: "#d19d77",
    hairStyle: "receding",
    hairColor: "#cbd5e1", // Receding gray hair
    glasses: true,
    mustache: true,
    watch: true,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Navy Vest Gold Buttons & Pocket Pen */}
          {!t.isSide && (
            <g>
              {[28, 48, 68].map((by) => (
                <circle key={by} cx={0} cy={by} r={3} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.6} />
              ))}
              {/* Teacher's Fountain Pen Clip in Left Vest Pocket */}
              <rect x={17} y={14} width={14} height={4} rx={1.5} fill="#0f172a" />
              <rect x={22} y={5} width={4} height={11} rx={1.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.4} />
            </g>
          )}

          {/* Optional Warm Teacher's Shawl (`গরম চাদর` in Scene 3 & 6) */}
          {hasShawl && (
            <g>
              <path
                d={
                  t.isSide
                    ? "M -28 -20 C -14 -28, 12 -26, 26 -16 L 34 52 C 12 58, -16 54, -32 42 Z"
                    : "M -42 -22 C -18 -14, 18 -14, 42 -22 L 46 50 C 20 60, -20 60, -46 50 Z"
                }
                fill="#92400e"
                stroke={OUTLINE}
                strokeWidth={3.5}
              />
              <path
                d={t.isSide ? "M -28 36 Q 0 46 30 42" : "M -42 38 Q 0 48 42 38"}
                fill="none"
                stroke="#fbbf24"
                strokeWidth={3.2}
              />
            </g>
          )}

          {/* Optional White Shoulder Gamcha (`সাদা গামছা` in Scene 2) */}
          {hasGamcha && (
            <g>
              {t.isSide ? (
                <path d="M -24 -22 L -6 -22 L -4 48 L -28 42 Z" fill="#f8fafc" stroke={OUTLINE} strokeWidth={3.2} />
              ) : (
                <g>
                  <path
                    d="M -37 -23 C -26 -26, -15 -23, -15 -18 L -14 52 L -35 48 Z"
                    fill="#f8fafc"
                    stroke={OUTLINE}
                    strokeWidth={3.2}
                  />
                  <line x1={-33} y1={34} x2={-15} y2={34} stroke="#dc2626" strokeWidth={4} />
                  <line x1={-33} y1={41} x2={-15} y2={41} stroke="#15803d" strokeWidth={2.5} />
                </g>
              )}
            </g>
          )}

          {/* Optional Folded Village Umbrella (`ছাতা` in Scene 3 departure) */}
          {hasUmbrella && (
            <g transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y}) rotate(14)`}>
              {/* Curved Wooden Hook Handle */}
              <path
                d="M 0 0 C -4 -14, -18 -14, -18 -2"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={8}
                strokeLinecap="round"
              />
              <path
                d="M 0 0 C -4 -14, -18 -14, -18 -2"
                fill="none"
                stroke="#78350f"
                strokeWidth={4}
                strokeLinecap="round"
              />
              {/* Rolled Black Umbrella Canopy & Brass Tip */}
              <polygon points="-7,4 7,4 4,94 -4,94" fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
              <line x1={-5} y1={42} x2={5} y2={42} stroke="#fbbf24" strokeWidth={3} />
              <polygon points="-2,94 2,94 0,108" fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. Ratan — রতন (23yo, "ragged" S1-S5 | "bandaged" S6 | "clean" S7)
// ---------------------------------------------------------------------------

export interface RatanProps extends Project8CharacterProps {
  variant?: "ragged" | "bandaged" | "clean";
  mudSmudges?: boolean;
  mouthBlood?: boolean;
  holdingKeys?: boolean;
}

export const Ratan: React.FC<RatanProps> = ({
  variant = "ragged",
  mudSmudges,
  mouthBlood = false,
  holdingKeys = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 29;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.ratan;
  const isRagged = variant === "ragged";
  const isBandaged = variant === "bandaged";
  const isClean = variant === "clean";
  const showMud = mudSmudges ?? isRagged;

  const appearance = resolveCharacterAppearance(isClean ? "modernYouth" : "poorYouth", {
    outfit: isClean ? "kurta" : "shirt",
    outfitColor: isClean ? "#e0f2fe" : "#64748b",
    outfitAccent: isClean ? "#0284c7" : "#475569",
    sleeveColor: isClean ? "#bae6fd" : "#475569",
    collarStyle: isClean ? "embroideredKurta" : "buttonShirt",
    belt: isClean,
    beltColor: "#1e293b",
    watch: false,
    pantsColor: isClean ? "#1e293b" : "#334155",
    skinTone: isBandaged ? "#e5c1a3" : "#dca278",
    skinShadow: isBandaged ? "#cfa482" : "#c98b60",
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      {/* Ragged & Bandaged Ratan wears a worn rural checkered lungi; Clean Ratan wears crisp pants */}
      {!isClean && (
        <LungiOverlay
          t={t}
          baseColor="#334155"
          checkColor="#94a3b8"
          stripeColor="#cbd5e1"
          barefoot={isRagged}
          rolledUp={true}
          skinShadow="#c98b60"
        />
      )}

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Ragged Torn Patches & Dirt/Mud Smudges (S1-S5) */}
          {(isRagged || isBandaged) && !t.isSide && (
            <g>
              {/* Stitched Square Patch on Chest/Hem */}
              <rect x={-26} y={38} width={18} height={18} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={2.2} />
              <path d="M -28 44 L -24 44 M -28 50 L -24 50 M -12 40 L -8 40" stroke="#cbd5e1" strokeWidth={1.8} />
              {/* Torn Collar & Shoulder Slit */}
              <polygon points="18,-22 28,-22 24,-10" fill="#dca278" stroke={OUTLINE} strokeWidth={2} />
              <path d="M -38 78 L -28 84 L -18 76 L -6 84" fill="none" stroke={OUTLINE} strokeWidth={2.2} />
            </g>
          )}

          {showMud && (
            <g opacity={0.78}>
              <ellipse cx={16} cy={52} rx={9} ry={5.5} fill="#78350f" />
              <ellipse cx={-20} cy={104} rx={11} ry={6} fill="#57361a" />
              <g transform={t.headTransform}>
                <ellipse cx={-22} cy={14} rx={8} ry={5} fill="#78350f" opacity={0.82} />
                <circle cx={24} cy={16} r={4.5} fill="#57361a" opacity={0.75} />
              </g>
            </g>
          )}

          {/* Mouth Cut Blood (Scene 1 after Gafur's slap) */}
          {mouthBlood && (
            <g transform={t.headTransform}>
              <path d="M 10 26 Q 12 34 9 39" fill="none" stroke="#dc2626" strokeWidth={3.5} strokeLinecap="round" />
            </g>
          )}

          {/* Bandaged Arm + Blood Smudges (Scene 6) */}
          {isBandaged && (
            <g>
              <BloodyArmBandageOverlay x={-42} y={14} rot={12} scale={0.95} intensity={1} />
              <ellipse cx={-24} cy={28} rx={10} ry={7} fill="#b91c1c" opacity={0.8} />
              <circle cx={8} cy={46} r={5} fill="#991b1b" opacity={0.75} />
              <ellipse cx={t.leftWrist.x} cy={t.leftWrist.y} rx={6} ry={5} fill="#dc2626" opacity={0.65} />
            </g>
          )}

          {/* Clean Light Bandage Only (Scene 7 healed scar) */}
          {isClean && (
            <BloodyArmBandageOverlay x={-42} y={14} rot={12} scale={0.85} intensity={0} />
          )}

          {/* Brass Keyring Held in Hand (Scene 3 / Scene 6) */}
          {holdingKeys && (
            <BrassKeyring x={t.rightWrist.x} y={t.rightWrist.y + 6} scale={0.55} />
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. GafurButcher — গফুর কসাই (burly village butcher)
// ---------------------------------------------------------------------------

export interface GafurButcherProps extends Project8CharacterProps {
  holdingCleaver?: boolean;
  cleaverAngleDeg?: number;
}

export const GafurButcher: React.FC<GafurButcherProps> = ({
  holdingCleaver = false,
  cleaverAngleDeg = -28,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 41;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.gafur;

  const appearance = resolveCharacterAppearance("worker", {
    outfit: "shirt",
    outfitColor: "#991b1b",
    outfitAccent: "#7f1d1d",
    sleeveColor: "#b91c1c",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#451a03",
    pantsColor: "#1e293b",
    skinTone: "#d2966d",
    skinShadow: "#b97c54",
    hairStyle: "short",
    hairColor: "#0f172a",
    mustache: false, // Custom thick black handlebar mustache below
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Heavy Butcher Canvas Waist Apron with Crimson Streaks */}
          {!t.isKneel && (
            <g>
              <path
                d={
                  t.isSide
                    ? "M -24 58 L 32 58 L 36 144 L -28 144 Z"
                    : "M -36 58 L 36 58 L 40 146 C 14 152, -14 152, -40 146 Z"
                }
                fill="#e7e5e4"
                stroke={OUTLINE}
                strokeWidth={3.6}
              />
              <rect x={-38} y={56} width={76} height={10} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={2.8} />
              <ellipse cx={-12} cy={98} rx={11} ry={6} fill="#b91c1c" opacity={0.62} />
              <ellipse cx={16} cy={118} rx={8} ry={5} fill="#991b1b" opacity={0.55} />
            </g>
          )}

          {/* Thick Fierce Black Butcher Mustache */}
          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 0)" : undefined}>
              <path
                d="M -22 18 C -16 8, -4 11, 0 16 C 4 11, 16 8, 22 18 C 14 25, 4 21, 0 19 C -4 21, -14 25, -22 18 Z"
                fill="#0f172a"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            </g>
          </g>

          {/* Sharp Cleaver (`দা`) in Right Hand */}
          {holdingCleaver && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(${cleaverAngleDeg})`}>
              <ButcherCleaverProp x={0} y={-20} scale={0.95} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. JalilMember — জলিল মেম্বার (influential suspicious council member)
// ---------------------------------------------------------------------------

export interface JalilMemberProps extends Project8CharacterProps {
  holdingStick?: boolean;
  stickAngleDeg?: number;
}

export const JalilMember: React.FC<JalilMemberProps> = ({
  holdingStick = false,
  stickAngleDeg = 8,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 53;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.jalil;

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#fef3c7",
    outfitAccent: "#b45309",
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#0f172a", // Council dark waistcoat
    watch: true,
    glasses: false,
    mustache: false, // Custom dark salt-and-pepper mustache below
    pantsColor: "#f8fafc",
    skinTone: "#deb08b",
    skinShadow: "#c8956e",
    hairStyle: "receding",
    hairColor: "#334155",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Council Vest Brass Buttons & Pocket Watch Chain */}
          {!t.isSide && (
            <g>
              {[28, 48, 68].map((by) => (
                <circle key={by} cx={0} cy={by} r={3} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.6} />
              ))}
              <path d="M -20 56 Q -4 72 16 54" fill="none" stroke="#fbbf24" strokeWidth={2.8} strokeDasharray="4 3" />
            </g>
          )}

          {/* Sly Council Mustache */}
          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 0)" : undefined}>
              <path
                d="M -18 17 Q -8 10 0 16 Q 8 10 18 17 Q 10 22 0 19 Q -10 22 -18 17 Z"
                fill="#1e293b"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            </g>
          </g>

          {/* Polished Council Walking Stick (`লাঠি`) */}
          {holdingStick && (() => {
            const stickHand = t.isSide ? t.rightWrist : t.leftWrist;
            const len = Math.max(96, Math.round(t.footShadowY - stickHand.y));
            return (
              <g transform={`translate(${stickHand.x}, ${stickHand.y}) rotate(${stickAngleDeg})`}>
                <path
                  d={`M -14 0 C -12 -14, 10 -12, 10 2 L 10 ${len}`}
                  fill="none"
                  stroke={OUTLINE}
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                <path
                  d={`M -14 0 C -12 -14, 10 -12, 10 2 L 10 ${len}`}
                  fill="none"
                  stroke="#78350f"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                />
                <rect x={6.5} y={len - 10} width={7} height={10} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.8} />
              </g>
            );
          })()}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. KalaNuru — কালা নুরু (28yo local burglar)
// ---------------------------------------------------------------------------

export interface KalaNuruProps extends Project8CharacterProps {
  knifeMode?: "none" | "waist" | "raised";
  holdingCrowbar?: boolean;
}

export const KalaNuru: React.FC<KalaNuruProps> = ({
  knifeMode = "waist",
  holdingCrowbar = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 67;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.nuru;

  const appearance = resolveCharacterAppearance("poorYouth", {
    outfit: "shirt",
    outfitColor: "#1e293b",
    outfitAccent: "#0f172a",
    sleeveColor: "#1e293b",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#0f172a",
    pantsColor: "#0f172a",
    skinTone: "#be845b",
    skinShadow: "#a16a43",
    hairStyle: "short",
    hairColor: "#020617",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Dark Bandit Scarf Around Neck */}
          <path
            d="M -26 -22 Q 0 -6 26 -22 L 22 -10 Q 0 4 -22 -10 Z"
            fill="#4c1d95"
            stroke={OUTLINE}
            strokeWidth={3}
          />

          {/* Scruffy Messy Hair Spikes & Brow Scar */}
          <g transform={t.headTransform}>
            <path
              d="M -36 -36 L -28 -54 L -14 -42 L 0 -58 L 14 -42 L 28 -52 L 34 -34 Z"
              fill="#020617"
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <path d="M 16 -20 L 24 -8" stroke="#7f1d1d" strokeWidth={2.6} strokeLinecap="round" />
          </g>

          {/* Burglar Knife at Waist or Gleaming Raised in Hand */}
          {knifeMode === "waist" && (
            <g transform="translate(-28, 72) rotate(148)">
              <ButcherCleaverProp x={0} y={0} scale={0.58} />
            </g>
          )}
          {knifeMode === "raised" && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(-38)`}>
              <ButcherCleaverProp x={0} y={-14} scale={0.86} />
            </g>
          )}

          {/* Iron Crowbar (`লোহার শাবল`) Tucked at Belt or Held */}
          {holdingCrowbar && (
            <g transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y}) rotate(20)`}>
              <path
                d="M 0 -55 L 0 42 C 0 54, -14 58, -18 48"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={9}
                strokeLinecap="round"
              />
              <path
                d="M 0 -55 L 0 42 C 0 54, -14 58, -18 48"
                fill="none"
                stroke="#64748b"
                strokeWidth={4.5}
                strokeLinecap="round"
              />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. BystanderVillager — Reusable Market Villager (`variant?: 0 | 1 | 2`)
// ---------------------------------------------------------------------------

export interface BystanderVillagerProps extends Project8CharacterProps {
  variant?: 0 | 1 | 2;
}

export const BystanderVillager: React.FC<BystanderVillagerProps> = ({
  variant = 0,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 73 + variant * 13;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.bystander;

  const appearance: CharacterAppearance =
    variant === 0
      ? resolveCharacterAppearance("elderWorker", {
          outfit: "kurta",
          outfitColor: "#d97706",
          outfitAccent: "#fef3c7",
          shawl: false,
          hat: "tupi",
          hatColor: "#f8fafc",
          pantsColor: "#1e293b",
          hairColor: "#475569",
        })
      : variant === 1
        ? resolveCharacterAppearance("poorYouth", {
            outfit: "shirt",
            outfitColor: "#15803d",
            outfitAccent: "#14532d",
            sleeveColor: "#16a34a",
            pantsColor: "#334155",
          })
        : resolveCharacterAppearance("worker", {
            outfit: "kurta",
            outfitColor: "#b45309",
            outfitAccent: "#fde68a",
            collarStyle: "embroideredKurta",
            vest: true,
            vestColor: "#334155",
            pantsColor: "#0f172a",
          });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />
      {variant !== 2 && (
        <LungiOverlay
          t={t}
          baseColor={variant === 0 ? "#1e293b" : "#334155"}
          checkColor={variant === 0 ? "#fbbf24" : "#86efac"}
          stripeColor="#fef3c7"
        />
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. NightGuard — নাইটগার্ড (uniform badge, cap, lantern/whistle)
// ---------------------------------------------------------------------------

export interface NightGuardProps extends Project8CharacterProps {
  holdingLantern?: boolean;
  holdingWhistle?: boolean;
}

export const NightGuard: React.FC<NightGuardProps> = ({
  holdingLantern = false,
  holdingWhistle = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 89;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.guard;

  const appearance = resolveCharacterAppearance("securityGuard", {
    outfit: "shirt",
    outfitColor: "#334155",
    outfitAccent: "#1e293b",
    sleeveColor: "#475569",
    collarStyle: "buttonShirt",
    badge: true,
    badgeColor: "#facc15",
    belt: true,
    beltColor: "#0f172a",
    hat: "cap",
    hatColor: "#1e293b",
    pantsColor: "#1e293b",
    mustache: true,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Whistle Lanyard & Brass Whistle */}
          <path d="M -18 -20 Q 0 16 18 -20" fill="none" stroke="#cbd5e1" strokeWidth={2.5} />
          <g
            transform={
              holdingWhistle
                ? `translate(${t.rightWrist.x}, ${t.rightWrist.y})`
                : "translate(0, 6)"
            }
          >
            <rect x={-6} y={-4} width={14} height={7} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.2} />
            <circle cx={-5} cy={1} r={5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.2} />
          </g>

          {/* Glowing Hurricane Lantern in Left Hand */}
          {holdingLantern && (
            <g transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y + 8})`}>
              <circle cx={0} cy={22} r={34} fill="rgba(251, 191, 36, 0.28)" />
              <path d="M -10 0 C -10 -12, 10 -12, 10 0" fill="none" stroke={OUTLINE} strokeWidth={3.2} />
              <rect x={-12} y={10} width={24} height={24} rx={4} fill="#fef08a" stroke={OUTLINE} strokeWidth={3.2} />
              <rect x={-14} y={4} width={28} height={7} rx={2} fill="#b91c1c" stroke={OUTLINE} strokeWidth={2.8} />
              <rect x={-15} y={32} width={30} height={8} rx={2} fill="#b91c1c" stroke={OUTLINE} strokeWidth={2.8} />
              <ellipse cx={0} cy={22} rx={5} ry={7} fill="#f97316" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
