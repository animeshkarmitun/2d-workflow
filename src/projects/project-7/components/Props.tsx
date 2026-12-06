import React from "react";
import { useCurrentFrame } from "remotion";
import { PLAQUE_TEXT } from "../storyData";

const OUTLINE = "#0f172a";

/**
 * 1. PottersWheelWithVase — Traditional wooden/stone potter's wheel (`কুমোরের চাকা`)
 * with spoked flywheel, central wet clay mound, spinning flower vase (`ফুলদানি`) or
 * mosaic `ক্ষমা কলস` in progress, and optional potter's clay-coated hands.
 * Anchored at ground contact `y = 0`.
 */
export const PottersWheelWithVase: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  spinning?: boolean;
  spinAngle?: number;
  spinSpeed?: number;
  /** 0 = raw clay lump, 1 = tall sculpted nakshi flower vase */
  vaseProgress?: number;
  showVase?: boolean;
  potterHands?: boolean;
  khomaMode?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  spinning = true,
  spinAngle,
  spinSpeed = 14,
  vaseProgress = 1,
  showVase = true,
  potterHands = false,
  khomaMode = false,
}) => {
  const frame = useCurrentFrame();
  const angle = spinAngle ?? (spinning ? frame * spinSpeed : 0);
  const wobble = spinning ? Math.sin(frame * 0.45) * 1.2 : 0;
  const p = Math.max(0.15, Math.min(1, vaseProgress));

  const bodyHalfW = 24 + (1 - p) * 12;
  const vaseH = 42 + p * 54;
  const neckW = 11 + (1 - p) * 9;
  const rimW = 18 + (1 - p) * 4;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Ground Contact Shadow */}
      <ellipse cx={0} cy={2} rx={98} ry={15} fill="rgba(2, 6, 23, 0.34)" />

      {/* Wooden Base Block & Central Axle */}
      <path
        d="M -36 0 L -26 -24 L 26 -24 L 36 0 Z"
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <rect x={-10} y={-44} width={20} height={24} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />

      {/* Heavy Spoked Flywheel (perspective ellipse) */}
      <g transform="translate(0, -42)">
        <ellipse cx={0} cy={6} rx={86} ry={22} fill="#57361a" stroke={OUTLINE} strokeWidth={4.2} />
        <ellipse cx={0} cy={0} rx={86} ry={21} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />
        <ellipse cx={0} cy={0} rx={72} ry={16} fill="#b45309" stroke={OUTLINE} strokeWidth={2.5} />

        {/* Spinning Wooden Wheel Spokes */}
        <g transform="scale(1, 0.24)">
          <g transform={`rotate(${angle})`}>
            {[0, 60, 120].map((deg) => (
              <line
                key={deg}
                x1={-70}
                y1={0}
                x2={70}
                y2={0}
                stroke="#451a03"
                strokeWidth={14}
                strokeLinecap="round"
                transform={`rotate(${deg})`}
              />
            ))}
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={`peg-${deg}`}
                cx={Math.cos((deg * Math.PI) / 180) * 62}
                cy={Math.sin((deg * Math.PI) / 180) * 62}
                r={7}
                fill="#fde68a"
                stroke={OUTLINE}
                strokeWidth={3}
              />
            ))}
          </g>
        </g>

        {/* Central Clay Hub Disc */}
        <ellipse cx={0} cy={-2} rx={34} ry={9} fill="#78350f" stroke={OUTLINE} strokeWidth={3.2} />
      </g>

      {/* Wet Clay Base Mound */}
      <path
        d="M -30 -44 C -32 -54, 32 -54, 30 -44 Z"
        fill="#a16207"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />

      {/* Sculpted Flower Vase (`ফুলদানি`) or Mosaic Khoma Kolosh */}
      {showVase && (
        <g transform={`translate(${wobble * 0.4}, -48)`}>
          <path
            d={`M -18 0
               C ${-bodyHalfW - 6} ${-vaseH * 0.25}, ${-bodyHalfW} ${-vaseH * 0.62}, ${-neckW} ${-vaseH * 0.8}
               L ${-rimW} ${-vaseH}
               L ${rimW} ${-vaseH}
               L ${neckW} ${-vaseH * 0.8}
               C ${bodyHalfW} ${-vaseH * 0.62}, ${bodyHalfW + 6} ${-vaseH * 0.25}, 18 0 Z`}
            fill={khomaMode ? "#c2410c" : "#b45309"}
            stroke={OUTLINE}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          {/* Cel-shading right shadow + wet clay sheen */}
          <path
            d={`M 6 ${-vaseH * 0.78}
               C ${bodyHalfW - 2} ${-vaseH * 0.6}, ${bodyHalfW + 3} ${-vaseH * 0.25}, 14 0
               L 4 0
               C ${bodyHalfW * 0.55} ${-vaseH * 0.32}, ${bodyHalfW * 0.45} ${-vaseH * 0.6}, 0 ${-vaseH * 0.78} Z`}
            fill="rgba(15, 23, 42, 0.16)"
          />
          <path
            d={`M ${-bodyHalfW * 0.52} ${-vaseH * 0.58} Q ${-bodyHalfW * 0.62} ${-vaseH * 0.36} ${-bodyHalfW * 0.4} ${-vaseH * 0.16}`}
            fill="none"
            stroke="#fef3c7"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.55}
          />
          {/* Rim opening */}
          <ellipse cx={0} cy={-vaseH} rx={rimW} ry={5} fill="#7c2d12" stroke={OUTLINE} strokeWidth={3} />

          {/* Carved Nakshi Band or Golden Mosaic Seams */}
          {p > 0.65 && !khomaMode && (
            <path
              d={`M ${-bodyHalfW * 0.86} ${-vaseH * 0.44} Q 0 ${-vaseH * 0.36} ${bodyHalfW * 0.86} ${-vaseH * 0.44}`}
              fill="none"
              stroke="#fef3c7"
              strokeWidth={2.4}
              strokeDasharray="6 4"
            />
          )}
          {khomaMode && (
            <g stroke="#fbbf24" strokeWidth={2.5} fill="none" strokeLinecap="round">
              <path d={`M -14 ${-vaseH * 0.22} L -2 ${-vaseH * 0.42} L 14 ${-vaseH * 0.28}`} />
              <path d={`M -2 ${-vaseH * 0.42} L 4 ${-vaseH * 0.68}`} />
              <path d={`M -16 ${-vaseH * 0.56} L 12 ${-vaseH * 0.54}`} />
            </g>
          )}
        </g>
      )}

      {/* Optional Potter's Clay-Coated Hands Shaping the Rim */}
      {potterHands && (
        <g transform={`translate(0, ${-48 - vaseH * 0.68})`}>
          {/* Left Hand */}
          <path
            d="M -52 8 C -42 2, -26 -2, -18 4 C -14 10, -24 18, -46 18 Z"
            fill="#c98b60"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Right Hand */}
          <path
            d="M 52 8 C 42 2, 26 -2, 18 4 C 14 10, 24 18, 46 18 Z"
            fill="#c98b60"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Wet Clay Droplets */}
          {spinning && (
            <>
              <circle cx={-28} cy={14} r={3} fill="#b45309" />
              <circle cx={29} cy={12} r={2.5} fill="#b45309" />
            </>
          )}
        </g>
      )}
    </g>
  );
};

