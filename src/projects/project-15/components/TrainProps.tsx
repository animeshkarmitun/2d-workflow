import React from "react";
import { useCurrentFrame } from "remotion";

const OUTLINE = "#0f172a";

export interface PropBaseProps {
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  showShadow?: boolean;
}

// ---------------------------------------------------------------------------
// 1. ClayDollProp — Painted Bengal Terracotta Folk Doll (optional chip)
// ---------------------------------------------------------------------------

export interface ClayDollPropProps extends PropBaseProps {
  chipped?: boolean;
}

export const ClayDollProp: React.FC<ClayDollPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  showShadow = false,
  chipped = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={28} rx={20} ry={5.5} fill="rgba(2, 6, 23, 0.32)" />
    )}
    {/* Flared painted terracotta skirt/body */}
    <path
      d={
        chipped
          ? "M -13 -6 L 13 -6 L 18 16 L 10 21 L 12 26 L -19 26 Z"
          : "M -13 -6 L 13 -6 L 19 26 L -19 26 Z"
      }
      fill="#dc2626"
      stroke={OUTLINE}
      strokeWidth={3.4}
      strokeLinejoin="round"
    />
    {/* Chipped raw clay edge & hairline crack for Scenes 6-7 */}
    {chipped && (
      <g>
        <path
          d="M 10 15 L 18 16 L 10 21 L 12 26 L 6 22 Z"
          fill="#d97706"
          stroke={OUTLINE}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path
          d="M 4 8 L 9 14 L 5 19"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </g>
    )}
    {/* Folk yellow/white motifs on skirt */}
    <path
      d="M -11 6 Q 0 12 11 6"
      fill="none"
      stroke="#facc15"
      strokeWidth={3}
      strokeLinecap="round"
    />
    <path
      d="M -14 17 Q -4 14 0 18 Q 5 14 10 17"
      fill="none"
      stroke="#fef3c7"
      strokeWidth={2.2}
      strokeLinecap="round"
    />
    <circle cx={0} cy={1} r={2.8} fill="#facc15" />

    {/* Little terracotta arms */}
    <path
      d="M -12 -4 Q -20 4 -15 11"
      fill="none"
      stroke="#d97706"
      strokeWidth={5.5}
      strokeLinecap="round"
    />
    <path
      d="M -12 -4 Q -20 4 -15 11"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <path
      d="M 12 -4 Q 20 4 15 11"
      fill="none"
      stroke="#d97706"
      strokeWidth={5.5}
      strokeLinecap="round"
    />
    <path
      d="M 12 -4 Q 20 4 15 11"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={2}
      strokeLinecap="round"
    />

    {/* Yellow shawl band across shoulders */}
    <path
      d="M -13 -6 Q 0 -1 13 -6 L 11 -11 L -11 -11 Z"
      fill="#fbbf24"
      stroke={OUTLINE}
      strokeWidth={2.2}
      strokeLinejoin="round"
    />

    {/* Round clay head with traditional painted crown/bun */}
    <circle
      cx={0}
      cy={-26}
      r={6.5}
      fill="#0f172a"
      stroke={OUTLINE}
      strokeWidth={2.4}
    />
    <circle
      cx={0}
      cy={-18}
      r={11.5}
      fill="#f59e0b"
      stroke={OUTLINE}
      strokeWidth={3.4}
    />
    {/* Folk hair parting */}
    <path
      d="M -10 -22 Q 0 -30 10 -22"
      fill="#0f172a"
      stroke={OUTLINE}
      strokeWidth={2}
    />
    {/* Expressive painted kajal eyes & red bindi */}
    <circle cx={-4} cy={-17} r={1.8} fill={OUTLINE} />
    <circle cx={4} cy={-17} r={1.8} fill={OUTLINE} />
    <circle cx={0} cy={-21} r={1.6} fill="#dc2626" />
    <path
      d="M -3 -12 Q 0 -10 3 -12"
      fill="none"
      stroke="#991b1b"
      strokeWidth={1.6}
      strokeLinecap="round"
    />
  </g>
);

