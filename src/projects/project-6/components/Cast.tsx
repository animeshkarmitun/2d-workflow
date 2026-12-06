import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CharacterRig,
  resolveCharacterAppearance,
  type CharacterAppearance,
  type CharacterProps,
} from "../../../components/Characters";
import type { ExpandedCharacterId } from "../storyData";
import {
  GreenCoconutProp,
  MeasuringTapeProp,
  PalmFanProp,
  PeacockFanProp,
  TomatoBasketProp,
} from "./Props";

const OUTLINE = "#0f172a";

export const CHARACTER_BASE_SCALES: Record<ExpandedCharacterId, number> = {
  habul: 0.96,
  kalam: 1.0,
  rohim: 0.98,
  matobbor: 1.08,
  barek: 0.92,
  sardar: 1.02,
  mokhles: 1.0,
  tomiz: 1.0,
  dokandar: 0.96,
} as const;

/**
 * Returns the exact `y` prop to anchor a character's feet cleanly on `groundY` (default 695,
 * safely above the y=780 subtitle zone on 1920x1080).
 */
export function groundYFor(
  character: ExpandedCharacterId,
  groundY = 695,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export interface Project6CharacterProps extends CharacterProps {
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
 * Mirrors CharacterRig's exact root/leg/torso/head/wrist transforms so custom cel-shaded
 * dress-up layers stay pixel-locked to `bodyLean`, `headTilt`, `flip`, `squashX/Y`, `walkPhase`, and `gesture`.
 */
function useRigTransforms(
  props: Project6CharacterProps,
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
      leftWrist: { x: -18, y: handY },
      rightWrist:
        gesture === "comfortReach"
          ? { x: 82, y: -34 }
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
  props: Project6CharacterProps,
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
      <ellipse cx={0} cy={t.footShadowY + 2} rx={64} ry={13} fill="rgba(2, 6, 23, 0.22)" />
    </g>
  );
};

/**
 * Shared Checkered Lungi + Sandals (or Barefoot) overlay.
 */
const LungiOverlay: React.FC<{
  t: ComputedRigTransforms;
  baseColor: string;
  checkColor?: string;
  stripeColor?: string;
  sandalColor?: string;
  barefoot?: boolean;
  skinShadow?: string;
}> = ({
  t,
  baseColor,
  checkColor,
  stripeColor,
  sandalColor = "#78350f",
  barefoot = false,
  skinShadow = "#c98b60",
}) => {
  const footFill = barefoot ? skinShadow : sandalColor;

  if (t.isKneel) {
    return (
      <g transform={t.rootTransform}>
        <path d="M -34 72 L 34 72 L 38 134 L -38 134 Z" fill={baseColor} stroke={OUTLINE} strokeWidth={4} />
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
            d="M -28 74 L 32 74 L 37 160 C 20 164, -22 164, -33 160 Z"
            fill={baseColor}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          {checkColor && (
            <g opacity={0.46} stroke={checkColor} strokeWidth={2.5}>
              <line x1={-28} y1={96} x2={32} y2={96} />
              <line x1={-30} y1={120} x2={34} y2={120} />
              <line x1={-32} y1={144} x2={35} y2={144} />
              <line x1={-10} y1={74} x2={-12} y2={162} />
              <line x1={8} y1={74} x2={10} y2={162} />
            </g>
          )}
          {stripeColor && <line x1={-31} y1={151} x2={35} y2={151} stroke={stripeColor} strokeWidth={4.5} />}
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
          d="M -42 74 L 42 74 L 44 162 C 22 165, -22 165, -44 162 Z"
          fill={baseColor}
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {checkColor && (
          <g opacity={0.48} stroke={checkColor} strokeWidth={2.5}>
            {[96, 118, 140].map((ly) => (
              <line key={ly} x1={-42} y1={ly} x2={42} y2={ly} />
            ))}
            {[-26, -9, 9, 26].map((lx) => (
              <line key={lx} x1={lx} y1={74} x2={lx * 1.04} y2={163} />
            ))}
          </g>
        )}
        <path d="M -2 74 L -4 163" fill="none" stroke={OUTLINE} strokeWidth={2.3} opacity={0.45} />
        {stripeColor && <line x1={-43} y1={152} x2={43} y2={152} stroke={stripeColor} strokeWidth={4.5} />}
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

// ---------------------------------------------------------------------------
// 1. HabulCharacter — Comic bald-headed village youth
// ---------------------------------------------------------------------------

export interface HabulCharacterProps extends Project6CharacterProps {
  /** Splattered mud patches on face, shirt, and legs (Scene 1 mud pit) */
  muddy?: boolean;
  /** Red-checked gamcha wrapped tightly over mouth (Scene 4 S54) */
  gagged?: boolean;
  /** Barefoot toes (Scene 1 mud & Scene 6 smooth bricks) */
  barefoot?: boolean;
  /** Holds woven palm fan in right hand (Scene 5) */
  fanInHand?: boolean;
  /** Holds tender green coconut with straw (Scene 5 S131-S134) */
  coconutInHand?: boolean;
  /** Gamcha drape mode */
  gamchaMode?: "shoulder" | "none";
}

export const HabulCharacter: React.FC<HabulCharacterProps> = ({
  muddy = false,
  gagged = false,
  barefoot = false,
  fanInHand = false,
  coconutInHand = false,
  gamchaMode = "shoulder",
  showShadow = true,
  ...props
}) => {
  const frame = useCurrentFrame();
  const blinkOffset = props.blinkOffset ?? 9;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.habul;
  const skinTone = "#dca278";
  const skinShadow = "#c98b60";

  const appearance = resolveCharacterAppearance("poorYouth", {
    outfit: "shirt",
    outfitColor: "#eab308", // Mustard shirt
    outfitAccent: "#0f766e", // Teal collar & pocket accent
    sleeveColor: "#0f766e", // Rolled teal sleeves
    collarStyle: "buttonShirt",
    belt: false,
    pantsColor: "#334155",
    skinTone,
    skinShadow,
    hairStyle: "receding",
    hairColor: "#0f172a",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);
  const shinePulse = 0.72 + Math.sin(frame * 0.22) * 0.22;

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay
        t={t}
        baseColor="#0f766e"
        checkColor="#fef3c7"
        stripeColor="#facc15"
        barefoot={barefoot}
        skinShadow={skinShadow}
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Rolled Sleeve Cuffs (teal -> forearm skin) */}
          {!t.isSide && (
            <>
              <rect x={-46} y={32} width={15} height={7} rx={3} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
              <rect x={31} y={32} width={15} height={7} rx={3} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
            </>
          )}

          {/* Red-checked shoulder gamcha (unless used to gag his mouth!) */}
          {gamchaMode === "shoulder" && !gagged && (
            <g>
              {t.isSide ? (
                <path d="M -24 -22 L -6 -22 L -4 46 L -28 40 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={3.2} />
              ) : (
                <g>
                  <path
                    d="M -36 -23 C -25 -26, -15 -23, -15 -18 L -14 48 L -34 44 Z"
                    fill="#dc2626"
                    stroke={OUTLINE}
                    strokeWidth={3.2}
                  />
                  <line x1={-32} y1={-4} x2={-15} y2={-4} stroke="#fef2f2" strokeWidth={2.2} opacity={0.8} />
                  <line x1={-32} y1={14} x2={-15} y2={14} stroke="#fef2f2" strokeWidth={2.2} opacity={0.8} />
                  <line x1={-32} y1={32} x2={-15} y2={32} stroke="#fef2f2" strokeWidth={2.2} opacity={0.8} />
                  <line x1={-25} y1={-22} x2={-24} y2={45} stroke="#fef2f2" strokeWidth={2} opacity={0.75} />
                </g>
              )}
            </g>
          )}

          {/* Mud Splatters on Shirt & Lungi */}
          {muddy && (
            <g opacity={0.9}>
              <path d="M -26 12 C -12 4, 8 18, -2 34 C -18 36, -32 24, -26 12 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={2} />
              <circle cx={22} cy={46} r={9} fill="#57361a" stroke={OUTLINE} strokeWidth={2} />
              <path d="M -30 98 C -10 92, 16 108, 4 128 C -16 132, -36 116, -30 98 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={2.2} />
              <circle cx={24} cy={138} r={7} fill="#57361a" />
            </g>
          )}

          {/* Optional Palm Fan in Right Hand */}
          {fanInHand && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(-18)`}>
              <PalmFanProp x={0} y={0} scale={0.78} fanning={true} />
            </g>
          )}

          {/* Optional Tender Green Coconut in Hand (Scene 5) */}
          {coconutInHand && (
            <g
              transform={`translate(${fanInHand ? t.leftWrist.x : t.rightWrist.x}, ${
                (fanInHand ? t.leftWrist.y : t.rightWrist.y) + 8
              })`}
            >
              <GreenCoconutProp x={0} y={0} scale={0.78} />
            </g>
          )}

          {/* Bald Crown + Side Hair Tufts + Specular Shine + Mud/Gag */}
          <g transform={t.headTransform}>
            {/* Smooth Bald Dome covering hairline */}
            <path
              d="M -39 -12 C -42 -48, 42 -48, 39 -12 C 26 -24, -26 -24, -39 -12 Z"
              fill={skinTone}
            />
            <path d="M -42 -12 A 47 47 0 0 1 42 -12" fill="none" stroke={OUTLINE} strokeWidth={4.5} />

            {/* Side Hair Tufts over Ears */}
            <path
              d="M -47 -4 C -52 -18, -42 -26, -34 -16 C -38 -8, -40 2, -47 -4 Z"
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />
            <path
              d="M 47 -4 C 52 -18, 42 -26, 34 -16 C 38 -8, 40 2, 47 -4 Z"
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />

            {/* Comic Bald-Head Shine */}
            <path
              d="M -22 -34 Q -6 -43 10 -36"
              fill="none"
              stroke="#ffffff"
              strokeWidth={4.5}
              strokeLinecap="round"
              opacity={shinePulse}
            />
            <path
              d="M -18 -46 L -15 -56 M -4 -48 L -2 -58"
              stroke="#fef08a"
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={shinePulse * 0.85}
            />

            {/* Mud Patches on Face & Bald Crown */}
            {muddy && (
              <g>
                <path d="M 8 -36 C 20 -38, 28 -26, 18 -20 C 8 -18, 2 -28, 8 -36 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={2} />
                <ellipse cx={-26} cy={14} rx={9} ry={6} fill="#57361a" opacity={0.85} />
                <circle cx={28} cy={18} r={5} fill="#78350f" opacity={0.85} />
              </g>
            )}

            {/* Tightly Wrapped Gamcha Gag (Scene 4 S54) */}
            {gagged && (
              <g transform="translate(0, 14)">
                <path
                  d="M -44 -6 C -20 -12, 20 -12, 44 -6 L 42 26 C 18 32, -18 32, -42 26 Z"
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={3.6}
                />
                <line x1={-40} y1={5} x2={40} y2={5} stroke="#fef2f2" strokeWidth={2.4} opacity={0.85} />
                <line x1={-38} y1={16} x2={38} y2={16} stroke="#fef2f2" strokeWidth={2.4} opacity={0.85} />
                <line x1={-16} y1={-8} x2={-16} y2={28} stroke="#fef2f2" strokeWidth={2} opacity={0.75} />
                <line x1={16} y1={-8} x2={16} y2={28} stroke="#fef2f2" strokeWidth={2} opacity={0.75} />
                {/* Side Knot */}
                <circle cx={46} cy={10} r={7} fill="#b91c1c" stroke={OUTLINE} strokeWidth={2.8} />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. KalamCharacter — Smart, witty rural youth
// ---------------------------------------------------------------------------

export interface KalamCharacterProps extends Project6CharacterProps {
  /** Woven tomato basket balanced on head (Scene 1) */
  tomatoBasketOnHead?: boolean;
  /** Holds woven palm fan in right hand (Scene 5) */
  fanInHand?: boolean;
  /** Holds tender green coconut with straw (Scene 5 S131-S134) */
  coconutInHand?: boolean;
  /** Mischievous right-eye wink at Tomiz (Scene 6 S148) */
  wink?: boolean;
}

export const KalamCharacter: React.FC<KalamCharacterProps> = ({
  tomatoBasketOnHead = false,
  fanInHand = false,
  coconutInHand = false,
  wink = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 27;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.kalam;

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: "#0f766e", // Emerald-teal collared shirt
    outfitAccent: "#064e3b",
    sleeveColor: "#0d9488",
    collarStyle: "buttonShirt",
    vest: true,
    vestColor: "#1e293b", // Dark slate waistcoat
    watch: true,
    belt: true,
    beltColor: "#451a03",
    pantsColor: "#1e293b",
    skinTone: "#e4b48f",
    skinShadow: "#cf9b74",
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {fanInHand && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(-16)`}>
              <PalmFanProp x={0} y={0} scale={0.78} fanning={true} />
            </g>
          )}
          {coconutInHand && (
            <g
              transform={`translate(${fanInHand ? t.leftWrist.x : t.rightWrist.x}, ${
                (fanInHand ? t.leftWrist.y : t.rightWrist.y) + 8
              })`}
            >
              <GreenCoconutProp x={0} y={0} scale={0.78} />
            </g>
          )}
          {tomatoBasketOnHead && (
            <g transform={t.headTransform}>
              <TomatoBasketProp x={0} y={-50} scale={0.92} />
            </g>
          )}
          {wink && (
            <g transform={t.headTransform}>
              <g transform={t.isSide ? "translate(10, 2)" : undefined}>
                <ellipse cx={22} cy={-2} rx={14} ry={15} fill="#e4b48f" />
                <path
                  d="M 10 -2 Q 22 -12 34 -2"
                  fill="none"
                  stroke={OUTLINE}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              </g>
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. RohimChachaCharacter — Elder farmer with white-grey beard, gamcha & optional biri
// ---------------------------------------------------------------------------

export interface RohimChachaCharacterProps extends Project6CharacterProps {
  /** Glistening sweat beads on forehead (Scene 1 exertion) */
  sweatBeads?: boolean;
  /** Lit country `বিড়ি` in mouth with smoke wisp (Scene 6) */
  biriInMouth?: boolean;
  /** Gamcha drape mode */
  gamchaMode?: "shoulder" | "headband" | "none";
}

export const RohimChachaCharacter: React.FC<RohimChachaCharacterProps> = ({
  sweatBeads = false,
  biriInMouth = false,
  gamchaMode = "shoulder",
  showShadow = true,
  ...props
}) => {
  const frame = useCurrentFrame();
  const blinkOffset = props.blinkOffset ?? 41;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.rohim;

  const appearance = resolveCharacterAppearance("elderWorker", {
    outfit: "kurta",
    outfitColor: "#e2e8f0",
    outfitAccent: "#94a3b8",
    collarStyle: "embroideredKurta",
    shawl: false,
    hat: "none",
    pantsColor: "#475569",
    skinTone: "#d69e76",
    skinShadow: "#be845b",
    hairStyle: "receding",
    hairColor: "#cbd5e1",
    mustache: false,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay t={t} baseColor="#475569" checkColor="#cbd5e1" stripeColor="#e2e8f0" sandalColor="#451a03" />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {gamchaMode === "shoulder" && (
            <g>
              {t.isSide ? (
                <path d="M -24 -22 L -6 -22 L -4 46 L -28 40 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={3.2} />
              ) : (
                <g>
                  <path
                    d="M 16 -22 C 26 -25, 36 -22, 36 -16 L 36 48 L 16 44 Z"
                    fill="#b45309"
                    stroke={OUTLINE}
                    strokeWidth={3.2}
                  />
                  <line x1={18} y1={-2} x2={34} y2={-2} stroke="#fef3c7" strokeWidth={2.2} opacity={0.8} />
                  <line x1={18} y1={16} x2={34} y2={16} stroke="#fef3c7" strokeWidth={2.2} opacity={0.8} />
                  <line x1={18} y1={34} x2={34} y2={34} stroke="#fef3c7" strokeWidth={2.2} opacity={0.8} />
                </g>
              )}
            </g>
          )}

          <g transform={t.headTransform}>
            {/* White-grey Elder Chin Beard & Mustache */}
            <g transform={t.isSide ? "translate(8, 0)" : undefined}>
              <path
                d="M -26 28 C -24 46, -12 56, 0 56 C 12 56, 24 46, 26 28 C 16 36, -16 36, -26 28 Z"
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={3.2}
              />
              <path
                d="M -20 18 Q -8 10 0 16 Q 8 10 20 18 Q 10 24 0 21 Q -10 24 -20 18 Z"
                fill="#f1f5f9"
                stroke={OUTLINE}
                strokeWidth={2.6}
              />
            </g>

            {/* Optional Headband Gamcha */}
            {gamchaMode === "headband" && (
              <g>
                <path d="M -45 -22 Q 0 -30 45 -22 L 43 -10 Q 0 -18 -43 -10 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={3} />
                <path d="M -43 -18 L -58 -6 L -48 2 Z" fill="#92400e" stroke={OUTLINE} strokeWidth={2.5} />
              </g>
            )}

            {/* Sweat Beads (Scene 1) */}
            {sweatBeads && (
              <g>
                <path d="M -28 -24 Q -33 -12 -28 -6 Q -23 -12 -28 -24 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth={2} />
                <path d="M 30 -18 Q 25 -6 30 0 Q 35 -6 30 -18 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth={2} />
              </g>
            )}

            {/* Lit Country `বিড়ি` in Mouth + Smoke Wisp (Scene 6) */}
            {biriInMouth && (
              <g transform="translate(12, 28) rotate(12)">
                <polygon points="0,-2 26,-4 26,2 0,2" fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
                <circle cx={27} cy={-1} r={3.2} fill="#f97316" />
                {[0, 1].map((i) => {
                  const cyc = ((frame + i * 18) % 36) / 36;
                  return (
                    <path
                      key={i}
                      d={`M ${28 + cyc * 6} ${-6 - cyc * 24} Q ${22 + cyc * 8} ${-16 - cyc * 24} ${28 + cyc * 10} ${-26 - cyc * 24}`}
                      fill="none"
                      stroke="#f8fafc"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      opacity={(1 - cyc) * 0.7}
                    />
                  );
                })}
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. MatobborCharacter — Heavy-set proud village chief (scale ~1.08)
// ---------------------------------------------------------------------------

export interface MatobborCharacterProps extends Project6CharacterProps {
  /** Vibrating angry handlebar mustache (Scene 3) */
  mustacheTremble?: boolean;
  /** Red betel-chew `পান` tint on lips */
  paanStain?: boolean;
  /** Multiple sweat beads (Scene 5 heat) */
  sweating?: boolean;
  /** Comical vertical spade-cut slit in lungi revealing polka-dot under-shorts (Scene 5 S126-S128) */
  tornLungi?: boolean;
}

export const MatobborCharacter: React.FC<MatobborCharacterProps> = ({
  mustacheTremble = false,
  paanStain = false,
  sweating = false,
  tornLungi = false,
  showShadow = true,
  ...props
}) => {
  const frame = useCurrentFrame();
  const blinkOffset = props.blinkOffset ?? 14;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.matobbor;

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#7f1d1d", // Rich maroon kurta
    outfitAccent: "#fbbf24", // Gold embroidery
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#1e1b4b", // Dark indigo vest
    watch: true,
    glasses: false, // Keep brows & scheming eyes crystal clear
    mustache: false, // Replaced with bold twirling handlebar mustache
    pantsColor: "#f8fafc",
    skinTone: "#e5b895",
    skinShadow: "#d19d77",
    hairStyle: "receding",
    hairColor: "#64748b",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);
  const stacheShake = mustacheTremble ? Math.sin(frame * 1.8) * 3.5 : 0;

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay
        t={t}
        baseColor="#f8fafc"
        checkColor="#e2e8f0"
        stripeColor="#d97706"
        sandalColor="#78350f"
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Comical Spade-Cut Torn Lungi + Polka-Dot Under-Shorts Peek (Scene 5 S126-S128) */}
          {tornLungi && !t.isKneel && (
            <g transform={t.isSide ? "translate(6, 0)" : undefined}>
              <path
                d="M 10 112 L 32 162 L 6 162 Z"
                fill="#38bdf8"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              {/* Polka Dots */}
              <circle cx={14} cy={138} r={3} fill="#ef4444" />
              <circle cx={22} cy={150} r={3.2} fill="#fef08a" />
              <circle cx={12} cy={154} r={2.8} fill="#ef4444" />
              {/* Frayed Flapping Lungi Corner */}
              <path
                d="M 10 112 L 36 144 L 26 154 L 18 128 Z"
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            </g>
          )}

          {/* Heavy Belly Curve + Gold Pocket-Watch Chain */}
          {!t.isSide && (
            <g>
              <path
                d="M -38 42 Q 0 58 38 42"
                fill="none"
                stroke="#0f172a"
                strokeWidth={2.2}
                opacity={0.25}
              />
              <path
                d="M -20 56 Q -4 72 16 54"
                fill="none"
                stroke="#fbbf24"
                strokeWidth={3}
                strokeDasharray="4 3"
              />
            </g>
          )}

          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 0)" : undefined}>
              {/* Optional Red Paan Lip Tint */}
              {paanStain && (
                <ellipse cx={0} cy={27} rx={13} ry={5.5} fill="#dc2626" opacity={0.45} />
              )}

              {/* Thick Twirling Handlebar Mustache */}
              <g transform={`translate(0, 17) rotate(${stacheShake})`}>
                <path
                  d="M 0 -2 C -10 -10, -24 -8, -32 4 C -36 10, -28 16, -24 8 C -18 4, -8 6, 0 4 C 8 6, 18 4, 24 8 C 28 16, 36 10, 32 4 C 24 -8, 10 -10, 0 -2 Z"
                  fill="#334155"
                  stroke={OUTLINE}
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
              </g>
            </g>

            {/* Sweating (Scene 5) */}
            {sweating && (
              <g>
                <path d="M -32 -22 Q -38 -8 -32 0 Q -26 -8 -32 -22 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth={2.2} />
                <path d="M 32 -14 Q 26 -2 32 4 Q 38 -2 32 -14 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth={2.2} />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. BarekCharacter — Skinny sycophantic chamcha (scale ~0.92)
// ---------------------------------------------------------------------------

export interface BarekCharacterProps extends Project6CharacterProps {
  /** Swollen bright-red slapped cheek with dizzy stars (Scene 4 S58) */
  redSlappedCheek?: boolean;
  /** Holds peacock fan in right hand */
  fanInHand?: boolean;
}

export const BarekCharacter: React.FC<BarekCharacterProps> = ({
  redSlappedCheek = false,
  fanInHand = false,
  showShadow = true,
  ...props
}) => {
  const frame = useCurrentFrame();
  const blinkOffset = props.blinkOffset ?? 53;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.barek;
  const resolvedProps: Project6CharacterProps = {
    bodyLean: props.bodyLean ?? 4, // Subtle hunched eager posture
    ...props,
  };

  const appearance = resolveCharacterAppearance("worker", {
    outfit: "kurta",
    outfitColor: "#fef3c7",
    outfitAccent: "#92400e",
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#475569",
    belt: false,
    pantsColor: "#334155",
    skinTone: "#d4986e",
    skinShadow: "#bc8057",
    hairStyle: "short",
    hairColor: "#0f172a",
    mustache: false,
  });

  const t = useRigTransforms(resolvedProps, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(resolvedProps, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay t={t} baseColor="#3f6212" checkColor="#fef3c7" stripeColor="#a16207" sandalColor="#451a03" />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Vertical Vest Stripes */}
          {!t.isSide && (
            <g stroke="#cbd5e1" strokeWidth={2.2} opacity={0.45}>
              <line x1={-28} y1={-12} x2={-28} y2={88} />
              <line x1={-16} y1={-4} x2={-16} y2={88} />
              <line x1={16} y1={-4} x2={16} y2={88} />
              <line x1={28} y1={-12} x2={28} y2={88} />
            </g>
          )}

          {/* Optional Peacock Fan */}
          {fanInHand && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(-18)`}>
              <PeacockFanProp x={0} y={0} scale={0.78} fanning={true} />
            </g>
          )}

          <g transform={t.headTransform}>
            {/* Thin Crooked Pencil Mustache */}
            <path
              d="M -14 18 Q -6 14 0 18 Q 6 14 14 18"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinecap="round"
            />

            {/* Slapped Red Cheek + Finger Imprint + Dizzy Stars (Scene 4 S58) */}
            {redSlappedCheek && (
              <g>
                <ellipse cx={-23} cy={14} rx={15} ry={11} fill="#ef4444" opacity={0.72} />
                <line x1={-31} y1={10} x2={-18} y2={15} stroke="#991b1b" strokeWidth={2.5} strokeLinecap="round" />
                <line x1={-30} y1={16} x2={-17} y2={20} stroke="#991b1b" strokeWidth={2.5} strokeLinecap="round" />
                {[0, 1, 2].map((i) => {
                  const ang = frame * 0.18 + i * 2.1;
                  return (
                    <circle
                      key={i}
                      cx={Math.cos(ang) * 32}
                      cy={-54 + Math.sin(ang) * 8}
                      r={4}
                      fill="#facc15"
                      stroke={OUTLINE}
                      strokeWidth={1.6}
                    />
                  );
                })}
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. SardarCharacter — Road-work foreman / worker with gamcha headband
// ---------------------------------------------------------------------------

export interface SardarCharacterProps extends Project6CharacterProps {
  /** Forehead sweat beads during scorching noon work */
  sweating?: boolean;
  /** Visual variant so road-work crew members stay distinct */
  variant?: "foreman" | "helper";
}

export const SardarCharacter: React.FC<SardarCharacterProps> = ({
  sweating = false,
  variant = "foreman",
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 67;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.sardar;
  const isHelper = variant === "helper";

  const appearance = resolveCharacterAppearance("worker", {
    outfit: "shirt",
    outfitColor: isHelper ? "#0f766e" : "#c2410c",
    outfitAccent: isHelper ? "#115e59" : "#7c2d12",
    sleeveColor: isHelper ? "#0d9488" : "#ea580c",
    collarStyle: "buttonShirt",
    belt: false,
    pantsColor: "#1e293b",
    skinTone: "#d4986e",
    skinShadow: "#bc8057",
    hairStyle: "short",
    hairColor: "#1e293b",
    mustache: !isHelper,
    hat: isHelper ? "cap" : "none",
    hatColor: isHelper ? "#334155" : undefined,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay
        t={t}
        baseColor={isHelper ? "#7c2d12" : "#1e3a8a"}
        checkColor={isHelper ? "#fde68a" : "#facc15"}
        stripeColor={isHelper ? "#fb923c" : "#fef08a"}
        sandalColor="#451a03"
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Rolled Sleeves Cuffs */}
          {!t.isSide && (
            <>
              <rect x={-46} y={32} width={15} height={7} rx={3} fill="#fed7aa" stroke={OUTLINE} strokeWidth={2.2} />
              <rect x={31} y={32} width={15} height={7} rx={3} fill="#fed7aa" stroke={OUTLINE} strokeWidth={2.2} />
            </>
          )}

          <g transform={t.headTransform}>
            {/* Gamcha Tied Around Head (foreman only) */}
            {!isHelper && (
              <>
                <path
                  d="M -46 -22 Q 0 -32 46 -22 L 44 -8 Q 0 -18 -44 -8 Z"
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={3.4}
                />
                <line x1={-36} y1={-17} x2={36} y2={-17} stroke="#fef2f2" strokeWidth={2.2} opacity={0.75} />
                <path d="M 42 -18 L 60 -6 L 48 6 Z" fill="#b91c1c" stroke={OUTLINE} strokeWidth={2.8} />
              </>
            )}

            {sweating && (
              <path d="M -30 -4 Q -36 8 -30 14 Q -24 8 -30 -4 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth={2} />
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. MokhlesCharacter — Age 45 mason (`রাজমিস্ত্রি`) with pencil behind ear
// ---------------------------------------------------------------------------

export interface MokhlesCharacterProps extends Project6CharacterProps {
  /** Holds yellow measuring tape reel in right hand (Scenes 2 & 5) */
  tapeInHand?: boolean;
  /** Gamcha drape mode */
  gamchaMode?: "neck" | "waist" | "none";
}

export const MokhlesCharacter: React.FC<MokhlesCharacterProps> = ({
  tapeInHand = false,
  gamchaMode = "neck",
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 33;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.mokhles;

  const appearance = resolveCharacterAppearance("worker", {
    outfit: "shirt",
    outfitColor: "#b5894d", // Earthy khaki-ochre work shirt
    outfitAccent: "#78350f",
    sleeveColor: "#a16207",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#451a03",
    pantsColor: "#334155",
    skinTone: "#d4986e",
    skinShadow: "#bc8057",
    hairStyle: "short",
    hairColor: "#1e293b",
    mustache: true,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Gamcha Around Neck or Waist */}
          {gamchaMode === "neck" && !t.isSide && (
            <path
              d="M -28 -22 C -12 4, 12 4, 28 -22 L 22 -28 C 8 -8, -8 -8, -22 -28 Z"
              fill="#dc2626"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />
          )}
          {gamchaMode === "waist" && (
            <rect x={-44} y={76} width={88} height={14} rx={4} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.8} />
          )}

          {/* Optional Measuring Tape Reel in Right Hand */}
          {tapeInHand && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y + 8})`}>
              <MeasuringTapeProp x={0} y={0} scale={0.72} showChalkTin={false} />
            </g>
          )}

          {/* Yellow Carpenter's Pencil Tucked Behind Ear */}
          <g transform={t.headTransform}>
            <g transform="translate(42, -10) rotate(-28)">
              <rect x={-3} y={-24} width={6} height={30} rx={1.5} fill="#facc15" stroke={OUTLINE} strokeWidth={2.2} />
              <polygon points="-3,-24 3,-24 0,-31" fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.6} />
              <circle cx={0} cy={-30} r={1.2} fill={OUTLINE} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. TomizCharacter — Arrogant rival candidate with sliding sunglasses (Scene 6)
// ---------------------------------------------------------------------------

export interface TomizCharacterProps extends Project6CharacterProps {
  /** Vertical pixel offset for sunglasses sliding down his nose in shock (0 = normal, 14..22 = nose tip) */
  sunglassesOffsetY?: number;
}

export const TomizCharacter: React.FC<TomizCharacterProps> = ({
  sunglassesOffsetY = 0,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 59;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.tomiz;

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: "#f8fafc",
    outfitAccent: "#991b1b",
    sleeveColor: "#f1f5f9",
    collarStyle: "buttonShirt",
    vest: false,
    watch: true,
    belt: true,
    beltColor: "#0f172a",
    pantsColor: "#1e293b",
    skinTone: "#e4b48f",
    skinShadow: "#cf9b74",
    hairStyle: "short",
    hairColor: "#0f172a",
    glasses: false,
    mustache: true,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Flashy Vertical Shirt Stripes */}
          {!t.isSide && (
            <g stroke="#dc2626" strokeWidth={3.5} opacity={0.75}>
              <line x1={-28} y1={-16} x2={-30} y2={88} />
              <line x1={-15} y1={-10} x2={-16} y2={88} />
              <line x1={15} y1={-10} x2={16} y2={88} />
              <line x1={28} y1={-16} x2={30} y2={88} />
            </g>
          )}

          {/* Sunglasses (Slide Down Nose via sunglassesOffsetY!) */}
          <g transform={t.headTransform}>
            <g transform={`translate(${t.isSide ? 10 : 0}, ${sunglassesOffsetY})`}>
              <rect x={-37} y={-14} width={30} height={20} rx={5} fill="#0f172a" stroke="#fbbf24" strokeWidth={2.8} />
              <rect x={7} y={-14} width={30} height={20} rx={5} fill="#0f172a" stroke="#fbbf24" strokeWidth={2.8} />
              <line x1={-7} y1={-6} x2={7} y2={-6} stroke="#fbbf24" strokeWidth={3} />
              <line x1={-32} y1={-10} x2={-22} y2={2} stroke="#ffffff" strokeWidth={2.5} opacity={0.55} />
              <line x1={12} y1={-10} x2={22} y2={2} stroke="#ffffff" strokeWidth={2.5} opacity={0.55} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. DokandarCharacter — Jovial village tea-stall keeper (Scene 6)
// ---------------------------------------------------------------------------

export interface DokandarCharacterProps extends Project6CharacterProps {
  /** Shoulder gamcha visibility */
  gamchaOnShoulder?: boolean;
}

export const DokandarCharacter: React.FC<DokandarCharacterProps> = ({
  gamchaOnShoulder = true,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 73;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.dokandar;

  const appearance = resolveCharacterAppearance("poorYouth", {
    outfit: "shirt",
    outfitColor: "#fef3c7",
    outfitAccent: "#0f766e",
    sleeveColor: "#fef3c7",
    collarStyle: "buttonShirt",
    vest: true,
    vestColor: "#0f766e",
    belt: false,
    pantsColor: "#1e3a8a",
    skinTone: "#dca278",
    skinShadow: "#c98b60",
    hairStyle: "short",
    hairColor: "#1e293b",
    mustache: true,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay t={t} baseColor="#1e3a8a" checkColor="#fef3c7" stripeColor="#f59e0b" sandalColor="#451a03" />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Patterned Vest Accents */}
          {!t.isSide && (
            <g stroke="#fde68a" strokeWidth={2} opacity={0.55}>
              <line x1={-25} y1={0} x2={-25} y2={84} strokeDasharray="5 5" />
              <line x1={25} y1={0} x2={25} y2={84} strokeDasharray="5 5" />
            </g>
          )}

          {/* Red-Orange Shoulder Gamcha */}
          {gamchaOnShoulder && (
            <g>
              {t.isSide ? (
                <path d="M -24 -22 L -6 -22 L -4 46 L -28 40 Z" fill="#ea580c" stroke={OUTLINE} strokeWidth={3.2} />
              ) : (
                <g>
                  <path
                    d="M -36 -23 C -25 -26, -15 -23, -15 -18 L -14 48 L -34 44 Z"
                    fill="#ea580c"
                    stroke={OUTLINE}
                    strokeWidth={3.2}
                  />
                  <line x1={-32} y1={-4} x2={-15} y2={-4} stroke="#fef3c7" strokeWidth={2.2} opacity={0.8} />
                  <line x1={-32} y1={14} x2={-15} y2={14} stroke="#fef3c7" strokeWidth={2.2} opacity={0.8} />
                  <line x1={-32} y1={32} x2={-15} y2={32} stroke="#fef3c7" strokeWidth={2.2} opacity={0.8} />
                </g>
              )}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
