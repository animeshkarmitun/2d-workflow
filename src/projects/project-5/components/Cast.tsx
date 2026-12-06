import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CharacterRig,
  type CharacterAppearance,
  type CharacterProps,
} from "../../../components/Characters";
import {
  BambooCaneProp,
  NewspaperProp,
  PocketRadioProp,
  RedRibbonProp,
  SlateProp,
  SpringProp,
  TiffinCarrierProp,
  UmbrellaProp,
} from "./Props";

const OUTLINE = "#0f172a";

export const CHARACTER_BASE_SCALES = {
  habib: 1.0,
  kashem: 1.06,
  montu: 0.83,
  master: 1.02,
  dadu: 0.98,
  nitai: 0.97,
  rokeya: 0.95,
  morjina: 0.94,
  nupur: 0.72,
  shapla: 0.77,
  bablu: 0.78,
  kalachan: 1.0,
} as const;

export type Project5CharacterId = keyof typeof CHARACTER_BASE_SCALES;

/**
 * Returns the exact `y` prop to place a character's feet cleanly on `groundY` (default 695).
 * Note: `KalachanGoat` anchors its hooves directly at local `y = 0`, so `groundYFor("kalachan", groundY)` returns `groundY`.
 */
export function groundYFor(
  character: Project5CharacterId,
  groundY = 695,
  scale = 1
): number {
  if (character === "kalachan") {
    return Math.round(groundY);
  }
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export interface Project5CharacterProps extends CharacterProps {
  /** Alias for `flipX` so scene animators can use either `flip` or `flipX`. */
  flip?: boolean;
}

interface ComputedRigTransforms {
  rootTransform: string;
  bodyTransform: string;
  headTransform: string;
  leftLegTransform: string;
  rightLegTransform: string;
  leftArmRot: number;
  rightArmRot: number;
  leftWrist: { x: number; y: number };
  rightWrist: { x: number; y: number };
  leftShoulder: { x: number; y: number };
  rightShoulder: { x: number; y: number };
  leftElbow: { x: number; y: number };
  rightElbow: { x: number; y: number };
  isSide: boolean;
  isKneel: boolean;
}

/**
 * Replicates CharacterRig's exact root/leg/torso/head/wrist transforms so custom
 * cel-shaded overlays stay locked to `bodyLean`, `headTilt`, `flip`, `squashX/Y`, `walkPhase`, and `gesture`.
 */
function useRigTransforms(
  props: Project5CharacterProps,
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
      leftArmRot: backSwing,
      rightArmRot: frontSwing,
      leftShoulder: { x: -8, y: -5 },
      rightShoulder: { x: 10, y: -5 },
      leftElbow: {
        x: -8 - Math.sin(backRad) * 34,
        y: -5 + Math.cos(backRad) * 34,
      },
      rightElbow: {
        x: 10 - Math.sin(frontRad) * 34,
        y: -5 + Math.cos(frontRad) * 34,
      },
      leftWrist: {
        x: -8 - Math.sin(backRad) * 64,
        y: -5 + Math.cos(backRad) * 64,
      },
      rightWrist: {
        x: 10 - Math.sin(frontRad) * 66,
        y: -5 + Math.cos(frontRad) * 66,
      },
      isSide: true,
      isKneel: false,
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
      leftArmRot: 12,
      rightArmRot: -12,
      leftShoulder: { x: -36, y: -6 },
      rightShoulder: { x: 36, y: -6 },
      leftElbow: { x: -54, y: 24 },
      rightElbow: { x: 54, y: 24 },
      leftWrist: { x: -23, y: handY - 3 },
      rightWrist: { x: 23, y: handY - 3 },
      isSide: false,
      isKneel: true,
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

  let leftElbow = {
    x: -39 - Math.sin(lRad) * 34,
    y: -10 + Math.cos(lRad) * 34,
  };
  let leftWrist = {
    x: -39 - Math.sin(lRad) * 68,
    y: -10 + Math.cos(lRad) * 68,
  };
  let rightElbow = {
    x: 39 - Math.sin(rRad) * 34,
    y: -10 + Math.cos(rRad) * 34,
  };
  let rightWrist = {
    x: 39 - Math.sin(rRad) * 68,
    y: -10 + Math.cos(rRad) * 68,
  };

  if (!pointingRight) {
    if (gesture === "plead") {
      leftElbow = { x: -56, y: 26 };
      leftWrist = { x: -27, y: 19 + gestureBob * 0.5 };
      rightElbow = { x: 56, y: 26 };
      rightWrist = { x: 27, y: 19 + gestureBob * 0.5 };
    } else if (gesture === "handOnHeart") {
      rightElbow = { x: 56, y: 24 };
      rightWrist = { x: 20, y: 15 };
    } else if (gesture === "holdHandLeft") {
      leftElbow = { x: -58, y: 22 };
      leftWrist = { x: -72, y: 44 };
    } else if (gesture === "holdHandRight") {
      rightElbow = { x: 58, y: 22 };
      rightWrist = { x: 72, y: 44 };
    } else if (gesture === "coverFace") {
      leftElbow = { x: -58, y: -14 };
      leftWrist = { x: -25, y: -57 + gestureBob * 0.3 };
      rightElbow = { x: 58, y: -14 };
      rightWrist = { x: 25, y: -57 + gestureBob * 0.3 };
    } else if (gesture === "handsOnHead") {
      leftElbow = { x: -68, y: -68 };
      leftWrist = { x: -37, y: -105 + gestureBob * 0.3 };
      rightElbow = { x: 68, y: -68 };
      rightWrist = { x: 37, y: -105 + gestureBob * 0.3 };
    } else if (gesture === "cough") {
      rightElbow = { x: 56, y: -12 };
      rightWrist = { x: 21, y: -41 + Math.sin(frame * 0.6) * 3 };
    }
  }

  return {
    rootTransform: `translate(${x + shakeX}, ${y + shakeY}) scale(${sx}, ${effectiveScale}) translate(0, 182) scale(${squashX}, ${squashY}) translate(0, -182)`,
    bodyTransform: `translate(0, ${breathY}) rotate(${bodyLean})`,
    headTransform: `translate(0, ${-74 + talkBobY}) rotate(${effectiveHeadTilt})`,
    leftLegTransform: `translate(-15, 92) rotate(${legSwing})`,
    rightLegTransform: `translate(15, 92) rotate(${-legSwing})`,
    leftArmRot,
    rightArmRot: pointingRight ? -78 + pointShake : rightArmRot,
    leftWrist,
    rightWrist,
    leftShoulder: { x: -39, y: -10 },
    rightShoulder: { x: 39, y: -10 },
    leftElbow,
    rightElbow,
    isSide: false,
    isKneel: false,
  };
}

function forwardRigProps(
  props: Project5CharacterProps,
  effectiveScale: number,
  blinkOffset: number,
  appearance: CharacterAppearance
): CharacterProps {
  const { flip, flipX, scale: _s, appearance: customApp, ...rest } = props;
  return {
    blinkOffset,
    ...rest,
    scale: effectiveScale,
    flipX: flipX ?? Boolean(flip),
    appearance: { ...appearance, ...customApp },
  };
}

/**
 * Shared Checkered Lungi / Dhoti + Sandals overlay.
 */
const LungiOverlay: React.FC<{
  t: ComputedRigTransforms;
  baseColor: string;
  stripeColor?: string;
  checkColor?: string;
  borderColor?: string;
  sandalColor?: string;
  fineChecks?: boolean;
}> = ({
  t,
  baseColor,
  stripeColor,
  checkColor,
  borderColor = "#0f172a",
  sandalColor = "#78350f",
  fineChecks = false,
}) => {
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
          <g opacity={0.45} stroke={checkColor} strokeWidth={fineChecks ? 1.8 : 2.5}>
            <line x1={-34} y1={92} x2={34} y2={92} />
            <line x1={-36} y1={112} x2={36} y2={112} />
            <line x1={-16} y1={72} x2={-18} y2={134} />
            <line x1={0} y1={72} x2={0} y2={134} />
            <line x1={16} y1={72} x2={18} y2={134} />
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
            <ellipse cx={6} cy={82} rx={17} ry={6.5} fill={sandalColor} stroke={OUTLINE} strokeWidth={3} />
          </g>
          <g transform={t.rightLegTransform}>
            <ellipse cx={7} cy={82} rx={17} ry={6.5} fill={sandalColor} stroke={OUTLINE} strokeWidth={3} />
          </g>
          <path
            d="M -28 74 L 32 74 L 38 164 C 20 168, -22 168, -34 164 Z"
            fill={baseColor}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          {checkColor && (
            <g opacity={0.45} stroke={checkColor} strokeWidth={fineChecks ? 1.8 : 2.6}>
              <line x1={-28} y1={96} x2={32} y2={96} />
              <line x1={-30} y1={120} x2={34} y2={120} />
              <line x1={-32} y1={144} x2={36} y2={144} />
              <line x1={-12} y1={74} x2={-14} y2={165} />
              <line x1={4} y1={74} x2={6} y2={165} />
              <line x1={20} y1={74} x2={22} y2={165} />
            </g>
          )}
          {stripeColor && (
            <line x1={-31} y1={154} x2={35} y2={154} stroke={stripeColor} strokeWidth={4.5} />
          )}
          <line x1={-27} y1={77} x2={31} y2={77} stroke={borderColor} strokeWidth={3} opacity={0.7} />
        </g>
      </g>
    );
  }

  return (
    <g transform={t.rootTransform}>
      <g transform={t.leftLegTransform}>
        <ellipse cx={2} cy={82} rx={16} ry={6.8} fill={sandalColor} stroke={OUTLINE} strokeWidth={3} />
      </g>
      <g transform={t.rightLegTransform}>
        <ellipse cx={2} cy={82} rx={16} ry={6.8} fill={sandalColor} stroke={OUTLINE} strokeWidth={3} />
      </g>

      <g transform={t.bodyTransform}>
        <path
          d="M -42 74 L 42 74 L 44 165 C 22 168, -22 168, -44 165 Z"
          fill={baseColor}
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {checkColor && (
          <g opacity={0.48} stroke={checkColor} strokeWidth={fineChecks ? 1.8 : 2.6}>
            {(fineChecks ? [88, 102, 116, 130, 144, 156] : [96, 118, 140]).map((ly) => (
              <line key={ly} x1={-42} y1={ly} x2={42} y2={ly} />
            ))}
            {(fineChecks ? [-30, -18, -6, 6, 18, 30] : [-26, -9, 9, 26]).map((lx) => (
              <line key={lx} x1={lx} y1={74} x2={lx * 1.05} y2={166} />
            ))}
          </g>
        )}
        <path d="M -2 74 L -4 166" fill="none" stroke={OUTLINE} strokeWidth={2.4} opacity={0.45} />
        {stripeColor && (
          <line x1={-43} y1={155} x2={43} y2={155} stroke={stripeColor} strokeWidth={4.5} />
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

// ---------------------------------------------------------------------------
// 1. HabibCharacter — 42yo tea-stall owner (adds pocketPapers?: 0 | 1 | 2)
// ---------------------------------------------------------------------------

export type GamchaMode = "shoulder" | "inHand" | "raisedSnap" | "coverFace" | "none";

export interface HabibCharacterProps extends Project5CharacterProps {
  gamchaMode?: GamchaMode;
  gamchaInHand?: boolean;
  /** Number of folded paper slips peeking from chest pocket (0, 1, or 2 in S43-S51) */
  pocketPapers?: 0 | 1 | 2;
}

export const HabibCharacter: React.FC<HabibCharacterProps> = ({
  gamchaMode,
  gamchaInHand = false,
  pocketPapers = 0,
  ...props
}) => {
  const frame = useCurrentFrame();
  const blinkOffset = props.blinkOffset ?? 18;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.habib;
  const skinTone = "#dca278";
  const skinShadow = "#c98b60";

  const resolvedGamcha: GamchaMode =
    gamchaMode ?? (gamchaInHand ? "inHand" : "shoulder");

  const appearance: CharacterAppearance = {
    outfit: "shirt",
    outfitColor: "#f8fafc",
    outfitAccent: "#e2e8f0",
    sleeveColor: skinTone,
    collarStyle: "plain",
    pantsColor: "#1d4ed8",
    skinTone,
    skinShadow,
    hairStyle: "short",
    hairColor: "#0f172a",
    mustache: false,
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);
  const snapWave = Math.sin(frame * 0.55) * 14;

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay
        t={t}
        baseColor="#1e40af"
        checkColor="#f8fafc"
        stripeColor="#f8fafc"
        sandalColor="#451a03"
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {!t.isSide && (
            <>
              <path
                d="M -20 -22 C -16 8, 16 8, 20 -22 Z"
                fill={skinTone}
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              <path d="M -38 -18 Q -30 4 -39 20" fill="none" stroke={OUTLINE} strokeWidth={2.4} />
              <path d="M 38 -18 Q 30 4 39 20" fill="none" stroke={OUTLINE} strokeWidth={2.4} />
            </>
          )}

          {/* Chest Pocket + Optional Folded Papers (S43-S51) */}
          {!t.isSide ? (
            <g transform="translate(21, 16)">
              {pocketPapers >= 1 && (
                <g transform="translate(-4, -13) rotate(-8)">
                  <rect x={-7} y={0} width={14} height={15} rx={1.5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2} />
                  <line x1={-4} y1={5} x2={4} y2={5} stroke="#94a3b8" strokeWidth={1.4} />
                </g>
              )}
              {pocketPapers === 2 && (
                <g transform="translate(4, -15) rotate(10)">
                  <rect x={-7} y={0} width={14} height={16} rx={1.5} fill="#fef9c3" stroke={OUTLINE} strokeWidth={2} />
                  <line x1={-4} y1={5} x2={4} y2={5} stroke="#94a3b8" strokeWidth={1.4} />
                </g>
              )}
              <path
                d="M -11 0 L 11 0 L 11 16 L 0 21 L -11 16 Z"
                fill="#f1f5f9"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
            </g>
          ) : (
            <g transform="translate(14, 16)">
              {pocketPapers >= 1 && (
                <rect x={-5} y={-12} width={10} height={13} rx={1.5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.8} />
              )}
              {pocketPapers === 2 && (
                <rect x={0} y={-14} width={10} height={14} rx={1.5} fill="#fef9c3" stroke={OUTLINE} strokeWidth={1.8} />
              )}
              <path d="M -8 0 L 8 0 L 8 15 L 0 19 L -8 15 Z" fill="#f1f5f9" stroke={OUTLINE} strokeWidth={2} />
            </g>
          )}

          {/* Gamcha draped on left shoulder */}
          {resolvedGamcha === "shoulder" && (
            <g>
              {t.isSide ? (
                <path
                  d="M -24 -22 L -6 -22 L -4 48 L -28 42 Z"
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={3.2}
                />
              ) : (
                <g>
                  <path
                    d="M -35 -23 C -24 -26, -15 -23, -15 -18 L -14 48 L -34 44 Z"
                    fill="#dc2626"
                    stroke={OUTLINE}
                    strokeWidth={3.2}
                  />
                  <line x1={-32} y1={-4} x2={-15} y2={-4} stroke="#fef2f2" strokeWidth={2.2} opacity={0.75} />
                  <line x1={-32} y1={14} x2={-15} y2={14} stroke="#fef2f2" strokeWidth={2.2} opacity={0.75} />
                  <line x1={-32} y1={32} x2={-15} y2={32} stroke="#fef2f2" strokeWidth={2.2} opacity={0.75} />
                  <line x1={-25} y1={-22} x2={-24} y2={45} stroke="#fef2f2" strokeWidth={2} opacity={0.7} />
                </g>
              )}
            </g>
          )}

          {/* Crumpled gamcha held in right hand */}
          {resolvedGamcha === "inHand" && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y})`}>
              <path
                d="M -18 -14 C -8 -22, 16 -18, 18 -4 C 22 14, 6 24, -12 18 C -22 12, -24 -4, -18 -14 Z"
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={3.2}
              />
              <line x1={-12} y1={-4} x2={12} y2={0} stroke="#fef2f2" strokeWidth={2} opacity={0.75} />
              <line x1={-10} y1={8} x2={10} y2={10} stroke="#fef2f2" strokeWidth={2} opacity={0.75} />
            </g>
          )}

          {/* Angry raised & snapping gamcha */}
          {resolvedGamcha === "raisedSnap" && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(${(-24 + snapWave * 0.6).toFixed(1)})`}>
              <path
                d={`M -6 4 C 12 -24, 34 ${-54 + snapWave}, 56 ${-68 - snapWave * 0.5} L 68 ${-42 - snapWave * 0.3} C 46 ${-28 + snapWave * 0.6}, 22 6, 4 16 Z`}
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={3.4}
                strokeLinejoin="round"
              />
              <line x1={16} y1={-16} x2={46} y2={-48 - snapWave * 0.3} stroke="#fef2f2" strokeWidth={2.2} opacity={0.8} />
              <path d="M 62 -74 Q 76 -62 72 -46" fill="none" stroke="#fef08a" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
            </g>
          )}

          {/* Thick black mustache + optional coverFace gamcha */}
          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 2)" : undefined}>
              <path
                d="M -21 18 C -15 8, -4 10, 0 15 C 4 10, 15 8, 21 18 C 12 22, 4 19, 0 18 C -4 19, -12 22, -21 18 Z"
                fill="#0f172a"
                stroke={OUTLINE}
                strokeWidth={2}
              />
            </g>

            {resolvedGamcha === "coverFace" && (
              <g transform="translate(0, 12)">
                <path
                  d="M -42 -12 C -24 -20, 24 -20, 42 -12 L 46 38 C 20 46, -20 46, -46 38 Z"
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={3.4}
                />
                <line x1={-38} y1={6} x2={38} y2={6} stroke="#fef2f2" strokeWidth={2.2} opacity={0.75} />
                <line x1={-40} y1={22} x2={40} y2={22} stroke="#fef2f2" strokeWidth={2.2} opacity={0.75} />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. KashemCharacter (NEW) — 42yo rival-turned-partner tea-stall owner (scale: 1.06)
// ---------------------------------------------------------------------------

export interface KashemCharacterProps extends Project5CharacterProps {
  /** Tiny coiled spring snagged on his sunglasses pushed up on head */
  springOnGlasses?: boolean;
}

export const KashemCharacter: React.FC<KashemCharacterProps> = ({
  springOnGlasses = false,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 23;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.kashem;
  const skinTone = "#A97A50";
  const skinShadow = "#8E633D";

  const appearance: CharacterAppearance = {
    outfit: "shirt",
    outfitColor: "#F7C600",
    outfitAccent: "#E8743B",
    sleeveColor: skinShadow, // half-sleeves rendered below
    collarStyle: "buttonShirt",
    pantsColor: "#7B1E2B",
    skinTone,
    skinShadow,
    hairStyle: "short",
    hairColor: "#111111",
    watch: false,
    mustache: false,
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const FloralCluster: React.FC<{ cx: number; cy: number; s?: number }> = ({
    cx,
    cy,
    s = 1,
  }) => (
    <g transform={`translate(${cx}, ${cy}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((ang) => (
        <ellipse
          key={ang}
          cx={0}
          cy={-5}
          rx={2.8}
          ry={4.5}
          fill="#E8743B"
          transform={`rotate(${ang})`}
          opacity={0.88}
        />
      ))}
      <circle cx={0} cy={0} r={2.4} fill="#7B1E2B" />
    </g>
  );

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      {/* Maroon check lungi (#7B1E2B) */}
      <LungiOverlay
        t={t}
        baseColor="#7B1E2B"
        checkColor="#F7C600"
        stripeColor="#E8743B"
        borderColor="#450a0a"
        sandalColor="#1e293b"
        fineChecks={true}
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Bright yellow half-shirt sleeves (#F7C600) */}
          <line x1={t.leftShoulder.x} y1={t.leftShoulder.y} x2={t.leftElbow.x} y2={t.leftElbow.y} stroke={OUTLINE} strokeWidth={25} strokeLinecap="round" />
          <line x1={t.leftShoulder.x} y1={t.leftShoulder.y} x2={t.leftElbow.x} y2={t.leftElbow.y} stroke="#F7C600" strokeWidth={17} strokeLinecap="round" />
          <line x1={t.rightShoulder.x} y1={t.rightShoulder.y} x2={t.rightElbow.x} y2={t.rightElbow.y} stroke={OUTLINE} strokeWidth={25} strokeLinecap="round" />
          <line x1={t.rightShoulder.x} y1={t.rightShoulder.y} x2={t.rightElbow.x} y2={t.rightElbow.y} stroke="#F7C600" strokeWidth={17} strokeLinecap="round" />

          {/* Floral shirt patterns (#E8743B) & explicitly EMPTY breast pocket */}
          {!t.isSide ? (
            <g>
              <FloralCluster cx={-22} cy={4} s={1.05} />
              <FloralCluster cx={-18} cy={44} s={0.9} />
              <FloralCluster cx={20} cy={48} s={1.05} />
              <FloralCluster cx={4} cy={28} s={0.8} />
              {/* Half-tucked shirt hem peeking slightly at waist */}
              <path
                d="M -38 72 Q -18 82 2 74 L 18 74 L 22 68 L -38 68 Z"
                fill="#F7C600"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              {/* Explicitly EMPTY breast pocket */}
              <path
                d="M 11 12 L 32 12 L 32 29 L 21.5 34 L 11 29 Z"
                fill="#FDE047"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
              <line x1={13} y1={15} x2={30} y2={15} stroke="#E8743B" strokeWidth={1.6} opacity={0.75} />
            </g>
          ) : (
            <g>
              <FloralCluster cx={-8} cy={18} s={0.95} />
              <FloralCluster cx={10} cy={44} s={0.85} />
              {/* Empty side breast pocket */}
              <path
                d="M 8 14 L 24 14 L 24 29 L 16 33 L 8 29 Z"
                fill="#FDE047"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
            </g>
          )}

          {/* Gold Watch (#D4AF37) on right wrist */}
          <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(${t.rightArmRot})`}>
            <rect x={-9.5} y={-5} width={19} height={6.5} rx={2} fill="#D4AF37" stroke={OUTLINE} strokeWidth={2} />
            <circle cx={0} cy={-2} r={4.2} fill="#FEF08A" stroke={OUTLINE} strokeWidth={1.8} />
          </g>

          {/* Head: Oiled swept-back puffed hair, pencil mustache, black sunglasses pushed up on head */}
          <g transform={t.headTransform}>
            {/* Oiled swept-back puffed hair (#111111) */}
            <path
              d="M -47 -10 C -50 -46, -24 -64, 4 -62 C 30 -60, 50 -42, 47 -10 C 34 -26, 12 -30, -10 -24 C -28 -26, -38 -20, -47 -10 Z"
              fill="#111111"
              stroke={OUTLINE}
              strokeWidth={3.8}
            />
            {/* Glossy oil shine streaks */}
            <path
              d="M -22 -48 Q 4 -54 28 -40"
              fill="none"
              stroke="#64748b"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <path
              d="M -14 -40 Q 6 -45 22 -34"
              fill="none"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeLinecap="round"
            />

            {/* Thin pencil mustache */}
            <g transform={t.isSide ? "translate(10, 2)" : undefined}>
              <path
                d="M -18 17 Q -8 12 0 16 Q 8 12 18 17"
                fill="none"
                stroke="#111111"
                strokeWidth={3.4}
                strokeLinecap="round"
              />
            </g>

            {/* Black sunglasses pushed up on head (#111111) */}
            <g transform={t.isSide ? "translate(8, -32) rotate(-14)" : "translate(0, -35)"}>
              <rect x={-36} y={-10} width={28} height={17} rx={6} fill="#111111" stroke={OUTLINE} strokeWidth={2.8} />
              <rect x={8} y={-10} width={28} height={17} rx={6} fill="#111111" stroke={OUTLINE} strokeWidth={2.8} />
              <line x1={-8} y1={-4} x2={8} y2={-4} stroke="#111111" strokeWidth={4} />
              <line x1={-44} y1={-4} x2={-36} y2={-4} stroke="#111111" strokeWidth={3.5} />
              <line x1={36} y1={-4} x2={44} y2={-4} stroke="#111111" strokeWidth={3.5} />
              {/* Lens glare */}
              <line x1={-30} y1={-6} x2={-20} y2={2} stroke="#94a3b8" strokeWidth={2} strokeLinecap="round" />
              <line x1={14} y1={-6} x2={24} y2={2} stroke="#94a3b8" strokeWidth={2} strokeLinecap="round" />

              {springOnGlasses && (
                <SpringProp x={20} y={-24} scale={0.82} rot={18} sprung={true} />
              )}
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. MontuCharacter — 12yo boy assistant (adds sootFace?: boolean for S17-S20)
// ---------------------------------------------------------------------------

export interface MontuCharacterProps extends Project5CharacterProps {
  /** Soot smudges on face & hands after radio smoke mishap (S17-S20) */
  sootFace?: boolean;
}

export const MontuCharacter: React.FC<MontuCharacterProps> = ({
  sootFace = false,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 31;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.montu;
  const skinTone = "#dca278";
  const skinShadow = "#c98b60";

  const appearance: CharacterAppearance = {
    outfit: "shirt",
    outfitColor: "#c25951",
    outfitAccent: "#9e3b39",
    sleeveColor: "#b94a48",
    collarStyle: "buttonShirt",
    pantsColor: skinShadow,
    skinTone,
    skinShadow,
    hairStyle: "short",
    hairColor: "#0f172a",
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const renderBareFoot = (cx: number, cy: number, side = false) => (
    <g>
      <ellipse
        cx={cx}
        cy={cy}
        rx={side ? 16 : 15}
        ry={7.5}
        fill={skinTone}
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      <line x1={cx + 8} y1={cy - 2} x2={cx + 12} y2={cy - 1} stroke={OUTLINE} strokeWidth={1.6} />
      <line x1={cx + 7} y1={cy + 2} x2={cx + 11} y2={cy + 2} stroke={OUTLINE} strokeWidth={1.6} />
    </g>
  );

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        {t.isKneel ? (
          <g>
            <ellipse cx={-12} cy={129} rx={26} ry={11} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={-28} y={76} width={30} height={42} rx={8} fill="#a17a43" stroke={OUTLINE} strokeWidth={3.8} />
            <rect x={3} y={76} width={30} height={42} rx={8} fill="#a17a43" stroke={OUTLINE} strokeWidth={3.8} />
          </g>
        ) : t.isSide ? (
          <g transform={t.bodyTransform}>
            <g transform={t.leftLegTransform}>
              <rect x={-12} y={-2} width={24} height={44} rx={6} fill="#8a6736" stroke={OUTLINE} strokeWidth={3.6} />
              {renderBareFoot(6, 82, true)}
            </g>
            <g transform={t.rightLegTransform}>
              <rect x={-12} y={-2} width={24} height={44} rx={6} fill="#a17a43" stroke={OUTLINE} strokeWidth={3.6} />
              {renderBareFoot(7, 82, true)}
            </g>
          </g>
        ) : (
          <>
            <g transform={t.leftLegTransform}>
              <rect x={-14} y={-2} width={28} height={42} rx={6} fill="#a17a43" stroke={OUTLINE} strokeWidth={3.8} />
              {renderBareFoot(2, 82)}
            </g>
            <g transform={t.rightLegTransform}>
              <rect x={-14} y={-2} width={28} height={42} rx={6} fill="#a17a43" stroke={OUTLINE} strokeWidth={3.8} />
              {renderBareFoot(2, 82)}
            </g>
          </>
        )}

        <g transform={t.bodyTransform}>
          {!t.isSide && !t.isKneel && (
            <path
              d="M -47 78 L 47 78 L 49 98 C 30 102, -30 102, -49 98 Z"
              fill="#c25951"
              stroke={OUTLINE}
              strokeWidth={4}
            />
          )}

          {sootFace && (
            <g opacity={0.62}>
              <circle cx={t.leftWrist.x} cy={t.leftWrist.y} r={8} fill="#1e293b" />
              <circle cx={t.rightWrist.x} cy={t.rightWrist.y} r={8} fill="#1e293b" />
            </g>
          )}

          <g transform={t.headTransform}>
            <path
              d="M -44 -20 L -50 -44 L -30 -38 L -22 -64 L -6 -48 L 6 -68 L 18 -48 L 36 -58 L 38 -36 L 50 -40 L 44 -16 C 28 -30, -28 -30, -44 -20 Z"
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />

            {/* Soot face smudges for S17-S20 */}
            {sootFace && (
              <g opacity={0.68}>
                <ellipse cx={-22} cy={14} rx={12} ry={8} fill="#1e293b" transform="rotate(-12 -22 14)" />
                <ellipse cx={20} cy={16} rx={11} ry={7} fill="#334155" transform="rotate(14 20 16)" />
                <ellipse cx={-4} cy={-16} rx={14} ry={6} fill="#1e293b" />
                <ellipse cx={8} cy={8} rx={7} ry={4.5} fill="#334155" />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. DaduCharacter — 70yo Rahim Dadu
// ---------------------------------------------------------------------------

export interface DaduCharacterProps extends Project5CharacterProps {
  withCane?: boolean;
  withRadio?: boolean;
}

export const DaduCharacter: React.FC<DaduCharacterProps> = ({
  withCane = false,
  withRadio = false,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 54;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.dadu;

  const appearance: CharacterAppearance = {
    outfit: "kurta",
    outfitColor: "#f8fafc",
    outfitAccent: "#cbd5e1",
    collarStyle: "embroideredKurta",
    pantsColor: "#f1f5f9",
    skinTone: "#d69e76",
    skinShadow: "#be845b",
    hairStyle: "receding",
    hairColor: "#e2e8f0",
    hat: "tupi",
    hatColor: "#f8fafc",
    glasses: true,
    mustache: true,
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <LungiOverlay
        t={t}
        baseColor="#f1f5f9"
        stripeColor="#94a3b8"
        borderColor="#cbd5e1"
        sandalColor="#78350f"
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {withCane && (
            <BambooCaneProp
              x={props.gesture === "waveOff" ? t.leftWrist.x - 8 : t.rightWrist.x + 8}
              y={props.gesture === "waveOff" ? t.leftWrist.y + 42 : t.rightWrist.y + 42}
              scale={0.95}
              rot={t.isSide ? 8 : props.gesture === "waveOff" ? -3 : 3}
            />
          )}

          {withRadio && (
            <PocketRadioProp
              x={t.leftWrist.x - 4}
              y={t.leftWrist.y - 4}
              scale={0.78}
              playing={true}
            />
          )}

          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 2)" : undefined}>
              <path
                d="M -38 14 Q -26 40 -14 40 Q 0 43 14 40 Q 26 40 38 14 C 42 54, 24 90, 0 96 C -24 90, -42 54, -38 14 Z"
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={3.6}
                strokeLinejoin="round"
              />
              {/* Mouth opening above beard when speaking or smiling */}
              {(props.mouthOpen ?? 0) > 0.06 ? (
                <ellipse
                  cx={0}
                  cy={28}
                  rx={8 + (props.mouthOpen ?? 0) * 4}
                  ry={2.5 + (props.mouthOpen ?? 0) * 6.5}
                  fill="#7f1d1d"
                  stroke={OUTLINE}
                  strokeWidth={2.2}
                />
              ) : (
                <path
                  d={props.expression === "gentle" || props.expression === "relieved" ? "M -10 26 Q 0 33 10 26" : "M -9 27 L 9 27"}
                  fill="none"
                  stroke={OUTLINE}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
              )}
              <path
                d="M -14 52 Q -10 72 -4 86 M 14 52 Q 10 72 4 86 M 0 54 L 0 88"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. NitaiCharacter (NEW) — 62yo town radio repairman (scale: 0.97)
// ---------------------------------------------------------------------------

export interface NitaiCharacterProps extends Project5CharacterProps {
  /** Lowers magnifying loupe over his right eye when inspecting small parts/springs */
  loupeDown?: boolean;
}

export const NitaiCharacter: React.FC<NitaiCharacterProps> = ({
  loupeDown = false,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 39;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.nitai;
  const skinTone = "#ca9a72";
  const skinShadow = "#ad7f59";

  const appearance: CharacterAppearance = {
    outfit: "kurta",
    outfitColor: "#fef3c7", // ghee-colored fatua
    outfitAccent: "#d97706",
    collarStyle: "embroideredKurta",
    pantsColor: "#f8fafc",
    skinTone,
    skinShadow,
    hairStyle: "receding",
    hairColor: "#f8fafc",
    mustache: true,
    glasses: false,
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      {/* White pleated dhoti (#f8fafc) + simple sandals */}
      <LungiOverlay
        t={t}
        baseColor="#f8fafc"
        stripeColor="#cbd5e1"
        borderColor="#94a3b8"
        sandalColor="#78350f"
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Center dhoti front fold detail */}
          {!t.isSide && !t.isKneel && (
            <path
              d="M -10 76 L 10 76 L 14 166 L -14 166 Z"
              fill="#e2e8f0"
              stroke={OUTLINE}
              strokeWidth={2.4}
              opacity={0.75}
            />
          )}

          {/* Ink-stained fingers / hands (#1e3a8a / #334155) */}
          <g opacity={0.55}>
            <circle cx={t.leftWrist.x - 2} cy={t.leftWrist.y + 3} r={5.5} fill="#1e3a8a" />
            <circle cx={t.rightWrist.x + 2} cy={t.rightWrist.y + 3} r={6} fill="#334155" />
          </g>

          <g transform={t.headTransform}>
            {/* Bald smooth crown covering receding hair top */}
            <path
              d="M -45 -10 C -45 -50, 45 -50, 45 -10 C 32 -28, -32 -28, -45 -10 Z"
              fill={skinTone}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            {/* Bald crown specular sheen */}
            <path
              d="M -18 -34 Q 0 -41 18 -33"
              fill="none"
              stroke="#fef3c7"
              strokeWidth={3.5}
              strokeLinecap="round"
              opacity={0.7}
            />

            {/* White side hair tufts above ears */}
            <path
              d="M -47 -12 C -53 -6, -52 6, -45 10 C -43 2, -43 -6, -47 -12 Z"
              fill="#f8fafc"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />
            <path
              d="M 47 -12 C 53 -6, 52 6, 45 10 C 43 2, 43 -6, 47 -12 Z"
              fill="#f8fafc"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />

            {/* Screwdriver tucked behind right ear */}
            <g transform={t.isSide ? "translate(-16, -12) rotate(24)" : "translate(49, -14) rotate(22)"}>
              <rect x={-3} y={-24} width={6} height={18} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2} />
              <rect x={-1.8} y={-6} width={3.6} height={24} rx={1} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.6} />
            </g>

            {/* Headband & Single-eye jeweler's magnifying loupe */}
            <line x1={-46} y1={-16} x2={46} y2={-16} stroke="#334155" strokeWidth={4.5} />
            <g
              transform={
                loupeDown
                  ? t.isSide
                    ? "translate(28, -2)"
                    : "translate(22, -2)"
                  : t.isSide
                    ? "translate(18, -26) rotate(-18)"
                    : "translate(22, -28)"
              }
            >
              <circle cx={0} cy={0} r={14} fill="#334155" stroke={OUTLINE} strokeWidth={3} />
              <circle cx={0} cy={0} r={9.5} fill="#bae6fd" stroke="#fbbf24" strokeWidth={2.2} opacity={0.88} />
              <line x1={-5} y1={-5} x2={3} y2={3} stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. RokeyaCharacter — 36yo wife
// ---------------------------------------------------------------------------

export interface RokeyaCharacterProps extends Project5CharacterProps {
  withTiffin?: boolean;
}

export const RokeyaCharacter: React.FC<RokeyaCharacterProps> = ({
  withTiffin = false,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 67;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.rokeya;

  const appearance: CharacterAppearance = {
    outfit: "saree",
    outfitColor: "#15803d",
    outfitAccent: "#dc2626",
    sleeveColor: "#166534",
    collarStyle: "borderedSaree",
    bindi: true,
    earrings: true,
    pantsColor: "#15803d",
    skinTone: "#deb08b",
    skinShadow: "#c8956e",
    hairStyle: "short",
    hairColor: "#0f172a",
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const Bangles: React.FC<{ cx: number; cy: number; rot?: number }> = ({
    cx,
    cy,
    rot = 0,
  }) => (
    <g transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
      <rect x={-9.5} y={-8} width={19} height={3.2} rx={1.5} fill="#ef4444" stroke={OUTLINE} strokeWidth={1.3} />
      <rect x={-9.5} y={-4.5} width={19} height={3.2} rx={1.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.3} />
      <rect x={-9.5} y={-1} width={19} height={3.2} rx={1.5} fill="#22c55e" stroke={OUTLINE} strokeWidth={1.3} />
    </g>
  );

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          <g transform={t.headTransform}>
            {t.isSide ? (
              <path
                d="M -52 54 C -58 4, -52 -54, 4 -54 C 24 -54, 34 -46, 38 -34 C 12 -42, -16 -36, -24 -12 C -34 14, -30 42, -14 58 Z"
                fill="#15803d"
                stroke={OUTLINE}
                strokeWidth={3.8}
              />
            ) : (
              <g>
                <path
                  d="M -52 60 C -62 6, -54 -56, 0 -58 C 54 -56, 62 6, 52 60 L 38 56 C 48 16, 44 -34, 0 -36 C -44 -34, -48 16, -38 56 Z"
                  fill="#15803d"
                  stroke={OUTLINE}
                  strokeWidth={3.8}
                />
                <path
                  d="M -44 58 C -52 12, -46 -44, 0 -46 C 46 -44, 52 12, 44 58"
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <path
                  d="M -40 56 C -48 14, -42 -40, 0 -42 C 42 -40, 48 14, 40 56"
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>

          <Bangles cx={t.leftWrist.x} cy={t.leftWrist.y} rot={t.leftArmRot} />
          <Bangles cx={t.rightWrist.x} cy={t.rightWrist.y} rot={t.rightArmRot} />

          {withTiffin && (
            <TiffinCarrierProp
              x={t.rightWrist.x + 2}
              y={t.rightWrist.y + 38}
              scale={0.85}
              rot={t.isSide ? 6 : 0}
            />
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. MorjinaCharacter — 34yo Montu's mother
// ---------------------------------------------------------------------------

export const MorjinaCharacter: React.FC<Project5CharacterProps> = (props) => {
  const blinkOffset = props.blinkOffset ?? 61;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.morjina;

  const appearance: CharacterAppearance = {
    outfit: "saree",
    outfitColor: "#c4b5fd",
    outfitAccent: "#8b5cf6",
    sleeveColor: "#a78bfa",
    collarStyle: "borderedSaree",
    bindi: false,
    earrings: false,
    pantsColor: "#c4b5fd",
    skinTone: "#d8a47c",
    skinShadow: "#c08960",
    hairStyle: "short",
    hairColor: "#1e293b",
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {!t.isSide ? (
            <g>
              <g transform="translate(-24, 16) rotate(-8)">
                <rect x={-11} y={-9} width={22} height={18} rx={2} fill="#ddd6fe" stroke={OUTLINE} strokeWidth={2.2} />
                <path d="M -11 -4 L -7 -4 M -11 4 L -7 4 M 7 -4 L 11 -4 M 7 4 L 11 4 M -4 -9 L -4 -5 M 4 -9 L 4 -5" stroke="#4c1d95" strokeWidth={1.6} strokeLinecap="round" />
              </g>
              <g transform="translate(22, 108) rotate(5)">
                <rect x={-13} y={-10} width={26} height={20} rx={2} fill="#a78bfa" stroke={OUTLINE} strokeWidth={2.2} />
                <path d="M -13 -5 L -8 -5 M -13 5 L -8 5 M 8 -5 L 13 -5 M 8 5 L 13 5" stroke="#4c1d95" strokeWidth={1.6} strokeLinecap="round" />
              </g>
            </g>
          ) : (
            <g transform="translate(-8, 92) rotate(4)">
              <rect x={-11} y={-9} width={22} height={18} rx={2} fill="#a78bfa" stroke={OUTLINE} strokeWidth={2.2} />
              <path d="M -11 -4 L -7 -4 M 7 4 L 11 4 M 0 -9 L 0 -5" stroke="#4c1d95" strokeWidth={1.6} />
            </g>
          )}

          <g transform={t.headTransform}>
            {t.isSide ? (
              <path
                d="M -52 54 C -58 4, -52 -54, 4 -54 C 24 -54, 34 -46, 38 -34 C 12 -42, -16 -36, -24 -12 C -34 14, -30 42, -14 58 Z"
                fill="#c4b5fd"
                stroke={OUTLINE}
                strokeWidth={3.8}
              />
            ) : (
              <g>
                <path
                  d="M -52 60 C -62 6, -54 -56, 0 -58 C 54 -56, 62 6, 52 60 L 38 56 C 48 16, 44 -34, 0 -36 C -44 -34, -48 16, -38 56 Z"
                  fill="#c4b5fd"
                  stroke={OUTLINE}
                  strokeWidth={3.8}
                />
                <path
                  d="M -44 58 C -52 12, -46 -44, 0 -46 C 46 -44, 52 12, 44 58"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                />
                <path d="M -30 12 Q -22 15 -14 12" fill="none" stroke="#92400e" strokeWidth={1.5} opacity={0.45} />
                <path d="M 14 12 Q 22 15 30 12" fill="none" stroke="#92400e" strokeWidth={1.5} opacity={0.45} />
              </g>
            )}
          </g>

          <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y}) rotate(${t.rightArmRot})`}>
            <rect x={-10} y={-5} width={20} height={4.2} rx={2} fill="#d97706" stroke={OUTLINE} strokeWidth={1.6} />
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. NupurCharacter — 8yo daughter
// ---------------------------------------------------------------------------

export interface NupurCharacterProps extends Project5CharacterProps {
  missingRightRibbon?: boolean;
  withSlate?: boolean;
}

export const NupurCharacter: React.FC<NupurCharacterProps> = ({
  missingRightRibbon = false,
  withSlate = false,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 24;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.nupur;
  const skinTone = "#e8b892";
  const skinShadow = "#d99b72";

  const appearance: CharacterAppearance = {
    outfit: "shirt",
    outfitColor: "#facc15",
    outfitAccent: "#eab308",
    sleeveColor: "#fde047",
    collarStyle: "plain",
    pantsColor: skinTone,
    skinTone,
    skinShadow,
    hairStyle: "child",
    hairColor: "#0f172a",
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const AnkletAndShoe: React.FC<{ cx: number; cy: number; side?: boolean }> = ({
    cx,
    cy,
    side = false,
  }) => (
    <g>
      <ellipse cx={cx} cy={cy} rx={side ? 15 : 14} ry={7} fill="#dc2626" stroke={OUTLINE} strokeWidth={3} />
      <path d={`M ${cx - 12} ${cy - 14} Q ${cx} ${cy - 10} ${cx + 12} ${cy - 14}`} fill="none" stroke="#e2e8f0" strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={cx - 6} cy={cy - 11} r={2.4} fill="#f8fafc" stroke={OUTLINE} strokeWidth={1.2} />
      <circle cx={cx} cy={cy - 10} r={2.6} fill="#f8fafc" stroke={OUTLINE} strokeWidth={1.2} />
      <circle cx={cx + 6} cy={cy - 11} r={2.4} fill="#f8fafc" stroke={OUTLINE} strokeWidth={1.2} />
    </g>
  );

  const RibbonBow: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g transform={`translate(${x}, ${y})`}>
      <polygon points="-10,-6 0,0 -10,6" fill="#ef4444" stroke={OUTLINE} strokeWidth={2} />
      <polygon points="10,-6 0,0 10,6" fill="#ef4444" stroke={OUTLINE} strokeWidth={2} />
      <circle cx={0} cy={0} r={3.5} fill="#dc2626" stroke={OUTLINE} strokeWidth={1.8} />
    </g>
  );

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        {!t.isKneel && (
          <g transform={t.isSide ? t.bodyTransform : undefined}>
            <g transform={t.leftLegTransform}>
              <AnkletAndShoe cx={t.isSide ? 6 : 2} cy={82} side={t.isSide} />
            </g>
            <g transform={t.rightLegTransform}>
              <AnkletAndShoe cx={t.isSide ? 7 : 2} cy={82} side={t.isSide} />
            </g>
          </g>
        )}

        <g transform={t.bodyTransform}>
          {!t.isKneel && (
            <g>
              {t.isSide ? (
                <path d="M -26 52 L 28 52 L 42 126 C 20 132, -22 132, -38 126 Z" fill="#facc15" stroke={OUTLINE} strokeWidth={4} />
              ) : (
                <g>
                  <path d="M -24 -22 Q -14 -4 0 -14 Q 14 -4 24 -22 Z" fill="#fef9c3" stroke={OUTLINE} strokeWidth={2.8} />
                  <rect x={-41} y={52} width={82} height={10} rx={3} fill="#ef4444" stroke={OUTLINE} strokeWidth={2.8} />
                  <path d="M -41 62 L 41 62 L 54 124 C 30 132, -30 132, -54 124 Z" fill="#facc15" stroke={OUTLINE} strokeWidth={4} />
                  <line x1={-16} y1={62} x2={-22} y2={126} stroke="#ca8a04" strokeWidth={2.4} />
                  <line x1={16} y1={62} x2={22} y2={126} stroke="#ca8a04" strokeWidth={2.4} />
                  <path d="M -52 117 Q 0 124 52 117" fill="none" stroke="#fef9c3" strokeWidth={4} />
                </g>
              )}
            </g>
          )}

          {withSlate && (
            <SlateProp x={t.leftWrist.x - 4} y={t.leftWrist.y + 8} scale={0.78} rot={t.isSide ? -12 : 18} chalkWriting={true} />
          )}

          <g transform={t.headTransform}>
            {t.isSide ? (
              <g transform="translate(-38, 10) rotate(12)">
                <ellipse cx={0} cy={12} rx={8} ry={11} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                <ellipse cx={-2} cy={28} rx={7} ry={10} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                <ellipse cx={-4} cy={44} rx={5.5} ry={8} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                <RibbonBow x={2} y={-2} />
                {!missingRightRibbon && <RibbonBow x={-4} y={50} />}
              </g>
            ) : (
              <>
                {[-50, 50].map((bx, sideIdx) => {
                  const dir = sideIdx === 0 ? -1 : 1;
                  const hideRightRibbon = sideIdx === 1 && missingRightRibbon;
                  return (
                    <g key={bx} transform={`translate(${bx}, 14) rotate(${dir * -10})`}>
                      <ellipse cx={0} cy={10} rx={7.5} ry={10} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                      <ellipse cx={dir * 2} cy={26} rx={6.5} ry={9.5} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                      <ellipse cx={dir * 3} cy={41} rx={5.5} ry={8} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                      <RibbonBow x={0} y={-2} />
                      {hideRightRibbon ? (
                        <path d={`M ${dir * 1} 47 L ${dir * 6} 56 M ${dir * 4} 47 L ${dir * 10} 54`} stroke="#0f172a" strokeWidth={2.6} strokeLinecap="round" />
                      ) : (
                        <RibbonBow x={dir * 3} y={48} />
                      )}
                    </g>
                  );
                })}
              </>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. ShaplaCharacter (NEW) — 8yo classmate (scale: 0.77, bob + lily clip + deadpan eyes)
// ---------------------------------------------------------------------------

export const ShaplaCharacter: React.FC<Project5CharacterProps> = (props) => {
  const rawFrame = useCurrentFrame();
  const blinkOffset = props.blinkOffset ?? 36;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.shapla;
  const skinTone = "#e2ad84";
  const skinShadow = "#c89168";
  const expr = props.expression ?? "neutral";
  const frame = props.animateOnTwos ? Math.floor(rawFrame / 2) * 2 : rawFrame;
  const isBlinking = (frame + blinkOffset) % 105 >= 99;

  // Half-lidded deadpan default eyelids unless expression overrides to gentle/shocked/crying/scared
  const showDeadpanLids =
    !isBlinking &&
    expr !== "gentle" &&
    expr !== "shocked" &&
    expr !== "crying" &&
    expr !== "scared";

  const appearance: CharacterAppearance = {
    outfit: "shirt",
    outfitColor: "#7EC8E3",
    outfitAccent: "#FFFFFF",
    sleeveColor: "#7EC8E3",
    collarStyle: "plain",
    pantsColor: skinTone,
    skinTone,
    skinShadow,
    hairStyle: "child",
    hairColor: "#0f172a",
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const RubberSandal: React.FC<{ cx: number; cy: number; side?: boolean }> = ({
    cx,
    cy,
    side = false,
  }) => (
    <g>
      <ellipse cx={cx} cy={cy} rx={side ? 15 : 14} ry={6.8} fill="#334155" stroke={OUTLINE} strokeWidth={3} />
      <path d={`M ${cx - 8} ${cy - 2} Q ${cx} ${cy - 7} ${cx + 8} ${cy - 2}`} fill="none" stroke="#7EC8E3" strokeWidth={3.2} strokeLinecap="round" />
    </g>
  );

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        {!t.isKneel && (
          <g transform={t.isSide ? t.bodyTransform : undefined}>
            <g transform={t.leftLegTransform}>
              <RubberSandal cx={t.isSide ? 6 : 2} cy={82} side={t.isSide} />
            </g>
            <g transform={t.rightLegTransform}>
              <RubberSandal cx={t.isSide ? 7 : 2} cy={82} side={t.isSide} />
            </g>
          </g>
        )}

        <g transform={t.bodyTransform}>
          {!t.isKneel && (
            <g>
              {t.isSide ? (
                <g>
                  <path
                    d="M -26 48 L 28 48 L 40 124 C 20 130, -20 130, -36 124 Z"
                    fill="#7EC8E3"
                    stroke={OUTLINE}
                    strokeWidth={4}
                  />
                  {/* Crossbody jute bag strap & satchel */}
                  <line x1={-16} y1={-16} x2={16} y2={62} stroke="#C9A66B" strokeWidth={7} strokeLinecap="round" />
                  <rect x={4} y={54} width={28} height={34} rx={5} fill="#C9A66B" stroke={OUTLINE} strokeWidth={3} />
                </g>
              ) : (
                <g>
                  {/* White Peter Pan Collar (#FFFFFF) */}
                  <path
                    d="M -28 -22 C -26 -4, -6 -2, -2 -14 C 2 -2, 26 -4, 28 -22 Z"
                    fill="#FFFFFF"
                    stroke={OUTLINE}
                    strokeWidth={3}
                  />
                  {/* Sky-blue cotton frock skirt */}
                  <path
                    d="M -40 52 L 40 52 L 52 122 C 28 130, -28 130, -52 122 Z"
                    fill="#7EC8E3"
                    stroke={OUTLINE}
                    strokeWidth={4}
                  />
                  <line x1={-15} y1={56} x2={-20} y2={124} stroke="#38bdf8" strokeWidth={2.2} opacity={0.65} />
                  <line x1={15} y1={56} x2={20} y2={124} stroke="#38bdf8" strokeWidth={2.2} opacity={0.65} />
                  <path d="M -50 116 Q 0 123 50 116" fill="none" stroke="#FFFFFF" strokeWidth={3.5} />

                  {/* Crossbody Jute School Bag (#C9A66B) */}
                  <line x1={-32} y1={-20} x2={34} y2={62} stroke={OUTLINE} strokeWidth={10} strokeLinecap="round" />
                  <line x1={-32} y1={-20} x2={34} y2={62} stroke="#C9A66B" strokeWidth={5.5} strokeLinecap="round" />
                  <g transform="translate(36, 68)">
                    <rect x={-16} y={-12} width={32} height={36} rx={5} fill="#C9A66B" stroke={OUTLINE} strokeWidth={3.2} />
                    <path d="M -16 -12 L 16 -12 L 14 4 L -14 4 Z" fill="#b08d55" stroke={OUTLINE} strokeWidth={2.4} />
                    <line x1={-10} y1={14} x2={10} y2={14} stroke="#8c6d3f" strokeWidth={1.8} />
                  </g>
                </g>
              )}
            </g>
          )}

          {/* Head: Straight black bob + blunt fringe + pink/white water-lily hair clip + half-lidded deadpan eyelids */}
          <g transform={t.headTransform}>
            {/* Bob side hair falling cleanly to jaw */}
            {!t.isSide ? (
              <g>
                <path
                  d="M -48 -14 C -56 10, -54 34, -44 46 L -34 36 C -38 18, -38 0, -40 -14 Z"
                  fill="#0f172a"
                  stroke={OUTLINE}
                  strokeWidth={3.4}
                />
                <path
                  d="M 48 -14 C 56 10, 54 34, 44 46 L 34 36 C 38 18, 38 0, 40 -14 Z"
                  fill="#0f172a"
                  stroke={OUTLINE}
                  strokeWidth={3.4}
                />
              </g>
            ) : (
              <path
                d="M -46 -12 C -54 10, -52 34, -40 46 L -20 42 C -26 22, -26 2, -28 -12 Z"
                fill="#0f172a"
                stroke={OUTLINE}
                strokeWidth={3.4}
              />
            )}

            {/* Blunt straight fringe bangs across forehead */}
            <path
              d="M -46 -18 C -44 -48, -16 -58, 0 -56 C 16 -58, 44 -48, 46 -18 L -46 -18 Z"
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
            <line x1={-28} y1={-40} x2={-16} y2={-38} stroke="#334155" strokeWidth={2} strokeLinecap="round" />

            {/* Half-lidded deadpan eyelids (unless expression overrides) */}
            {showDeadpanLids && (
              <g transform={t.isSide ? "translate(10, 2)" : undefined}>
                {[-22, 22].map((cx) => (
                  <g key={cx} transform={`translate(${cx}, -2)`}>
                    <path
                      d="M -11.5 -2 A 11.5 13 0 0 1 11.5 -2 Z"
                      fill={skinTone}
                      stroke={OUTLINE}
                      strokeWidth={3}
                    />
                  </g>
                ))}
              </g>
            )}

            {/* Pink & white water-lily hair clip (#F4A7B9) */}
            <g transform={t.isSide ? "translate(-14, -26)" : "translate(32, -26) rotate(12)"}>
              <ellipse cx={-6} cy={0} rx={6} ry={3.5} fill="#F4A7B9" stroke={OUTLINE} strokeWidth={1.8} transform="rotate(-25 -6 0)" />
              <ellipse cx={6} cy={0} rx={6} ry={3.5} fill="#F4A7B9" stroke={OUTLINE} strokeWidth={1.8} transform="rotate(25 6 0)" />
              <ellipse cx={0} cy={-4} rx={4.5} ry={6} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={1.8} />
              <circle cx={0} cy={0} r={2.8} fill="#fbbf24" />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 10. MasterCharacter — 55yo Jalal Master
// ---------------------------------------------------------------------------

export interface MasterCharacterProps extends Project5CharacterProps {
  glassesJump?: number;
  glassesLowered?: boolean;
  withUmbrella?: boolean;
  withNewspaper?: boolean;
  newspaperChewed?: boolean;
}

export const MasterCharacter: React.FC<MasterCharacterProps> = ({
  glassesJump = 0,
  glassesLowered = false,
  withUmbrella = false,
  withNewspaper = false,
  newspaperChewed = false,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 42;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.master;
  const skinTone = "#d8a47c";
  const skinShadow = "#c28c64";

  const appearance: CharacterAppearance = {
    outfit: "shirt",
    outfitColor: "#f8fafc",
    outfitAccent: "#cbd5e1",
    sleeveColor: skinShadow,
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#1e293b",
    pantsColor: "#64748b",
    skinTone,
    skinShadow,
    hairStyle: "receding",
    hairColor: "#334155",
    glasses: false,
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);
  const glassesYOffset = (glassesLowered ? 12 : 2) - glassesJump;
  const glassesRot = glassesLowered ? -4 : 0;

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          <line x1={t.leftShoulder.x} y1={t.leftShoulder.y} x2={t.leftElbow.x} y2={t.leftElbow.y} stroke={OUTLINE} strokeWidth={26} strokeLinecap="round" />
          <line x1={t.leftShoulder.x} y1={t.leftShoulder.y} x2={t.leftElbow.x} y2={t.leftElbow.y} stroke="#f8fafc" strokeWidth={18} strokeLinecap="round" />
          <line x1={t.rightShoulder.x} y1={t.rightShoulder.y} x2={t.rightElbow.x} y2={t.rightElbow.y} stroke={OUTLINE} strokeWidth={26} strokeLinecap="round" />
          <line x1={t.rightShoulder.x} y1={t.rightShoulder.y} x2={t.rightElbow.x} y2={t.rightElbow.y} stroke="#f8fafc" strokeWidth={18} strokeLinecap="round" />

          {withUmbrella && (
            <UmbrellaProp x={t.leftWrist.x - 4} y={t.leftWrist.y + 38} scale={0.95} rot={t.isSide ? 12 : -6} />
          )}

          {withNewspaper && (
            <NewspaperProp
              x={t.rightWrist.x + 8}
              y={t.rightWrist.y + 4}
              scale={0.82}
              rot={t.isSide ? 8 : -10}
              folded={true}
              chewed={newspaperChewed}
            />
          )}

          <g transform={t.headTransform}>
            <path
              d="M -46 -10 C -46 -44, -18 -54, -8 -44 C 2 -54, 46 -46, 46 -10 C 32 -26, 8 -28, -8 -22 C -24 -28, -36 -22, -46 -10 Z"
              fill="#1e293b"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
            <path
              d="M -42 -14 C -38 -28, -26 -36, -14 -34 M 24 -36 C 36 -30, 42 -20, 44 -12"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <line x1={-10} y1={-46} x2={-8} y2={-24} stroke="#cbd5e1" strokeWidth={2.5} />

            <g
              transform={`translate(${t.isSide ? 10 : 0}, ${glassesYOffset}) rotate(${glassesRot})`}
              stroke="#0f172a"
              strokeWidth={5}
              fill="rgba(226, 232, 240, 0.2)"
            >
              <rect x={-38} y={-16} width={31} height={26} rx={6} />
              <rect x={7} y={-16} width={31} height={26} rx={6} />
              <line x1={-7} y1={-4} x2={7} y2={-4} />
              <line x1={-47} y1={-6} x2={-38} y2={-4} strokeWidth={3.8} />
              <line x1={38} y1={-4} x2={47} y2={-6} strokeWidth={3.8} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 11. BabluCharacter — 9yo boy
// ---------------------------------------------------------------------------

export interface BabluCharacterProps extends Project5CharacterProps {
  holdingRope?: boolean;
}

export const BabluCharacter: React.FC<BabluCharacterProps> = ({
  holdingRope = false,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 15;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.bablu;
  const skinTone = "#e0aa80";
  const skinShadow = "#c98f64";

  const appearance: CharacterAppearance = {
    outfit: "shirt",
    outfitColor: "#16a34a",
    outfitAccent: "#15803d",
    sleeveColor: skinShadow,
    collarStyle: "buttonShirt",
    pantsColor: skinShadow,
    skinTone,
    skinShadow,
    hairStyle: "short",
    hairColor: "#1e293b",
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const renderBareFoot = (cx: number, cy: number, side = false) => (
    <g>
      <ellipse cx={cx} cy={cy} rx={side ? 15.5 : 14.5} ry={7} fill={skinTone} stroke={OUTLINE} strokeWidth={3.2} />
      <line x1={cx + 7} y1={cy - 2} x2={cx + 11} y2={cy - 1} stroke={OUTLINE} strokeWidth={1.6} />
      <line x1={cx + 6} y1={cy + 2} x2={cx + 10} y2={cy + 2} stroke={OUTLINE} strokeWidth={1.6} />
    </g>
  );

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        {t.isKneel ? (
          <g>
            <ellipse cx={-12} cy={129} rx={25} ry={10.5} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.4} />
            <rect x={-28} y={76} width={30} height={42} rx={8} fill="#1d4ed8" stroke={OUTLINE} strokeWidth={3.8} />
            <rect x={3} y={76} width={30} height={42} rx={8} fill="#1d4ed8" stroke={OUTLINE} strokeWidth={3.8} />
          </g>
        ) : t.isSide ? (
          <g transform={t.bodyTransform}>
            <g transform={t.leftLegTransform}>
              <rect x={-12} y={-2} width={24} height={44} rx={6} fill="#1e40af" stroke={OUTLINE} strokeWidth={3.6} />
              {renderBareFoot(6, 82, true)}
            </g>
            <g transform={t.rightLegTransform}>
              <rect x={-12} y={-2} width={24} height={44} rx={6} fill="#1d4ed8" stroke={OUTLINE} strokeWidth={3.6} />
              {renderBareFoot(7, 82, true)}
            </g>
          </g>
        ) : (
          <>
            <g transform={t.leftLegTransform}>
              <rect x={-14} y={-2} width={28} height={42} rx={6} fill="#1d4ed8" stroke={OUTLINE} strokeWidth={3.8} />
              {renderBareFoot(2, 82)}
            </g>
            <g transform={t.rightLegTransform}>
              <rect x={-14} y={-2} width={28} height={42} rx={6} fill="#1d4ed8" stroke={OUTLINE} strokeWidth={3.8} />
              {renderBareFoot(2, 82)}
            </g>
          </>
        )}

        <g transform={t.bodyTransform}>
          <line x1={t.leftShoulder.x} y1={t.leftShoulder.y} x2={t.leftElbow.x} y2={t.leftElbow.y} stroke={OUTLINE} strokeWidth={25} strokeLinecap="round" />
          <line x1={t.leftShoulder.x} y1={t.leftShoulder.y} x2={t.leftElbow.x} y2={t.leftElbow.y} stroke="#16a34a" strokeWidth={17} strokeLinecap="round" />
          <line x1={t.rightShoulder.x} y1={t.rightShoulder.y} x2={t.rightElbow.x} y2={t.rightElbow.y} stroke={OUTLINE} strokeWidth={25} strokeLinecap="round" />
          <line x1={t.rightShoulder.x} y1={t.rightShoulder.y} x2={t.rightElbow.x} y2={t.rightElbow.y} stroke="#16a34a" strokeWidth={17} strokeLinecap="round" />

          {!t.isSide && (
            <g>
              <circle cx={0} cy={10} r={4.2} fill="#16a34a" />
              <path d="M -2.5 7.5 L 2.5 12.5 M 2.5 7.5 L -2.5 12.5" stroke="#fef08a" strokeWidth={1.6} strokeLinecap="round" />
            </g>
          )}

          {holdingRope && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y})`}>
              <path d="M -4 0 C -12 24, 18 44, -2 72 C -14 90, 20 112, 34 128" fill="none" stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
              <path d="M -4 0 C -12 24, 18 44, -2 72 C -14 90, 20 112, 34 128" fill="none" stroke="#dc2626" strokeWidth={3.6} strokeLinecap="round" />
            </g>
          )}

          <g transform={t.headTransform}>
            <path
              d="M -46 -12 L -48 -32 L -36 -38 L -28 -52 L -14 -44 L 0 -56 L 14 -44 L 28 -52 L 36 -38 L 48 -32 L 46 -12 C 28 -26, -28 -26, -46 -12 Z"
              fill="#1e293b"
              stroke={OUTLINE}
              strokeWidth={3.4}
              strokeLinejoin="round"
            />
            <g transform={t.isSide ? "translate(-18, -12) rotate(22)" : "translate(49, -12) rotate(22)"}>
              <rect x={-3} y={-24} width={6} height={34} rx={1.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
              <rect x={-3} y={-27} width={6} height={5} rx={1} fill="#f472b6" stroke={OUTLINE} strokeWidth={1.6} />
              <polygon points="-3,10 3,10 0,18" fill="#fde68a" stroke={OUTLINE} strokeWidth={1.6} />
              <polygon points="-1,15 1,15 0,18" fill="#0f172a" />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 12. KalachanGoat — Village goat (adds chalkMuzzle for S72 & springInMouth for S87)
// ---------------------------------------------------------------------------

export type KalachanPose = "stand" | "sit" | "walk" | "turnBack" | "pokeHead";
export type KalachanExpression = "neutral" | "annoyed" | "happy" | "chewing" | "sniffing";

export interface KalachanGoatProps {
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  flipX?: boolean;
  pose?: KalachanPose;
  expression?: KalachanExpression;
  mouthOpen?: number;
  headTilt?: number;
  walkPhase?: number;
  chewedItem?: "none" | "newspaper" | "ribbon";
  /** White powdery chalk dust around muzzle/snout (S72) */
  chalkMuzzle?: boolean;
  /** Coiled metallic spring clamped in goat's mouth (S87) */
  springInMouth?: boolean;
  rimLightColor?: string;
  rimLightOpacity?: number;
}

export const KalachanGoat: React.FC<KalachanGoatProps> = ({
  x = 0,
  y = 695,
  scale = 1,
  flip = false,
  flipX = false,
  pose = "stand",
  expression = "neutral",
  mouthOpen = 0,
  headTilt = 0,
  walkPhase = 0,
  chewedItem = "none",
  chalkMuzzle = false,
  springInMouth = false,
  rimLightColor,
  rimLightOpacity = 0.5,
}) => {
  const frame = useCurrentFrame();
  const isFlipped = flip || flipX;
  const sx = isFlipped ? -scale : scale;

  const COAT = "#1e293b";
  const COAT_HIGHLIGHT = "#334155";
  const HORN = "#cbd5e1";

  const isWalking = pose === "walk";
  const isSitting = pose === "sit";
  const isTurnBack = pose === "turnBack";
  const isPokeHead = pose === "pokeHead";

  const breath = Math.sin(frame * 0.11) * 1.4;
  const strideA = isWalking ? Math.sin(walkPhase) * 18 : 0;
  const strideB = isWalking ? -Math.sin(walkPhase) * 18 : 0;
  const walkBob = isWalking ? Math.abs(Math.cos(walkPhase)) * -4.5 : 0;

  const bellSwing =
    Math.sin(frame * 0.16) * 6 + (isWalking ? Math.sin(walkPhase * 2) * 14 : 0);
  const earWiggle = Math.sin(frame * 0.18) * 5;
  const tailWag =
    pose === "turnBack"
      ? Math.sin(frame * 0.55) * 18
      : Math.sin(frame * 0.28) * 9;

  const chewCycle =
    expression === "chewing" ? Math.abs(Math.sin(frame * 0.45)) * 0.75 : 0;
  const effectiveMouth = Math.max(mouthOpen, chewCycle);
  const sniffBob = expression === "sniffing" ? Math.sin(frame * 0.65) * 2.5 : 0;

  const renderGoatHead = (hx: number, hy: number, rotDeg: number) => (
    <g transform={`translate(${hx}, ${hy}) rotate(${rotDeg})`}>
      <path
        d="M -6 -22 C -16 -40, -32 -44, -36 -34 C -28 -34, -18 -28, -12 -18 Z"
        fill="#94a3b8"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      <ellipse
        cx={-18}
        cy={-6}
        rx={12}
        ry={6.5}
        fill={COAT}
        stroke={OUTLINE}
        strokeWidth={3.2}
        transform={`rotate(${(-32 + earWiggle * 0.5).toFixed(1)} -18 -6)`}
      />
      <path
        d="M -22 -14 C -24 -28, 4 -32, 16 -18 L 36 -8 C 42 -4, 42 8, 34 14 L 12 18 C 0 22, -20 14, -22 -14 Z"
        fill={COAT}
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M -12 -22 C 0 -24, 12 -18, 22 -10 L 14 -6 C 2 -14, -8 -16, -12 -22 Z"
        fill={COAT_HIGHLIGHT}
        opacity={0.75}
      />
      {rimLightColor && (
        <path
          d="M -18 -20 C -6 -30, 12 -24, 24 -12"
          fill="none"
          stroke={rimLightColor}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={rimLightOpacity}
        />
      )}
      <path
        d="M -2 -22 C -10 -44, -28 -48, -32 -36 C -22 -36, -14 -28, -8 -18 Z"
        fill={HORN}
        stroke={OUTLINE}
        strokeWidth={3.4}
        strokeLinejoin="round"
      />
      <g transform={`translate(-14, -4) rotate(${(28 + earWiggle).toFixed(1)})`}>
        <ellipse cx={-8} cy={8} rx={6.5} ry={14} fill={COAT} stroke={OUTLINE} strokeWidth={3.4} />
        <ellipse cx={-8} cy={9} rx={3} ry={8} fill="#64748b" opacity={0.6} />
      </g>
      <path
        d={`M 16 ${(15 + effectiveMouth * 4).toFixed(1)} L 24 ${(14 + effectiveMouth * 4).toFixed(1)} L 20 ${(36 + effectiveMouth * 4).toFixed(1)} L 13 ${(29 + effectiveMouth * 4).toFixed(1)} L 10 ${(34 + effectiveMouth * 4).toFixed(1)} Z`}
        fill={COAT_HIGHLIGHT}
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />

      {/* Chalk dust around muzzle & goatee (S72) */}
      {chalkMuzzle && (
        <g opacity={0.88}>
          <ellipse cx={30} cy={6} rx={11} ry={8} fill="#f8fafc" />
          <ellipse cx={22} cy={13} rx={7} ry={4.5} fill="#e2e8f0" />
          <circle cx={38} cy={2} r={3.5} fill="#ffffff" />
          <circle cx={24} cy={-2} r={3} fill="#f8fafc" />
        </g>
      )}

      <g transform="translate(8, -9)">
        {expression === "happy" ? (
          <path d="M -7 2 Q 0 -6 7 2" fill="none" stroke="#fef08a" strokeWidth={3.5} strokeLinecap="round" />
        ) : (
          <>
            <circle cx={0} cy={0} r={7.5} fill="#fde047" stroke={OUTLINE} strokeWidth={2.6} />
            <rect x={-4.5} y={-2} width={9} height={4} rx={1.5} fill={OUTLINE} />
            <circle cx={2.2} cy={-2.5} r={1.8} fill="#ffffff" />
          </>
        )}
        <path
          d={
            expression === "annoyed"
              ? "M -8 -10 L 8 -6"
              : expression === "happy"
                ? "M -8 -11 Q 0 -15 8 -11"
                : "M -8 -9 Q 0 -12 8 -9"
          }
          fill="none"
          stroke={OUTLINE}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </g>

      <circle cx={34} cy={(-1 + sniffBob * 0.4).toFixed(1)} r={2.3} fill="#020617" />

      {chewedItem === "newspaper" && (
        <g transform={`translate(32, ${(10 + effectiveMouth * 4).toFixed(1)}) rotate(${(12 + Math.sin(frame * 0.5) * 8).toFixed(1)})`}>
          <path d="M 0 0 L 22 -4 L 18 10 L 24 18 L 4 14 Z" fill="#f1f5f9" stroke={OUTLINE} strokeWidth={2.4} />
        </g>
      )}
      {chewedItem === "ribbon" && (
        <g transform={`translate(32, ${(9 + effectiveMouth * 4).toFixed(1)}) rotate(${(8 + Math.sin(frame * 0.55) * 10).toFixed(1)})`}>
          <RedRibbonProp x={12} y={4} scale={0.78} chewed={true} />
        </g>
      )}

      {/* Coiled metallic spring clamped in Kalachan's mouth (S87) */}
      {springInMouth && (
        <g transform={`translate(39, ${(9 + effectiveMouth * 3).toFixed(1)}) rotate(${(72 + Math.sin(frame * 0.4) * 8).toFixed(1)})`}>
          <SpringProp x={0} y={0} scale={0.72} sprung={true} />
        </g>
      )}

      {effectiveMouth > 0.12 ? (
        <ellipse
          cx={27}
          cy={11 + effectiveMouth * 2}
          rx={8}
          ry={3 + effectiveMouth * 7}
          fill="#7f1d1d"
          stroke={OUTLINE}
          strokeWidth={2.8}
        />
      ) : (
        <path
          d={
            expression === "happy"
              ? "M 18 9 Q 27 15 36 8"
              : expression === "annoyed"
                ? "M 18 12 Q 27 8 36 12"
                : "M 18 10 Q 27 12 36 10"
          }
          fill="none"
          stroke={OUTLINE}
          strokeWidth={3}
          strokeLinecap="round"
        />
      )}
    </g>
  );

  if (isTurnBack) {
    return (
      <g transform={`translate(${x}, ${y}) scale(${sx}, ${scale})`}>
        <ellipse cx={0} cy={2} rx={48} ry={11} fill="rgba(2, 6, 23, 0.34)" />
        <g transform={`translate(0, ${breath.toFixed(1)})`}>
          <rect x={-26} y={-44} width={13} height={44} rx={5} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.6} />
          <rect x={14} y={-44} width={13} height={44} rx={5} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.6} />
          {renderGoatHead(-24, -92, -16 + headTilt)}
          <ellipse cx={0} cy={-56} rx={36} ry={34} fill={COAT} stroke={OUTLINE} strokeWidth={4} />
          <rect x={-24} y={-42} width={16} height={42} rx={6} fill={COAT} stroke={OUTLINE} strokeWidth={4} />
          <rect x={8} y={-42} width={16} height={42} rx={6} fill={COAT} stroke={OUTLINE} strokeWidth={4} />
          <rect x={-24} y={-8} width={16} height={8} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
          <rect x={8} y={-8} width={16} height={8} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={3} />
          <g transform={`translate(0, -78) rotate(${tailWag.toFixed(1)})`}>
            <path d="M -6 0 Q 0 -22 8 -20 Q 12 -10 6 2 Z" fill={COAT} stroke={OUTLINE} strokeWidth={3.4} />
          </g>
        </g>
      </g>
    );
  }

  if (isSitting) {
    return (
      <g transform={`translate(${x}, ${y}) scale(${sx}, ${scale})`}>
        <ellipse cx={0} cy={2} rx={58} ry={11} fill="rgba(2, 6, 23, 0.34)" />
        <g transform={`translate(0, ${(breath * 0.7).toFixed(1)})`}>
          <g transform={`translate(-44, -36) rotate(${(-24 + tailWag * 0.5).toFixed(1)})`}>
            <path d="M 0 0 Q -16 -12 -14 -24 Q -2 -18 4 -4 Z" fill={COAT} stroke={OUTLINE} strokeWidth={3.4} />
          </g>
          <ellipse cx={-2} cy={-26} rx={44} ry={25} fill={COAT} stroke={OUTLINE} strokeWidth={4} />
          <ellipse cx={-22} cy={-8} rx={20} ry={9} fill={COAT_HIGHLIGHT} stroke={OUTLINE} strokeWidth={3.6} />
          <ellipse cx={24} cy={-7} rx={18} ry={8.5} fill={COAT} stroke={OUTLINE} strokeWidth={3.6} />
          <path d="M 24 -34 L 36 -74 L 54 -68 L 44 -26 Z" fill={COAT} stroke={OUTLINE} strokeWidth={4} />
          <path d="M 28 -44 Q 40 -36 48 -44" fill="none" stroke="#dc2626" strokeWidth={6} strokeLinecap="round" />
          <g transform={`translate(42, -38) rotate(${bellSwing.toFixed(1)})`}>
            <circle cx={0} cy={8} r={6.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.4} />
            <circle cx={0} cy={14} r={2} fill="#78350f" />
          </g>
          {renderGoatHead(48, -82, headTilt)}
        </g>
      </g>
    );
  }

  const neckReachX = isPokeHead ? 18 : 0;
  const neckReachY = isPokeHead ? -6 : 0;
  const effectiveHeadRot =
    headTilt + (isPokeHead ? 8 : 0) + (expression === "sniffing" ? 18 + sniffBob : 0);

  return (
    <g transform={`translate(${x}, ${y + walkBob}) scale(${sx}, ${scale})`}>
      <ellipse cx={0} cy={2 - walkBob} rx={58} ry={11} fill="rgba(2, 6, 23, 0.34)" />
      <g transform={`translate(-28, -46) rotate(${strideB.toFixed(1)})`}>
        <rect x={-7} y={0} width={14} height={44} rx={5} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={-7} y={37} width={14} height={9} rx={3} fill="#334155" stroke={OUTLINE} strokeWidth={2.6} />
      </g>
      <g transform={`translate(22, -46) rotate(${strideA.toFixed(1)})`}>
        <rect x={-7} y={0} width={14} height={44} rx={5} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={-7} y={37} width={14} height={9} rx={3} fill="#334155" stroke={OUTLINE} strokeWidth={2.6} />
      </g>
      <g transform={`translate(0, ${breath.toFixed(1)})`}>
        <g transform={`translate(-44, -68) rotate(${(-24 + tailWag).toFixed(1)})`}>
          <path d="M 0 0 Q -16 -14 -12 -26 Q 0 -18 4 -4 Z" fill={COAT} stroke={OUTLINE} strokeWidth={3.4} />
        </g>
        <ellipse cx={-2} cy={-56} rx={44} ry={25} fill={COAT} stroke={OUTLINE} strokeWidth={4} />
        <path d="M -32 -70 Q 0 -80 28 -68" fill="none" stroke={COAT_HIGHLIGHT} strokeWidth={5.5} strokeLinecap="round" />
        <g transform={`translate(-20, -46) rotate(${strideA.toFixed(1)})`}>
          <rect x={-7.5} y={0} width={15} height={44} rx={5} fill={COAT} stroke={OUTLINE} strokeWidth={3.8} />
          <rect x={-7.5} y={37} width={15} height={9} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={2.8} />
        </g>
        <g transform={`translate(30, -46) rotate(${strideB.toFixed(1)})`}>
          <rect x={-7.5} y={0} width={15} height={44} rx={5} fill={COAT} stroke={OUTLINE} strokeWidth={3.8} />
          <rect x={-7.5} y={37} width={15} height={9} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={2.8} />
        </g>
        <path
          d={`M 24 -64 L ${34 + neckReachX} ${-102 + neckReachY} L ${52 + neckReachX} ${-96 + neckReachY} L 42 -54 Z`}
          fill={COAT}
          stroke={OUTLINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path
          d={`M ${26 + neckReachX * 0.4} -68 Q ${38 + neckReachX * 0.4} -58 ${46 + neckReachX * 0.4} -66`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={9}
          strokeLinecap="round"
        />
        <path
          d={`M ${26 + neckReachX * 0.4} -68 Q ${38 + neckReachX * 0.4} -58 ${46 + neckReachX * 0.4} -66`}
          fill="none"
          stroke="#dc2626"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <g transform={`translate(${40 + neckReachX * 0.4}, -62) rotate(${bellSwing.toFixed(1)})`}>
          <circle cx={0} cy={9} r={6.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.5} />
          <circle cx={0} cy={15} r={2} fill="#78350f" />
        </g>
        {renderGoatHead(46 + neckReachX, -110 + neckReachY, effectiveHeadRot)}
      </g>
    </g>
  );
};
