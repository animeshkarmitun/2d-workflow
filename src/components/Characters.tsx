import React from "react";
import { useCurrentFrame } from "remotion";
import {
  buildFrontTorsoPath,
  CHARACTER_PROPORTION_PRESETS,
  getBodyBuildMetrics,
  getFaceContour,
  type CharacterAgeLook,
  type CharacterBeardStyle,
  type CharacterBodyBuild,
  type CharacterFaceShape,
  type CharacterGlassesStyle,
  type CharacterNoseStyle,
  type CharacterProportionPreset,
} from "./characterGeometry";
import {
  AgeMarkers,
  BeardFeature,
  CHARACTER_OUTLINE,
  GlassesOverlay,
  HairBack,
  HairTop,
  HeadExtras,
  NoseFeature,
  TorsoDetails,
  type CharacterCollarStyle,
  type CharacterHairStyle,
  type CharacterHatStyle,
  type CharacterOutfitStyle,
  type CharacterPartAppearance,
} from "./characterParts";

export {
  CHARACTER_PROPORTION_PRESETS,
  type CharacterAgeLook,
  type CharacterBeardStyle,
  type CharacterBodyBuild,
  type CharacterCollarStyle,
  type CharacterFaceShape,
  type CharacterGlassesStyle,
  type CharacterHairStyle,
  type CharacterHatStyle,
  type CharacterNoseStyle,
  type CharacterOutfitStyle,
  type CharacterProportionPreset,
};

export type CharacterExpression =
  | "neutral"
  | "angry"
  | "sad"
  | "shocked"
  | "scared"
  | "crying"
  | "gentle"
  | "creepy"
  | "sick"
  | "ashamed"
  | "relieved";

export type CharacterPose = "front" | "sideWalk" | "sideRun" | "kneel";

export type CharacterGesture =
  | "idle"
  | "plead"
  | "handOnHeart"
  | "coverFace"
  | "handsOnHead"
  | "armsOutPanic"
  | "comfortReach"
  | "reachLeft"
  | "holdHandRight"
  | "holdHandLeft"
  | "waveOff"
  | "cough"
  | "hugRight"
  | "hugLeft";

export interface CharacterAppearance extends CharacterPartAppearance {
  faceShape?: CharacterFaceShape;
  bodyBuild?: CharacterBodyBuild;
  proportionPreset?: CharacterProportionPreset;
  /** Optional custom head scale multiplier (overrides proportionPreset.headScale) */
  headScale?: number;
}

export type CharacterArchetype =
  | "richBusinessman"
  | "poorYouth"
  | "schoolStudent"
  | "mother"
  | "sickMother"
  | "securityGuard"
  | "elderWorker"
  | "worker"
  | "firefighter"
  | "modernYouth"
  | "elderWoman"
  | "villageGirl"
  | "chubbyUncle"
  | "lankyYouth"
  | "beardedElder"
  | "ruralFarmer";

export const CHARACTER_ARCHETYPES: Record<CharacterArchetype, CharacterAppearance> = {
  richBusinessman: {
    outfit: "kurta",
    outfitColor: "#7f1d1d",
    outfitAccent: "#fbbf24",
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#1e1b4b",
    pantsColor: "#f8fafc",
    skinTone: "#e5b895",
    skinShadow: "#d19d77",
    hairStyle: "receding",
    hairColor: "#94a3b8",
    glasses: true,
    mustache: true,
    watch: true,
  },
  poorYouth: {
    outfit: "shirt",
    outfitColor: "#0f766e",
    outfitAccent: "#115e59",
    sleeveColor: "#0d9488",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#451a03",
    pantsColor: "#334155",
    skinTone: "#dca278",
    skinShadow: "#c98b60",
    hairStyle: "short",
    hairColor: "#0f172a",
  },
  schoolStudent: {
    outfit: "shirt",
    outfitColor: "#f8fafc",
    outfitAccent: "#1e3a8a",
    sleeveColor: "#e2e8f0",
    collarStyle: "collarTie",
    badge: true,
    badgeColor: "#1d4ed8",
    belt: true,
    beltColor: "#0f172a",
    schoolBackpack: true,
    pantsColor: "#1e293b",
    skinTone: "#dca278",
    skinShadow: "#c98b60",
    hairStyle: "short",
    hairColor: "#0f172a",
  },
  mother: {
    outfit: "saree",
    outfitColor: "#a78bfa",
    outfitAccent: "#6d28d9",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#ddd6fe",
    bindi: true,
    earrings: true,
    pantsColor: "#a78bfa",
    skinTone: "#deb08b",
    skinShadow: "#c8956e",
    hairStyle: "long",
    hairColor: "#334155",
  },
  sickMother: {
    outfit: "saree",
    outfitColor: "#94a3b8",
    outfitAccent: "#64748b",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#cbd5e1",
    pantsColor: "#94a3b8",
    skinTone: "#deb08b",
    skinShadow: "#c8956e",
    hairStyle: "long",
    hairColor: "#475569",
  },
  securityGuard: {
    outfit: "shirt",
    outfitColor: "#92400e",
    outfitAccent: "#78350f",
    sleeveColor: "#b45309",
    collarStyle: "buttonShirt",
    badge: true,
    badgeColor: "#facc15",
    belt: true,
    beltColor: "#1e293b",
    hat: "cap",
    hatColor: "#78350f",
    pantsColor: "#451a03",
    skinTone: "#d2966d",
    skinShadow: "#b97c54",
    hairStyle: "short",
    hairColor: "#334155",
    mustache: true,
  },
  elderWorker: {
    outfit: "kurta",
    outfitColor: "#64748b",
    outfitAccent: "#cbd5e1",
    collarStyle: "embroideredKurta",
    shawl: true,
    shawlColor: "#94a3b8",
    hat: "tupi",
    hatColor: "#f8fafc",
    pantsColor: "#cbd5e1",
    skinTone: "#d69e76",
    skinShadow: "#be845b",
    hairStyle: "receding",
    hairColor: "#e2e8f0",
    mustache: true,
  },
  worker: {
    outfit: "shirt",
    outfitColor: "#d97706",
    outfitAccent: "#92400e",
    sleeveColor: "#b45309",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#451a03",
    pantsColor: "#334155",
    skinTone: "#d4986e",
    skinShadow: "#bc8057",
    hairStyle: "short",
    hairColor: "#1e293b",
  },
  firefighter: {
    outfit: "shirt",
    outfitColor: "#dc2626",
    outfitAccent: "#facc15",
    sleeveColor: "#b91c1c",
    collarStyle: "turnout",
    belt: true,
    beltColor: "#1e293b",
    badge: true,
    badgeColor: "#facc15",
    hat: "helmet",
    hatColor: "#facc15",
    pantsColor: "#991b1b",
    skinTone: "#dca278",
    skinShadow: "#c4885f",
    hairStyle: "short",
    hairColor: "#0f172a",
  },
  modernYouth: {
    outfit: "shirt",
    outfitColor: "#0284c7",
    outfitAccent: "#0369a1",
    sleeveColor: "#0ea5e9",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#0f172a",
    watch: true,
    pantsColor: "#1e293b",
    skinTone: "#e4b48f",
    skinShadow: "#cf9b74",
    hairStyle: "short",
    hairColor: "#1e293b",
  },
  elderWoman: {
    outfit: "saree",
    outfitColor: "#f1f5f9",
    outfitAccent: "#64748b",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#cbd5e1",
    pantsColor: "#e2e8f0",
    skinTone: "#cfa07c",
    skinShadow: "#b88763",
    hairStyle: "widowBun",
    hairColor: "#cbd5e1",
    faceShape: "oval",
    proportionPreset: "elderStooped",
    ageLook: "elder",
    noseStyle: "pointed",
    glasses: true,
    glassesStyle: "halfMoon",
  },
  villageGirl: {
    outfit: "salwarKurta",
    outfitColor: "#0d9488",
    outfitAccent: "#f59e0b",
    pantsColor: "#fef3c7",
    skinTone: "#dfb08b",
    skinShadow: "#c8956e",
    hairStyle: "beni",
    hairColor: "#0f172a",
    faceShape: "oval",
    proportionPreset: "petiteYouth",
    eyelashes: true,
    kajal: true,
    bindi: true,
    earrings: true,
    noseStyle: "button",
  },
  chubbyUncle: {
    outfit: "lungiKurta",
    outfitColor: "#fef3c7",
    outfitAccent: "#b45309",
    collarStyle: "embroideredKurta",
    pantsColor: "#0f766e",
    skinTone: "#dba379",
    skinShadow: "#c2895f",
    hairStyle: "curly",
    hairColor: "#334155",
    mustache: true,
    proportionPreset: "shortStout",
    noseStyle: "button",
    ageLook: "middle",
  },
  lankyYouth: {
    outfit: "shirt",
    outfitColor: "#2563eb",
    outfitAccent: "#1d4ed8",
    sleeveColor: "#3b82f6",
    collarStyle: "buttonShirt",
    belt: true,
    beltColor: "#1e293b",
    pantsColor: "#334155",
    skinTone: "#dca379",
    skinShadow: "#c68b61",
    hairStyle: "spiky",
    hairColor: "#0f172a",
    proportionPreset: "tallLanky",
    noseStyle: "pointed",
  },
  beardedElder: {
    outfit: "kurta",
    outfitColor: "#f8fafc",
    outfitAccent: "#94a3b8",
    collarStyle: "embroideredKurta",
    shawl: true,
    shawlColor: "#78716c",
    hat: "tupi",
    hatColor: "#f8fafc",
    pantsColor: "#e2e8f0",
    skinTone: "#d29970",
    skinShadow: "#b97f56",
    hairStyle: "receding",
    hairColor: "#e2e8f0",
    mustache: true,
    beard: "longWhite",
    proportionPreset: "elderStooped",
    noseStyle: "hooked",
  },
  ruralFarmer: {
    outfit: "lungiKurta",
    outfitColor: "#e2e8f0",
    outfitAccent: "#92400e",
    hat: "gamchaWrap",
    hatColor: "#dc2626",
    pantsColor: "#991b1b",
    skinTone: "#c98b60",
    skinShadow: "#b07249",
    hairStyle: "short",
    hairColor: "#1e293b",
    beard: "stubble",
    faceShape: "squareJaw",
    bodyBuild: "broad",
    noseStyle: "broad",
  },
};

