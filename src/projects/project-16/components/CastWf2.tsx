import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CHARACTER_ARCHETYPES,
  CharacterRig,
  type CharacterAppearance,
  type CharacterProps,
} from "../../../components/Characters";

const OUTLINE = "#0f172a";

export type Wf2CharacterId = "mahmud" | "rupa" | "jabbar" | "kader";

export const CHARACTER_BASE_SCALES: Record<Wf2CharacterId, number> = {
  mahmud: 1.0,
  rupa: 0.95,
  jabbar: 1.04,
  kader: 0.98,
} as const;

/**
 * Anchors CharacterRig feet cleanly on `groundY` (default 695 to clear y=780 subtitles).
 */
export function groundYFor(
  character: Wf2CharacterId,
  groundY = 695,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export interface Project16Wf2CharacterProps extends CharacterProps {
  flip?: boolean;
}

interface ComputedRigTransforms {
  rootTransform: string;
  bodyTransform: string;
  headTransform: string;
  leftWrist: { x: number; y: number };
  rightWrist: { x: number; y: number };
  isSide: boolean;
}

/**
 * Mirrors CharacterRig's exact transforms so story-specific layered dress-up & props
 * (gamcha, pocket pen, wrist bangles, nose pin, padlock, ring) stay pixel-locked.
 */
function useRigTransforms(
  props: Project16Wf2CharacterProps,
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
    }
  }

  return {
    rootTransform: `translate(${x + shakeX}, ${y + shakeY}) scale(${sx}, ${effectiveScale}) translate(0, 182) scale(${squashX}, ${squashY}) translate(0, -182)`,
    bodyTransform: `translate(0, ${breathY}) rotate(${bodyLean})`,
    headTransform: `translate(0, ${-74 + talkBobY}) rotate(${effectiveHeadTilt})`,
    leftWrist,
    rightWrist,
    isSide: false,
  };
}

function forwardRigProps(
  props: Project16Wf2CharacterProps,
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

// ---------------------------------------------------------------------------
// Story Appearances & Layered Dress-Up Props
// ---------------------------------------------------------------------------

const MAHMUD_APPEARANCE: CharacterAppearance = {
  ...CHARACTER_ARCHETYPES.poorYouth,
  outfit: "shirt",
  outfitColor: "#4A90E2",
  outfitAccent: "#1e3a8a",
  sleeveColor: "#60a5fa",
  collarStyle: "buttonShirt",
  belt: true,
  beltColor: "#3E2723",
  pantsColor: "#2C3E50",
  skinTone: "#D2996C",
  skinShadow: "#b57a4c",
  hairStyle: "short",
  hairColor: "#111827",
  mustache: true,
  beard: "trimmed",
  beardColor: "#111827",
  faceShape: "oval",
  bodyBuild: "regular",
  ageLook: "adult",
  proportionPreset: "standard",
};

const RUPA_APPEARANCE: CharacterAppearance = {
  ...CHARACTER_ARCHETYPES.villageGirl,
  outfit: "saree",
  outfitColor: "#E91E63",
  outfitAccent: "#FBC02D",
  sleeveColor: "#be185d",
  collarStyle: "borderedSaree",
  skinTone: "#F5C794",
  skinShadow: "#dca770",
  hairStyle: "khopa",
  hairColor: "#0f172a",
  bindi: true,
  earrings: true,
  eyelashes: true,
  kajal: true,
  cheekBlush: true,
  faceShape: "round",
  bodyBuild: "slim",
  proportionPreset: "petiteYouth",
};

const JABBAR_APPEARANCE: CharacterAppearance = {
  ...CHARACTER_ARCHETYPES.richBusinessman,
  outfit: "kurta",
  outfitColor: "#FFF8E1",
  outfitAccent: "#fbbf24",
  sleeveColor: "#fef3c7",
  collarStyle: "embroideredKurta",
  vest: true,
  vestColor: "#3E2723",
  pantsColor: "#f8fafc",
  skinTone: "#dca278",
  skinShadow: "#c4865c",
  hairStyle: "receding",
  hairColor: "#64748b",
  glasses: true,
  glassesStyle: "rect",
  mustache: true,
  watch: true,
  ageLook: "elder",
  faceShape: "chubby",
  bodyBuild: "broad",
  proportionPreset: "heroicBroad",
};

const KADER_APPEARANCE: CharacterAppearance = {
  ...CHARACTER_ARCHETYPES.lankyYouth,
  outfit: "shirt",
  outfitColor: "#607D8B",
  outfitAccent: "#475569",
  sleeveColor: "#64748b",
  collarStyle: "buttonShirt",
  pantsColor: "#1e293b",
  skinTone: "#d4996e",
  skinShadow: "#ba7f54",
  hairStyle: "spiky",
  hairColor: "#0f172a",
  faceShape: "oval",
  bodyBuild: "slim",
  proportionPreset: "tallLanky",
};

const HeavyIronPadlock: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <path
      d="M -9 -14 C -9 -28, 9 -28, 9 -14"
      fill="none"
      stroke="#94a3b8"
      strokeWidth={4.5}
      strokeLinecap="round"
    />
    <rect
      x={-14}
      y={-15}
      width={28}
      height={24}
      rx={4}
      fill="#334155"
      stroke={OUTLINE}
      strokeWidth={3}
    />
    <circle cx={0} cy={-5} r={3.2} fill="#0f172a" />
    <path d="M -1.5 -3 L 1.5 -3 L 2.2 4 L -2.2 4 Z" fill="#0f172a" />
  </g>
);