// ---------------------------------------------------------------------------
// 2. ShokherHariProp — Painted North Bengal Terracotta Shokher Hari
// ---------------------------------------------------------------------------

export const ShokherHariProp: React.FC<PropBaseProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  showShadow = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={26} rx={24} ry={6.5} fill="rgba(2, 6, 23, 0.32)" />
    )}
    {/* Terracotta bulbous pot body */}
    <ellipse
      cx={0}
      cy={5}
      rx={24}
      ry={20}
      fill="#b45309"
      stroke={OUTLINE}
      strokeWidth={3.6}
    />
    {/* Lower crimson painted band */}
    <path
      d="M -22 9 Q 0 18 22 9 Q 19 22 0 24 Q -19 22 -22 9 Z"
      fill="#dc2626"
      opacity={0.9}
    />
    {/* Folk yellow-white diamond & lotus motif band */}
    <path
      d="M -23 2 Q 0 10 23 2"
      fill="none"
      stroke="#facc15"
      strokeWidth={3.2}
    />
    <path
      d="M -18 -5 L -11 2 L -4 -5 L 3 2 L 10 -5 L 17 2"
      fill="none"
      stroke="#fef3c7"
      strokeWidth={2.2}
      strokeLinejoin="round"
    />
    {/* Green folk dots */}
    {[-14, 0, 14].map((dx) => (
      <circle key={dx} cx={dx} cy={13} r={2.4} fill="#22c55e" />
    ))}
    {/* Flared rim & neck */}
    <path
      d="M -13 -13 L -17 -21 L 17 -21 L 13 -13 Z"
      fill="#dc2626"
      stroke={OUTLINE}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
    <ellipse
      cx={0}
      cy={-21}
      rx={17}
      ry={4.5}
      fill="#7c2d12"
      stroke={OUTLINE}
      strokeWidth={2.8}
    />
    {/* Gloss highlight */}
    <path
      d="M -15 -3 Q -12 5 -8 8"
      fill="none"
      stroke="#fde68a"
      strokeWidth={2.2}
      strokeLinecap="round"
      opacity={0.55}
    />
  </g>
);

// ---------------------------------------------------------------------------
// 3. BambooShajiBasket — Woven Bamboo Basket with Nakshi Hari & Clay Dolls
// ---------------------------------------------------------------------------

export const BambooShajiBasket: React.FC<PropBaseProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  showShadow = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={16} rx={58} ry={11} fill="rgba(2, 6, 23, 0.34)" />
    )}
    {/* Nestled pottery & dolls rising out of the shaji */}
    <ShokherHariProp x={-26} y={-20} scale={0.76} rotation={-6} />
    <ShokherHariProp x={22} y={-22} scale={0.78} rotation={5} />
    <ClayDollProp x={-4} y={-28} scale={0.82} rotation={-4} />
    <ClayDollProp x={38} y={-18} scale={0.7} rotation={8} />
    <ClayDollProp x={-40} y={-15} scale={0.68} rotation={-10} />

    {/* Shallow woven bamboo tray/basket */}
    <path
      d="M -62 -10 L 62 -10 L 46 14 Q 0 20 -46 14 Z"
      fill="#d97706"
      stroke={OUTLINE}
      strokeWidth={3.8}
      strokeLinejoin="round"
    />
    {/* Cane weave diagonal cross-hatch */}
    <path
      d="M -46 -8 L -34 12 M -26 -8 L -14 14 M -6 -8 L 6 14 M 14 -8 L 26 14 M 34 -8 L 46 12"
      stroke="#78350f"
      strokeWidth={2}
      opacity={0.7}
    />
    <path
      d="M -32 -8 L -44 12 M -12 -8 L -24 14 M 8 -8 L -4 14 M 28 -8 L 16 14 M 48 -8 L 36 12"
      stroke="#fef3c7"
      strokeWidth={1.6}
      opacity={0.4}
    />
    {/* Thick braided bamboo top rim */}
    <rect
      x={-65}
      y={-15}
      width={130}
      height={9}
      rx={4.5}
      fill="#f59e0b"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
  </g>
);

