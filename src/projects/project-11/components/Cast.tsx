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

export type SupportingCastId =
  | "policeGuard"
  | "passerbyUmbrella"
  | "schoolChild";

export const CHARACTER_BASE_SCALES: Record<
  CharacterId | SupportingCastId,
  number
> = {
  rabeya: 0.96,
  arif: 1.01,
  sharmin: 0.96,
  saleh: 1.0,
  tanvir: 1.03,
  sumi: 0.96,
  policeGuard: 1.02,
  passerbyUmbrella: 0.98,
  schoolChild: 0.72,
} as const;

/**
 * Returns the exact `y` prop to anchor a character's feet cleanly on `groundY`
 * (default 695, clearing the y=780 subtitle zone on 1920x1080).
 */
export function groundYFor(
  character: CharacterId | SupportingCastId,
  groundY = 695,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export interface Project11CharacterProps extends CharacterProps {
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
 * Mirrors CharacterRig's exact root/torso/head/wrist transforms so layered
 * dress-up accents, rain/wetness overlays, and held props stay pixel-locked
 * to `bodyLean`, `headTilt`, `flip`, `squashX/Y`, `walkPhase`, and `gesture`.
 */
function useRigTransforms(
  props: Project11CharacterProps,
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
  props: Project11CharacterProps,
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
// SHARED PROP & GARMENT OVERLAYS
// ===========================================================================

const DrapedWarmShawlOverlay: React.FC<{
  isSide: boolean;
  isKneel: boolean;
  primaryColor?: string;
  trimColor?: string;
}> = ({
  isSide,
  isKneel,
  primaryColor = "#881337",
  trimColor = "#fde68a",
}) => {
  if (isSide) {
    return (
      <g>
        <path
          d="M -30 -20 C -12 -4, 18 -2, 32 -16 L 34 44 C 14 54, -18 52, -34 36 Z"
          fill={primaryColor}
          stroke={OUTLINE}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        <line
          x1={-32}
          y1={32}
          x2={32}
          y2={38}
          stroke={trimColor}
          strokeWidth={3.5}
        />
      </g>
    );
  }
  const bottomY = isKneel ? 48 : 56;
  return (
    <g>
      <path
        d={`M -44 -20 C -20 -6, 20 -6, 44 -20 L 48 ${bottomY} C 20 ${bottomY + 12}, -20 ${bottomY + 12}, -48 ${bottomY} Z`}
        fill={primaryColor}
        stroke={OUTLINE}
        strokeWidth={3.6}
        strokeLinejoin="round"
      />
      {/* Woven gold border stripes */}
      <path
        d={`M -46 ${bottomY - 8} Q 0 ${bottomY + 4} 46 ${bottomY - 8}`}
        fill="none"
        stroke={trimColor}
        strokeWidth={4}
      />
      <path
        d={`M -46 ${bottomY - 15} Q 0 ${bottomY - 3} 46 ${bottomY - 15}`}
        fill="none"
        stroke="#f59e0b"
        strokeWidth={1.8}
      />
      {/* Fold crease */}
      <path
        d="M -26 -14 Q -10 12 -4 44"
        fill="none"
        stroke="rgba(15, 23, 42, 0.25)"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </g>
  );
};

const ClothBundleProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Tied top knot */}
    <path
      d="M -8 -24 L -16 -38 L -2 -30 L 12 -40 L 8 -24 Z"
      fill="#e2e8f0"
      stroke={OUTLINE}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    {/* Rounded cloth potla */}
    <ellipse
      cx={0}
      cy={0}
      rx={30}
      ry={24}
      fill="#cbd5e1"
      stroke={OUTLINE}
      strokeWidth={3.8}
    />
    {/* Subtle checked pattern */}
    <path
      d="M -24 -4 Q 0 6 24 -4 M -22 8 Q 0 18 22 8"
      fill="none"
      stroke="#64748b"
      strokeWidth={2.5}
    />
    {/* Twine tie */}
    <rect
      x={-11}
      y={-26}
      width={22}
      height={6}
      rx={2}
      fill="#78350f"
      stroke={OUTLINE}
      strokeWidth={2}
    />
  </g>
);

const CoffeeMugProp: React.FC<{
  x: number;
  y: number;
  color?: string;
  showSteam?: boolean;
}> = ({ x, y, color = "#fef3c7", showSteam = true }) => {
  const frame = useCurrentFrame();
  const steamShift = Math.sin(frame * 0.14) * 3;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {showSteam && (
        <g opacity={0.65} stroke="#f8fafc" strokeWidth={2.4} fill="none">
          <path
            d={`M -5 -20 Q ${-9 + steamShift} -30 -5 -40`}
            strokeLinecap="round"
          />
          <path
            d={`M 5 -22 Q ${9 - steamShift} -32 5 -42`}
            strokeLinecap="round"
          />
        </g>
      )}
      <path
        d="M 10 -10 C 20 -10, 20 8, 10 8"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      <rect
        x={-11}
        y={-15}
        width={22}
        height={27}
        rx={4}
        fill={color}
        stroke={OUTLINE}
        strokeWidth={3.4}
      />
      <ellipse
        cx={0}
        cy={-15}
        rx={11}
        ry={3.5}
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={2.2}
      />
    </g>
  );
};

