import React from "react";
import {
  CharacterRig,
  resolveCharacterAppearance,
  useCharacterRigTransforms,
  type CharacterAppearance,
  type CharacterExpression,
  type CharacterGesture,
  type CharacterPose,
  type CharacterProps,
} from "../../../components/Characters";
import { CARTOON_SPRINGS, onTwos } from "../../../lib/cartoonMotion";
import {
  BlackDog,
  KitchenRat,
  MiniCat,
  type BlackDogProps,
  type BlackDogState,
  type KitchenRatProps,
  type MiniCatProps,
  type MiniPose,
  type MiniStage,
} from "./AnimalCast";

export {
  BlackDog,
  CARTOON_SPRINGS,
  KitchenRat,
  MiniCat,
  onTwos,
  type BlackDogProps,
  type BlackDogState,
  type KitchenRatProps,
  type MiniCatProps,
  type MiniPose,
  type MiniStage,
};

const OUTLINE = "#0f172a";

export type CastCharacterId =
  | "rimi"
  | "mita"
  | "anirban"
  | "thamma"
  | "ratan"
  | "photographer";

export const CHARACTER_BASE_SCALES: Record<CastCharacterId, number> = {
  rimi: 0.78,
  mita: 0.98,
  thamma: 0.94,
  anirban: 1.04,
  ratan: 1.0,
  photographer: 0.98,
} as const;

/**
 * Returns the `y` prop to anchor a Workflow 2 `CharacterRig` character's feet cleanly
 * on `groundY` (default 695, safely above the y=780 subtitle zone on 1920x1080).
 */
