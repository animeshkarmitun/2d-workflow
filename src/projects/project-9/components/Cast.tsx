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
  fazlu: 1.02,
  mokbul: 1.0,
  sujon: 0.95,
  nurbanu: 0.94,
  rohmat: 0.98,
  villager: 0.97,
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

export interface Project9CharacterProps extends CharacterProps {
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
  props: Project9CharacterProps,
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
  props: Project9CharacterProps,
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
        rx={64}
        ry={13}
        fill="rgba(2, 6, 23, 0.24)"
      />
    </g>
  );
};

/**
 * Shared Checkered Lungi overlay for rural farmers & villagers.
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
            <ellipse
              cx={6}
              cy={82}
              rx={17}
              ry={6.8}
              fill={footFill}
              stroke={OUTLINE}
              strokeWidth={3}
            />
          </g>
          <g transform={t.rightLegTransform}>
            <ellipse
              cx={7}
              cy={82}
              rx={17}
              ry={6.8}
              fill={footFill}
              stroke={OUTLINE}
              strokeWidth={3}
            />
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
            <line
              x1={-31}
              y1={hemY - 9}
              x2={35}
              y2={hemY - 9}
              stroke={stripeColor}
              strokeWidth={4.2}
            />
          )}
        </g>
      </g>
    );
  }

  return (
    <g transform={t.rootTransform}>
      <g transform={t.leftLegTransform}>
        <ellipse
          cx={2}
          cy={82}
          rx={16}
          ry={6.8}
          fill={footFill}
          stroke={OUTLINE}
          strokeWidth={3}
        />
      </g>
      <g transform={t.rightLegTransform}>
        <ellipse
          cx={2}
          cy={82}
          rx={16}
          ry={6.8}
          fill={footFill}
          stroke={OUTLINE}
          strokeWidth={3}
        />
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
        <path
          d={`M -2 74 L -4 ${hemY + 1}`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={2.3}
          opacity={0.45}
        />
        {stripeColor && (
          <line
            x1={-43}
            y1={hemY - 9}
            x2={43}
            y2={hemY - 9}
            stroke={stripeColor}
            strokeWidth={4.2}
          />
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
// STANDALONE & HELD HERO PROPS (#0f172a 3.5-4.5px strokes, cel-shaded)
// ===========================================================================

/**
 * 1. SpadeProp — Traditional rural farmer spade (`কোদাল`) with bamboo/hardwood shaft
 * and curved forged-iron blade. Origin `(0, 0)` at grip or blade tip when `planted`.
 */
export const SpadeProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  muddy?: boolean;
  showShadow?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  muddy = true,
  showShadow = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={4} rx={26} ry={6} fill="rgba(2, 6, 23, 0.28)" />
    )}
    {/* Wooden Handle Shaft */}
    <rect
      x={-5}
      y={-122}
      width={10}
      height={110}
      rx={4}
      fill="#92400e"
      stroke={OUTLINE}
      strokeWidth={3.8}
    />
    <line
      x1={-1}
      y1={-114}
      x2={-1}
      y2={-20}
      stroke="#b45309"
      strokeWidth={2.5}
      opacity={0.65}
    />
    {/* T-Grip Cap */}
    <rect
      x={-14}
      y={-130}
      width={28}
      height={10}
      rx={4}
      fill="#78350f"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    {/* Iron Collar Socket */}
    <rect
      x={-8}
      y={-22}
      width={16}
      height={14}
      rx={3}
      fill="#475569"
      stroke={OUTLINE}
      strokeWidth={3}
    />
    {/* Broad Forged Iron Spade Blade */}
    <path
      d="M -26 -10 L 26 -10 L 22 24 C 14 34, -14 34, -22 24 Z"
      fill="#64748b"
      stroke={OUTLINE}
      strokeWidth={4}
      strokeLinejoin="round"
    />
    {/* Beveled Steel Cutting Edge */}
    <path
      d="M -21 18 C -12 27, 12 27, 21 18"
      fill="none"
      stroke="#cbd5e1"
      strokeWidth={3.2}
      strokeLinecap="round"
    />
    {muddy && (
      <g opacity={0.8}>
        <ellipse cx={-8} cy={14} rx={8} ry={5} fill="#78350f" />
        <circle cx={10} cy={18} r={4} fill="#57361a" />
      </g>
    )}
  </g>
);

/**
 * 2. BiriProp — Hand-rolled village tendu-leaf biri (`বিড়ি`) with glowing ember & smoke curl.
 */
export const BiriProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  lit?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = -24, lit = true }) => {
  const frame = useCurrentFrame();
  const smokeY = -((frame * 0.8) % 28);
  const smokeX = Math.sin(frame * 0.18) * 4;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      <path
        d="M -2 0 L 26 -4 L 27 2 L -2 5 Z"
        fill="#d6bc96"
        stroke={OUTLINE}
        strokeWidth={2.4}
      />
      {/* Red cotton thread tie */}
      <line x1={3} y1={-0.5} x2={3} y2={4.5} stroke="#dc2626" strokeWidth={2} />
      {lit && (
        <g>
          <circle cx={27} cy={-1} r={3.5} fill="#f97316" />
          <circle cx={27} cy={-1} r={1.8} fill="#fef08a" />
          <path
            d={`M 28 ${-4 + smokeY * 0.4} Q ${32 + smokeX} ${-14 + smokeY * 0.7} ${27 - smokeX * 0.5} ${-26 + smokeY}`}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.62}
          />
        </g>
      )}
    </g>
  );
};

