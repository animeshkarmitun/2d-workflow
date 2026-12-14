import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CharacterRig,
  resolveCharacterAppearance,
  useCharacterRigTransforms,
  type CharacterAppearance,
  type CharacterProps,
  type CharacterRigTransforms,
} from "../../../components/Characters";

const OUTLINE = "#0f172a";

export type CharacterId =
  | "rahima"
  | "rahima_young"
  | "rafiq"
  | "sohel"
  | "rubel"
  | "child_rubel"
  | "sumi"
  | "mitu"
  | "rupa"
  | "mili"
  | "mashi"
  | "murubbi"
  | "doctor";

export const CHARACTER_BASE_SCALES: Record<CharacterId, number> = {
  rahima: 0.94,
  rahima_young: 0.97,
  rafiq: 1.04,
  sohel: 1.01,
  rubel: 0.99,
  child_rubel: 0.72,
  sumi: 0.95,
  mitu: 0.95,
  rupa: 0.94,
  mili: 0.66,
  mashi: 0.96,
  murubbi: 0.98,
  doctor: 1.02,
} as const;

/**
 * Returns the `y` prop to anchor a standing character's feet cleanly on `groundY`
 * (default 695, clearing the y=780 BanglaSubtitle zone on 1920x1080).
 */
export function groundYFor(
  character: CharacterId,
  groundY = 695,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

/**
 * Returns the `y` prop so a character's hips/lap rest cleanly on a bench, chair,
 * chowki, stool, or sofa at `seatSurfaceY` (e.g. y = 605..620).
 */
export function seatedYFor(
  character: CharacterId,
  seatSurfaceY: number,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(seatSurfaceY - 122 * effectiveScale);
}

export type Project19PropId =
  | "none"
  | "potala"
  | "landDeed"
  | "ricePlate"
  | "steelBowl"
  | "medicineBottle"
  | "keypadPhone"
  | "carpFish"
  | "teaTray"
  | "cane"
  | "wetCloth"
  | "redSariBox"
  | "cashNotes"
  | "teaCup"
  | "handFan"
  | "fruitBag";

export interface Project19CharacterProps extends CharacterProps {
  /** Alias for `flipX` so scene animators can pass either `flip` or `flipX`. */
  flip?: boolean;
  /** Ground contact shadow beneath feet (defaults to true when standing). */
  showShadow?: boolean;
  /** Renders cel-shaded seated lap/knee drapery & suppresses standing drop shadow. */
  seated?: boolean;
  /** Seated geometry style: "chair" (bent knees + shins/shoes at y=154) or "mat" (tucked cross-legged ending at y=124). */
  seatedStyle?: "chair" | "mat";
  /** Handheld story prop locked to the character's wrist. */
  prop?: Project19PropId;
  /** Wrist side for `prop` ("left" | "right", defaults to "right"). */
  propHand?: "left" | "right";
}

function useRigTransforms(
  props: Project19CharacterProps,
  effectiveScale: number,
  blinkOffset: number,
  appearance: CharacterAppearance
): CharacterRigTransforms {
  const resolvedFlip = Boolean(props.flipX ?? props.flip);
  return useCharacterRigTransforms(
    {
      ...props,
      flipX: resolvedFlip,
      scale: effectiveScale,
      appearance: { ...appearance, ...props.appearance },
    },
    effectiveScale,
    blinkOffset
  );
}

function forwardRigProps(
  props: Project19CharacterProps,
  effectiveScale: number,
  blinkOffset: number,
  appearance: CharacterAppearance
): CharacterProps {
  const {
    flip,
    flipX,
    scale: _s,
    showShadow: _sh,
    seated: _st,
    seatedStyle: _ss,
    prop: _pr,
    propHand: _ph,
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

// ---------------------------------------------------------------------------
// Story Props (Handheld Wrist-Locked & Standalone Scene Placements)
// ---------------------------------------------------------------------------

export interface StoryPropProps {
  name: Project19PropId;
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  /** Optional variant (e.g. teaTray pitha style, cashNotes crumpled vs crisp) */
  variant?: "default" | "alt";
}

/**
 * Crisp cel-shaded story prop renderer. Can be mounted inside a character's
 * wrist-locked group or placed standalone on tables, mats, and beds.
 */
export const StoryProp: React.FC<StoryPropProps> = ({
  name,
  x = 0,
  y = 0,
  scale = 1,
  flip = false,
  variant = "default",
}) => {
  if (name === "none") return null;
  const dir = flip ? -1 : 1;

  return (
    <g transform={`translate(${x}, ${y}) scale(${dir * scale}, ${scale})`}>
      {name === "potala" && (
        <g>
          {/* Faded floral cotton cloth bundle (পুঁটলি) */}
          <path
            d="M -24 6 C -28 -14, -14 -24, 0 -22 C 14 -24, 28 -14, 24 6 C 22 22, -22 22, -24 6 Z"
            fill="#94a3b8"
            stroke={OUTLINE}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          <path
            d="M -10 -20 L -16 -34 Q 0 -38 16 -34 L 10 -20 Z"
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <path
            d="M -14 -18 Q 0 -12 14 -18"
            fill="none"
            stroke="#7f1d1d"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          {/* Subtle faded floral dots */}
          <circle cx={-8} cy={4} r={3} fill="#e2e8f0" />
          <circle cx={9} cy={8} r={2.8} fill="#7f1d1d" opacity={0.65} />
          <circle cx={2} cy={-4} r={2.5} fill="#e2e8f0" />
        </g>
      )}

      {name === "landDeed" && (
        <g transform="rotate(-8)">
          {/* Legal stamped deed paper (দলিল) */}
          <rect
            x={-22}
            y={-28}
            width={44}
            height={56}
            rx={3}
            fill="#fef3c7"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Government revenue stamp header */}
          <rect
            x={-16}
            y={-22}
            width={32}
            height={11}
            rx={1.5}
            fill="#16a34a"
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
          {/* Deed text lines */}
          {[-4, 3, 10, 17].map((ly) => (
            <line
              key={ly}
              x1={-15}
              y1={ly}
              x2={ly === 17 ? 2 : 15}
              y2={ly}
              stroke="#475569"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          ))}
          {/* Red thumbprint seal */}
          <ellipse
            cx={11}
            cy={18}
            rx={5}
            ry={6.5}
            fill="#dc2626"
            opacity={0.82}
          />
        </g>
      )}

      {name === "ricePlate" && (
        <g>
          {/* Aluminum rice plate (ভাতের থালা) */}
          <ellipse
            cx={0}
            cy={4}
            rx={34}
            ry={10}
            fill="#94a3b8"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <ellipse
            cx={0}
            cy={1}
            rx={28}
            ry={7.5}
            fill="#e2e8f0"
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
          {/* White rice mound */}
          <path
            d="M -18 1 Q 0 -16 18 1 Z"
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
          {/* Small dal pool & aluminum spoon */}
          <ellipse cx={12} cy={2} rx={7} ry={3} fill="#facc15" />
          <line
            x1={-24}
            y1={-4}
            x2={-6}
            y2={3}
            stroke="#64748b"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      )}

      {name === "steelBowl" && (
        <g>
          {/* Covered warm dal-rice stainless steel bowl (বাটি) */}
          <path
            d="M -22 -4 L -16 14 Q 0 18 16 14 L 22 -4 Z"
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={3.2}
            strokeLinejoin="round"
          />
          <ellipse
            cx={0}
            cy={-4}
            rx={23}
            ry={6}
            fill="#e2e8f0"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          {/* Domed steel lid */}
          <path
            d="M -21 -5 Q 0 -18 21 -5 Z"
            fill="#f1f5f9"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          <circle
            cx={0}
            cy={-14}
            r={3.5}
            fill="#94a3b8"
            stroke={OUTLINE}
            strokeWidth={2}
          />
        </g>
      )}

      {name === "medicineBottle" && (
        <g>
          {/* Amber cough syrup bottle + pill blister strip */}
          <rect
            x={-14}
            y={-18}
            width={18}
            height={32}
            rx={4}
            fill="#b45309"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <rect
            x={-10}
            y={-25}
            width={10}
            height={8}
            rx={2}
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
          <rect
            x={-12}
            y={-8}
            width={14}
            height={14}
            rx={1.5}
            fill="#fef3c7"
            stroke={OUTLINE}
            strokeWidth={1.6}
          />
          <line x1={-5} y1={-5} x2={-5} y2={3} stroke="#dc2626" strokeWidth={2.4} />
          <line x1={-9} y1={-1} x2={-1} y2={-1} stroke="#dc2626" strokeWidth={2.4} />
          {/* Blister pill strip beside bottle */}
          <rect
            x={6}
            y={-8}
            width={16}
            height={22}
            rx={3}
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
          {[-2, 6].map((py) => (
            <React.Fragment key={py}>
              <circle cx={11} cy={py} r={2.2} fill="#ef4444" />
              <circle cx={17} cy={py} r={2.2} fill="#ef4444" />
            </React.Fragment>
          ))}
        </g>
      )}

      {name === "keypadPhone" && (
        <g>
          {/* Classic village Nokia-style keypad phone */}
          <rect
            x={-9}
            y={-20}
            width={18}
            height={36}
            rx={4.5}
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <rect
            x={-6}
            y={-16}
            width={12}
            height={11}
            rx={1.5}
            fill="#7dd3fc"
            stroke={OUTLINE}
            strokeWidth={1.5}
          />
          {/* Mini keypad grid */}
          {[-1, 4, 9].map((ky) => (
            <React.Fragment key={ky}>
              <circle cx={-4} cy={ky} r={1.3} fill="#e2e8f0" />
              <circle cx={0} cy={ky} r={1.3} fill="#e2e8f0" />
              <circle cx={4} cy={ky} r={1.3} fill="#e2e8f0" />
            </React.Fragment>
          ))}
        </g>
      )}

      {name === "carpFish" && (
        <g transform="translate(0, 14)">
          {/* Market bag / string carrying a silver-olive koi/carp fish */}
          <path
            d="M -10 -24 Q 0 -36 10 -24"
            fill="none"
            stroke="#ca8a04"
            strokeWidth={3}
          />
          {/* Fish body */}
          <path
            d="M -22 0 C -14 -16, 12 -16, 22 0 C 12 16, -14 16, -22 0 Z"
            fill="#94a3b8"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <path
            d="M -22 0 L -32 -9 L -29 0 L -32 9 Z"
            fill="#64748b"
            stroke={OUTLINE}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
          {/* Belly highlight & gill/eye */}
          <path d="M -10 5 Q 2 10 14 4" fill="none" stroke="#f8fafc" strokeWidth={3} />
          <circle cx={14} cy={-3} r={2.4} fill={OUTLINE} />
          {/* String tie */}
          <line x1={2} y1={-24} x2={2} y2={12} stroke="#ca8a04" strokeWidth={2.4} />
        </g>
      )}

      {name === "teaTray" && (
        <g>
          {/* Serving tray with warm tea cups & pithas */}
          <ellipse
            cx={0}
            cy={4}
            rx={38}
            ry={10}
            fill="#94a3b8"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <ellipse
            cx={0}
            cy={1}
            rx={32}
            ry={7.5}
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={2}
          />
          {/* Two clay/ceramic tea cups */}
          {[-14, 14].map((cx) => (
            <g key={cx} transform={`translate(${cx}, -6)`}>
              <path
                d="M -7 -6 L -5 6 Q 0 8 5 6 L 7 -6 Z"
                fill={variant === "alt" ? "#b45309" : "#f8fafc"}
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
              <ellipse cx={0} cy={-6} rx={7} ry={2.5} fill="#92400e" />
            </g>
          ))}
          {/* Golden pitha / biscuits in center */}
          <ellipse cx={0} cy={-2} rx={8} ry={4} fill="#f59e0b" stroke={OUTLINE} strokeWidth={2} />
          <ellipse cx={0} cy={-6} rx={7} ry={3.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
        </g>
      )}

      {name === "cane" && (
        <g>
          {/* Curved wooden walking stick anchored downward from wrist */}
          <path
            d="M 0 -8 C 0 -22, 16 -22, 16 -8 L 16 14"
            fill="none"
            stroke="#78350f"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <line
            x1={0}
            y1={-8}
            x2={0}
            y2={96}
            stroke={OUTLINE}
            strokeWidth={8.5}
            strokeLinecap="round"
          />
          <line
            x1={0}
            y1={-8}
            x2={0}
            y2={96}
            stroke="#92400e"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </g>
      )}

      {name === "wetCloth" && (
        <g>
          {/* Folded damp cotton compress cloth (জলপট্টি) */}
          <path
            d="M -18 -5 Q 0 -10 18 -5 L 16 7 Q 0 11 -16 7 Z"
            fill="#bae6fd"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          <path d="M -10 -1 Q 0 2 10 -1" fill="none" stroke="#0284c7" strokeWidth={2.2} />
        </g>
      )}

      {name === "redSariBox" && (
        <g>
          {/* Folded crimson-gold wedding sari / gift box */}
          <rect
            x={-26}
            y={-14}
            width={52}
            height={28}
            rx={4}
            fill="#dc2626"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <line x1={-26} y1={0} x2={26} y2={0} stroke="#fbbf24" strokeWidth={4} />
          <line x1={0} y1={-14} x2={0} y2={14} stroke="#fbbf24" strokeWidth={4} />
          <circle cx={0} cy={0} r={4.5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.8} />
        </g>
      )}

      {name === "cashNotes" && (
        <g transform="rotate(-12)">
          {/* Folded/crumpled Bangladeshi taka notes */}
          <rect
            x={-16}
            y={-9}
            width={32}
            height={18}
            rx={2}
            fill={variant === "alt" ? "#16a34a" : "#84cc16"}
            stroke={OUTLINE}
            strokeWidth={2.6}
          />
          <rect
            x={-12}
            y={-5}
            width={24}
            height={10}
            rx={1}
            fill="none"
            stroke="#f8fafc"
            strokeWidth={1.6}
            opacity={0.75}
          />
          <circle cx={0} cy={0} r={3.5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.4} />
        </g>
      )}

      {name === "teaCup" && (
        <g>
          <path
            d="M -9 -8 L -6 8 Q 0 10 6 8 L 9 -8 Z"
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          <path
            d="M 8 -5 Q 15 -4 14 2 Q 13 6 7 5"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2.6}
          />
        </g>
      )}

      {name === "handFan" && (
        <g transform="rotate(-18)">
          {/* Traditional woven palm/bamboo hand fan (হাতপাখা) */}
          <path
            d="M 0 -4 L 0 20"
            stroke="#78350f"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <path
            d="M -20 -18 C -22 -36, 22 -36, 20 -18 C 18 -2, -18 -2, -20 -18 Z"
            fill="#fde68a"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <path
            d="M -14 -18 Q 0 -24 14 -18"
            fill="none"
            stroke="#dc2626"
            strokeWidth={3}
          />
        </g>
      )}

      {name === "fruitBag" && (
        <g transform="translate(0, 18)">
          {/* Market bag with apples, oranges & medicine packet */}
          <path d="M -10 -24 Q 0 -36 10 -24" fill="none" stroke="#1e293b" strokeWidth={3.2} />
          <path
            d="M -20 -24 L -17 16 Q 0 20 17 16 L 20 -24 Z"
            fill="#0284c7"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <circle cx={-7} cy={-24} r={6} fill="#ef4444" stroke={OUTLINE} strokeWidth={2.2} />
          <circle cx={6} cy={-25} r={6} fill="#f97316" stroke={OUTLINE} strokeWidth={2.2} />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Shared Helpers: Seated Clipping, Lap Drapery & Handheld Wrist-Locked Mount
// ---------------------------------------------------------------------------

/**
 * Clips straight standing legs/shoes below local y = 120 whenever a character
 * is seated facing front/3-4 so `SeatedLapOverlay` renders clean bent knees or
 * tucked cross-legged silhouettes without straight legs poking beneath.
 */
const ClippedCharacterRig: React.FC<{
  rigProps: CharacterProps;
  seated: boolean;
  rig: CharacterRigTransforms;
  x: number;
  y: number;
  effectiveScale: number;
}> = ({ rigProps, seated, rig, x, y, effectiveScale }) => {
  const rawId = React.useId();
  const clipId = `p19-seat-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  if (!seated || rig.isSide || rig.isKneel) {
    return <CharacterRig {...rigProps} />;
  }

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect
            x={x - 260 * effectiveScale}
            y={y - 280 * effectiveScale}
            width={520 * effectiveScale}
            height={400 * effectiveScale}
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <CharacterRig {...rigProps} />
      </g>
    </g>
  );
};

const SeatedLapOverlay: React.FC<{
  rig: CharacterRigTransforms;
  seatedStyle?: "chair" | "mat";
  outfitColor: string;
  accentColor: string;
  pantsColor: string;
  isSaree?: boolean;
  isLungi?: boolean;
  isFrock?: boolean;
}> = ({
  rig,
  seatedStyle = "chair",
  outfitColor,
  accentColor,
  pantsColor,
  isSaree = false,
  isLungi = false,
  isFrock = false,
}) => {
  if (rig.isSide || rig.isKneel) return null;
  const lapFill = isSaree ? outfitColor : pantsColor;

  if (seatedStyle === "mat") {
    if (isSaree || isLungi) {
      return (
        <g>
          {/* Tucked cross-legged / folded-lap saree or lungi silhouette (y = 84..124) */}
          <path
            d="M -34 84 Q 0 80 34 84 C 52 94, 56 111, 46 119 Q 0 123 -46 119 C -56 111, -52 94, -34 84 Z"
            fill={lapFill}
            stroke={OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path
            d="M -40 105 Q -18 99 -3 113 M 40 105 Q 18 99 3 113"
            fill="none"
            stroke="rgba(15, 23, 42, 0.28)"
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <path
            d="M -41 114 Q 0 119 41 114"
            fill="none"
            stroke={accentColor}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
        </g>
      );
    }

    return (
      <g>
        {/* Hip bridge */}
        <path
          d="M -32 84 L 32 84 L 36 108 Q 0 112 -36 108 Z"
          fill={isFrock ? outfitColor : pantsColor}
          stroke={OUTLINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        {/* Tucked cross-legged knees/shins stopping cleanly at y <= 124 */}
        <path
          d="M -30 88 C -48 94, -52 110, -38 118 L -4 121 C 4 121, 5 111, -5 109 L -26 105 Z"
          fill={pantsColor}
          stroke={OUTLINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <path
          d="M 30 88 C 48 94, 52 110, 38 118 L 4 121 C -4 121, -5 111, 5 109 L 26 105 Z"
          fill={pantsColor}
          stroke={OUTLINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        {isFrock && (
          <g>
            <path
              d="M -34 83 L 34 83 L 42 108 Q 0 113 -42 108 Z"
              fill={outfitColor}
              stroke={OUTLINE}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
            <path
              d="M -38 103 Q 0 108 38 103"
              fill="none"
              stroke={accentColor}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    );
  }

  // seatedStyle === "chair"
  if (isSaree || isLungi) {
    return (
      <g>
        {/* Two grounded slippers resting at y = 154 */}
        <ellipse
          cx={-17}
          cy={154}
          rx={15}
          ry={6.5}
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <ellipse
          cx={17}
          cy={154}
          rx={15}
          ry={6.5}
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <path
          d="M -23 152 Q -17 149 -11 152 M 11 152 Q 17 149 23 152"
          fill="none"
          stroke="#92400e"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        {/* Folded shins / lower drape dropping cleanly to y = 152 */}
        <path
          d="M -37 112 Q 0 118 37 112 L 33 149 Q 0 154 -33 149 Z"
          fill={lapFill}
          stroke={OUTLINE}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        <path
          d="M -12 119 L -13 146 M 12 119 L 13 146"
          fill="none"
          stroke="rgba(15, 23, 42, 0.2)"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <path
          d="M -33 144 Q 0 149 33 144"
          fill="none"
          stroke={accentColor}
          strokeWidth={3.8}
          strokeLinecap="round"
        />
        {/* Bent seated knees / lap (y = 84..122) */}
        <path
          d="M -35 84 Q 0 80 35 84 C 45 93, 47 112, 38 119 Q 20 123 0 119 Q -20 123 -38 119 C -47 112, -45 93, -35 84 Z"
          fill={lapFill}
          stroke={OUTLINE}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        <path
          d="M -22 92 C -24 104, -22 113, -16 117 M 22 92 C 24 104, 22 113, 16 117"
          fill="none"
          stroke="rgba(15, 23, 42, 0.22)"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      </g>
    );
  }

  return (
    <g>
      {/* Two grounded shoes resting at y = 154 */}
      <ellipse
        cx={-19}
        cy={154}
        rx={15.5}
        ry={6.8}
        fill="#0f172a"
        stroke={OUTLINE}
        strokeWidth={3}
      />
      <ellipse cx={-21} cy={152.5} rx={6} ry={2} fill="#334155" />
      <ellipse
        cx={19}
        cy={154}
        rx={15.5}
        ry={6.8}
        fill="#0f172a"
        stroke={OUTLINE}
        strokeWidth={3}
      />
      <ellipse cx={17} cy={152.5} rx={6} ry={2} fill="#334155" />

      {/* Folded shins dropping cleanly to y = 152 with trouser cuffs */}
      <rect
        x={-29}
        y={108}
        width={20}
        height={44}
        rx={8}
        fill={pantsColor}
        stroke={OUTLINE}
        strokeWidth={3.6}
      />
      <rect
        x={9}
        y={108}
        width={20}
        height={44}
        rx={8}
        fill={pantsColor}
        stroke={OUTLINE}
        strokeWidth={3.6}
      />
      <line
        x1={-28}
        y1={147}
        x2={-10}
        y2={147}
        stroke="rgba(15, 23, 42, 0.35)"
        strokeWidth={2.2}
      />
      <line
        x1={10}
        y1={147}
        x2={28}
        y2={147}
        stroke="rgba(15, 23, 42, 0.35)"
        strokeWidth={2.2}
      />

      {/* Hip bridge */}
      <path
        d="M -34 84 L 34 84 L 38 110 Q 0 114 -38 110 Z"
        fill={pantsColor}
        stroke={OUTLINE}
        strokeWidth={3.6}
        strokeLinejoin="round"
      />

      {/* Clean bent seated thighs & knees (y = 84..122) */}
      <path
        d="M -33 85 C -41 94, -40 116, -24 121 C -11 124, -6 114, -8 102 L -14 86 Z"
        fill={pantsColor}
        stroke={OUTLINE}
        strokeWidth={3.6}
        strokeLinejoin="round"
      />
      <path
        d="M 33 85 C 41 94, 40 116, 24 121 C 11 124, 6 114, 8 102 L 14 86 Z"
        fill={pantsColor}
        stroke={OUTLINE}
        strokeWidth={3.6}
        strokeLinejoin="round"
      />

      {isFrock && (
        <g>
          <path
            d="M -34 83 L 34 83 L 42 110 Q 0 115 -42 110 Z"
            fill={outfitColor}
            stroke={OUTLINE}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
          <path
            d="M -38 104 Q 0 109 38 104"
            fill="none"
            stroke={accentColor}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
};

const WristPropOverlay: React.FC<{
  rig: CharacterRigTransforms;
  prop?: Project19PropId;
  propHand?: "left" | "right";
  gesture?: CharacterProps["gesture"];
}> = ({ rig, prop = "none", propHand, gesture }) => {
  if (prop === "none") return null;
  const autoLeft =
    gesture === "reachLeft" ||
    gesture === "holdHandLeft" ||
    gesture === "hugLeft";
  const useLeft = propHand ? propHand === "left" : autoLeft;
  const wrist = useLeft ? rig.leftWrist : rig.rightWrist;
  const dx = useLeft ? -8 : 8;
  const dy = prop === "potala" || prop === "carpFish" || prop === "fruitBag" ? 12 : -2;

  return (
    <g transform={`translate(${wrist.x + dx}, ${wrist.y + dy})`}>
      <StoryProp name={prop} scale={0.94} flip={useLeft} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 1. Rahima — Elderly Mother Rahima Begum (65 yrs)
// ---------------------------------------------------------------------------

export interface RahimaProps extends Project19CharacterProps {
  /** White/cream sari ghomta veil draped softly over head (default true) */
  ghomta?: boolean;
  /** Extra folded cotton shawl over shoulders */
  shawlWrapped?: boolean;
}

export const Rahima: React.FC<RahimaProps> = ({
  ghomta = true,
  shawlWrapped = true,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.rahima;
  const appearance = resolveCharacterAppearance("elderWoman", {
    outfit: "saree",
    outfitColor: "#f8fafc",
    outfitAccent: "#94a3b8",
    collarStyle: "borderedSaree",
    shawl: shawlWrapped,
    shawlColor: "#cbd5e1",
    pantsColor: "#e2e8f0",
    skinTone: "#cfa07c",
    skinShadow: "#b88763",
    hairStyle: ghomta ? "ghomta" : "widowBun",
    hairColor: "#cbd5e1",
    glasses: false,
    proportionPreset: "elderStooped",
    ageLook: "elder",
    noseStyle: "pointed",
  });

  const rig = useRigTransforms(rest, effectiveScale, 15, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 15, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={48 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.27)"
        />
      )}

      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />

      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#f8fafc"
            accentColor="#94a3b8"
            pantsColor="#e2e8f0"
            isSaree
          />
        )}
        <g transform={rig.bodyTransform}>
          {/* Subtle woven slate border on sari aanchal */}
          {!rig.isSide && (
            <path
              d={
                seated && seatedStyle === "mat"
                  ? "M -34 -16 C -20 20, 4 72, 22 114"
                  : "M -34 -16 C -20 20, 8 76, 30 122"
              }
              fill="none"
              stroke="#64748b"
              strokeWidth={3.2}
              strokeDasharray="6 4"
            />
          )}
          {/* Extra soft shawl border when shivering */}
          {shawlWrapped && !rig.isSide && (
            <path
              d="M -38 -16 Q 0 10 38 -16"
              fill="none"
              stroke="#94a3b8"
              strokeWidth={4}
              strokeLinecap="round"
            />
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. RahimaYoung — Young Widow Rahima (35 yrs, Scene 2 Flashback)
// ---------------------------------------------------------------------------

export interface RahimaYoungProps extends Project19CharacterProps {
  ghomta?: boolean;
  floralSari?: boolean;
}

export const RahimaYoung: React.FC<RahimaYoungProps> = ({
  ghomta = false,
  floralSari = true,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.rahima_young;
  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#0f766e",
    outfitAccent: "#f59e0b",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#14b8a6",
    bindi: false,
    earrings: false,
    pantsColor: "#115e59",
    skinTone: "#deb08b",
    skinShadow: "#c8956e",
    hairStyle: ghomta ? "ghomta" : "khopa",
    hairColor: "#1e293b",
    ageLook: "adult",
    noseStyle: "button",
  });

  const rig = useRigTransforms(rest, effectiveScale, 28, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 28, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={48 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.27)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#0f766e"
            accentColor="#f59e0b"
            pantsColor="#115e59"
            isSaree
          />
        )}
        <g transform={rig.bodyTransform}>
          {/* Faded floral cotton sari motifs */}
          {floralSari && !rig.isSide && (
            <g opacity={0.75}>
              {[
                { fx: -14, fy: 36 },
                { fx: 16, fy: 58 },
                { fx: -20, fy: 88 },
                { fx: 12, fy: 112 },
              ].map((fl, idx) => (
                <g key={idx} transform={`translate(${fl.fx}, ${fl.fy})`}>
                  <circle cx={0} cy={0} r={4} fill="#fef3c7" />
                  <circle cx={0} cy={0} r={1.8} fill="#d97706" />
                </g>
              ))}
            </g>
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. Rafiq — Eldest Son, Village Market Trader (~40 yrs)
// ---------------------------------------------------------------------------

export interface RafiqProps extends Project19CharacterProps {
  showVest?: boolean;
  /** Scene 2 flashback teenage Rafiq (short dark hair, no mustache/glasses/watch/vest) */
  youngStudent?: boolean;
}

export const Rafiq: React.FC<RafiqProps> = ({
  showVest = true,
  youngStudent = false,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.rafiq;
  const appearance = resolveCharacterAppearance("chubbyUncle", {
    outfit: "kurta",
    outfitColor: "#fef3c7",
    outfitAccent: "#b45309",
    collarStyle: youngStudent ? "buttonShirt" : "embroideredKurta",
    vest: youngStudent ? false : showVest,
    vestColor: "#1e293b",
    pantsColor: "#f8fafc",
    skinTone: "#dba379",
    skinShadow: "#c2895f",
    hairStyle: youngStudent ? "short" : "receding",
    hairColor: youngStudent ? "#0f172a" : "#1e293b",
    mustache: !youngStudent,
    glasses: false,
    watch: !youngStudent,
    proportionPreset: youngStudent ? "standard" : "shortStout",
    ageLook: youngStudent ? "youth" : "middle",
  });

  const rig = useRigTransforms(rest, effectiveScale, 41, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 41, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={53 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#fef3c7"
            accentColor="#b45309"
            pantsColor="#f8fafc"
          />
        )}
        <g transform={rig.bodyTransform}>
          {/* Gold wristwatch highlight & trader breast-pocket pen */}
          {!rig.isSide && !youngStudent && (
            <>
              <rect
                x={14}
                y={12}
                width={4}
                height={14}
                rx={1.5}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={1.6}
              />
              <circle
                cx={rig.rightWrist.x}
                cy={rig.rightWrist.y - 8}
                r={5.5}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={1.8}
              />
            </>
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. Sohel — Middle Son, Dhaka Office Employee (~34 yrs)
// ---------------------------------------------------------------------------

export interface SohelProps extends Project19CharacterProps {
  /** Loosened tie for Scene 4 evening tired Dhaka apartment cut */
  tieLoose?: boolean;
}

export const Sohel: React.FC<SohelProps> = ({
  tieLoose = false,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.sohel;
  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "shirt",
    outfitColor: "#e0f2fe",
    outfitAccent: "#0369a1",
    sleeveColor: "#bae6fd",
    collarStyle: "collarTie",
    belt: true,
    beltColor: "#0f172a",
    watch: true,
    pantsColor: "#1e293b",
    skinTone: "#e4b48f",
    skinShadow: "#cf9b74",
    hairStyle: "sidePart",
    hairColor: "#1e293b",
    proportionPreset: "tallLanky",
  });

  const rig = useRigTransforms(rest, effectiveScale, 52, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 52, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={47 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.27)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#e0f2fe"
            accentColor="#0369a1"
            pantsColor="#1e293b"
          />
        )}
        <g transform={rig.bodyTransform}>
          {/* Crisp silver wristwatch + optional loosened tie slant */}
          {!rig.isSide && tieLoose && (
            <path
              d="M 2 -12 L 10 30 L 4 42 L -2 30 Z"
              fill="#0369a1"
              stroke={OUTLINE}
              strokeWidth={2.4}
            />
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. Rubel — Youngest Son, Rural Farmer (~28 yrs)
// ---------------------------------------------------------------------------

export interface RubelProps extends Project19CharacterProps {
  /** Red-and-white checkered gamcha draped around neck/shoulder */
  neckGamcha?: boolean;
  /** Sweat patches on faded shirt after half-day field work (Scene 6) */
  sweaty?: boolean;
  /** Mud splatters along lower lungi hem */
  mudHem?: boolean;
}

export const Rubel: React.FC<RubelProps> = ({
  neckGamcha = true,
  sweaty = false,
  mudHem = true,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.rubel;
  const appearance = resolveCharacterAppearance("ruralFarmer", {
    outfit: "lungiKurta",
    outfitColor: "#94a3b8",
    outfitAccent: "#475569",
    collarStyle: "buttonShirt",
    hat: "none",
    pantsColor: "#1e3a8a",
    skinTone: "#c98b60",
    skinShadow: "#b07249",
    hairStyle: "short",
    hairColor: "#0f172a",
    beard: "stubble",
    faceShape: "oval",
    bodyBuild: "regular",
    noseStyle: "broad",
  });

  const rig = useRigTransforms(rest, effectiveScale, 66, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 66, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={49 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.27)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#94a3b8"
            accentColor="#f8fafc"
            pantsColor="#1e3a8a"
            isLungi
          />
        )}
        {/* Mud splatters on lower lungi hem */}
        {mudHem && !rig.isKneel && !seated && !rig.isSide && (
          <g fill="#78350f" opacity={0.72}>
            <ellipse cx={-26} cy={156} rx={12} ry={5} />
            <ellipse cx={16} cy={158} rx={14} ry={5.5} />
            <circle cx={-6} cy={151} r={3.5} />
          </g>
        )}
        <g transform={rig.bodyTransform}>
          {/* Sweat patches in Scene 6 */}
          {sweaty && !rig.isSide && (
            <g fill="#64748b" opacity={0.45}>
              <ellipse cx={-22} cy={4} rx={8} ry={12} />
              <ellipse cx={22} cy={4} rx={8} ry={12} />
            </g>
          )}
          {/* Checkered red-white neck gamcha */}
          {neckGamcha &&
            (rig.isSide ? (
              <path
                d="M -16 -20 L 4 -20 L 10 42 L -12 44 Z"
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
            ) : (
              <g>
                <path
                  d="M -34 -20 C -26 -14, -18 12, -20 46 L -37 44 C -41 16, -40 -8, -34 -20 Z"
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={2.8}
                />
                {[-10, 4, 18, 32].map((gy) => (
                  <line
                    key={gy}
                    x1={-36}
                    y1={gy}
                    x2={-21}
                    y2={gy + 2}
                    stroke="#fef2f2"
                    strokeWidth={2.3}
                    opacity={0.85}
                  />
                ))}
              </g>
            ))}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. ChildRubel — 8-Year-Old Rubel (Scene 2 Flashback)
// ---------------------------------------------------------------------------

export interface ChildRubelProps extends Project19CharacterProps {
  /** Rosy fever cheeks for sick Scene 2 night beat */
  feverFlush?: boolean;
  /** Folded damp cotton compress resting on forehead */
  foreheadCompress?: boolean;
}

export const ChildRubel: React.FC<ChildRubelProps> = ({
  feverFlush = false,
  foreheadCompress = false,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.child_rubel;
  const appearance = resolveCharacterAppearance("schoolStudent", {
    outfit: "shirt",
    outfitColor: "#38bdf8",
    outfitAccent: "#0284c7",
    sleeveColor: "#0ea5e9",
    collarStyle: "buttonShirt",
    badge: false,
    belt: false,
    schoolBackpack: false,
    pantsColor: "#334155",
    skinTone: "#e4b48f",
    skinShadow: "#c9926b",
    hairStyle: "child",
    hairColor: "#0f172a",
    proportionPreset: "childCompact",
    ageLook: "child",
    cheekBlush: feverFlush,
  });

  const rig = useRigTransforms(rest, effectiveScale, 8, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 8, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={44 * effectiveScale}
          ry={10 * effectiveScale}
          fill="rgba(2, 6, 23, 0.24)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#38bdf8"
            accentColor="#0284c7"
            pantsColor="#334155"
          />
        )}
        <g transform={rig.bodyTransform}>
          {foreheadCompress && (
            <g transform={rig.headTransform}>
              <g transform="translate(0, -24)">
                <StoryProp name="wetCloth" scale={1.1} />
              </g>
            </g>
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. Sumi — Rafiq's Wife (~35 yrs)
// ---------------------------------------------------------------------------

export interface SumiProps extends Project19CharacterProps {
  bangles?: boolean;
}

export const Sumi: React.FC<SumiProps> = ({
  bangles = true,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.sumi;
  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#be123c",
    outfitAccent: "#fbbf24",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#e11d48",
    bindi: true,
    earrings: true,
    pantsColor: "#9f1239",
    skinTone: "#e2b28d",
    skinShadow: "#ca956d",
    hairStyle: "khopa",
    hairColor: "#0f172a",
    eyelashes: true,
  });

  const rig = useRigTransforms(rest, effectiveScale, 37, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 37, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={48 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.26)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#be123c"
            accentColor="#fbbf24"
            pantsColor="#9f1239"
            isSaree
          />
        )}
        <g transform={rig.bodyTransform}>
          {/* Crisp gold & red bangles on wrists */}
          {bangles && !rig.isSide && (
            <g>
              <circle cx={rig.leftWrist.x} cy={rig.leftWrist.y - 8} r={8.5} fill="none" stroke="#fbbf24" strokeWidth={3.8} />
              <circle cx={rig.rightWrist.x} cy={rig.rightWrist.y - 8} r={8.5} fill="none" stroke="#fbbf24" strokeWidth={3.8} />
            </g>
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. Mitu — Sohel's Dhaka Wife (~30 yrs)
// ---------------------------------------------------------------------------

export interface MituProps extends Project19CharacterProps {
  /** Switch between urban Dhaka salwar-kameez (default) and modern saree */
  modernSaree?: boolean;
}

export const Mitu: React.FC<MituProps> = ({
  modernSaree = false,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.mitu;
  const appearance = resolveCharacterAppearance("villageGirl", {
    outfit: modernSaree ? "saree" : "salwarKurta",
    outfitColor: "#7e22ce",
    outfitAccent: "#f59e0b",
    pantsColor: modernSaree ? "#6b21a8" : "#f8fafc",
    skinTone: "#e6b896",
    skinShadow: "#cf9c77",
    hairStyle: "sidePart",
    hairColor: "#1e293b",
    proportionPreset: "petiteYouth",
    eyelashes: true,
    kajal: true,
    bindi: true,
    earrings: true,
    watch: true,
  });

  const rig = useRigTransforms(rest, effectiveScale, 59, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 59, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={46 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.26)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#7e22ce"
            accentColor="#f59e0b"
            pantsColor={modernSaree ? "#6b21a8" : "#f8fafc"}
            isSaree={modernSaree}
          />
        )}
        <g transform={rig.bodyTransform}>
          {/* Chiffon urban dupatta / ornah drape */}
          {!modernSaree && !rig.isSide && (
            <path
              d="M -32 -18 Q 0 18 32 -18 L 28 -4 Q 0 32 -28 -4 Z"
              fill="#c084fc"
              stroke={OUTLINE}
              strokeWidth={2.6}
              opacity={0.92}
            />
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. Rupa — Rubel's Wife (26 yrs)
// ---------------------------------------------------------------------------

export interface RupaProps extends Project19CharacterProps {
  ghomta?: boolean;
  bangles?: boolean;
}

export const Rupa: React.FC<RupaProps> = ({
  ghomta = false,
  bangles = true,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.rupa;
  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#d97706",
    outfitAccent: "#78350f",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#f59e0b",
    bindi: true,
    earrings: false,
    pantsColor: "#b45309",
    skinTone: "#dca278",
    skinShadow: "#c4885e",
    hairStyle: ghomta ? "ghomta" : "beni",
    hairColor: "#0f172a",
    proportionPreset: "petiteYouth",
    eyelashes: true,
  });

  const rig = useRigTransforms(rest, effectiveScale, 73, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 73, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={46 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.26)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#d97706"
            accentColor="#78350f"
            pantsColor="#b45309"
            isSaree
          />
        )}
        <g transform={rig.bodyTransform}>
          {bangles && !rig.isSide && (
            <g>
              <circle cx={rig.leftWrist.x} cy={rig.leftWrist.y - 8} r={8} fill="none" stroke="#dc2626" strokeWidth={3.2} />
              <circle cx={rig.rightWrist.x} cy={rig.rightWrist.y - 8} r={8} fill="none" stroke="#dc2626" strokeWidth={3.2} />
            </g>
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 10. Mili — Rubel & Rupa's 6-Year-Old Daughter
// ---------------------------------------------------------------------------

export interface MiliProps extends Project19CharacterProps {
  /** Cute red hair ribbon bow (worn in Scene 9 / optional in Scene 6) */
  hairRibbon?: boolean;
  ribbonColor?: string;
}

export const Mili: React.FC<MiliProps> = ({
  hairRibbon = false,
  ribbonColor = "#ef4444",
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.mili;
  const appearance = resolveCharacterAppearance("villageGirl", {
    outfit: "salwarKurta",
    outfitColor: "#f43f5e",
    outfitAccent: "#fde047",
    pantsColor: "#fef3c7",
    skinTone: "#e4b48f",
    skinShadow: "#cc9670",
    hairStyle: "beni",
    hairColor: "#0f172a",
    proportionPreset: "childCompact",
    ageLook: "child",
    eyelashes: true,
    bindi: false,
    earrings: false,
    cheekBlush: true,
  });

  const rig = useRigTransforms(rest, effectiveScale, 21, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 21, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={42 * effectiveScale}
          ry={10 * effectiveScale}
          fill="rgba(2, 6, 23, 0.24)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#f43f5e"
            accentColor="#fde047"
            pantsColor="#fef3c7"
            isFrock
          />
        )}
        <g transform={rig.bodyTransform}>
          {/* Cute flared frock skirt accent (standing) */}
          {!rig.isSide && !rig.isKneel && !seated && (
            <path
              d="M -38 82 L 38 82 L 48 124 Q 0 132 -48 124 Z"
              fill="#f43f5e"
              stroke={OUTLINE}
              strokeWidth={3.6}
            />
          )}
          {!rig.isSide && !rig.isKneel && !seated && (
            <path
              d="M -44 114 Q 0 122 44 114"
              fill="none"
              stroke="#fde047"
              strokeWidth={4}
            />
          )}
          {/* Head-synced cute red hair ribbon bow */}
          {hairRibbon && (
            <g transform={rig.headTransform}>
              <g transform="translate(-28, -42) rotate(-18)">
                <polygon
                  points="-12,-8 0,0 -12,8"
                  fill={ribbonColor}
                  stroke={OUTLINE}
                  strokeWidth={2.4}
                />
                <polygon
                  points="12,-8 0,0 12,8"
                  fill={ribbonColor}
                  stroke={OUTLINE}
                  strokeWidth={2.4}
                />
                <circle
                  cx={0}
                  cy={0}
                  r={4}
                  fill="#fef08a"
                  stroke={OUTLINE}
                  strokeWidth={2}
                />
              </g>
            </g>
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 11. Mashi — Friendly Neighbor Mita Di (~42 yrs)
// ---------------------------------------------------------------------------

export interface MashiProps extends Project19CharacterProps {
  ghomta?: boolean;
}

export const Mashi: React.FC<MashiProps> = ({
  ghomta = false,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.mashi;
  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#15803d",
    outfitAccent: "#fde047",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#22c55e",
    bindi: true,
    earrings: true,
    pantsColor: "#166534",
    skinTone: "#dba379",
    skinShadow: "#c1875d",
    hairStyle: ghomta ? "ghomta" : "khopa",
    hairColor: "#1e293b",
    ageLook: "middle",
  });

  const rig = useRigTransforms(rest, effectiveScale, 49, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 49, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={48 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.26)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#15803d"
            accentColor="#fde047"
            pantsColor="#166534"
            isSaree
          />
        )}
        <g transform={rig.bodyTransform}>
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 12. Murubbi — Village Elder Arun Chacha (~68 yrs, Scene 3)
// ---------------------------------------------------------------------------

export interface MurubbiProps extends Project19CharacterProps {
  shawl?: boolean;
}

export const Murubbi: React.FC<MurubbiProps> = ({
  shawl = true,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.murubbi;
  const appearance = resolveCharacterAppearance("beardedElder", {
    outfit: "kurta",
    outfitColor: "#f8fafc",
    outfitAccent: "#94a3b8",
    collarStyle: "embroideredKurta",
    shawl,
    shawlColor: "#92400e",
    hat: "tupi",
    hatColor: "#f8fafc",
    pantsColor: "#e2e8f0",
    skinTone: "#d29970",
    skinShadow: "#b97f56",
    hairStyle: "receding",
    hairColor: "#e2e8f0",
    mustache: true,
    beard: "longWhite",
    glasses: true,
    glassesStyle: "round",
    proportionPreset: "elderStooped",
    ageLook: "elder",
  });

  const rig = useRigTransforms(rest, effectiveScale, 81, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 81, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#f8fafc"
            accentColor="#94a3b8"
            pantsColor="#e2e8f0"
          />
        )}
        <g transform={rig.bodyTransform}>
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 13. Doctor — Village Dispensary Doctor (~45 yrs, Scene 7)
// ---------------------------------------------------------------------------

export interface DoctorProps extends Project19CharacterProps {
  stethoscope?: boolean;
}

export const Doctor: React.FC<DoctorProps> = ({
  stethoscope = true,
  seated = false,
  seatedStyle = "chair",
  prop = "none",
  propHand,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.doctor;
  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "shirt",
    outfitColor: "#f8fafc",
    outfitAccent: "#0284c7",
    sleeveColor: "#f1f5f9",
    collarStyle: "collarTie",
    vest: false,
    belt: true,
    beltColor: "#1e293b",
    pantsColor: "#334155",
    skinTone: "#e2b28d",
    skinShadow: "#c8956e",
    hairStyle: "sidePart",
    hairColor: "#334155",
    glasses: true,
    glassesStyle: "rect",
    mustache: true,
    watch: true,
    ageLook: "middle",
  });

  const rig = useRigTransforms(rest, effectiveScale, 92, appearance);
  const showShadow = (rest.showShadow ?? !seated) && !rig.isKneel;
  const rigProps = forwardRigProps(rest, effectiveScale, 92, appearance);

  return (
    <g>
      {showShadow && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}
      <ClippedCharacterRig
        rigProps={rigProps}
        seated={seated}
        rig={rig}
        x={rest.x ?? 0}
        y={rest.y ?? 0}
        effectiveScale={effectiveScale}
      />
      <g transform={rig.rootTransform}>
        {seated && (
          <SeatedLapOverlay
            rig={rig}
            seatedStyle={seatedStyle}
            outfitColor="#f8fafc"
            accentColor="#0284c7"
            pantsColor="#334155"
          />
        )}
        <g transform={rig.bodyTransform}>
          {/* Layered stethoscope draped around neck */}
          {stethoscope && !rig.isSide && (
            <g>
              <path
                d="M -18 -20 C -26 4, -18 28, 0 32 C 18 28, 26 4, 18 -20"
                fill="none"
                stroke="#0f172a"
                strokeWidth={5.2}
                strokeLinecap="round"
              />
              <path
                d="M 0 32 L 0 48"
                stroke="#0f172a"
                strokeWidth={4.2}
                strokeLinecap="round"
              />
              <circle
                cx={0}
                cy={52}
                r={7}
                fill="#cbd5e1"
                stroke={OUTLINE}
                strokeWidth={2.6}
              />
            </g>
          )}
          <WristPropOverlay
            rig={rig}
            prop={prop}
            propHand={propHand}
            gesture={rest.gesture}
          />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 14. Custom Rural Courtyard Animals (Scene 2 / Scene 8)
// ---------------------------------------------------------------------------

export interface CourtyardDuckProps {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  pecking?: boolean;
  waddlePhase?: number;
  flapping?: boolean;
  showShadow?: boolean;
}

/**
 * Cute cel-shaded Bangladeshi white/cream village duck anchored at feet (local y = 0).
 */
export const CourtyardDuck: React.FC<CourtyardDuckProps> = ({
  x,
  y,
  scale = 1,
  flip = false,
  pecking = false,
  waddlePhase = 0,
  flapping = false,
  showShadow = true,
}) => {
  const frame = useCurrentFrame();
  const dir = flip ? -1 : 1;
  const waddle = Math.sin(waddlePhase) * 4;
  const peckRot = pecking ? 24 + Math.abs(Math.sin(frame * 0.48)) * 18 : 0;
  const wingFlap = flapping ? Math.sin(frame * 0.7) * 26 : Math.sin(frame * 0.12) * 3;

  return (
    <g transform={`translate(${x}, ${y}) scale(${dir * scale}, ${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={1} rx={32} ry={7.5} fill="rgba(2, 6, 23, 0.25)" />
      )}
      <g transform={`rotate(${waddle})`}>
        {/* Orange webbed feet */}
        <path d="M -8 -16 L -10 -1 L -2 -1" fill="none" stroke="#f97316" strokeWidth={4.5} strokeLinecap="round" />
        <path d="M 8 -16 L 10 -1 L 18 -1" fill="none" stroke="#f97316" strokeWidth={4.5} strokeLinecap="round" />

        {/* Plump cream/white duck body */}
        <path
          d="M -28 -28 C -30 -44, -8 -48, 12 -42 C 26 -38, 30 -24, 22 -16 C 8 -12, -18 -12, -28 -28 Z"
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        {/* Folded/flapping wing */}
        <g transform={`translate(-2, -32) rotate(${wingFlap})`}>
          <ellipse cx={-4} cy={4} rx={16} ry={9} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.8} />
        </g>

        {/* Neck & Head */}
        <g transform={`translate(18, -36) rotate(${peckRot})`}>
          <path
            d="M -6 4 C -6 -12, -2 -24, 4 -28 C 12 -32, 20 -26, 18 -18 C 16 -10, 8 -4, 6 4 Z"
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Orange bill */}
          <path
            d="M 16 -23 L 31 -20 L 30 -15 L 15 -16 Z"
            fill="#f97316"
            stroke={OUTLINE}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <circle cx={11} cy={-23} r={2.3} fill={OUTLINE} />
        </g>
      </g>
    </g>
  );
};

export interface VillageSparrowProps {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  hopping?: boolean;
  pecking?: boolean;
  showShadow?: boolean;
}

/**
 * Tiny cel-shaded village sparrow (চড়ুই পাখি) anchored at feet (local y = 0).
 */
export const VillageSparrow: React.FC<VillageSparrowProps> = ({
  x,
  y,
  scale = 1,
  flip = false,
  hopping = false,
  pecking = false,
  showShadow = true,
}) => {
  const frame = useCurrentFrame();
  const dir = flip ? -1 : 1;
  const hopY = hopping ? -Math.abs(Math.sin(frame * 0.36)) * 10 : 0;
  const peck = pecking ? 22 * Math.abs(Math.sin(frame * 0.45)) : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${dir * scale}, ${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={1} rx={14} ry={4} fill="rgba(2, 6, 23, 0.24)" />
      )}
      <g transform={`translate(0, ${hopY}) rotate(${peck})`}>
        <line x1={-3} y1={-8} x2={-3} y2={0} stroke={OUTLINE} strokeWidth={2.2} />
        <line x1={4} y1={-8} x2={4} y2={0} stroke={OUTLINE} strokeWidth={2.2} />
        <path d="M -14 -14 L -24 -20 L -12 -10 Z" fill="#78350f" stroke={OUTLINE} strokeWidth={2} />
        <ellipse cx={0} cy={-14} rx={13} ry={9} fill="#a16207" stroke={OUTLINE} strokeWidth={2.6} />
        <ellipse cx={2} cy={-12} rx={7} ry={5} fill="#fef3c7" />
        <circle cx={9} cy={-21} r={6.5} fill="#78350f" stroke={OUTLINE} strokeWidth={2.4} />
        <polygon points="15,-22 22,-20 15,-18" fill="#f59e0b" stroke={OUTLINE} strokeWidth={1.6} />
        <circle cx={11} cy={-22} r={1.6} fill={OUTLINE} />
      </g>
    </g>
  );
};