// ===========================================================================
// 1. RabeyaCharacter — রাবেয়া খাতুন (65yo dignified retired schoolteacher)
// ===========================================================================

export type RabeyaVariant = "dignified" | "worn" | "sereneWhite";

export interface RabeyaCharacterProps extends Project11CharacterProps {
  variant?: RabeyaVariant;
  hasShawl?: boolean;
  /** Wiping spectacles with saree aanchal / cloth (Scene 1). */
  holdingSpectaclesCloth?: boolean;
  /** Holding blue/white metered-dose asthma inhaler (Scene 2–3). */
  holdingInhaler?: boolean;
  /** Holding amber glass medicine bottle (Scene 3). */
  holdingBottle?: boolean;
  /** Clutching small tied cloth potla bundle (Scene 3–4). */
  holdingBundle?: boolean;
  /** Rainwater streaks & damp saree patches (Scene 4). */
  wetClothes?: boolean;
  /** Open Bengali textbook held on lap/hands (Scene 7). */
  holdingBook?: boolean;
  /** Warm maroon & cream shawl draped by Sumi (Scene 7). */
  drapedShawl?: boolean;
}

export const RabeyaCharacter: React.FC<RabeyaCharacterProps> = ({
  variant = "dignified",
  hasShawl = false,
  holdingSpectaclesCloth = false,
  holdingInhaler = false,
  holdingBottle = false,
  holdingBundle = false,
  wetClothes = false,
  holdingBook = false,
  drapedShawl = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 14;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.rabeya;
  const frame = useCurrentFrame();

  const appearance: CharacterAppearance = (() => {
    if (variant === "worn") {
      return resolveCharacterAppearance("sickMother", {
        outfit: "saree",
        outfitColor: "#cbd5e1",
        outfitAccent: "#64748b",
        collarStyle: "borderedSaree",
        shawl: hasShawl && !drapedShawl,
        shawlColor: "#94a3b8",
        bindi: true,
        earrings: false,
        glasses: true,
        pantsColor: "#94a3b8",
        skinTone: "#deb08b",
        skinShadow: "#c8956e",
        hairStyle: "long",
        hairColor: "#94a3b8",
      });
    }
    if (variant === "sereneWhite") {
      return resolveCharacterAppearance("mother", {
        outfit: "saree",
        outfitColor: "#f8fafc",
        outfitAccent: "#0f766e",
        collarStyle: "borderedSaree",
        shawl: hasShawl && !drapedShawl,
        shawlColor: "#fde68a",
        bindi: true,
        earrings: true,
        glasses: true,
        pantsColor: "#e2e8f0",
        skinTone: "#e4b895",
        skinShadow: "#cea07b",
        hairStyle: "long",
        hairColor: "#cbd5e1",
      });
    }
    // dignified (Scene 1)
    return resolveCharacterAppearance("mother", {
      outfit: "saree",
      outfitColor: "#fef3c7",
      outfitAccent: "#92400e",
      collarStyle: "borderedSaree",
      shawl: hasShawl && !drapedShawl,
      shawlColor: "#fde68a",
      bindi: true,
      earrings: true,
      glasses: true,
      pantsColor: "#f5e6c8",
      skinTone: "#e4b895",
      skinShadow: "#cea07b",
      hairStyle: "long",
      hairColor: "#94a3b8",
    });
  })();

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Wet saree patches in Scene 4 rain */}
          {wetClothes && (
            <g opacity={0.42}>
              <ellipse cx={-20} cy={42} rx={16} ry={22} fill="#334155" />
              <ellipse cx={22} cy={76} rx={18} ry={26} fill="#1e293b" />
              <ellipse cx={0} cy={118} rx={28} ry={14} fill="#334155" />
            </g>
          )}

          {/* Warm shawl draped over shoulders by Sumi in Scene 7 */}
          {drapedShawl && (
            <DrapedWarmShawlOverlay
              isSide={t.isSide}
              isKneel={t.isKneel}
              primaryColor="#881337"
              trimColor="#fde68a"
            />
          )}

          {/* Silver-gray hair bun (খোঁপা) & elder streaks */}
          <g transform={t.headTransform}>
            <g transform={t.isSide ? "translate(10, 2)" : undefined}>
              {/* Dignified low elder bun behind head */}
              <circle
                cx={t.isSide ? -42 : 40}
                cy={-16}
                r={11}
                fill="#94a3b8"
                stroke={OUTLINE}
                strokeWidth={3.4}
              />
              {/* Silver-white hair streaks at temples */}
              <path
                d="M -36 -22 Q -22 -34 -8 -30 M 8 -30 Q 22 -34 36 -22"
                fill="none"
                stroke="#f8fafc"
                strokeWidth={3.2}
                strokeLinecap="round"
                opacity={0.78}
              />
              {/* Gentle age smile lines */}
              <path
                d="M -22 18 Q -18 26 -14 29 M 22 18 Q 18 26 14 29"
                fill="none"
                stroke="#a16207"
                strokeWidth={1.8}
                opacity={0.35}
                strokeLinecap="round"
              />
              {wetClothes && (
                <g fill="#7dd3fc" opacity={0.75}>
                  <path d="M -32 -14 Q -36 -4 -32 2 Q -28 -4 -32 -14 Z" />
                  <path d="M 34 -10 Q 30 0 34 6 Q 38 0 34 -10 Z" />
                  <path d="M -10 -44 Q -14 -34 -10 -28 Q -6 -34 -10 -44 Z" />
                </g>
              )}
            </g>
          </g>

          {/* Held Props (pixel-locked to wrists) */}
          {holdingSpectaclesCloth && (
            <g
              transform={`translate(${t.rightWrist.x - 4}, ${t.rightWrist.y - 4})`}
            >
              <path
                d="M -14 -8 Q 0 -18 14 -6 L 10 18 Q 0 12 -12 18 Z"
                fill="#fef3c7"
                stroke={OUTLINE}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <line
                x1={-10}
                y1={12}
                x2={8}
                y2={12}
                stroke="#92400e"
                strokeWidth={3}
              />
            </g>
          )}

          {holdingInhaler && (
            <g
              transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y - 8}) rotate(-18)`}
            >
              {/* L-shaped asthma inhaler */}
              <path
                d="M -8 -18 L 6 -18 L 6 4 L 18 4 L 18 14 L -8 14 Z"
                fill="#0284c7"
                stroke={OUTLINE}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <rect
                x={-6}
                y={-26}
                width={10}
                height={10}
                rx={2}
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            </g>
          )}

          {holdingBottle && (
            <g
              transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y - 6}) rotate(${Math.sin(frame * 0.65) * 6})`}
            >
              <rect
                x={-8}
                y={-18}
                width={16}
                height={28}
                rx={4}
                fill="#b45309"
                stroke={OUTLINE}
                strokeWidth={3}
              />
              <rect
                x={-4}
                y={-26}
                width={8}
                height={8}
                rx={2}
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
              <rect x={-7} y={-8} width={14} height={11} fill="#fef3c7" />
            </g>
          )}

          {holdingBundle && (
            <ClothBundleProp
              x={t.isSide ? t.rightWrist.x + 12 : 0}
              y={t.isSide ? t.rightWrist.y - 8 : 34}
            />
          )}

          {holdingBook && (
            <g transform="translate(0, 32)">
              {/* Open Bengali textbook on lap/hands */}
              <path
                d="M -42 -12 Q -21 -20 0 -10 Q 21 -20 42 -12 L 46 20 Q 21 12 0 22 Q -21 12 -46 20 Z"
                fill="#fefce8"
                stroke={OUTLINE}
                strokeWidth={3.6}
                strokeLinejoin="round"
              />
              <line
                x1={0}
                y1={-10}
                x2={0}
                y2={22}
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              <path
                d="M -34 -3 L -10 -5 M -34 6 L -10 4 M 10 -5 L 34 -3 M 10 4 L 34 6"
                stroke="#64748b"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 2. ArifCharacter — আরিফ (35yo materialistic urban son)
// ===========================================================================

export interface ArifCharacterProps extends Project11CharacterProps {
  variant?: "office" | "casual";
  /** Thick legal file folder with papers (Scene 1). */
  holdingLegalFolder?: boolean;
  /** Eating spoon in dining room (Scene 2). */
  holdingSpoon?: boolean;
}

export const ArifCharacter: React.FC<ArifCharacterProps> = ({
  variant = "office",
  holdingLegalFolder = false,
  holdingSpoon = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 22;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.arif;

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: variant === "office" ? "#0284c7" : "#334155",
    outfitAccent: variant === "office" ? "#0f172a" : "#1e293b",
    sleeveColor: variant === "office" ? "#0369a1" : "#475569",
    collarStyle: variant === "office" ? "collarTie" : "buttonShirt",
    belt: true,
    beltColor: "#0f172a",
    watch: true,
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
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {holdingLegalFolder && (
            <g
              transform={`translate(${t.rightWrist.x + 8}, ${t.rightWrist.y - 6}) rotate(-10)`}
            >
              {/* Protruding legal papers */}
              <rect
                x={-14}
                y={-32}
                width={28}
                height={36}
                rx={2}
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={2.6}
              />
              {/* Thick legal folder cover */}
              <rect
                x={-18}
                y={-24}
                width={36}
                height={44}
                rx={4}
                fill="#b45309"
                stroke={OUTLINE}
                strokeWidth={3.5}
              />
              {/* Red legal tie ribbon */}
              <line
                x1={-18}
                y1={-4}
                x2={18}
                y2={-4}
                stroke="#dc2626"
                strokeWidth={4}
              />
              <rect x={-9} y={-18} width={18} height={8} fill="#fef3c7" />
            </g>
          )}

          {holdingSpoon && (
            <g
              transform={`translate(${t.rightWrist.x - 4}, ${t.rightWrist.y - 10}) rotate(-32)`}
            >
              <line
                x1={0}
                y1={14}
                x2={0}
                y2={-16}
                stroke="#cbd5e1"
                strokeWidth={4.5}
                strokeLinecap="round"
              />
              <ellipse
                cx={0}
                cy={-21}
                rx={6}
                ry={9}
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={2.5}
              />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 3. SharminCharacter — শারমিন (30yo arrogant daughter-in-law)
// ===========================================================================

export interface SharminCharacterProps extends Project11CharacterProps {
  /** Serving platter with fish curry bowl (Scene 2). */
  holdingServingTray?: boolean;
}

export const SharminCharacter: React.FC<SharminCharacterProps> = ({
  holdingServingTray = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 33;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.sharmin;

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#be185d",
    outfitAccent: "#f59e0b",
    collarStyle: "borderedSaree",
    shawl: false,
    bindi: true,
    earrings: true,
    pantsColor: "#9d174d",
    skinTone: "#e7b996",
    skinShadow: "#d29f7a",
    hairStyle: "long",
    hairColor: "#0f172a",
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
          {/* Gold necklace & wrist bangles accent */}
          {!t.isSide && (
            <g>
              <path
                d="M -16 -21 Q 0 -4 16 -21"
                fill="none"
                stroke="#fbbf24"
                strokeWidth={4.2}
                strokeLinecap="round"
              />
              <circle cx={0} cy={-10} r={3.5} fill="#ef4444" stroke={OUTLINE} strokeWidth={1.5} />
            </g>
          )}
          <circle
            cx={t.leftWrist.x}
            cy={t.leftWrist.y - 7}
            r={6.5}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={3.5}
          />
          <circle
            cx={t.rightWrist.x}
            cy={t.rightWrist.y - 7}
            r={6.5}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={3.5}
          />

          {/* Glamorous hair ornament bun */}
          <g transform={t.headTransform}>
            <circle
              cx={t.isSide ? -38 : 34}
              cy={-30}
              r={11}
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <circle
              cx={t.isSide ? -36 : 36}
              cy={-30}
              r={4}
              fill="#fbbf24"
            />
          </g>

          {holdingServingTray && (
            <g
              transform={`translate(${t.isSide ? t.rightWrist.x + 12 : t.rightWrist.x}, ${t.rightWrist.y - 10})`}
            >
              {/* Steel serving tray */}
              <ellipse
                cx={0}
                cy={4}
                rx={36}
                ry={9}
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={3.4}
              />
              {/* Rich curry bowl */}
              <path
                d="M -20 2 L 20 2 L 14 -14 L -14 -14 Z"
                fill="#fef3c7"
                stroke={OUTLINE}
                strokeWidth={3}
              />
              <ellipse cx={0} cy={-14} rx={15} ry={4.5} fill="#dc2626" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 4. SalehCharacter — সালেহ আহমেদ (62yo kind late husband in flashback)
// ===========================================================================

export interface SalehCharacterProps extends Project11CharacterProps {
  /** Steaming ceramic teacup (Scene 1 flashback). */
  holdingTeacup?: boolean;
}

export const SalehCharacter: React.FC<SalehCharacterProps> = ({
  holdingTeacup = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 41;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.saleh;

  const appearance = resolveCharacterAppearance("elderWorker", {
    outfit: "kurta",
    outfitColor: "#fef3c7",
    outfitAccent: "#b45309",
    collarStyle: "embroideredKurta",
    shawl: true,
    shawlColor: "#92400e",
    hat: "none",
    glasses: true,
    mustache: true,
    pantsColor: "#f8fafc",
    skinTone: "#e4b58f",
    skinShadow: "#cc9a72",
    hairStyle: "receding",
    hairColor: "#94a3b8",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      {holdingTeacup && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <g
              transform={`translate(${t.rightWrist.x + (t.isSide ? 10 : 0)}, ${t.rightWrist.y - 8})`}
            >
              {/* Saucer */}
              <ellipse
                cx={0}
                cy={12}
                rx={18}
                ry={4.5}
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              <CoffeeMugProp x={0} y={2} color="#ffffff" showSteam={true} />
            </g>
          </g>
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 5. TanvirCharacter — ম্যাজিস্ট্রেট তানভীর (32yo upright District Magistrate)
// ===========================================================================

export type TanvirVariant = "offduty" | "magistrate";

export interface TanvirCharacterProps extends Project11CharacterProps {
  variant?: TanvirVariant;
  /** Large black umbrella in rain (Scene 4). */
  holdingUmbrella?: boolean;
  /** Bright torchlight beam cone from other hand (Scene 4). */
  holdingFlashlight?: boolean;
  /** Stamped blue/gold official govt document folder (Scene 6). */
  holdingOfficialDoc?: boolean;
  /** Warm ceramic coffee mug (Scene 7). */
  holdingCoffee?: boolean;
}

export const TanvirCharacter: React.FC<TanvirCharacterProps> = ({
  variant = "magistrate",
  holdingUmbrella = false,
  holdingFlashlight = false,
  holdingOfficialDoc = false,
  holdingCoffee = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 52;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.tanvir;

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: variant === "offduty" ? "#1e293b" : "#0f172a",
    outfitAccent: variant === "offduty" ? "#38bdf8" : "#1e3a8a",
    sleeveColor: variant === "offduty" ? "#334155" : "#1e293b",
    collarStyle: variant === "offduty" ? "buttonShirt" : "collarTie",
    badge: variant === "magistrate",
    badgeColor: "#fbbf24",
    belt: true,
    beltColor: "#0f172a",
    watch: true,
    pantsColor: "#0f172a",
    skinTone: "#e0ae87",
    skinShadow: "#c8946d",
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

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* Formal Magistrate Blazer Lapels & Gold Govt Crest */}
          {variant === "magistrate" && !t.isSide && (
            <g>
              <polygon
                points="-34,-18 -14,-18 -4,26 -38,16"
                fill="#1e293b"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              <polygon
                points="34,-18 14,-18 4,26 38,16"
                fill="#1e293b"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              {/* Crisp white pocket square */}
              <polygon
                points="14,14 28,14 25,6 17,9"
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={2}
              />
              {/* Gold Govt Emblem Pin */}
              <circle
                cx={-22}
                cy={12}
                r={7}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
              <circle cx={-22} cy={12} r={3} fill="#15803d" />
            </g>
          )}

          {/* Off-duty dark rain jacket lapels */}
          {variant === "offduty" && !t.isSide && (
            <g>
              <line
                x1={0}
                y1={-6}
                x2={0}
                y2={86}
                stroke="#475569"
                strokeWidth={3}
              />
              <path
                d="M -22 -18 L -6 -2 L -20 12 Z M 22 -18 L 6 -2 L 20 12 Z"
                fill="#334155"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            </g>
          )}

          {/* Large Black Rain Umbrella */}
          {holdingUmbrella && (
            <g
              transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y - 10})`}
            >
              {/* Handle & shaft */}
              <path
                d="M 0 0 L 0 12 Q 0 22 -9 22 Q -16 22 -16 14"
                fill="none"
                stroke="#451a03"
                strokeWidth={4.5}
                strokeLinecap="round"
              />
              <line
                x1={0}
                y1={0}
                x2={0}
                y2={-152}
                stroke={OUTLINE}
                strokeWidth={4.5}
              />
              {/* Canopy */}
              <path
                d="M -105 -120 C -90 -178, 90 -178, 105 -120 Q 52 -134 0 -120 Q -52 -134 -105 -120 Z"
                fill="#0f172a"
                stroke={OUTLINE}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              <path
                d="M -45 -162 Q -28 -140 -32 -124 M 45 -162 Q 28 -140 32 -124"
                fill="none"
                stroke="#334155"
                strokeWidth={2.5}
              />
              <line
                x1={0}
                y1={-164}
                x2={0}
                y2={-174}
                stroke={OUTLINE}
                strokeWidth={4}
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Torchlight beam */}
          {holdingFlashlight && (
            <g
              transform={`translate(${t.leftWrist.x - 4}, ${t.leftWrist.y - 4})`}
            >
              <polygon
                points="-14,0 -210,-52 -210,58"
                fill="rgba(254, 240, 138, 0.34)"
              />
              <rect
                x={-18}
                y={-6}
                width={26}
                height={12}
                rx={3}
                fill="#334155"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              <circle cx={-18} cy={0} r={6} fill="#fef08a" />
            </g>
          )}

          {/* Stamped Official Government Document Folder (Scene 6) */}
          {holdingOfficialDoc && (
            <g
              transform={`translate(${t.rightWrist.x + 8}, ${t.rightWrist.y - 10}) rotate(-8)`}
            >
              <rect
                x={-20}
                y={-28}
                width={42}
                height={52}
                rx={4}
                fill="#1e3a8a"
                stroke={OUTLINE}
                strokeWidth={3.6}
              />
              <rect
                x={-14}
                y={-22}
                width={30}
                height={40}
                rx={2}
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
              {/* Gold government seal & red stamp */}
              <circle
                cx={1}
                cy={-6}
                r={9}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={2}
              />
              <line
                x1={-9}
                y1={8}
                x2={11}
                y2={8}
                stroke="#0f172a"
                strokeWidth={2.2}
              />
              <rect x={-9} y={12} width={16} height={4} fill="#dc2626" />
            </g>
          )}

          {holdingCoffee && (
            <CoffeeMugProp
              x={t.rightWrist.x + (t.isSide ? 10 : 0)}
              y={t.rightWrist.y - 10}
              color="#fef3c7"
              showSteam={true}
            />
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 6. SumiCharacter — ডা. সুমি (30yo compassionate physician)
// ===========================================================================

export interface SumiCharacterProps extends Project11CharacterProps {
  /** White medical coat & draped stethoscope (default true). */
  isDoctorCoat?: boolean;
  /** Folded warm shawl held out to drape over Rabeya (Scene 7). */
  holdingShawlToDrape?: boolean;
  /** Warm ceramic coffee mug (Scene 7). */
  holdingCoffee?: boolean;
}

export const SumiCharacter: React.FC<SumiCharacterProps> = ({
  isDoctorCoat = true,
  holdingShawlToDrape = false,
  holdingCoffee = false,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 64;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.sumi;

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: isDoctorCoat ? "#0d9488" : "#7c3aed",
    outfitAccent: isDoctorCoat ? "#5eead4" : "#fde68a",
    collarStyle: "borderedSaree",
    shawl: false,
    bindi: true,
    earrings: true,
    watch: true,
    pantsColor: isDoctorCoat ? "#0f766e" : "#6d28d9",
    skinTone: "#e5b691",
    skinShadow: "#ce9c75",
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

      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {/* White Doctor's Coat Overlay */}
          {isDoctorCoat && !t.isSide && (
            <g>
              {/* Left & right crisp white coat panels leaving teal center visible */}
              <path
                d="M -39 -20 L -11 -20 L -6 108 L -46 108 Z"
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={3.6}
                strokeLinejoin="round"
              />
              <path
                d="M 11 -20 L 39 -20 L 46 108 L 6 108 Z"
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={3.6}
                strokeLinejoin="round"
              />
              {/* Coat lapels */}
              <polygon
                points="-32,-20 -11,-20 -6,18 -24,10"
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={2.5}
              />
              <polygon
                points="32,-20 11,-20 6,18 24,10"
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={2.5}
              />
              {/* Coat pocket + pen */}
              <rect
                x={14}
                y={22}
                width={20}
                height={20}
                rx={3}
                fill="#f1f5f9"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
              <line
                x1={22}
                y1={14}
                x2={22}
                y2={24}
                stroke="#0284c7"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            </g>
          )}

          {isDoctorCoat && t.isSide && (
            <path
              d="M -27 -20 L 28 -20 L 34 108 L -30 108 Z"
              fill="#f8fafc"
              stroke={OUTLINE}
              strokeWidth={3.6}
            />
          )}

          {/* Detailed SVG Stethoscope Draped Around Neck */}
          {isDoctorCoat && (
            <g>
              <path
                d="M -21 -22 C -28 8, -16 32, 0 32 C 16 32, 28 8, 21 -22"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={6}
                strokeLinecap="round"
              />
              <path
                d="M -21 -22 C -28 8, -16 32, 0 32 C 16 32, 28 8, 21 -22"
                fill="none"
                stroke="#334155"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <line
                x1={0}
                y1={32}
                x2={-16}
                y2={56}
                stroke={OUTLINE}
                strokeWidth={4.5}
                strokeLinecap="round"
              />
              <circle
                cx={-17}
                cy={58}
                r={7.5}
                fill="#cbd5e1"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              <circle cx={-17} cy={58} r={3.5} fill="#64748b" />
            </g>
          )}

          {/* Warm folded shawl held out to drape onto Rabeya */}
          {holdingShawlToDrape && (
            <g
              transform={`translate(${t.isSide ? t.rightWrist.x + 10 : -12}, ${t.isSide ? t.rightWrist.y - 6 : 24})`}
            >
              <path
                d="M -42 -12 Q 0 -22 42 -12 L 38 22 Q 0 14 -38 22 Z"
                fill="#881337"
                stroke={OUTLINE}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />
              <path
                d="M -36 14 Q 0 6 36 14"
                fill="none"
                stroke="#fde68a"
                strokeWidth={3.5}
              />
            </g>
          )}

          {holdingCoffee && (
            <CoffeeMugProp
              x={t.rightWrist.x + (t.isSide ? 10 : 0)}
              y={t.rightWrist.y - 10}
              color="#fef3c7"
              showSteam={true}
            />
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 7. SUPPORTING CAST — PoliceGuard, PasserbyUmbrella, SchoolChild
// ===========================================================================

export const PoliceGuardCharacter: React.FC<Project11CharacterProps> = ({
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 77;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.policeGuard;

  const appearance = resolveCharacterAppearance("securityGuard", {
    outfit: "shirt",
    outfitColor: "#1e3a8a",
    outfitAccent: "#0f172a",
    sleeveColor: "#1e40af",
    collarStyle: "buttonShirt",
    badge: true,
    badgeColor: "#fbbf24",
    belt: true,
    beltColor: "#0f172a",
    hat: "cap",
    hatColor: "#1e3a8a",
    pantsColor: "#0f172a",
    skinTone: "#d2966d",
    skinShadow: "#b97c54",
    hairStyle: "short",
    hairColor: "#0f172a",
    mustache: true,
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />
      {/* Shoulder police whistle cord */}
      {!t.isSide && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <path
              d="M 24 -20 Q 12 2 4 14"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        </g>
      )}
    </g>
  );
};

export interface PasserbyUmbrellaCharacterProps
  extends Project11CharacterProps {
  umbrellaColor?: string;
}

export const PasserbyUmbrellaCharacter: React.FC<
  PasserbyUmbrellaCharacterProps
> = ({ umbrellaColor = "#334155", showShadow = true, ...props }) => {
  const blinkOffset = props.blinkOffset ?? 83;
  const effectiveScale =
    (props.scale ?? 1) * CHARACTER_BASE_SCALES.passerbyUmbrella;

  const appearance = resolveCharacterAppearance("poorYouth", {
    outfit: "shirt",
    outfitColor: "#334155",
    outfitAccent: "#1e293b",
    sleeveColor: "#475569",
    collarStyle: "plain",
    belt: false,
    pantsColor: "#0f172a",
    skinTone: "#c88d65",
    skinShadow: "#af744d",
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  const resolvedProps: Project11CharacterProps = {
    pose: "sideWalk",
    ...props,
  };
  const t = useRigTransforms(resolvedProps, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(
          resolvedProps,
          effectiveScale,
          blinkOffset,
          appearance
        )}
      />
      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          <g
            transform={`translate(${t.rightWrist.x + 6}, ${t.rightWrist.y - 8}) rotate(12)`}
          >
            <line
              x1={0}
              y1={8}
              x2={0}
              y2={-136}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <path
              d="M -88 -110 C -72 -162, 72 -162, 88 -110 Q 42 -122 0 -110 Q -42 -122 -88 -110 Z"
              fill={umbrellaColor}
              stroke={OUTLINE}
              strokeWidth={3.8}
            />
          </g>
        </g>
      </g>
    </g>
  );
};

export interface SchoolChildCharacterProps extends Project11CharacterProps {
  variant?: 0 | 1 | 2;
  holdingSlate?: boolean;
}

export const SchoolChildCharacter: React.FC<SchoolChildCharacterProps> = ({
  variant = 0,
  holdingSlate = true,
  showShadow = true,
  ...props
}) => {
  const blinkOffset = props.blinkOffset ?? 25 + variant * 19;
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.schoolChild;

  const isGirl = variant === 1;
  const appearance = resolveCharacterAppearance("schoolStudent", {
    outfit: "shirt",
    outfitColor: variant === 2 ? "#e0f2fe" : "#f8fafc",
    outfitAccent: variant === 1 ? "#0f766e" : "#1d4ed8",
    sleeveColor: "#e2e8f0",
    collarStyle: "collarTie",
    badge: true,
    badgeColor: "#fbbf24",
    belt: true,
    beltColor: "#0f172a",
    schoolBackpack: true,
    bindi: isGirl,
    pantsColor: variant === 1 ? "#0f766e" : "#1e293b",
    skinTone: "#e5b68f",
    skinShadow: "#cd9b73",
    hairStyle: isGirl ? "long" : "child",
    hairColor: "#0f172a",
  });

  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  return (
    <g>
      <GroundContactShadow t={t} showShadow={showShadow} />
      <CharacterRig
        {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)}
      />

      {/* Red hair ribbons for variant 1 */}
      {isGirl && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <g transform={t.headTransform}>
              <circle
                cx={-36}
                cy={-26}
                r={7}
                fill="#ef4444"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
              <circle
                cx={36}
                cy={-26}
                r={7}
                fill="#ef4444"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
            </g>
          </g>
        </g>
      )}

      {holdingSlate && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <g
              transform={`translate(${t.rightWrist.x}, ${t.rightWrist.y - 6}) rotate(-10)`}
            >
              <rect
                x={-16}
                y={-22}
                width={32}
                height={40}
                rx={3}
                fill="#92400e"
                stroke={OUTLINE}
                strokeWidth={3.2}
              />
              <rect
                x={-11}
                y={-17}
                width={22}
                height={30}
                fill={variant === 2 ? "#fef3c7" : "#1e293b"}
                stroke={OUTLINE}
                strokeWidth={1.8}
              />
              <line
                x1={-7}
                y1={-7}
                x2={7}
                y2={-7}
                stroke={variant === 2 ? "#475569" : "#f8fafc"}
                strokeWidth={2}
              />
              <line
                x1={-7}
                y1={1}
                x2={5}
                y2={1}
                stroke={variant === 2 ? "#475569" : "#f8fafc"}
                strokeWidth={2}
              />
            </g>
          </g>
        </g>
      )}
    </g>
  );
};