// ---------------------------------------------------------------------------
// 4. CrispTenTakaNote — Bangladeshi 10-Taka Note
// ---------------------------------------------------------------------------

export const CrispTenTakaNote: React.FC<PropBaseProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  showShadow = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={18} rx={36} ry={6} fill="rgba(2, 6, 23, 0.25)" />
    )}
    <rect
      x={-38}
      y={-18}
      width={76}
      height={36}
      rx={3}
      fill="#fbcfe8"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    {/* Inner decorative border */}
    <rect
      x={-33}
      y={-13}
      width={66}
      height={26}
      rx={2}
      fill="#fdf2f8"
      stroke="#be185d"
      strokeWidth={1.8}
    />
    {/* Left magenta guilloche band */}
    <rect x={-32} y={-12} width={18} height={24} fill="#db2777" opacity={0.22} />
    {/* Baitul Mukarram / heritage motif engraving */}
    <rect x={-6} y={-6} width={18} height={14} rx={1} fill="#be185d" opacity={0.35} />
    <path
      d="M -6 -6 L 3 -11 L 12 -6"
      fill="#be185d"
      opacity={0.45}
    />
    {/* Denomination "১০" / "10" crisp mark */}
    <circle cx={-23} cy={0} r={7.5} fill="#be185d" />
    <text
      x={-23}
      y={4}
      textAnchor="middle"
      fontSize={10.5}
      fontWeight="bold"
      fill="#ffffff"
      fontFamily="Hind Siliguri, sans-serif"
    >
      ১০
    </text>
    <text
      x={23}
      y={8}
      textAnchor="middle"
      fontSize={9}
      fontWeight="bold"
      fill="#9d174d"
      fontFamily="sans-serif"
    >
      10
    </text>
  </g>
);

// ---------------------------------------------------------------------------
// 5. TeaCupProp — Steaming Ceramic Cup & Saucer
// ---------------------------------------------------------------------------

export interface TeaCupPropProps extends PropBaseProps {
  showSteam?: boolean;
}

