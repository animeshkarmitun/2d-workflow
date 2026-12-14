import React from "react";
import { useCharacterMotion } from "../../../lib/useCharacterMotion";

const OUTLINE = "#0f172a";
const OUTER_STROKE = 4.2;

// --- MiniCat ---
export type MiniStage = "kitten" | "youngCat" | "heroBell";
export type MiniPose =
  | "sitting"
  | "crouchedShiver"
  | "midAirLeap"
  | "fierceArch"
  | "walking"
  | "tiptoe"
  | "sleeping"
  | "royalSitting"
  | "rubbingLeg"
  | "eatingMilk"
  | "injuredCrouch";

export interface MiniCatProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: "left" | "right";
  flipX?: boolean;
  mouthOpen?: number;
  walkPhase?: number;
  tremble?: boolean;
  headTilt?: number;
  bodyLean?: number;
  squashX?: number;
  squashY?: number;
  blinkOffset?: number;
  lookX?: number;
  lookY?: number;
  rimLightColor?: string;
  rimLightOpacity?: number;
  showShadow?: boolean;
  stage?: MiniStage;
  pose?: MiniPose;
  /** Base tail angle in degrees (-35 to +50) */
  tailAngle?: number;
  /** Ear flatten factor (0 = perked upright, 1 = flattened sideways/back) */
  earFlatten?: number;
  /** Matted fur + mud splashes + shivering water drops */
  wetMuddy?: boolean;
  /** Two golden-fried Rui fish held across jaws (Scene 3) */
  holdingFish?: boolean;
  /** Torn newspaper scrap perched on head/ear (Scene 3) */
  paperScrapHat?: boolean;
  /** Red scratch + white handkerchief wrap on back (Scene 6) */
  hasBandage?: boolean;
}

// --- BlackDog ---
export type BlackDogState = "growlingCrouch" | "midAirLunge" | "scaredRetreat";