/**
 * 2. ShantiKolosh — The iconic 'শান্তি কলস' painted with late Khala-mma's Nakshi Kantha
 * floral terracotta motifs, warm glaze sheen, and optional red `সালু` cloth drape.
 * Anchored at bottom center `y = 0`.
 */
export const ShantiKolosh: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  draped?: boolean;
  glow?: boolean;
  showShadow?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  draped = false,
  glow = false,
  showShadow = true,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {glow && (
      <ellipse cx={0} cy={-54} rx={68} ry={76} fill="#fde68a" opacity={0.28} />
    )}
    {showShadow && (
      <ellipse cx={0} cy={2} rx={38} ry={8} fill="rgba(2, 6, 23, 0.28)" />
    )}

    {/* Pitcher Base Foot */}
    <path d="M -20 0 L -24 -10 L 24 -10 L 20 0 Z" fill="#9a3412" stroke={OUTLINE} strokeWidth={3.5} />

    {/* Iconic Rounded Terracotta Body */}
    <path
      d="M -22 -10 C -54 -22, -56 -72, -20 -92 L -26 -112 L 26 -112 L 20 -92 C 56 -72, 54 -22, 22 -10 Z"
      fill="#c2410c"
      stroke={OUTLINE}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />

    {/* Right-side Cel Shading */}
    <path
      d="M 10 -92 C 48 -72, 46 -22, 16 -10 L 2 -10 C 30 -24, 32 -70, 2 -92 Z"
      fill="rgba(15, 23, 42, 0.16)"
    />

    {/* Nakshi Kantha Floral Terracotta Motifs (Khala-mma's Artistry) */}
    <g>
      {/* Decorative Waist & Shoulder Bands */}
      <path d="M -42 -62 Q 0 -52 42 -62" fill="none" stroke="#fef3c7" strokeWidth={3} />
      <path d="M -38 -36 Q 0 -26 38 -36" fill="none" stroke="#fbbf24" strokeWidth={2.5} />

      {/* Central Lotus/Flower Medallion */}
      <g transform="translate(0, -48)">
        <circle cx={0} cy={0} r={9} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx={Math.cos((deg * Math.PI) / 180) * 10}
            cy={Math.sin((deg * Math.PI) / 180) * 10}
            rx={5}
            ry={3}
            transform={`rotate(${deg} ${Math.cos((deg * Math.PI) / 180) * 10} ${Math.sin((deg * Math.PI) / 180) * 10})`}
            fill="#fef3c7"
            stroke={OUTLINE}
            strokeWidth={1.6}
          />
        ))}
        <circle cx={0} cy={0} r={4} fill="#dc2626" />
      </g>

      {/* Side Vine Petals */}
      {[-26, 26].map((px, i) => (
        <g key={i} transform={`translate(${px}, -49)`}>
          <circle cx={0} cy={0} r={5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.8} />
          <circle cx={0} cy={0} r={2} fill="#b91c1c" />
        </g>
      ))}
    </g>

    {/* Flared Rim & Mouth */}
    <ellipse cx={0} cy={-112} rx={27} ry={6} fill="#9a3412" stroke={OUTLINE} strokeWidth={3.6} />
    <ellipse cx={0} cy={-113} rx={19} ry={3.5} fill="#451a03" />

    {/* Warm Glaze Highlight */}
    <path
      d="M -30 -74 Q -36 -54 -26 -30"
      fill="none"
      stroke="#fed7aa"
      strokeWidth={4}
      strokeLinecap="round"
      opacity={0.65}
    />

    {/* Optional Red `সালু` Cloth Drape */}
    {draped && (
      <g>
        <path
          d="M -32 -118 Q 0 -126 32 -118 L 52 -42 Q 0 -30 -52 -42 Z"
          fill="#dc2626"
          stroke={OUTLINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {/* Gold Zari Border */}
        <path
          d="M -48 -46 Q 0 -34 48 -46"
          fill="none"
          stroke="#fbbf24"
          strokeWidth={4.5}
          strokeDasharray="7 4"
        />
        <path d="M -18 -96 L -28 -52 M 16 -96 L 26 -52" stroke="#991b1b" strokeWidth={2.5} opacity={0.6} />
      </g>
    )}
  </g>
);

