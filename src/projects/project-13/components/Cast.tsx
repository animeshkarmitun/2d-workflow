import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CharacterRig,
  resolveCharacterAppearance,
  type CharacterAppearance,
  type CharacterExpression,
  type CharacterProps,
} from "../../../components/Characters";
import type { CharacterId } from "../storyData";

const OUTLINE = "#0f172a";

export const CHARACTER_BASE_SCALES: Record<CharacterId, number> = {
  akash: 1.02,
  nilufar: 0.96,
  guard: 1.04,
  dokandar: 0.98,
} as const;

/**
 * Returns the `y` prop to anchor a human character's feet cleanly on `groundY` (default 695,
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

/**
 * BhaluDog anchors its paws directly at local y=0, so `y` equals the ground line.
 * Standing height at scale=1 is ~112px (ears tip at -112), length ~142px.
 */
export const BHALU_DIMENSIONS = {
  pawBaselineOffsetY: 0,
  standingHeightAtScale1: 112,
  lengthAtScale1: 142,
  sitShoulderYAtScale1: -64,
  leapHugHeightAtScale1: 128,
} as const;

export interface Project13CharacterProps extends CharacterProps {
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
 * Mirrors CharacterRig's exact root/torso/head/wrist transforms so layered dress-up
 * (laptop bag, loosened tie, motorcycle helmet, wet hair/droplets, gamcha, handbag)
 * stays pixel-locked to `bodyLean`, `headTilt`, `flip`, `squashX/Y`, `walkPhase`, and `gesture`.
 */
function useRigTransforms(
  props: Project13CharacterProps,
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
          ? { x: -26, y: -96 }
          : gesture === "coverFace"
            ? { x: -16, y: -62 }
            : gesture === "hugLeft"
              ? { x: -88, y: -12 }
              : gesture === "reachLeft"
                ? { x: -82, y: -34 }
                : gesture === "holdHandLeft"
                  ? { x: -76, y: 18 }
                  : { x: -18, y: handY },
      rightWrist:
        gesture === "handsOnHead"
          ? { x: 26, y: -96 }
          : gesture === "coverFace"
            ? { x: 16, y: -62 }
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
  props: Project13CharacterProps,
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

function useSimpleBlink(offset = 0): boolean {
  const frame = useCurrentFrame();
  const cycle = (frame + offset) % 105;
  return cycle >= 99 && cycle <= 103;
}

// ---------------------------------------------------------------------------
// Shared Seated Facial Expression Helper (for Akash seatedCurb / Nilufar seatedBench)
// ---------------------------------------------------------------------------

const SeatedFace: React.FC<{
  expression: CharacterExpression;
  mouthOpen: number;
  isBlinking: boolean;
  lookX: number;
  lookY: number;
  bindi?: boolean;
  isCold?: boolean;
}> = ({
  expression,
  mouthOpen,
  isBlinking,
  lookX,
  lookY,
  bindi = false,
  isCold = false,
}) => {
  const browTilt =
    expression === "angry"
      ? 10
      : expression === "sad" ||
          expression === "crying" ||
          expression === "scared" ||
          expression === "ashamed"
        ? -9
        : expression === "relieved"
          ? -3
          : 0;
  const browLift =
    expression === "shocked" || expression === "scared"
      ? -6
      : expression === "sad"
        ? -2
        : 0;
  const eyeScaleY = isBlinking
    ? 0.12
    : expression === "ashamed"
      ? 0.72
      : expression === "shocked" || expression === "scared"
        ? 1.12
        : 1;

  return (
    <g>
      {bindi && <circle cx={0} cy={-24} r={3.6} fill="#dc2626" />}
      <path
        d={`M -34 ${-18 + browLift} Q -22 ${-24 + browLift + browTilt * 0.4} -10 ${-18 + browLift + browTilt * 0.55}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={4.2}
        strokeLinecap="round"
      />
      <path
        d={`M 10 ${-18 + browLift + browTilt * 0.55} Q 22 ${-24 + browLift + browTilt * 0.4} 34 ${-18 + browLift}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={4.2}
        strokeLinecap="round"
      />
      {[-22, 22].map((cx, i) => (
        <g key={i} transform={`translate(${cx}, -2) scale(1, ${eyeScaleY})`}>
          <ellipse
            cx={0}
            cy={0}
            rx={11.5}
            ry={13}
            fill="#ffffff"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          {!isBlinking && (
            <>
              <circle cx={lookX} cy={1 + lookY} r={5.4} fill="#0f172a" />
              <circle cx={lookX + 2.1} cy={lookY - 1.8} r={2} fill="#ffffff" />
            </>
          )}
        </g>
      ))}
      {mouthOpen > 0.15 ? (
        <g transform="translate(0, 27)">
          <ellipse
            cx={0}
            cy={0}
            rx={10.5}
            ry={3.5 + mouthOpen * 8}
            fill="#7f1d1d"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
        </g>
      ) : expression === "gentle" || expression === "relieved" ? (
        <path
          d="M -12 24 Q 0 33 12 24"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={3.6}
          strokeLinecap="round"
        />
      ) : expression === "sad" ||
        expression === "crying" ||
        expression === "ashamed" ? (
        <path
          d="M -11 31 Q 0 24 11 31"
          fill="none"
          stroke={isCold ? "#334155" : OUTLINE}
          strokeWidth={3.6}
          strokeLinecap="round"
        />
      ) : (
        <line
          x1={-10}
          y1={27}
          x2={10}
          y2={27}
          stroke={isCold ? "#3b82f6" : OUTLINE}
          strokeWidth={3.6}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 1. AkashCharacter — 26yo Dhaka Office Executive
// ---------------------------------------------------------------------------

export interface AkashCharacterProps extends Project13CharacterProps {
  /** Renders formal navy tie (Scenes 1–4) */
  hasTie?: boolean;
  /** Unbuttoned top collar & loosened crooked tie (Scene 3 dusk) */
  tieLoosened?: boolean;
  /** Crossbody laptop backpack / messenger bag (Scenes 1, 3) */
  hasLaptopBag?: boolean;
  /** Red & black commuter helmet with tinted open visor so eyes read clearly (Scenes 1, 2) */
  helmetOn?: boolean;
  /** Soaked darkened clothes, plastered wet forehead hair & dripping water droplets (Scenes 5–6) */
  isWet?: boolean;
  /** Seated on foreground sidewalk curb with legs dangling down (Scene 3) — `y` anchors seat bottom (`curbTopY`) */
  seatedCurb?: boolean;
  /** Seated riding the Hero Honda motorcycle (Scene 1) — `y` anchors ground baseline (`695`) */
  seatedBike?: boolean;
  /** Deep two-arm forward kneel embrace wrapping Bhalu (Scene 6) — `y` anchors `groundYFor("akash")` */
  kneelHugBoth?: boolean;
}

export const AkashCharacter: React.FC<AkashCharacterProps> = (props) => {
  const {
    hasTie = true,
    tieLoosened = false,
    hasLaptopBag = false,
    helmetOn = false,
    isWet = false,
    seatedCurb = false,
    seatedBike = false,
    kneelHugBoth = false,
    scale = 1,
    showShadow = true,
    ...rest
  } = props;

  const frame = useCurrentFrame();
  const isBlinking = useSimpleBlink(14);
  const effectiveScale = scale * CHARACTER_BASE_SCALES.akash;
  const rig = useRigTransforms(props, effectiveScale, 14);

  const shirtColor = isWet ? "#0369a1" : "#7dd3fc";
  const sleeveColor = isWet ? "#075985" : "#38bdf8";
  const pantsColor = isWet ? "#0f172a" : "#1e293b";
  const hairColor = isWet ? "#020617" : "#1e293b";

  // Dedicated Seated-on-Bike Riding Pose for Scene 1 (anchored at ground y=695, aligned to RedHeroHondaBike)
  if (seatedBike) {
    const {
      x = 0,
      y = 695,
      flip = false,
      flipX = false,
      expression = "neutral",
      mouthOpen = 0,
      headTilt = 0,
      lookX = 3,
      lookY = 0,
    } = props;
    const resolvedFlip = flipX || flip;
    const sx = resolvedFlip ? -effectiveScale : effectiveScale;
    const roadBob = Math.sin(frame * 0.45) * 1.4;
    const talkBob = -mouthOpen * 2.0;

    return (
      <g transform={`translate(${x}, ${y + roadBob}) scale(${sx}, ${effectiveScale})`}>
        {/* Far arm gripping left handlebar */}
        <path
          d="M -22 -148 L -4 -128 L 16 -125"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={19}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -22 -148 L -4 -128 L 16 -125"
          fill="none"
          stroke={isWet ? "#0c4a6e" : "#0284c7"}
          strokeWidth={12.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={17} cy={-125} r={8.5} fill="#bd8a66" stroke={OUTLINE} strokeWidth={3} />

        {/* Laptop backpack strapped behind riding torso */}
        {hasLaptopBag && (
          <g transform="translate(-54, -138) rotate(12)">
            <rect
              x={-16}
              y={-28}
              width={26}
              height={60}
              rx={8}
              fill="#334155"
              stroke={OUTLINE}
              strokeWidth={3.6}
            />
            <rect
              x={-16}
              y={-12}
              width={18}
              height={24}
              rx={4}
              fill="#1e293b"
              stroke={OUTLINE}
              strokeWidth={2.2}
            />
          </g>
        )}

        {/* Riding torso leaned slightly forward over fuel tank */}
        <g transform="translate(-34, -124) rotate(14)">
          <path
            d="M -24 -36 C -26 -44, 26 -44, 24 -36 L 26 40 C 26 48, -26 48, -26 40 Z"
            fill={shirtColor}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          {hasTie && (
            <polygon
              points="4,-34 12,-34 14,16 8,28 2,16"
              fill="#1e3a8a"
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
          )}
          <line x1={-6} y1={-34} x2={-14} y2={32} stroke="#0f172a" strokeWidth={5.5} />
        </g>

        {/* Bent riding leg resting cleanly on footrest */}
        <path
          d="M -40 -86 L -4 -68 L -14 -34"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={28}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -40 -86 L -4 -68 L -14 -34"
          fill="none"
          stroke={pantsColor}
          strokeWidth={20}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx={-10} cy={-31} rx={15} ry={7.5} fill="#0f172a" stroke={OUTLINE} strokeWidth={2.8} />

        {/* Near arm gripping handlebar */}
        <path
          d="M -26 -146 L -6 -124 L 14 -124"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={21}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -26 -146 L -6 -124 L 14 -124"
          fill="none"
          stroke={sleeveColor}
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={15} cy={-124} r={9} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.2} />

        {/* Neck & Head + Commuter Helmet */}
        <rect x={-30} y={-178} width={20} height={22} rx={6} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.4} />
        <g transform={`translate(-18, ${-210 + talkBob}) rotate(${headTilt + mouthOpen * 1.8})`}>
          <circle cx={0} cy={0} r={43} fill="#e4b48f" stroke={OUTLINE} strokeWidth={4.4} />
          <path
            d="M 12 -40 A 42 42 0 0 1 12 40 A 32 41 0 0 0 12 -40 Z"
            fill="rgba(15, 23, 42, 0.11)"
          />
          <SeatedFace
            expression={expression}
            mouthOpen={mouthOpen}
            isBlinking={isBlinking}
            lookX={lookX}
            lookY={lookY}
          />
          {helmetOn && (
            <g>
              <path
                d="M -48 6 C -51 -38, -22 -60, 4 -58 C 30 -58, 50 -36, 48 6 L 34 2 C 26 -18, 12 -24, -4 -24 C -24 -24, -36 -14, -48 6 Z"
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              <path
                d="M -30 -36 Q 0 -52 30 -36"
                fill="none"
                stroke="#fca5a5"
                strokeWidth={4}
                strokeLinecap="round"
                opacity={0.75}
              />
              <path
                d="M -44 -20 Q 0 -30 44 -20 L 40 -7 Q 0 -17 -40 -7 Z"
                fill="rgba(186, 230, 253, 0.34)"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
              <path d="M -42 10 L -30 38 L -12 44" fill="none" stroke="#1e293b" strokeWidth={4.5} strokeLinecap="round" />
              <path d="M 42 10 L 30 38 L 12 44" fill="none" stroke="#1e293b" strokeWidth={4.5} strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
    );
  }

  // Dedicated Low Two-Arm Embrace Pose for Scene 6 (anchored at groundYFor("akash"), burying face in Bhalu's fur)
  if (kneelHugBoth) {
    const {
      x = 820,
      y = groundYFor("akash"),
      flip = false,
      flipX = false,
      expression = "relieved",
      mouthOpen = 0,
      tears = true,
      headTilt = 14,
      lookX = 2,
      lookY = 2,
    } = props;
    const resolvedFlip = flipX || flip;
    const sx = resolvedFlip ? -effectiveScale : effectiveScale;
    const breathY = Math.sin(frame * 0.11 + 14) * 1.8;
    const hugSqueeze = Math.sin(frame * 0.16) * 1.5;

    return (
      <g transform={`translate(${x}, ${y}) scale(${sx}, ${effectiveScale})`}>
        {showShadow && (
          <ellipse cx={28} cy={182} rx={72} ry={13} fill="rgba(2, 6, 23, 0.36)" />
        )}
        {/* Kneeling legs anchored cleanly on wet pavement */}
        <path
          d="M -24 176 L 14 176 L 16 142 L -18 142 Z"
          fill={pantsColor}
          stroke={OUTLINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <ellipse cx={-28} cy={176} rx={14} ry={7} fill="#0f172a" stroke={OUTLINE} strokeWidth={2.5} />

        {/* Far Left Arm reaching around behind/over Bhalu's shoulder */}
        <path
          d={`M 24 ${88 + breathY} L 68 ${82 + hugSqueeze} L 92 ${108 + hugSqueeze}`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={22}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M 24 ${88 + breathY} L 68 ${82 + hugSqueeze} L 92 ${108 + hugSqueeze}`}
          fill="none"
          stroke="#0c4a6e"
          strokeWidth={14.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={93} cy={110 + hugSqueeze} r={9} fill="#bd8a66" stroke={OUTLINE} strokeWidth={3} />

        {/* Deeply leaned torso */}
        <g transform={`translate(12, ${114 + breathY}) rotate(26)`}>
          <path
            d="M -34 -36 C -38 -44, 38 -44, 34 -36 L 38 42 C 38 50, -38 50, -38 42 Z"
            fill={shirtColor}
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          {tieLoosened && (
            <polygon
              points="0,-32 6,-32 8,16 2,26 -4,16"
              fill="#1e3a8a"
              stroke={OUTLINE}
              strokeWidth={2.3}
            />
          )}
        </g>

        {/* Lowered Head tucked right into Bhalu's neck/shoulder fur */}
        <g transform={`translate(56, ${74 + breathY}) rotate(${headTilt})`}>
          <circle cx={0} cy={0} r={43} fill="#d4a37f" stroke={OUTLINE} strokeWidth={4.4} />
          <path
            d="M -44 -8 C -46 -46, -14 -60, 4 -54 C 26 -58, 48 -38, 44 -8 C 32 -26, 10 -30, -8 -26 C -24 -22, -36 -16, -44 -8 Z"
            fill={hairColor}
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* Plastered wet hair strands */}
          <path
            d="M -22 -28 C -18 -12, -12 -10, -14 -22 M 0 -30 C 2 -10, 10 -10, 8 -24"
            fill="none"
            stroke="#020617"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <SeatedFace
            expression={expression}
            mouthOpen={mouthOpen}
            isBlinking={isBlinking}
            lookX={lookX}
            lookY={lookY}
            isCold={isWet}
          />
          {tears && (
            <g fill="#7dd3fc" opacity={0.9}>
              <path d="M -22 12 Q -28 28 -22 38 Q -16 28 -22 12 Z" />
              <path d="M 22 12 Q 16 28 22 38 Q 28 28 22 12 Z" />
            </g>
          )}
        </g>

        {/* Near Right Arm wrapping snugly across Bhalu's ribcage/chest */}
        <path
          d={`M 14 ${106 + breathY} L 54 ${134 - hugSqueeze} L 88 ${126 - hugSqueeze}`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={23}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M 14 ${106 + breathY} L 54 ${134 - hugSqueeze} L 88 ${126 - hugSqueeze}`}
          fill="none"
          stroke={sleeveColor}
          strokeWidth={15.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={90} cy={125 - hugSqueeze} r={9.5} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.2} />
      </g>
    );
  }

  // Dedicated Seated-on-Curb Pose for Scene 3 (legs dangling naturally over curb edge)
  if (seatedCurb) {
    const {
      x = 960,
      y = 660,
      flip = false,
      flipX = false,
      expression = "gentle",
      gesture = "idle",
      mouthOpen = 0,
      tears = false,
      tremble = false,
      headTilt = 0,
      bodyLean = 0,
      lookX = 0,
      lookY = 0,
    } = props;
    const resolvedFlip = flipX || flip;
    const sx = resolvedFlip ? -effectiveScale : effectiveScale;
    const breathY = Math.sin(frame * 0.09 + 14) * 1.4;
    const talkBob = -mouthOpen * 2.5;
    const shakeX = tremble ? Math.sin(frame * 1.9) * 2.5 : 0;

    // Arm positions for curb sitting (two well-separated arms)
    const reachDog = gesture === "comfortReach" || gesture === "holdHandRight";
    const reachLeftDog = gesture === "reachLeft" || gesture === "holdHandLeft";

    return (
      <g
        transform={`translate(${x + shakeX}, ${y}) scale(${sx}, ${effectiveScale})`}
      >
        {showShadow && (
          <ellipse cx={0} cy={4} rx={58} ry={11} fill="rgba(2, 6, 23, 0.36)" />
        )}
        {/* Dangling legs over curb edge (curbTop = local y=0) */}
        <g>
          {/* Seated thighs */}
          <rect
            x={-34}
            y={-20}
            width={30}
            height={30}
            rx={10}
            fill={pantsColor}
            stroke={OUTLINE}
            strokeWidth={4}
          />
          <rect
            x={4}
            y={-20}
            width={30}
            height={30}
            rx={10}
            fill={pantsColor}
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* Hanging shins */}
          <rect
            x={-32}
            y={2}
            width={22}
            height={66}
            rx={9}
            fill={pantsColor}
            stroke={OUTLINE}
            strokeWidth={4}
          />
          <rect
            x={10}
            y={2}
            width={22}
            height={66}
            rx={9}
            fill={pantsColor}
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {/* Black office shoes */}
          <ellipse
            cx={-20}
            cy={70}
            rx={16}
            ry={7.5}
            fill="#0f172a"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
          <ellipse
            cx={22}
            cy={70}
            rx={16}
            ry={7.5}
            fill="#0f172a"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
        </g>

        {/* Laptop bag resting on curb next to Akash if hasLaptopBag */}
        {hasLaptopBag && (
          <g transform="translate(-68, -44)">
            <ellipse cx={0} cy={44} rx={28} ry={6} fill="rgba(2, 6, 23, 0.32)" />
            <rect
              x={-22}
              y={-6}
              width={44}
              height={48}
              rx={7}
              fill="#334155"
              stroke={OUTLINE}
              strokeWidth={3.6}
            />
            <rect
              x={-22}
              y={-6}
              width={44}
              height={18}
              rx={6}
              fill="#1e293b"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <rect x={-5} y={10} width={10} height={8} rx={2} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2} />
          </g>
        )}

        {/* Seated Torso */}
        <g transform={`translate(0, ${-92 + breathY}) rotate(${4 + bodyLean})`}>
          <path
            d="M -36 -18 C -40 -26, 40 -26, 36 -18 L 42 78 C 42 86, -42 86, -42 78 Z"
            fill={shirtColor}
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          <path
            d="M 20 -20 L 36 -18 L 42 78 L 24 80 Z"
            fill="rgba(15, 23, 42, 0.14)"
          />
          {/* Button line */}
          <line x1={0} y1={-4} x2={0} y2={72} stroke={OUTLINE} strokeWidth={2.4} opacity={0.5} />
          {[12, 32, 52].map((by) => (
            <circle key={by} cx={0} cy={by} r={2.4} fill="#f8fafc" stroke={OUTLINE} strokeWidth={1.3} />
          ))}
          {/* Belt */}
          <rect x={-40} y={68} width={80} height={11} rx={3} fill="#0f172a" stroke={OUTLINE} strokeWidth={2.5} />
          <rect x={-8} y={67} width={16} height={13} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />

          {/* Collar & Tie (tight or loosened) */}
          {hasTie && !tieLoosened ? (
            <g>
              <polygon points="-14,-22 0,-4 14,-22" fill="#ffffff" stroke={OUTLINE} strokeWidth={2.8} />
              <polygon points="-5,-6 5,-6 8,40 0,54 -8,40" fill="#1e3a8a" stroke={OUTLINE} strokeWidth={2.5} />
            </g>
          ) : (
            <g>
              {/* Open collar + optional loosened crooked tie */}
              <polygon points="-15,-22 -2,-6 -10,0" fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.4} />
              <polygon points="15,-22 2,-6 10,0" fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.4} />
              {tieLoosened && (
                <g transform="translate(2, 2) rotate(-11)">
                  <polygon
                    points="-4,-8 4,-8 7,42 0,55 -7,42"
                    fill="#1e3a8a"
                    stroke={OUTLINE}
                    strokeWidth={2.5}
                  />
                </g>
              )}
            </g>
          )}

          {/* Left Arm */}
          <path
            d={
              reachLeftDog
                ? `M -36 -10 L -58 26 L -74 52`
                : `M -36 -10 L -46 34 L -26 68`
            }
            fill="none"
            stroke={OUTLINE}
            strokeWidth={23}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={
              reachLeftDog
                ? `M -36 -10 L -58 26 L -74 52`
                : `M -36 -10 L -46 34 L -26 68`
            }
            fill="none"
            stroke={sleeveColor}
            strokeWidth={15.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx={reachLeftDog ? -74 : -26}
            cy={reachLeftDog ? 52 : 68}
            r={9.5}
            fill="#cf9b74"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />

          {/* Right Arm + Wrist Watch */}
          <path
            d={
              reachDog
                ? `M 36 -10 L 58 26 L 76 50`
                : `M 36 -10 L 46 34 L 26 68`
            }
            fill="none"
            stroke={OUTLINE}
            strokeWidth={23}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={
              reachDog
                ? `M 36 -10 L 58 26 L 76 50`
                : `M 36 -10 L 46 34 L 26 68`
            }
            fill="none"
            stroke={sleeveColor}
            strokeWidth={15.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx={reachDog ? 76 : 26}
            cy={reachDog ? 50 : 68}
            r={9.5}
            fill="#cf9b74"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />

          {/* Neck & Head */}
          <rect x={-12} y={-40} width={24} height={26} rx={6} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.6} />
          <g transform={`translate(0, ${-74 + talkBob}) rotate(${headTilt + mouthOpen * 2})`}>
            <circle cx={-46} cy={4} r={9.5} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.6} />
            <circle cx={46} cy={4} r={9.5} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.6} />
            <circle cx={0} cy={0} r={46} fill="#e4b48f" stroke={OUTLINE} strokeWidth={4.5} />
            <path
              d="M 14 -42 A 45 45 0 0 1 14 42 A 34 44 0 0 0 14 -42 Z"
              fill="rgba(15, 23, 42, 0.11)"
            />
            <path
              d="M -47 -8 C -49 -48, -15 -63, 4 -57 C 27 -61, 51 -41, 47 -8 C 35 -28, 12 -32, -8 -28 C -25 -24, -39 -18, -47 -8 Z"
              fill={hairColor}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <SeatedFace
              expression={expression}
              mouthOpen={mouthOpen}
              isBlinking={isBlinking}
              lookX={lookX}
              lookY={lookY}
              isCold={isWet}
            />
            {tears && (
              <g fill="#7dd3fc" opacity={0.88}>
                <path d="M -24 12 Q -30 28 -24 38 Q -18 28 -24 12 Z" />
                <path d="M 24 12 Q 18 28 24 38 Q 30 28 24 12 Z" />
              </g>
            )}
          </g>
        </g>
      </g>
    );
  }

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: shirtColor,
    outfitAccent: hasTie && !tieLoosened ? "#1e3a8a" : isWet ? "#0c4a6e" : "#0284c7",
    sleeveColor,
    collarStyle: hasTie && !tieLoosened ? "collarTie" : "buttonShirt",
    belt: true,
    beltColor: "#0f172a",
    watch: true,
    pantsColor,
    hairStyle: "short",
    hairColor,
    skinTone: isWet ? "#d4a37f" : "#e4b48f",
    skinShadow: isWet ? "#bd8a66" : "#cf9b74",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 14, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={props.x ?? 0}
          cy={(props.y ?? 0) + 182 * effectiveScale}
          rx={52 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      {/* Base CharacterRig */}
      <CharacterRig {...rigProps} />

      {/* Synced Layered Overlays */}
      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Loosened crooked tie (Scene 3) */}
          {tieLoosened && !rig.isSide && (
            <g transform="translate(2, -16) rotate(-11)">
              <polygon
                points="-4,4 4,4 7,52 0,66 -7,52"
                fill="#1e3a8a"
                stroke={OUTLINE}
                strokeWidth={2.6}
              />
              <polygon
                points="-5,-4 5,-4 4,5 -4,5"
                fill="#172554"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
            </g>
          )}

          {/* Crossbody Laptop Backpack / Messenger Bag */}
          {hasLaptopBag && (
            <g>
              {rig.isSide ? (
                <g>
                  <rect
                    x={-36}
                    y={-12}
                    width={22}
                    height={68}
                    rx={7}
                    fill="#334155"
                    stroke={OUTLINE}
                    strokeWidth={3.6}
                  />
                  <rect
                    x={-36}
                    y={4}
                    width={14}
                    height={26}
                    rx={3}
                    fill="#1e293b"
                    stroke={OUTLINE}
                    strokeWidth={2.2}
                  />
                  <line x1={-16} y1={-10} x2={12} y2={20} stroke="#0f172a" strokeWidth={6} />
                </g>
              ) : (
                <g>
                  {/* Diagonal shoulder strap */}
                  <path
                    d="M -32 -20 L 34 74"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth={8.5}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -32 -20 L 34 74"
                    fill="none"
                    stroke="#475569"
                    strokeWidth={4.5}
                    strokeLinecap="round"
                  />
                  {/* Bag resting at hip */}
                  <rect
                    x={26}
                    y={46}
                    width={32}
                    height={46}
                    rx={6}
                    fill="#334155"
                    stroke={OUTLINE}
                    strokeWidth={3.5}
                  />
                  <rect
                    x={28}
                    y={52}
                    width={28}
                    height={14}
                    rx={3}
                    fill="#1e293b"
                    stroke={OUTLINE}
                    strokeWidth={2}
                  />
                </g>
              )}
            </g>
          )}

          {/* Wet Coat Drip Highlights on Shoulders */}
          {isWet && (
            <g fill="#7dd3fc" opacity={0.82}>
              {[-34, 34].map((sx, idx) => {
                const dropCycle = ((frame * 2.2 + idx * 14) % 36) / 36;
                return (
                  <path
                    key={idx}
                    d={`M ${sx} ${-4 + dropCycle * 42} Q ${sx - 4} ${4 + dropCycle * 42} ${sx} ${9 + dropCycle * 42} Q ${sx + 4} ${4 + dropCycle * 42} ${sx} ${-4 + dropCycle * 42} Z`}
                  />
                );
              })}
            </g>
          )}

          {/* Head-Synced Overlays: Motorcycle Helmet OR Wet Plastered Hair */}
          <g transform={rig.headTransform}>
            {helmetOn && (
              <g>
                {rig.isSide ? (
                  <g>
                    {/* Commuter Red & Black Open-Face/Raised-Visor Helmet (Side) */}
                    <path
                      d="M -52 6 C -54 -44, -6 -58, 36 -42 C 50 -36, 52 -16, 44 -14 L -8 -16 C -20 4, -22 30, -14 48 L -38 46 C -50 38, -52 20, -52 6 Z"
                      fill="#dc2626"
                      stroke={OUTLINE}
                      strokeWidth={4}
                      strokeLinejoin="round"
                    />
                    {/* Black center racing stripe */}
                    <path
                      d="M -42 -26 C -16 -46, 20 -46, 38 -30 L 34 -20 C 12 -32, -14 -32, -34 -18 Z"
                      fill="#1e293b"
                      stroke={OUTLINE}
                      strokeWidth={2.4}
                    />
                    {/* Raised tinted visor shield so face & eyes stay clearly visible */}
                    <path
                      d="M 10 -24 C 34 -24, 52 -12, 52 8 L 28 10 C 28 -4, 18 -14, 6 -16 Z"
                      fill="rgba(186, 230, 253, 0.28)"
                      stroke={OUTLINE}
                      strokeWidth={2.6}
                    />
                    {/* Chin strap */}
                    <path d="M -18 28 L 2 48 L 14 44" fill="none" stroke="#1e293b" strokeWidth={4.5} strokeLinecap="round" />
                  </g>
                ) : (
                  <g>
                    {/* Commuter Red & Black Helmet (Front) */}
                    <path
                      d="M -53 10 C -55 -48, -22 -64, 0 -64 C 22 -64, 55 -48, 53 10 L 45 14 C 42 -18, 28 -28, 0 -28 C -28 -28, -42 -18, -45 14 Z"
                      fill="#dc2626"
                      stroke={OUTLINE}
                      strokeWidth={4}
                      strokeLinejoin="round"
                    />
                    {/* Center racing stripe */}
                    <rect
                      x={-8}
                      y={-62}
                      width={16}
                      height={32}
                      rx={4}
                      fill="#1e293b"
                      stroke={OUTLINE}
                      strokeWidth={2.4}
                    />
                    {/* Glossy highlight */}
                    <path
                      d="M -34 -38 Q -22 -50 -14 -48"
                      fill="none"
                      stroke="#fca5a5"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      opacity={0.75}
                    />
                    {/* Clear/tinted flipped-up visor rim above eyes so expressions read 100% */}
                    <path
                      d="M -46 -22 Q 0 -32 46 -22 L 42 -8 Q 0 -18 -42 -8 Z"
                      fill="rgba(186, 230, 253, 0.34)"
                      stroke={OUTLINE}
                      strokeWidth={2.6}
                    />
                    {/* Cheek pads & chin strap */}
                    <path d="M -44 12 L -32 42 L -14 48" fill="none" stroke="#1e293b" strokeWidth={5} strokeLinecap="round" />
                    <path d="M 44 12 L 32 42 L 14 48" fill="none" stroke="#1e293b" strokeWidth={5} strokeLinecap="round" />
                  </g>
                )}
              </g>
            )}

            {/* Plastered Wet Forehead Hair Strands + Drip (Scenes 5–6) */}
            {isWet && !helmetOn && (
              <g>
                <path
                  d="M -26 -30 C -22 -14, -14 -12, -16 -24 M -4 -32 C -2 -12, 6 -10, 4 -26 M 18 -30 C 20 -14, 28 -14, 24 -26"
                  fill="none"
                  stroke="#020617"
                  strokeWidth={4.2}
                  strokeLinecap="round"
                />
                {/* Dripping water bead from chin */}
                <path
                  d={`M -6 ${46 + ((frame * 1.8) % 24)} Q -9 ${54 + ((frame * 1.8) % 24)} -6 ${58 + ((frame * 1.8) % 24)} Q -3 ${54 + ((frame * 1.8) % 24)} -6 ${46 + ((frame * 1.8) % 24)} Z`}
                  fill="#7dd3fc"
                  opacity={0.85}
                />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. NilufarCharacter — 24yo Middle-Class Dhaka Woman
// ---------------------------------------------------------------------------

export interface NilufarCharacterProps extends Project13CharacterProps {
  /** Leather shoulder handbag (used when walking away in Scene 4) */
  hasHandbag?: boolean;
  /** Seated coldly on Dhanmondi Lake stone bench (Scene 4) — `y` anchors bench seat top */
  seatedBench?: boolean;
}

export const NilufarCharacter: React.FC<NilufarCharacterProps> = (props) => {
  const {
    hasHandbag = false,
    seatedBench = false,
    scale = 1,
    showShadow = true,
    ...rest
  } = props;

  const frame = useCurrentFrame();
  const isBlinking = useSimpleBlink(39);
  const effectiveScale = scale * CHARACTER_BASE_SCALES.nilufar;
  const rig = useRigTransforms(props, effectiveScale, 39);

  if (seatedBench) {
    const {
      x = 1120,
      y = 635,
      flip = false,
      flipX = false,
      expression = "sad",
      mouthOpen = 0,
      tears = false,
      headTilt = 0,
      lookX = -2,
      lookY = 1,
    } = props;
    const resolvedFlip = flipX || flip;
    const sx = resolvedFlip ? -effectiveScale : effectiveScale;
    const breathY = Math.sin(frame * 0.08 + 39) * 1.2;
    const talkBob = -mouthOpen * 2.4;

    return (
      <g transform={`translate(${x}, ${y}) scale(${sx}, ${effectiveScale})`}>
        {/* Draped Saree Lower Skirt */}
        <path
          d="M -38 -18 L 36 -18 L 44 58 L -34 58 Z"
          fill="#9d174d"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <line x1={-32} y1={50} x2={42} y2={50} stroke="#fbcfe8" strokeWidth={6} />
        <ellipse cx={-16} cy={62} rx={14} ry={6.5} fill="#0f172a" />
        <ellipse cx={18} cy={62} rx={14} ry={6.5} fill="#0f172a" />

        {/* Handbag sitting next to her on bench */}
        {hasHandbag && (
          <g transform="translate(56, -12)">
            <path d="M -12 -14 Q 0 -30 12 -14" fill="none" stroke="#451a03" strokeWidth={4} />
            <rect x={-20} y={-14} width={40} height={30} rx={6} fill="#78350f" stroke={OUTLINE} strokeWidth={3.4} />
            <rect x={-5} y={-4} width={10} height={7} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
          </g>
        )}

        {/* Seated Torso */}
        <g transform={`translate(0, ${-88 + breathY})`}>
          <path
            d="M -35 -18 C -39 -26, 39 -26, 35 -18 L 40 72 C 40 80, -40 80, -40 72 Z"
            fill="#9d174d"
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          {/* Saree pallu diagonal */}
          <path
            d="M -34 -18 L 38 74 L 24 80 L -38 -4 Z"
            fill="#fbcfe8"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Left & Right folded/composed arms */}
          <path
            d="M -35 -10 L -44 30 L -16 56"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -35 -10 L -44 30 L -16 56"
            fill="none"
            stroke="#9d174d"
            strokeWidth={14.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={-16} cy={56} r={9} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.2} />

          <path
            d="M 35 -10 L 44 30 L 16 56"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 35 -10 L 44 30 L 16 56"
            fill="none"
            stroke="#9d174d"
            strokeWidth={14.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={16} cy={56} r={9} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.2} />

          {/* Neck & Head */}
          <rect x={-11} y={-38} width={22} height={24} rx={6} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.6} />
          <g transform={`translate(0, ${-72 + talkBob}) rotate(${headTilt})`}>
            <path
              d="M -50 -10 C -56 28, -54 82, -44 108 L 44 108 C 54 82, 56 28, 50 -10 Z"
              fill="#1e293b"
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <circle cx={-45} cy={4} r={9} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.5} />
            <circle cx={45} cy={4} r={9} fill="#cf9b74" stroke={OUTLINE} strokeWidth={3.5} />
            <circle cx={-46} cy={16} r={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
            <circle cx={46} cy={16} r={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
            <circle cx={0} cy={0} r={45} fill="#e5b895" stroke={OUTLINE} strokeWidth={4.5} />
            <path
              d="M -46 -4 C -46 -46, -14 -56, 0 -50 C 14 -56, 46 -46, 46 -4 C 28 -24, 12 -28, 0 -18 C -12 -28, -28 -24, -46 -4 Z"
              fill="#1e293b"
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <SeatedFace
              expression={expression}
              mouthOpen={mouthOpen}
              isBlinking={isBlinking}
              lookX={lookX}
              lookY={lookY}
              bindi={true}
            />
            {tears && (
              <g fill="#7dd3fc" opacity={0.88}>
                <path d="M -23 12 Q -29 28 -23 38 Q -17 28 -23 12 Z" />
                <path d="M 23 12 Q 17 28 23 38 Q 29 28 23 12 Z" />
              </g>
            )}
          </g>
        </g>
      </g>
    );
  }

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#9d174d",
    outfitAccent: "#fbcfe8",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#f472b6",
    bindi: true,
    earrings: true,
    pantsColor: "#9d174d",
    skinTone: "#e5b895",
    skinShadow: "#cf9b74",
    hairStyle: "long",
    hairColor: "#1e293b",
  });

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={props.x ?? 0}
          cy={(props.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.26)"
        />
      )}
      <CharacterRig {...forwardRigProps(rest, effectiveScale, 39, appearance)} />
      {hasHandbag && (
        <g transform={rig.rootTransform}>
          <g transform={rig.bodyTransform}>
            <g transform={rig.isSide ? "translate(22, 54)" : "translate(46, 56)"}>
              <path d="M -12 -42 Q 0 -64 12 -42" fill="none" stroke="#451a03" strokeWidth={4.5} />
              <rect
                x={-20}
                y={-42}
                width={40}
                height={34}
                rx={6}
                fill="#78350f"
                stroke={OUTLINE}
                strokeWidth={3.6}
              />
              <rect x={-5} y={-28} width={10} height={8} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
            </g>
          </g>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. GuardCharacter — Darowan Chacha (Warm Security Guard)
// ---------------------------------------------------------------------------

export const GuardCharacter: React.FC<Project13CharacterProps> = (props) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.guard;
  const rig = useRigTransforms(props, effectiveScale, 67);
  const appearance = resolveCharacterAppearance("securityGuard", {
    outfitColor: "#b45309",
    outfitAccent: "#1e3a8a",
    sleeveColor: "#d97706",
    pantsColor: "#1e293b",
    badge: true,
    badgeColor: "#facc15",
    belt: true,
    beltColor: "#0f172a",
    hat: "cap",
    hatColor: "#1e3a8a",
    mustache: true,
    hairColor: "#64748b",
  });

  return (
    <g>
      {props.showShadow !== false && !rig.isKneel && (
        <ellipse
          cx={props.x ?? 0}
          cy={(props.y ?? 0) + 182 * effectiveScale}
          rx={52 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}
      <CharacterRig {...forwardRigProps(props, effectiveScale, 67, appearance)} />
      {/* Whistle lanyard on chest */}
      {!rig.isSide && (
        <g transform={rig.rootTransform}>
          <g transform={rig.bodyTransform}>
            <path
              d="M 10 -18 Q 22 4 20 22"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth={2.5}
              strokeDasharray="3 2"
            />
            <rect x={16} y={20} width={8} height={6} rx={2} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.6} />
          </g>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. DokandarCharacter — Friendly Dhaka Tong Tea-Stall Keeper
// ---------------------------------------------------------------------------

export const DokandarCharacter: React.FC<Project13CharacterProps> = (props) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.dokandar;
  const rig = useRigTransforms(props, effectiveScale, 89);
  const appearance = resolveCharacterAppearance("worker", {
    outfit: "shirt",
    outfitColor: "#eab308",
    outfitAccent: "#854d0e",
    sleeveColor: "#ca8a04",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#451a03",
    pantsColor: "#334155",
    hairColor: "#1e293b",
  });

  return (
    <g>
      {props.showShadow !== false && !rig.isKneel && (
        <ellipse
          cx={props.x ?? 0}
          cy={(props.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.27)"
        />
      )}
      <CharacterRig {...forwardRigProps(props, effectiveScale, 89, appearance)} />
      {/* Signature Red-and-White Checkered Gamcha draped over shoulder */}
      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {rig.isSide ? (
            <path
              d="M -18 -20 L 2 -20 L 8 46 L -14 48 Z"
              fill="#dc2626"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />
          ) : (
            <g>
              <path
                d="M -35 -20 C -26 -14, -18 12, -20 48 L -38 46 C -42 16, -42 -8, -35 -20 Z"
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              {[-10, 4, 18, 32].map((gy) => (
                <line
                  key={gy}
                  x1={-37}
                  y1={gy}
                  x2={-21}
                  y2={gy + 2}
                  stroke="#fef2f2"
                  strokeWidth={2.4}
                  opacity={0.85}
                />
              ))}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. HERO ARTICULATED CEL-SHADED DOG RIG: BhaluDog
// ---------------------------------------------------------------------------

export type BhaluPose =
  | "stand"
  | "bark"
  | "crouch"
  | "sit"
  | "leapHug"
  | "chinOnKnee"
  | "lick"
  | "lickCheek"
  | "run"
  | "carryBread"
  | "walk"
  | "eat";

export type BhaluMood =
  | "fierce"
  | "scared"
  | "alert"
  | "sad"
  | "gentle"
  | "happy"
  | "panting";

export interface BhaluDogProps {
  x: number;
  y: number;
  scale?: number;
  /** 1 = facing right, -1 = facing left */
  direction?: 1 | -1;
  pose?: BhaluPose;
  mood?: BhaluMood;
  /** Shows visible rib lines & gaunt waist (Scenes 1–2 before regular feeding) */
  isThin?: boolean;
  /** Darkened wet coat, flattened ears & dripping rain droplets (Scenes 5–6) */
  isWet?: boolean;
  /** Tail wag speed multiplier (default derived from mood) */
  wagSpeed?: number;
  /** Additional head tilt in degrees */
  headTilt?: number;
  /** Ground contact shadow beneath paws (defaults to true) */
  showShadow?: boolean;
}

/**
 * Soulful, articulated cel-shaded desi street dog hero rig ("ভালু").
 * Anchored at paw ground line (local y = 0). Features Bhalu's signature round
 * bear-like floppy ears, blinking expressive eyes, wagging tail, wet/thin states,
 * and dedicated poses (`leapHug`, `chinOnKnee`, `carryBread`, `lick`, `bark`, etc.).
 */
export const BhaluDog: React.FC<BhaluDogProps> = ({
  x,
  y,
  scale = 1,
  direction = 1,
  pose = "stand",
  mood = "gentle",
  isThin = false,
  isWet = false,
  wagSpeed,
  headTilt = 0,
  showShadow = true,
}) => {
  const frame = useCurrentFrame();
  const isBlinking = useSimpleBlink(27);

  // Coat colors shift noticeably when soaked in rain (Scenes 5–6)
  const coatPrimary = isWet ? "#7c2d12" : "#c2410c";
  const coatShade = isWet ? "#5c1d0c" : "#9a3412";
  const creamAccent = isWet ? "#d6b48e" : "#fed7aa";
  const earDarkTip = isWet ? "#431407" : "#7c2d12";

  // Dynamic wag speed & tail base angle from mood
  const resolvedWagSpeed =
    wagSpeed ??
    (mood === "happy" || mood === "panting"
      ? 0.48
      : mood === "gentle"
        ? 0.26
        : mood === "alert"
          ? 0.14
          : 0.06);

  const tailBaseAngle =
    mood === "fierce" || pose === "bark"
      ? -48
      : mood === "scared" || mood === "sad"
        ? 44
        : mood === "happy" || mood === "panting"
          ? -32
          : -16;
  const tailWagDeg =
    mood === "scared" && pose !== "sit"
      ? Math.sin(frame * 0.25) * 4
      : Math.sin(frame * resolvedWagSpeed) *
        (mood === "happy" || mood === "panting" ? 26 : 14);

  // Signature round bear-like floppy ear rotation
  const earAngle =
    (isWet ? 24 : 0) +
    (mood === "sad" || mood === "scared"
      ? 22
      : mood === "fierce" || pose === "bark"
        ? -18
        : mood === "happy" || mood === "alert"
          ? -8
          : 6) +
    Math.sin(frame * 0.14) * 2.5;

  // Breathing & pose bounce
  const breath = Math.sin(frame * 0.12) * 1.6;
  const walkCycle =
    pose === "run"
      ? frame * 0.52
      : pose === "walk" || pose === "carryBread"
        ? frame * 0.28
        : 0;
  const strideFront = walkCycle ? Math.sin(walkCycle) * 24 : 0;
  const strideBack = walkCycle ? Math.sin(walkCycle + Math.PI) * 24 : 0;
  const runBounce = pose === "run" ? Math.abs(Math.cos(walkCycle)) * 7 : 0;

  // Head & body posture per pose
  const isSeated =
    pose === "sit" || pose === "chinOnKnee" || (pose === "lick" && mood !== "fierce");
  const isLeap = pose === "leapHug";
  const isLickCheek = pose === "lickCheek";
  const isCrouch = pose === "crouch";
  const isEat = pose === "eat";

  const bodyRot = isLickCheek
    ? -62
    : isLeap
      ? -46
      : isSeated
        ? -32
        : pose === "bark"
          ? -6
          : isCrouch
            ? 8
            : isEat
              ? 14
              : 0;

  const bodyPosY = isLickCheek
    ? -92
    : isLeap
      ? -54
      : isSeated
        ? -38
        : isCrouch
          ? -36
          : -48 - runBounce + breath * 0.5;

  const computedHeadTilt =
    headTilt +
    (pose === "chinOnKnee"
      ? -18
      : pose === "eat"
        ? 36
        : pose === "lick" || isLickCheek
          ? -10
          : pose === "bark"
            ? -8 + Math.sin(frame * 0.65) * 4
            : mood === "sad"
              ? 10
              : 0);

  // Eyebrow / eye emotion
  const eyeRx = mood === "scared" ? 6.6 : 6.0;
  const eyeRy = isBlinking
    ? 1.0
    : mood === "happy" || mood === "panting"
      ? 5.8
      : mood === "sad"
        ? 6.4
        : 6.2;

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${direction * scale}, ${scale})`}
    >
      {/* Mandatory ground contact shadow */}
      {showShadow && (
        <g>
          <ellipse
            cx={isSeated ? -6 : 0}
            cy={2}
            rx={isSeated ? 46 : isLeap ? 38 : 66}
            ry={11}
            fill="rgba(2, 6, 23, 0.28)"
          />
          <ellipse
            cx={isSeated ? -6 : 0}
            cy={2}
            rx={isSeated ? 32 : isLeap ? 26 : 46}
            ry={7}
            fill="rgba(2, 6, 23, 0.45)"
          />
        </g>
      )}

      {/* ==================== 1. TAIL (behind body) ==================== */}
      <g
        transform={
          isSeated
            ? `translate(-34, -18) rotate(${tailBaseAngle + tailWagDeg})`
            : isLeap || isLickCheek
              ? `translate(-30, -24) rotate(${tailBaseAngle + tailWagDeg})`
              : `translate(-46, ${bodyPosY - 8}) rotate(${tailBaseAngle + tailWagDeg})`
        }
      >
        <path
          d="M 0 0 Q -26 -14 -34 -34 Q -24 -42 -16 -24 Q -10 -12 2 -4 Z"
          fill={coatPrimary}
          stroke={OUTLINE}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        <path
          d="M -25 -21 Q -32 -30 -31 -35 Q -23 -37 -19 -26 Z"
          fill={earDarkTip}
        />
      </g>

      {/* ==================== 2. LEGS & TORSO BY POSE ==================== */}
      {isLickCheek ? (
        /* Reared-up tall Lick-Cheek Pose: Bhalu lifts onto hind legs so tongue meets kneeling Akash's cheek (y ≈ -160) */
        <g>
          {/* Hind legs braced taller */}
          <path d="M -18 -56 L -22 -18 L -10 0" fill="none" stroke={OUTLINE} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -18 -56 L -22 -18 L -10 0" fill="none" stroke={coatShade} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -4 -56 L -6 -16 L 8 0" fill="none" stroke={OUTLINE} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -4 -56 L -6 -16 L 8 0" fill="none" stroke={coatPrimary} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={-8} cy={0} rx={9} ry={4.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={9} cy={0} rx={9} ry={4.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />

          {/* Steeply reared torso */}
          <g transform={`translate(4, -96) rotate(${bodyRot})`}>
            <ellipse cx={0} cy={0} rx={42} ry={22} fill={coatPrimary} stroke={OUTLINE} strokeWidth={4} />
            <path d="M 10 -14 Q 36 -12 38 4 Q 18 14 4 8 Z" fill={creamAccent} />
            {/* Front paws reaching forward onto Akash's shoulder/arm */}
            <path d="M 18 -10 L 48 -14" fill="none" stroke={OUTLINE} strokeWidth={16} strokeLinecap="round" />
            <path d="M 18 -10 L 48 -14" fill="none" stroke={coatShade} strokeWidth={9.5} strokeLinecap="round" />
            <circle cx={50} cy={-14} r={6.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />
            <path d="M 22 4 L 52 0" fill="none" stroke={OUTLINE} strokeWidth={16} strokeLinecap="round" />
            <path d="M 22 4 L 52 0" fill="none" stroke={coatPrimary} strokeWidth={9.5} strokeLinecap="round" />
            <circle cx={54} cy={0} r={6.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />
          </g>
        </g>
      ) : isLeap ? (
        /* Leap-Hug Pose: Bhalu standing up on hind legs stretching front paws onto Akash's waist */
        <g>
          {/* Back hind leg */}
          <path
            d="M -16 -36 L -24 -10 L -10 0"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -16 -36 L -24 -10 L -10 0"
            fill="none"
            stroke={coatShade}
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Front hind leg */}
          <path
            d="M -4 -36 L -6 -10 L 8 0"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -4 -36 L -6 -10 L 8 0"
            fill="none"
            stroke={coatPrimary}
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={-8} cy={0} rx={9} ry={4.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={9} cy={0} rx={9} ry={4.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />

          {/* Tilted torso */}
          <g transform={`translate(2, -56) rotate(${bodyRot})`}>
            <ellipse
              cx={0}
              cy={0}
              rx={38}
              ry={22}
              fill={coatPrimary}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <path d="M 10 -14 Q 34 -12 36 4 Q 18 14 4 8 Z" fill={creamAccent} />
            {/* Far front paw stretching up/forward */}
            <path
              d="M 20 -12 L 54 -14"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={16}
              strokeLinecap="round"
            />
            <path
              d="M 20 -12 L 54 -14"
              fill="none"
              stroke={coatShade}
              strokeWidth={9.5}
              strokeLinecap="round"
            />
            <circle cx={56} cy={-14} r={6.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />
            {/* Near front paw stretching up/forward */}
            <path
              d="M 24 2 L 58 -2"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={16}
              strokeLinecap="round"
            />
            <path
              d="M 24 2 L 58 -2"
              fill="none"
              stroke={coatPrimary}
              strokeWidth={9.5}
              strokeLinecap="round"
            />
            <circle cx={60} cy={-2} r={6.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />
          </g>
        </g>
      ) : isSeated ? (
        /* Sit / ChinOnKnee / Seated Lick Pose */
        <g>
          {/* Seated Haunch */}
          <ellipse
            cx={-20}
            cy={-18}
            rx={22}
            ry={18}
            fill={coatShade}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          {/* Angled seated torso */}
          <g transform={`translate(-4, -40) rotate(${bodyRot})`}>
            <path
              d="M -30 -18 C -34 18, 28 24, 38 -2 C 42 -20, -20 -26, -30 -18 Z"
              fill={coatPrimary}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            {/* Warm cream chest ruff */}
            <path d="M 16 -16 Q 38 -12 36 8 Q 16 16 6 4 Z" fill={creamAccent} />
          </g>
          {/* Seated front legs straight to ground */}
          <path
            d="M 8 -34 L 12 0"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={16}
            strokeLinecap="round"
          />
          <path
            d="M 8 -34 L 12 0"
            fill="none"
            stroke={coatShade}
            strokeWidth={9.5}
            strokeLinecap="round"
          />
          <path
            d="M 18 -32 L 22 0"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={16}
            strokeLinecap="round"
          />
          <path
            d="M 18 -32 L 22 0"
            fill="none"
            stroke={coatPrimary}
            strokeWidth={9.5}
            strokeLinecap="round"
          />
          {/* Paws */}
          <ellipse cx={-6} cy={0} rx={10} ry={4.8} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={13} cy={0} rx={9} ry={4.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />
          <ellipse cx={24} cy={0} rx={9} ry={4.5} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.8} />
        </g>
      ) : (
        /* 4-Legged Standing / Walk / Run / Bark / Crouch / CarryBread / Eat */
        <g>
          {/* Far Legs (darker cel-shade) */}
          <g transform={`translate(-32, ${bodyPosY + 12}) rotate(${strideBack})`}>
            <path d="M 0 0 L -5 20 L 2 35" fill="none" stroke={OUTLINE} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 0 0 L -5 20 L 2 35" fill="none" stroke={coatShade} strokeWidth={9.5} strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx={4} cy={36} rx={7.5} ry={4} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.6} />
          </g>
          <g transform={`translate(24, ${bodyPosY + 12}) rotate(${strideFront})`}>
            <path d="M 0 0 L 2 35" fill="none" stroke={OUTLINE} strokeWidth={15.5} strokeLinecap="round" />
            <path d="M 0 0 L 2 35" fill="none" stroke={coatShade} strokeWidth={9} strokeLinecap="round" />
            <ellipse cx={4} cy={36} rx={7.5} ry={4} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.6} />
          </g>

          {/* Main Body Torso */}
          <g transform={`translate(0, ${bodyPosY}) rotate(${bodyRot})`}>
            <path
              d={
                isThin
                  ? "M -46 -12 C -34 -24, 24 -24, 38 -14 C 46 -6, 44 14, 28 18 C 8 20, -14 10, -34 15 C -48 16, -52 0, -46 -12 Z"
                  : "M -48 -14 C -36 -25, 26 -25, 40 -14 C 48 -6, 44 16, 26 20 C 6 22, -16 18, -36 18 C -50 18, -54 0, -48 -14 Z"
              }
              fill={coatPrimary}
              stroke={OUTLINE}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            {/* Cream chest ruff */}
            <path d="M 18 -14 Q 42 -10 38 12 Q 20 18 10 6 Z" fill={creamAccent} />
            {/* Subtle back highlight */}
            <path
              d="M -32 -16 Q 0 -22 24 -16"
              fill="none"
              stroke="rgba(255, 237, 213, 0.26)"
              strokeWidth={4}
              strokeLinecap="round"
            />
            {/* Visible rib lines for Scenes 1–2 (`isThin`) */}
            {isThin && (
              <g stroke={coatShade} strokeWidth={2.4} strokeLinecap="round" fill="none">
                <path d="M -18 -8 Q -22 2 -16 10" />
                <path d="M -8 -9 Q -12 3 -6 11" />
                <path d="M 2 -8 Q -2 3 4 11" />
              </g>
            )}
          </g>

          {/* Near Legs */}
          <g transform={`translate(-24, ${bodyPosY + 12}) rotate(${-strideBack})`}>
            <path d="M 0 0 L -4 20 L 2 35" fill="none" stroke={OUTLINE} strokeWidth={16.5} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 0 0 L -4 20 L 2 35" fill="none" stroke={coatPrimary} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx={4} cy={36} rx={8} ry={4.2} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.6} />
          </g>
          <g transform={`translate(30, ${bodyPosY + 12}) rotate(${-strideFront})`}>
            <path d="M 0 0 L 2 35" fill="none" stroke={OUTLINE} strokeWidth={16} strokeLinecap="round" />
            <path d="M 0 0 L 2 35" fill="none" stroke={coatPrimary} strokeWidth={9.5} strokeLinecap="round" />
            <ellipse cx={4} cy={36} rx={8} ry={4.2} fill={creamAccent} stroke={OUTLINE} strokeWidth={2.6} />
          </g>
        </g>
      )}

      {/* ==================== 3. HEAD, MUZZLE & BEAR-CUB EARS ==================== */}
      <g
        transform={
          isLickCheek
            ? `translate(22, -148) rotate(${computedHeadTilt})`
            : isLeap
              ? `translate(24, -88) rotate(${computedHeadTilt})`
              : isSeated
                ? `translate(${pose === "chinOnKnee" ? 30 : 20}, ${pose === "chinOnKnee" ? -66 : -70}) rotate(${computedHeadTilt})`
                : isEat
                  ? `translate(46, ${bodyPosY + 18}) rotate(${computedHeadTilt})`
                  : `translate(40, ${bodyPosY - 18 + breath * 0.4}) rotate(${computedHeadTilt})`
        }
      >
        {/* Far Round Bear-Like Floppy Ear (behind skull) */}
        <g transform={`translate(-4, -22) rotate(${earAngle - 10})`}>
          <path
            d="M -4 -4 C -16 -18, 8 -26, 14 -10 C 18 2, 8 10, -2 6 Z"
            fill={earDarkTip}
            stroke={OUTLINE}
            strokeWidth={3.6}
          />
        </g>

        {/* Neck fur */}
        <ellipse cx={-6} cy={12} rx={15} ry={12} fill={coatPrimary} stroke={OUTLINE} strokeWidth={3.5} />

        {/* Rounded Head Skull */}
        <circle
          cx={0}
          cy={0}
          r={24}
          fill={coatPrimary}
          stroke={OUTLINE}
          strokeWidth={4}
        />

        {/* Soft cream eyebrow pips (classic desi dog charm) */}
        <ellipse cx={4} cy={-12} rx={4.5} ry={2.4} fill={creamAccent} />
        <ellipse cx={16} cy={-12} rx={3.5} ry={2.2} fill={creamAccent} />

        {/* Muzzle / Snout */}
        <g transform={pose === "chinOnKnee" ? "translate(18, 4)" : "translate(14, 5)"}>
          {/* Upper snout */}
          <path
            d="M -6 -10 Q 16 -12 22 0 Q 20 10 -4 10 Z"
            fill={creamAccent}
            stroke={OUTLINE}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
          {/* Black wet button nose */}
          <ellipse cx={20} cy={-4} rx={5.2} ry={4} fill="#0f172a" />
          <ellipse cx={21} cy={-5.5} rx={1.8} ry={1} fill="#94a3b8" />

          {/* Mouth States */}
          {pose === "carryBread" ? (
            /* Bread loaf packet held securely in jaws */
            <g transform="translate(14, 6) rotate(8)">
              {/* Lower jaw clamping bread */}
              <path d="M -12 3 Q 2 10 10 6" fill={creamAccent} stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
              {/* Packaged bread loaf with torn wrapper corner */}
              <g transform="translate(8, -2) scale(0.58)">
                <rect x={-36} y={-20} width={72} height={40} rx={10} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4} />
                <path d="M -36 -6 C -36 -20, 36 -20, 36 -6 L 36 0 L -36 0 Z" fill="#d97706" stroke={OUTLINE} strokeWidth={3} />
                {/* Wrapper sheen + stripes */}
                <rect x={-30} y={2} width={60} height={14} rx={4} fill="rgba(255,255,255,0.55)" />
                <line x1={-16} y1={-16} x2={-16} y2={16} stroke="#ef4444" strokeWidth={3} opacity={0.7} />
                <line x1={4} y1={-16} x2={4} y2={16} stroke="#ef4444" strokeWidth={3} opacity={0.7} />
                {/* Torn corner flap */}
                <polygon points="24,-20 38,-22 36,-4 26,-10" fill="#fef08a" stroke={OUTLINE} strokeWidth={2.5} />
              </g>
            </g>
          ) : pose === "bark" || mood === "fierce" ? (
            <g>
              <path
                d={`M -2 6 L 16 14 Q 6 ${22 + Math.sin(frame * 0.7) * 3} -4 12 Z`}
                fill="#7f1d1d"
                stroke={OUTLINE}
                strokeWidth={3}
              />
              {/* Teeth */}
              <polygon points="4,6 7,11 10,6" fill="#ffffff" />
              <polygon points="2,13 5,9 8,14" fill="#ffffff" />
            </g>
          ) : pose === "lick" || pose === "lickCheek" ? (
            <g>
              <path
                d={`M 6 6 Q 22 ${4 + Math.sin(frame * 0.45) * 3} 28 ${-4 + Math.sin(frame * 0.45) * 4} Q 20 12 4 10 Z`}
                fill="#fb7185"
                stroke={OUTLINE}
                strokeWidth={2.5}
              />
            </g>
          ) : mood === "happy" || mood === "panting" ? (
            <g>
              <path d="M -2 5 Q 10 14 17 5" fill="#7f1d1d" stroke={OUTLINE} strokeWidth={2.8} />
              {/* Happy bobbing pink tongue */}
              <path
                d={`M 4 8 Q 8 ${20 + Math.sin(frame * 0.5) * 2.5} 13 18 Q 16 11 12 7 Z`}
                fill="#fb7185"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
            </g>
          ) : (
            <path
              d={
                mood === "sad" || mood === "scared"
                  ? "M -2 7 Q 8 4 16 8"
                  : "M -2 5 Q 7 9 16 5"
              }
              fill="none"
              stroke={OUTLINE}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
          )}
        </g>

        {/* Expressive Soulful Eyes */}
        <g transform="translate(8, -5)">
          <ellipse
            cx={0}
            cy={0}
            rx={eyeRx}
            ry={eyeRy}
            fill="#ffffff"
            stroke={OUTLINE}
            strokeWidth={2.6}
          />
          {!isBlinking && (
            <>
              <circle
                cx={1.5}
                cy={pose === "chinOnKnee" ? -1.5 : 0.5}
                r={mood === "scared" ? 3.2 : 4.1}
                fill="#1e1b18"
              />
              <circle
                cx={2.6}
                cy={pose === "chinOnKnee" ? -2.8 : -0.8}
                r={1.6}
                fill="#ffffff"
              />
            </>
          )}
          {/* Brow line for fierce or sad puppy eyes */}
          {mood === "fierce" || pose === "bark" ? (
            <path d="M -6 -9 L 7 -5" stroke={OUTLINE} strokeWidth={3.2} strokeLinecap="round" />
          ) : mood === "sad" || mood === "gentle" ? (
            <path d="M -6 -5 Q 0 -10 6 -7" stroke={OUTLINE} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          ) : null}
        </g>

        {/* Near Signature Round Bear-Like Floppy Ear ("কান দুটো গোল গোল") */}
        <g transform={`translate(-14, -15) rotate(${earAngle})`}>
          <path
            d="M 2 -4 C -8 -20, -24 -12, -20 6 C -18 18, -2 18, 4 6 Z"
            fill={coatShade}
            stroke={OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path
            d="M -4 -4 C -10 -12, -16 -6, -14 5 C -12 12, -4 12, -1 4 Z"
            fill={earDarkTip}
            opacity={0.75}
          />
        </g>

        {/* Wet coat flattened fur & dripping droplets (Scenes 5–6) */}
        {isWet && (
          <g>
            {/* Wet fur spikes */}
            <path
              d="M -18 -20 L -22 -26 L -12 -22 M 0 -24 L -2 -29 L 6 -23"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            {/* Dripping droplets from muzzle & ear */}
            <path
              d={`M 24 ${14 + ((frame * 1.9) % 24)} Q 21 ${21 + ((frame * 1.9) % 24)} 24 ${25 + ((frame * 1.9) % 24)} Q 27 ${21 + ((frame * 1.9) % 24)} 24 ${14 + ((frame * 1.9) % 24)} Z`}
              fill="#7dd3fc"
              opacity={0.88}
            />
            <path
              d={`M -20 ${16 + ((frame * 1.7 + 12) % 22)} Q -23 ${22 + ((frame * 1.7 + 12) % 22)} -20 ${26 + ((frame * 1.7 + 12) % 22)} Q -17 ${22 + ((frame * 1.7 + 12) % 22)} -20 ${16 + ((frame * 1.7 + 12) % 22)} Z`}
              fill="#7dd3fc"
              opacity={0.85}
            />
          </g>
        )}
      </g>
    </g>
  );
};