export function groundYFor(
  character: CastCharacterId,
  groundY = 695,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export type CastPose =
  | "front"
  | "threeQuarter"
  | "sideWalk"
  | "sideRun"
  | "kneel"
  | "seated"
  | "fallen";

export interface BaseCastProps {
  x?: number;
  y?: number;
  scale?: number;
  /** Facing direction helper ("left" sets flipX=true because CharacterRig faces right) */
  facing?: "left" | "right";
  flip?: boolean;
  flipX?: boolean;
  pose?: CastPose;
  /** Chair seat height above local ground when pose="seated" (default 96) */
  seatHeight?: number;
  expression?: string;
  gesture?: string;
  mouthOpen?: number;
  walkPhase?: number;
  pointingRight?: boolean;
  tremble?: boolean;
  headTilt?: number;
  bodyLean?: number;
  squashX?: number;
  squashY?: number;
  followThroughLag?: number;
  animateOnTwos?: boolean;
  blinkOffset?: number;
  lookX?: number;
  lookY?: number;
  tears?: boolean;
  sweatDrop?: boolean;
  showShadow?: boolean;
  appearance?: CharacterAppearance;
}

function mapPoseToRig(pose: CastPose = "threeQuarter"): CharacterPose {
  if (pose === "sideWalk") return "sideWalk";
  if (pose === "sideRun") return "sideRun";
  if (pose === "kneel" || pose === "fallen" || pose === "seated") return "kneel";
  return "front";
}

function mapExpressionToRig(expr?: string): CharacterExpression {
  switch (expr) {
    case "angry":
      return "angry";
    case "sad":
    case "concerned":
    case "sadSoft":
      return "sad";
    case "shocked":
    case "amazed":
    case "teaSpillShock":
      return "shocked";
    case "pleading":
    case "panicked":
      return "scared";
    case "terrifiedCrying":
    case "crying":
      return "crying";
    case "happyInnocent":
    case "proudSmile":
    case "tender":
    case "tenderCry":
    case "tenderProud":
    case "warm":
    case "warmChuckle":
    case "amused":
    case "amusedSmile":
    case "excitedSmile":
    case "focused":
      return "gentle";
    case "relieved":
      return "relieved";
    default:
      return "neutral";
  }
}

function mapGestureToRig(gesture?: string): CharacterGesture {
  switch (gesture) {
    case "plead":
      return "plead";
    case "handOnHeart":
    case "handOnChest":
      return "handOnHeart";
    case "coverFace":
    case "wipingTears":
      return "coverFace";
    case "handsOnHead":
    case "handsOnHips":
    case "scoldPoint":
      return "handsOnHead";
    case "handsUpPanic":
    case "armsOutPanic":
      return "armsOutPanic";
    case "comfortReach":
    case "petMini":
    case "wipeMini":
    case "clap":
      return "comfortReach";
    case "reachLeft":
      return "reachLeft";
    case "holdHandRight":
      return "holdHandRight";
    case "holdHandLeft":
      return "holdHandLeft";
    case "wave":
    case "waveOff":
    case "shooCat":
      return "waveOff";
    case "hugMini":
    case "hugRight":
      return "hugRight";
    case "hugLeft":
      return "hugLeft";
    default:
      return "idle";
  }
}

function buildRigProps(
  props: BaseCastProps,
  characterId: CastCharacterId,
  blinkOffset: number,
  appearance: CharacterAppearance,
  extra?: { isRunning?: boolean }
): {
  rigProps: CharacterProps;
  effectiveScale: number;
  pose: CastPose;
  rawY: number;
} {
  const effectiveScale = (props.scale ?? 1) * CHARACTER_BASE_SCALES[characterId];
  const pose = props.pose ?? "threeQuarter";
  const rigPose = mapPoseToRig(pose);
  const flipX =
    props.flipX !== undefined
      ? props.flipX
      : props.flip !== undefined
        ? props.flip
        : props.facing === "left";

  const seatLift =
    pose === "seated" ? Math.round((props.seatHeight ?? 96) * 0.42 * effectiveScale) : 0;
  const fallDrop = pose === "fallen" ? Math.round(14 * effectiveScale) : 0;
  const resolvedY = (props.y ?? groundYFor(characterId, 695, props.scale ?? 1)) - seatLift + fallDrop;
  const resolvedLean =
    props.bodyLean ??
    (pose === "fallen" ? -14 : extra?.isRunning ? 8 : 0);

  const rigProps: CharacterProps = {
    x: props.x ?? 0,
    y: resolvedY,
    scale: effectiveScale,
    flipX,
    expression: mapExpressionToRig(props.expression),
    pose: rigPose,
    gesture: mapGestureToRig(props.gesture),
    mouthOpen: props.mouthOpen ?? 0,
    walkPhase: props.walkPhase ?? 0,
    pointingRight:
      props.pointingRight ??
      (props.gesture === "scoldPoint" || props.gesture === "pointStick"),
    tremble: props.tremble ?? false,
    headTilt: props.headTilt ?? 0,
    bodyLean: resolvedLean,
    squashX: props.squashX ?? 1,
    squashY: props.squashY ?? 1,
    followThroughLag: props.followThroughLag ?? 0,
    animateOnTwos: props.animateOnTwos ?? false,
    blinkOffset: props.blinkOffset ?? blinkOffset,
    lookX: props.lookX ?? 0,
    lookY: props.lookY ?? 0,
    tears:
      props.tears ??
      (props.expression === "crying" ||
        props.expression === "terrifiedCrying" ||
        props.expression === "tenderCry"),
    sweatDrop: props.sweatDrop ?? false,
    appearance: { ...appearance, ...props.appearance },
  };

  return { rigProps, effectiveScale, pose, rawY: resolvedY };
}

// ===========================================================================
// SHARED HANDHELD & STORYTELLING PROPS
// ===========================================================================

export const ChocolatePacketProp: React.FC<{ x?: number; y?: number; scale?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(-18) scale(${scale})`}>
    <rect
      x={-16}
      y={-10}
      width={32}
      height={20}
      rx={4}
      fill="#7c2d12"
      stroke={OUTLINE}
      strokeWidth={2.6}
    />
    <rect x={-10} y={-8} width={20} height={16} rx={2} fill="#ef4444" />
    <path d="M -16 -5 L -21 -8 L -21 8 L -16 5 Z" fill="#fde047" stroke={OUTLINE} strokeWidth={1.8} />
    <path d="M 16 -5 L 21 -8 L 21 8 L 16 5 Z" fill="#fde047" stroke={OUTLINE} strokeWidth={1.8} />
    <ellipse cx={0} cy={0} rx={6.5} ry={4} fill="#fef08a" />
  </g>
);

const UmbrellaProp: React.FC<{
  x: number;
  y: number;
  tilted?: boolean;
}> = ({ x, y, tilted = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${tilted ? 8 : -2})`}>
    <line x1={0} y1={10} x2={0} y2={-166} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
    <path d="M 0 10 Q -10 20 -16 10" fill="none" stroke="#b45309" strokeWidth={5.5} strokeLinecap="round" />
    <path
      d="M -92 -152 Q 0 -208 92 -152 Q 58 -140 30 -152 Q 0 -138 -30 -152 Q -58 -140 -92 -152 Z"
      fill="#ec4899"
      stroke={OUTLINE}
      strokeWidth={3.6}
      strokeLinejoin="round"
    />
    <path d="M -30 -152 Q 0 -206 30 -152 Q 0 -140 -30 -152 Z" fill="#facc15" stroke={OUTLINE} strokeWidth={2.2} />
    <line x1={0} y1={-182} x2={0} y2={-194} stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
  </g>
);

const GamchaTowelProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y}) rotate(-10)`}>
    <path
      d="M -20 -12 Q 0 -22 22 -8 Q 18 14 -6 18 Q -22 10 -20 -12 Z"
      fill="#ef4444"
      stroke={OUTLINE}
      strokeWidth={2.8}
    />
    <path d="M -14 -4 H 14 M -12 4 H 14 M -4 -14 V 14 M 6 -12 V 14" stroke="#fef2f2" strokeWidth={2.2} />
  </g>
);

const NewspaperProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y}) rotate(-10)`}>
    <rect x={-36} y={-28} width={36} height={52} rx={3} fill="#f8fafc" stroke={OUTLINE} strokeWidth={3} />
    <rect x={0} y={-28} width={36} height={52} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3} />
    <line x1={-28} y1={-16} x2={-8} y2={-16} stroke="#0f172a" strokeWidth={3} />
    <line x1={-28} y1={-6} x2={-8} y2={-6} stroke="#64748b" strokeWidth={2} />
    <line x1={-28} y1={4} x2={-8} y2={4} stroke="#64748b" strokeWidth={2} />
    <rect x={8} y={-18} width={20} height={14} fill="#94a3b8" />
    <line x1={8} y1={4} x2={28} y2={4} stroke="#64748b" strokeWidth={2} />
  </g>
);

const PaanBoxProp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={4} rx={22} ry={10} fill="#d97706" stroke={OUTLINE} strokeWidth={2.8} />
    <path d="M -20 0 Q 0 -16 20 0 Q 0 8 -20 0 Z" fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.6} />
    <circle cx={0} cy={-9} r={3.5} fill="#b45309" stroke={OUTLINE} strokeWidth={1.8} />
    {/* Green paan leaf peek */}
    <path d="M -8 -2 Q -2 -14 8 -4" fill="#16a34a" stroke={OUTLINE} strokeWidth={1.6} />
  </g>
);

// ===========================================================================
// 1. RIMI (6-year-old innocent girl, twin pigtails with pink ribbons)
// ===========================================================================

export type RimiOutfit = "school" | "home";
export type RimiPose = CastPose;
export type RimiExpression = string;
export type RimiGesture = string;
export type MitaExpression = string;
export type MitaGesture = string;
export type AnirbanExpression = string;
export type AnirbanGesture = string;
export type ThammaPose = CastPose;
export type ThammaExpression = string;
export type ThammaGesture = string;
export type RatanKakaExpression = string;
export type RatanKakaGesture = string;
export type PhotographerExpression = string;
export type PhotographerGesture = string;

export interface RimiProps extends BaseCastProps {
  outfit?: RimiOutfit;
  hasBackpack?: boolean;
  hasScrapedKnee?: boolean;
  holdingUmbrella?: boolean;
  holdingGamcha?: boolean;
  holdingChocolate?: boolean;
  cradleCat?: boolean;
}