/**
 * 2b. RedSaluCloth — Flying (Scene 2 slow-mo) or crumpled-on-ground (Scene 4) red সালু cloth.
 */
export const RedSaluCloth: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  variant?: "flying" | "crumpled";
}> = ({ x = 0, y = 0, scale = 1, rot = 0, variant = "flying" }) => {
  const frame = useCurrentFrame();
  const flutter = variant === "flying" ? Math.sin(frame * 0.28) * 10 : 0;

  if (variant === "crumpled") {
    return (
      <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
        <ellipse cx={0} cy={4} rx={52} ry={10} fill="rgba(2, 6, 23, 0.25)" />
        <path
          d="M -46 2 C -42 -14, -14 -20, 4 -10 C 20 -22, 46 -12, 44 4 C 24 12, -26 12, -46 2 Z"
          fill="#dc2626"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <path d="M -34 0 Q -6 -8 24 2" fill="none" stroke="#fbbf24" strokeWidth={3} strokeDasharray="6 4" />
        <path d="M -18 -10 Q 0 -2 18 -8" fill="none" stroke="#991b1b" strokeWidth={2.5} />
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      <path
        d={`M -54 ${-18 + flutter * 0.5}
           C -20 ${-42 - flutter * 0.4}, 24 ${-28 + flutter * 0.6}, 58 ${-36 - flutter}
           C 48 ${8 + flutter * 0.4}, 34 ${26 - flutter * 0.5}, 12 ${18 + flutter * 0.4}
           C -16 ${34 - flutter * 0.5}, -42 ${18 + flutter * 0.3}, -54 ${-18 + flutter * 0.5} Z`}
        fill="#dc2626"
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d={`M -48 ${-12 + flutter * 0.4} Q 4 ${-24} 52 ${-28 - flutter * 0.8}`}
        fill="none"
        stroke="#fbbf24"
        strokeWidth={3.5}
        strokeDasharray="7 4"
      />
      <path
        d={`M -34 8 Q 4 ${2 + flutter * 0.2} 36 ${-4 - flutter * 0.3}`}
        fill="none"
        stroke="#991b1b"
        strokeWidth={2.5}
        opacity={0.7}
      />
    </g>
  );
};

/**
 * 3. BrokenPotteryShards — Cluster of 20 terracotta shards with painted Nakshi Kantha motifs.
 * Use `onPlate={true}` for Scene 4/5/6 plate presentation, or `variant="scattered"` / `"pile"` on ground.
 * Anchored at bottom center `y = 0`.
 */
export const BrokenPotteryShards: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  onPlate?: boolean;
  variant?: "scattered" | "pile";
}> = ({ x = 0, y = 0, scale = 1, onPlate = false, variant = "scattered" }) => {
  const scatteredShards = [
    { x: -64, y: -4, r: -24, w: 20, h: 12, motif: true },
    { x: -46, y: 6, r: 18, w: 17, h: 11, motif: false },
    { x: -32, y: -8, r: -10, w: 22, h: 14, motif: true },
    { x: -16, y: 4, r: 32, w: 18, h: 10, motif: false },
    { x: -4, y: -6, r: -18, w: 24, h: 15, motif: true },
    { x: 14, y: 8, r: 12, w: 19, h: 11, motif: true },
    { x: 28, y: -4, r: -35, w: 21, h: 13, motif: false },
    { x: 46, y: 5, r: 26, w: 16, h: 11, motif: true },
    { x: 64, y: -3, r: -15, w: 18, h: 10, motif: false },
    { x: -54, y: -14, r: 40, w: 14, h: 9, motif: false },
    { x: -22, y: -16, r: 8, w: 16, h: 10, motif: true },
    { x: 8, y: -15, r: -28, w: 15, h: 9, motif: false },
    { x: 38, y: -14, r: 22, w: 16, h: 10, motif: true },
    { x: -38, y: 12, r: -12, w: 15, h: 9, motif: false },
    { x: -8, y: 14, r: 28, w: 14, h: 9, motif: true },
    { x: 22, y: 14, r: -20, w: 15, h: 8, motif: false },
    { x: 54, y: 12, r: 15, w: 13, h: 8, motif: false },
    { x: -72, y: 5, r: -38, w: 12, h: 8, motif: false },
    { x: 74, y: 6, r: 34, w: 12, h: 8, motif: false },
    { x: 0, y: 0, r: 4, w: 22, h: 13, motif: true },
  ];

  const plateShards = scatteredShards.map((s, idx) => {
    const col = (idx % 5) - 2;
    const row = Math.floor(idx / 5);
    return {
      x: col * 13 + (row % 2) * 4,
      y: -14 - row * 4.5,
      r: ((idx * 37) % 50) - 25,
      w: s.w * 0.78,
      h: s.h * 0.78,
      motif: s.motif,
    };
  });

  const list = onPlate ? plateShards : variant === "pile" ? plateShards.map((s) => ({ ...s, y: s.y + 10 })) : scatteredShards;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {onPlate && (
        <g>
          <ellipse cx={0} cy={3} rx={52} ry={10} fill="rgba(2, 6, 23, 0.28)" />
          {/* Woven Bamboo / Brass Plate (`থালা`) */}
          <path
            d="M -52 -10 L 52 -10 L 38 0 L -38 0 Z"
            fill="#b45309"
            stroke={OUTLINE}
            strokeWidth={3.6}
          />
          <ellipse cx={0} cy={-10} rx={52} ry={12} fill="#eab308" stroke={OUTLINE} strokeWidth={3.6} />
          <ellipse cx={0} cy={-10} rx={42} ry={8.5} fill="#ca8a04" stroke={OUTLINE} strokeWidth={2.2} />
        </g>
      )}

      {/* 20 Terracotta Shards */}
      {list.map((sh, i) => (
        <g key={i} transform={`translate(${sh.x}, ${sh.y}) rotate(${sh.r})`}>
          <polygon
            points={`${-sh.w * 0.5},0 ${-sh.w * 0.2},${-sh.h * 0.6} ${sh.w * 0.45},${-sh.h * 0.35} ${sh.w * 0.5},${sh.h * 0.4} ${-sh.w * 0.25},${sh.h * 0.5}`}
            fill={i % 3 === 0 ? "#b45309" : "#c2410c"}
            stroke={OUTLINE}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          {sh.motif && (
            <path
              d={`M ${-sh.w * 0.22} 0 Q 0 ${-sh.h * 0.22} ${sh.w * 0.22} 0`}
              fill="none"
              stroke="#fef3c7"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
    </g>
  );
};

function splitPlaqueLines(text: string): [string, string] {
  if (text === PLAQUE_TEXT) {
    return ["ভুল স্বীকারের খাঁটি", "মাটি দিয়ে তৈরি"];
  }
  const words = text.trim().split(/\s+/);
  if (words.length <= 1) return [text, ""];
  const target = text.length / 2;
  let bestIdx = 1;
  let bestDiff = Infinity;
  let acc = 0;
  for (let i = 0; i < words.length - 1; i++) {
    acc += words[i].length + (i > 0 ? 1 : 0);
    const diff = Math.abs(acc - target);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i + 1;
    }
  }
  return [words.slice(0, bestIdx).join(" "), words.slice(bestIdx).join(" ")];
}

/**
 * 4. KhomaKolosh — The new 'ক্ষমা কলস' mosaic pitcher in Scene 7 (and Scene 6 finished),
 * inlaid with golden-outlined mosaic shard seams + optional pedestal & wooden plaque.
 * Anchored at bottom center `y = 0` (bottom of pedestal if `showPedestal`, else bottom of pot).
 */
export const KhomaKolosh: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  showPedestal?: boolean;
  showPlaque?: boolean;
  plaqueText?: string;
  sparkle?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  showPedestal = false,
  showPlaque = false,
  plaqueText = PLAQUE_TEXT,
  sparkle = true,
}) => {
  const frame = useCurrentFrame();
  const potYOffset = showPedestal ? -88 : 0;
  const gleam = 0.65 + Math.sin(frame * 0.18) * 0.3;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={3} rx={showPedestal ? 66 : 44} ry={10} fill="rgba(2, 6, 23, 0.3)" />

      {/* Optional Raised Fair Display Pedestal */}
      {showPedestal && (
        <g>
          <rect x={-52} y={-80} width={104} height={80} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
          <rect x={-60} y={-88} width={120} height={14} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={3.8} />
          <rect x={-56} y={-10} width={112} height={10} rx={2} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
          {/* Crimson Velvet Runner Drape */}
          <path
            d="M -38 -88 L 38 -88 L 34 -32 L 0 -16 L -34 -32 Z"
            fill="#b91c1c"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <path d="M -30 -34 L 0 -20 L 30 -34" fill="none" stroke="#fbbf24" strokeWidth={3} />
        </g>
      )}

      {/* Gleaming Mosaic Pitcher (`ক্ষমা কলস`) */}
      <g transform={`translate(0, ${potYOffset})`}>
        <ellipse cx={0} cy={-54} rx={72} ry={76} fill="#fde047" opacity={0.18 * gleam} />

        {/* Base Foot */}
        <path d="M -22 0 L -26 -10 L 26 -10 L 22 0 Z" fill="#9a3412" stroke={OUTLINE} strokeWidth={3.6} />

        {/* Main Terracotta Body */}
        <path
          d="M -24 -10 C -58 -24, -60 -76, -22 -96 L -28 -118 L 28 -118 L 22 -96 C 60 -76, 58 -24, 24 -10 Z"
          fill="#c2410c"
          stroke={OUTLINE}
          strokeWidth={4.4}
          strokeLinejoin="round"
        />

        {/* Inlaid Mosaic Tile Polygons & Golden Kintsugi Seams */}
        <g>
          <polygon points="-36,-62 -16,-78 -10,-48 -32,-42" fill="#ea580c" stroke="#fbbf24" strokeWidth={2.8} />
          <polygon points="-16,-78 14,-82 22,-54 -10,-48" fill="#9a3412" stroke="#fbbf24" strokeWidth={2.8} />
          <polygon points="14,-82 38,-62 34,-36 22,-54" fill="#d97706" stroke="#fbbf24" strokeWidth={2.8} />
          <polygon points="-32,-42 -10,-48 -4,-18 -24,-18" fill="#b45309" stroke="#fbbf24" strokeWidth={2.8} />
          <polygon points="-10,-48 22,-54 24,-18 -4,-18" fill="#c2410c" stroke="#fbbf24" strokeWidth={2.8} />
          <polygon points="22,-54 34,-36 26,-16 14,-20" fill="#9a3412" stroke="#fbbf24" strokeWidth={2.8} />

          {/* Preserved Floral Motifs inside Mosaic Shards */}
          <circle cx={4} cy={-64} r={6} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.8} />
          <circle cx={4} cy={-64} r={2.5} fill="#dc2626" />
          <circle cx={-21} cy={-56} r={4.5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.5} />
          <circle cx={10} cy={-32} r={5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.6} />
        </g>

        {/* Golden Neck Band & Flared Rim */}
        <path d="M -22 -96 Q 0 -90 22 -96" fill="none" stroke="#fbbf24" strokeWidth={4} />
        <ellipse cx={0} cy={-118} rx={29} ry={6.5} fill="#b45309" stroke={OUTLINE} strokeWidth={3.8} />
        <ellipse cx={0} cy={-119} rx={20} ry={3.8} fill="#451a03" />

        {/* Glossy Glaze Highlight */}
        <path
          d="M -32 -78 Q -38 -56 -28 -30"
          fill="none"
          stroke="#fef9c3"
          strokeWidth={4.5}
          strokeLinecap="round"
          opacity={0.72}
        />

        {/* Animated Sparkles */}
        {sparkle && (
          <g fill="#fef08a" opacity={gleam}>
            <polygon points="-48,-96 -45,-88 -37,-85 -45,-82 -48,-74 -51,-82 -59,-85 -51,-88" />
            <polygon points="48,-76 50,-70 56,-68 50,-66 48,-60 46,-66 40,-68 46,-70" />
          </g>
        )}
      </g>

      {/* Optional Wooden Plaque (`ভুল স্বীকারের খাঁটি মাটি দিয়ে তৈরি`) */}
      {showPlaque && (() => {
        const [line1, line2] = splitPlaqueLines(plaqueText);
        return (
          <g transform="translate(114, -34)">
            <ellipse cx={0} cy={36} rx={72} ry={8} fill="rgba(2, 6, 23, 0.26)" />
            {/* Wooden Stand Legs */}
            <line x1={-44} y1={0} x2={-52} y2={34} stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
            <line x1={44} y1={0} x2={52} y2={34} stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
            <line x1={-44} y1={0} x2={-52} y2={34} stroke="#78350f" strokeWidth={3.5} strokeLinecap="round" />
            <line x1={44} y1={0} x2={52} y2={34} stroke="#78350f" strokeWidth={3.5} strokeLinecap="round" />
            {/* Plaque Board */}
            <rect x={-108} y={-36} width={216} height={64} rx={7} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
            <rect x={-100} y={-29} width={200} height={50} rx={4} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
            <text
              x={0}
              y={-6}
              textAnchor="middle"
              fill="#451a03"
              fontFamily="'Hind Siliguri', sans-serif"
              fontWeight={700}
              fontSize={13.5}
            >
              {line1}
            </text>
            {line2 && (
              <text
                x={0}
                y={14}
                textAnchor="middle"
                fill="#451a03"
                fontFamily="'Hind Siliguri', sans-serif"
                fontWeight={700}
                fontSize={13.5}
              >
                {line2}
              </text>
            )}
          </g>
        );
      })()}
    </g>
  );
};

