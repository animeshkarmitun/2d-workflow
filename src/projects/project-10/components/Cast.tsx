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
  sumon: 0.98,
  kader: 1.02,
  matiur: 1.01,
  sufiya: 0.94,
  shimul: 0.96,
  member: 1.04,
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

export interface Project10CharacterProps extends CharacterProps {
  /** Alias for `flipX` so scene animators can pass either `flip` or `flipX`. */
  flip?: boolean;
  /** Ground contact shadow beneath feet (defaults to true). */
  showShadow?: boolean;
}

interface ComputedRigTransforms {
  rootTransform: string;
  bodyTransform: string;
  headTransform: string;
  leftWrist: { x: number; y: number };
  rightWrist: { x: number; y: number };
  isSide: boolean;
  isKneel: boolean;
  footShadowY: number;
}

/**
 * Mirrors CharacterRig's exact root/torso/head/wrist transforms so layered role dress-up,
 * gamcha, mud/tears, and held props stay pixel-locked to `bodyLean`, `headTilt`, `flip`,
 * `squashX/Y`, `walkPhase`, and `gesture`.
 */
function useRigTransforms(
  props: Project10CharacterProps,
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
    leftWrist,
    rightWrist,
    isSide: false,
    isKneel: false,
    footShadowY: 182,
  };
}

function forwardRigProps(
  props: Project10CharacterProps,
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
      <ellipse
        cx={0}
        cy={t.footShadowY + 2}
        rx={t.isKneel ? 72 : 62}
        ry={t.isKneel ? 15 : 13}
        fill="rgba(2, 6, 23, 0.28)"
      />
    </g>
  );
};

// ===========================================================================
// SHARED LAYERED COSTUME & WEATHERING OVERLAYS
// ===========================================================================

const SafetyVestOverlay: React.FC<{
  isSide: boolean;
  isKneel: boolean;
  vestColor?: string;
  stripeColor?: string;
}> = ({
  isSide,
  isKneel,
  vestColor = "#f59e0b",
  stripeColor = "#fef08a",
}) => {
  const bottomY = isKneel ? 80 : 88;
  if (isSide) {
    return (
      <g>
        <path
          d="M -25 -20 L 26 -20 L 32 82 L -28 82 Z"
          fill={vestColor}
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
        <rect
          x={-26}
          y={22}
          width={56}
          height={10}
          fill={stripeColor}
          stroke={OUTLINE}
          strokeWidth={2}
        />
        <rect
          x={-27}
          y={52}
          width={58}
          height={10}
          fill={stripeColor}
          stroke={OUTLINE}
          strokeWidth={2}
        />
      </g>
    );
  }
  return (
    <g>
      {/* Left & right open safety vest panels keeping collar/shoulders crisp */}
      <path
        d={`M -37 -20 L -13 -20 L -8 ${bottomY} L -44 ${bottomY} Z`}
        fill={vestColor}
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      <path
        d={`M 13 -20 L 37 -20 L 44 ${bottomY} L 8 ${bottomY} Z`}
        fill={vestColor}
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      {/* High-vis reflective silver/lemon bands */}
      <rect
        x={-41}
        y={24}
        width={31}
        height={10}
        rx={2}
        fill={stripeColor}
        stroke={OUTLINE}
        strokeWidth={2}
      />
      <rect
        x={10}
        y={24}
        width={31}
        height={10}
        rx={2}
        fill={stripeColor}
        stroke={OUTLINE}
        strokeWidth={2}
      />
      <rect
        x={-43}
        y={54}
        width={33}
        height={10}
        rx={2}
        fill={stripeColor}
        stroke={OUTLINE}
        strokeWidth={2}
      />
      <rect
        x={10}
        y={54}
        width={33}
        height={10}
        rx={2}
        fill={stripeColor}
        stroke={OUTLINE}
        strokeWidth={2}
      />
      {/* Front snap buckle */}
      <rect
        x={-9}
        y={32}
        width={18}
        height={10}
        rx={2}
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={2.2}
      />
    </g>
  );
};

/**
 * Red & cream checkered gamcha draped cleanly around the neck without blocking arms.
 */
