import React from "react";
import type {
  BodyBuildMetrics,
  CharacterAgeLook,
  CharacterBeardStyle,
  CharacterGlassesStyle,
  CharacterNoseStyle,
} from "./characterGeometry";

export const CHARACTER_OUTLINE = "#0f172a";

export type CharacterHairStyle =
  | "short"
  | "receding"
  | "long"
  | "messyGhost"
  | "child"
  | "khopa"
  | "beni"
  | "sidePart"
  | "curly"
  | "spiky"
  | "widowBun"
  | "ghomta";

export type CharacterOutfitStyle =
  | "shirt"
  | "kurta"
  | "saree"
  | "lungiKurta"
  | "salwarKurta";

export type CharacterHatStyle =
  | "none"
  | "cap"
  | "tupi"
  | "helmet"
  | "gamchaWrap"
  | "strawHat";

export type CharacterCollarStyle =
  | "plain"
  | "buttonShirt"
  | "collarTie"
  | "embroideredKurta"
  | "borderedSaree"
  | "turnout";

export interface CharacterPartAppearance {
  outfit?: CharacterOutfitStyle;
  outfitColor?: string;
  outfitAccent?: string;
  sleeveColor?: string;
  pantsColor?: string;
  skinTone?: string;
  skinShadow?: string;
  hairStyle?: CharacterHairStyle;
  hairColor?: string;
  glasses?: boolean;
  glassesStyle?: CharacterGlassesStyle;
  mustache?: boolean;
  beard?: CharacterBeardStyle;
  beardColor?: string;
  noseStyle?: CharacterNoseStyle;
  eyelashes?: boolean;
  kajal?: boolean;
  cheekBlush?: boolean;
  ageLook?: CharacterAgeLook;
  eyeGlowColor?: string;
  fangs?: boolean;
  collarStyle?: CharacterCollarStyle;
  vest?: boolean;
  vestColor?: string;
  belt?: boolean;
  beltColor?: string;
  badge?: boolean;
  badgeColor?: string;
  watch?: boolean;
  shawl?: boolean;
  shawlColor?: string;
  schoolBackpack?: boolean;
  bindi?: boolean;
  earrings?: boolean;
  hat?: CharacterHatStyle;
  hatColor?: string;
}