/**
 * 5. BambooMacha — High wooden/bamboo loft (`মাচা`) shelf holding pots in the courtyard/veranda.
 * Shelf surface sits at `y = -156` in local coords (so at `y = 695`, shelf top is `y = 539`).
 * Anchored at ground `y = 0`.
 */
export const BambooMacha: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  /** Subtle shake/tilt when Chutu's elbow slams into the leg in Scene 2 */
  tiltDeg?: number;
  showSidePots?: boolean;
  children?: React.ReactNode;
}> = ({ x = 0, y = 0, scale = 1, tiltDeg = 0, showSidePots = true, children }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={3} rx={118} ry={12} fill="rgba(2, 6, 23, 0.28)" />

    <g transform={`rotate(${tiltDeg})`}>
      {/* Four Sturdy Bamboo Support Posts */}
      {[-92, -62, 62, 92].map((px, i) => (
        <g key={i}>
          <rect
            x={px - 7}
            y={-158}
            width={14}
            height={158}
            rx={3}
            fill={i === 1 || i === 2 ? "#854d0e" : "#ca8a04"}
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          {[-110, -60, -20].map((ky) => (
            <line key={ky} x1={px - 7} y1={ky} x2={px + 7} y2={ky} stroke="#78350f" strokeWidth={2.5} />
          ))}
        </g>
      ))}

      {/* Cross Braces */}
      <line x1={-90} y1={-48} x2={90} y2={-48} stroke={OUTLINE} strokeWidth={8} strokeLinecap="round" />
      <line x1={-90} y1={-48} x2={90} y2={-48} stroke="#a16207" strokeWidth={4} strokeLinecap="round" />

      {/* Slatted Bamboo Shelf Deck (top surface at y = -156) */}
      <rect x={-114} y={-160} width={228} height={16} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={4.2} />
      <line x1={-110} y1={-152} x2={110} y2={-152} stroke="#fde68a" strokeWidth={2.2} opacity={0.45} />

      {/* Jute Rope Lashing Knots */}
      {[-92, 92].map((kx) => (
        <g key={kx} transform={`translate(${kx}, -152)`}>
          <rect x={-10} y={-9} width={20} height={18} rx={4} fill="#d97706" stroke={OUTLINE} strokeWidth={2.5} />
          <line x1={-8} y1={-6} x2={8} y2={6} stroke="#78350f" strokeWidth={2.2} />
          <line x1={8} y1={-6} x2={-8} y2={6} stroke="#78350f" strokeWidth={2.2} />
        </g>
      ))}

      {/* Optional Small Clay Cups/Pots on Side of Shelf */}
      {showSidePots && (
        <g transform="translate(-70, -160)">
          <path d="M -14 0 C -22 -14, -18 -34, -8 -40 L 8 -40 C 18 -34, 22 -14, 14 0 Z" fill="#9a3412" stroke={OUTLINE} strokeWidth={3.2} />
          <ellipse cx={0} cy={-40} rx={10} ry={3} fill="#7c2d12" stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      )}

      {/* Slot for placing ShantiKolosh or RedSalu on shelf (`translate(0, -160)`) */}
      <g transform="translate(10, -160)">{children}</g>
    </g>
  </g>
);