/**
 * 3. HukkoProp — Traditional village coconut-shell & brass-bowl hookah (`হুঁকো`).
 */
export const HukkoProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  showShadow?: boolean;
  stemTarget?: { x: number; y: number };
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  showShadow = true,
  stemTarget = { x: -38, y: -116 },
}) => {
  const frame = useCurrentFrame();
  const smokeFloat = Math.sin(frame * 0.14) * 4;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={3} rx={30} ry={7} fill="rgba(2, 6, 23, 0.3)" />
      )}
      {/* Carved Wooden Stand Ring */}
      <path
        d="M -18 0 L -14 -14 L 14 -14 L 18 0 Z"
        fill="#451a03"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      {/* Coconut Shell Water Reservoir */}
      <ellipse
        cx={0}
        cy={-34}
        rx={24}
        ry={22}
        fill="#5c210e"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <path
        d="M -16 -38 Q 0 -30 16 -38"
        fill="none"
        stroke="#92400e"
        strokeWidth={2.5}
      />
      {/* Vertical Brass/Bamboo Stem */}
      <rect
        x={-5}
        y={-88}
        width={10}
        height={36}
        rx={3}
        fill="#b45309"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      {/* Clay Chillum Bowl (`কল্কে`) */}
      <path
        d="M -14 -106 L 14 -106 L 8 -88 L -8 -88 Z"
        fill="#c2410c"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      {/* Glowing Charcoal Ember & Gentle Smoke Wisp */}
      <ellipse cx={0} cy={-106} rx={9} ry={3.5} fill="#ea580c" />
      <path
        d={`M 0 -112 Q ${-6 + smokeFloat} -128 ${4 - smokeFloat} -144`}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth={2.8}
        strokeLinecap="round"
        opacity={0.55}
      />
      {/* Curved Smoking Pipe Tube (`হুঁকার নল`) reaching toward hand */}
      <path
        d={`M -16 -44 Q -46 -64 ${stemTarget.x} ${stemTarget.y}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={8.5}
        strokeLinecap="round"
      />
      <path
        d={`M -16 -44 Q -46 -64 ${stemTarget.x} ${stemTarget.y}`}
        fill="none"
        stroke="#78350f"
        strokeWidth={4.2}
        strokeLinecap="round"
      />
    </g>
  );
};

/**
 * 4. TapeFlagProp — Bamboo survey stake with bright red cloth flag (`লাল নিশান`)
 * and coiled measuring tape (`ফিতা`).
 */
export const TapeFlagProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  mode?: "both" | "flagOnly" | "tapeOnly";
}> = ({ x = 0, y = 0, scale = 1, rot = 0, mode = "both" }) => {
  const frame = useCurrentFrame();
  const flutter = Math.sin(frame * 0.2) * 3.5;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {mode !== "tapeOnly" && (
        <g>
          {/* Bamboo Survey Stake */}
          <rect
            x={-3.5}
            y={-88}
            width={7}
            height={118}
            rx={3}
            fill="#ca8a04"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Fluttering Red Survey Flag (`লাল নিশান`) */}
          <path
            d={`M 3 -86 Q 24 ${-88 + flutter} 44 -78 L 36 -66 L 45 ${-56 + flutter * 0.6} Q 24 -54 3 -56 Z`}
            fill="#dc2626"
            stroke={OUTLINE}
            strokeWidth={3.2}
            strokeLinejoin="round"
          />
        </g>
      )}
      {mode !== "flagOnly" && (
        <g transform={mode === "both" ? "translate(-14, 4)" : undefined}>
          {/* Rolled Measuring Tape Reel */}
          <circle
            cx={0}
            cy={0}
            r={16}
            fill="#eab308"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          <circle
            cx={0}
            cy={0}
            r={6}
            fill="#451a03"
            stroke={OUTLINE}
            strokeWidth={2.2}
          />
          {/* Dangling Marked Yellow Tape Strip */}
          <path
            d="M 12 8 Q 22 24 14 40"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d="M 12 8 Q 22 24 14 40"
            fill="none"
            stroke="#fde047"
            strokeWidth={3.8}
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
};

/**
 * 5. KheerPotProp — Traditional terracotta clay pot (`মাটির হাঁড়ি`) filled with homemade kheer,
 * tied with clean cotton cloth/banana leaf lid & warm aroma wisps.
 */
export const KheerPotProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  showShadow?: boolean;
  steaming?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  showShadow = false,
  steaming = true,
}) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={4} rx={30} ry={7} fill="rgba(2, 6, 23, 0.3)" />
      )}
      {/* Rounded Clay Belly */}
      <path
        d="M -24 -4 C -36 -22, -32 -44, -18 -54 L 18 -54 C 32 -44, 36 -22, 24 -4 C 16 4, -16 4, -24 -4 Z"
        fill="#c2410c"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Cel-Shaded Terracotta Highlight & Decorative Band */}
      <path
        d="M -26 -30 Q 0 -22 26 -30"
        fill="none"
        stroke="#fef3c7"
        strokeWidth={3}
        opacity={0.7}
      />
      <ellipse cx={-12} cy={-34} rx={6} ry={10} fill="#ea580c" opacity={0.55} />
      {/* Cloth/Banana-Leaf Cover Tied Around Neck */}
      <path
        d="M -22 -54 Q 0 -68 22 -54 L 24 -46 Q 0 -42 -24 -46 Z"
        fill="#fef3c7"
        stroke={OUTLINE}
        strokeWidth={3.4}
      />
      <line x1={-19} y1={-50} x2={19} y2={-50} stroke="#dc2626" strokeWidth={3.5} />
      {steaming &&
        [0, 1].map((i) => {
          const cyc = ((frame + i * 24) % 48) / 48;
          const sy = -66 - cyc * 32;
          const sx = (i === 0 ? -8 : 8) + Math.sin(cyc * Math.PI * 2) * 4;
          return (
            <path
              key={i}
              d={`M ${sx} ${sy} Q ${sx - 5} ${sy - 9} ${sx} ${sy - 18}`}
              fill="none"
              stroke="#fef9c3"
              strokeWidth={2.8}
              strokeLinecap="round"
              opacity={Math.sin(cyc * Math.PI) * 0.72}
            />
          );
        })}
    </g>
  );
};

/**
 * 6. ClayGhotiProp — Earthen cool-water pitcher (`মাটির ঘটি`) with rounded lip.
 */
export const ClayGhotiProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  showShadow?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, showShadow = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={3} rx={22} ry={6} fill="rgba(2, 6, 23, 0.28)" />
    )}
    <path
      d="M -16 -2 C -26 -14, -24 -30, -10 -38 L -14 -46 L 14 -46 L 10 -38 C 24 -30, 26 -14, 16 -2 C 8 3, -8 3, -16 -2 Z"
      fill="#b45309"
      stroke={OUTLINE}
      strokeWidth={3.8}
      strokeLinejoin="round"
    />
    <ellipse
      cx={0}
      cy={-46}
      rx={14}
      ry={4}
      fill="#78350f"
      stroke={OUTLINE}
      strokeWidth={2.8}
    />
    {/* Cool Water Dew Sheen */}
    <ellipse cx={-9} cy={-22} rx={4.5} ry={8} fill="#fdba74" opacity={0.45} />
    <circle cx={8} cy={-18} r={2} fill="#bae6fd" opacity={0.8} />
  </g>
);

/**
 * 7. UmbrellaProp — Classic black village umbrella (`ছাতা`) with curved wooden handle,
 * supporting both `folded` and `open` states.
 */
export const UmbrellaProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  mode?: "folded" | "open";
}> = ({ x = 0, y = 0, scale = 1, rot = 0, mode = "folded" }) => {
  if (mode === "open") {
    return (
      <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
        {/* Shaft & Wooden Hook Handle */}
        <line x1={0} y1={-96} x2={0} y2={6} stroke={OUTLINE} strokeWidth={6} />
        <path
          d="M 0 4 C 0 18, -14 18, -14 6"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={7.5}
          strokeLinecap="round"
        />
        <path
          d="M 0 4 C 0 18, -14 18, -14 6"
          fill="none"
          stroke="#78350f"
          strokeWidth={4}
          strokeLinecap="round"
        />
        {/* Open Canopy */}
        <path
          d="M -78 -86 C -58 -134, 58 -134, 78 -86 Q 52 -96 26 -86 Q 0 -96 -26 -86 Q -52 -96 -78 -86 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        <path
          d="M -26 -86 Q -12 -118 0 -122 Q 12 -118 26 -86"
          fill="none"
          stroke="#475569"
          strokeWidth={2.5}
        />
        <polygon
          points="-3,-122 3,-122 0,-134"
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={2.2}
        />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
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
      <polygon
        points="-7,4 7,4 4,94 -4,94"
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      <line x1={-5} y1={42} x2={5} y2={42} stroke="#fbbf24" strokeWidth={3} />
      <polygon
        points="-2,94 2,94 0,108"
        fill="#cbd5e1"
        stroke={OUTLINE}
        strokeWidth={2}
      />
    </g>
  );
};

/**
 * 8. PrescriptionPadProp — Wooden clipboard & prescription slip (`প্রেসক্রিপশন প্যাড`).
 */
export const PrescriptionPadProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  withPen?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = -12, withPen = true }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <rect
      x={-18}
      y={-24}
      width={36}
      height={46}
      rx={4}
      fill="#78350f"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    <rect
      x={-14}
      y={-18}
      width={28}
      height={36}
      rx={2}
      fill="#fefce8"
      stroke={OUTLINE}
      strokeWidth={2}
    />
    <rect
      x={-8}
      y={-26}
      width={16}
      height={7}
      rx={2}
      fill="#94a3b8"
      stroke={OUTLINE}
      strokeWidth={2}
    />
    <text
      x={-9}
      y={-6}
      fill="#0284c7"
      fontSize={10}
      fontWeight={700}
      fontFamily="serif"
    >
      Rx
    </text>
    <line x1={-10} y1={2} x2={10} y2={2} stroke="#64748b" strokeWidth={2} />
    <line x1={-10} y1={9} x2={8} y2={9} stroke="#64748b" strokeWidth={2} />
    {withPen && (
      <g transform="translate(14, -4) rotate(24)">
        <rect
          x={-2.5}
          y={-16}
          width={5}
          height={28}
          rx={2}
          fill="#0f172a"
          stroke={OUTLINE}
          strokeWidth={1.6}
        />
        <polygon points="-2,12 2,12 0,18" fill="#fbbf24" />
      </g>
    )}
  </g>
);

/**
 * 9. MedicineBottleProp — Glass syrup/tonic bottle (`ওষুধের শিশি`).
 */
export const MedicineBottleProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  color?: string;
  labelColor?: string;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  color = "#b45309",
  labelColor = "#fefce8",
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <rect
      x={-11}
      y={-28}
      width={22}
      height={30}
      rx={4}
      fill={color}
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    <rect
      x={-5}
      y={-36}
      width={10}
      height={9}
      fill={color}
      stroke={OUTLINE}
      strokeWidth={2.6}
    />
    <rect
      x={-6}
      y={-41}
      width={12}
      height={6}
      rx={2}
      fill="#e2e8f0"
      stroke={OUTLINE}
      strokeWidth={2.2}
    />
    <rect
      x={-8}
      y={-20}
      width={16}
      height={14}
      rx={2}
      fill={labelColor}
      stroke={OUTLINE}
      strokeWidth={1.8}
    />
    <path d="M -3 -13 L 3 -13 M 0 -16 L 0 -10" stroke="#dc2626" strokeWidth={2.2} />
  </g>
);

/**
 * 10. BicycleProp — Classic Bangladeshi village iron bicycle (`সাইকেল`)
 * with spoked wheels, mudguards, handlebars, bell, and rear carrier rack.
 */
export const BicycleProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  flip?: boolean;
  showShadow?: boolean;
  wheelSpinDeg?: number;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  flip = false,
  showShadow = true,
  wheelSpinDeg = 0,
}) => (
  <g
    transform={`translate(${x}, ${y}) rotate(${rot}) scale(${flip ? -scale : scale}, ${scale})`}
  >
    {showShadow && (
      <ellipse cx={0} cy={3} rx={96} ry={11} fill="rgba(2, 6, 23, 0.28)" />
    )}
    {/* Rear & Front Spoked Wheels (radius = 34, axle at y = -34) */}
    {[-54, 54].map((wx) => (
      <g key={wx} transform={`translate(${wx}, -34)`}>
        <circle
          cx={0}
          cy={0}
          r={34}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={8}
        />
        <circle
          cx={0}
          cy={0}
          r={34}
          fill="none"
          stroke="#334155"
          strokeWidth={4}
        />
        <circle
          cx={0}
          cy={0}
          r={29}
          fill="none"
          stroke="#cbd5e1"
          strokeWidth={2.4}
        />
        <g transform={`rotate(${wheelSpinDeg})`} stroke="#94a3b8" strokeWidth={1.6}>
          {[0, 45, 90, 135].map((ang) => (
            <line
              key={ang}
              x1={-28}
              y1={0}
              x2={28}
              y2={0}
              transform={`rotate(${ang})`}
            />
          ))}
        </g>
        <circle cx={0} cy={0} r={5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.2} />
      </g>
    ))}
    {/* Rear Carrier Rack */}
    <path
      d="M -78 -72 L -32 -72 L -54 -34"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={4.5}
      strokeLinecap="round"
    />
    {/* Diamond Iron Frame */}
    <path
      d="M -54 -34 L -14 -34 L -26 -82 L 36 -82 L -14 -34 M 36 -82 L 54 -34 M -26 -82 L -54 -34"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={8}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    <path
      d="M -54 -34 L -14 -34 L -26 -82 L 36 -82 L -14 -34 M 36 -82 L 54 -34 M -26 -82 L -54 -34"
      fill="none"
      stroke="#1e293b"
      strokeWidth={4}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    {/* Chainring & Kickstand */}
    <circle cx={-14} cy={-34} r={10} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.6} />
    <line x1={-18} y1={-30} x2={-28} y2={2} stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
    {/* Leather Saddle */}
    <path
      d="M -40 -90 C -36 -98, -14 -98, -12 -88 L -38 -86 Z"
      fill="#78350f"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    {/* Handlebars & Brass Bell */}
    <path
      d="M 36 -82 L 32 -106 C 32 -114, 48 -116, 52 -108"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={6.5}
      strokeLinecap="round"
    />
    <path
      d="M 36 -82 L 32 -106 C 32 -114, 48 -116, 52 -108"
      fill="none"
      stroke="#cbd5e1"
      strokeWidth={3}
      strokeLinecap="round"
    />
    <circle cx={42} cy={-113} r={5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
  </g>
);

/**
 * 11. PlateProp — Enamel/brass snack plate (`প্লেট`) with muri & crispy peyaju.
 */
export const PlateProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  showShadow?: boolean;
  items?: "muriPeyaju" | "empty";
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  showShadow = false,
  items = "muriPeyaju",
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={3} rx={32} ry={7} fill="rgba(2, 6, 23, 0.25)" />
    )}
    <ellipse
      cx={0}
      cy={0}
      rx={32}
      ry={9}
      fill="#e2e8f0"
      stroke={OUTLINE}
      strokeWidth={3.5}
    />
    <ellipse cx={0} cy={-1} rx={24} ry={6} fill="#f8fafc" />
    {items === "muriPeyaju" && (
      <g>
        {/* Puffed Rice Mound (`মুড়ি`) */}
        <path
          d="M -18 -2 C -12 -14, 10 -14, 16 -2 Z"
          fill="#fef3c7"
          stroke={OUTLINE}
          strokeWidth={2.2}
        />
        {/* Crispy Golden Peyaju (`পেঁয়াজু`) */}
        <ellipse
          cx={-8}
          cy={-7}
          rx={7.5}
          ry={4.5}
          fill="#d97706"
          stroke={OUTLINE}
          strokeWidth={2.2}
        />
        <ellipse
          cx={7}
          cy={-8}
          rx={7}
          ry={4.2}
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={2.2}
        />
        <ellipse
          cx={0}
          cy={-11}
          rx={6.5}
          ry={4}
          fill="#ea580c"
          stroke={OUTLINE}
          strokeWidth={2.2}
        />
      </g>
    )}
  </g>
);

/**
 * 12. PipeCarryProp — Galvanized shallow-tubewell pipe (`পাইপ`) carried on shoulder.
 */
export const PipeCarryProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = -6 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Pipe Body */}
    <rect
      x={-92}
      y={-9}
      width={184}
      height={18}
      rx={4}
      fill="#94a3b8"
      stroke={OUTLINE}
      strokeWidth={3.8}
    />
    {/* Metallic Sheen & Flange Coupling */}
    <line
      x1={-88}
      y1={-4}
      x2={88}
      y2={-4}
      stroke="#e2e8f0"
      strokeWidth={3}
      opacity={0.7}
    />
    <rect
      x={-22}
      y={-12}
      width={14}
      height={24}
      rx={2}
      fill="#64748b"
      stroke={OUTLINE}
      strokeWidth={2.8}
    />
    {/* Open Pipe Rim */}
    <ellipse
      cx={92}
      cy={0}
      rx={4}
      ry={9}
      fill="#334155"
      stroke={OUTLINE}
      strokeWidth={2.8}
    />
  </g>
);

// ===========================================================================
// CAST CHARACTER WRAPPERS
// ===========================================================================

// ---------------------------------------------------------------------------
// 1. FazluCharacter — ফজলু মিয়া (50yo weathered farmer)
// ---------------------------------------------------------------------------

export interface FazluCharacterProps extends Project9CharacterProps {
  /** Red-checkered gamcha tied around forehead (Scene 5 hard labor) vs draped on shoulder */
  headGamcha?: boolean;
  /** Clean crisp panjabi & lungi for Scene 7 evening visit */
  cleanPanjabi?: boolean;
  spade?: boolean | "held" | "planted" | "shoulder";
  biri?: boolean;
  hukko?: boolean | "smoking" | "lowered";
  tapeFlag?: boolean;
  kheerPot?: boolean;
  clayGhoti?: boolean;
}

export const FazluCharacter: React.FC<FazluCharacterProps> = ({
  headGamcha = false,
  cleanPanjabi = false,
  spade = false,
  biri = false,
  hukko = false,
  tapeFlag = false,
  kheerPot = false,
  clayGhoti = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 13;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.fazlu;

  const appearance = resolveCharacterAppearance("elderWorker", {
    outfit: "kurta",
    outfitColor: cleanPanjabi ? "#fefce8" : "#d6bc96",
    outfitAccent: cleanPanjabi ? "#b45309" : "#92400e",
    collarStyle: "embroideredKurta",
    shawl: false,
    hat: "none",
    pantsColor: cleanPanjabi ? "#f8fafc" : "#334155",
    skinTone: "#ce9165",
    skinShadow: "#b4774d",
    hairStyle: "receding",
    hairColor: "#cbd5e1",
    mustache: false, // Custom expressive farmer mustache below
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);
  const spadeMode = spade === true ? "held" : spade;

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      {/* Checkered Village Lungi */}
      <LungiOverlay
        t={t}
        baseColor={cleanPanjabi ? "#1e3a8a" : "#475569"}
        checkColor={cleanPanjabi ? "#e0f2fe" : "#cbd5e1"}
        stripeColor={cleanPanjabi ? "#fbbf24" : "#dc2626"}
        barefoot={!cleanPanjabi}
        rolledUp={headGamcha}
        skinShadow="#b4774d"
      />

      <g transform={t.rootTransform}>
        {/* Grounded Planted Spade Beside Fazlu */}
        {spadeMode === "planted" && (
          <SpadeProp
            x={64}
            y={t.footShadowY - 12}
            scale={0.96}
            rot={8}
            muddy={true}
            showShadow={true}
          />
        )}

        {/* Grounded Hukko Beside Fazlu with Stem Reaching Hand */}
        {hukko && (
          <HukkoProp
            x={64}
            y={t.footShadowY}
            scale={0.92}
            stemTarget={
              hukko === "lowered"
                ? { x: -34, y: -48 }
                : { x: t.rightWrist.x - 64, y: t.rightWrist.y - t.footShadowY }
            }
          />
        )}

        <g transform={t.bodyTransform}>
          {/* Shoulder Gamcha (when NOT tied on head and NOT wearing clean panjabi) */}
          {!headGamcha && !cleanPanjabi && (
            <g>
              {t.isSide ? (
                <path
                  d="M -24 -22 L -4 -22 L -2 50 L -26 44 Z"
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={3.2}
                />
              ) : (
                <g>
                  <path
                    d="M -38 -23 C -26 -26, -15 -23, -15 -18 L -14 52 L -36 48 Z"
                    fill="#dc2626"
                    stroke={OUTLINE}
                    strokeWidth={3.2}
                  />
                  <line
                    x1={-34}
                    y1={34}
                    x2={-16}
                    y2={34}
                    stroke="#fef3c7"
                    strokeWidth={4}
                  />
                  <line
                    x1={-25}
                    y1={-20}
                    x2={-25}
                    y2={46}
                    stroke="#fef3c7"
                    strokeWidth={2}
                    opacity={0.7}
                  />
                </g>
              )}
            </g>
          )}

          {/* Spade Resting on Shoulder (Scene 5 happy walk/talk) */}
          {spadeMode === "shoulder" && (
            <g transform="translate(26, -24) rotate(56)">
              <SpadeProp x={0} y={18} scale={0.92} muddy={true} />
            </g>
          )}

          {/* Expressive Head Extras: Forehead Gamcha & Thick Salt-and-Pepper Mustache */}
          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 2)" : undefined}>
              <path
                d="M -20 18 C -12 8, -4 11, 0 16 C 4 11, 12 8, 20 18 C 12 24, 4 20, 0 18 C -4 20, -12 24, -20 18 Z"
                fill="#cbd5e1"
                stroke={OUTLINE}
                strokeWidth={2.6}
              />
            </g>
            {headGamcha && (
              <g transform="translate(0, -24)">
                <path
                  d="M -46 4 Q 0 -10 46 4 L 44 18 Q 0 6 -44 18 Z"
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={3.4}
                />
                <path
                  d="M -42 10 Q 0 -2 42 10"
                  fill="none"
                  stroke="#fef3c7"
                  strokeWidth={2.5}
                />
                {/* Tied Gamcha Knot on Side */}
                <path
                  d="M -46 10 L -62 2 L -56 16 Z M -46 12 L -60 22 L -50 26 Z"
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={2.6}
                />
              </g>
            )}
          </g>

          {/* Held Props Locked to Wrist Coordinates */}
          {spadeMode === "held" && (
            <g
              transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(14)`}
            >
              <SpadeProp x={0} y={76} scale={0.94} muddy={true} />
            </g>
          )}
          {biri && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y})`}>
              <BiriProp x={4} y={-2} scale={1.1} rot={-32} />
            </g>
          )}
          {tapeFlag && (
            <g
              transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y}) rotate(-10)`}
            >
              <TapeFlagProp x={-4} y={6} scale={0.9} mode="both" />
            </g>
          )}
          {kheerPot && (
            <g transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y})`}>
              <KheerPotProp x={-6} y={24} scale={0.92} steaming={true} />
            </g>
          )}
          {clayGhoti && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y})`}>
              <ClayGhotiProp x={6} y={22} scale={0.94} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. MokbulCharacter — মকবুল ডাক্তার (55yo dignified rural village doctor)