const NeckGamchaOverlay: React.FC<{
  isSide: boolean;
  dusty?: boolean;
}> = ({ isSide, dusty = false }) => {
  const baseRed = dusty ? "#b91c1c" : "#dc2626";
  const creamStripe = dusty ? "#e7d8b1" : "#fef3c7";
  if (isSide) {
    return (
      <g>
        <path
          d="M -18 -24 C -6 -10, 14 -8, 22 -22 L 24 -10 C 12 4, -8 4, -22 -12 Z"
          fill={baseRed}
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        <path
          d="M -2 -8 L 12 -8 L 14 28 L -2 24 Z"
          fill={baseRed}
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        <line x1={0} y1={16} x2={12} y2={16} stroke={creamStripe} strokeWidth={3} />
      </g>
    );
  }
  return (
    <g>
      {/* Draped neck collar wrap */}
      <path
        d="M -24 -22 C -14 -4, 14 -4, 24 -22 L 27 -11 C 14 8, -14 8, -27 -11 Z"
        fill={baseRed}
        stroke={OUTLINE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Hanging left & right gamcha ends over chest */}
      <path
        d="M -24 -12 L -11 -8 L -13 30 L -28 24 Z"
        fill={baseRed}
        stroke={OUTLINE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d="M 11 -8 L 24 -12 L 26 22 L 12 27 Z"
        fill={baseRed}
        stroke={OUTLINE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Woven cream check lines */}
      <line x1={-25} y1={14} x2={-13} y2={14} stroke={creamStripe} strokeWidth={3} />
      <line x1={-19} y1={-9} x2={-19} y2={24} stroke={creamStripe} strokeWidth={2} opacity={0.85} />
      <line x1={13} y1={12} x2={25} y2={12} stroke={creamStripe} strokeWidth={3} />
      <line x1={18} y1={-9} x2={18} y2={22} stroke={creamStripe} strokeWidth={2} opacity={0.85} />
    </g>
  );
};

const MuddyTornOverlay: React.FC<{
  t: ComputedRigTransforms;
  batteredHelmet?: boolean;
}> = ({ t, batteredHelmet = false }) => (
  <g transform={t.rootTransform}>
    <g transform={t.bodyTransform}>
      {/* Mud & cement soot smudges on torso */}
      <g opacity={0.84}>
        <ellipse cx={-20} cy={38} rx={13} ry={8} fill="#57361a" />
        <ellipse cx={22} cy={60} rx={15} ry={9} fill="#451a03" />
        <ellipse cx={-6} cy={72} rx={11} ry={6} fill="#78350f" />
        <circle cx={-28} cy={14} r={5} fill="#334155" opacity={0.7} />
        <circle cx={14} cy={18} r={6} fill="#475569" opacity={0.65} />
      </g>
      {/* Torn shirt jagged rips */}
      {!t.isSide && (
        <g>
          <path
            d="M 12 4 L 28 8 L 20 18 L 32 25 L 16 28 L 19 16 Z"
            fill="#c98b60"
            stroke={OUTLINE}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path
            d="M -32 48 L -18 52 L -26 60 L -15 68 L -34 65 Z"
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        </g>
      )}
      {/* Head: dark under-eye fatigue circles, cheek soot, & optional battered helmet */}
      <g transform={t.headTransform}>
        <g transform={t.isSide ? "translate(10, 2)" : undefined}>
          {/* Dark under-eye circles */}
          <path
            d="M -31 12 Q -22 18 -13 12"
            fill="none"
            stroke="#334155"
            strokeWidth={3.4}
            strokeLinecap="round"
            opacity={0.78}
          />
          <path
            d="M 13 12 Q 22 18 31 12"
            fill="none"
            stroke="#334155"
            strokeWidth={3.4}
            strokeLinecap="round"
            opacity={0.78}
          />
          {/* Cement soot & sweat streak on cheek */}
          <ellipse
            cx={-26}
            cy={22}
            rx={9}
            ry={4.5}
            fill="#475569"
            opacity={0.48}
          />
          <ellipse
            cx={24}
            cy={20}
            rx={7}
            ry={4}
            fill="#57361a"
            opacity={0.44}
          />
        </g>
        {batteredHelmet && (
          <g transform="translate(0, -28)">
            <path
              d="M -18 -20 L -8 -8 L -15 0"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
            <ellipse cx={22} cy={-4} rx={10} ry={5} fill="#57361a" opacity={0.75} />
          </g>
        )}
      </g>
    </g>
    {/* Muddy lower trouser splatters */}
    {!t.isKneel && (
      <g opacity={0.85}>
        <ellipse cx={-16} cy={142} rx={9} ry={14} fill="#57361a" />
        <ellipse cx={16} cy={148} rx={9} ry={12} fill="#451a03" />
      </g>
    )}
  </g>
);

// ===========================================================================
// 1. SumonCharacter — সুমন (26yo hard-working migrant worker)
// ===========================================================================

export type SumonVariant = "workVest" | "muddyTorn" | "mess" | "parkWhite";

export interface SumonCharacterProps extends Project10CharacterProps {
  variant?: SumonVariant;
  /** Optional scuffed safety helmet when `variant === "muddyTorn"`. */
  batteredHelmet?: boolean;
  /** Subtle dark fatigue circles even in mess room scenes. */
  tiredEyes?: boolean;
}

export const SumonCharacter: React.FC<SumonCharacterProps> = ({
  variant = "workVest",
  batteredHelmet = false,
  tiredEyes = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 12;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.sumon;

  const appearance: CharacterAppearance = (() => {
    if (variant === "workVest") {
      return resolveCharacterAppearance("worker", {
        outfit: "shirt",
        outfitColor: "#334155",
        outfitAccent: "#1e293b",
        sleeveColor: "#475569",
        collarStyle: "buttonShirt",
        belt: true,
        beltColor: "#451a03",
        hat: "helmet",
        hatColor: "#facc15",
        pantsColor: "#1e293b",
        skinTone: "#d4986e",
        skinShadow: "#bc8057",
        hairStyle: "short",
        hairColor: "#0f172a",
      });
    }
    if (variant === "muddyTorn") {
      return resolveCharacterAppearance("worker", {
        outfit: "shirt",
        outfitColor: "#475569",
        outfitAccent: "#334155",
        sleeveColor: "#64748b",
        collarStyle: "buttonShirt",
        belt: true,
        beltColor: "#451a03",
        hat: batteredHelmet ? "helmet" : "none",
        hatColor: "#ca8a04",
        pantsColor: "#334155",
        skinTone: "#cf9268",
        skinShadow: "#b57950",
        hairStyle: "short",
        hairColor: "#0f172a",
      });
    }
    if (variant === "mess") {
      return resolveCharacterAppearance("poorYouth", {
        outfit: "shirt",
        outfitColor: "#0f766e",
        outfitAccent: "#115e59",
        sleeveColor: "#14b8a6",
        collarStyle: "plain",
        belt: false,
        hat: "none",
        pantsColor: "#334155",
        skinTone: "#d89d73",
        skinShadow: "#be835a",
        hairStyle: "short",
        hairColor: "#0f172a",
      });
    }
    // parkWhite
    return resolveCharacterAppearance("modernYouth", {
      outfit: "shirt",
      outfitColor: "#f8fafc",
      outfitAccent: "#cbd5e1",
      sleeveColor: "#f1f5f9",
      collarStyle: "buttonShirt",
      belt: true,
      beltColor: "#334155",
      watch: false,
      hat: "none",
      pantsColor: "#1e293b",
      skinTone: "#dca278",
      skinShadow: "#c4885f",
      hairStyle: "short",
      hairColor: "#0f172a",
    });
  })();

  const t = useRigTransforms(props, effectiveScale, blinkOffset);
  const showGamcha = variant === "workVest" || variant === "muddyTorn";

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      {variant === "workVest" && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <SafetyVestOverlay
              isSide={t.isSide}
              isKneel={t.isKneel}
              vestColor="#f59e0b"
              stripeColor="#fef08a"
            />
          </g>
        </g>
      )}

      {showGamcha && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <NeckGamchaOverlay
              isSide={t.isSide}
              dusty={variant === "muddyTorn"}
            />
          </g>
        </g>
      )}

      {variant === "muddyTorn" && (
        <MuddyTornOverlay t={t} batteredHelmet={batteredHelmet} />
      )}

      {tiredEyes && variant !== "muddyTorn" && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <g transform={t.headTransform}>
              <g transform={t.isSide ? "translate(10, 2)" : undefined}>
                <path
                  d="M -30 12 Q -22 17 -14 12 M 14 12 Q 22 17 30 12"
                  fill="none"
                  stroke="#334155"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  opacity={0.65}
                />
              </g>
            </g>
          </g>
        </g>
      )}

      {/* Worn work boots accent on site variants */}
      {(variant === "workVest" || variant === "muddyTorn") && !t.isKneel && (
        <g transform={t.rootTransform}>
          <ellipse cx={-13} cy={175} rx={16} ry={6.5} fill="#57361a" stroke={OUTLINE} strokeWidth={2.2} />
          <ellipse cx={17} cy={175} rx={16} ry={6.5} fill="#57361a" stroke={OUTLINE} strokeWidth={2.2} />
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 2. KaderCharacter — কাদের ভাই (40yo senior worker & warm-hearted mentor)
// ===========================================================================

export type KaderVariant = "workVest" | "mess" | "park";

export interface KaderCharacterProps extends Project10CharacterProps {
  variant?: KaderVariant;
}

export const KaderCharacter: React.FC<KaderCharacterProps> = ({
  variant = "workVest",
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 21;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.kader;

  const appearance: CharacterAppearance = (() => {
    if (variant === "workVest") {
      return resolveCharacterAppearance("elderWorker", {
        outfit: "shirt",
        outfitColor: "#1e3a8a",
        outfitAccent: "#1e40af",
        sleeveColor: "#2563eb",
        collarStyle: "buttonShirt",
        shawl: false,
        belt: true,
        beltColor: "#1e293b",
        hat: "helmet",
        hatColor: "#f8fafc",
        pantsColor: "#334155",
        skinTone: "#d69e76",
        skinShadow: "#be845b",
        hairStyle: "short",
        hairColor: "#475569",
        mustache: false, // Custom salt-and-pepper kind mustache rendered below
      });
    }
    if (variant === "mess") {
      return resolveCharacterAppearance("elderWorker", {
        outfit: "shirt",
        outfitColor: "#475569",
        outfitAccent: "#334155",
        sleeveColor: "#64748b",
        collarStyle: "buttonShirt",
        shawl: false,
        belt: false,
        hat: "none",
        pantsColor: "#1e293b",
        skinTone: "#d69e76",
        skinShadow: "#be845b",
        hairStyle: "short",
        hairColor: "#475569",
        mustache: false,
      });
    }
    // park
    return resolveCharacterAppearance("elderWorker", {
      outfit: "shirt",
      outfitColor: "#0284c7",
      outfitAccent: "#0369a1",
      sleeveColor: "#38bdf8",
      collarStyle: "buttonShirt",
      shawl: false,
      belt: true,
      beltColor: "#334155",
      watch: true,
      hat: "none",
      pantsColor: "#1e293b",
      skinTone: "#d69e76",
      skinShadow: "#be845b",
      hairStyle: "short",
      hairColor: "#475569",
      mustache: false,
    });
  })();

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      {variant === "workVest" && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <SafetyVestOverlay
              isSide={t.isSide}
              isKneel={t.isKneel}
              vestColor="#f97316"
              stripeColor="#e2e8f0"
            />
          </g>
        </g>
      )}

      {/* Salt-and-pepper temple streaks + warm senior mustache */}
      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 2)" : undefined}>
              <path
                d="M -17 17 Q -8 10 0 15 Q 8 10 17 17 Q 8 22 0 19 Q -8 22 -17 17 Z"
                fill="#64748b"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
              {!t.isSide && variant !== "workVest" && (
                <>
                  <path
                    d="M -42 -12 Q -36 -26 -24 -28"
                    fill="none"
                    stroke="#cbd5e1"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 42 -12 Q 36 -26 24 -28"
                    fill="none"
                    stroke="#cbd5e1"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                </>
              )}
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 3. MatiurCharacter — মতিউর রহমান (55yo village father)
// ===========================================================================

export interface MatiurCharacterProps extends Project10CharacterProps {
  hasVest?: boolean;
  hasTupi?: boolean;
}

export const MatiurCharacter: React.FC<MatiurCharacterProps> = ({
  hasVest = true,
  hasTupi = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 31;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.matiur;

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#fef3c7",
    outfitAccent: "#991b1b",
    collarStyle: "embroideredKurta",
    vest: hasVest,
    vestColor: "#1e293b",
    pantsColor: "#f8fafc",
    skinTone: "#e5b895",
    skinShadow: "#d19d77",
    hairStyle: "receding",
    hairColor: "#94a3b8",
    glasses: true,
    mustache: true,
    watch: true,
    hat: hasTupi ? "tupi" : "none",
    hatColor: "#f8fafc",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />
    </g>
  );
};

// ===========================================================================
// 4. SufiyaCharacter — সুফিয়া খাতুন (48yo gentle village mother)
// ===========================================================================

export interface SufiyaCharacterProps extends Project10CharacterProps {
  hasShawl?: boolean;
}

export const SufiyaCharacter: React.FC<SufiyaCharacterProps> = ({
  hasShawl = true,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 43;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.sufiya;

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#9f1239",
    outfitAccent: "#fbbf24",
    collarStyle: "borderedSaree",
    shawl: hasShawl,
    shawlColor: "#fda4af",
    bindi: true,
    earrings: true,
    pantsColor: "#881337",
    skinTone: "#deb08b",
    skinShadow: "#c8956e",
    hairStyle: "long",
    hairColor: "#1e293b",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />
    </g>
  );
};

// ===========================================================================
// 5. ShimulCharacter — শিমুল (19yo younger brother)
// ===========================================================================

export interface ShimulCharacterProps extends Project10CharacterProps {
  variant?: "casual" | "humble";
}

export const ShimulCharacter: React.FC<ShimulCharacterProps> = ({
  variant = "casual",
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 57;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.shimul;

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: variant === "humble" ? "#0f766e" : "#dc2626",
    outfitAccent: variant === "humble" ? "#115e59" : "#1e293b",
    sleeveColor: variant === "humble" ? "#0d9488" : "#ef4444",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#0f172a",
    watch: true,
    pantsColor: "#1e3a8a",
    skinTone: "#e4b48f",
    skinShadow: "#cf9b74",
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />
      {/* Trendy spiked youth hair crest */}
      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          <g transform={t.headTransform}>
            <path
              d="M -24 -36 L -14 -52 L -2 -42 L 10 -55 L 20 -40 L 28 -48 L 22 -30 Z"
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={2.8}
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 6. MemberCharacter — গ্রামের মেম্বার (pompous village council member)
// ===========================================================================

export interface MemberCharacterProps extends Project10CharacterProps {
  hasTupi?: boolean;
}

export const MemberCharacter: React.FC<MemberCharacterProps> = ({
  hasTupi = true,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 68;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.member;

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#f8fafc",
    outfitAccent: "#fbbf24",
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#1e1b4b",
    pantsColor: "#f1f5f9",
    skinTone: "#e5b895",
    skinShadow: "#d19d77",
    hairStyle: "receding",
    hairColor: "#334155",
    glasses: true,
    mustache: true,
    watch: true,
    hat: hasTupi ? "tupi" : "none",
    hatColor: "#fef3c7",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />
      {/* Gold pocket-trim accent on Member's waistcoat */}
      {!t.isSide && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <path
              d="M -28 24 L -12 24 M 12 24 L 28 24"
              stroke="#fbbf24"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <circle cx={-12} cy={46} r={2.8} fill="#fbbf24" />
            <circle cx={12} cy={46} r={2.8} fill="#fbbf24" />
          </g>
        </g>
      )}
    </g>
  );
};
