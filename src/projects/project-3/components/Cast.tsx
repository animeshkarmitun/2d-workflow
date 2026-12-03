import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CharacterRig,
  resolveCharacterAppearance,
  type CharacterAppearance,
  type CharacterExpression,
  type CharacterGesture,
  type CharacterPose,
  type CharacterProps,
} from "../../../components/Characters";
import { BambooCaneProp, PocketRadioProp, UmbrellaProp } from "./Props";

const OUTLINE = "#0f172a";

export const CHARACTER_BASE_SCALES = {
  habib: 1.0,
  montu: 0.83,
  dadu: 0.98,
  rokeya: 0.95,
  nupur: 0.72,
  master: 1.02,
} as const;

export type Project3CharacterId = keyof typeof CHARACTER_BASE_SCALES;

/**
 * Returns the exact `y` prop to place a character's feet cleanly on `groundY` (default 695).
 */
export function groundYFor(
  character: Project3CharacterId,
  groundY = 695,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export interface Project3CharacterProps extends CharacterProps {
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
 * cel-shaded overlays (gamcha, beard, braids, saree pallu, lungi, shorts, glasses)
 * stay locked to `bodyLean`, `headTilt`, `flip`, `squashX/Y`, `walkPhase`, and `gesture`.
 */
function useRigTransforms(
  props: Project3CharacterProps,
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

  // Front pose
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
  props: Project3CharacterProps,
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
 * Shared Checkered Lungi + Sandals overlay for Habib (blue-white check) or Dadu (white).
 */
const LungiOverlay: React.FC<{
  t: ComputedRigTransforms;
  baseColor: string;
  stripeColor?: string;
  checkColor?: string;
  borderColor?: string;
  sandalColor?: string;
}> = ({
  t,
  baseColor,
  stripeColor,
  checkColor,
  borderColor = "#0f172a",
  sandalColor = "#78350f",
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
          <g opacity={0.45} stroke={checkColor} strokeWidth={2.5}>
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
          {/* Sandals over feet */}
          <g transform={t.leftLegTransform}>
            <ellipse cx={6} cy={82} rx={17} ry={6.5} fill={sandalColor} stroke={OUTLINE} strokeWidth={3} />
          </g>
          <g transform={t.rightLegTransform}>
            <ellipse cx={7} cy={82} rx={17} ry={6.5} fill={sandalColor} stroke={OUTLINE} strokeWidth={3} />
          </g>
          {/* Draped side lungi */}
          <path
            d="M -28 74 L 32 74 L 38 164 C 20 168, -22 168, -34 164 Z"
            fill={baseColor}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          {checkColor && (
            <g opacity={0.45} stroke={checkColor} strokeWidth={2.6}>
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

  // Front pose lungi (starts at y=74 below idle hands, goes down to ankles y=166)
  return (
    <g transform={t.rootTransform}>
      {/* Sandals */}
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
          <g opacity={0.48} stroke={checkColor} strokeWidth={2.6}>
            <line x1={-42} y1={96} x2={42} y2={96} />
            <line x1={-43} y1={118} x2={43} y2={118} />
            <line x1={-43} y1={140} x2={43} y2={140} />
            <line x1={-26} y1={74} x2={-28} y2={166} />
            <line x1={-9} y1={74} x2={-10} y2={166} />
            <line x1={9} y1={74} x2={10} y2={166} />
            <line x1={26} y1={74} x2={28} y2={166} />
          </g>
        )}
        {/* Center fold pleat */}
        <path d="M -2 74 L -4 166" fill="none" stroke={OUTLINE} strokeWidth={2.4} opacity={0.45} />
        {stripeColor && (
          <line x1={-43} y1={155} x2={43} y2={155} stroke={stripeColor} strokeWidth={4.5} />
        )}
        {/* Waist knot fold */}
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
// 1. HabibCharacter — 42yo tea-stall owner
// ---------------------------------------------------------------------------

export interface HabibCharacterProps extends Project3CharacterProps {
  /** If true (e.g. S14 face-wiping), removes shoulder gamcha and renders it in Habib's hand */
  gamchaInHand?: boolean;
}

export const HabibCharacter: React.FC<HabibCharacterProps> = ({
  gamchaInHand = false,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 18;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.habib;
  const skinTone = "#dca278";
  const skinShadow = "#c98b60";

  const appearance: CharacterAppearance = {
    outfit: "shirt",
    outfitColor: "#f8fafc",
    outfitAccent: "#e2e8f0",
    sleeveColor: skinTone, // sleeveless white sando vest -> bare arms
    collarStyle: "plain",
    pantsColor: "#1d4ed8",
    skinTone,
    skinShadow,
    hairStyle: "short",
    hairColor: "#0f172a",
    mustache: false, // custom thick black mustache drawn below
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      {/* Blue-white check lungi */}
      <LungiOverlay
        t={t}
        baseColor="#1e40af"
        checkColor="#f8fafc"
        stripeColor="#f8fafc"
        sandalColor="#451a03"
      />

      {/* White Sando Vest scoop neckline + Red Gamcha on shoulder (or in hand) + Thick black mustache */}
      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {!t.isSide && (
            <>
              {/* Sando deep U-neck showing chest skin */}
              <path
                d="M -20 -22 C -16 8, 16 8, 20 -22 Z"
                fill={skinTone}
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              {/* Armhole scoop borders */}
              <path
                d="M -38 -18 Q -30 4 -39 20"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
              <path
                d="M 38 -18 Q 30 4 39 20"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            </>
          )}

          {/* Red check gamcha draped over left shoulder */}
          {!gamchaInHand && (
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
                  {/* Gamcha white check stripes & fringe */}
                  <line x1={-32} y1={-4} x2={-15} y2={-4} stroke="#fef2f2" strokeWidth={2.2} opacity={0.75} />
                  <line x1={-32} y1={14} x2={-15} y2={14} stroke="#fef2f2" strokeWidth={2.2} opacity={0.75} />
                  <line x1={-32} y1={32} x2={-15} y2={32} stroke="#fef2f2" strokeWidth={2.2} opacity={0.75} />
                  <line x1={-25} y1={-22} x2={-24} y2={45} stroke="#fef2f2" strokeWidth={2} opacity={0.7} />
                </g>
              )}
            </g>
          )}

          {/* Gamcha held in right hand when wiping face/sweat (S14) */}
          {gamchaInHand && (
            <g transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y})`}>
              <path
                d="M -18 -14 C -8 -22, 16 -18, 18 -4 C 22 14, 6 24, -12 18 C -22 12, -24 -4, -18 -14 Z"
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={3.2}
              />
              <line x1={-12} y1={-4} x2={12} y2={0} stroke="#fef2f2" strokeWidth={2} opacity={0.75} />
              <line x1={-10} y1={8} x2={10} y2={10} stroke="#fef2f2" strokeWidth={2} opacity={0.75} />
              <line x1={0} y1={-14} x2={-2} y2={16} stroke="#fef2f2" strokeWidth={1.8} opacity={0.7} />
            </g>
          )}

          {/* Thick black mustache (above mouth so lip-sync stays clear) */}
          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 2)" : undefined}>
              <path
                d="M -21 18 C -15 8, -4 10, 0 15 C 4 10, 15 8, 21 18 C 12 22, 4 19, 0 18 C -4 19, -12 22, -21 18 Z"
                fill="#0f172a"
                stroke={OUTLINE}
                strokeWidth={2}
              />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. MontuCharacter — 12yo boy assistant (base scale ~0.83, barefoot, shorts)
// ---------------------------------------------------------------------------

export const MontuCharacter: React.FC<Project3CharacterProps> = (props) => {
  const blinkOffset = props.blinkOffset ?? 31;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.montu;
  const skinTone = "#dca278";
  const skinShadow = "#c98b60";

  const appearance: CharacterAppearance = {
    outfit: "shirt",
    outfitColor: "#c25951", // faded brick-red oversized shirt
    outfitAccent: "#9e3b39",
    sleeveColor: "#b94a48",
    collarStyle: "buttonShirt",
    pantsColor: skinShadow, // bare calves/ankles!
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
      {/* Tiny toe separator strokes */}
      <line x1={cx + 8} y1={cy - 2} x2={cx + 12} y2={cy - 1} stroke={OUTLINE} strokeWidth={1.6} />
      <line x1={cx + 7} y1={cy + 2} x2={cx + 11} y2={cy + 2} stroke={OUTLINE} strokeWidth={1.6} />
    </g>
  );

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        {/* Bare feet replacing black shoes + Khaki knee-length shorts */}
        {t.isKneel ? (
          <g>
            {/* Bare feet tucked behind */}
            <ellipse cx={-12} cy={129} rx={26} ry={11} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.5} />
            <rect
              x={-28}
              y={76}
              width={30}
              height={42}
              rx={8}
              fill="#a17a43"
              stroke={OUTLINE}
              strokeWidth={3.8}
            />
            <rect
              x={3}
              y={76}
              width={30}
              height={42}
              rx={8}
              fill="#a17a43"
              stroke={OUTLINE}
              strokeWidth={3.8}
            />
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

        {/* Slightly loose oversized faded-red shirt hem */}
        <g transform={t.bodyTransform}>
          {!t.isSide && !t.isKneel && (
            <path
              d="M -47 78 L 47 78 L 49 98 C 30 102, -30 102, -49 98 Z"
              fill="#c25951"
              stroke={OUTLINE}
              strokeWidth={4}
            />
          )}

          {/* Messy upright spiky boy hair */}
          <g transform={t.headTransform}>
            <path
              d="M -44 -20 L -50 -44 L -30 -38 L -22 -64 L -6 -48 L 6 -68 L 18 -48 L 36 -58 L 38 -36 L 50 -40 L 44 -16 C 28 -30, -28 -30, -44 -20 Z"
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. DaduCharacter — 70yo Rahim Dadu
// ---------------------------------------------------------------------------

export interface DaduCharacterProps extends Project3CharacterProps {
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

      {/* White lungi */}
      <LungiOverlay
        t={t}
        baseColor="#f1f5f9"
        stripeColor="#94a3b8"
        borderColor="#cbd5e1"
        sandalColor="#78350f"
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Optional Cane in right hand */}
          {withCane && (
            <BambooCaneProp
              x={t.rightWrist.x + 8}
              y={t.rightWrist.y + 42}
              scale={0.95}
              rot={t.isSide ? 8 : 3}
            />
          )}

          {/* Optional Pocket Radio in left hand */}
          {withRadio && (
            <PocketRadioProp
              x={t.leftWrist.x - 4}
              y={t.leftWrist.y - 4}
              scale={0.78}
              playing={true}
            />
          )}

          {/* Long flowing white beard anchored below mouth (y >= 40) so lip-sync stays clear */}
          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 2)" : undefined}>
              <path
                d="M -38 14 Q -26 40 -14 40 Q 0 43 14 40 Q 26 40 38 14 C 42 54, 24 90, 0 96 C -24 90, -42 54, -38 14 Z"
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={3.6}
                strokeLinejoin="round"
              />
              {/* Soft beard strand lines */}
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
// 4. RokeyaCharacter — 36yo wife (green saree + red border + pallu + bangles)
// ---------------------------------------------------------------------------

export const RokeyaCharacter: React.FC<Project3CharacterProps> = (props) => {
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
    hairStyle: "long",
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
          {/* Saree pallu draped over head (framing hair & shoulders without obscuring face) */}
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
                {/* Outer pallu hood over head */}
                <path
                  d="M -52 60 C -62 6, -54 -56, 0 -58 C 54 -56, 62 6, 52 60 L 38 56 C 48 16, 44 -34, 0 -36 C -44 -34, -48 16, -38 56 Z"
                  fill="#15803d"
                  stroke={OUTLINE}
                  strokeWidth={3.8}
                />
                {/* Crisp red & gold saree border framing the pallu */}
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

          {/* Glass bangles on both wrists */}
          <Bangles cx={t.leftWrist.x} cy={t.leftWrist.y} rot={t.leftArmRot} />
          <Bangles cx={t.rightWrist.x} cy={t.rightWrist.y} rot={t.rightArmRot} />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. NupurCharacter — 8yo daughter (scale ~0.72, twin braids, yellow frock, anklets)
// ---------------------------------------------------------------------------

export const NupurCharacter: React.FC<Project3CharacterProps> = (props) => {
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
    pantsColor: skinTone, // bare legs below yellow frock!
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
      {/* Simple strap sandal */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={side ? 15 : 14}
        ry={7}
        fill="#dc2626"
        stroke={OUTLINE}
        strokeWidth={3}
      />
      {/* Silver anklet (নুপুর) with tiny jingle beads */}
      <path
        d={`M ${cx - 12} ${cy - 14} Q ${cx} ${cy - 10} ${cx + 12} ${cy - 14}`}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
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
        {/* Anklets & cute sandals */}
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
          {/* Yellow flared frock skirt + Peter-Pan collar + waist sash */}
          {!t.isKneel && (
            <g>
              {t.isSide ? (
                <path
                  d="M -26 52 L 28 52 L 42 126 C 20 132, -22 132, -38 126 Z"
                  fill="#facc15"
                  stroke={OUTLINE}
                  strokeWidth={4}
                />
              ) : (
                <g>
                  {/* Peter Pan white collar */}
                  <path
                    d="M -24 -22 Q -14 -4 0 -14 Q 14 -4 24 -22 Z"
                    fill="#fef9c3"
                    stroke={OUTLINE}
                    strokeWidth={2.8}
                  />
                  {/* Waist sash */}
                  <rect
                    x={-41}
                    y={52}
                    width={82}
                    height={10}
                    rx={3}
                    fill="#ef4444"
                    stroke={OUTLINE}
                    strokeWidth={2.8}
                  />
                  {/* Flared pleated skirt */}
                  <path
                    d="M -41 62 L 41 62 L 54 124 C 30 132, -30 132, -54 124 Z"
                    fill="#facc15"
                    stroke={OUTLINE}
                    strokeWidth={4}
                  />
                  {/* Pleats & hem stripe */}
                  <line x1={-16} y1={62} x2={-22} y2={126} stroke="#ca8a04" strokeWidth={2.4} />
                  <line x1={16} y1={62} x2={22} y2={126} stroke="#ca8a04" strokeWidth={2.4} />
                  <path
                    d="M -52 117 Q 0 124 52 117"
                    fill="none"
                    stroke="#fef9c3"
                    strokeWidth={4}
                  />
                </g>
              )}
            </g>
          )}

          {/* Twin braids with red ribbons */}
          <g transform={t.headTransform}>
            {t.isSide ? (
              <g transform="translate(-38, 10) rotate(12)">
                <ellipse cx={0} cy={12} rx={8} ry={11} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                <ellipse cx={-2} cy={28} rx={7} ry={10} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                <ellipse cx={-4} cy={44} rx={5.5} ry={8} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                <RibbonBow x={2} y={-2} />
                <RibbonBow x={-4} y={50} />
              </g>
            ) : (
              <>
                {[-50, 50].map((bx, sideIdx) => {
                  const dir = sideIdx === 0 ? -1 : 1;
                  return (
                    <g key={bx} transform={`translate(${bx}, 14) rotate(${dir * -10})`}>
                      <ellipse cx={0} cy={10} rx={7.5} ry={10} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                      <ellipse cx={dir * 2} cy={26} rx={6.5} ry={9.5} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                      <ellipse cx={dir * 3} cy={41} rx={5.5} ry={8} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
                      <RibbonBow x={0} y={-2} />
                      <RibbonBow x={dir * 3} y={48} />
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
// 6. MasterCharacter — 55yo Jalal Master (salt-and-pepper, half-shirt, jumping glasses)
// ---------------------------------------------------------------------------

export interface MasterCharacterProps extends Project3CharacterProps {
  /** Vertical comic jump offset in px (e.g. 0..28 for S04 salt-tea shock!) */
  glassesJump?: number;
  withUmbrella?: boolean;
}

export const MasterCharacter: React.FC<MasterCharacterProps> = ({
  glassesJump = 0,
  withUmbrella = false,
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
    sleeveColor: skinShadow, // skin forearms -> white half-sleeves drawn dynamically over upper arms!
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#1e293b",
    pantsColor: "#64748b", // grey trousers
    skinTone,
    skinShadow,
    hairStyle: "receding",
    hairColor: "#334155",
    glasses: false, // custom thick black-frame glasses supporting `glassesJump`
  };

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* White Half-Shirt Upper Sleeves (shoulder -> elbow) so forearms remain bare */}
          <line
            x1={t.leftShoulder.x}
            y1={t.leftShoulder.y}
            x2={t.leftElbow.x}
            y2={t.leftElbow.y}
            stroke={OUTLINE}
            strokeWidth={26}
            strokeLinecap="round"
          />
          <line
            x1={t.leftShoulder.x}
            y1={t.leftShoulder.y}
            x2={t.leftElbow.x}
            y2={t.leftElbow.y}
            stroke="#f8fafc"
            strokeWidth={18}
            strokeLinecap="round"
          />
          <line
            x1={t.rightShoulder.x}
            y1={t.rightShoulder.y}
            x2={t.rightElbow.x}
            y2={t.rightElbow.y}
            stroke={OUTLINE}
            strokeWidth={26}
            strokeLinecap="round"
          />
          <line
            x1={t.rightShoulder.x}
            y1={t.rightShoulder.y}
            x2={t.rightElbow.x}
            y2={t.rightElbow.y}
            stroke="#f8fafc"
            strokeWidth={18}
            strokeLinecap="round"
          />

          {/* Optional folded black umbrella held in left hand */}
          {withUmbrella && (
            <UmbrellaProp
              x={t.leftWrist.x - 4}
              y={t.leftWrist.y + 38}
              scale={0.95}
              rot={t.isSide ? 12 : -6}
            />
          )}

          {/* Salt-and-pepper side-parted hair + thick black-frame glasses (with comic glassesJump) */}
          <g transform={t.headTransform}>
            {/* Salt-and-pepper side-parted hair */}
            <path
              d="M -46 -10 C -46 -44, -18 -54, -8 -44 C 2 -54, 46 -46, 46 -10 C 32 -26, 8 -28, -8 -22 C -24 -28, -36 -22, -46 -10 Z"
              fill="#1e293b"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
            {/* Silver-grey side-part streaks */}
            <path
              d="M -42 -14 C -38 -28, -26 -36, -14 -34 M 24 -36 C 36 -30, 42 -20, 44 -12"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <line x1={-10} y1={-46} x2={-8} y2={-24} stroke="#cbd5e1" strokeWidth={2.5} />

            {/* Thick black-frame glasses (lifts up by glassesJump on comic shock!) */}
            <g
              transform={`translate(${t.isSide ? 10 : 0}, ${2 - glassesJump})`}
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