export const Rimi: React.FC<RimiProps> = ({
  outfit = "school",
  hasBackpack = false,
  hasScrapedKnee = false,
  holdingUmbrella = false,
  holdingGamcha = false,
  holdingChocolate = false,
  cradleCat = false,
  ...rest
}) => {
  const isSchool = outfit === "school";
  const appearance = resolveCharacterAppearance("villageGirl", {
    outfit: "salwarKurta",
    outfitColor: isSchool ? "#0ea5e9" : "#f43f5e",
    outfitAccent: isSchool ? "#ffffff" : "#fbbf24",
    sleeveColor: isSchool ? "#e0f2fe" : "#fda4af",
    pantsColor: isSchool ? "#ffffff" : "#fef3c7",
    skinTone: "#e9bd97",
    skinShadow: "#d19b70",
    hairStyle: "beni",
    hairColor: "#0f172a",
    faceShape: "round",
    proportionPreset: "petiteYouth",
    headScale: 1.24,
    ageLook: "child",
    cheekBlush: true,
    eyelashes: true,
    kajal: true,
    bindi: false,
    earrings: false,
    schoolBackpack: hasBackpack,
  });

  const { rigProps, effectiveScale, pose, rawY } = buildRigProps(
    {
      ...rest,
      gesture: cradleCat ? "hugMini" : holdingUmbrella ? "comfortReach" : rest.gesture,
    },
    "rimi",
    17,
    appearance,
    { isRunning: poseIsRunning(rest.pose) }
  );

  const rig = useCharacterRigTransforms(rigProps, effectiveScale, 17);
  const showShadow = rest.showShadow !== false;

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={rawY + 182 * effectiveScale}
          rx={40 * effectiveScale}
          ry={10 * effectiveScale}
          fill="rgba(2, 6, 23, 0.25)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Cute flared frock skirt & Peter Pan collar */}
          <path
            d={
              rig.isKneel
                ? "M -30 20 L 30 20 L 42 74 Q 0 84 -42 74 Z"
                : "M -34 26 L 34 26 L 48 86 Q 0 96 -48 86 Z"
            }
            fill={isSchool ? "#0284c7" : "#f43f5e"}
            stroke={OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path
            d="M -18 -20 Q -6 -6 0 -12 Q 6 -6 18 -20"
            fill="#ffffff"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />

          {/* Scraped knee band/mark on S1/S6 */}
          {hasScrapedKnee && (
            <circle
              cx={14}
              cy={106}
              r={6.5}
              fill="#ef4444"
              stroke={OUTLINE}
              strokeWidth={1.8}
              opacity={0.88}
            />
          )}

          {/* Colorful Umbrella held in right hand cleanly overhead */}
          {holdingUmbrella && (
            <UmbrellaProp x={rig.rightWrist.x + 12} y={rig.rightWrist.y - 24} tilted={pose === "kneel"} />
          )}

          {/* Red-white cotton Gamcha towel in hand (Scene 5) */}
          {holdingGamcha && (
            <GamchaTowelProp x={rig.rightWrist.x + 4} y={rig.rightWrist.y - 2} />
          )}

          {/* Chocolate packet in hand (Scenes 1 & 6) */}
          {holdingChocolate && (
            <ChocolatePacketProp x={rig.rightWrist.x + 4} y={rig.rightWrist.y - 2} scale={0.95} />
          )}

          {/* Twin signature Junti pigtails with bright pink ribbons */}
          <g transform={rig.headTransform}>
            {[-1, 1].map((side) => (
              <g key={side} transform={`translate(${side * 42}, -10) rotate(${side * 16})`}>
                <path
                  d={`M 0 0 Q ${side * 18} 10 ${side * 14} 34 Q ${side * 4} 28 -2 8 Z`}
                  fill="#0f172a"
                  stroke={OUTLINE}
                  strokeWidth={2.6}
                />
                <circle cx={0} cy={0} r={6} fill="#ec4899" stroke={OUTLINE} strokeWidth={2.2} />
                <circle cx={side * 3} cy={-2} r={2.2} fill="#fbcfe8" />
              </g>
            ))}
          </g>
        </g>
      </g>
    </g>
  );
};

function poseIsRunning(pose?: CastPose): boolean {
  return pose === "sideRun";
}

// ===========================================================================
// 2. MITA (34-year-old neat homemaker mother, soft heart)
// ===========================================================================

export type MitaOutfit = "homeTeal" | "rainIndigo" | "festiveMaroon";

export interface MitaProps extends BaseCastProps {
  outfit?: MitaOutfit;
  wetSaree?: boolean;
  holdingMop?: boolean;
  holdingFishPlate?: boolean;
  holdingWhiteSaree?: boolean;
  holdingMilkBowl?: boolean;
  holdingUmbrella?: boolean;
  cradleMiniPallu?: boolean;
}