/**
 * 6. StrawBundleAndKiln — Clay pottery kiln (`মাটির চুলা`) with `charredBase={true}` soot apron
 * & organic glowing embers, paired with a dry golden straw bundle (`খড়ের গাদা`).
 * Anchored at ground `y = 0`.
 */
export const StrawBundleAndKiln: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  lit?: boolean;
  charredBase?: boolean;
  /** 1 = full neat straw bundle, 0.25 = heavily chewed/scattered by goat */
  strawAmount?: number;
  showStraw?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  lit = true,
  charredBase = true,
  strawAmount = 1,
  showStraw = true,
}) => {
  const frame = useCurrentFrame();
  const flicker = 0.85 + Math.sin(frame * 0.36) * 0.15;
  const strawScale = Math.max(0.28, Math.min(1.15, strawAmount));

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={-30} cy={3} rx={92} ry={13} fill="rgba(2, 6, 23, 0.3)" />

      {/* Charred Earth Base Apron (`charredBase` hard rule — no floating flames!) */}
      {charredBase && (
        <ellipse cx={-48} cy={0} rx={58} ry={11} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.8} opacity={0.85} />
      )}

      {/* Dome Clay Kiln (`মাটির চুলা`) */}
      <g transform="translate(-48, 0)">
        {/* Chimney Vent */}
        <path d="M -16 -96 L -14 -128 L 14 -128 L 16 -96 Z" fill="#92400e" stroke={OUTLINE} strokeWidth={3.8} />
        <ellipse cx={0} cy={-128} rx={15} ry={4.5} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />

        {/* Kiln Dome */}
        <path
          d="M -62 0 C -64 -74, -36 -104, 0 -104 C 36 -104, 64 -74, 62 0 Z"
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={4.4}
        />
        <path
          d="M 10 -102 C 42 -96, 58 -68, 56 0 L 24 0 C 30 -56, 20 -88, 10 -102 Z"
          fill="rgba(15, 23, 42, 0.16)"
        />
        {/* Soot Streaks above Stoking Arch */}
        <path d="M -20 -44 Q 0 -64 20 -44" fill="none" stroke="#1e293b" strokeWidth={8} opacity={0.45} strokeLinecap="round" />

        {/* Arched Stoking Mouth */}
        <path
          d="M -26 0 L -26 -28 C -26 -46, 26 -46, 26 -28 L 26 0 Z"
          fill="#0f172a"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />

        {/* Grounded Ember Bed & Organic Multi-Lobe Flame inside Mouth */}
        {lit && (
          <g>
            <ellipse cx={0} cy={-4} rx={22} ry={5} fill="#7c2d12" />
            <ellipse cx={0} cy={-6} rx={17} ry={4} fill="#ea580c" opacity={flicker} />
            <path
              d={`M -14 -4 C -16 -22, -6 -32, -4 -14 C -2 -36, 8 -34, 6 -16 C 12 -28, 18 -18, 14 -4 Z`}
              fill="#f97316"
              opacity={flicker}
            />
            <path
              d={`M -8 -4 C -8 -16, 0 -22, 2 -12 C 6 -20, 10 -14, 8 -4 Z`}
              fill="#fde047"
              opacity={flicker}
            />
            {/* Soft Heat Smoke from Chimney */}
            {[0, 1].map((i) => {
              const cyc = ((frame + i * 24) % 48) / 48;
              return (
                <ellipse
                  key={i}
                  cx={Math.sin(cyc * 4 + i) * 8}
                  cy={-136 - cyc * 42}
                  rx={10 + cyc * 12}
                  ry={6 + cyc * 6}
                  fill="#e2e8f0"
                  opacity={(1 - cyc) * 0.35}
                />
              );
            })}
          </g>
        )}
      </g>

      {/* Dry Golden Straw Bundle (`খড়ের গাদা`) */}
      {showStraw && (
        <g transform={`translate(56, 0) scale(${strawScale})`}>
          <ellipse cx={0} cy={2} rx={48} ry={9} fill="rgba(2, 6, 23, 0.25)" />
          <path
            d="M -46 0 C -44 -36, -16 -52, 0 -50 C 18 -52, 44 -34, 46 0 Z"
            fill="#eab308"
            stroke={OUTLINE}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          {/* Straw Strands */}
          {[-26, -12, 4, 18, 30].map((sx, idx) => (
            <line
              key={idx}
              x1={sx}
              y1={-4}
              x2={sx * 0.6}
              y2={-42 + (idx % 2) * 6}
              stroke="#a16207"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          ))}
          {/* Scattered Chewed Wisps when goat munches */}
          {strawAmount < 0.9 && (
            <g stroke="#ca8a04" strokeWidth={2.8} strokeLinecap="round">
              <line x1={-56} y1={-4} x2={-42} y2={2} />
              <line x1={48} y1={-6} x2={64} y2={0} />
              <line x1={38} y1={4} x2={54} y2={6} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/**
 * 7. BroomProp — Rural coconut-frond yard broom (`ঝাড়ু`).
 * Anchored at bottom bristles `y = 0` (handle extends upward to `y = -115`).
 */
export const BroomProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Splayed Coconut-Rib Bristles */}
    <path
      d="M -18 0 L -8 -58 L 8 -58 L 18 0 Q 0 5 -18 0 Z"
      fill="#eab308"
      stroke={OUTLINE}
      strokeWidth={3.6}
      strokeLinejoin="round"
    />
    {[-10, -4, 4, 10].map((bx) => (
      <line key={bx} x1={bx * 0.5} y1={-56} x2={bx} y2={0} stroke="#854d0e" strokeWidth={2} />
    ))}
    {/* Tied Jute Collar & Bamboo Handle */}
    <rect x={-9} y={-64} width={18} height={10} rx={3} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.8} />
    <rect x={-4.5} y={-118} width={9} height={56} rx={4} fill="#a16207" stroke={OUTLINE} strokeWidth={3.4} />
  </g>
);

/**
 * 8. BambooStickProp — Knotted bamboo stick (`বাঁশের লাঠি`) for Moti / Scene 4-5.
 * Anchored at bottom `y = 0`, extending upward to `y = -132`.
 */
export const BambooStickProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  groundShadow?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, groundShadow = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {groundShadow && <ellipse cx={0} cy={4} rx={58} ry={8} fill="rgba(2, 6, 23, 0.25)" />}
    <g transform={`rotate(${rot})`}>
      <rect x={-5.5} y={-132} width={11} height={132} rx={5} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.8} />
      {[-104, -72, -38].map((ky) => (
        <line key={ky} x1={-6} y1={ky} x2={6} y2={ky} stroke="#78350f" strokeWidth={3} />
      ))}
      <line x1={-2} y1={-124} x2={-2} y2={-8} stroke="#fef08a" strokeWidth={2} opacity={0.45} />
    </g>
  </g>
);