export function resolveCharacterAppearance(
  archetype: CharacterArchetype,
  overrides: Partial<CharacterAppearance> = {}
): CharacterAppearance {
  return { ...CHARACTER_ARCHETYPES[archetype], ...overrides };
}

export interface CharacterProps {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  expression?: CharacterExpression;
  pose?: CharacterPose;
  gesture?: CharacterGesture;
  mouthOpen?: number;
  walkPhase?: number;
  pointingRight?: boolean;
  holdingBag?: boolean;
  tears?: boolean;
  tremble?: boolean;
  sweatDrop?: boolean;
  headTilt?: number;
  bodyLean?: number;
  squashX?: number;
  squashY?: number;
  /** Overlapping follow-through lag (degrees) applied to head & trailing hair */
  followThroughLag?: number;
  animateOnTwos?: boolean;
  rimLightColor?: string;
  rimLightOpacity?: number;
  lookX?: number;
  lookY?: number;
  blinkOffset?: number;
  proportionPreset?: CharacterProportionPreset;
  appearance?: CharacterAppearance;
}

const OUTLINE = CHARACTER_OUTLINE;

function useBlink(offset = 0): boolean {
  const frame = useCurrentFrame();
  const cycle = (frame + offset) % 105;
  return cycle >= 99 && cycle <= 103;
}