export const Mita: React.FC<MitaProps> = ({
  outfit = "homeTeal",
  wetSaree = false,
  holdingMop = false,
  holdingFishPlate = false,
  holdingWhiteSaree = false,
  holdingMilkBowl = false,
  holdingUmbrella = false,
  cradleMiniPallu = false,
  ...rest
}) => {
  const palette =
    outfit === "rainIndigo"
      ? { body: "#1e3a8a", border: "#93c5fd", shawl: "#1d4ed8" }
      : outfit === "festiveMaroon"
        ? { body: "#991b1b", border: "#fbbf24", shawl: "#b91c1c" }
        : { body: "#0f766e", border: "#f59e0b", shawl: "#14b8a6" };

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: palette.body,
    outfitAccent: palette.border,
    pantsColor: palette.body,
    shawl: true,
    shawlColor: palette.shawl,
    collarStyle: "borderedSaree",
    hairStyle: "khopa",
    hairColor: "#0f172a",
    skinTone: "#dfb08b",
    skinShadow: "#c8956e",
    bindi: true,
    earrings: true,
    eyelashes: true,
    kajal: true,
    headScale: 1.16,
  });

  const { rigProps, effectiveScale, rawY } = buildRigProps(
    {
      ...rest,
      gesture: cradleMiniPallu
        ? "hugRight"
        : holdingMilkBowl
          ? "comfortReach"
          : holdingUmbrella
            ? "comfortReach"
            : rest.gesture,
    },
    "mita",
    31,
    appearance
  );

  const rig = useCharacterRigTransforms(rigProps, effectiveScale, 31);
  const showShadow = rest.showShadow !== false;

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={rawY + 182 * effectiveScale}
          rx={48 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Red & Gold glass bangles on wrists */}
          {!rig.isSide && (
            <g>
              <circle cx={rig.leftWrist.x} cy={rig.leftWrist.y - 6} r={8.5} fill="none" stroke="#f59e0b" strokeWidth={3.5} />
              <circle cx={rig.rightWrist.x} cy={rig.rightWrist.y - 6} r={8.5} fill="none" stroke="#ef4444" strokeWidth={3.5} />
            </g>
          )}

          {/* Wooden floor mop (Scene 2) */}
          {holdingMop && (
            <g transform={`translate(${rig.rightWrist.x}, ${rig.rightWrist.y}) rotate(-14)`}>
              <line x1={0} y1={-75} x2={0} y2={95} stroke="#92400e" strokeWidth={7} strokeLinecap="round" />
              <path d="M -20 90 L 20 90 L 26 112 L -26 112 Z" fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
            </g>
          )}

          {/* Empty steel plate where fried Rohu fish vanished (Scene 3) */}
          {holdingFishPlate && (
            <g transform={`translate(${rig.leftWrist.x - 4}, ${rig.leftWrist.y - 4})`}>
              <ellipse cx={0} cy={4} rx={28} ry={8} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.8} />
              <ellipse cx={0} cy={1} rx={24} ry={6} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={1.8} />
            </g>
          )}

          {/* Muddy white saree cloth (Scene 3) */}
          {holdingWhiteSaree && (
            <g transform={`translate(${rig.leftWrist.x - 10}, ${rig.leftWrist.y + 8})`}>
              <path
                d="M -28 -18 L 28 -14 L 34 52 Q 0 60 -26 50 Z"
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={3}
              />
              <circle cx={-6} cy={12} r={5} fill="#57534e" />
              <circle cx={10} cy={28} r={5} fill="#57534e" />
              <circle cx={-10} cy={36} r={4.5} fill="#57534e" />
            </g>
          )}

          {/* Warm milk / fish bowl (Scene 5) */}
          {holdingMilkBowl && (
            <g transform={`translate(${rig.rightWrist.x + 8}, ${rig.rightWrist.y - 4})`}>
              <path d="M -20 -4 L 20 -4 L 14 14 Q 0 18 -14 14 Z" fill="#c2410c" stroke={OUTLINE} strokeWidth={2.8} />
              <ellipse cx={0} cy={-4} rx={19} ry={5} fill="#fffbeb" stroke={OUTLINE} strokeWidth={2} />
            </g>
          )}

          {holdingUmbrella && (
            <UmbrellaProp x={rig.rightWrist.x + 4} y={rig.rightWrist.y - 4} />
          )}

          {/* Warm saree pallu wrap when cradling Mini in rain (Scene 4) */}
          {cradleMiniPallu && (
            <path
              d="M -38 8 Q 0 -6 40 12 Q 28 48 0 52 Q -30 48 -38 8 Z"
              fill={palette.shawl}
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
          )}

          {/* Subtle wet sheen streaks in monsoon scene */}
          {wetSaree && (
            <g stroke="#bae6fd" strokeWidth={2} opacity={0.45} strokeLinecap="round">
              <line x1={-16} y1={10} x2={-18} y2={38} />
              <line x1={14} y1={16} x2={12} y2={44} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 3. ANIRBAN (38-year-old mofussil schoolteacher father & narrator)
// ===========================================================================

export type AnirbanOutfit = "homePanjabi" | "teaStained" | "festiveCream";

export interface AnirbanProps extends BaseCastProps {
  outfit?: AnirbanOutfit;
  holdingNewspaper?: boolean;
  holdingHandkerchief?: boolean;
}

export const Anirban: React.FC<AnirbanProps> = ({
  outfit = "homePanjabi",
  holdingNewspaper = false,
  holdingHandkerchief = false,
  ...rest
}) => {
  const isFestive = outfit === "festiveCream";
  const appearance = resolveCharacterAppearance("poorYouth", {
    outfit: "kurta",
    outfitColor: isFestive ? "#fef3c7" : "#f8fafc",
    outfitAccent: isFestive ? "#b45309" : "#d97706",
    sleeveColor: isFestive ? "#fde68a" : "#f1f5f9",
    collarStyle: "embroideredKurta",
    pantsColor: "#334155",
    skinTone: "#d9a278",
    skinShadow: "#bf8459",
    hairStyle: "sidePart",
    hairColor: "#0f172a",
    glasses: true,
    glassesStyle: "round",
    mustache: true,
    shawl: isFestive,
    shawlColor: "#991b1b",
    headScale: 1.15,
  });

  const { rigProps, effectiveScale, rawY } = buildRigProps(rest, "anirban", 43, appearance);
  const rig = useCharacterRigTransforms(rigProps, effectiveScale, 43);
  const showShadow = rest.showShadow !== false;

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={rawY + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Scene 3 spilled hot tea stain on white kurta */}
          {outfit === "teaStained" && !rig.isSide && (
            <path
              d="M -12 8 Q 4 2 18 14 Q 22 36 4 42 Q -14 34 -12 8 Z"
              fill="#b45309"
              opacity={0.72}
              stroke="#78350f"
              strokeWidth={1.6}
            />
          )}

          {/* Newspaper held at morning tea table */}
          {holdingNewspaper && (
            <NewspaperProp x={rig.rightWrist.x - 10} y={rig.rightWrist.y - 4} />
          )}

          {/* White cotton handkerchief (Scene 6) */}
          {holdingHandkerchief && (
            <g transform={`translate(${rig.rightWrist.x + 2}, ${rig.rightWrist.y}) rotate(12)`}>
              <path
                d="M -14 -8 L 16 -10 L 18 14 Q 0 18 -12 12 Z"
                fill="#ffffff"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 4. THAMMA (65-year-old affectionate grandmother who chews paan)
// ===========================================================================

export interface ThammaProps extends BaseCastProps {
  holdingPaanBox?: boolean;
  chewingPaan?: boolean;
}

export const Thamma: React.FC<ThammaProps> = ({
  holdingPaanBox = false,
  chewingPaan = true,
  ...rest
}) => {
  const appearance = resolveCharacterAppearance("elderWoman", {
    outfit: "saree",
    outfitColor: "#f8fafc",
    outfitAccent: "#b91c1c",
    pantsColor: "#e2e8f0",
    shawl: true,
    shawlColor: "#f1f5f9",
    collarStyle: "borderedSaree",
    hairStyle: "widowBun",
    hairColor: "#cbd5e1",
    glasses: true,
    glassesStyle: "halfMoon",
    ageLook: "elder",
    headScale: 1.15,
  });

  const { rigProps, effectiveScale, rawY } = buildRigProps(rest, "thamma", 59, appearance);
  const rig = useCharacterRigTransforms(rigProps, effectiveScale, 59);
  const showShadow = rest.showShadow !== false;

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={rawY + 182 * effectiveScale}
          rx={46 * effectiveScale}
          ry={10 * effectiveScale}
          fill="rgba(2, 6, 23, 0.26)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Red-bordered saree pallu accent */}
          {!rig.isSide && (
            <path
              d="M -34 -20 C -22 18 -2 48 22 64 L 12 72 C -14 52 -32 22 -40 -14 Z"
              fill="#f8fafc"
              stroke={OUTLINE}
              strokeWidth={3}
            />
          )}

          {/* Brass paan box (পানের বাটা) */}
          {holdingPaanBox && (
            <PaanBoxProp x={rig.leftWrist.x - 6} y={rig.leftWrist.y - 2} />
          )}

          {/* Soft paan-red lip hint */}
          <g transform={rig.headTransform}>
            {chewingPaan && !rig.isSide && (
              <ellipse cx={0} cy={27} rx={6} ry={2.4} fill="#be123c" opacity={0.48} />
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 5. RATAN KAKA (Friendly neighborhood uncle with hurricane lantern)
// ===========================================================================

export interface RatanKakaProps extends BaseCastProps {
  holdingLantern?: boolean;
}

export const RatanKaka: React.FC<RatanKakaProps> = ({
  holdingLantern = false,
  ...rest
}) => {
  const appearance = resolveCharacterAppearance("poorYouth", {
    outfit: "lungiKurta",
    outfitColor: "#fef3c7",
    outfitAccent: "#92400e",
    pantsColor: "#0f766e",
    collarStyle: "embroideredKurta",
    skinTone: "#d2996c",
    skinShadow: "#b57d52",
    hairStyle: "short",
    hairColor: "#1e293b",
    mustache: true,
    headScale: 1.14,
  });

  const { rigProps, effectiveScale, rawY } = buildRigProps(rest, "ratan", 71, appearance);
  const rig = useCharacterRigTransforms(rigProps, effectiveScale, 71);
  const showShadow = rest.showShadow !== false;

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={rawY + 182 * effectiveScale}
          rx={48 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Checkered gamcha draped over shoulder */}
          <path
            d="M 14 -20 L 30 -18 L 28 46 L 12 46 Z"
            fill="#dc2626"
            stroke={OUTLINE}
            strokeWidth={2.6}
          />
          <line x1={14} y1={-4} x2={30} y2={-4} stroke="#fef2f2" strokeWidth={2.2} />
          <line x1={14} y1={14} x2={29} y2={14} stroke="#fef2f2" strokeWidth={2.2} />

          {/* Warm glowing hurricane lantern (Scene 6) */}
          {holdingLantern && (
            <g transform={`translate(${rig.rightWrist.x + 4}, ${rig.rightWrist.y + 8})`}>
              <circle cx={0} cy={14} r={34} fill="#fde047" opacity={0.22} />
              <path d="M -10 -12 Q 0 -24 10 -12" fill="none" stroke={OUTLINE} strokeWidth={3} />
              <rect x={-12} y={-8} width={24} height={26} rx={6} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.8} />
              <ellipse cx={0} cy={5} rx={5} ry={8} fill="#f97316" />
              <rect x={-14} y={16} width={28} height={8} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={2.6} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ===========================================================================
// 6. PHOTOGRAPHER (Scene 7 cheerful studio photographer with DSLR camera)
// ===========================================================================

export interface PhotographerProps extends BaseCastProps {
  holdingCamera?: boolean;
}

export const Photographer: React.FC<PhotographerProps> = ({
  holdingCamera = true,
  ...rest
}) => {
  const appearance = resolveCharacterAppearance("lankyYouth", {
    outfit: "shirt",
    outfitColor: "#0284c7",
    outfitAccent: "#0369a1",
    sleeveColor: "#38bdf8",
    collarStyle: "buttonShirt",
    belt: true,
    pantsColor: "#1e293b",
    hairStyle: "spiky",
    hairColor: "#0f172a",
    headScale: 1.14,
  });

  const { rigProps, effectiveScale, rawY } = buildRigProps(
    {
      ...rest,
      gesture: holdingCamera ? "comfortReach" : rest.gesture,
    },
    "photographer",
    83,
    appearance
  );
  const rig = useCharacterRigTransforms(rigProps, effectiveScale, 83);
  const showShadow = rest.showShadow !== false;

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={rawY + 182 * effectiveScale}
          rx={46 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* DSLR camera held in hand */}
          {holdingCamera && (
            <g transform={`translate(${rig.rightWrist.x - 4}, ${rig.rightWrist.y - 6})`}>
              <rect x={-18} y={-12} width={36} height={24} rx={5} fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />
              <rect x={-8} y={-18} width={16} height={7} rx={2} fill="#334155" stroke={OUTLINE} strokeWidth={2.2} />
              <circle cx={4} cy={0} r={9} fill="#475569" stroke={OUTLINE} strokeWidth={2.6} />
              <circle cx={4} cy={0} r={5} fill="#38bdf8" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
