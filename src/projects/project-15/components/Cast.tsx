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
  BadamBasketProp,
  BambooShajiBasket,
  ClayDollProp,
  CrispTenTakaNote,
  HurricaneLanternProp,
  LeatherDiaryProp,
  PaperbackBookProp,
  TeaCupProp,
} from "./TrainProps";

const OUTLINE = "#0f172a";

export type Project15CastId = CharacterId | "passenger";

export const CHARACTER_BASE_SCALES: Record<Project15CastId, number> = {
  shuvro: 1.0,
  mature_shuvro: 1.02,
  kajol: 0.94,
  ramzan: 1.0,
  cousin: 1.0,
  badamwala: 0.98,
  passenger: 0.98,
} as const;

/**
 * Returns the `y` prop to anchor a character's feet cleanly on `groundY` (default 692,
 * safely clearing the y=780 subtitle zone on 1920x1080).
 */
export function groundYFor(
  character: Project15CastId,
  groundY = 692,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export interface Project15CharacterProps extends CharacterProps {
  /** Alias for `flipX` */
  flip?: boolean;
  /** Semantic facing alias: `"left"` sets `flipX = true`, `"right"` sets `flipX = false` */
  facing?: "left" | "right";
  /** Alias for `walkPhase` */
  walkCycle?: number;
  /** Ground contact shadow beneath feet (defaults to true unless `seated`) */
  showShadow?: boolean;
  /** Suppresses floor shadow ellipse when character is seated on a coach bench / dawa */
  seated?: boolean;
}

interface ComputedRigTransforms {
  rootTransform: string;
  bodyTransform: string;
  headTransform: string;
  leftWrist: { x: number; y: number };
  rightWrist: { x: number; y: number };
  isSide: boolean;
  isKneel: boolean;
  legSwing: number;
}

function resolveFlip(props: Project15CharacterProps): boolean {
  if (props.flipX !== undefined) return props.flipX;
  if (props.flip !== undefined) return props.flip;
  if (props.facing === "left") return true;
  return false;
}

function useRigTransforms(
  props: Project15CharacterProps,
  effectiveScale: number,
  blinkOffset: number
): ComputedRigTransforms {
  const rawFrame = useCurrentFrame();
  const {
    x = 0,
    y = 0,
    expression = "neutral",
    pose = "front",
    gesture = "idle",
    mouthOpen = 0,
    walkPhase,
    walkCycle,
    pointingRight = false,
    tremble = false,
    headTilt = 0,
    bodyLean = 0,
    squashX = 1,
    squashY = 1,
    followThroughLag = 0,
    animateOnTwos = false,
  } = props;

  const resolvedWalk = walkPhase ?? walkCycle ?? 0;
  const resolvedFlip = resolveFlip(props);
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
    const stride = Math.sin(resolvedWalk) * (isRun ? 36 : 26);
    const bounce = Math.abs(Math.cos(resolvedWalk)) * (isRun ? 7 : 4);
    const lean = isRun ? 14 : 6;
    const armSwing = stride * (isRun ? 0.95 : 0.65);
    const backSwing = resolvedWalk === 0 ? 11 : -armSwing;
    const frontSwing = resolvedWalk === 0 ? -11 : armSwing;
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
      legSwing: stride,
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
    };
  }

  const legSwing = resolvedWalk !== 0 ? Math.sin(resolvedWalk) * 20 : 0;
  const gestureBob = Math.sin(frame * 0.16) * 3;
  const pointShake = pointingRight ? Math.sin(frame * 0.5) * 4 : 0;

  let leftArmRot = resolvedWalk !== 0 ? -legSwing * 0.75 : 12;
  let rightArmRot = resolvedWalk !== 0 ? legSwing * 0.75 : -12;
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
    legSwing,
  };
}

function forwardRigProps(
  props: Project15CharacterProps,
  effectiveScale: number,
  blinkOffset: number,
  appearance: CharacterAppearance
): CharacterProps {
  const {
    flip: _f,
    facing: _fa,
    flipX: _fx,
    walkCycle,
    walkPhase,
    scale: _s,
    showShadow: _sh,
    seated: _se,
    appearance: customApp,
    ...rest
  } = props;
  return {
    blinkOffset,
    ...rest,
    scale: effectiveScale,
    flipX: resolveFlip(props),
    walkPhase: walkPhase ?? walkCycle ?? 0,
    appearance: { ...appearance, ...customApp },
  };
}