// ---------------------------------------------------------------------------

export interface MokbulCharacterProps extends Project9CharacterProps {
  umbrella?: boolean | "folded" | "open";
  prescriptionPad?: boolean;
  medicineBottle?: boolean;
  hasShawl?: boolean;
  /** Sly friendly wink for Scene 5 */
  wink?: boolean;
}

export const MokbulCharacter: React.FC<MokbulCharacterProps> = ({
  umbrella = false,
  prescriptionPad = false,
  medicineBottle = false,
  hasShawl = false,
  wink = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 23;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.mokbul;

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#fefce8",
    outfitAccent: "#d97706",
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#334155",
    shawl: hasShawl,
    shawlColor: "#78350f",
    pantsColor: "#f1f5f9",
    skinTone: "#e5b895",
    skinShadow: "#d19d77",
    hairStyle: "receding",
    hairColor: "#cbd5e1",
    glasses: true,
    mustache: true,
    watch: true,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);
  const umbrellaMode = umbrella === true ? "folded" : umbrella;

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Layered Stethoscope Around Collar */}
          {t.isSide ? (
            <g>
              <path
                d="M -12 -24 C -4 -6, 10 12, 14 34"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={6}
                strokeLinecap="round"
              />
              <path
                d="M -12 -24 C -4 -6, 10 12, 14 34"
                fill="none"
                stroke="#38bdf8"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
              <circle
                cx={14}
                cy={38}
                r={7}
                fill="#cbd5e1"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
            </g>
          ) : (
            <g>
              {/* Stethoscope Rubber Tubing */}
              <path
                d="M -18 -24 C -24 6, -16 32, 0 36 C 16 32, 24 6, 18 -24"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={7.2}
                strokeLinecap="round"
              />
              <path
                d="M -18 -24 C -24 6, -16 32, 0 36 C 16 32, 24 6, 18 -24"
                fill="none"
                stroke="#334155"
                strokeWidth={3.4}
                strokeLinecap="round"
              />
              {/* Silver Earpieces at Collar */}
              <circle cx={-18} cy={-22} r={4} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2} />
              <circle cx={18} cy={-22} r={4} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2} />
              {/* Chestpiece Diaphragm */}
              <line x1={0} y1={36} x2={0} y2={52} stroke={OUTLINE} strokeWidth={4} />
              <circle
                cx={0}
                cy={56}
                r={8.5}
                fill="#cbd5e1"
                stroke={OUTLINE}
                strokeWidth={3}
              />
              <circle cx={0} cy={56} r={4} fill="#38bdf8" />
            </g>
          )}

          {/* Sly Wink Overlay (Scene 5) */}
          {wink && (
            <g transform={t.headTransform}>
              <g transform={t.isSide ? "translate(10, 2)" : undefined}>
                <ellipse cx={22} cy={-2} rx={12.5} ry={13.5} fill="#e5b895" />
                <path
                  d="M 11 -1 Q 22 -10 33 -1"
                  fill="none"
                  stroke={OUTLINE}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                {/* Re-stroke glasses lens cleanly over wink */}
                <circle
                  cx={22}
                  cy={-2}
                  r={16.5}
                  fill="rgba(226, 232, 240, 0.14)"
                  stroke="#475569"
                  strokeWidth={3.2}
                />
              </g>
            </g>
          )}

          {/* Held Doctor Props */}
          {umbrellaMode === "folded" && (
            <g
              transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y}) rotate(14)`}
            >
              <UmbrellaProp x={0} y={0} scale={0.96} mode="folded" />
            </g>
          )}
          {umbrellaMode === "open" && (
            <g
              transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y}) rotate(-4)`}
            >
              <UmbrellaProp x={0} y={-8} scale={1.15} mode="open" />
            </g>
          )}
          {prescriptionPad && (
            <g transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y})`}>
              <PrescriptionPadProp x={-4} y={6} scale={0.95} withPen={true} />
            </g>
          )}
          {medicineBottle && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y})`}>
              <MedicineBottleProp x={4} y={8} scale={0.92} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. SujonCharacter — সুজন (24yo dispensary & UP assistant)
