import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { CinematicVignette } from "../../../components/Atmosphere";
import { CARTOON_SPRINGS } from "../../../lib/cartoonMotion";
import {
  END_CARD_TEXT,
  FPS,
  STORY_SUBTITLE,
  STORY_TITLE,
} from "../storyData";

const OUTLINE = "#0f172a";
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

// ===========================================================================
// 1. RebarCageProp — লোহার ভারী রডের খাঁচা (Scene 1)
// ===========================================================================

export const RebarCageProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  showShadow?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, showShadow = true }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={6} rx={78} ry={12} fill="rgba(2, 6, 23, 0.3)" />
    )}
    {/* Longitudinal Steel Rods */}
    {[-36, -16, 4, 24].map((ry, i) => (
      <rect
        key={i}
        x={-78}
        y={ry}
        width={156}
        height={8}
        rx={3}
        fill={i % 2 === 0 ? "#475569" : "#7c2d12"}
        stroke={OUTLINE}
        strokeWidth={3}
      />
    ))}
    {/* Square Stirrup Ties */}
    {[-54, -18, 18, 54].map((rx, i) => (
      <rect
        key={i}
        x={rx - 4}
        y={-42}
        width={8}
        height={78}
        rx={2}
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={2.5}
      />
    ))}
  </g>
);

// ===========================================================================
// 2. WaterBottleProp — তপ্ত প্লাস্টিকের পানির বোতল (Scene 1)
// ===========================================================================

export const WaterBottleProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  hotSteam?: boolean;
  showShadow?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  hotSteam = true,
  showShadow = false,
}) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={4} rx={16} ry={5} fill="rgba(2, 6, 23, 0.25)" />
      )}
      {/* Plastic Body */}
      <path
        d="M -12 -46 L 12 -46 L 14 -12 L 12 0 L -12 0 L -14 -12 Z"
        fill="#bae6fd"
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
        opacity={0.92}
      />
      {/* Warm Water Inside */}
      <rect
        x={-11}
        y={-22}
        width={22}
        height={20}
        rx={2}
        fill="#38bdf8"
        opacity={0.78}
      />
      {/* Bottle Ribs & Label Band */}
      <rect
        x={-13}
        y={-36}
        width={26}
        height={11}
        fill="#0284c7"
        stroke={OUTLINE}
        strokeWidth={2}
      />
      {/* Neck & Cap */}
      <rect
        x={-7}
        y={-56}
        width={14}
        height={10}
        rx={2}
        fill="#e0f2fe"
        stroke={OUTLINE}
        strokeWidth={2.6}
      />
      <rect
        x={-8}
        y={-64}
        width={16}
        height={8}
        rx={2}
        fill="#ef4444"
        stroke={OUTLINE}
        strokeWidth={2.6}
      />
      {/* Heat Shimmer Steam */}
      {hotSteam &&
        [0, 1].map((i) => {
          const cyc = ((frame + i * 18) % 36) / 36;
          const sy = -68 - cyc * 24;
          const sx = (i === 0 ? -4 : 4) + Math.sin(cyc * Math.PI * 2) * 3;
          return (
            <path
              key={i}
              d={`M ${sx} ${sy} Q ${sx - 4} ${sy - 7} ${sx} ${sy - 14}`}
              fill="none"
              stroke="#fef3c7"
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={Math.sin(cyc * Math.PI) * 0.72}
            />
          );
        })}
    </g>
  );
};

// ===========================================================================
// 3. TiffinBoxProp — ভাঙা টিফিন বক্স (ভাত-ডাল সহ) (Scenes 1 & 3)
// ===========================================================================