const Eyes: React.FC<{
  expression: CharacterExpression;
  isBlinking: boolean;
  hasGlasses?: boolean;
  glassesStyle?: CharacterGlassesStyle;
  eyeColor?: string;
  eyeGlowColor?: string;
  eyelashes?: boolean;
  kajal?: boolean;
  ageLook?: CharacterAgeLook;
  lookX?: number;
  lookY?: number;
  side?: boolean;
}> = ({
  expression,
  isBlinking,
  hasGlasses = false,
  glassesStyle = "round",
  eyeColor = "#0f172a",
  eyeGlowColor,
  eyelashes = false,
  kajal = false,
  ageLook = "adult",
  lookX = 0,
  lookY = 0,
  side = false,
}) => {
  const browTilt =
    expression === "angry" || expression === "creepy"
      ? 11
      : expression === "sad" ||
          expression === "crying" ||
          expression === "scared" ||
          expression === "sick" ||
          expression === "ashamed"
        ? -9
        : expression === "shocked"
          ? -4
          : expression === "relieved"
            ? -3
            : 0;

  const browLift =
    expression === "shocked" || expression === "scared"
      ? -7
      : expression === "sad" || expression === "sick"
        ? -2
        : expression === "ashamed"
          ? 2
          : 0;
  const eyeScaleY = isBlinking
    ? 0.12
    : expression === "sick"
      ? 0.52
      : expression === "ashamed"
        ? 0.72
        : expression === "shocked" || expression === "scared"
          ? 1.15
          : 1;
  const effectiveLookY = expression === "ashamed" ? Math.max(lookY, 4) : lookY;
  const basePupil = ageLook === "child" ? 6.5 : 5.6;
  const pupilRadius =
    expression === "shocked" || expression === "scared" ? 4.2 : basePupil;
  const scleraColor = eyeGlowColor ? "#1e1b2e" : "#ffffff";
  const effectiveIris = eyeGlowColor ?? eyeColor;
  const browWidth = eyelashes ? 3.6 : 4.5;

  return (
    <g>
      <path
        d={`M -34 ${-18 + browLift} Q -22 ${-24 + browLift + browTilt * 0.4} -10 ${-18 + browLift + browTilt * 0.55}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={browWidth}
        strokeLinecap="round"
      />
      <path
        d={`M 10 ${-18 + browLift + browTilt * 0.55} Q 22 ${-24 + browLift + browTilt * 0.4} 34 ${-18 + browLift}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={browWidth}
        strokeLinecap="round"
      />

      {[-22, 22].map((cx, i) => (
        <g key={i} transform={`translate(${cx}, -2) scale(1, ${eyeScaleY})`}>
          {eyeGlowColor && (
            <circle cx={0} cy={0} r={17} fill={eyeGlowColor} opacity={0.35} />
          )}
          <ellipse
            cx={0}
            cy={0}
            rx={11.5}
            ry={13}
            fill={scleraColor}
            stroke={OUTLINE}
            strokeWidth={kajal ? 4.2 : 3.5}
          />
          {ageLook === "elder" && !isBlinking && (
            <path
              d="M -10 -7 Q 0 -13 10 -7"
              fill="none"
              stroke="rgba(15, 23, 42, 0.35)"
              strokeWidth={1.8}
            />
          )}
          {eyelashes && !isBlinking && (
            <g stroke={OUTLINE} strokeWidth={2.3} strokeLinecap="round">
              <line x1={i === 0 ? -10 : 10} y1={-6} x2={i === 0 ? -15 : 15} y2={-11} />
              <line x1={i === 0 ? -7 : 7} y1={-10} x2={i === 0 ? -10 : 10} y2={-15} />
            </g>
          )}
          {!isBlinking && (
            <>
              <circle cx={lookX} cy={1 + effectiveLookY} r={pupilRadius} fill={effectiveIris} />
              <circle cx={lookX + 2.2} cy={effectiveLookY - 1.8} r={2} fill="#ffffff" />
              {ageLook === "child" && (
                <circle cx={lookX - 2} cy={effectiveLookY + 2} r={1.1} fill="#ffffff" />
              )}
            </>
          )}
        </g>
      ))}

      {hasGlasses && <GlassesOverlay style={glassesStyle} side={side} />}
    </g>
  );
};

const Mouth: React.FC<{
  expression: CharacterExpression;
  mouthOpen: number;
  fangs?: boolean;
}> = ({ expression, mouthOpen, fangs = false }) => {
  if (mouthOpen > 0.15) {
    const h = 5 + mouthOpen * 16;
    const isAngry = expression === "angry" || expression === "creepy";
    const isSad =
      expression === "sad" ||
      expression === "crying" ||
      expression === "sick" ||
      expression === "ashamed";

    if (isAngry) {
      return (
        <g transform="translate(0, 27)">
          <path
            d={`M -14 3 Q 0 ${-6 - h * 0.35} 14 3 Q 8 ${h * 0.55} 0 ${h * 0.45} Q -8 ${h * 0.55} -14 3 Z`}
            fill="#7f1d1d"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          {fangs && <path d="M -8 -2 L -5 4 L -2 -2 M 2 -2 L 5 4 L 8 -2" fill="#ffffff" />}
        </g>
      );
    }

    if (isSad) {
      return (
        <g transform="translate(0, 28)">
          <ellipse
            cx={0}
            cy={0}
            rx={9.5}
            ry={h * 0.48}
            fill="#7f1d1d"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
        </g>
      );
    }

    return (
      <g transform="translate(0, 26)">
        <ellipse
          cx={0}
          cy={0}
          rx={12}
          ry={h * 0.6}
          fill="#7f1d1d"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        {fangs && (
          <path d="M -8 -3 L -5 3 L -2 -3 M 2 -3 L 5 3 L 8 -3" fill="#ffffff" />
        )}
        {mouthOpen > 0.4 && (
          <path d={`M -7 ${h * 0.2} Q 0 ${h * 0.55} 7 ${h * 0.2}`} fill="#f87171" />
        )}
      </g>
    );
  }

  if (expression === "creepy") {
    return (
      <g>
        <path
          d="M -16 24 Q 0 38 16 24"
          fill="#450a0a"
          stroke={OUTLINE}
          strokeWidth={3.6}
          strokeLinecap="round"
        />
        {fangs && <path d="M -9 25 L -6 31 L -3 25 M 3 25 L 6 31 L 9 25" fill="#ffffff" />}
      </g>
    );
  }
  if (expression === "angry") {
    return (
      <path d="M -14 30 Q 0 21 14 30" fill="none" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
    );
  }
  if (
    expression === "sad" ||
    expression === "crying" ||
    expression === "sick" ||
    expression === "ashamed"
  ) {
    return (
      <path d="M -12 31 Q 0 23 12 31" fill="none" stroke={OUTLINE} strokeWidth={3.8} strokeLinecap="round" />
    );
  }
  if (expression === "shocked") {
    return (
      <ellipse cx={0} cy={28} rx={8} ry={10} fill="#7f1d1d" stroke={OUTLINE} strokeWidth={3.5} />
    );
  }
  if (expression === "scared") {
    return (
      <path
        d="M -13 30 Q -6 21 0 26 Q 6 21 13 30 Q 6 35 0 33 Q -6 35 -13 30 Z"
        fill="#7f1d1d"
        stroke={OUTLINE}
        strokeWidth={3.4}
      />
    );
  }
  if (expression === "gentle" || expression === "relieved") {
    return (
      <path d="M -12 24 Q 0 33 12 24" fill="none" stroke={OUTLINE} strokeWidth={3.8} strokeLinecap="round" />
    );
  }
  return <line x1={-10} y1={27} x2={10} y2={27} stroke={OUTLINE} strokeWidth={3.8} strokeLinecap="round" />;
};

const OldBag: React.FC<{ x?: number; y?: number }> = ({ x = 0, y = 0 }) => (
  <g transform={`translate(${x}, ${y})`}>
    <path d="M -12 0 Q 0 -14 12 0" fill="none" stroke="#451a03" strokeWidth={4} />
    <rect x={-26} y={0} width={52} height={42} rx={8} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
    <rect x={-26} y={14} width={52} height={8} fill="#92400e" />
    <rect x={-6} y={12} width={12} height={12} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.5} />
  </g>
);

/**
 * Two-segment articulated arm (shoulder -> elbow -> hand) preventing inward poses
 * from collapsing both hands into a single center overlap.
 */
const ArticulatedArm: React.FC<{
  shoulderX: number;
  shoulderY: number;
  elbowX: number;
  elbowY: number;
  handX: number;
  handY: number;
  color: string;
  skinShadow: string;
  armStroke?: number;
  armOutline?: number;
}> = ({
  shoulderX,
  shoulderY,
  elbowX,
  elbowY,
  handX,
  handY,
  color,
  skinShadow,
  armStroke = 16,
  armOutline = 24,
}) => (
  <g>
    <path
      d={`M ${shoulderX} ${shoulderY} L ${elbowX} ${elbowY} L ${handX} ${handY}`}
      fill="none"
      stroke={OUTLINE}
      strokeWidth={armOutline}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d={`M ${shoulderX} ${shoulderY} L ${elbowX} ${elbowY} L ${handX} ${handY}`}
      fill="none"
      stroke={color}
      strokeWidth={armStroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx={handX} cy={handY} r={9.8} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.5} />
  </g>
);

interface CharacterHeadProps {
  appearance: CharacterAppearance;
  expression: CharacterExpression;
  isBlinking: boolean;
  lookX: number;
  lookY: number;
  mouthOpen: number;
  tears?: boolean;
  sweatDrop?: boolean;
  hairLag?: number;
  rimLightColor?: string;
  rimLightOpacity?: number;
  side?: boolean;
}