// ---------------------------------------------------------------------------

export interface SujonCharacterProps extends Project9CharacterProps {
  bicycle?: boolean;
  medicineBottle?: boolean;
  plate?: boolean;
  pipeCarry?: boolean;
}

export const SujonCharacter: React.FC<SujonCharacterProps> = ({
  bicycle = false,
  medicineBottle = false,
  plate = false,
  pipeCarry = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 37;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.sujon;

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: "#0ea5e9",
    outfitAccent: "#0369a1",
    sleeveColor: "#38bdf8",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#1e293b",
    watch: true,
    pantsColor: "#1e293b",
    skinTone: "#e0ab82",
    skinShadow: "#c99067",
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />

      {/* Classic Village Bicycle Parked/Held Beside Sujon */}
      {bicycle && (
        <g transform={t.rootTransform}>
          <BicycleProp
            x={16}
            y={t.footShadowY}
            scale={0.95}
            showShadow={false}
          />
        </g>
      )}

      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Energetic Tousled Hair Forelock */}
          <g transform={t.headTransform}>
            <path
              d="M -10 -46 Q 6 -66 26 -42 Q 12 -46 2 -38 Z"
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </g>

          {/* Heavy Iron Pipe on Shoulder (Scene 5) */}
          {pipeCarry && <PipeCarryProp x={0} y={-24} scale={0.96} rot={-6} />}

          {/* Held Props */}
          {medicineBottle && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y})`}>
              <MedicineBottleProp x={4} y={6} scale={0.95} color="#15803d" />
            </g>
          )}
          {plate && (
            <g transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y})`}>
              <PlateProp x={-6} y={4} scale={0.92} items="muriPeyaju" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. NurbanuCharacter — নূরবানু (45yo distressed wife in patched cotton saree)