/**
 * 9. WetClayLoad — Woven bamboo basket heaped with wet river clay (`ভেজা কাদামাটির বোঝা`).
 * Anchored at bottom of basket `y = 0`.
 */
export const WetClayLoad: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Wet Glistening Clay Heap */}
    <path
      d="M -36 -24 C -36 -56, -8 -62, 0 -54 C 12 -64, 38 -52, 36 -24 Z"
      fill="#78350f"
      stroke={OUTLINE}
      strokeWidth={3.8}
    />
    <path d="M -20 -44 Q -6 -52 6 -42" fill="none" stroke="#d97706" strokeWidth={3} opacity={0.5} strokeLinecap="round" />
    {/* Woven Bamboo Basket */}
    <path
      d="M -42 -26 L 42 -26 L 30 0 C 16 4, -16 4, -30 0 Z"
      fill="#b45309"
      stroke={OUTLINE}
      strokeWidth={3.8}
    />
    {[-22, -8, 8, 22].map((wx) => (
      <line key={wx} x1={wx} y1={-26} x2={wx * 0.72} y2={0} stroke="#451a03" strokeWidth={2.2} />
    ))}
    <rect x={-45} y={-30} width={90} height={8} rx={4} fill="#d97706" stroke={OUTLINE} strokeWidth={3.2} />
  </g>
);