export const HairBack: React.FC<{
  style?: CharacterHairStyle;
  color: string;
  ghomtaColor?: string;
  ghomtaAccent?: string;
  side?: boolean;
}> = ({
  style,
  color,
  ghomtaColor = "#e2e8f0",
  ghomtaAccent = "#94a3b8",
  side = false,
}) => {
  if (style === "long") {
    return (
      <path
        d="M -52 -10 C -58 30, -56 85, -46 112 L 46 112 C 56 85, 58 30, 52 -10 Z"
        fill={color}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={4}
      />
    );
  }
  if (style === "messyGhost") {
    return (
      <path
        d="M -52 -10 C -66 25, -58 80, -68 118 L -34 102 L 0 120 L 34 102 L 68 118 C 58 80, 66 25, 52 -10 Z"
        fill={color}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={4}
      />
    );
  }
  if (style === "khopa") {
    if (side) {
      return (
        <g>
          <circle cx={-44} cy={12} r={20} fill={color} stroke={CHARACTER_OUTLINE} strokeWidth={4} />
          <circle cx={-56} cy={4} r={4.5} fill="#fef3c7" stroke={CHARACTER_OUTLINE} strokeWidth={1.6} />
          <circle cx={-58} cy={15} r={4.5} fill="#fef3c7" stroke={CHARACTER_OUTLINE} strokeWidth={1.6} />
        </g>
      );
    }
    return (
      <g>
        <path
          d="M -48 -6 C -52 20, -48 44, -36 52 L 36 52 C 48 44, 52 20, 48 -6 Z"
          fill={color}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={3.8}
        />
        <circle cx={28} cy={44} r={16} fill={color} stroke={CHARACTER_OUTLINE} strokeWidth={3.8} />
        <circle cx={34} cy={38} r={4} fill="#fef3c7" stroke={CHARACTER_OUTLINE} strokeWidth={1.5} />
        <circle cx={26} cy={32} r={3.5} fill="#fef3c7" stroke={CHARACTER_OUTLINE} strokeWidth={1.5} />
      </g>
    );
  }
  if (style === "widowBun") {
    if (side) {
      return (
        <circle cx={-42} cy={10} r={17} fill={color} stroke={CHARACTER_OUTLINE} strokeWidth={3.8} />
      );
    }
    return (
      <g>
        <path
          d="M -45 -6 C -48 16, -44 36, -30 44 L 30 44 C 44 36, 48 16, 45 -6 Z"
          fill={color}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={3.6}
        />
        <circle cx={25} cy={38} r={13.5} fill={color} stroke={CHARACTER_OUTLINE} strokeWidth={3.6} />
      </g>
    );
  }
  if (style === "beni") {
    if (side) {
      return (
        <g>
          <path
            d="M -38 4 C -50 38, -48 82, -38 118 L -24 114 C -30 78, -32 38, -22 4 Z"
            fill={color}
            stroke={CHARACTER_OUTLINE}
            strokeWidth={3.8}
          />
          <circle cx={-31} cy={118} r={6} fill="#dc2626" stroke={CHARACTER_OUTLINE} strokeWidth={2.2} />
        </g>
      );
    }
    return (
      <g>
        <path
          d="M -48 -8 C -52 18, -46 42, -32 50 L 32 50 C 46 42, 52 18, 48 -8 Z"
          fill={color}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={3.8}
        />
        {/* Braided plait over left shoulder */}
        <path
          d="M -32 38 C -40 62, -38 92, -30 120 C -24 122, -16 118, -16 112 C -22 88, -22 60, -18 40 Z"
          fill={color}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={3.6}
        />
        {[58, 76, 94].map((by) => (
          <path
            key={by}
            d={`M -34 ${by} Q -25 ${by + 5} -18 ${by}`}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={2.2}
          />
        ))}
        <rect x={-30} y={114} width={14} height={7} rx={3} fill="#dc2626" stroke={CHARACTER_OUTLINE} strokeWidth={2} />
      </g>
    );
  }
  if (style === "ghomta") {
    if (side) {
      return (
        <path
          d="M -42 -26 C -55 4, -52 38, -40 58 L 12 56 C 4 36, 4 6, 12 -26 Z"
          fill={ghomtaColor}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={4}
        />
      );
    }
    return (
      <g>
        <path
          d="M -53 -14 C -58 14, -52 44, -34 54 C -16 62, 16 62, 34 54 C 52 44, 58 14, 53 -14 C 46 -48, 22 -60, 0 -58 C -22 -60, -46 -48, -53 -14 Z"
          fill={ghomtaColor}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={4}
        />
        <path
          d="M -48 12 Q -46 38 -32 48 M 48 12 Q 46 38 32 48"
          fill="none"
          stroke={ghomtaAccent}
          strokeWidth={3.8}
          strokeLinecap="round"
        />
      </g>
    );
  }
  return null;
};