// ---------------------------------------------------------------------------

export interface NurbanuCharacterProps extends Project9CharacterProps {
  clayGhoti?: boolean;
}

export const NurbanuCharacter: React.FC<NurbanuCharacterProps> = ({
  clayGhoti = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 47;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.nurbanu;

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#94a3b8",
    outfitAccent: "#475569",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#cbd5e1",
    bindi: false,
    earrings: false,
    pantsColor: "#64748b",
    skinTone: "#deb08b",
    skinShadow: "#c8956e",
    hairStyle: "long",
    hairColor: "#334155",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Patched Saree Stitch Details (No heavy jewelry) */}
          {!t.isSide && (
            <g>
              <rect
                x={14}
                y={64}
                width={18}
                height={18}
                rx={2}
                fill="#64748b"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
              <path
                d="M 12 69 L 16 69 M 12 75 L 16 75 M 30 69 L 34 69 M 30 75 L 34 75"
                stroke="#f8fafc"
                strokeWidth={1.8}
              />
              <rect
                x={-28}
                y={104}
                width={16}
                height={14}
                rx={2}
                fill="#9f1239"
                opacity={0.55}
                stroke={OUTLINE}
                strokeWidth={2}
              />
            </g>
          )}
          {/* Hair Bun (`খোঁপা`) at Back */}
          <g transform={t.headTransform}>
            <circle
              cx={t.isSide ? -44 : 0}
              cy={t.isSide ? 16 : 24}
              r={14}
              fill="#334155"
              stroke={OUTLINE}
              strokeWidth={3.2}
              opacity={t.isSide ? 1 : 0}
            />
          </g>

          {clayGhoti && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y})`}>
              <ClayGhotiProp x={6} y={20} scale={0.92} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. RohmatCharacter — রহমত চাষী (neighboring farmer)
// ---------------------------------------------------------------------------

export interface RohmatCharacterProps extends Project9CharacterProps {
  headbandColor?: string;
}

export const RohmatCharacter: React.FC<RohmatCharacterProps> = ({
  headbandColor = "#f59e0b",
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 59;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.rohmat;

  const appearance = resolveCharacterAppearance("worker", {
    outfit: "kurta",
    outfitColor: "#a16207",
    outfitAccent: "#713f12",
    collarStyle: "embroideredKurta",
    belt: false,
    pantsColor: "#1e293b",
    skinTone: "#d4986e",
    skinShadow: "#bc8057",
    hairStyle: "short",
    hairColor: "#1e293b",
    mustache: false,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      <LungiOverlay
        t={t}
        baseColor="#365314"
        checkColor="#bef264"
        stripeColor="#fef3c7"
        barefoot={true}
        rolledUp={true}
        skinShadow="#bc8057"
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Farmer Cloth Headband (`মাথার গামছা`) */}
          <g transform={t.headTransform}>
            <path
              d="M -45 -22 Q 0 -32 45 -22 L 43 -10 Q 0 -18 -43 -10 Z"
              fill={headbandColor}
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <path
              d="M -45 -18 L -58 -24 L -54 -12 Z"
              fill={headbandColor}
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. VillagerCharacter — গ্রামবাসী / ইউনিয়ন পরিষদের কামলা (`variant?: 0 | 1 | 2`)
// ---------------------------------------------------------------------------

export interface VillagerCharacterProps extends Project9CharacterProps {
  variant?: 0 | 1 | 2;
  pipeCarry?: boolean;
}

export const VillagerCharacter: React.FC<VillagerCharacterProps> = ({
  variant = 0,
  pipeCarry = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 71 + variant * 13;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.villager;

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
        ? resolveCharacterAppearance("worker", {
            outfit: "shirt",
            outfitColor: "#15803d",
            outfitAccent: "#14532d",
            sleeveColor: "#16a34a",
            belt: false,
            pantsColor: "#334155",
          })
        : resolveCharacterAppearance("worker", {
            outfit: "kurta",
            outfitColor: "#0f766e",
            outfitAccent: "#fde68a",
            collarStyle: "embroideredKurta",
            vest: true,
            vestColor: "#334155",
            belt: false,
            pantsColor: "#0f172a",
          });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      {variant !== 2 && (
        <LungiOverlay
          t={t}
          baseColor={variant === 0 ? "#1e293b" : "#334155"}
          checkColor={variant === 0 ? "#fbbf24" : "#86efac"}
          stripeColor="#fef3c7"
          rolledUp={pipeCarry}
        />
      )}

      {pipeCarry && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <PipeCarryProp x={0} y={-24} scale={0.95} rot={-6} />
          </g>
        </g>
      )}
    </g>
  );
};