const CharacterHead: React.FC<CharacterHeadProps> = ({
  appearance,
  expression,
  isBlinking,
  lookX,
  lookY,
  mouthOpen,
  tears = false,
  sweatDrop = false,
  hairLag = 0,
  rimLightColor,
  rimLightOpacity = 0.55,
  side = false,
}) => {
  const {
    skinTone = "#e0a97f",
    skinShadow = "#d99b72",
    hairStyle = "short",
    hairColor = "#1e293b",
    outfitColor = "#0f766e",
    outfitAccent = "#134e4a",
    shawlColor,
    glasses = false,
    glassesStyle = "round",
    mustache = false,
    beard = "none",
    beardColor,
    noseStyle = "none",
    eyelashes = false,
    kajal = false,
    cheekBlush = false,
    ageLook = "adult",
    eyeGlowColor,
    fangs = false,
    faceShape = "round",
  } = appearance;

  const contour = getFaceContour(faceShape);
  const ghomtaColor = shawlColor ?? outfitColor;
  const effectiveBeardColor = beardColor ?? hairColor;
  const earOffsetX = side ? -(contour.earX - 4) : contour.earX;

  return (
    <g>
      <g transform={side ? undefined : `rotate(${hairLag})`}>
        <HairBack
          style={hairStyle}
          color={hairColor}
          ghomtaColor={ghomtaColor}
          ghomtaAccent={outfitAccent}
          side={side}
        />
      </g>
      {hairStyle !== "ghomta" && (side ? (
        <circle cx={earOffsetX} cy={4} r={9} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.5} />
      ) : (
        <>
          <circle cx={-contour.earX} cy={4} r={9.8} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.8} />
          <circle cx={contour.earX} cy={4} r={9.8} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.8} />
        </>
      ))}
      <path
        d={side ? contour.sidePath : contour.path}
        fill={skinTone}
        stroke={OUTLINE}
        strokeWidth={4.5}
      />
      {!side && (
        <>
          <path d={contour.shadePath} fill="rgba(15, 23, 42, 0.11)" />
          {rimLightColor && (
            <>
              <path
                d={contour.rimPath}
                fill={rimLightColor}
                opacity={rimLightOpacity * 0.58}
              />
              <path
                d={contour.rimStrokePath}
                fill="none"
                stroke={rimLightColor}
                strokeWidth={4.5}
                strokeLinecap="round"
                opacity={rimLightOpacity * 0.9}
              />
            </>
          )}
          <ellipse cx={-16} cy={-16} rx={12} ry={6} fill="rgba(255, 255, 255, 0.14)" />
        </>
      )}
      <HairTop
        style={hairStyle}
        color={hairColor}
        ghomtaColor={ghomtaColor}
        ghomtaAccent={outfitAccent}
      />
      <HeadExtras appearance={appearance} side={side} />

      <g transform={side ? "translate(10, 2)" : undefined}>
        <AgeMarkers ageLook={ageLook} cheekBlush={cheekBlush} />
        <BeardFeature style={beard} color={effectiveBeardColor} />
        {mustache && (
          <path
            d={
              side
                ? "M -16 18 Q -7 10 0 16 Q 7 10 16 18 Q 8 23 0 20 Q -8 23 -16 18 Z"
                : "M -18 18 Q -8 10 0 16 Q 8 10 18 18 Q 10 23 0 20 Q -10 23 -18 18 Z"
            }
            fill={beard !== "none" ? effectiveBeardColor : "#f8fafc"}
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
        )}
        <NoseFeature style={noseStyle} skinShadow={skinShadow} />
        <Eyes
          expression={expression}
          isBlinking={isBlinking}
          hasGlasses={glasses}
          glassesStyle={glassesStyle}
          eyeGlowColor={eyeGlowColor}
          eyelashes={eyelashes}
          kajal={kajal}
          ageLook={ageLook}
          lookX={lookX}
          lookY={lookY}
          side={side}
        />
        <Mouth expression={expression} mouthOpen={mouthOpen} fangs={fangs} />
      </g>

      {!side && expression === "angry" && (
        <path d="M 28 -34 L 34 -26 M 34 -34 L 28 -26" stroke="#ef4444" strokeWidth={3} strokeLinecap="round" />
      )}
      {!side && sweatDrop && (
        <g transform="translate(-38, -8)">
          <path
            d="M 0 -16 Q -9 0 0 10 Q 9 0 0 -16 Z"
            fill="#38bdf8"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
          <circle cx={-2} cy={2} r={2} fill="#ffffff" />
        </g>
      )}
      {tears && (
        <g fill="#7dd3fc" opacity={0.88}>
          <path d={side ? "M -8 12 Q -14 28 -8 38 Q -2 28 -8 12 Z" : "M -24 12 Q -30 28 -24 38 Q -18 28 -24 12 Z"} />
          <path d={side ? "M 30 12 Q 24 28 30 38 Q 36 28 30 12 Z" : "M 24 12 Q 18 28 24 38 Q 30 28 24 12 Z"} />
        </g>
      )}
    </g>
  );
};

export interface CharacterRigTransforms {
  rootTransform: string;
  bodyTransform: string;
  headTransform: string;
  leftWrist: { x: number; y: number };
  rightWrist: { x: number; y: number };
  isSide: boolean;
  isKneel: boolean;
  legSwing: number;
  shoulderHalfW: number;
}

/**
 * Shared rig transform hook for custom Cast wrappers so accessories/props stay pixel-locked
 * to `proportionPreset`, `bodyBuild`, `bodyLean`, `headTilt`, `squashX/Y`, `walkPhase`, and `gesture`.
 */