export const TiffinBoxProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  open?: boolean;
  showShadow?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  open = true,
  showShadow = true,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={4} rx={36} ry={8} fill="rgba(2, 6, 23, 0.26)" />
    )}
    {/* Lower Steel Bowl */}
    <path
      d="M -28 -26 L 28 -26 L 24 0 C 20 5, -20 5, -24 0 Z"
      fill="#94a3b8"
      stroke={OUTLINE}
      strokeWidth={3.6}
      strokeLinejoin="round"
    />
    {/* Dent crease */}
    <path
      d="M -18 -14 L -8 -8 L -14 -4"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={2}
    />
    {open ? (
      <g>
        {/* Rice & Dal Mound */}
        <ellipse
          cx={0}
          cy={-26}
          rx={26}
          ry={8}
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={2.6}
        />
        <ellipse cx={6} cy={-26} rx={12} ry={5} fill="#f59e0b" />
        {/* Open Lid Tilted Beside */}
        <g transform="translate(36, -6) rotate(24)">
          <rect
            x={-22}
            y={-8}
            width={44}
            height={10}
            rx={3}
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <path
            d="M -10 -8 Q 0 -16, 10 -8"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
        </g>
      </g>
    ) : (
      <g>
        {/* Upper Tier + Closed Lid */}
        <rect
          x={-28}
          y={-46}
          width={56}
          height={20}
          rx={3}
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        <rect
          x={-31}
          y={-52}
          width={62}
          height={8}
          rx={3}
          fill="#e2e8f0"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        <path
          d="M -31 -48 L -36 -48 L -36 -8 L 36 -8 L 36 -48 L 31 -48"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={3}
        />
      </g>
    )}
  </g>
);

// ===========================================================================
// 4. CrackedPhoneProp — স্ক্রিন ভাঙা পুরানো ফোন (Scenes 1, 4, 5)
// ===========================================================================

export const CrackedPhoneProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  screenOn?: boolean;
  showShadow?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  screenOn = true,
  showShadow = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={4} rx={20} ry={5} fill="rgba(2, 6, 23, 0.28)" />
    )}
    <rect
      x={-16}
      y={-30}
      width={32}
      height={58}
      rx={5}
      fill="#1e293b"
      stroke={OUTLINE}
      strokeWidth={3.4}
    />
    <rect
      x={-13}
      y={-24}
      width={26}
      height={44}
      rx={2}
      fill={screenOn ? "#38bdf8" : "#0f172a"}
      stroke={OUTLINE}
      strokeWidth={2}
    />
    {/* Spiderweb Screen Cracks */}
    <g stroke="#f8fafc" strokeWidth={1.6} opacity={0.85}>
      <path d="M -12 -18 L -2 -8 L 10 -14 M -2 -8 L 4 8 L 12 14 M -2 -8 L -11 6" fill="none" />
    </g>
  </g>
);

// ===========================================================================
// 5. RedMotorbikeProp — নতুন লাল মোটরবাইক (Scene 2 Background Dirt Road)
// ===========================================================================