/**
 * 10. JuteRopeLoop — Coiled braided jute rope (`পাটের দড়ি`).
 * Anchored at center `y = 0`.
 */
export const JuteRopeLoop: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <ellipse cx={0} cy={0} rx={26} ry={16} fill="none" stroke={OUTLINE} strokeWidth={11} />
    <ellipse cx={0} cy={0} rx={26} ry={16} fill="none" stroke="#ca8a04" strokeWidth={6} />
    <ellipse cx={3} cy={3} rx={22} ry={13} fill="none" stroke="#a16207" strokeWidth={3} strokeDasharray="5 4" />
    <path d="M 16 12 Q 28 24 38 30" fill="none" stroke={OUTLINE} strokeWidth={8} strokeLinecap="round" />
    <path d="M 16 12 Q 28 24 38 30" fill="none" stroke="#ca8a04" strokeWidth={4.5} strokeLinecap="round" />
  </g>
);

/**
 * 11. RasgullaPlate — Scene 7 celebration sweet plate piled with syrup-glossy rasgullas (`রসগোল্লা`).
 * Anchored at bottom `y = 0`.
 */
export const RasgullaPlate: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
}> = ({ x = 0, y = 0, scale = 1 }) => {
  const sweets = [
    { cx: -18, cy: -14, r: 9.5 },
    { cx: 0, cy: -13, r: 10 },
    { cx: 18, cy: -14, r: 9.5 },
    { cx: -9, cy: -24, r: 9.5 },
    { cx: 9, cy: -24, r: 9.5 },
    { cx: 0, cy: -33, r: 9 },
  ];
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={2} rx={40} ry={7} fill="rgba(2, 6, 23, 0.25)" />
      {/* Clay/Brass Bowl-Plate */}
      <path d="M -38 -10 L 38 -10 L 26 0 L -26 0 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={3.4} />
      <ellipse cx={0} cy={-10} rx={38} ry={8} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.4} />
      {/* Syrupy White Rasgullas */}
      {sweets.map((sw, i) => (
        <g key={i}>
          <circle cx={sw.cx} cy={sw.cy} r={sw.r} fill="#fefce8" stroke={OUTLINE} strokeWidth={2.8} />
          <circle cx={sw.cx - 3} cy={sw.cy - 3} r={2.8} fill="#ffffff" />
        </g>
      ))}
    </g>
  );
};