/** Red-and-white check gamchha stripe overlay draped over left shoulder */
const GamchhaShoulderOverlay: React.FC<{ isSide?: boolean }> = ({ isSide = false }) => {
  if (isSide) return null;
  return (
    <g>
      <path
        d="M -39 -18 C -42 18, -32 58, -14 78 L -28 84 C -46 62, -48 22, -44 -14 Z"
        fill="#dc2626"
        stroke={OUTLINE}
        strokeWidth={2.8}
      />
      {/* Traditional white check bands */}
      <path
        d="M -41 2 L -31 4 M -40 16 L -28 19 M -37 32 L -25 35 M -33 48 L -21 51 M -27 64 L -17 67"
        stroke="#f8fafc"
        strokeWidth={3.2}
        strokeLinecap="round"
        opacity={0.9}
      />
      <path
        d="M -38 -10 C -39 20, -30 55, -20 77"
        fill="none"
        stroke="#fef3c7"
        strokeWidth={1.6}
        strokeDasharray="5 5"
      />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 1. ShuvroCharacter — 22-year-old College Student
// ---------------------------------------------------------------------------

export interface ShuvroCharacterProps extends Project15CharacterProps {
  /** Leather shoulder satchel strap across chest & hip */
  hasBag?: boolean;
  /** Paperback Bengali novel held in hand (Scene 2) */
  holdingBook?: boolean;
  /** Painted clay doll held in hand (Scenes 3-4) */
  holdingDoll?: boolean;
  /** Crisp 10-taka note held out (Scene 3) */
  holdingNote?: boolean;
}

export const ShuvroCharacter: React.FC<ShuvroCharacterProps> = ({
  hasBag = false,
  holdingBook = false,
  holdingDoll = false,
  holdingNote = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.shuvro;
  const rig = useRigTransforms(rest, effectiveScale, 12);
  const showShadow = rest.showShadow !== false && !rest.seated;

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: "#fef3c7",
    outfitAccent: "#9a3412",
    sleeveColor: "#7c2d12",
    collarStyle: "buttonShirt",
    vest: true,
    vestColor: "#9a3412",
    belt: true,
    beltColor: "#1e293b",
    watch: true,
    pantsColor: "#1e293b",
    skinTone: "#e0ab82",
    skinShadow: "#c98f66",
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 12, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.30)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Crisp college-sweater V-neck collar detail */}
          {!rig.isSide && (
            <polygon
              points="-14,-21 0,2 14,-21"
              fill="#fef3c7"
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
          )}

          {/* Cross-body leather shoulder bag strap & hip satchel */}
          {hasBag && !rig.isSide && (
            <g>
              <path
                d="M 28 -22 Q -2 32 -42 82"
                fill="none"
                stroke="#451a03"
                strokeWidth={9}
                strokeLinecap="round"
              />
              <path
                d="M 28 -22 Q -2 32 -42 82"
                fill="none"
                stroke="#78350f"
                strokeWidth={4.5}
                strokeLinecap="round"
              />
              {/* Brass buckle on chest strap */}
              <rect
                x={2}
                y={16}
                width={10}
                height={10}
                rx={2}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={2}
              />
              {/* Hip leather satchel */}
              <rect
                x={-62}
                y={64}
                width={32}
                height={36}
                rx={6}
                fill="#78350f"
                stroke={OUTLINE}
                strokeWidth={3.4}
              />
              <path
                d="M -62 76 L -30 76"
                stroke="#451a03"
                strokeWidth={3}
              />
              <rect
                x={-50}
                y={72}
                width={8}
                height={9}
                rx={2}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={1.8}
              />
            </g>
          )}
          {hasBag && rig.isSide && (
            <g>
              <line
                x1={-6}
                y1={-16}
                x2={-18}
                y2={68}
                stroke="#451a03"
                strokeWidth={7}
                strokeLinecap="round"
              />
              <rect
                x={-30}
                y={62}
                width={26}
                height={34}
                rx={5}
                fill="#78350f"
                stroke={OUTLINE}
                strokeWidth={3.2}
              />
            </g>
          )}

          {/* Optional paperback novel in left hand */}
          {holdingBook && (
            <g transform={`translate(${rig.leftWrist.x - 4}, ${rig.leftWrist.y - 4}) rotate(12)`}>
              <PaperbackBookProp scale={0.78} />
            </g>
          )}

          {/* Optional clay doll held in right hand */}
          {holdingDoll && (
            <g transform={`translate(${rig.rightWrist.x + 2}, ${rig.rightWrist.y - 10})`}>
              <ClayDollProp scale={0.76} />
            </g>
          )}

          {/* Optional crisp 10-taka note held out */}
          {holdingNote && (
            <g transform={`translate(${rig.rightWrist.x + 12}, ${rig.rightWrist.y - 4}) rotate(-10)`}>
              <CrispTenTakaNote scale={0.62} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. MatureShuvroCharacter — 45–50-year-old Shuvro (Scenes 6–7)
// ---------------------------------------------------------------------------

export interface MatureShuvroCharacterProps extends Project15CharacterProps {
  /** Open leather diary cradling the slightly chipped clay doll */
  holdingDiary?: boolean;
  /** Holds only the chipped clay doll in hand */
  holdingDoll?: boolean;
}

export const MatureShuvroCharacter: React.FC<MatureShuvroCharacterProps> = ({
  holdingDiary = false,
  holdingDoll = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.mature_shuvro;
  const rig = useRigTransforms(rest, effectiveScale, 28);
  const showShadow = rest.showShadow !== false && !rest.seated;

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "shirt",
    outfitColor: "#e2e8f0",
    outfitAccent: "#475569",
    sleeveColor: "#1e293b",
    collarStyle: "buttonShirt",
    vest: true,
    vestColor: "#1e293b",
    shawl: true,
    shawlColor: "#57534e",
    watch: true,
    mustache: false,
    glasses: true,
    pantsColor: "#0f172a",
    skinTone: "#dba880",
    skinShadow: "#c08962",
    hairStyle: "short",
    hairColor: "#334155",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 28, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={52 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.30)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Subtle silver-woven shawl border */}
          {!rig.isSide && (
            <path
              d="M -37 -12 C -40 20, -30 56, -16 76"
              fill="none"
              stroke="#d6d3d1"
              strokeWidth={2.5}
              strokeDasharray="6 3"
              opacity={0.75}
            />
          )}

          {/* Subtle silver-streaked temple hair & mature face dignity lines */}
          <g transform={rig.headTransform}>
            {/* Silver streaks near temples */}
            <path
              d="M -42 -12 Q -38 -28 -26 -35"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth={4.2}
              strokeLinecap="round"
            />
            {!rig.isSide && (
              <path
                d="M 42 -12 Q 38 -28 26 -35"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth={4.2}
                strokeLinecap="round"
              />
            )}
            {/* Gentle forehead maturity line */}
            <path
              d="M -14 -28 Q 0 -31 14 -28"
              fill="none"
              stroke="#9a6b49"
              strokeWidth={1.6}
              opacity={0.45}
            />
          </g>

          {/* Open leather diary cradling the chipped clay doll */}
          {holdingDiary && (
            <g transform={`translate(${rig.rightWrist.x - 18}, ${rig.rightWrist.y - 6})`}>
              <LeatherDiaryProp scale={0.46} includeDoll={true} chippedDoll={true} />
            </g>
          )}

          {holdingDoll && !holdingDiary && (
            <g transform={`translate(${rig.rightWrist.x + 2}, ${rig.rightWrist.y - 10})`}>
              <ClayDollProp scale={0.74} chipped={true} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. KajolCharacter — 18-year-old Pottery Artisan & Platform Seller
// ---------------------------------------------------------------------------

export interface KajolCharacterProps extends Project15CharacterProps {
  /** Scene 7 golden-lit translucent sunset apparition */
  isVision?: boolean;
  /** Woven bamboo shaji balanced on head with nakshi hari & dolls */
  carryingShaji?: boolean;
  /** Terracotta clay doll held out in hand */
  holdingDoll?: boolean;
  /** Crisp 10-taka note held against heart (Scene 3) */
  holdingNote?: boolean;
}

export const KajolCharacter: React.FC<KajolCharacterProps> = ({
  isVision = false,
  carryingShaji = false,
  holdingDoll = false,
  holdingNote = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.kajol;
  const rig = useRigTransforms(rest, effectiveScale, 44);
  const showShadow = rest.showShadow !== false && !rest.seated && !isVision;

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#1d4ed8",
    outfitAccent: "#93c5fd",
    sleeveColor: "#2563eb",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#dc2626",
    bindi: true,
    earrings: true,
    pantsColor: "#1d4ed8",
    skinTone: "#d99f76",
    skinShadow: "#bf835a",
    hairStyle: "long",
    hairColor: "#0f172a",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 44, {
    ...appearance,
  });

  const content = (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={48 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      {isVision && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 20 * effectiveScale}
          rx={95 * effectiveScale}
          ry={155 * effectiveScale}
          fill="#fde047"
          opacity={0.14}
        />
      )}

      <CharacterRig
        {...rigProps}
        rimLightColor={rest.rimLightColor ?? (isVision ? "#fde047" : undefined)}
        rimLightOpacity={rest.rimLightOpacity ?? (isVision ? 0.8 : 0.55)}
      />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Red-white cotton gamchha stripes over shoulder */}
          <GamchhaShoulderOverlay isSide={rig.isSide} />

          {/* Simple clay/glass bangles on wrists */}
          <circle
            cx={rig.leftWrist.x}
            cy={rig.leftWrist.y - 6}
            r={9}
            fill="none"
            stroke="#dc2626"
            strokeWidth={3}
          />
          <circle
            cx={rig.rightWrist.x}
            cy={rig.rightWrist.y - 6}
            r={9}
            fill="none"
            stroke="#facc15"
            strokeWidth={3}
          />

          {/* Head details: traditional low braid bun & soulful kajal accent */}
          <g transform={rig.headTransform}>
            <circle
              cx={rig.isSide ? -42 : 0}
              cy={rig.isSide ? 18 : -44}
              r={13}
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            {/* Soft white/red ribbon tie on hair */}
            <circle
              cx={rig.isSide ? -44 : 8}
              cy={rig.isSide ? 15 : -43}
              r={3.8}
              fill="#dc2626"
              stroke={OUTLINE}
              strokeWidth={1.6}
            />
            {/* Woven bamboo shaji balanced cleanly on head */}
            {carryingShaji && (
              <BambooShajiBasket x={0} y={-64} scale={0.95} />
            )}
          </g>

          {/* Painted clay doll held in right hand */}
          {holdingDoll && (
            <g transform={`translate(${rig.rightWrist.x + 2}, ${rig.rightWrist.y - 12})`}>
              <ClayDollProp scale={0.78} />
            </g>
          )}

          {/* Crisp 10-taka note pressed gently near heart */}
          {holdingNote && (
            <g transform={`translate(${rig.rightWrist.x - 4}, ${rig.rightWrist.y - 2}) rotate(-14)`}>
              <CrispTenTakaNote scale={0.62} />
            </g>
          )}
        </g>
      </g>
    </g>
  );

  if (isVision) {
    return <g opacity={0.78}>{content}</g>;
  }
  return content;
};

// ---------------------------------------------------------------------------
// 4. RamzanMasterCharacter — 58-year-old Shalbon Flag Station Master
// ---------------------------------------------------------------------------

export interface RamzanMasterCharacterProps extends Project15CharacterProps {
  /** Glowing hurricane lantern held in hand (Scene 5) */
  holdingLantern?: boolean;
}

export const RamzanMasterCharacter: React.FC<RamzanMasterCharacterProps> = ({
  holdingLantern = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.ramzan;
  const rig = useRigTransforms(rest, effectiveScale, 63);
  const showShadow = rest.showShadow !== false && !rest.seated;

  const appearance = resolveCharacterAppearance("securityGuard", {
    outfit: "shirt",
    outfitColor: "#f1f5f9",
    outfitAccent: "#334155",
    sleeveColor: "#1e293b",
    collarStyle: "buttonShirt",
    vest: true,
    vestColor: "#1e293b",
    badge: true,
    badgeColor: "#facc15",
    belt: true,
    beltColor: "#0f172a",
    shawl: true,
    shawlColor: "#78350f",
    hat: "cap",
    hatColor: "#1e293b",
    glasses: true,
    mustache: true,
    pantsColor: "#1e293b",
    skinTone: "#cfa078",
    skinShadow: "#b58259",
    hairStyle: "receding",
    hairColor: "#cbd5e1",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 63, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={52 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.30)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Silver railway whistle lanyard & pocket whistle */}
          {!rig.isSide && (
            <g>
              <path
                d="M -12 -18 Q 2 22 14 28"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth={2.4}
                strokeDasharray="3 2"
              />
              <rect
                x={12}
                y={26}
                width={10}
                height={5}
                rx={2.5}
                fill="#e2e8f0"
                stroke={OUTLINE}
                strokeWidth={1.6}
              />
            </g>
          )}

          {/* Glowing hurricane lantern held steadily in left hand */}
          {holdingLantern && (
            <g transform={`translate(${rig.leftWrist.x - 6}, ${rig.leftWrist.y + 24})`}>
              <HurricaneLanternProp scale={0.72} glowOpacity={0.78} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. CousinCharacter — Mamato Bhai (মামাতো ভাই in Scene 4)
// ---------------------------------------------------------------------------

export interface CousinCharacterProps extends Project15CharacterProps {
  /** Holding small tray with two steaming ceramic tea cups */
  holdingTeaTray?: boolean;
}

export const CousinCharacter: React.FC<CousinCharacterProps> = ({
  holdingTeaTray = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.cousin;
  const rig = useRigTransforms(rest, effectiveScale, 81);
  const showShadow = rest.showShadow !== false && !rest.seated;

  const appearance = resolveCharacterAppearance("poorYouth", {
    outfit: "kurta",
    outfitColor: "#047857",
    outfitAccent: "#fef3c7",
    sleeveColor: "#059669",
    collarStyle: "embroideredKurta",
    belt: false,
    watch: true,
    pantsColor: "#1e293b",
    skinTone: "#dca278",
    skinShadow: "#c4885f",
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 81, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {holdingTeaTray && (
            <g transform={`translate(${rig.rightWrist.x + 12}, ${rig.rightWrist.y + 4})`}>
              {/* Small wooden tea tray */}
              <rect
                x={-34}
                y={6}
                width={68}
                height={8}
                rx={3}
                fill="#78350f"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              <TeaCupProp x={-15} y={-2} scale={0.55} showSteam={true} />
              <TeaCupProp x={15} y={-2} scale={0.55} showSteam={true} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. BadamwalaCharacter — Street Peanut/Jhalmuri Vendor (Scene 2)
// ---------------------------------------------------------------------------

export interface BadamwalaCharacterProps extends Project15CharacterProps {
  /** Woven badam & jhalmuri basket slung in front */
  holdingBadamBasket?: boolean;
}

export const BadamwalaCharacter: React.FC<BadamwalaCharacterProps> = ({
  holdingBadamBasket = true,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.badamwala;
  const rig = useRigTransforms(rest, effectiveScale, 97);
  const showShadow = rest.showShadow !== false && !rest.seated;

  const appearance = resolveCharacterAppearance("worker", {
    outfit: "shirt",
    outfitColor: "#d97706",
    outfitAccent: "#92400e",
    sleeveColor: "#b45309",
    collarStyle: "buttonShirt",
    vest: true,
    vestColor: "#7c2d12",
    shawl: true,
    shawlColor: "#dc2626",
    belt: true,
    beltColor: "#451a03",
    mustache: true,
    pantsColor: "#334155",
    skinTone: "#d2966d",
    skinShadow: "#b97c54",
    hairStyle: "short",
    hairColor: "#1e293b",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 97, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          <GamchhaShoulderOverlay isSide={rig.isSide} />
          {holdingBadamBasket && (
            <g transform={rig.isSide ? "translate(32, 34)" : "translate(0, 44)"}>
              <line
                x1={-28}
                y1={-4}
                x2={-14}
                y2={-52}
                stroke="#451a03"
                strokeWidth={4}
              />
              <line
                x1={28}
                y1={-4}
                x2={14}
                y2={-52}
                stroke="#451a03"
                strokeWidth={4}
              />
              <BadamBasketProp scale={0.78} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. PassengerCharacter — Sleeping Co-Passenger (Scene 2)
// ---------------------------------------------------------------------------

export interface PassengerCharacterProps extends Project15CharacterProps {
  /** Gently closed eyelids & relaxed sleeper look */
  sleeping?: boolean;
}

export const PassengerCharacter: React.FC<PassengerCharacterProps> = ({
  sleeping = true,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.passenger;
  const rig = useRigTransforms(rest, effectiveScale, 15);
  const showShadow = rest.showShadow !== false && !rest.seated;

  const appearance = resolveCharacterAppearance("elderWorker", {
    outfit: "shirt",
    outfitColor: "#64748b",
    outfitAccent: "#475569",
    sleeveColor: "#475569",
    collarStyle: "buttonShirt",
    shawl: true,
    shawlColor: "#94a3b8",
    hat: "none",
    glasses: false,
    mustache: true,
    pantsColor: "#334155",
    skinTone: "#d69e76",
    skinShadow: "#be845b",
    hairStyle: "receding",
    hairColor: "#475569",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 15, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig
        {...rigProps}
        headTilt={rest.headTilt ?? (sleeping ? 16 : 0)}
        bodyLean={rest.bodyLean ?? (sleeping ? 6 : 0)}
      />

      {sleeping && (
        <g transform={rig.rootTransform}>
          <g transform={rig.bodyTransform}>
            <g transform={rig.headTransform}>
              {/* Closed peaceful eyelids over eyes */}
              <ellipse cx={-21} cy={-4} rx={12} ry={10} fill="#d69e76" />
              <ellipse cx={21} cy={-4} rx={12} ry={10} fill="#d69e76" />
              <path
                d="M -31 -2 Q -21 4 -11 -2"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={3.4}
                strokeLinecap="round"
              />
              <path
                d="M 11 -2 Q 21 4 31 -2"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={3.4}
                strokeLinecap="round"
              />
            </g>
          </g>
        </g>
      )}
    </g>
  );
};