export function useCharacterRigTransforms(
  props: CharacterProps,
  effectiveScale?: number,
  blinkOffset = 12
): CharacterRigTransforms {
  const rawFrame = useCurrentFrame();
  const {
    x = 0,
    y = 0,
    scale = 1,
    flipX = false,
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
    proportionPreset,
    appearance = {},
  } = props;

  const resolvedScale = effectiveScale ?? scale;
  const presetKey = proportionPreset ?? appearance.proportionPreset ?? "standard";
  const propCfg = CHARACTER_PROPORTION_PRESETS[presetKey];
  const bodyBuild = appearance.bodyBuild ?? propCfg.defaultBodyBuild ?? "regular";
  const metrics = getBodyBuildMetrics(bodyBuild);
  const headScale = appearance.headScale ?? propCfg.headScale;
  const combScaleX = Number((propCfg.scaleX * squashX).toFixed(4));
  const combScaleY = Number((propCfg.scaleY * squashY).toFixed(4));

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
  const sx = flipX ? -resolvedScale : resolvedScale;
  const shoulderX = metrics.shoulderHalfW + 1;

  if (pose === "sideWalk" || pose === "sideRun") {
    const isRun = pose === "sideRun";
    const stride = Math.sin(walkPhase) * (isRun ? 36 : 26);
    const bounce = Math.abs(Math.cos(walkPhase)) * (isRun ? 7 : 4);
    const lean = (isRun ? 14 : 6) + (bodyBuild === "elderHunched" ? 7 : metrics.torsoExtraLean);
    const armSwing = stride * (isRun ? 0.95 : 0.65);
    const backSwing = walkPhase === 0 ? 11 : -armSwing;
    const frontSwing = walkPhase === 0 ? -11 : armSwing;
    const footAnchorY = 183 + bounce;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const frontRad = toRad(frontSwing);
    const backRad = toRad(backSwing);

    return {
      rootTransform: `translate(${x}, ${y - bounce}) scale(${sx}, ${resolvedScale}) translate(0, ${footAnchorY}) scale(${combScaleX}, ${combScaleY}) translate(0, ${-footAnchorY})`,
      bodyTransform: `rotate(${lean})`,
      headTransform: `translate(${8 + metrics.headOffsetX * 0.6}, ${-74 + metrics.headOffsetY}) scale(${headScale})`,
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
      legSwing: stride,
      shoulderHalfW: metrics.shoulderHalfW,
    };
  }

  if (pose === "kneel") {
    const sobBob = Math.sin(frame * 0.25) * 2.5 + breathY * 0.6;
    const handY = gesture === "plead" ? 28 : 44;
    return {
      rootTransform: `translate(${x + shakeX}, ${y + 38 + shakeY}) scale(${sx}, ${resolvedScale}) translate(0, 144) scale(${combScaleX}, ${combScaleY}) translate(0, -144)`,
      bodyTransform: `translate(0, ${sobBob}) rotate(${8 + bodyLean + metrics.torsoExtraLean})`,
      headTransform: `translate(${4 + metrics.headOffsetX}, ${-70 + talkBobY + metrics.headOffsetY}) rotate(${effectiveHeadTilt}) scale(${headScale})`,
      leftWrist:
        gesture === "handsOnHead"
          ? { x: -26, y: -96 }
          : gesture === "armsOutPanic"
            ? { x: -84, y: -56 }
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
          : gesture === "armsOutPanic"
            ? { x: 84, y: -56 }
            : gesture === "waveOff"
              ? { x: 84, y: -28 }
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
      legSwing: 0,
      shoulderHalfW: metrics.shoulderHalfW,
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
    x: -shoulderX - Math.sin(lRad) * 77,
    y: -10 + Math.cos(lRad) * 77,
  };
  let rightWrist = {
    x: shoulderX - Math.sin(rRad) * (pointingRight ? 79 : 77),
    y: (pointingRight ? -6 : -10) + Math.cos(rRad) * (pointingRight ? 79 : 77),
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
    rootTransform: `translate(${x + shakeX}, ${y + shakeY}) scale(${sx}, ${resolvedScale}) translate(0, 182) scale(${combScaleX}, ${combScaleY}) translate(0, -182)`,
    bodyTransform: `translate(0, ${breathY}) rotate(${bodyLean + metrics.torsoExtraLean})`,
    headTransform: `translate(${metrics.headOffsetX}, ${-74 + talkBobY + metrics.headOffsetY}) rotate(${effectiveHeadTilt}) scale(${headScale})`,
    leftWrist,
    rightWrist,
    isSide: false,
    isKneel: false,
    legSwing,
    shoulderHalfW: metrics.shoulderHalfW,
  };
}

/**
 * Universal configurable 2D character rig supporting male/female/elder/child/ghost styles,
 * diverse face shapes, body builds, proportion presets, and front/sideWalk/sideRun/kneel poses.
 */
export const CharacterRig: React.FC<CharacterProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  expression = "neutral",
  pose = "front",
  gesture = "idle",
  mouthOpen = 0,
  walkPhase = 0,
  pointingRight = false,
  holdingBag = false,
  tears = false,
  tremble = false,
  sweatDrop = false,
  headTilt = 0,
  bodyLean = 0,
  squashX = 1,
  squashY = 1,
  followThroughLag = 0,
  animateOnTwos = false,
  rimLightColor,
  rimLightOpacity = 0.55,
  lookX = 0,
  lookY = 0,
  blinkOffset = 12,
  proportionPreset,
  appearance = {},
}) => {
  const rawFrame = useCurrentFrame();
  const frame = animateOnTwos ? Math.floor(rawFrame / 2) * 2 : rawFrame;
  const isBlinking = useBlink(blinkOffset);

  const presetKey = proportionPreset ?? appearance.proportionPreset ?? "standard";
  const propCfg = CHARACTER_PROPORTION_PRESETS[presetKey];
  const resolvedAppearance: CharacterAppearance = {
    faceShape: propCfg.defaultFaceShape,
    bodyBuild: propCfg.defaultBodyBuild,
    ageLook: propCfg.defaultAgeLook,
    ...appearance,
  };

  const {
    outfit = "shirt",
    outfitColor = "#0f766e",
    outfitAccent = "#134e4a",
    sleeveColor,
    pantsColor = "#1e293b",
    skinShadow = "#d99b72",
    watch = false,
    bodyBuild = "regular",
    headScale: customHeadScale,
  } = resolvedAppearance;

  const metrics = getBodyBuildMetrics(bodyBuild);
  const headScale = customHeadScale ?? propCfg.headScale;
  const combScaleX = Number((propCfg.scaleX * squashX).toFixed(4));
  const combScaleY = Number((propCfg.scaleY * squashY).toFixed(4));

  const armColor = sleeveColor ?? outfitColor;
  const shakeX = tremble ? Math.sin(frame * 1.9) * 3 : 0;
  const shakeY = tremble ? Math.cos(frame * 2.3) * 1.5 : 0;
  const pointShake = pointingRight ? Math.sin(frame * 0.5) * 4 : 0;
  const breathY = Math.sin(frame * 0.09 + blinkOffset) * 1.6;
  const talkBobY = -mouthOpen * 3.2;
  const hairLag = Number((followThroughLag - bodyLean * 0.25).toFixed(2));
  const effectiveHeadTilt =
    headTilt +
    (expression === "ashamed" && headTilt === 0 ? 10 : 0) +
    mouthOpen * 2.2 +
    followThroughLag * 0.55;

  const sw = metrics.shoulderHalfW;
  const hw = metrics.hipHalfW;
  const shoulderX = sw + 1;

  if (pose === "sideWalk" || pose === "sideRun") {
    const isRun = pose === "sideRun";
    const stride = Math.sin(walkPhase) * (isRun ? 36 : 26);
    const bounce = Math.abs(Math.cos(walkPhase)) * (isRun ? 7 : 4);
    const lean = (isRun ? 14 : 6) + (bodyBuild === "elderHunched" ? 7 : metrics.torsoExtraLean);
    const armSwing = stride * (isRun ? 0.95 : 0.65);
    const backSwing = walkPhase === 0 ? 11 : -armSwing;
    const frontSwing = walkPhase === 0 ? -11 : armSwing;
    const footAnchorY = 183 + bounce;
    const sx = metrics.sideTorsoExtraW;
    const isLongSkirt = outfit === "saree" || outfit === "lungiKurta";

    return (
      <g
        transform={`translate(${x}, ${y - bounce}) scale(${flipX ? -scale : scale}, ${scale}) translate(0, ${footAnchorY}) scale(${combScaleX}, ${combScaleY}) translate(0, ${-footAnchorY})`}
      >
        <ellipse cx={0} cy={183 + bounce} rx={60} ry={14} fill="rgba(2, 6, 23, 0.25)" />
        <ellipse cx={0} cy={183 + bounce} rx={44} ry={9.5} fill="rgba(2, 6, 23, 0.52)" />
        <g transform={`rotate(${lean})`}>
          <g transform={`translate(-8, -5) rotate(${backSwing})`}>
            <rect
              x={-metrics.armWidth * 0.48}
              y={0}
              width={metrics.armWidth * 0.94}
              height={68}
              rx={metrics.armWidth * 0.47}
              fill={outfitAccent}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <circle cx={0} cy={72} r={9} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.5} />
          </g>
          <g transform={`translate(-7, 86) rotate(${-stride})`}>
            <rect x={-9.5} y={0} width={19} height={80} rx={9} fill={pantsColor} stroke={OUTLINE} strokeWidth={4} />
            <ellipse cx={6} cy={82} rx={17} ry={7.5} fill="#0f172a" />
          </g>
          <g transform={`translate(7, 86) rotate(${stride})`}>
            <rect x={-9.5} y={0} width={19} height={80} rx={9} fill={pantsColor} stroke={OUTLINE} strokeWidth={4} />
            <ellipse cx={7} cy={82} rx={17} ry={7.5} fill="#0f172a" />
          </g>
          {outfit === "lungiKurta" && (
            <path
              d={`M ${-28 - sx * 0.3} 82 L ${32 + sx * 0.4} 82 L ${38 + sx * 0.4} 156 L ${-34 - sx * 0.3} 156 Z`}
              fill={pantsColor}
              stroke={OUTLINE}
              strokeWidth={4}
            />
          )}
          <path
            d={
              outfit === "saree"
                ? `M ${-28 - sx * 0.4} -18 C ${-30 - sx * 0.4} -24, ${28 + sx} -24, ${30 + sx} -16 L ${38 + sx} 148 C ${38 + sx} 156, ${-36 - sx * 0.4} 156, ${-36 - sx * 0.4} 148 Z`
                : outfit === "salwarKurta"
                  ? `M ${-26 - sx * 0.4} -18 C ${-28 - sx * 0.4} -24, ${26 + sx} -24, ${28 + sx} -18 L ${35 + sx} 122 C ${35 + sx} 128, ${-33 - sx * 0.4} 128, ${-33 - sx * 0.4} 122 Z`
                  : `M ${-26 - sx * 0.4} -18 C ${-28 - sx * 0.4} -24, ${26 + sx} -24, ${28 + sx} -18 Q ${36 + sx * 1.3} 42 ${34 + sx} 102 C ${34 + sx} 110, ${-32 - sx * 0.4} 110, ${-32 - sx * 0.4} 102 Z`
            }
            fill={outfitColor}
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          <TorsoDetails
            appearance={resolvedAppearance}
            bodyHeight={isLongSkirt ? 120 : 102}
            metrics={metrics}
            side={true}
          />
          <g transform={`translate(${10 + sx * 0.3}, -5) rotate(${frontSwing})`}>
            <rect
              x={-metrics.armWidth * 0.48}
              y={0}
              width={metrics.armWidth * 0.94}
              height={70}
              rx={metrics.armWidth * 0.47}
              fill={armColor}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            {watch && <rect x={-8.5} y={56} width={17} height={6} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />}
            <circle cx={0} cy={74} r={9.5} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.5} />
            {holdingBag && <OldBag x={4} y={80} />}
          </g>
          <rect
            x={-9 + metrics.headOffsetX * 0.4}
            y={-39 + metrics.headOffsetY * 0.5}
            width={20}
            height={24}
            rx={6}
            fill={skinShadow}
            stroke={OUTLINE}
            strokeWidth={3.8}
            transform={metrics.neckTilt ? `rotate(${metrics.neckTilt}, 0, -20)` : undefined}
          />
          <g transform={`translate(${8 + metrics.headOffsetX * 0.6}, ${-74 + metrics.headOffsetY}) scale(${headScale})`}>
            <CharacterHead
              appearance={resolvedAppearance}
              expression={expression}
              isBlinking={isBlinking}
              lookX={isRun ? lookX : 2}
              lookY={isRun ? lookY : 1}
              mouthOpen={mouthOpen}
              tears={tears}
              side={true}
            />
          </g>
        </g>
      </g>
    );
  }

  if (pose === "kneel") {
    const sobBob = Math.sin(frame * 0.25) * 2.5 + breathY * 0.6;
    const handY = gesture === "plead" ? 28 : 44;
    const kneelLeftElbow =
      gesture === "handsOnHead"
        ? { x: -58, y: -38 }
        : gesture === "armsOutPanic"
          ? { x: -64, y: -10 }
          : gesture === "coverFace"
            ? { x: -50, y: -12 }
            : gesture === "hugLeft" || gesture === "reachLeft"
              ? { x: -58, y: -6 }
              : gesture === "holdHandLeft"
                ? { x: -56, y: 10 }
                : { x: -54, y: 24 };
    const kneelLeftHand =
      gesture === "handsOnHead"
        ? { x: -26, y: -96 }
        : gesture === "armsOutPanic"
          ? { x: -84, y: -56 }
          : gesture === "coverFace"
            ? { x: -16, y: -62 }
            : gesture === "hugLeft"
              ? { x: -88, y: -12 }
              : gesture === "reachLeft"
                ? { x: -82, y: -34 }
                : gesture === "holdHandLeft"
                  ? { x: -76, y: 18 }
                  : { x: -18, y: handY };
    const kneelRightElbow =
      gesture === "handsOnHead"
        ? { x: 58, y: -38 }
        : gesture === "armsOutPanic"
          ? { x: 64, y: -10 }
          : gesture === "waveOff"
            ? { x: 62, y: -8 }
            : gesture === "coverFace"
              ? { x: 50, y: -12 }
              : gesture === "comfortReach"
                ? { x: 58, y: -22 }
                : gesture === "hugRight"
                  ? { x: 58, y: -6 }
                  : gesture === "holdHandRight"
                    ? { x: 56, y: 10 }
                    : gesture === "handOnHeart"
                      ? { x: 52, y: 16 }
                      : { x: 54, y: 24 };
    const kneelRightHand =
      gesture === "handsOnHead"
        ? { x: 26, y: -96 }
        : gesture === "armsOutPanic"
          ? { x: 84, y: -56 }
          : gesture === "waveOff"
            ? { x: 84, y: -28 }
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
                      : { x: 18, y: handY };

    const kneelShoulderX = Math.max(32, sw - 2);

    return (
      <g
        transform={`translate(${x + shakeX}, ${y + 38 + shakeY}) scale(${flipX ? -scale : scale}, ${scale}) translate(0, 144) scale(${combScaleX}, ${combScaleY}) translate(0, -144)`}
      >
        <ellipse cx={0} cy={144} rx={76} ry={16} fill="rgba(2, 6, 23, 0.28)" />
        <ellipse cx={0} cy={144} rx={54} ry={10} fill="rgba(2, 6, 23, 0.55)" />
        <rect x={-42} y={118} width={62} height={22} rx={10} fill="#0f172a" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-26} y={76} width={28} height={58} rx={10} fill={pantsColor} stroke={OUTLINE} strokeWidth={4} />
        <rect x={4} y={76} width={28} height={58} rx={10} fill={pantsColor} stroke={OUTLINE} strokeWidth={4} />
        <g transform={`translate(0, ${sobBob}) rotate(${8 + bodyLean + metrics.torsoExtraLean})`}>
          <path
            d={buildFrontTorsoPath(metrics, 86)}
            fill={outfitColor}
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          {(outfit === "kurta" || outfit === "lungiKurta") && (
            <line x1={0} y1={-18} x2={0} y2={24} stroke={outfitAccent} strokeWidth={4} />
          )}
          <TorsoDetails appearance={resolvedAppearance} bodyHeight={86} metrics={metrics} />
          {/* Two clearly separated articulated arms in kneel pose (foreground face gestures render after head) */}
          {gesture !== "coverFace" && gesture !== "handsOnHead" && (
            <>
              <ArticulatedArm
                shoulderX={-kneelShoulderX}
                shoulderY={-6}
                elbowX={kneelLeftElbow.x}
                elbowY={kneelLeftElbow.y}
                handX={kneelLeftHand.x}
                handY={kneelLeftHand.y}
                color={armColor}
                skinShadow={skinShadow}
                armStroke={metrics.armStroke}
                armOutline={metrics.armOutline}
              />
              <ArticulatedArm
                shoulderX={kneelShoulderX}
                shoulderY={-6}
                elbowX={kneelRightElbow.x}
                elbowY={kneelRightElbow.y}
                handX={kneelRightHand.x}
                handY={kneelRightHand.y}
                color={armColor}
                skinShadow={skinShadow}
                armStroke={metrics.armStroke}
                armOutline={metrics.armOutline}
              />
            </>
          )}
          <rect
            x={-12 + metrics.headOffsetX * 0.4}
            y={-36 + metrics.headOffsetY * 0.5}
            width={24}
            height={24}
            rx={6}
            fill={skinShadow}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <g
            transform={`translate(${4 + metrics.headOffsetX}, ${-70 + talkBobY + metrics.headOffsetY}) rotate(${effectiveHeadTilt}) scale(${headScale})`}
          >
            <CharacterHead
              appearance={resolvedAppearance}
              expression={expression}
              isBlinking={isBlinking}
              lookX={lookX}
              lookY={lookY}
              mouthOpen={mouthOpen}
              tears={tears}
              sweatDrop={sweatDrop}
              hairLag={hairLag}
              rimLightColor={rimLightColor}
              rimLightOpacity={rimLightOpacity}
            />
          </g>
          {(gesture === "coverFace" || gesture === "handsOnHead") && (
            <>
              <ArticulatedArm
                shoulderX={-kneelShoulderX}
                shoulderY={-6}
                elbowX={kneelLeftElbow.x}
                elbowY={kneelLeftElbow.y}
                handX={kneelLeftHand.x}
                handY={kneelLeftHand.y}
                color={armColor}
                skinShadow={skinShadow}
                armStroke={metrics.armStroke}
                armOutline={metrics.armOutline}
              />
              <ArticulatedArm
                shoulderX={kneelShoulderX}
                shoulderY={-6}
                elbowX={kneelRightElbow.x}
                elbowY={kneelRightElbow.y}
                handX={kneelRightHand.x}
                handY={kneelRightHand.y}
                color={armColor}
                skinShadow={skinShadow}
                armStroke={metrics.armStroke}
                armOutline={metrics.armOutline}
              />
            </>
          )}
        </g>
      </g>
    );
  }

  const legSwing = walkPhase !== 0 ? Math.sin(walkPhase) * 20 : 0;
  const bodyHeight =
    outfit === "saree"
      ? 148
      : outfit === "salwarKurta"
        ? 122
        : outfit === "kurta" || outfit === "lungiKurta"
          ? 108
          : 90;

  // Expressive arm angles & articulated gestures (always preserving 2 distinct arms)
  const gestureBob = Math.sin(frame * 0.16) * 3;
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

  const usesLeftArticulated =
    !pointingRight &&
    (gesture === "plead" ||
      gesture === "coverFace" ||
      gesture === "handsOnHead" ||
      gesture === "armsOutPanic" ||
      gesture === "holdHandLeft");
  const usesRightArticulated =
    !pointingRight &&
    (gesture === "plead" ||
      gesture === "handOnHeart" ||
      gesture === "coverFace" ||
      gesture === "handsOnHead" ||
      gesture === "armsOutPanic" ||
      gesture === "cough" ||
      gesture === "holdHandRight");

  const legHalfW = metrics.legWidth / 2;

  return (
    <g
      transform={`translate(${x + shakeX}, ${y + shakeY}) scale(${flipX ? -scale : scale}, ${scale}) translate(0, 182) scale(${combScaleX}, ${combScaleY}) translate(0, -182)`}
    >
      <ellipse cx={0} cy={182} rx={60} ry={14} fill="rgba(2, 6, 23, 0.26)" />
      <ellipse cx={0} cy={182} rx={42} ry={9.5} fill="rgba(2, 6, 23, 0.54)" />

      {/* Legs */}
      <g transform={`translate(${-metrics.legSpread}, 92) rotate(${legSwing})`}>
        <rect
          x={-legHalfW}
          y={0}
          width={metrics.legWidth}
          height={80}
          rx={legHalfW}
          fill={pantsColor}
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <ellipse cx={2} cy={82} rx={16.5} ry={7.5} fill="#0f172a" />
      </g>
      <g transform={`translate(${metrics.legSpread}, 92) rotate(${-legSwing})`}>
        <rect
          x={-legHalfW}
          y={0}
          width={metrics.legWidth}
          height={80}
          rx={legHalfW}
          fill={pantsColor}
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <ellipse cx={2} cy={82} rx={16.5} ry={7.5} fill="#0f172a" />
      </g>

      {/* Lungi Wrap Overlay (traditional Bangladeshi checkered/striped waist wrap) */}
      {outfit === "lungiKurta" && (
        <g>
          <path
            d={`M ${-(hw - 4)} 82 L ${hw - 4} 82 L ${hw + 4} 160 C ${hw + 4} 166, ${-(hw + 4)} 166, ${-(hw + 4)} 160 Z`}
            fill={pantsColor}
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
          <line x1={-(hw - 2)} y1={108} x2={hw - 2} y2={108} stroke="rgba(255,255,255,0.24)" strokeWidth={3} />
          <line x1={-(hw - 1)} y1={134} x2={hw - 1} y2={134} stroke="rgba(255,255,255,0.24)" strokeWidth={3} />
          <line x1={0} y1={84} x2={0} y2={162} stroke="rgba(15,23,42,0.25)" strokeWidth={3} />
        </g>
      )}

      <g transform={`translate(0, ${breathY}) rotate(${bodyLean + metrics.torsoExtraLean})`}>
        {/* Torso */}
        <path
          d={buildFrontTorsoPath(metrics, bodyHeight)}
          fill={outfitColor}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Subtle cel-shade depth along right edge of torso */}
        <path
          d={`M ${Math.round(sw * 0.58)} -20 L ${sw} -18 L ${hw} ${bodyHeight} L ${Math.round(hw * 0.6)} ${bodyHeight + 2} Z`}
          fill="rgba(15, 23, 42, 0.14)"
        />
        {rimLightColor && (
          <path
            d={`M ${-sw} -18 C ${-(sw + 3)} -24, -4 -24, 2 -20 L -18 ${bodyHeight} L ${-(hw - 1)} ${bodyHeight} Z`}
            fill={rimLightColor}
            opacity={rimLightOpacity * 0.52}
          />
        )}
        {outfit === "shirt" && (
          <path d="M -16 -22 L 0 -6 L 16 -22" fill={outfitAccent} stroke={OUTLINE} strokeWidth={3.5} />
        )}
        {(outfit === "kurta" || outfit === "lungiKurta") && (
          <line x1={0} y1={-18} x2={0} y2={24} stroke={outfitAccent} strokeWidth={4} />
        )}
        {outfit === "saree" && (
          <path
            d={`M ${-sw + 2} -18 L ${hw - 2} 128 L ${hw - 18} 142 L ${-sw - 4} -2 Z`}
            fill={outfitAccent}
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
        )}
        <TorsoDetails appearance={resolvedAppearance} bodyHeight={bodyHeight} metrics={metrics} />

        {/* Left Arm (lower layer when not covering face) */}
        {!usesLeftArticulated ? (
          <g transform={`translate(${-shoulderX}, -10) rotate(${leftArmRot})`}>
            <rect
              x={-metrics.armWidth / 2}
              y={0}
              width={metrics.armWidth}
              height={73}
              rx={metrics.armWidth / 2}
              fill={armColor}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <circle cx={0} cy={77} r={9.8} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.5} />
          </g>
        ) : gesture === "plead" ? (
          <ArticulatedArm
            shoulderX={-shoulderX}
            shoulderY={-10}
            elbowX={-shoulderX - 17}
            elbowY={26}
            handX={-22}
            handY={18 + gestureBob * 0.5}
            color={armColor}
            skinShadow={skinShadow}
            armStroke={metrics.armStroke}
            armOutline={metrics.armOutline}
          />
        ) : gesture === "holdHandLeft" ? (
          <ArticulatedArm
            shoulderX={-shoulderX}
            shoulderY={-10}
            elbowX={-shoulderX - 19}
            elbowY={22}
            handX={-76}
            handY={48}
            color={armColor}
            skinShadow={skinShadow}
            armStroke={metrics.armStroke}
            armOutline={metrics.armOutline}
          />
        ) : gesture === "armsOutPanic" ? (
          <ArticulatedArm
            shoulderX={-shoulderX}
            shoulderY={-10}
            elbowX={-shoulderX - 19}
            elbowY={6}
            handX={-shoulderX - 29}
            handY={-24 + Math.sin(frame * 0.45) * 4}
            color={armColor}
            skinShadow={skinShadow}
            armStroke={metrics.armStroke}
            armOutline={metrics.armOutline}
          />
        ) : null}

        {/* Right Arm (lower layer when not covering face or coughing) */}
        {pointingRight ? (
          <g transform={`translate(${shoulderX - 3}, -6) rotate(${-78 + pointShake})`}>
            <rect
              x={-metrics.armWidth / 2}
              y={0}
              width={metrics.armWidth}
              height={75}
              rx={metrics.armWidth / 2}
              fill={armColor}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <circle cx={0} cy={79} r={9.8} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.5} />
            <rect x={-3} y={83} width={6} height={18} rx={3} fill={skinShadow} stroke={OUTLINE} strokeWidth={3} />
          </g>
        ) : !usesRightArticulated ? (
          <g transform={`translate(${shoulderX}, -10) rotate(${rightArmRot})`}>
            <rect
              x={-metrics.armWidth / 2}
              y={0}
              width={metrics.armWidth}
              height={73}
              rx={metrics.armWidth / 2}
              fill={armColor}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            {watch && <rect x={-metrics.armWidth / 2 - 0.5} y={58} width={metrics.armWidth + 1} height={6} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />}
            <circle cx={0} cy={77} r={9.8} fill={skinShadow} stroke={OUTLINE} strokeWidth={3.5} />
            {holdingBag && <OldBag x={0} y={82} />}
          </g>
        ) : gesture === "plead" ? (
          <ArticulatedArm
            shoulderX={shoulderX}
            shoulderY={-10}
            elbowX={shoulderX + 17}
            elbowY={26}
            handX={22}
            handY={18 + gestureBob * 0.5}
            color={armColor}
            skinShadow={skinShadow}
            armStroke={metrics.armStroke}
            armOutline={metrics.armOutline}
          />
        ) : gesture === "handOnHeart" ? (
          <ArticulatedArm
            shoulderX={shoulderX}
            shoulderY={-10}
            elbowX={shoulderX + 17}
            elbowY={24}
            handX={14}
            handY={14}
            color={armColor}
            skinShadow={skinShadow}
            armStroke={metrics.armStroke}
            armOutline={metrics.armOutline}
          />
        ) : gesture === "holdHandRight" ? (
          <ArticulatedArm
            shoulderX={shoulderX}
            shoulderY={-10}
            elbowX={shoulderX + 19}
            elbowY={22}
            handX={76}
            handY={48}
            color={armColor}
            skinShadow={skinShadow}
            armStroke={metrics.armStroke}
            armOutline={metrics.armOutline}
          />
        ) : gesture === "armsOutPanic" ? (
          <ArticulatedArm
            shoulderX={shoulderX}
            shoulderY={-10}
            elbowX={shoulderX + 19}
            elbowY={6}
            handX={shoulderX + 29}
            handY={-24 - Math.sin(frame * 0.45) * 4}
            color={armColor}
            skinShadow={skinShadow}
            armStroke={metrics.armStroke}
            armOutline={metrics.armOutline}
          />
        ) : null}

        {/* Neck */}
        <rect
          x={-12 + metrics.headOffsetX * 0.4}
          y={-40 + metrics.headOffsetY * 0.5}
          width={24}
          height={26}
          rx={6}
          fill={skinShadow}
          stroke={OUTLINE}
          strokeWidth={3.8}
          transform={metrics.neckTilt ? `rotate(${metrics.neckTilt}, 0, -20)` : undefined}
        />

        {/* Head */}
        <g
          transform={`translate(${metrics.headOffsetX}, ${-74 + talkBobY + metrics.headOffsetY}) rotate(${effectiveHeadTilt}) scale(${headScale})`}
        >
          <CharacterHead
            appearance={resolvedAppearance}
            expression={expression}
            isBlinking={isBlinking}
            lookX={lookX}
            lookY={lookY}
            mouthOpen={mouthOpen}
            tears={tears}
            sweatDrop={sweatDrop}
            hairLag={hairLag}
            rimLightColor={rimLightColor}
            rimLightOpacity={rimLightOpacity}
          />
        </g>

        {/* Foreground Face/Mouth Arm Layer (drawn AFTER Head so raised hands never vanish behind head) */}
        {!pointingRight && gesture === "coverFace" && (
          <>
            <ArticulatedArm
              shoulderX={-shoulderX}
              shoulderY={-10}
              elbowX={-shoulderX - 19}
              elbowY={-14}
              handX={-20}
              handY={-64 + gestureBob * 0.3}
              color={armColor}
              skinShadow={skinShadow}
              armStroke={metrics.armStroke}
              armOutline={metrics.armOutline}
            />
            <ArticulatedArm
              shoulderX={shoulderX}
              shoulderY={-10}
              elbowX={shoulderX + 19}
              elbowY={-14}
              handX={20}
              handY={-64 + gestureBob * 0.3}
              color={armColor}
              skinShadow={skinShadow}
              armStroke={metrics.armStroke}
              armOutline={metrics.armOutline}
            />
          </>
        )}
        {!pointingRight && gesture === "handsOnHead" && (
          <>
            <ArticulatedArm
              shoulderX={-shoulderX}
              shoulderY={-10}
              elbowX={-shoulderX - 29}
              elbowY={-68}
              handX={-32}
              handY={-112 + gestureBob * 0.3}
              color={armColor}
              skinShadow={skinShadow}
              armStroke={metrics.armStroke}
              armOutline={metrics.armOutline}
            />
            <ArticulatedArm
              shoulderX={shoulderX}
              shoulderY={-10}
              elbowX={shoulderX + 29}
              elbowY={-68}
              handX={32}
              handY={-112 + gestureBob * 0.3}
              color={armColor}
              skinShadow={skinShadow}
              armStroke={metrics.armStroke}
              armOutline={metrics.armOutline}
            />
          </>
        )}
        {!pointingRight && gesture === "cough" && (
          <ArticulatedArm
            shoulderX={shoulderX}
            shoulderY={-10}
            elbowX={shoulderX + 17}
            elbowY={-12}
            handX={16}
            handY={-46 + Math.sin(frame * 0.6) * 3}
            color={armColor}
            skinShadow={skinShadow}
            armStroke={metrics.armStroke}
            armOutline={metrics.armOutline}
          />
        )}
      </g>
    </g>
  );
};