export const HairTop: React.FC<{
  style?: CharacterHairStyle;
  color: string;
  ghomtaColor?: string;
  ghomtaAccent?: string;
}> = ({
  style,
  color,
  ghomtaColor = "#e2e8f0",
  ghomtaAccent = "#94a3b8",
}) => {
  if (style === "receding") {
    return (
      <path
        d="M -46 -6 C -48 -44, -18 -54, 0 -52 C 20 -54, 48 -44, 46 -6 C 36 -24, 18 -30, 0 -30 C -18 -30, -36 -24, -46 -6 Z"
        fill={color}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={3.8}
      />
    );
  }
  if (style === "long" || style === "messyGhost") {
    return (
      <path
        d="M -48 -4 C -48 -48, -14 -58, 0 -52 C 14 -58, 48 -48, 48 -4 C 30 -24, 12 -28, 0 -18 C -12 -28, -30 -24, -48 -4 Z"
        fill={color}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={4}
      />
    );
  }
  if (style === "khopa" || style === "beni" || style === "widowBun") {
    return (
      <g>
        <path
          d="M -46 -6 C -46 -46, -12 -56, 0 -50 C 12 -56, 46 -46, 46 -6 C 32 -24, 14 -30, 0 -22 C -14 -30, -32 -24, -46 -6 Z"
          fill={color}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={3.8}
        />
        <line x1={0} y1={-50} x2={0} y2={-23} stroke="rgba(255,255,255,0.28)" strokeWidth={2.2} strokeLinecap="round" />
      </g>
    );
  }
  if (style === "sidePart") {
    return (
      <g>
        <path
          d="M -47 -8 C -49 -50, -14 -62, 10 -58 C 36 -56, 51 -36, 47 -8 C 38 -24, 24 -28, 12 -24 C -4 -20, -24 -26, -47 -8 Z"
          fill={color}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={4}
        />
        <path
          d="M -18 -54 Q -10 -36 -18 -23"
          fill="none"
          stroke="rgba(255,255,255,0.24)"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (style === "curly") {
    return (
      <path
        d="M -48 -6 C -56 -22, -46 -42, -32 -44 C -26 -58, -6 -62, 2 -54 C 14 -64, 34 -56, 36 -42 C 50 -38, 56 -20, 46 -6 C 36 -20, 22 -24, 12 -18 C 0 -24, -14 -24, -24 -18 C -34 -22, -42 -16, -48 -6 Z"
        fill={color}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={4}
      />
    );
  }
  if (style === "spiky") {
    return (
      <path
        d="M -47 -8 L -52 -32 L -34 -28 L -34 -56 L -14 -40 L 0 -64 L 14 -42 L 34 -58 L 32 -30 L 52 -34 L 46 -8 C 30 -24, 12 -28, 0 -22 C -14 -28, -32 -24, -47 -8 Z"
        fill={color}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "ghomta") {
    return (
      <g>
        {/* Subtle visible hairline under ghomta */}
        <path
          d="M -38 -12 C -34 -34, 34 -34, 38 -12 C 20 -24, -20 -24, -38 -12 Z"
          fill={color}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={3}
        />
        {/* Saree / scarf arch framing top of head */}
        <path
          d="M -52 -6 C -52 -48, -22 -60, 0 -60 C 22 -60, 52 -48, 52 -6 L 44 -4 C 40 -34, 18 -42, 0 -42 C -18 -42, -40 -34, -44 -4 Z"
          fill={ghomtaColor}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={3.8}
        />
        <path
          d="M -44 -10 C -39 -36, -18 -44, 0 -44 C 18 -44, 39 -36, 44 -10"
          fill="none"
          stroke={ghomtaAccent}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      </g>
    );
  }
  return (
    <path
      d="M -48 -8 C -50 -48, -16 -64, 4 -58 C 28 -62, 52 -42, 48 -8 C 36 -28, 12 -32, -8 -28 C -26 -24, -40 -18, -48 -8 Z"
      fill={color}
      stroke={CHARACTER_OUTLINE}
      strokeWidth={4}
    />
  );
};

export const NoseFeature: React.FC<{
  style?: CharacterNoseStyle;
  skinShadow: string;
}> = ({ style = "none", skinShadow }) => {
  if (style === "none") return null;
  if (style === "button") {
    return (
      <path
        d="M -4 11 Q 0 16 4 11"
        fill={skinShadow}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    );
  }
  if (style === "pointed") {
    return (
      <path
        d="M 0 1 L 6 12 L -2 14"
        fill="none"
        stroke={CHARACTER_OUTLINE}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  if (style === "broad") {
    return (
      <path
        d="M -7 12 Q 0 18 7 12"
        fill={skinShadow}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
    );
  }
  if (style === "hooked") {
    return (
      <path
        d="M -1 -1 C 6 6, 8 13, 1 16 L -4 14"
        fill="none"
        stroke={CHARACTER_OUTLINE}
        strokeWidth={2.7}
        strokeLinecap="round"
      />
    );
  }
  return null;
};

export const AgeMarkers: React.FC<{
  ageLook?: CharacterAgeLook;
  cheekBlush?: boolean;
}> = ({ ageLook = "adult", cheekBlush = false }) => (
  <g>
    {(cheekBlush || ageLook === "child") && (
      <g fill="#fb7185" opacity={0.25}>
        <ellipse cx={-28} cy={14} rx={8} ry={4.5} />
        <ellipse cx={28} cy={14} rx={8} ry={4.5} />
      </g>
    )}
    {ageLook === "middle" && (
      <g stroke="rgba(15, 23, 42, 0.34)" strokeWidth={2} fill="none" strokeLinecap="round">
        <path d="M -22 14 Q -26 22 -22 28" />
        <path d="M 22 14 Q 26 22 22 28" />
      </g>
    )}
    {ageLook === "elder" && (
      <g stroke="rgba(15, 23, 42, 0.27)" strokeWidth={1.7} fill="none" strokeLinecap="round">
        {/* Forehead lines */}
        <path d="M -15 -31 Q 0 -34 15 -31" />
        <path d="M -10 -26 Q 0 -28 10 -26" />
        {/* Under-eye pouches */}
        <path d="M -29 12 Q -22 15 -15 12" />
        <path d="M 15 12 Q 22 15 29 12" />
        {/* Outer crow's feet */}
        <path d="M -35 -2 L -40 -5 M -35 2 L -40 4" />
        <path d="M 35 -2 L 40 -5 M 35 2 L 40 4" />
        {/* Nasolabial creases */}
        <path d="M -20 18 Q -24 26 -19 33" />
        <path d="M 20 18 Q 24 26 19 33" />
      </g>
    )}
  </g>
);

export const BeardFeature: React.FC<{
  style?: CharacterBeardStyle;
  color: string;
}> = ({ style = "none", color }) => {
  if (style === "none") return null;
  if (style === "stubble") {
    return (
      <g fill="rgba(15, 23, 42, 0.25)">
        <path d="M -34 18 C -30 42, -14 48, 0 48 C 14 48, 30 42, 34 18 C 22 30, -22 30, -34 18 Z" />
      </g>
    );
  }
  if (style === "trimmed") {
    return (
      <path
        d="M -38 8 C -36 38, -16 49, 0 49 C 16 49, 36 38, 38 8 C 30 22, 18 32, 0 32 C -18 32, -30 22, -38 8 Z"
        fill={color}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={3.2}
      />
    );
  }
  if (style === "longWhite") {
    return (
      <g>
        <path
          d="M -38 10 C -40 44, -22 68, 0 74 C 22 68, 40 44, 38 10 C 28 24, 16 30, 0 30 C -16 30, -28 24, -38 10 Z"
          fill={color}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={3.4}
        />
        <path
          d="M -14 38 L -10 62 M 0 38 L 0 66 M 14 38 L 10 62"
          stroke="rgba(15,23,42,0.22)"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (style === "goatee") {
    return (
      <path
        d="M -14 34 L 14 34 L 8 56 L 0 60 L -8 56 Z"
        fill={color}
        stroke={CHARACTER_OUTLINE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    );
  }
  return null;
};

export const GlassesOverlay: React.FC<{
  style?: CharacterGlassesStyle;
  side?: boolean;
}> = ({ style = "round", side = false }) => {
  const rightTipX = side ? 36 : 46;
  if (style === "rect") {
    return (
      <g stroke="#334155" strokeWidth={3.2} fill="rgba(226, 232, 240, 0.16)">
        <rect x={-38} y={-14} width={31} height={23} rx={5} />
        <rect x={7} y={-14} width={31} height={23} rx={5} />
        <line x1={-7} y1={-3} x2={7} y2={-3} />
        <line x1={-46} y1={-6} x2={-38} y2={-4} />
        {!side && <line x1={38} y1={-4} x2={rightTipX} y2={-6} />}
      </g>
    );
  }
  if (style === "halfMoon") {
    return (
      <g stroke="#475569" strokeWidth={2.8} fill="rgba(226, 232, 240, 0.18)">
        <path d="M -36 3 L -8 3 C -8 15, -36 15, -36 3 Z" />
        <path d="M 8 3 L 36 3 C 36 15, 8 15, 8 3 Z" />
        <line x1={-8} y1={4} x2={8} y2={4} />
        <line x1={-45} y1={0} x2={-36} y2={3} />
        {!side && <line x1={36} y1={3} x2={rightTipX} y2={0} />}
      </g>
    );
  }
  return (
    <g stroke="#475569" strokeWidth={3.2} fill="rgba(226, 232, 240, 0.18)">
      <circle cx={-22} cy={-2} r={16.5} />
      <circle cx={22} cy={-2} r={16.5} />
      <line x1={-5.5} y1={-2} x2={5.5} y2={-2} />
      <line x1={-46} y1={-5} x2={-38.5} y2={-2} />
      {!side && <line x1={38.5} y1={-2} x2={rightTipX} y2={-5} />}
    </g>
  );
};

export const HeadExtras: React.FC<{
  appearance: CharacterPartAppearance;
  side?: boolean;
}> = ({ appearance, side = false }) => {
  const {
    hat = "none",
    hatColor = "#78350f",
    bindi = false,
    earrings = false,
  } = appearance;

  return (
    <g>
      {!side && bindi && <circle cx={0} cy={-24} r={3.6} fill="#dc2626" />}
      {!side && earrings && (
        <>
          <circle cx={-48} cy={16} r={4.2} fill="#fbbf24" stroke={CHARACTER_OUTLINE} strokeWidth={1.8} />
          <circle cx={48} cy={16} r={4.2} fill="#fbbf24" stroke={CHARACTER_OUTLINE} strokeWidth={1.8} />
        </>
      )}
      {hat === "cap" && (
        <g transform="translate(0, -34)">
          <path d="M -46 6 C -42 -28, 42 -28, 46 6 Z" fill={hatColor} stroke={CHARACTER_OUTLINE} strokeWidth={3.8} />
          <path
            d={side ? "M -10 6 L 62 12 L 54 20 L -10 14 Z" : "M -48 6 Q 0 18 48 6 L 42 14 Q 0 22 -42 14 Z"}
            fill="#1e293b"
            stroke={CHARACTER_OUTLINE}
            strokeWidth={3}
          />
          <circle cx={0} cy={-8} r={6} fill="#facc15" stroke={CHARACTER_OUTLINE} strokeWidth={2} />
        </g>
      )}
      {hat === "tupi" && (
        <g transform="translate(0, -34)">
          <path d="M -40 8 C -36 -22, 36 -22, 40 8 Z" fill={hatColor} stroke={CHARACTER_OUTLINE} strokeWidth={3.6} />
          <line x1={-36} y1={2} x2={36} y2={2} stroke="#cbd5e1" strokeWidth={3} />
        </g>
      )}
      {hat === "helmet" && (
        <g transform="translate(0, -28)">
          <path d="M -52 10 C -50 -36, 50 -36, 52 10 L 62 18 L -62 18 Z" fill={hatColor} stroke={CHARACTER_OUTLINE} strokeWidth={4} />
          <rect x={-14} y={-20} width={28} height={18} rx={4} fill="#dc2626" stroke={CHARACTER_OUTLINE} strokeWidth={2.5} />
        </g>
      )}
      {hat === "gamchaWrap" && (
        <g transform="translate(0, -30)">
          <path
            d="M -48 12 C -46 -22, 46 -22, 48 12 L 42 20 Q 0 10 -42 20 Z"
            fill={hatColor === "#78350f" ? "#dc2626" : hatColor}
            stroke={CHARACTER_OUTLINE}
            strokeWidth={3.6}
          />
          <path
            d="M -32 -4 L -26 14 M -12 -10 L -10 12 M 12 -10 L 10 12 M 32 -4 L 26 14"
            stroke="#f8fafc"
            strokeWidth={2.8}
            strokeLinecap="round"
            opacity={0.9}
          />
          <ellipse
            cx={side ? -42 : 46}
            cy={12}
            rx={10}
            ry={7}
            fill={hatColor === "#78350f" ? "#dc2626" : hatColor}
            stroke={CHARACTER_OUTLINE}
            strokeWidth={3}
          />
        </g>
      )}
      {hat === "strawHat" && (
        <g transform="translate(0, -32)">
          <path
            d="M -72 14 L 0 -30 L 72 14 Q 0 24 -72 14 Z"
            fill={hatColor === "#78350f" ? "#eab308" : hatColor}
            stroke={CHARACTER_OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path
            d="M -42 -2 L 0 -20 L 42 -2"
            fill="none"
            stroke="#a16207"
            strokeWidth={2.4}
          />
        </g>
      )}
    </g>
  );
};

export const TorsoDetails: React.FC<{
  appearance: CharacterPartAppearance;
  bodyHeight: number;
  metrics: BodyBuildMetrics;
  side?: boolean;
}> = ({ appearance, bodyHeight, metrics, side = false }) => {
  const {
    outfit = "shirt",
    outfitAccent = "#134e4a",
    collarStyle = "plain",
    vest = false,
    vestColor = "#1e1b4b",
    belt = false,
    beltColor = "#451a03",
    badge = false,
    badgeColor = "#facc15",
    shawl = false,
    shawlColor = "#cbd5e1",
    schoolBackpack = false,
  } = appearance;

  const sw = metrics.shoulderHalfW;
  const hw = metrics.hipHalfW;

  if (side) {
    const sx = metrics.sideTorsoExtraW;
    return (
      <g>
        {vest && (
          <path
            d={`M ${-24 - sx * 0.4} -18 L ${26 + sx} -18 L ${30 + sx} 78 L ${-28 - sx * 0.4} 78 Z`}
            fill={vestColor}
            stroke={CHARACTER_OUTLINE}
            strokeWidth={3.5}
            opacity={0.92}
          />
        )}
        {collarStyle === "turnout" && (
          <>
            <rect x={-28} y={32} width={58 + sx} height={12} fill="#facc15" />
            <rect x={-30} y={76} width={62 + sx} height={12} fill="#facc15" />
          </>
        )}
        {schoolBackpack && (
          <rect x={-34} y={-8} width={22} height={68} rx={7} fill="#1e3a8a" stroke={CHARACTER_OUTLINE} strokeWidth={3.5} />
        )}
        {belt && (
          <rect x={-31} y={84} width={63 + sx} height={11} rx={2} fill={beltColor} stroke={CHARACTER_OUTLINE} strokeWidth={2.5} />
        )}
      </g>
    );
  }

  return (
    <g>
      {/* Waistcoat / Vest */}
      {vest && (
        <g>
          <path
            d={`M ${-sw} -18 L -14 -18 L 0 18 L 14 -18 L ${sw} -18 L ${hw - 3} ${Math.min(bodyHeight, 92)} L 6 ${Math.min(bodyHeight, 92)} L 6 18 L -6 18 L -6 ${Math.min(bodyHeight, 92)} L ${-(hw - 3)} ${Math.min(bodyHeight, 92)} Z`}
            fill={vestColor}
            stroke={CHARACTER_OUTLINE}
            strokeWidth={3.5}
          />
          {[32, 54, 74].map((by) => (
            <circle key={by} cx={0} cy={by} r={2.8} fill={outfitAccent} />
          ))}
        </g>
      )}

      {/* Collar & Shirt/Kurta/Saree Details */}
      {collarStyle === "buttonShirt" && (
        <g>
          <line x1={0} y1={-6} x2={0} y2={bodyHeight - 4} stroke={CHARACTER_OUTLINE} strokeWidth={2.5} opacity={0.55} />
          {[10, 32, 54, 74].map((by) => (
            <circle key={by} cx={0} cy={by} r={2.5} fill="#f8fafc" stroke={CHARACTER_OUTLINE} strokeWidth={1.4} />
          ))}
          <rect x={Math.max(10, sw * 0.32)} y={14} width={16} height={19} rx={3} fill={outfitAccent} stroke={CHARACTER_OUTLINE} strokeWidth={2.2} opacity={0.85} />
        </g>
      )}

      {collarStyle === "collarTie" && (
        <g>
          <polygon points="-14,-22 0,-4 14,-22" fill="#ffffff" stroke={CHARACTER_OUTLINE} strokeWidth={2.8} />
          <polygon points="-5,-6 5,-6 8,44 0,58 -8,44" fill={outfitAccent} stroke={CHARACTER_OUTLINE} strokeWidth={2.5} />
        </g>
      )}

      {collarStyle === "embroideredKurta" && (
        <g>
          <rect x={-7} y={-20} width={14} height={46} rx={3} fill={outfitAccent} stroke={CHARACTER_OUTLINE} strokeWidth={2.5} />
          {[-4, 10, 22].map((by) => (
            <circle key={by} cx={0} cy={by} r={2.2} fill="#ffffff" />
          ))}
          <line x1={-(hw - 2)} y1={bodyHeight - 8} x2={hw - 2} y2={bodyHeight - 8} stroke={outfitAccent} strokeWidth={5} />
        </g>
      )}

      {collarStyle === "borderedSaree" && outfit === "saree" && (
        <g>
          <line x1={-(hw - 2)} y1={bodyHeight - 10} x2={hw - 2} y2={bodyHeight - 10} stroke={outfitAccent} strokeWidth={8} />
          <line x1={-(hw - 2)} y1={bodyHeight - 16} x2={hw - 2} y2={bodyHeight - 16} stroke="#fde68a" strokeWidth={2.5} />
        </g>
      )}

      {outfit === "salwarKurta" && (
        <g>
          <line x1={-(hw - 2)} y1={bodyHeight - 8} x2={hw - 2} y2={bodyHeight - 8} stroke={outfitAccent} strokeWidth={5.5} />
          <path
            d={`M ${-sw + 6} -20 C ${-sw + 10} 20, -10 56, 18 76`}
            fill="none"
            stroke={outfitAccent}
            strokeWidth={9}
            strokeLinecap="round"
            opacity={0.9}
          />
        </g>
      )}

      {collarStyle === "turnout" && (
        <g>
          <rect x={-(hw - 4)} y={24} width={(hw - 4) * 2} height={13} fill="#facc15" stroke={CHARACTER_OUTLINE} strokeWidth={2} />
          <rect x={-(hw - 1)} y={64} width={(hw - 1) * 2} height={13} fill="#facc15" stroke={CHARACTER_OUTLINE} strokeWidth={2} />
        </g>
      )}

      {/* Shawl / Dupatta drape */}
      {shawl && (
        <path
          d={`M ${-sw - 1} -18 C ${-sw - 4} 18, ${-sw + 6} 58, -14 78 L -28 84 C ${-sw - 8} 62, ${-sw - 10} 22, ${-sw - 6} -14 Z`}
          fill={shawlColor}
          stroke={CHARACTER_OUTLINE}
          strokeWidth={3}
          opacity={0.92}
        />
      )}

      {/* School Backpack Straps */}
      {schoolBackpack && (
        <g>
          <rect x={-sw + 6} y={-22} width={10} height={82} rx={4} fill="#1e3a8a" stroke={CHARACTER_OUTLINE} strokeWidth={2.5} />
          <rect x={sw - 16} y={-22} width={10} height={82} rx={4} fill="#1e3a8a" stroke={CHARACTER_OUTLINE} strokeWidth={2.5} />
        </g>
      )}

      {/* Badge / Crest */}
      {badge && (
        <circle cx={-sw * 0.52} cy={14} r={7.5} fill={badgeColor} stroke={CHARACTER_OUTLINE} strokeWidth={2.2} />
      )}

      {/* Belt & Buckle */}
      {belt && (
        <g transform={`translate(0, ${Math.min(bodyHeight, 88) - 4})`}>
          <rect x={-(hw - 2)} y={0} width={(hw - 2) * 2} height={12} rx={3} fill={beltColor} stroke={CHARACTER_OUTLINE} strokeWidth={2.8} />
          <rect x={-9} y={-1} width={18} height={14} rx={2} fill="#fbbf24" stroke={CHARACTER_OUTLINE} strokeWidth={2.4} />
        </g>
      )}
    </g>
  );
};