export const RedMotorbikeProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  wheelSpinDeg?: number;
  speed?: number;
  exhaustPuffs?: boolean;
  showShadow?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  flip = false,
  wheelSpinDeg,
  speed = 18,
  exhaustPuffs = true,
  showShadow = true,
}) => {
  const frame = useCurrentFrame();
  const spin = wheelSpinDeg ?? (frame * speed) % 360;

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${flip ? -scale : scale}, ${scale})`}
    >
      {showShadow && (
        <ellipse cx={0} cy={4} rx={102} ry={12} fill="rgba(2, 6, 23, 0.28)" />
      )}

      {/* Animated Exhaust Dust Puffs Behind Rear Wheel */}
      {exhaustPuffs &&
        [0, 1, 2].map((i) => {
          const cyc = ((frame + i * 9) % 27) / 27;
          const px = -92 - cyc * 72;
          const py = -18 - cyc * 14 + Math.sin(cyc * 6) * 4;
          const r = 8 + cyc * 16;
          return (
            <circle
              key={i}
              cx={px}
              cy={py}
              r={r}
              fill="#d6bc96"
              opacity={(1 - cyc) * 0.55}
            />
          );
        })}

      {/* Rear & Front Spoked Alloy Wheels */}
      {[-58, 58].map((wx) => (
        <g key={wx} transform={`translate(${wx}, -28)`}>
          <circle cx={0} cy={0} r={28} fill="#1e293b" stroke={OUTLINE} strokeWidth={4.2} />
          <circle cx={0} cy={0} r={17} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.6} />
          <g transform={`rotate(${spin})`} stroke={OUTLINE} strokeWidth={2.2}>
            {[0, 60, 120].map((ang) => (
              <line key={ang} x1={-16} y1={0} x2={16} y2={0} transform={`rotate(${ang})`} />
            ))}
          </g>
          <circle cx={0} cy={0} r={5} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
        </g>
      ))}

      {/* Exhaust Silencer */}
      <path
        d="M -78 -24 L -12 -22 L -4 -30 L -74 -34 Z"
        fill="#cbd5e1"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      {/* Engine & Frame */}
      <rect
        x={-22}
        y={-52}
        width={44}
        height={28}
        rx={5}
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={3.6}
      />
      {/* Front Fork */}
      <line x1={58} y1={-28} x2={34} y2={-86} stroke="#cbd5e1" strokeWidth={8} strokeLinecap="round" />
      <line x1={58} y1={-28} x2={34} y2={-86} stroke={OUTLINE} strokeWidth={3.2} strokeLinecap="round" />

      {/* Glossy Red Fuel Tank & Fairing */}
      <path
        d="M -68 -64 L -10 -66 L 24 -78 C 42 -78, 52 -64, 42 -52 L -20 -46 L -64 -52 Z"
        fill="#dc2626"
        stroke={OUTLINE}
        strokeWidth={4.2}
        strokeLinejoin="round"
      />
      <path
        d="M 2 -68 L 30 -72"
        stroke="#fca5a5"
        strokeWidth={4}
        strokeLinecap="round"
      />
      {/* Black Leather Seat */}
      <path
        d="M -64 -66 C -52 -78, -22 -76, -8 -66 L -12 -56 L -64 -58 Z"
        fill="#0f172a"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      {/* Headlight & Handlebars */}
      <path
        d="M 32 -86 L 22 -96 L 44 -94"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <ellipse cx={50} cy={-74} rx={10} ry={8} fill="#fef08a" stroke={OUTLINE} strokeWidth={3} />

      {/* Rider Silhouette on Motorbike */}
      <g>
        <path
          d="M -28 -68 L -14 -116 L 14 -112 L 2 -66 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        <line x1={4} y1={-106} x2={28} y2={-92} stroke="#0f172a" strokeWidth={10} strokeLinecap="round" />
        {/* Sport Helmet */}
        <circle cx={-2} cy={-132} r={19} fill="#ef4444" stroke={OUTLINE} strokeWidth={3.8} />
        <path d="M 4 -138 L 17 -134 L 15 -124 L 2 -126 Z" fill="#0f172a" />
      </g>
    </g>
  );
};

// ===========================================================================
// 6. WinnowingKulaProp — চাল ঝাড়ার কুলা (Scene 2 Sufiya)
// ===========================================================================

export const WinnowingKulaProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  withRice?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = -10, withRice = true }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Woven Bamboo Tray */}
    <path
      d="M -38 -10 C -42 -28, 36 -26, 44 -6 C 48 8, 30 22, 0 22 C -26 22, -38 8, -38 -10 Z"
      fill="#d97706"
      stroke={OUTLINE}
      strokeWidth={3.6}
    />
    <path
      d="M -32 -8 C -34 -20, 30 -18, 36 -4 C 38 6, 24 16, 0 16 C -20 16, -32 6, -32 -8 Z"
      fill="#f59e0b"
      stroke={OUTLINE}
      strokeWidth={2.2}
    />
    {/* Bamboo weave crosshatch */}
    <g stroke="#92400e" strokeWidth={1.6} opacity={0.55}>
      <line x1={-22} y1={-10} x2={22} y2={10} />
      <line x1={-12} y1={-14} x2={28} y2={4} />
      <line x1={-22} y1={8} x2={18} y2={-12} />
    </g>
    {withRice && (
      <g>
        <ellipse cx={-4} cy={2} rx={18} ry={8} fill="#fefce8" stroke={OUTLINE} strokeWidth={1.8} />
        <circle cx={-8} cy={-1} r={2} fill="#fde68a" />
        <circle cx={4} cy={3} r={2} fill="#fde68a" />
      </g>
    )}
  </g>
);

// ===========================================================================
// 7. TeacupProp & ShatteredCupPieces (Scenes 2 & 5)
// ===========================================================================

export const TeacupProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  steaming?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, steaming = true }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Saucer */}
      <ellipse cx={0} cy={4} rx={22} ry={5.5} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.6} />
      {/* Handle */}
      <path
        d="M 12 -15 C 22 -15, 22 -3, 12 -3"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={3.4}
      />
      {/* Ceramic Cup */}
      <path
        d="M -14 -18 L 14 -18 L 10 2 L -10 2 Z"
        fill="#f8fafc"
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      <ellipse cx={0} cy={-18} rx={14} ry={4} fill="#92400e" stroke={OUTLINE} strokeWidth={2} />
      {/* Floral stripe */}
      <circle cx={0} cy={-8} r={3} fill="#e11d48" />
      {steaming &&
        [0, 1].map((i) => {
          const cyc = ((frame + i * 16) % 32) / 32;
          const sy = -22 - cyc * 20;
          const sx = (i === 0 ? -4 : 5) + Math.sin(cyc * Math.PI * 2) * 3;
          return (
            <path
              key={i}
              d={`M ${sx} ${sy} Q ${sx - 3} ${sy - 6} ${sx} ${sy - 12}`}
              fill="none"
              stroke="#fefce8"
              strokeWidth={2}
              strokeLinecap="round"
              opacity={Math.sin(cyc * Math.PI) * 0.68}
            />
          );
        })}
    </g>
  );
};

export const ShatteredCupPieces: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
}> = ({ x = 0, y = 0, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Spilled Tea Puddle */}
    <ellipse cx={4} cy={3} rx={42} ry={10} fill="#78350f" opacity={0.78} />
    <ellipse cx={-12} cy={7} rx={18} ry={5} fill="#92400e" opacity={0.65} />
    {/* Ceramic Shards */}
    <polygon
      points="-22,-4 -8,-10 -4,2 -18,5"
      fill="#f8fafc"
      stroke={OUTLINE}
      strokeWidth={2.5}
    />
    <polygon
      points="6,-6 20,-2 14,8 2,3"
      fill="#e2e8f0"
      stroke={OUTLINE}
      strokeWidth={2.5}
    />
    <polygon
      points="-2,8 8,4 12,12 -4,12"
      fill="#f8fafc"
      stroke={OUTLINE}
      strokeWidth={2.2}
    />
    {/* Broken Handle Ring */}
    <path
      d="M 24 -4 C 34 -4, 34 8, 22 8"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={3}
      strokeLinecap="round"
    />
  </g>
);

// ===========================================================================
// 8. EmptyWalletProp — খালি মানিব্যাগ (Scene 4 beside Sumon)
// ===========================================================================

export const EmptyWalletProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  showShadow?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = -12, showShadow = true }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={5} rx={30} ry={7} fill="rgba(2, 6, 23, 0.3)" />
    )}
    {/* Open Bifold Leather Flaps */}
    <path
      d="M -28 -14 L 0 -10 L 28 -18 L 32 4 L 0 10 L -26 4 Z"
      fill="#451a03"
      stroke={OUTLINE}
      strokeWidth={3.4}
      strokeLinejoin="round"
    />
    {/* Empty Inner Cash Pocket Gap */}
    <path
      d="M -22 -12 L 0 -8 L 24 -14"
      fill="none"
      stroke="#0f172a"
      strokeWidth={4}
    />
    {/* Empty Card Slots */}
    <rect x={-22} y={-6} width={18} height={6} rx={1} fill="#78350f" stroke={OUTLINE} strokeWidth={1.6} />
    <rect x={4} y={-8} width={18} height={6} rx={1} fill="#78350f" stroke={OUTLINE} strokeWidth={1.6} />
  </g>
);

// ===========================================================================
// 9. FallingRockProp & MudSplash (Scene 5 Rock Slip)
// ===========================================================================

export const FallingRockProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  showMotionStreaks?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, showMotionStreaks = true }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showMotionStreaks && (
      <g stroke="#cbd5e1" strokeWidth={3} strokeLinecap="round" opacity={0.62}>
        <line x1={-26} y1={-40} x2={-26} y2={-86} />
        <line x1={4} y1={-46} x2={4} y2={-98} />
        <line x1={28} y1={-36} x2={28} y2={-78} />
      </g>
    )}
    <polygon
      points="-42,-14 -24,-42 18,-38 44,-10 34,26 -12,34 -40,16"
      fill="#64748b"
      stroke={OUTLINE}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
    <polygon
      points="-12,-28 18,-32 34,-8 12,10 -18,4"
      fill="#94a3b8"
      opacity={0.55}
    />
    <path
      d="M -22 6 L -4 14 L 16 -4"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={2.5}
    />
  </g>
);

export const MudSplash: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  progress?: number;
}> = ({ x = 0, y = 0, scale = 1, progress = 0.5 }) => {
  const spread = 16 + progress * 58;
  const rise = Math.sin(Math.min(1, progress) * Math.PI) * 52;
  const alpha = Math.max(0, 1 - progress * 0.85);
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      opacity={alpha}
    >
      {[-1.2, -0.6, 0, 0.6, 1.2].map((dir, i) => (
        <ellipse
          key={i}
          cx={dir * spread}
          cy={-rise * (1 - Math.abs(dir) * 0.28)}
          rx={8 - progress * 3}
          ry={12 - progress * 4}
          fill="#57361a"
          stroke={OUTLINE}
          strokeWidth={2.2}
        />
      ))}
    </g>
  );
};

// ===========================================================================
// 10. SweetBoxProp & VillageCycleVanProp (Scene 6 Member Arrival)
// ===========================================================================

export const SweetBoxProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  showShadow?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, showShadow = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {showShadow && (
      <ellipse cx={0} cy={4} rx={24} ry={5} fill="rgba(2, 6, 23, 0.25)" />
    )}
    <rect
      x={-22}
      y={-18}
      width={44}
      height={24}
      rx={4}
      fill="#fca5a5"
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    <rect
      x={-24}
      y={-22}
      width={48}
      height={7}
      rx={3}
      fill="#fef08a"
      stroke={OUTLINE}
      strokeWidth={2.6}
    />
    {/* Tied Ribbon & Knot */}
    <line x1={0} y1={-22} x2={0} y2={6} stroke="#dc2626" strokeWidth={3.5} />
    <line x1={-22} y1={-6} x2={22} y2={-6} stroke="#dc2626" strokeWidth={2.8} />
    <circle cx={0} cy={-24} r={4.5} fill="#dc2626" stroke={OUTLINE} strokeWidth={2} />
  </g>
);

export const VillageCycleVanProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  wheelSpinDeg?: number;
  showShadow?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  flip = false,
  wheelSpinDeg = 0,
  showShadow = true,
}) => (
  <g
    transform={`translate(${x}, ${y}) scale(${flip ? -scale : scale}, ${scale})`}
  >
    {showShadow && (
      <ellipse cx={0} cy={5} rx={138} ry={13} fill="rgba(2, 6, 23, 0.28)" />
    )}

    {/* Rear & Front Spoked Van Wheels */}
    {[-84, 88].map((wx) => (
      <g key={wx} transform={`translate(${wx}, -34)`}>
        <circle cx={0} cy={0} r={34} fill="none" stroke={OUTLINE} strokeWidth={7.5} />
        <circle cx={0} cy={0} r={34} fill="none" stroke="#334155" strokeWidth={3.8} />
        <g transform={`rotate(${wheelSpinDeg})`} stroke="#94a3b8" strokeWidth={2}>
          {[0, 45, 90, 135].map((ang) => (
            <line key={ang} x1={-29} y1={0} x2={29} y2={0} transform={`rotate(${ang})`} />
          ))}
        </g>
        <circle cx={0} cy={0} r={5.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.4} />
      </g>
    ))}

    {/* Wooden Flatbed Cargo Deck (Back) */}
    <rect
      x={-122}
      y={-64}
      width={126}
      height={18}
      rx={4}
      fill="#b45309"
      stroke={OUTLINE}
      strokeWidth={4}
    />
    <rect
      x={-116}
      y={-72}
      width={114}
      height={10}
      rx={3}
      fill="#15803d"
      stroke={OUTLINE}
      strokeWidth={2.8}
    />

    {/* Steel Tricycle Frame & Pedal Crank */}
    <path
      d="M -64 -46 L 26 -46 L 88 -34 M 26 -46 L 44 -94 L 78 -92 L 88 -34 M 44 -94 L 18 -92 L 26 -46"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={7.5}
      strokeLinejoin="round"
    />
    <path
      d="M -64 -46 L 26 -46 L 88 -34 M 26 -46 L 44 -94 L 78 -92 L 88 -34 M 44 -94 L 18 -92 L 26 -46"
      fill="none"
      stroke="#0284c7"
      strokeWidth={3.8}
      strokeLinejoin="round"
    />

    {/* Rider Saddle & Handlebar */}
    <path
      d="M 8 -96 C 12 -104, 34 -104, 36 -94 L 10 -92 Z"
      fill="#78350f"
      stroke={OUTLINE}
      strokeWidth={3}
    />
    <path
      d="M 78 -92 L 74 -116 C 74 -124, 92 -124, 94 -116"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={5.5}
      strokeLinecap="round"
    />
    <circle cx={84} cy={-122} r={5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
  </g>
);

// ===========================================================================
// 11. VideoCallSplitLayout — Generic 50/50 Split Video Call UI (Zero Brands)
// ===========================================================================

export interface VideoCallSplitLayoutProps {
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  leftLabel?: string;
  rightLabel?: string;
  statusLabel?: string;
  isLive?: boolean;
  disconnected?: boolean;
}

export const VideoCallSplitLayout: React.FC<VideoCallSplitLayoutProps> = ({
  leftPanel,
  rightPanel,
  leftLabel,
  rightLabel,
  statusLabel = "ভিডিও কল",
  isLive = true,
  disconnected = false,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.55 + Math.sin(frame * 0.25) * 0.45;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617", fontFamily: FONT_STACK }}>
      {/* Left 50% Feed */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 956,
          height: 1080,
          overflow: "hidden",
        }}
      >
        {leftPanel}
        {leftLabel && (
          <div
            style={{
              position: "absolute",
              left: 28,
              top: 26,
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 23, 42, 0.78)",
              border: "2px solid rgba(248, 250, 252, 0.3)",
              color: "#f8fafc",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            {leftLabel}
          </div>
        )}
      </div>

      {/* Right 50% Feed */}
      <div
        style={{
          position: "absolute",
          left: 964,
          top: 0,
          width: 956,
          height: 1080,
          overflow: "hidden",
        }}
      >
        {rightPanel}
        {rightLabel && (
          <div
            style={{
              position: "absolute",
              right: 28,
              top: 26,
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 23, 42, 0.78)",
              border: "2px solid rgba(248, 250, 252, 0.3)",
              color: "#f8fafc",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            {rightLabel}
          </div>
        )}
      </div>

      {/* Center Crisp Divider Bar */}
      <div
        style={{
          position: "absolute",
          left: 954,
          top: 0,
          width: 12,
          height: 1080,
          backgroundColor: "#0f172a",
          boxShadow: "0 0 18px rgba(2, 6, 23, 0.65)",
        }}
      />

      {/* Top-Center Generic Video Call Header Pill (Zero Brand Logos) */}
      <div
        style={{
          position: "absolute",
          top: 24,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "8px 26px",
          borderRadius: 999,
          backgroundColor: disconnected
            ? "rgba(127, 29, 29, 0.94)"
            : "rgba(15, 23, 42, 0.88)",
          border: disconnected
            ? "2.5px solid #f87171"
            : "2.5px solid #38bdf8",
          boxShadow: "0 10px 24px rgba(2, 6, 23, 0.45)",
          color: "#f8fafc",
          fontSize: 22,
          fontWeight: 700,
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: disconnected ? "#ef4444" : "#22c55e",
            opacity: disconnected ? 1 : pulse,
          }}
        />
        <span>{disconnected ? "কল বিচ্ছিন্ন" : statusLabel}</span>
        {isLive && !disconnected && (
          <span
            style={{
              padding: "2px 10px",
              borderRadius: 6,
              backgroundColor: "#dc2626",
              color: "#ffffff",
              fontSize: 16,
              letterSpacing: "0.06em",
            }}
          >
            LIVE
          </span>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ===========================================================================
// 12. HandheldPhoneFrame — Generic Smartphone Video Feed Frame (Zero Brands)
// ===========================================================================

export interface HandheldPhoneFrameProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  scale?: number;
  rot?: number;
  callingLabel?: string;
  isLive?: boolean;
  ringing?: boolean;
  children?: React.ReactNode;
}

export const HandheldPhoneFrame: React.FC<HandheldPhoneFrameProps> = ({
  x = 960,
  y = 430,
  width = 360,
  height = 610,
  scale = 1,
  rot = 0,
  callingLabel = "ভিডিও কল",
  isLive = true,
  ringing = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const ringVib = ringing ? Math.sin(frame * 1.4) * 3 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x + ringVib,
        top: y,
        width,
        height,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
        borderRadius: 34,
        backgroundColor: "#0f172a",
        border: "5px solid #334155",
        padding: 14,
        boxShadow: "0 24px 48px rgba(2, 6, 23, 0.58)",
        fontFamily: FONT_STACK,
        overflow: "hidden",
      }}
    >
      {/* Generic Speaker Notch */}
      <div
        style={{
          width: 72,
          height: 8,
          borderRadius: 99,
          backgroundColor: "#334155",
          margin: "2px auto 10px",
        }}
      />

      {/* Screen Content Area */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: height - 56,
          borderRadius: 20,
          overflow: "hidden",
          backgroundColor: "#020617",
          border: "2px solid #1e293b",
        }}
      >
        {children}

        {/* Top Generic Status Pill */}
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            right: 12,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              padding: "3px 12px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 23, 42, 0.8)",
              color: "#f8fafc",
              fontSize: 16,
              fontWeight: 600,
              border: "1.5px solid rgba(255,255,255,0.22)",
            }}
          >
            {callingLabel}
          </span>
          {isLive && (
            <span
              style={{
                padding: "3px 10px",
                borderRadius: 6,
                backgroundColor: "#dc2626",
                color: "#ffffff",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              LIVE
            </span>
          )}
        </div>

        {/* Bottom Generic End-Call Button Circle */}
        <div
          style={{
            position: "absolute",
            bottom: 14,
            left: "50%",
            transform: "translateX(-50%)",
            width: 44,
            height: 44,
            borderRadius: "50%",
            backgroundColor: "#dc2626",
            border: "3px solid #f8fafc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 18,
              height: 6,
              borderRadius: 4,
              backgroundColor: "#ffffff",
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ===========================================================================
// 13. TitleCardOverlay — Scene 1 Opening Title ("অচিন দেশের ঘাম")
// ===========================================================================

export const TitleCardOverlay: React.FC<{
  title?: string;
  subtitle?: string;
  fadeOutStartFrame?: number;
  fadeOutEndFrame?: number;
}> = ({
  title = STORY_TITLE,
  subtitle = STORY_SUBTITLE,
  fadeOutStartFrame = 78,
  fadeOutEndFrame = 96,
}) => {
  const frame = useCurrentFrame();
  const pop = spring({
    frame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(
    frame,
    [fadeOutStartFrame, fadeOutEndFrame],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  if (fadeOut <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        opacity: fadeOut,
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          padding: "34px 68px",
          borderRadius: 28,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.92))",
          border: "4px solid #f59e0b",
          boxShadow: "0 22px 48px rgba(2, 6, 23, 0.65)",
          textAlign: "center",
          transform: `scale(${0.78 + pop * 0.22})`,
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            color: "#fef08a",
            lineHeight: 1.15,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 28,
            fontWeight: 600,
            color: "#7dd3fc",
            letterSpacing: "0.04em",
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ===========================================================================
// 14. MoralEndCardOverlay — Scene 7 Closing Moral Card
// ===========================================================================

export const MoralEndCardOverlay: React.FC<{
  title?: string;
  subtitle?: string;
  moralText?: string;
  badgeText?: string;
}> = ({
  title = STORY_TITLE,
  subtitle = STORY_SUBTITLE,
  moralText = END_CARD_TEXT,
  badgeText = "সমাপ্ত",
}) => {
  const frame = useCurrentFrame();
  const titlePop = spring({
    frame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const textReveal = interpolate(frame, [10, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgePop = spring({
    frame: Math.max(0, frame - 20),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "rgba(2, 6, 23, 0.88)",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          padding: "52px 76px",
          borderRadius: 32,
          background:
            "linear-gradient(155deg, rgba(30, 41, 59, 0.97), rgba(15, 23, 42, 0.99))",
          border: "4px solid #fbbf24",
          boxShadow: "0 28px 64px rgba(2, 6, 23, 0.78)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 54,
            fontWeight: 700,
            color: "#fbbf24",
            transform: `scale(${0.86 + titlePop * 0.14})`,
            opacity: Math.min(1, titlePop * 1.25),
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            color: "#7dd3fc",
            marginTop: 6,
            marginBottom: 24,
            opacity: textReveal,
          }}
        >
          {subtitle}
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            color: "#fef9c3",
            lineHeight: 1.5,
            marginBottom: 34,
            opacity: textReveal,
            transform: `translateY(${(1 - textReveal) * 14}px)`,
          }}
        >
          {moralText}
        </div>
        <div
          style={{
            display: "inline-block",
            padding: "12px 52px",
            borderRadius: 999,
            backgroundColor: "#fbbf24",
            color: "#0f172a",
            fontSize: 30,
            fontWeight: 700,
            border: "3px solid #fef3c7",
            transform: `scale(${0.75 + badgePop * 0.25})`,
            opacity: Math.min(1, badgePop * 1.3),
          }}
        >
          {badgeText}
        </div>
      </div>
      <CinematicVignette strength={0.32} />
    </AbsoluteFill>
  );
};