// Backwards-compatible presets for Project 1 and quick reuse
export const SonCharacter: React.FC<CharacterProps> = (props) => (
  <CharacterRig
    blinkOffset={12}
    appearance={{
      outfit: "shirt",
      outfitColor: "#0f766e",
      outfitAccent: "#134e4a",
      sleeveColor: "#0d9488",
      pantsColor: "#1e293b",
      hairStyle: "short",
      hairColor: "#1e293b",
    }}
    {...props}
  />
);

export const FatherCharacter: React.FC<CharacterProps & { younger?: boolean }> = ({
  younger = false,
  ...props
}) => (
  <CharacterRig
    blinkOffset={48}
    appearance={{
      outfit: "kurta",
      outfitColor: younger ? "#d97706" : "#f1f5f9",
      outfitAccent: younger ? "#b45309" : "#cbd5e1",
      pantsColor: "#cbd5e1",
      skinTone: "#dfb08f",
      skinShadow: "#d69e7a",
      hairStyle: "receding",
      hairColor: younger ? "#334155" : "#e2e8f0",
      glasses: !younger,
      mustache: !younger,
    }}
    {...props}
  />
);

export const GhostWomanCharacter: React.FC<CharacterProps> = (props) => (
  <CharacterRig
    blinkOffset={75}
    expression="creepy"
    appearance={{
      outfit: "saree",
      outfitColor: "#e2e8f0",
      outfitAccent: "#cbd5e1",
      pantsColor: "#cbd5e1",
      skinTone: "#cbd5e1",
      skinShadow: "#94a3b8",
      hairStyle: "messyGhost",
      hairColor: "#0f172a",
      eyeGlowColor: "#ef4444",
      fangs: true,
    }}
    {...props}
  />
);

export const ChildSonCharacter: React.FC<{
  x: number;
  y: number;
  scale?: number;
  lookX?: number;
}> = ({ x, y, scale = 1, lookX = 0 }) => (
  <CharacterRig
    x={x}
    y={y - 8}
    scale={scale * 0.68}
    expression="gentle"
    lookX={lookX}
    blinkOffset={25}
    appearance={{
      outfit: "shirt",
      outfitColor: "#38bdf8",
      outfitAccent: "#0ea5e9",
      sleeveColor: "#0ea5e9",
      pantsColor: "#334155",
      skinTone: "#e8b892",
      skinShadow: "#d99b72",
      hairStyle: "child",
      hairColor: "#1e293b",
    }}
  />
);