/**
 * 12. MudPuddle — Wet slippery clay puddle (`কাদামাটির ডোবা`) for Scene 2 slip.
 * Supports `splashProgress` (0..1) for comical mud splash droplets.
 * Anchored at puddle center `y = 0`.
 */
export const MudPuddle: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  splashProgress?: number;
}> = ({ x = 0, y = 0, scale = 1, splashProgress = 0 }) => {
  const sp = Math.max(0, Math.min(1, splashProgress));
  const arcY = Math.sin(sp * Math.PI);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Muddy Rim */}
      <path
        d="M -118 2 C -124 -18, -54 -26, 4 -22 C 62 -28, 124 -16, 118 4 C 110 22, 42 26, -8 22 C -62 28, -112 18, -118 2 Z"
        fill="#57361a"
        stroke={OUTLINE}
        strokeWidth={3.6}
      />
      {/* Wet Mud Pool */}
      <ellipse cx={0} cy={0} rx={96} ry={16} fill="#78350f" />
      <ellipse cx={-12} cy={-2} rx={62} ry={9} fill="#92400e" opacity={0.75} />
      {/* Glossy Sky Sheen */}
      <path d="M -52 -5 Q -10 -10 38 -4" fill="none" stroke="#fef3c7" strokeWidth={3} opacity={0.45} strokeLinecap="round" />

      {/* Animated Mud Splash Droplets when Chutu slips! */}
      {sp > 0 && sp < 1 && (
        <g opacity={1 - sp * 0.65}>
          {[
            { dx: -76, h: 86, r: 9 },
            { dx: -42, h: 112, r: 11 },
            { dx: -8, h: 124, r: 8 },
            { dx: 34, h: 108, r: 11 },
            { dx: 72, h: 82, r: 9 },
          ].map((d, i) => (
            <ellipse
              key={i}
              cx={d.dx * (0.4 + sp * 0.8)}
              cy={-arcY * d.h}
              rx={d.r}
              ry={d.r * 1.25}
              fill="#78350f"
              stroke={OUTLINE}
              strokeWidth={2.5}
            />
          ))}
        </g>
      )}
    </g>
  );
};