export interface BlackDogProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: "left" | "right";
  flipX?: boolean;
  mouthOpen?: number;
  walkPhase?: number;
  tremble?: boolean;
  squashX?: number;
  squashY?: number;
  rimLightColor?: string;
  rimLightOpacity?: number;
  showShadow?: boolean;
  state?: BlackDogState;
}
export const MiniCat: React.FC<MiniCatProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  flipX,
  mouthOpen = 0,
  walkPhase = 0,
  tremble = false,
  headTilt = 0,
  bodyLean = 0,
  squashX = 1,
  squashY = 1,
  blinkOffset = 21,
  lookX = 0,
  lookY = 0,
  showShadow = true,
  stage = "kitten",
  pose = "sitting",
  tailAngle = 15,
  earFlatten = 0,
  wetMuddy = false,
  holdingFish = false,
  paperScrapHat = false,
  hasBandage = false,
}) => {
  const motion = useCharacterMotion({
    x,
    y,
    scale,
    facing,
    flipX,
    pose: pose === "walking" || pose === "tiptoe" ? "sideWalk" : "threeQuarter",
    mouthOpen,
    walkPhase,
    tremble,
    headTilt,
    bodyLean,
    squashX,
    squashY,
    blinkOffset,
  });

  const furGrey = "#90A4AE";
  const furShade = "#607D8B";
  const furWhite = "#FFFFFF";
  const spotBlack = "#263238";
  const nosePink = "#F48FB1";
  const eyeYellowGreen = "#C0CA33";

  const isKitten = stage === "kitten";
  const isHero = stage === "heroBell";
  const isFierce = pose === "fierceArch" || pose === "midAirLeap";
  const isShiver = pose === "crouchedShiver" || pose === "injuredCrouch";
  const isSleeping = pose === "sleeping";
  const isRoyal = pose === "royalSitting";

  // Tail sway animation
  const tailSway = Math.sin(motion.frame * 0.14 + blinkOffset) * (isFierce ? 8 : 5);
  const resolvedTailDeg = tailAngle + tailSway;
  const earRot = Math.max(0, Math.min(1, earFlatten)) * 42;

  // Stage scale proportion factor (kitten chubbier, youngCat/heroBell sleeker)
  const stageHeightFactor = isKitten ? 0.86 : 1.05;

  // Sleeping curled catball
  if (isSleeping) {
    return (
      <g transform={motion.rootTransform}>
        {showShadow && (
          <ellipse cx={0} cy={3} rx={42} ry={8} fill="#0f172a" opacity={0.28} />
        )}
        <g transform={`scale(${stageHeightFactor})`}>
          <ellipse
            cx={0}
            cy={-20}
            rx={36}
            ry={22}
            fill={furGrey}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <path
            d="M -28 -8 Q 0 6 32 -8 Q 22 6 -16 6 Z"
            fill={furWhite}
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
          {/* Curled tail */}
          <path
            d="M -32 -14 Q -46 -26 -24 -32 Q -6 -34 10 -22"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={11}
            strokeLinecap="round"
          />
          <path
            d="M -32 -14 Q -46 -26 -24 -32 Q -6 -34 10 -22"
            fill="none"
            stroke={furGrey}
            strokeWidth={7}
            strokeLinecap="round"
          />
          {/* Head tucked on paws */}
          <g transform="translate(18, -22)">
            <circle cx={0} cy={0} r={19} fill={furGrey} stroke={OUTLINE} strokeWidth={3.5} />
            <ellipse cx={4} cy={4} rx={12} ry={10} fill={furWhite} />
            <path d="M -8 -14 L -14 -28 L 0 -18 Z" fill={furGrey} stroke={OUTLINE} strokeWidth={2.6} />
            <path d="M 8 -14 L 14 -28 L 2 -18 Z" fill={furGrey} stroke={OUTLINE} strokeWidth={2.6} />
            <ellipse cx={-2} cy={-12} rx={7} ry={4.5} fill={spotBlack} />
            {/* Closed sleeping eyes */}
            <path d="M -4 0 Q 0 4 4 0 M 9 0 Q 13 4 17 0" fill="none" stroke={OUTLINE} strokeWidth={2.2} strokeLinecap="round" />
            <polygon points="4,4 8,4 6,7" fill={nosePink} />
          </g>
        </g>
      </g>
    );
  }

  // Body offset & spine curve based on pose
  const bodyCenterY =
    pose === "midAirLeap"
      ? -58
      : isShiver
        ? -22
        : isFierce
          ? -44
          : pose === "eatingMilk"
            ? -28
            : -36;

  return (
    <g transform={motion.rootTransform}>
      {showShadow && (
        <ellipse
          cx={0}
          cy={pose === "midAirLeap" ? 18 : 3}
          rx={pose === "midAirLeap" ? 36 : 34}
          ry={pose === "midAirLeap" ? 7 : 8.5}
          fill="#0f172a"
          opacity={pose === "midAirLeap" ? 0.18 : 0.28}
        />
      )}

      <g transform={`scale(${stageHeightFactor}) ${motion.bodyTransform}`}>
        {/* Articulated Tail */}
        <g transform={`translate(-26, ${bodyCenterY - 2}) rotate(${-resolvedTailDeg})`}>
          <path
            d={
              isFierce
                ? "M 0 0 Q -26 -28 -18 -54"
                : "M 0 0 Q -26 -14 -22 -44 Q -18 -58 -6 -54"
            }
            fill="none"
            stroke={OUTLINE}
            strokeWidth={isFierce ? 14 : 11}
            strokeLinecap="round"
          />
          <path
            d={
              isFierce
                ? "M 0 0 Q -26 -28 -18 -54"
                : "M 0 0 Q -26 -14 -22 -44 Q -18 -58 -6 -54"
            }
            fill="none"
            stroke={furGrey}
            strokeWidth={isFierce ? 9.5 : 7}
            strokeLinecap="round"
          />
          {/* White tail tip */}
          <circle
            cx={isFierce ? -18 : -7}
            cy={isFierce ? -54 : -54}
            r={isFierce ? 5.5 : 4.5}
            fill={furWhite}
            stroke={OUTLINE}
            strokeWidth={2}
          />
          {/* Spiked tail fur layer for fierceArch */}
          {isFierce && (
            <path
              d="M -8 -14 L -22 -20 L -14 -28 L -28 -36 L -18 -46 L -26 -54"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Back Hind Leg */}
        <path
          d={
            pose === "midAirLeap"
              ? "M -18 -48 L -42 -28 L -52 -16"
              : isFierce || pose === "walking" || pose === "tiptoe"
                ? `M -18 ${bodyCenterY + 6} L -24 -14 L -16 -3`
                : `M -16 ${bodyCenterY + 8} Q -24 -8 -14 -3`
          }
          fill="none"
          stroke={OUTLINE}
          strokeWidth={14}
          strokeLinecap="round"
        />
        <path
          d={
            pose === "midAirLeap"
              ? "M -18 -48 L -42 -28 L -52 -16"
              : isFierce || pose === "walking" || pose === "tiptoe"
                ? `M -18 ${bodyCenterY + 6} L -24 -14 L -16 -3`
                : `M -16 ${bodyCenterY + 8} Q -24 -8 -14 -3`
          }
          fill="none"
          stroke={furShade}
          strokeWidth={9}
          strokeLinecap="round"
        />

        {/* Spiked Fur <g> layer for fierceArch */}
        {isFierce && (
          <g>
            <path
              d={`M -28 ${bodyCenterY - 8} L -32 ${bodyCenterY - 22} L -18 ${bodyCenterY - 16} L -14 ${bodyCenterY - 32} L -4 ${bodyCenterY - 22} L 4 ${bodyCenterY - 34} L 12 ${bodyCenterY - 20} L 22 ${bodyCenterY - 28} L 22 ${bodyCenterY - 12}`}
              fill={furGrey}
              stroke={OUTLINE}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Main Torso */}
        <path
          d={
            isFierce
              ? `M -28 ${bodyCenterY + 12} Q -8 ${bodyCenterY - 32} 22 ${bodyCenterY - 8} Q 30 ${bodyCenterY + 12} 14 ${bodyCenterY + 18} Q -12 ${bodyCenterY + 20} -28 ${bodyCenterY + 12} Z`
              : isRoyal || pose === "sitting"
                ? `M -20 -10 Q -24 -42 2 -52 Q 22 -48 22 -14 Q 20 0 -10 0 Q -20 0 -20 -10 Z`
                : `M -28 ${bodyCenterY + 12} Q -10 ${bodyCenterY - 18} 20 ${bodyCenterY - 10} Q 30 ${bodyCenterY + 8} 18 ${bodyCenterY + 18} Q -12 ${bodyCenterY + 22} -28 ${bodyCenterY + 12} Z`
          }
          fill={furGrey}
          stroke={OUTLINE}
          strokeWidth={3.8}
        />

        {/* White chest bib & belly */}
        <path
          d={
            isRoyal || pose === "sitting"
              ? "M 2 -48 Q 22 -42 20 -12 Q 8 -4 -2 -14 Q 0 -34 2 -48 Z"
              : `M 0 ${bodyCenterY + 6} Q 18 ${bodyCenterY + 4} 22 ${bodyCenterY + 14} Q 6 ${bodyCenterY + 20} -8 ${bodyCenterY + 15} Z`
          }
          fill={furWhite}
        />

        {/* Bandage & red scratch on back (Scene 6) */}
        {hasBandage && (
          <g transform={`translate(-4, ${bodyCenterY - 2}) rotate(-12)`}>
            <line
              x1={-12}
              y1={-6}
              x2={8}
              y2={6}
              stroke="#dc2626"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <rect
              x={-11}
              y={-12}
              width={20}
              height={26}
              rx={4}
              fill="#f8fafc"
              stroke={OUTLINE}
              strokeWidth={2.5}
            />
            <path d="M -8 -2 L 6 4 M -8 5 L 6 -2" stroke="#cbd5e1" strokeWidth={2} />
            <circle cx={-2} cy={-12} r={4.5} fill="#ffffff" stroke={OUTLINE} strokeWidth={2} />
          </g>
        )}

        {/* Front Paws / Legs */}
        {pose === "midAirLeap" ? (
          <g>
            <path
              d="M 16 -52 L 42 -66 L 52 -58"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={13}
              strokeLinecap="round"
            />
            <path
              d="M 16 -52 L 42 -66 L 52 -58"
              fill="none"
              stroke={furWhite}
              strokeWidth={8.5}
              strokeLinecap="round"
            />
            {/* Sharp extended claws */}
            <path
              d="M 52 -62 L 60 -66 M 54 -57 L 62 -58 M 52 -53 L 59 -51"
              stroke="#ffffff"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g>
            <path
              d={`M 10 ${bodyCenterY + 12} L ${12 + motion.rightLegDeg * 0.25} -4`}
              stroke={OUTLINE}
              strokeWidth={13}
              strokeLinecap="round"
            />
            <path
              d={`M 10 ${bodyCenterY + 12} L ${12 + motion.rightLegDeg * 0.25} -4`}
              stroke={furGrey}
              strokeWidth={8.5}
              strokeLinecap="round"
            />
            <ellipse
              cx={14 + motion.rightLegDeg * 0.25}
              cy={-2}
              rx={7}
              ry={4.5}
              fill={furWhite}
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
            <path
              d={`M -4 ${bodyCenterY + 14} L ${-4 + motion.leftLegDeg * 0.25} -4`}
              stroke={OUTLINE}
              strokeWidth={13}
              strokeLinecap="round"
            />
            <path
              d={`M -4 ${bodyCenterY + 14} L ${-4 + motion.leftLegDeg * 0.25} -4`}
              stroke={furGrey}
              strokeWidth={8.5}
              strokeLinecap="round"
            />
            <ellipse
              cx={-2 + motion.leftLegDeg * 0.25}
              cy={-2}
              rx={7}
              ry={4.5}
              fill={furWhite}
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
          </g>
        )}

        {/* Hero Red Ribbon Collar + Golden Bell (Scene 7) */}
        {isHero && (
          <g transform={`translate(14, ${bodyCenterY - 12})`}>
            <path
              d="M -14 -4 Q 4 6 18 -2"
              fill="none"
              stroke="#D32F2F"
              strokeWidth={7}
              strokeLinecap="round"
            />
            <path
              d="M -14 -4 Q 4 6 18 -2"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <circle
              cx={11}
              cy={8}
              r={6.5}
              fill="#FFD54F"
              stroke={OUTLINE}
              strokeWidth={2.2}
            />
            <circle cx={9} cy={6} r={1.8} fill="#ffffff" />
          </g>
        )}

        {/* Head Assembly */}
        <g
          transform={`translate(${pose === "eatingMilk" ? 26 : 18}, ${
            pose === "eatingMilk" ? -24 : bodyCenterY - 22
          }) ${motion.headTransform}`}
        >
          {/* Left & Right Ears with flatten support */}
          <g transform={`translate(-10, -14) rotate(${-earRot})`}>
            <path
              d="M -8 2 L -12 -18 L 6 -6 Z"
              fill={furGrey}
              stroke={OUTLINE}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            <path d="M -6 -2 L -8 -12 L 1 -5 Z" fill={nosePink} opacity={0.7} />
          </g>
          <g transform={`translate(12, -14) rotate(${earRot})`}>
            <path
              d="M -4 -6 L 12 -18 L 8 2 Z"
              fill={furGrey}
              stroke={OUTLINE}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            <path d="M 0 -5 L 8 -12 L 6 -2 Z" fill={nosePink} opacity={0.7} />
          </g>

          {/* Rounded Kitten / Sleek Cat Head */}
          <ellipse
            cx={0}
            cy={0}
            rx={isKitten ? 22 : 20}
            ry={isKitten ? 19.5 : 18}
            fill={furGrey}
            stroke={OUTLINE}
            strokeWidth={3.6}
          />
          {/* White muzzle & cheeks */}
          <path
            d="M -10 2 Q 2 -4 18 2 Q 18 16 2 18 Q -12 16 -10 2 Z"
            fill={furWhite}
          />
          {/* Signature black forehead spot */}
          <ellipse
            cx={-4}
            cy={-11}
            rx={7.5}
            ry={5}
            transform="rotate(-10 -4 -11)"
            fill={spotBlack}
          />

          {/* Bright yellow-green eyes (#C0CA33) */}
          <g transform={`translate(${lookX}, ${lookY})`}>
            {[-4, 11].map((ex, idx) => (
              <g
                key={idx}
                transform={`translate(${ex}, -2) scale(1, ${
                  pose === "injuredCrouch" && idx === 0 ? 0.25 : motion.eyeScaleY
                })`}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={isKitten ? 5.6 : 5}
                  fill={isFierce ? "#fde047" : eyeYellowGreen}
                  stroke={OUTLINE}
                  strokeWidth={2}
                />
                <ellipse
                  cx={0.8}
                  cy={0}
                  rx={isFierce ? 1.4 : isKitten ? 3.2 : 2}
                  ry={isFierce ? 4.2 : 3.8}
                  fill="#0f172a"
                />
                <circle cx={2} cy={-1.8} r={1.4} fill="#ffffff" />
              </g>
            ))}
            {isFierce && (
              <path
                d="M -9 -8 L 0 -5 M 16 -8 L 7 -5"
                stroke={OUTLINE}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Cute pink nose */}
          <polygon points="3,3 9,3 6,7" fill={nosePink} stroke={OUTLINE} strokeWidth={1.4} />

          {/* Whiskers */}
          <path
            d="M -12 5 L -24 2 M -12 9 L -24 10 M 14 5 L 26 2 M 14 9 L 26 10"
            stroke={OUTLINE}
            strokeWidth={1.5}
            strokeLinecap="round"
          />

          {/* Mouth / Fangs / Milk Lapping */}
          {isFierce ? (
            <g transform="translate(6, 10)">
              <ellipse cx={0} cy={0} rx={6.5} ry={4.5} fill="#7f1d1d" stroke={OUTLINE} strokeWidth={2} />
              <polygon points="-4,-3 -2,-3 -3,1" fill="#ffffff" />
              <polygon points="2,-3 4,-3 3,1" fill="#ffffff" />
            </g>
          ) : pose === "eatingMilk" ? (
            <ellipse cx={7} cy={12} rx={3.5} ry={5} fill="#fb7185" stroke={OUTLINE} strokeWidth={1.6} />
          ) : motion.mouthOpenNorm > 0.14 ? (
            <ellipse
              cx={6}
              cy={10}
              rx={4.5}
              ry={2.5 + motion.mouthOpenNorm * 4}
              fill="#fb7185"
              stroke={OUTLINE}
              strokeWidth={1.8}
            />
          ) : (
            <path
              d="M 2 9 Q 5 12 6 9 Q 7 12 10 9"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={1.9}
              strokeLinecap="round"
            />
          )}

          {/* Two Fried Rui Fish held crosswise in jaws (Scene 3) */}
          {holdingFish && (
            <g transform="translate(7, 9)">
              <g transform="rotate(-12)">
                <ellipse cx={-16} cy={0} rx={15} ry={6.5} fill="#d97706" stroke={OUTLINE} strokeWidth={2.2} />
                <polygon points="-28,0 -38,-7 -38,7" fill="#b45309" stroke={OUTLINE} strokeWidth={2} />
              </g>
              <g transform="rotate(14)">
                <ellipse cx={16} cy={2} rx={15} ry={6.5} fill="#f59e0b" stroke={OUTLINE} strokeWidth={2.2} />
                <polygon points="28,2 38,-5 38,9" fill="#d97706" stroke={OUTLINE} strokeWidth={2} />
              </g>
            </g>
          )}

          {/* Torn Newspaper Scrap Hat perched comically on head (Scene 3) */}
          {paperScrapHat && (
            <g transform="translate(-4, -22) rotate(-14)">
              <polygon
                points="-18,8 0,-18 20,6 4,10"
                fill="#f1f5f9"
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
              <line x1={-8} y1={0} x2={10} y2={0} stroke="#475569" strokeWidth={1.6} />
              <line x1={-5} y1={5} x2={8} y2={5} stroke="#475569" strokeWidth={1.4} />
            </g>
          )}
        </g>

        {/* Wet & Muddy splashes + shiver droplets (Scenes 2 & 4) */}
        {wetMuddy && (
          <g>
            <ellipse cx={-10} cy={-4} rx={8} ry={4} fill="#5d4037" opacity={0.8} />
            <ellipse cx={12} cy={-4} rx={7} ry={3.5} fill="#5d4037" opacity={0.8} />
            <ellipse cx={-4} cy={bodyCenterY + 6} rx={10} ry={5} fill="#5d4037" opacity={0.7} />
            <path
              d={`M -26 ${bodyCenterY - 12} Q -30 ${bodyCenterY - 4} -26 ${bodyCenterY} Q -22 ${bodyCenterY - 4} -26 ${bodyCenterY - 12} Z`}
              fill="#7dd3fc"
              stroke="#0284c7"
              strokeWidth={1.4}
            />
            <path
              d={`M 28 ${bodyCenterY - 24} Q 24 ${bodyCenterY - 16} 28 ${bodyCenterY - 12} Q 32 ${bodyCenterY - 16} 28 ${bodyCenterY - 24} Z`}
              fill="#7dd3fc"
              stroke="#0284c7"
              strokeWidth={1.4}
            />
          </g>
        )}
      </g>
    </g>
  );
};

// ===========================================================================
// 5. BESPOKE CHARACTER 3: BLACKDOG (Antagonist in Scenes 1 & 6)
// ===========================================================================

export const BlackDog: React.FC<BlackDogProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  flipX,
  mouthOpen = 0.6,
  walkPhase = 0,
  tremble = false,
  squashX = 1,
  squashY = 1,
  showShadow = true,
  state = "growlingCrouch",
}) => {
  const motion = useCharacterMotion({
    x,
    y,
    scale,
    facing,
    flipX,
    pose: state === "scaredRetreat" ? "sideRun" : "threeQuarter",
    mouthOpen,
    walkPhase,
    tremble,
    squashX,
    squashY,
  });

  const coat = "#1e293b";
  const coatBrown = "#3e2723";
  const isRetreat = state === "scaredRetreat";
  const isLunge = state === "midAirLunge";
  const salivaDrop = (motion.frame * 2.5) % 18;

  return (
    <g transform={motion.rootTransform}>
      {showShadow && (
        <ellipse
          cx={0}
          cy={isLunge ? 24 : 5}
          rx={92}
          ry={16}
          fill="#0f172a"
          opacity={isLunge ? 0.2 : 0.35}
        />
      )}

      <g
        transform={`translate(0, ${isLunge ? -44 : 0}) rotate(${
          isLunge ? -18 : isRetreat ? 4 : 0
        }) ${motion.bodyTransform}`}
      >
        {/* Tail: tucked in fear on retreat, bristled upright on growl */}
        <path
          d={
            isRetreat
              ? "M -64 -76 Q -78 -36 -54 -14"
              : "M -68 -86 Q -94 -128 -116 -112"
          }
          fill="none"
          stroke={OUTLINE}
          strokeWidth={16}
          strokeLinecap="round"
        />
        <path
          d={
            isRetreat
              ? "M -64 -76 Q -78 -36 -54 -14"
              : "M -68 -86 Q -94 -128 -116 -112"
          }
          fill="none"
          stroke={coat}
          strokeWidth={10}
          strokeLinecap="round"
        />

        {/* Hind & Front muscular legs */}
        <path
          d={`M -48 -68 L ${-56 + motion.leftLegDeg * 0.5} -28 L ${-48 + motion.leftLegDeg * 0.6} -4`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={22}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M -48 -68 L ${-56 + motion.leftLegDeg * 0.5} -28 L ${-48 + motion.leftLegDeg * 0.6} -4`}
          fill="none"
          stroke={coatBrown}
          strokeWidth={15}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M 36 -74 L ${46 + motion.rightLegDeg * 0.6} -32 L ${56 + motion.rightLegDeg * 0.7} -4`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={22}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M 36 -74 L ${46 + motion.rightLegDeg * 0.6} -32 L ${56 + motion.rightLegDeg * 0.7} -4`}
          fill="none"
          stroke={coat}
          strokeWidth={15}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Lean muscular body + bristled shoulder ruff */}
        <path
          d="M -72 -88 C -48 -118, 12 -122, 54 -102 C 74 -92, 68 -52, 34 -48 C -10 -44, -48 -50, -72 -88 Z"
          fill={coat}
          stroke={OUTLINE}
          strokeWidth={OUTER_STROKE}
        />
        <path
          d="M -30 -88 Q 10 -106 42 -84 Q 18 -62 -28 -68 Z"
          fill={coatBrown}
          opacity={0.75}
        />
        {/* Bristled back hackles */}
        {!isRetreat && (
          <path
            d="M -32 -106 L -24 -124 L -10 -110 L 4 -128 L 16 -110 L 32 -122 L 42 -106"
            fill={coat}
            stroke={OUTLINE}
            strokeWidth={3.2}
            strokeLinejoin="round"
          />
        )}

        {/* Fierce / Whimpering Head */}
        <g transform="translate(68, -104)">
          {/* Jagged notched ears */}
          <path
            d={
              isRetreat
                ? "M -18 -14 L -46 -2 L -22 6 Z"
                : "M -14 -16 L -22 -48 L 2 -22 Z"
            }
            fill={coat}
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          <path
            d={
              isRetreat
                ? "M 2 -16 L -18 -6 L 6 2 Z"
                : "M 4 -18 L 16 -48 L 22 -16 Z"
            }
            fill={coatBrown}
            stroke={OUTLINE}
            strokeWidth={3.5}
          />

          {/* Skull & heavy snout */}
          <path
            d="M -26 -16 C -24 -36, 12 -36, 28 -18 L 62 -8 C 70 -4, 68 12, 54 14 L 18 18 C -8 22, -26 6, -26 -16 Z"
            fill={coat}
            stroke={OUTLINE}
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />

          {/* Glowing red-yellow eyes (or wide scared eyes on retreat) */}
          {isRetreat ? (
            <g>
              <circle cx={12} cy={-12} r={8} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.5} />
              <circle cx={10} cy={-12} r={3.5} fill="#0f172a" />
              {/* Red claw scratch on muzzle from Mini! */}
              <path
                d="M 28 -10 L 46 4 M 34 -14 L 50 0 M 24 -4 L 40 8"
                stroke="#dc2626"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            </g>
          ) : (
            <g>
              <ellipse cx={14} cy={-13} rx={8} ry={6} fill="#ef4444" stroke={OUTLINE} strokeWidth={2.4} />
              <circle cx={16} cy={-13} r={3.2} fill="#fde047" />
              <path d="M 2 -21 L 24 -16" stroke={OUTLINE} strokeWidth={3.5} strokeLinecap="round" />
            </g>
          )}

          {/* Black nose */}
          <ellipse cx={60} cy={-6} rx={7} ry={5} fill="#0f172a" />

          {/* Snarling jaw with sharp white fangs & dripping saliva foam */}
          <path
            d={
              isRetreat
                ? "M 20 8 Q 38 14 52 8"
                : "M 18 6 L 56 4 L 48 22 L 16 18 Z"
            }
            fill={isRetreat ? "none" : "#7f1d1d"}
            stroke={OUTLINE}
            strokeWidth={3}
          />
          {!isRetreat && (
            <g>
              <polygon points="24,5 30,5 27,15" fill="#ffffff" stroke={OUTLINE} strokeWidth={1.4} />
              <polygon points="44,4 50,4 47,15" fill="#ffffff" stroke={OUTLINE} strokeWidth={1.4} />
              <polygon points="32,19 37,19 34,11" fill="#ffffff" stroke={OUTLINE} strokeWidth={1.4} />
              {/* Dripping white saliva foam */}
              <ellipse cx={46} cy={22 + salivaDrop * 0.4} rx={5} ry={3.5} fill="#f8fafc" />
              <circle cx={52} cy={26 + salivaDrop} r={3} fill="#f8fafc" opacity={0.85} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

export interface KitchenRatProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: "left" | "right";
  walkPhase?: number;
  panicked?: boolean;
}

export const KitchenRat: React.FC<KitchenRatProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  walkPhase = 0,
  panicked = true,
}) => {
  const dir = facing === "left" ? -1 : 1;
  const scurryY = Math.abs(Math.sin(walkPhase)) * 5;
  const tailWag = Math.sin(walkPhase * 1.4) * (panicked ? 16 : 6);
  const legSwing = Math.sin(walkPhase * 1.6) * 8;
  return (
    <g transform={`translate(${x}, ${y - scurryY}) scale(${dir * scale}, ${scale})`}>
      <ellipse cx={0} cy={3} rx={24} ry={5} fill="#0f172a" opacity={0.25} />
      {/* Long pink curling rat tail */}
      <path
        d={`M -20 -12 Q -38 ${-20 + tailWag * 0.4} -50 ${-12 + tailWag * 0.7} Q -58 ${-6 + tailWag} -64 ${-10 + tailWag}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d={`M -20 -12 Q -38 ${-20 + tailWag * 0.4} -50 ${-12 + tailWag * 0.7} Q -58 ${-6 + tailWag} -64 ${-10 + tailWag}`}
        fill="none"
        stroke="#f472b6"
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      {/* Scurrying paws */}
      <path d={`M -12 -6 L ${-14 - legSwing} 1`} stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
      <path d={`M 10 -6 L ${12 + legSwing} 1`} stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
      {/* Plump grey rat body & pointed snout */}
      <ellipse cx={-2} cy={-12} rx={21} ry={11} fill="#64748b" stroke={OUTLINE} strokeWidth={2.8} />
      <path
        d="M 8 -19 Q 24 -20 33 -10 Q 24 -2 6 -4 Z"
        fill="#64748b"
        stroke={OUTLINE}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      {/* Round pink inner ears */}
      <circle cx={8} cy={-21} r={6} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.2} />
      <circle cx={8} cy={-21} r={3.2} fill="#fbcfe8" />
      <circle cx={15} cy={-20} r={5.2} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2} />
      {/* Wide panicked eye & pink nose */}
      <circle cx={19} cy={-14} r={3.4} fill="#ffffff" stroke={OUTLINE} strokeWidth={1.6} />
      <circle cx={20} cy={-14} r={1.6} fill="#0f172a" />
      <circle cx={33} cy={-10} r={2.8} fill="#f472b6" stroke={OUTLINE} strokeWidth={1.4} />
      {/* Whiskers */}
      <path d="M 27 -8 L 37 -12 M 27 -7 L 38 -5" stroke={OUTLINE} strokeWidth={1.4} />
    </g>
  );
};
