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
  moti: 1.03,
  julhas: 1.0,
  kader: 1.02,
  tekka: 0.95,
  zohra: 0.93,
  member: 1.04,
  dokandar: 0.98,
  bystander: 0.96,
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

export interface Project12CharacterProps extends CharacterProps {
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
 * sunglasses, sweat stains, lungi wraps, gamcha, and held props stay pixel-locked to
 * `bodyLean`, `headTilt`, `flip`, `squashX/Y`, `walkPhase`, and `gesture`.
 */
function useRigTransforms(
  props: Project12CharacterProps,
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
  props: Project12CharacterProps,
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
// SHARED LAYERED COSTUME & COMIC OVERLAYS
// ===========================================================================

const NeckGamchaOverlay: React.FC<{
  isSide: boolean;
  redColor?: string;
  creamColor?: string;
}> = ({ isSide, redColor = "#dc2626", creamColor = "#fef3c7" }) => {
  if (isSide) {
    return (
      <g>
        <path
          d="M -18 -24 C -6 -10, 14 -8, 22 -22 L 24 -10 C 12 4, -8 4, -22 -12 Z"
          fill={redColor}
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        <path
          d="M -2 -8 L 12 -8 L 14 28 L -2 24 Z"
          fill={redColor}
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        <line x1={0} y1={16} x2={12} y2={16} stroke={creamColor} strokeWidth={3} />
      </g>
    );
  }
  return (
    <g>
      <path
        d="M -24 -22 C -14 -4, 14 -4, 24 -22 L 27 -11 C 14 8, -14 8, -27 -11 Z"
        fill={redColor}
        stroke={OUTLINE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d="M -24 -12 L -11 -8 L -13 30 L -28 24 Z"
        fill={redColor}
        stroke={OUTLINE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d="M 11 -8 L 24 -12 L 26 22 L 12 27 Z"
        fill={redColor}
        stroke={OUTLINE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <line x1={-25} y1={14} x2={-13} y2={14} stroke={creamColor} strokeWidth={3} />
      <line x1={-19} y1={-9} x2={-19} y2={24} stroke={creamColor} strokeWidth={2} opacity={0.85} />
      <line x1={13} y1={12} x2={25} y2={12} stroke={creamColor} strokeWidth={3} />
      <line x1={18} y1={-9} x2={18} y2={22} stroke={creamColor} strokeWidth={2} opacity={0.85} />
    </g>
  );
};

const LungiWrapOverlay: React.FC<{
  t: ComputedRigTransforms;
  baseColor?: string;
  stripeColor?: string;
  tucked?: boolean;
}> = ({ t, baseColor = "#1e3a8a", stripeColor = "#93c5fd", tucked = false }) => {
  if (t.isKneel) return null;
  const bottomY = tucked ? 128 : 164;
  if (t.isSide) {
    return (
      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          <path
            d={`M -30 82 L 32 82 L 36 ${bottomY} C 18 ${bottomY + 6}, -16 ${bottomY + 6}, -34 ${bottomY} Z`}
            fill={baseColor}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <line x1={-31} y1={96} x2={33} y2={96} stroke={stripeColor} strokeWidth={3.5} opacity={0.85} />
          <line x1={-33} y1={116} x2={34} y2={116} stroke={stripeColor} strokeWidth={3} opacity={0.75} />
          <line x1={-10} y1={84} x2={-10} y2={bottomY} stroke="#0f172a" strokeWidth={2.4} opacity={0.45} />
          <line x1={12} y1={84} x2={12} y2={bottomY} stroke={stripeColor} strokeWidth={2.2} opacity={0.7} />
        </g>
      </g>
    );
  }
  return (
    <g transform={t.rootTransform}>
      <g transform={t.bodyTransform}>
        <path
          d={`M -44 84 L 44 84 L 47 ${bottomY} C 22 ${bottomY + 6}, -22 ${bottomY + 6}, -47 ${bottomY} Z`}
          fill={baseColor}
          stroke={OUTLINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {/* Waist fold & check pattern */}
        <rect x={-44} y={82} width={88} height={11} rx={3} fill={baseColor} stroke={OUTLINE} strokeWidth={3} />
        <line x1={-44} y1={104} x2={44} y2={104} stroke={stripeColor} strokeWidth={3.5} opacity={0.85} />
        <line x1={-45} y1={bottomY - 14} x2={45} y2={bottomY - 14} stroke={stripeColor} strokeWidth={4} opacity={0.9} />
        {[-22, 0, 22].map((lx) => (
          <line
            key={lx}
            x1={lx}
            y1={93}
            x2={lx}
            y2={bottomY}
            stroke={lx === 0 ? "#0f172a" : stripeColor}
            strokeWidth={2.4}
            opacity={lx === 0 ? 0.55 : 0.72}
          />
        ))}
      </g>
    </g>
  );
};

// ===========================================================================
// 1. MotiCharacter (52, Village Matobbor / Grihostho)
// ===========================================================================

export interface MotiCharacterProps extends Project12CharacterProps {
  /** Traditional folded shoulder shawl/gamcha (default true) */
  withShawl?: boolean;
  /** Proud matobbor wooden walking cane beside right hand */
  withCane?: boolean;
  /** Embroidered gamcha wrapped on shoulder instead of shawl */
  withShoulderGamcha?: boolean;
}

export const MotiCharacter: React.FC<MotiCharacterProps> = ({
  withShawl = true,
  withCane = false,
  withShoulderGamcha = false,
  ...props
}) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.moti;
  const blinkOffset = props.blinkOffset ?? 18;
  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#92400e",
    outfitAccent: "#fbbf24",
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#450a03",
    pantsColor: "#f8fafc",
    skinTone: "#dfb08f",
    skinShadow: "#c9946f",
    hairStyle: "receding",
    hairColor: "#94a3b8",
    glasses: true,
    mustache: true,
    watch: true,
    shawl: withShawl && !withShoulderGamcha,
    shawlColor: "#fef3c7",
  });

  return (
    <g>
      <GroundContactShadow t={t} showShadow={props.showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />
      {/* Gold vest buttons & village elder maroon kurta trim */}
      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {withShoulderGamcha && (
            <NeckGamchaOverlay isSide={t.isSide} redColor="#b91c1c" creamColor="#fde68a" />
          )}
          {!t.isSide && (
            <g>
              {/* Gold pocket watch chain across maroon vest */}
              <path
                d="M 8 36 Q 22 48 34 38"
                fill="none"
                stroke="#fbbf24"
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <circle cx={34} cy={38} r={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
            </g>
          )}
          {withCane && !t.isKneel && (
            <g transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y}) rotate(${t.isSide ? 0 : 4})`}>
              <path
                d="M -14 -4 Q -4 -14 6 -4"
                fill="none"
                stroke="#78350f"
                strokeWidth={7}
                strokeLinecap="round"
              />
              <line x1={0} y1={-4} x2={0} y2={116} stroke="#78350f" strokeWidth={6} strokeLinecap="round" />
              <line x1={0} y1={-4} x2={0} y2={116} stroke={OUTLINE} strokeWidth={1.8} opacity={0.65} />
              <rect x={-3.5} y={110} width={7} height={8} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 2. JulhasCharacter (26, Fake Londoni "JJ" — 3 story variants)
// ===========================================================================

export type JulhasVariant = "londonSuit" | "sandoTorn" | "garageWorker";

export interface JulhasCharacterProps extends Project12CharacterProps {
  variant?: JulhasVariant;
  /** Visible underarm sweat stains + rising heat steam in noon sun (Scenes 2–3) */
  sweatStains?: boolean;
  /** Diesel grease smudges on cheek & hands in Scene 7 */
  greaseSmudges?: boolean;
}

export const JulhasCharacter: React.FC<JulhasCharacterProps> = ({
  variant = "londonSuit",
  sweatStains = false,
  greaseSmudges = false,
  ...props
}) => {
  const rawFrame = useCurrentFrame();
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.julhas;
  const blinkOffset = props.blinkOffset ?? 31;
  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const skinTone = "#dca278";
  const skinShadow = "#c98b60";

  const appearance: CharacterAppearance =
    variant === "londonSuit"
      ? resolveCharacterAppearance("modernYouth", {
          outfit: "shirt",
          outfitColor: "#18181b",
          outfitAccent: "#dc2626", // bright red tie
          sleeveColor: "#18181b",
          collarStyle: "collarTie",
          vest: true,
          vestColor: "#1e1b4b", // deep indigo-black velvet suit coat
          belt: true,
          beltColor: "#0f172a",
          watch: true,
          glasses: false, // custom cheap shiny sunglasses rendered below
          pantsColor: "#0f172a",
          skinTone,
          skinShadow,
          hairStyle: "short",
          hairColor: "#0f172a",
        })
      : variant === "sandoTorn"
        ? resolveCharacterAppearance("poorYouth", {
            outfit: "shirt",
            outfitColor: "#f8fafc",
            outfitAccent: "#cbd5e1",
            sleeveColor: skinShadow, // sleeveless bare arms
            collarStyle: "plain",
            vest: false,
            belt: false,
            watch: false,
            glasses: false,
            pantsColor: "#1e3a8a",
            skinTone,
            skinShadow,
            hairStyle: "short",
            hairColor: "#0f172a",
          })
        : resolveCharacterAppearance("poorYouth", {
            outfit: "kurta",
            outfitColor: "#0d9488", // humble warm teal cotton fatua
            outfitAccent: "#99f6e4",
            sleeveColor: "#0f766e",
            collarStyle: "embroideredKurta",
            vest: false,
            belt: false,
            watch: false,
            glasses: false,
            pantsColor: "#1e293b",
            skinTone,
            skinShadow,
            hairStyle: "short",
            hairColor: "#0f172a",
          });

  const sweatWave = Math.sin(rawFrame * 0.2) * 3;

  return (
    <g>
      <GroundContactShadow t={t} showShadow={props.showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />

      {/* Variant 1: London Suit — velvet sheen, flashy pocket square, sweat stains, & plastic sunglasses */}
      {variant === "londonSuit" && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            {!t.isSide && (
              <g>
                {/* Flashy red/gold pocket square on velvet coat */}
                <polygon
                  points="18,14 31,14 28,2 21,6"
                  fill="#ef4444"
                  stroke={OUTLINE}
                  strokeWidth={2}
                />
                <rect x={16} y={14} width={17} height={5} rx={1.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
                {/* Velvet coat highlight sheen stripes */}
                <line x1={-32} y1={-4} x2={-26} y2={62} stroke="#4338ca" strokeWidth={3} opacity={0.42} strokeLinecap="round" />
                <line x1={32} y1={-4} x2={26} y2={62} stroke="#4338ca" strokeWidth={3} opacity={0.42} strokeLinecap="round" />
              </g>
            )}

            {/* Underarm wet sweat patches + comic heat steam in scorching noon sun */}
            {sweatStains && !t.isSide && (
              <g>
                <ellipse cx={-36} cy={14} rx={10} ry={16} fill="#020617" opacity={0.62} />
                <ellipse cx={36} cy={14} rx={10} ry={16} fill="#020617" opacity={0.62} />
                <path
                  d={`M -48 ${-6 + sweatWave} Q -54 -18 -46 -30`}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  opacity={0.72}
                />
                <path
                  d={`M 48 ${-4 - sweatWave} Q 55 -16 47 -28`}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  opacity={0.72}
                />
              </g>
            )}

            {/* Cheap shiny plastic sunglasses */}
            <g transform={t.headTransform}>
              <g transform={t.isSide ? "translate(12, 0)" : undefined}>
                {/* Thick glossy plastic frames + dark lenses */}
                <rect
                  x={-37}
                  y={-15}
                  width={31}
                  height={21}
                  rx={6}
                  fill="#020617"
                  stroke="#38bdf8"
                  strokeWidth={2.8}
                />
                <rect
                  x={6}
                  y={-15}
                  width={31}
                  height={21}
                  rx={6}
                  fill="#020617"
                  stroke="#38bdf8"
                  strokeWidth={2.8}
                />
                {/* Bridge & temple arms */}
                <rect x={-7} y={-11} width={14} height={5} rx={2} fill="#0f172a" stroke="#38bdf8" strokeWidth={2} />
                <line x1={-46} y1={-8} x2={-37} y2={-8} stroke="#0f172a" strokeWidth={3.5} />
                <line x1={37} y1={-8} x2={46} y2={-8} stroke="#0f172a" strokeWidth={3.5} />
                {/* Cheap plastic glare diagonal shine */}
                <line x1={-31} y1={-11} x2={-21} y2={1} stroke="#f8fafc" strokeWidth={2.6} opacity={0.75} strokeLinecap="round" />
                <line x1={12} y1={-11} x2={22} y2={1} stroke="#f8fafc" strokeWidth={2.6} opacity={0.75} strokeLinecap="round" />
              </g>
            </g>
          </g>
        </g>
      )}

      {/* Variant 2: Torn Sando Genji + Old Lungi (Scene 6b vulnerable confession) */}
      {variant === "sandoTorn" && (
        <>
          <LungiWrapOverlay t={t} baseColor="#1e3a8a" stripeColor="#93c5fd" tucked={false} />
          <g transform={t.rootTransform}>
            <g transform={t.bodyTransform}>
              {!t.isSide && (
                <g>
                  {/* Sleeveless sando genji neck scoop & bare shoulder cutouts */}
                  <path
                    d="M -22 -24 Q 0 -6 22 -24 L 16 -24 Q 0 -11 -16 -24 Z"
                    fill={skinTone}
                    stroke={OUTLINE}
                    strokeWidth={2.4}
                  />
                  {/* Jagged torn cloth rips & stitched patch */}
                  <path
                    d="M -28 24 L -14 29 L -20 39 L -10 46 L -30 43 Z"
                    fill={skinShadow}
                    stroke={OUTLINE}
                    strokeWidth={2.4}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 16 48 L 30 52 L 22 61 L 34 67 L 15 66 Z"
                    fill={skinShadow}
                    stroke={OUTLINE}
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                  />
                  <rect x={10} y={8} width={18} height={16} rx={2} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2} />
                  <line x1={12} y1={12} x2={26} y2={20} stroke="#64748b" strokeWidth={1.8} />
                </g>
              )}
            </g>
          </g>
        </>
      )}

      {/* Variant 3: Garage Worker — Cotton Fatua + Tucked Lungi + Optional Grease Smudges (Scene 7) */}
      {variant === "garageWorker" && (
        <>
          <LungiWrapOverlay t={t} baseColor="#0f766e" stripeColor="#fde68a" tucked={true} />
          <g transform={t.rootTransform}>
            <g transform={t.bodyTransform}>
              <NeckGamchaOverlay isSide={t.isSide} redColor="#b45309" creamColor="#fef3c7" />
              {greaseSmudges && (
                <g>
                  <ellipse cx={-18} cy={46} rx={8} ry={5} fill="#1e293b" opacity={0.55} />
                  <ellipse cx={22} cy={62} rx={9} ry={5} fill="#0f172a" opacity={0.48} />
                  <g transform={t.headTransform}>
                    <ellipse cx={-24} cy={14} rx={7} ry={3.5} fill="#334155" opacity={0.62} />
                  </g>
                </g>
              )}
            </g>
          </g>
        </>
      )}
    </g>
  );
};

// ===========================================================================
// 3. KaderCharacter (28, Sharp Witty Village Mechanic)
// ===========================================================================

export interface KaderCharacterProps extends Project12CharacterProps {
  /** Red checkered mechanic gamcha around neck (default true) */
  withGamcha?: boolean;
  /** Subtle mechanic grease smudges on rolled sleeves */
  greaseSmudges?: boolean;
}

export const KaderCharacter: React.FC<KaderCharacterProps> = ({
  withGamcha = true,
  greaseSmudges = true,
  ...props
}) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.kader;
  const blinkOffset = props.blinkOffset ?? 44;
  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const appearance = resolveCharacterAppearance("worker", {
    outfit: "shirt",
    outfitColor: "#0369a1",
    outfitAccent: "#7dd3fc",
    sleeveColor: "#0284c7",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#451a03",
    watch: true,
    pantsColor: "#334155",
    skinTone: "#dca278",
    skinShadow: "#c4885f",
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  return (
    <g>
      <GroundContactShadow t={t} showShadow={props.showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />
      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          {withGamcha && (
            <NeckGamchaOverlay isSide={t.isSide} redColor="#dc2626" creamColor="#fef3c7" />
          )}
          {!t.isSide && (
            <g>
              {/* Pocket screwdriver / wrench tester pen clip */}
              <rect x={16} y={4} width={4} height={16} rx={1.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.6} />
              <rect x={23} y={6} width={3.5} height={14} rx={1.5} fill="#94a3b8" stroke={OUTLINE} strokeWidth={1.6} />
              {greaseSmudges && (
                <g opacity={0.55}>
                  <ellipse cx={-26} cy={52} rx={8} ry={4.5} fill="#1e293b" />
                  <ellipse cx={26} cy={66} rx={7} ry={4} fill="#0f172a" />
                </g>
              )}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 4. TekkaCharacter (22, Goofy Excitable Sidekick)
// ===========================================================================

export const TekkaCharacter: React.FC<Project12CharacterProps> = (props) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.tekka;
  const blinkOffset = props.blinkOffset ?? 57;
  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: "#ea580c",
    outfitAccent: "#fef08a",
    sleeveColor: "#f97316",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#451a03",
    watch: false,
    hat: "cap",
    hatColor: "#1d4ed8",
    pantsColor: "#334155",
    skinTone: "#e0aa80",
    skinShadow: "#c88d63",
    hairStyle: "short",
    hairColor: "#1e293b",
  });

  return (
    <g>
      <GroundContactShadow t={t} showShadow={props.showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />
      {/* Playful checkered shirt stripe accents */}
      {!t.isSide && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform} opacity={0.6}>
            <line x1={-36} y1={22} x2={36} y2={22} stroke="#fef08a" strokeWidth={3} />
            <line x1={-39} y1={52} x2={39} y2={52} stroke="#fef08a" strokeWidth={3} />
            <line x1={-22} y1={-16} x2={-22} y2={78} stroke="#9a3412" strokeWidth={2.5} />
            <line x1={22} y1={-16} x2={22} y2={78} stroke="#9a3412" strokeWidth={2.5} />
          </g>
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 5. ZohraCharacter (60, Stubborn Paan-Chewing Village Elder Woman)
// ===========================================================================

export interface ZohraCharacterProps extends Project12CharacterProps {
  /** Subtle chewing cheek puff + red paan corner accent */
  chewingPaan?: boolean;
}

export const ZohraCharacter: React.FC<ZohraCharacterProps> = ({
  chewingPaan = true,
  ...props
}) => {
  const rawFrame = useCurrentFrame();
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.zohra;
  const blinkOffset = props.blinkOffset ?? 68;
  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#be185d",
    outfitAccent: "#fde047",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#fbcfe8",
    bindi: true,
    earrings: true,
    pantsColor: "#be185d",
    skinTone: "#d8a682",
    skinShadow: "#be8964",
    hairStyle: "long",
    hairColor: "#94a3b8", // silver-grey elder hair
  });

  const chewScale = chewingPaan ? 1 + Math.sin(rawFrame * 0.35) * 0.14 : 1;

  return (
    <g>
      <GroundContactShadow t={t} showShadow={props.showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />
      {chewingPaan && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <g transform={t.headTransform}>
              <g transform={t.isSide ? "translate(10, 2)" : undefined}>
                {/* Subtle betel-leaf cheek puff & paan tint */}
                <ellipse
                  cx={18}
                  cy={19}
                  rx={7 * chewScale}
                  ry={5 * chewScale}
                  fill="#be8964"
                  opacity={0.48}
                />
                <circle cx={11} cy={27} r={2.3} fill="#991b1b" opacity={0.82} />
              </g>
            </g>
          </g>
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 6. MemberCharacter (55, Authoritative Village Member)
// ===========================================================================

export interface MemberCharacterProps extends Project12CharacterProps {
  /** Wooden walking cane in right hand (Scene 6 tap!) */
  withCane?: boolean;
}

export const MemberCharacter: React.FC<MemberCharacterProps> = ({
  withCane = false,
  ...props
}) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.member;
  const blinkOffset = props.blinkOffset ?? 79;
  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#f8fafc",
    outfitAccent: "#94a3b8",
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#0f172a", // crisp black Mujib/Nehru vest
    badge: true,
    badgeColor: "#38bdf8",
    hat: "tupi",
    hatColor: "#f8fafc",
    mustache: true,
    glasses: false,
    watch: true,
    pantsColor: "#f1f5f9",
    skinTone: "#dfb08f",
    skinShadow: "#c9946f",
    hairStyle: "receding",
    hairColor: "#cbd5e1",
  });

  return (
    <g>
      <GroundContactShadow t={t} showShadow={props.showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />
      {withCane && !t.isKneel && (
        <g transform={t.rootTransform}>
          <g transform={t.bodyTransform}>
            <g transform={`translate(${t.leftWrist.x}, ${t.leftWrist.y}) rotate(${t.isSide ? 0 : 4})`}>
              <path
                d="M -15 -4 Q -4 -15 6 -4"
                fill="none"
                stroke="#451a03"
                strokeWidth={7.5}
                strokeLinecap="round"
              />
              <line x1={0} y1={-4} x2={0} y2={116} stroke="#78350f" strokeWidth={6.5} strokeLinecap="round" />
              <line x1={0} y1={-4} x2={0} y2={116} stroke={OUTLINE} strokeWidth={1.8} opacity={0.65} />
              <rect x={-3.5} y={110} width={7} height={8} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
            </g>
          </g>
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 7. DokandarCharacter (Mokbul, Lively Tea-Stall Keeper)
// ===========================================================================

export const DokandarCharacter: React.FC<Project12CharacterProps> = (props) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.dokandar;
  const blinkOffset = props.blinkOffset ?? 91;
  const t = useRigTransforms(props, effectiveScale, blinkOffset);

  const appearance = resolveCharacterAppearance("worker", {
    outfit: "shirt",
    outfitColor: "#65a30d",
    outfitAccent: "#ecfccb",
    sleeveColor: "#84cc16",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#451a03",
    mustache: true,
    pantsColor: "#3f6212",
    skinTone: "#d89f76",
    skinShadow: "#bf845b",
    hairStyle: "short",
    hairColor: "#1e293b",
  });

  return (
    <g>
      <GroundContactShadow t={t} showShadow={props.showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />
      <g transform={t.rootTransform}>
        <g transform={t.bodyTransform}>
          <NeckGamchaOverlay isSide={t.isSide} redColor="#b45309" creamColor="#fef9c3" />
          {/* Tea-stall waist apron */}
          {!t.isSide && !t.isKneel && (
            <g>
              <path
                d="M -38 82 L 38 82 L 42 146 C 18 152, -18 152, -42 146 Z"
                fill="#fefce8"
                stroke={OUTLINE}
                strokeWidth={3.5}
              />
              <rect x={-20} y={96} width={40} height={24} rx={4} fill="#ecfccb" stroke={OUTLINE} strokeWidth={2.2} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 8. VillagerCharacter (Reusable Bystander with 3 distinct village looks)
// ===========================================================================

export interface VillagerCharacterProps extends Project12CharacterProps {
  variant?: 0 | 1 | 2;
}

const VILLAGER_VARIANTS: Record<0 | 1 | 2, CharacterAppearance> = {
  0: resolveCharacterAppearance("elderWorker", {
    outfit: "kurta",
    outfitColor: "#a16207",
    outfitAccent: "#fef08a",
    shawl: false,
    hat: "tupi",
    hatColor: "#f1f5f9",
    pantsColor: "#e2e8f0",
    mustache: true,
  }),
  1: resolveCharacterAppearance("poorYouth", {
    outfit: "shirt",
    outfitColor: "#7c2d12",
    outfitAccent: "#fed7aa",
    sleeveColor: "#9a3412",
    pantsColor: "#1e293b",
  }),
  2: resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#0f766e",
    outfitAccent: "#fde047",
    shawl: true,
    shawlColor: "#ccfbf1",
    hairColor: "#1e293b",
  }),
};

export const VillagerCharacter: React.FC<VillagerCharacterProps> = ({
  variant = 0,
  ...props
}) => {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES.bystander;
  const blinkOffset = props.blinkOffset ?? (15 + variant * 29);
  const t = useRigTransforms(props, effectiveScale, blinkOffset);
  const appearance = VILLAGER_VARIANTS[variant];

  return (
    <g>
      <GroundContactShadow t={t} showShadow={props.showShadow} />
      <CharacterRig {...forwardRigProps(props, effectiveScale, blinkOffset, appearance)} />
    </g>
  );
};
