import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CharacterRig,
  resolveCharacterAppearance,
  type CharacterAppearance,
  type CharacterProps,
} from "../../../components/Characters";
import type { CharacterId } from "../storyData";
import {
  BambooStickProp,
  BrokenPotteryShards,
  BroomProp,
  WetClayLoad,
} from "./Props";

const OUTLINE = "#0f172a";

export const CHARACTER_BASE_SCALES: Record<CharacterId | "visitor", number> = {
  moti: 1.0,
  chutu: 0.94,
  karim: 1.06,
  moyna: 0.93,
  visitor: 0.94,
} as const;

/**
 * Returns the exact `y` prop to anchor a character's feet cleanly on `groundY` (default 695,
 * safely above the y=780 subtitle zone on 1920x1080).
 */
export function groundYFor(
  character: CharacterId | "visitor",
  groundY = 695,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export interface Project7CharacterProps extends CharacterProps {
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
  props: Project7CharacterProps,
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
  props: Project7CharacterProps,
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
 * Shared Checkered Lungi + Sandals (or Barefoot) overlay with optional rolled-up knee-high mode.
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

const ClosedEyesOverlay: React.FC<{
  skinTone: string;
  isSide?: boolean;
}> = ({ skinTone, isSide = false }) => (
  <g transform={isSide ? "translate(10, 2)" : undefined}>
    <ellipse cx={-22} cy={-2} rx={14} ry={14.8} fill={skinTone} />
    <ellipse cx={22} cy={-2} rx={14} ry={14.8} fill={skinTone} />
    <path
      d="M -33 -4 Q -22 4 -11 -4"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={3.5}
      strokeLinecap="round"
    />
    <path
      d="M 11 -4 Q 22 4 33 -4"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={3.5}
      strokeLinecap="round"
    />
  </g>
);

// ---------------------------------------------------------------------------
// 1. MotiCharacter — মতি মিয়া (55, master village potter)
// ---------------------------------------------------------------------------

export interface MotiCharacterProps extends Project7CharacterProps {
  /** Shoulder or waist gamcha (`গামছা`), or none */
  gamchaMode?: "shoulder" | "waist" | "none";
  /** Alias for `gamchaMode === "shoulder"` */
  showGamcha?: boolean;
  /** Potter's canvas/clay-stained waist apron (defaults true) */
  apron?: boolean;
  /** Subtle wet clay smudges on apron/kurta/hands */
  claySmudges?: boolean;
  /** Potter's braided wrist-band / watch */
  wristband?: boolean;
  /** Holds raised or lowered bamboo stick (`বাঁশের লাঠি`) in right hand (Scene 5) */
  stickInHand?: boolean;
  stickAngleDeg?: number;
  /** Wet clay basket load resting on shoulder/head (Scene 4 entry) */
  clayLoadOnShoulder?: boolean;
  /** Warm festival shawl option (Scene 7) */
  shawl?: boolean;
  /** Render tightly closed eyelids */
  eyesClosed?: boolean;
}

export const MotiCharacter: React.FC<MotiCharacterProps> = ({
  gamchaMode = "shoulder",
  showGamcha,
  apron = true,
  claySmudges = true,
  wristband = true,
  stickInHand = false,
  stickAngleDeg = -32,
  clayLoadOnShoulder = false,
  shawl = false,
  eyesClosed = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 17;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.moti;
  const resolvedGamcha =
    showGamcha === false ? "none" : showGamcha === true ? "shoulder" : gamchaMode;

  const appearance = resolveCharacterAppearance("elderWorker", {
    outfit: "kurta",
    outfitColor: "#c2410c", // Warm earthy terracotta panjabi
    outfitAccent: "#fde68a",
    collarStyle: "embroideredKurta",
    shawl,
    shawlColor: "#f59e0b",
    hat: "none",
    belt: true,
    beltColor: "#451a03",
    watch: wristband,
    pantsColor: "#1e293b",
    skinTone: "#d69e76",
    skinShadow: "#be845b",
    hairStyle: "receding",
    hairColor: "#94a3b8", // Graying hair
    mustache: true,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay
        t={t}
        baseColor="#1e293b"
        checkColor="#d97706"
        stripeColor="#fef3c7"
        sandalColor="#451a03"
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Potter's Canvas Waist Apron + Clay Smudges */}
          {apron && !t.isKneel && (
            <g>
              <path
                d="M -34 68 L 34 68 L 38 134 C 14 139, -14 139, -38 134 Z"
                fill="#e7e5e4"
                stroke={OUTLINE}
                strokeWidth={3.2}
                opacity={0.92}
              />
              <rect x={-38} y={66} width={76} height={10} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={2.5} />
              {claySmudges && (
                <g fill="#a16207" opacity={0.62}>
                  <ellipse cx={-16} cy={98} rx={12} ry={8} />
                  <ellipse cx={18} cy={112} rx={10} ry={6} />
                  <circle cx={4} cy={88} r={5} />
                </g>
              )}
            </g>
          )}

          {/* Subtle Clay Smudges on Kurta & Hands */}
          {claySmudges && (
            <g>
              <ellipse cx={-20} cy={38} rx={8} ry={5} fill="#b45309" opacity={0.45} />
              <ellipse cx={t.rightWrist.x} cy={t.rightWrist.y} rx={6} ry={5} fill="#a16207" opacity={0.55} />
              <ellipse cx={t.leftWrist.x} cy={t.leftWrist.y} rx={6} ry={5} fill="#a16207" opacity={0.55} />
            </g>
          )}

          {/* Traditional Red-Cream Checkered Gamcha (`গামছা`) */}
          {resolvedGamcha === "shoulder" && (
            <g>
              {t.isSide ? (
                <path d="M -24 -22 L -6 -22 L -4 48 L -28 42 Z" fill="#b91c1c" stroke={OUTLINE} strokeWidth={3.2} />
              ) : (
                <g>
                  <path
                    d="M -36 -23 C -25 -26, -15 -23, -15 -18 L -14 50 L -34 46 Z"
                    fill="#b91c1c"
                    stroke={OUTLINE}
                    strokeWidth={3.2}
                  />
                  <line x1={-32} y1={-4} x2={-15} y2={-4} stroke="#fef3c7" strokeWidth={2.2} opacity={0.85} />
                  <line x1={-32} y1={16} x2={-15} y2={16} stroke="#fef3c7" strokeWidth={2.2} opacity={0.85} />
                  <line x1={-32} y1={34} x2={-15} y2={34} stroke="#fef3c7" strokeWidth={2.2} opacity={0.85} />
                  <line x1={-25} y1={-22} x2={-24} y2={48} stroke="#fef3c7" strokeWidth={2} opacity={0.75} />
                </g>
              )}
            </g>
          )}
          {resolvedGamcha === "waist" && (
            <rect x={-44} y={70} width={88} height={14} rx={4} fill="#b91c1c" stroke={OUTLINE} strokeWidth={3} />
          )}

          {/* Wet Clay Load Basket on Shoulder (Scene 4 arrival) */}
          {clayLoadOnShoulder && (
            <WetClayLoad x={-42} y={-24} scale={0.82} rot={-6} />
          )}

          {/* Bamboo Stick in Right Hand (Scene 5 confrontation) */}
          {stickInHand && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(${stickAngleDeg})`}>
              <BambooStickProp x={0} y={28} scale={0.95} />
            </g>
          )}

          {eyesClosed && (
            <g transform={t.headTransform}>
              <ClosedEyesOverlay skinTone="#d69e76" isSide={t.isSide} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. ChutuCharacter — ছুটু (22, pure-hearted young potter apprentice)
// ---------------------------------------------------------------------------

export interface ChutuCharacterProps extends Project7CharacterProps {
  /** Mud splatters on face, shirt, arms & lungi (Scene 2 puddle slip) */
  mudSplatter?: boolean;
  /** Coiled braided jute rope loosely draped around neck (Scene 4 confession) */
  juteRopeNeck?: boolean;
  /** Rolled-up knee-high rural lungi (defaults true) */
  rolledLungi?: boolean;
  /** Barefoot toes (Scene 2 mud / Scene 4 confession) */
  barefoot?: boolean;
  /** Holds yard broom in right hand (Scene 2) */
  broomInHand?: boolean;
  /** Holds bamboo/brass plate with 20 broken shards in front (Scene 4) */
  plateInHands?: boolean;
  /** Holds bamboo stick in right hand (Scene 4) */
  stickInHand?: boolean;
  /** Rotation angle in degrees for bamboo stick in hand (defaults -44, pointing forward-up when flipped) */
  stickAngleDeg?: number;
  /** Render tightly closed eyelids */
  eyesClosed?: boolean;
}

export const ChutuCharacter: React.FC<ChutuCharacterProps> = ({
  mudSplatter = false,
  juteRopeNeck = false,
  rolledLungi = true,
  barefoot = false,
  broomInHand = false,
  plateInHands = false,
  stickInHand = false,
  stickAngleDeg = -44,
  eyesClosed = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 29;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.chutu;
  const skinShadow = "#c98b60";

  const appearance = resolveCharacterAppearance("poorYouth", {
    outfit: "shirt",
    outfitColor: "#0e7490", // Simple faded teal-indigo rural shirt
    outfitAccent: "#155e75",
    sleeveColor: "#0891b2",
    collarStyle: "buttonShirt",
    belt: false,
    pantsColor: "#1e3a8a",
    skinTone: "#dca278",
    skinShadow,
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay
        t={t}
        baseColor="#1e3a8a"
        checkColor="#99f6e4"
        stripeColor="#fde68a"
        sandalColor="#78350f"
        barefoot={barefoot}
        rolledUp={rolledLungi}
        skinShadow={skinShadow}
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Rolled Sleeve Cuffs */}
          {!t.isSide && !t.isKneel && (
            <>
              <rect x={-46} y={32} width={15} height={7} rx={3} fill="#cffafe" stroke={OUTLINE} strokeWidth={2.2} />
              <rect x={31} y={32} width={15} height={7} rx={3} fill="#cffafe" stroke={OUTLINE} strokeWidth={2.2} />
            </>
          )}

          {/* Mud Splatters on Shirt & Lungi (Scene 2 slip) */}
          {mudSplatter && (
            <g opacity={0.92}>
              <path
                d="M -28 14 C -12 4, 10 20, -2 38 C -18 40, -34 26, -28 14 Z"
                fill="#78350f"
                stroke={OUTLINE}
                strokeWidth={2}
              />
              <circle cx={22} cy={46} r={9} fill="#57361a" stroke={OUTLINE} strokeWidth={2} />
              <path
                d="M -30 92 C -10 86, 16 102, 4 120 C -16 124, -36 108, -30 92 Z"
                fill="#78350f"
                stroke={OUTLINE}
                strokeWidth={2}
              />
              <circle cx={24} cy={126} r={6} fill="#57361a" />
            </g>
          )}

          {/* Braided Jute Rope Coiled Loosely Around Neck (Scene 4 confession) */}
          {juteRopeNeck && (
            <g>
              <path
                d="M -28 -22 C -18 6, 18 6, 28 -22"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={11}
                strokeLinecap="round"
              />
              <path
                d="M -28 -22 C -18 6, 18 6, 28 -22"
                fill="none"
                stroke="#ca8a04"
                strokeWidth={6.5}
                strokeLinecap="round"
              />
              <path
                d="M -24 -18 C -14 2, 14 2, 24 -18"
                fill="none"
                stroke="#a16207"
                strokeWidth={3}
                strokeDasharray="6 5"
                strokeLinecap="round"
              />
              {/* Loose Hanging Rope Tails */}
              <path d="M -8 2 Q -12 24 -16 42" fill="none" stroke={OUTLINE} strokeWidth={8} strokeLinecap="round" />
              <path d="M -8 2 Q -12 24 -16 42" fill="none" stroke="#ca8a04" strokeWidth={4.5} strokeLinecap="round" />
              <path d="M 8 2 Q 14 26 18 46" fill="none" stroke={OUTLINE} strokeWidth={8} strokeLinecap="round" />
              <path d="M 8 2 Q 14 26 18 46" fill="none" stroke="#ca8a04" strokeWidth={4.5} strokeLinecap="round" />
            </g>
          )}

          {/* Yard Broom in Right Hand (Scene 2) */}
          {broomInHand && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(22)`}>
              <BroomProp x={0} y={88} scale={0.9} />
            </g>
          )}

          {/* Bamboo Stick Held Out (Scene 4) */}
          {stickInHand && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(${stickAngleDeg})`}>
              <BambooStickProp x={0} y={40} scale={0.92} />
            </g>
          )}

          {/* Plate of 20 Broken Shards Held in Both Hands (Scene 4) */}
          {plateInHands && (
            <BrokenPotteryShards
              x={0}
              y={t.isKneel ? 36 : 26}
              scale={0.85}
              onPlate={true}
            />
          )}

          {/* Mud Patches on Face */}
          {mudSplatter && (
            <g transform={t.headTransform}>
              <ellipse cx={-24} cy={14} rx={10} ry={6.5} fill="#78350f" stroke={OUTLINE} strokeWidth={1.8} opacity={0.88} />
              <circle cx={26} cy={16} r={5.5} fill="#57361a" opacity={0.85} />
              <ellipse cx={12} cy={-26} rx={7} ry={4.5} fill="#78350f" opacity={0.8} />
            </g>
          )}

          {eyesClosed && (
            <g transform={t.headTransform}>
              <ClosedEyesOverlay skinTone="#dca278" isSide={t.isSide} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. KarimCharacter — করিম মহাজন (50, prosperous merchant & fair chief)
// ---------------------------------------------------------------------------

export interface KarimCharacterProps extends Project7CharacterProps {
  /** Optional reading glasses (default false so brows read cleanly) */
  glasses?: boolean;
  /** Single raised hand holding white panjabi hem to wipe a tear (Scene 5 S89) */
  wipeTearHand?: boolean;
}

export const KarimCharacter: React.FC<KarimCharacterProps> = ({
  glasses = false,
  wipeTearHand = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 43;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.karim;
  const resolvedProps: Project7CharacterProps = wipeTearHand
    ? { ...props, gesture: "cough" }
    : props;

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#f8fafc", // Crisp spotless white panjabi
    outfitAccent: "#fbbf24", // Gold embroidery
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#7f1d1d", // Rich maroon waistcoat
    watch: true,
    glasses,
    mustache: false, // Custom distinguished silver-streaked mustache + trim beard below
    pantsColor: "#f1f5f9",
    skinTone: "#e5b895",
    skinShadow: "#d19d77",
    hairStyle: "receding",
    hairColor: "#475569",
  });

  const t = useRigTransforms(resolvedProps, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(resolvedProps, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Gold Waistcoat Buttons & Pocket-Watch Chain */}
          {!t.isSide && (
            <g>
              {[8, 28, 48].map((by) => (
                <circle
                  key={by}
                  cx={0}
                  cy={by}
                  r={3.2}
                  fill="#fbbf24"
                  stroke={OUTLINE}
                  strokeWidth={1.8}
                />
              ))}
              <path
                d="M -20 56 Q -4 72 16 54"
                fill="none"
                stroke="#fbbf24"
                strokeWidth={3}
                strokeDasharray="4 3"
              />
            </g>
          )}

          {/* Neat Mustache & Distinguished Trim Beard */}
          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 0)" : undefined}>
              <path
                d="M -20 30 C -18 42, -8 48, 0 48 C 8 48, 18 42, 20 30 C 12 36, -12 36, -20 30 Z"
                fill="#475569"
                stroke={OUTLINE}
                strokeWidth={2.6}
              />
              <path
                d="M -18 17 Q -8 10 0 16 Q 8 10 18 17 Q 10 22 0 19 Q -10 22 -18 17 Z"
                fill="#334155"
                stroke={OUTLINE}
                strokeWidth={2.6}
              />
            </g>
          </g>

          {/* White Panjabi Hem Held to Cheek to Wipe Tears (Scene 5 S89) */}
          {wipeTearHand && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y})`}>
              <path
                d="M -6 4 C -4 -14, 4 -24, 10 -18 C 16 -10, 22 14, 26 50 C 12 46, 0 28, -6 4 Z"
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              <path
                d="M 4 -14 Q 10 8 18 44"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <path
                d="M 10 -18 C 16 -10, 22 14, 26 50"
                fill="none"
                stroke="#fbbf24"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle cx={0} cy={0} r={7.5} fill="#d19d77" stroke={OUTLINE} strokeWidth={2.8} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. MoynaCharacter — ময়না বুড়ি (65, affectionate yet mischievous elder neighbour)
// ---------------------------------------------------------------------------

export interface MoynaCharacterProps extends Project7CharacterProps {
  /** Wooden walking cane held in hand (defaults true) */
  cane?: boolean;
  /** Puffed betel-chew cheek + subtle paan lip stain (defaults true) */
  paanCheek?: boolean;
}

export const MoynaCharacter: React.FC<MoynaCharacterProps> = ({
  cane = true,
  paanCheek = true,
  showShadow = true,
  ...props
}) => {
  const frame = useCurrentFrame();
  const blinkOffset = props.blinkOffset ?? 59;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.moyna;

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#fef3c7", // Traditional off-white cotton rural saree
    outfitAccent: "#9d174d", // Deep magenta-maroon border
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#fbcfe8",
    bindi: true,
    earrings: true,
    pantsColor: "#fef3c7",
    skinTone: "#d9a57f",
    skinShadow: "#bf8862",
    hairStyle: "short",
    hairColor: "#cbd5e1", // Silver elder hair (short avoids HairBack block)
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);
  const chewBulge = paanCheek ? Math.sin(frame * 0.35) * 1.6 : 0;

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Silver Hair Bun (`খোঁপা`), Elder Smile Lines & Betel-Chew Cheek */}
          <g transform={t.headTransform}>
            {/* Silver Hair Bun behind/top of head */}
            <circle cx={-34} cy={-26} r={16} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.8} />
            <path d="M -42 -26 Q -34 -34 -26 -26" fill="none" stroke="#94a3b8" strokeWidth={2.2} />

            {/* Subtle Elder Wrinkles */}
            <g stroke="#9a6b4c" strokeWidth={1.8} opacity={0.6} fill="none">
              <path d="M -28 -18 Q -22 -21 -16 -18" />
              <path d="M 16 -18 Q 22 -21 28 -18" />
            </g>

            {/* Soft Betel-Nut Chew Cheek Blush & Subtle Paan Lip Corner */}
            {paanCheek && (
              <g transform={t.isSide ? "translate(10, 2)" : undefined}>
                <ellipse
                  cx={-22}
                  cy={16}
                  rx={10 + chewBulge}
                  ry={8 + chewBulge * 0.6}
                  fill="#d48c70"
                  opacity={0.45}
                />
                <circle cx={-10} cy={26} r={3.2} fill="#dc2626" opacity={0.48} />
              </g>
            )}
          </g>

          {/* Gnarled Wooden Walking Cane (`লাঠি`) */}
          {cane && (() => {
            const caneHand = t.isSide ? t.rightWrist : t.leftWrist;
            const caneLen = Math.max(92, Math.round(t.footShadowY - caneHand.y - 3));
            const hookPath = t.isSide
              ? `M 0 0 C 8 -14, 18 -6, 15 10 L 15 ${caneLen}`
              : `M 0 0 C -10 -14, -22 -4, -18 12 L -18 ${caneLen}`;
            const tipX = t.isSide ? 15 : -18;
            return (
              <g transform={`translate(${caneHand.x}, ${caneHand.y})`}>
                <path
                  d={hookPath}
                  fill="none"
                  stroke={OUTLINE}
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                <path
                  d={hookPath}
                  fill="none"
                  stroke="#78350f"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                />
                <ellipse cx={tipX} cy={caneLen + 2} rx={5} ry={3} fill="#1e293b" />
              </g>
            );
          })()}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. FairVisitorCharacter — Reusable Boishakhi Mela crowd visitor (Scene 7)
// ---------------------------------------------------------------------------

export interface FairVisitorCharacterProps extends Project7CharacterProps {
  variant?: "cityBabu" | "villageWoman" | "villageYouth" | "fairChild";
}

export const FairVisitorCharacter: React.FC<FairVisitorCharacterProps> = ({
  variant = "cityBabu",
  showShadow = true,
  ...props
}) => {
  const baseScale =
    variant === "fairChild" ? 0.72 : CHARACTER_BASE_SCALES.visitor;
  const effectiveScale = (props.scale ?? 1) * baseScale;
  const blinkOffset = props.blinkOffset ?? 71;

  const appearance: CharacterAppearance =
    variant === "cityBabu"
      ? resolveCharacterAppearance("modernYouth", {
          outfit: "kurta",
          outfitColor: "#fef08a",
          outfitAccent: "#b45309",
          collarStyle: "embroideredKurta",
          vest: true,
          vestColor: "#1e293b",
          glasses: true,
          watch: true,
          pantsColor: "#f8fafc",
        })
      : variant === "villageWoman"
        ? resolveCharacterAppearance("mother", {
            outfit: "saree",
            outfitColor: "#fb7185",
            outfitAccent: "#9f1239",
            shawlColor: "#fecdd3",
            hairColor: "#1e293b",
          })
        : variant === "fairChild"
          ? resolveCharacterAppearance("schoolStudent", {
              outfit: "shirt",
              outfitColor: "#38bdf8",
              outfitAccent: "#0284c7",
              schoolBackpack: false,
              collarStyle: "buttonShirt",
              hairStyle: "child",
              pantsColor: "#1e293b",
            })
          : resolveCharacterAppearance("worker", {
              outfit: "shirt",
              outfitColor: "#16a34a",
              outfitAccent: "#14532d",
              sleeveColor: "#22c55e",
              pantsColor: "#334155",
            });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. MischievousGoat — নাদুসনুদুস দুষ্টু কালো ছাগল (Scene 2 comic catalyst)
// ---------------------------------------------------------------------------

export interface MischievousGoatProps {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  /** Alias for flipX */
  flip?: boolean;
  pose?: "idle" | "chew" | "run" | "duck" | "bolt";
  walkPhase?: number;
  showShadow?: boolean;
}

export const MischievousGoat: React.FC<MischievousGoatProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  flip = false,
  pose = "idle",
  walkPhase,
  showShadow = true,
}) => {
  const frame = useCurrentFrame();
  const resolvedFlip = flipX || flip;
  const sx = resolvedFlip ? -scale : scale;

  const isRunning = pose === "run" || pose === "bolt";
  const isDuck = pose === "duck";
  const isChew = pose === "chew";

  const phase =
    walkPhase ?? (isRunning ? frame * 0.65 : isChew ? 0 : Math.sin(frame * 0.08) * 0.15);
  const legA = isRunning ? Math.sin(phase) * 34 : 0;
  const legB = isRunning ? -Math.sin(phase) * 34 : 0;
  const runBounce = isRunning ? Math.abs(Math.sin(phase)) * 7 : 0;
  const duckSquashY = isDuck ? 0.68 : 1;
  const duckSquashX = isDuck ? 1.14 : 1;
  const tailWag = Math.sin(frame * (isRunning ? 0.8 : 0.25)) * 22;
  const jawChew = isChew ? Math.sin(frame * 0.55) * 3.5 : 0;
  const headDropY = isChew ? 18 : isDuck ? 20 : 0;
  const headRot = isChew ? 24 : isDuck ? 16 : pose === "bolt" ? -14 : -4;

  return (
    <g transform={`translate(${x}, ${y}) scale(${sx}, ${scale})`}>
      {showShadow && (
        <ellipse
          cx={0}
          cy={2}
          rx={isDuck ? 62 : 54}
          ry={10}
          fill="rgba(2, 6, 23, 0.32)"
        />
      )}

      <g
        transform={`translate(0, ${-runBounce}) scale(${duckSquashX}, ${duckSquashY})`}
      >
        {/* Back Legs */}
        <g transform={`translate(-34, -38) rotate(${legB})`}>
          <rect x={-5.5} y={0} width={11} height={38} rx={4} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-6} y={32} width={12} height={7} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={2.5} />
        </g>
        <g transform={`translate(24, -38) rotate(${legA})`}>
          <rect x={-5.5} y={0} width={11} height={38} rx={4} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={-6} y={32} width={12} height={7} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={2.5} />
        </g>

        {/* Perky Wagging Tail */}
        <g transform={`translate(-48, -68) rotate(${-28 + tailWag})`}>
          <path
            d="M 0 0 C -12 -18, -22 -14, -14 4 Z"
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
        </g>

        {/* Plump Black/Charcoal Body (`নাদুসনুদুস ছাগল`) */}
        <path
          d="M -52 -56 C -54 -84, 28 -86, 42 -68 C 52 -52, 46 -30, 26 -30 L -34 -30 C -48 -30, -52 -42, -52 -56 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Subtle Charcoal Highlight & Belly Shadow */}
        <path
          d="M -38 -74 Q 0 -80 28 -68"
          fill="none"
          stroke="#475569"
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.45}
        />

        {/* Front Legs */}
        <g transform={`translate(-22, -36) rotate(${legA})`}>
          <rect x={-6} y={0} width={12} height={36} rx={4} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.8} />
          <rect x={-6.5} y={30} width={13} height={7} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={2.5} />
        </g>
        <g transform={`translate(34, -36) rotate(${legB})`}>
          <rect x={-6} y={0} width={12} height={36} rx={4} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.8} />
          <rect x={-6.5} y={30} width={13} height={7} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={2.5} />
        </g>

        {/* Neck & Red Collar with Brass Bell */}
        <path
          d="M 24 -66 L 44 -90 L 58 -78 L 40 -46 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <path d="M 30 -72 L 50 -56" stroke="#dc2626" strokeWidth={6} strokeLinecap="round" />
        <circle cx={46} cy={-54} r={5.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.4} />

        {/* Head */}
        <g transform={`translate(54, ${-88 + headDropY}) rotate(${headRot})`}>
          {/* Floppy Back Ear */}
          <ellipse
            cx={-14}
            cy={-2}
            rx={13}
            ry={6}
            transform="rotate(-32 -14 -2)"
            fill="#334155"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />

          {/* Curved Horns */}
          <path
            d="M -4 -14 Q -18 -34 -30 -24"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <path
            d="M -4 -14 Q -18 -34 -30 -24"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <path
            d="M 4 -15 Q -8 -36 -20 -28"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <path
            d="M 4 -15 Q -8 -36 -20 -28"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={4}
            strokeLinecap="round"
          />

          {/* Goat Snout & Cranium */}
          <path
            d="M -14 -14 C -14 -24, 14 -22, 18 -10 L 34 2 C 36 12, 26 18, 12 16 L -8 14 C -16 10, -16 -4, -14 -14 Z"
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={4.2}
            strokeLinejoin="round"
          />

          {/* Mischievous Goatee Beard & Chewing Jaw */}
          <path
            d={`M 12 ${14 + jawChew * 0.5} L 20 ${26 + jawChew * 0.8} L 6 ${18 + jawChew * 0.4} Z`}
            fill="#475569"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          {isChew && (
            <g>
              <line x1={28} y1={10} x2={42} y2={16} stroke="#eab308" strokeWidth={3} strokeLinecap="round" />
              <line x1={26} y1={12} x2={38} y2={20} stroke="#ca8a04" strokeWidth={2.5} strokeLinecap="round" />
            </g>
          )}

          {/* Floppy Front Ear */}
          <ellipse
            cx={-6}
            cy={4}
            rx={13}
            ry={6}
            transform="rotate(38 -6 4)"
            fill="#334155"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />

          {/* Expressive Goat Eye */}
          <circle cx={10} cy={-5} r={5.5} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.2} />
          <rect
            x={8}
            y={-6.5}
            width={5}
            height={pose === "bolt" ? 4 : 2.5}
            rx={1}
            fill={OUTLINE}
          />
          {pose === "bolt" && (
            <path d="M 18 -16 L 26 -24 M 24 -12 L 34 -16" stroke="#ef4444" strokeWidth={2.5} strokeLinecap="round" />
          )}
        </g>
      </g>
    </g>
  );
};