export const TeaCupProp: React.FC<TeaCupPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  showShadow = false,
  showSteam = true,
}) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={13} rx={26} ry={6} fill="rgba(2, 6, 23, 0.28)" />
      )}
      {/* Ceramic saucer */}
      <ellipse
        cx={0}
        cy={9}
        rx={24}
        ry={6.5}
        fill="#f8fafc"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      <ellipse cx={0} cy={8} rx={16} ry={3.5} fill="#e2e8f0" />
      {/* Cup handle */}
      <path
        d="M 12 -9 C 22 -9, 22 4, 11 4"
        fill="none"
        stroke="#f8fafc"
        strokeWidth={5.5}
        strokeLinecap="round"
      />
      <path
        d="M 12 -9 C 22 -9, 22 4, 11 4"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      {/* Cup body */}
      <path
        d="M -14 -12 L 14 -12 L 11 6 Q 0 10 -11 6 Z"
        fill="#ffffff"
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      {/* Blue porcelain rim stripe */}
      <line x1={-12} y1={-8} x2={12} y2={-8} stroke="#2563eb" strokeWidth={2} />
      {/* Hot milk tea surface */}
      <ellipse
        cx={0}
        cy={-12}
        rx={14}
        ry={4}
        fill="#b45309"
        stroke={OUTLINE}
        strokeWidth={2.4}
      />
      {showSteam && (
        <g opacity={0.62}>
          {[0, 1].map((i) => {
            const cyc = ((frame + i * 24) % 48) / 48;
            const sy = -18 - cyc * 28;
            const sx = (i === 0 ? -4 : 5) + Math.sin(cyc * Math.PI * 2) * 3.5;
            const op = Math.sin(cyc * Math.PI) * 0.8;
            return (
              <path
                key={i}
                d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx - 4).toFixed(1)} ${(sy - 8).toFixed(1)} ${sx.toFixed(1)} ${(sy - 16).toFixed(1)}`}
                fill="none"
                stroke="#f8fafc"
                strokeWidth={2.6}
                strokeLinecap="round"
                opacity={op.toFixed(2)}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. LeatherDiaryProp — Open Diary Cradling the Clay Doll
// ---------------------------------------------------------------------------

export interface LeatherDiaryPropProps extends PropBaseProps {
  includeDoll?: boolean;
  chippedDoll?: boolean;
}

export const LeatherDiaryProp: React.FC<LeatherDiaryPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  showShadow = false,
  includeDoll = true,
  chippedDoll = true,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={38} rx={92} ry={16} fill="rgba(2, 6, 23, 0.36)" />
    )}
    {/* Leather cover back */}
    <rect
      x={-88}
      y={-34}
      width={176}
      height={74}
      rx={6}
      fill="#5c2d16"
      stroke={OUTLINE}
      strokeWidth={4}
    />
    {/* Left aged cream page */}
    <path
      d="M -80 -29 Q -40 -34 0 -27 L 0 33 Q -40 27 -80 33 Z"
      fill="#fef3c7"
      stroke={OUTLINE}
      strokeWidth={2.8}
      strokeLinejoin="round"
    />
    {/* Right aged cream page */}
    <path
      d="M 0 -27 Q 40 -34 80 -29 L 80 33 Q 40 27 0 33 Z"
      fill="#fde68a"
      stroke={OUTLINE}
      strokeWidth={2.8}
      strokeLinejoin="round"
    />
    {/* Faint ruled ink lines & Bangla handwriting squiggles on left page */}
    {[-16, -6, 4, 14, 22].map((ly, idx) => (
      <g key={ly}>
        <line
          x1={-70}
          y1={ly}
          x2={-10}
          y2={ly}
          stroke="#d97706"
          strokeWidth={1}
          opacity={0.35}
        />
        <path
          d={`M -66 ${ly - 2} Q -48 ${ly - 5} -32 ${ly - 2} T ${idx === 4 ? -40 : -14} ${ly - 2}`}
          fill="none"
          stroke="#334155"
          strokeWidth={1.6}
          opacity={0.68}
        />
      </g>
    ))}
    {/* Right page lines */}
    {[-16, -6, 4, 14].map((ly) => (
      <line
        key={ly}
        x1={10}
        y1={ly}
        x2={70}
        y2={ly}
        stroke="#d97706"
        strokeWidth={1}
        opacity={0.35}
      />
    ))}
    {/* Crimson bookmark ribbon */}
    <path
      d="M 0 28 L -6 50 L 0 44 L 6 50 Z"
      fill="#dc2626"
      stroke={OUTLINE}
      strokeWidth={2}
    />
    {/* Terracotta doll nestled on right open page */}
    {includeDoll && (
      <ClayDollProp
        x={42}
        y={-2}
        scale={0.86}
        rotation={12}
        chipped={chippedDoll}
        showShadow={true}
      />
    )}
  </g>
);

// ---------------------------------------------------------------------------
// 7. PaperbackBookProp — Worn Bengali Paperback Novel
// ---------------------------------------------------------------------------

export const PaperbackBookProp: React.FC<PropBaseProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  showShadow = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={22} rx={26} ry={6} fill="rgba(2, 6, 23, 0.25)" />
    )}
    <rect
      x={-22}
      y={-18}
      width={44}
      height={36}
      rx={3}
      fill="#1e3a8a"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    {/* Pages edge */}
    <path
      d="M 16 -15 L 22 -15 L 22 15 L 16 15 Z"
      fill="#fef3c7"
      stroke={OUTLINE}
      strokeWidth={2}
    />
    {/* Decorative cover band */}
    <rect x={-16} y={-10} width={26} height={12} rx={2} fill="#f59e0b" />
    <line x1={-13} y1={-4} x2={7} y2={-4} stroke={OUTLINE} strokeWidth={2} />
    <line x1={-16} y1={-18} x2={-16} y2={18} stroke={OUTLINE} strokeWidth={2.2} />
  </g>
);

// ---------------------------------------------------------------------------
// 8. BadamBasketProp — Street-Vendor Basket of Roasted Peanuts & Jhalmuri
// ---------------------------------------------------------------------------

export const BadamBasketProp: React.FC<PropBaseProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  showShadow = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={26} rx={36} ry={8} fill="rgba(2, 6, 23, 0.3)" />
    )}
    {/* Roasted peanut mound */}
    <ellipse
      cx={-10}
      cy={-6}
      rx={22}
      ry={12}
      fill="#d97706"
      stroke={OUTLINE}
      strokeWidth={2.8}
    />
    {/* Chanachur metal tin */}
    <rect
      x={8}
      y={-22}
      width={20}
      height={24}
      rx={3}
      fill="#dc2626"
      stroke={OUTLINE}
      strokeWidth={2.6}
    />
    <rect x={11} y={-15} width={14} height={7} fill="#facc15" />
    {/* Paper thonga cones */}
    <polygon
      points="-28,-8 -18,-26 -10,-8"
      fill="#f8fafc"
      stroke={OUTLINE}
      strokeWidth={2.2}
    />
    {/* Woven basket body */}
    <path
      d="M -38 -6 L 38 -6 L 28 22 Q 0 27 -28 22 Z"
      fill="#92400e"
      stroke={OUTLINE}
      strokeWidth={3.5}
      strokeLinejoin="round"
    />
    <path
      d="M -26 -4 L -18 20 M -8 -4 L 0 22 M 10 -4 L 18 20 M 26 -4 L 28 14"
      stroke="#451a03"
      strokeWidth={2.2}
    />
    <rect
      x={-41}
      y={-10}
      width={82}
      height={7}
      rx={3.5}
      fill="#b45309"
      stroke={OUTLINE}
      strokeWidth={2.8}
    />
  </g>
);

// ---------------------------------------------------------------------------
// 9. HurricaneLanternProp — Glowing Rural Railway Hurricane Lantern
// ---------------------------------------------------------------------------

export interface HurricaneLanternPropProps extends PropBaseProps {
  glowOpacity?: number;
}

export const HurricaneLanternProp: React.FC<HurricaneLanternPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  showShadow = false,
  glowOpacity = 0.72,
}) => {
  const frame = useCurrentFrame();
  const flicker = 0.88 + Math.sin(frame * 0.35) * 0.08 + Math.cos(frame * 0.7) * 0.04;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* 0px ambient halo glow */}
      {glowOpacity > 0 && (
        <>
          <circle
            cx={0}
            cy={4}
            r={76}
            fill="#fbbf24"
            opacity={glowOpacity * 0.14 * flicker}
          />
          <circle
            cx={0}
            cy={4}
            r={38}
            fill="#fde047"
            opacity={glowOpacity * 0.28 * flicker}
          />
        </>
      )}
      {showShadow && (
        <ellipse cx={0} cy={32} rx={18} ry={5} fill="rgba(2, 6, 23, 0.32)" />
      )}
      {/* Handle ring */}
      <path
        d="M -11 -26 Q 0 -42 11 -26"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      {/* Top chimney cap */}
      <path
        d="M -12 -22 L 12 -22 L 8 -30 L -8 -30 Z"
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Glass globe */}
      <ellipse
        cx={0}
        cy={2}
        rx={14}
        ry={19}
        fill="#fef08a"
        stroke={OUTLINE}
        strokeWidth={3}
      />
      {/* Inner flickering flame */}
      <path
        d="M 0 -7 Q -5 3 0 10 Q 5 3 0 -7 Z"
        fill="#f97316"
        opacity={flicker}
      />
      <path
        d="M 0 -2 Q -2.5 4 0 8 Q 2.5 4 0 -2 Z"
        fill="#ffffff"
        opacity={flicker}
      />
      {/* Side guard rods */}
      <path
        d="M -15 -20 Q -20 4 -15 20 M 15 -20 Q 20 4 15 20"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={2.6}
      />
      {/* Oil base tank */}
      <path
        d="M -15 18 L 15 18 L 18 29 L -18 29 Z"
        fill="#92400e"
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 10. GuardGreenFlagProp — Railway Guard Green Signal Flag
// ---------------------------------------------------------------------------

export interface GuardGreenFlagPropProps extends PropBaseProps {
  flutter?: boolean;
}

export const GuardGreenFlagProp: React.FC<GuardGreenFlagPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  flutter = true,
}) => {
  const frame = useCurrentFrame();
  const wave = flutter ? Math.sin(frame * 0.35) * 4 : 0;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Wooden stick */}
      <rect
        x={-2.5}
        y={-42}
        width={5}
        height={76}
        rx={2.5}
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={2.8}
      />
      {/* Emerald green flag cloth */}
      <path
        d={`M 2 -40 Q 20 ${-44 + wave} 38 ${-38 - wave} L 36 ${-12 - wave} Q 18 ${-16 + wave} 2 -12 Z`}
        fill="#16a34a"
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      <path
        d={`M 6 -34 Q 20 ${-36 + wave} 32 ${-32 - wave}`}
        fill="none"
        stroke="#86efac"
        strokeWidth={2}
        opacity={0.5}
      />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 11. HandWithNoteOrDoll — Close-Up Articulated Hand Holding Note or Doll
// ---------------------------------------------------------------------------

export interface HandWithNoteOrDollProps extends PropBaseProps {
  mode: "note" | "doll" | "reaching";
  skinTone?: string;
  skinShadow?: string;
  cuffColor?: string;
  chippedDoll?: boolean;
}

export const HandWithNoteOrDoll: React.FC<HandWithNoteOrDollProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  mode,
  skinTone = "#dca278",
  skinShadow = "#c98b60",
  cuffColor = "#0f766e",
  chippedDoll = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    {/* Wrist & sleeve cuff */}
    <rect
      x={-68}
      y={-18}
      width={36}
      height={38}
      rx={6}
      fill={cuffColor}
      stroke={OUTLINE}
      strokeWidth={4}
    />
    <rect
      x={-36}
      y={-13}
      width={26}
      height={28}
      rx={5}
      fill={skinTone}
      stroke={OUTLINE}
      strokeWidth={3.6}
    />
    {/* Palm base */}
    <path
      d="M -14 -14 C 6 -16, 26 -10, 32 4 C 28 18, 6 22, -14 14 Z"
      fill={skinTone}
      stroke={OUTLINE}
      strokeWidth={3.8}
    />

    {mode === "note" && (
      <CrispTenTakaNote x={34} y={-2} scale={1.15} rotation={-8} />
    )}
    {mode === "doll" && (
      <ClayDollProp
        x={28}
        y={-12}
        scale={1.1}
        rotation={6}
        chipped={chippedDoll}
      />
    )}

    {/* 4 distinct articulated fingers + thumb over object */}
    <g>
      {/* Index finger */}
      <rect
        x={18}
        y={-14}
        width={30}
        height={10}
        rx={5}
        fill={skinTone}
        stroke={OUTLINE}
        strokeWidth={3}
      />
      {/* Middle finger */}
      <rect
        x={22}
        y={-3}
        width={34}
        height={10}
        rx={5}
        fill={skinTone}
        stroke={OUTLINE}
        strokeWidth={3}
      />
      {/* Ring finger */}
      <rect
        x={20}
        y={8}
        width={30}
        height={10}
        rx={5}
        fill={skinShadow}
        stroke={OUTLINE}
        strokeWidth={3}
      />
      {/* Pinky finger */}
      <rect
        x={14}
        y={17}
        width={24}
        height={9}
        rx={4.5}
        fill={skinShadow}
        stroke={OUTLINE}
        strokeWidth={3}
      />
      {/* Thumb gripping cleanly */}
      <path
        d="M -4 -14 Q 14 -26 30 -14 Q 24 -4 8 -6 Z"
        fill={skinTone}
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
    </g>
  </g>
);