const WristBangles: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={-5} rx={8.5} ry={3} fill="none" stroke="#FBC02D" strokeWidth={2.4} />
    <ellipse cx={0} cy={-8} rx={8.5} ry={3} fill="none" stroke="#E91E63" strokeWidth={2.4} />
    <ellipse cx={0} cy={-11} rx={8.5} ry={3} fill="none" stroke="#22c55e" strokeWidth={2.2} />
  </g>
);

const GamchaScarf: React.FC = () => (
  <g>
    {/* Draped terracotta-orange Bengali cotton gamcha over Kader's shoulders */}
    <path
      d="M -22 -18 Q 0 -6 22 -18 L 28 32 L 15 36 L 10 -4 Q 0 2 -10 -4 L -15 36 L -28 32 Z"
      fill="#D84315"
      stroke={OUTLINE}
      strokeWidth={2.6}
      strokeLinejoin="round"
    />
    <path
      d="M -21 8 L -17 8 M -22 18 L -16 18 M 17 8 L 21 8 M 16 18 L 22 18"
      stroke="#fef3c7"
      strokeWidth={2}
    />
  </g>
);

export const MahmudWf2: React.FC<Project16Wf2CharacterProps> = (props) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.mahmud;
  const tf = useRigTransforms(props, effectiveScale, 14);
  return (
    <g>
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, 14, MAHMUD_APPEARANCE)}
      />
      {/* Layered shirt pocket + pen synced cleanly to Mahmud's torso */}
      <g transform={tf.rootTransform} pointerEvents="none">
        <g transform={tf.bodyTransform}>
          {!tf.isSide && (
            <g transform="translate(13, 12)">
              <rect
                x={-8}
                y={0}
                width={16}
                height={18}
                rx={3}
                fill="#3b82f6"
                stroke={OUTLINE}
                strokeWidth={2}
              />
              <line x1={2} y1={-6} x2={2} y2={6} stroke="#fbbf24" strokeWidth={2.5} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

export const RupaWf2: React.FC<Project16Wf2CharacterProps> = (props) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.rupa;
  const tf = useRigTransforms(props, effectiveScale, 28);
  return (
    <g>
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, 28, RUPA_APPEARANCE)}
      />
      {/* Layered nose pin + glass bangles locked to head & wrists */}
      <g transform={tf.rootTransform} pointerEvents="none">
        <g transform={tf.bodyTransform}>
          {!tf.isSide && (
            <g transform={tf.headTransform}>
              <circle
                cx={4.5}
                cy={8}
                r={2.2}
                fill="#fef08a"
                stroke={OUTLINE}
                strokeWidth={1.1}
              />
            </g>
          )}
          <WristBangles x={tf.leftWrist.x} y={tf.leftWrist.y} />
          <WristBangles x={tf.rightWrist.x} y={tf.rightWrist.y} />
        </g>
      </g>
    </g>
  );
};

export const JabbarWf2: React.FC<
  Project16Wf2CharacterProps & { holdingLock?: boolean }
> = ({ holdingLock = false, ...props }) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.jabbar;
  const tf = useRigTransforms(props, effectiveScale, 42);
  return (
    <g>
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, 42, JABBAR_APPEARANCE)}
      />
      <g transform={tf.rootTransform} pointerEvents="none">
        <g transform={tf.bodyTransform}>
          {/* Gold stone ring on right hand */}
          <circle
            cx={tf.rightWrist.x}
            cy={tf.rightWrist.y}
            r={3.2}
            fill="#ef4444"
            stroke="#fbbf24"
            strokeWidth={1.6}
          />
          {holdingLock && (
            <HeavyIronPadlock x={tf.rightWrist.x} y={tf.rightWrist.y + 12} />
          )}
        </g>
      </g>
    </g>
  );
};

export const KaderWf2: React.FC<Project16Wf2CharacterProps> = (props) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.kader;
  const tf = useRigTransforms(props, effectiveScale, 55);
  return (
    <g>
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, 55, KADER_APPEARANCE)}
      />
      <g transform={tf.rootTransform} pointerEvents="none">
        <g transform={tf.bodyTransform}>
          {!tf.isSide && <GamchaScarf />}
        </g>
      </g>
    </g>
  );
};
