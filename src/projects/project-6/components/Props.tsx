import React from "react";
import { useCurrentFrame } from "remotion";

const OUTLINE = "#0f172a";

/**
 * 1. BicycleWithCages — Rural steel bicycle with spinning spoked wheels, wobbling handlebars,
 * and two woven bamboo chicken cages (`খাঁচি`) on the rear carrier with peeking hens.
 * Anchored at ground contact `y = 0` (bottom of tires).
 */
export const BicycleWithCages: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  wheelSpin?: number;
  handlebarWobble?: number;
  showHens?: boolean;
  muddyWheels?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  wheelSpin,
  handlebarWobble,
  showHens = true,
  muddyWheels = false,
}) => {
  const frame = useCurrentFrame();
  const spin = wheelSpin ?? frame * 11;
  const wobble = handlebarWobble ?? Math.sin(frame * 0.35) * 4;
  const henBob1 = Math.sin(frame * 0.28) * 2.5;
  const henBob2 = Math.cos(frame * 0.32 + 1) * 2.5;

  const renderWheel = (cx: number, cy: number) => (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx={0} cy={0} r={42} fill="none" stroke={OUTLINE} strokeWidth={8.5} />
      <circle
        cx={0}
        cy={0}
        r={42}
        fill="none"
        stroke={muddyWheels ? "#78350f" : "#334155"}
        strokeWidth={4.5}
        strokeDasharray={muddyWheels ? "16 10" : undefined}
      />
      <circle cx={0} cy={0} r={35} fill="none" stroke="#94a3b8" strokeWidth={2.5} />
      <g transform={`rotate(${spin})`}>
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <line
            key={deg}
            x1={-34}
            y1={0}
            x2={34}
            y2={0}
            stroke="#cbd5e1"
            strokeWidth={2}
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
      <circle cx={0} cy={0} r={6} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
    </g>
  );

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Ground Contact Shadow */}
      <ellipse cx={0} cy={2} rx={105} ry={11} fill="rgba(2, 6, 23, 0.34)" />

      {/* Rear & Front Wheels */}
      {renderWheel(-68, -42)}
      {renderWheel(72, -42)}

      {/* Mudguards */}
      <path
        d="M -112 -46 A 46 46 0 0 1 -26 -58"
        fill="none"
        stroke="#064e3b"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d="M 28 -58 A 46 46 0 0 1 116 -44"
        fill="none"
        stroke="#064e3b"
        strokeWidth={6}
        strokeLinecap="round"
      />

      {/* Steel Frame */}
      <path
        d="M -68 -42 L -14 -42 L 42 -96 L -32 -96 Z"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <path
        d="M -68 -42 L -14 -42 L 42 -96 L -32 -96 Z"
        fill="none"
        stroke="#047857"
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
      {/* Seat tube & Fork */}
      <line x1={-14} y1={-42} x2={-36} y2={-114} stroke={OUTLINE} strokeWidth={9.5} strokeLinecap="round" />
      <line x1={-14} y1={-42} x2={-36} y2={-114} stroke="#047857" strokeWidth={5} strokeLinecap="round" />
      <line x1={72} y1={-42} x2={40} y2={-118} stroke={OUTLINE} strokeWidth={9.5} strokeLinecap="round" />
      <line x1={72} y1={-42} x2={40} y2={-118} stroke="#047857" strokeWidth={5} strokeLinecap="round" />

      {/* Crankset & Pedals */}
      <circle cx={-14} cy={-42} r={12} fill="#475569" stroke={OUTLINE} strokeWidth={3.5} />
      <g transform={`translate(-14, -42) rotate(${spin})`}>
        <line x1={0} y1={-18} x2={0} y2={18} stroke={OUTLINE} strokeWidth={4} />
        <rect x={-7} y={-22} width={14} height={6} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
        <rect x={-7} y={16} width={14} height={6} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
      </g>

      {/* Leather Saddle */}
      <path
        d="M -54 -116 Q -34 -124 -16 -114 Q -32 -106 -54 -116 Z"
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={4}
      />

      {/* Wobbling Handlebars & Brass Bell */}
      <g transform={`translate(40, -118) rotate(${wobble})`}>
        <path
          d="M -18 -8 Q 2 -14 20 -2"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={8.5}
          strokeLinecap="round"
        />
        <path
          d="M -18 -8 Q 2 -14 20 -2"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <rect x={12} y={-6} width={14} height={7} rx={3} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.5} />
        <circle cx={-6} cy={-13} r={5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.2} />
      </g>

      {/* Rear Carrier Rack */}
      <path
        d="M -98 -88 L -34 -88 M -88 -88 L -68 -42"
        stroke={OUTLINE}
        strokeWidth={5}
        strokeLinecap="round"
      />

      {/* Two Bamboo Chicken Cages (`খাঁচি`) on Carrier */}
      {[
        { cx: -86, cy: -112, bob: henBob1 },
        { cx: -48, cy: -112, bob: henBob2 },
      ].map((cage, idx) => (
        <g key={idx} transform={`translate(${cage.cx}, ${cage.cy})`}>
          {/* Peeking Hen inside */}
          {showHens && (
            <g transform={`translate(0, ${-8 + cage.bob})`}>
              <ellipse cx={0} cy={4} rx={12} ry={10} fill={idx === 0 ? "#fef3c7" : "#fed7aa"} stroke={OUTLINE} strokeWidth={3} />
              <circle cx={idx === 0 ? -5 : 5} cy={-8} r={7} fill={idx === 0 ? "#fef3c7" : "#fed7aa"} stroke={OUTLINE} strokeWidth={3} />
              {/* Red Comb */}
              <path
                d={`M ${idx === 0 ? -9 : 1} -14 Q ${idx === 0 ? -5 : 5} -22 ${idx === 0 ? -1 : 9} -14 Z`}
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={2}
              />
              {/* Beak & Eye */}
              <polygon
                points={idx === 0 ? "-12,-8 -19,-5 -12,-3" : "12,-8 19,-5 12,-3"}
                fill="#f59e0b"
                stroke={OUTLINE}
                strokeWidth={2}
              />
              <circle cx={idx === 0 ? -7 : 7} cy={-9} r={1.8} fill={OUTLINE} />
            </g>
          )}
          {/* Bamboo Cage Shell */}
          <path
            d="M -20 22 L -18 -14 C -18 -26, 18 -26, 18 -14 L 20 22 Z"
            fill="rgba(217, 119, 6, 0.28)"
            stroke={OUTLINE}
            strokeWidth={4}
          />
          {[-12, -4, 4, 12].map((vx) => (
            <line key={vx} x1={vx} y1={-19} x2={vx * 1.1} y2={22} stroke="#b45309" strokeWidth={2.6} />
          ))}
          <line x1={-19} y1={2} x2={19} y2={2} stroke="#92400e" strokeWidth={3} />
          <line x1={-19} y1={13} x2={19} y2={13} stroke="#92400e" strokeWidth={3} />
          <rect x={-21} y={19} width={42} height={6} rx={2} fill="#78350f" stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      ))}
    </g>
  );
};

/**
 * 2. RoosterProp — Feisty village rooster with red comb (`ঝুঁটি`), flapping wings, and pecking beak.
 * Anchored at feet `y = 0`.
 */
export const RoosterProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  flapSpeed?: number;
  pecking?: boolean;
  angry?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  flapSpeed = 0.55,
  pecking = false,
  angry = false,
}) => {
  const frame = useCurrentFrame();
  const wingFlap = Math.sin(frame * flapSpeed) * 26;
  const peckAngle = pecking ? Math.max(0, Math.sin(frame * 0.85)) * 34 : Math.sin(frame * 0.14) * 4;
  const tailBob = Math.sin(frame * 0.3) * 5;

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Feet / Claws */}
      <path d="M -8 -20 L -10 0 M -10 0 L -20 3 M -10 0 L -2 3" stroke="#d97706" strokeWidth={4} strokeLinecap="round" />
      <path d="M 8 -20 L 6 0 M 6 0 L -2 3 M 6 0 L 16 3" stroke="#d97706" strokeWidth={4} strokeLinecap="round" />

      {/* Arched Emerald-Black Tail Feathers */}
      <g transform={`translate(-22, -38) rotate(${tailBob})`}>
        <path
          d="M 0 0 C -26 -38, -56 -32, -52 6 C -38 -14, -18 -14, -4 6 Z"
          fill="#064e3b"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <path
          d="M 4 -4 C -18 -54, -52 -54, -60 -16 C -42 -34, -18 -30, -2 -2 Z"
          fill="#115e59"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
      </g>

      {/* Plump Body */}
      <ellipse cx={-2} cy={-36} rx={28} ry={21} fill="#ea580c" stroke={OUTLINE} strokeWidth={4.2} />
      <path d="M -22 -24 Q 0 -10 20 -26" fill="none" stroke="#9a3412" strokeWidth={3} />

      {/* Neck & Head */}
      <g transform={`translate(18, -46) rotate(${peckAngle})`}>
        <path
          d="M -10 8 C -8 -14, 10 -22, 16 -8 L 10 14 Z"
          fill="#f59e0b"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <circle cx={10} cy={-18} r={13} fill="#f59e0b" stroke={OUTLINE} strokeWidth={4} />
        {/* Red Comb */}
        <path
          d="M 2 -29 C 0 -40, 8 -40, 9 -31 C 12 -41, 20 -39, 18 -29 C 22 -36, 28 -30, 21 -23 Z"
          fill="#dc2626"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        {/* Wattle */}
        <ellipse cx={16} cy={-6} rx={4.5} ry={6.5} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.5} />
        {/* Sharp Beak */}
        <polygon points="22,-20 38,-14 21,-11" fill="#fde047" stroke={OUTLINE} strokeWidth={3} />
        {/* Eye */}
        <circle cx={14} cy={-19} r={3.2} fill="#ffffff" stroke={OUTLINE} strokeWidth={1.8} />
        <circle cx={15} cy={-19} r={1.6} fill={OUTLINE} />
        {angry && <line x1={8} y1={-25} x2={20} y2={-22} stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />}
      </g>

      {/* Flapping Wing */}
      <g transform={`translate(-4, -38) rotate(${wingFlap})`}>
        <path
          d="M -14 -4 C -2 -24, 20 -18, 16 4 C 6 12, -10 10, -14 -4 Z"
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        <line x1={-6} y1={-4} x2={10} y2={2} stroke="#fef3c7" strokeWidth={2.2} />
      </g>
    </g>
  );
};

/**
 * 3. LazyCowProp — Bangladeshi village cow (`দেশি গরু`) swatting tail & chewing cud.
 * Anchored at hooves `y = 0`.
 */
export const LazyCowProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  tailSwat?: boolean;
  chewing?: boolean;
  coatColor?: string;
  patchColor?: string;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  tailSwat = true,
  chewing = true,
  coatColor = "#fef3c7",
  patchColor = "#b45309",
}) => {
  const frame = useCurrentFrame();
  const tailAngle = tailSwat ? Math.sin(frame * 0.18) * 28 : 5;
  const jawMove = chewing ? Math.sin(frame * 0.25) * 2.4 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={0} cy={2} rx={82} ry={12} fill="rgba(2, 6, 23, 0.26)" />

      {/* Swatting Tail */}
      <g transform={`translate(-66, -86) rotate(${tailAngle})`}>
        <path d="M 0 0 Q -14 26 -8 54" fill="none" stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
        <path d="M 0 0 Q -14 26 -8 54" fill="none" stroke={coatColor} strokeWidth={3} strokeLinecap="round" />
        <ellipse cx={-8} cy={58} rx={5.5} ry={9} fill="#451a03" stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* Legs */}
      {[-52, -32, 30, 50].map((lx, i) => (
        <g key={i}>
          <rect x={lx - 7} y={-52} width={14} height={50} rx={5} fill={coatColor} stroke={OUTLINE} strokeWidth={3.8} />
          <rect x={lx - 7} y={-7} width={14} height={7} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      ))}

      {/* Body with Hump */}
      <path
        d="M -68 -74 C -68 -102, 10 -104, 24 -116 C 38 -124, 54 -112, 58 -94 L 62 -64 C 62 -44, -64 -42, -68 -64 Z"
        fill={coatColor}
        stroke={OUTLINE}
        strokeWidth={4.2}
      />
      {/* Brown Spot Patches */}
      <path d="M -38 -94 C -16 -98, -8 -74, -26 -64 C -44 -60, -52 -82, -38 -94 Z" fill={patchColor} opacity={0.85} />
      <circle cx={14} cy={-74} r={14} fill={patchColor} opacity={0.82} />

      {/* Neck & Collar Bell */}
      <path d="M 42 -96 L 74 -84 L 66 -54 L 36 -58 Z" fill={coatColor} stroke={OUTLINE} strokeWidth={3.8} />
      <path d="M 46 -88 Q 56 -66 48 -55" fill="none" stroke="#dc2626" strokeWidth={5} />
      <circle cx={52} cy={-54} r={6} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.4} />

      {/* Head */}
      <g transform={`translate(78, -82)`}>
        {/* Horns */}
        <path d="M -6 -16 Q -14 -32 -2 -34" fill="none" stroke="#78350f" strokeWidth={5} strokeLinecap="round" />
        <path d="M 10 -16 Q 18 -32 6 -34" fill="none" stroke="#78350f" strokeWidth={5} strokeLinecap="round" />
        {/* Ears */}
        <ellipse cx={-12} cy={-6} rx={10} ry={5} transform="rotate(-20 -12 -6)" fill={patchColor} stroke={OUTLINE} strokeWidth={3} />
        <ellipse cx={22} cy={-6} rx={10} ry={5} transform="rotate(20 22 -6)" fill={patchColor} stroke={OUTLINE} strokeWidth={3} />
        {/* Face */}
        <path
          d="M -14 -16 C -16 -24, 18 -24, 20 -12 L 24 14 C 24 24, -8 24, -10 12 Z"
          fill={coatColor}
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Muzzle */}
        <ellipse cx={8} cy={14 + jawMove * 0.4} rx={15} ry={10} fill="#fda4af" stroke={OUTLINE} strokeWidth={3.2} />
        <circle cx={3} cy={12 + jawMove * 0.4} r={2} fill={OUTLINE} />
        <circle cx={13} cy={12 + jawMove * 0.4} r={2} fill={OUTLINE} />
        {/* Lazy Half-lidded Eye */}
        <circle cx={10} cy={-4} r={4} fill="#ffffff" stroke={OUTLINE} strokeWidth={2} />
        <circle cx={11} cy={-4} r={2} fill={OUTLINE} />
        <line x1={5} y1={-6} x2={15} y2={-6} stroke={OUTLINE} strokeWidth={2.4} />
      </g>
    </g>
  );
};

/**
 * 4. TomatoBasketProp — Woven cane `ডালি` overflowing with glossy red tomatoes.
 * Anchored at bottom `y = 0`.
 */
export const TomatoBasketProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  spilled?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, spilled = false }) => {
  const tomatoes = [
    { cx: -22, cy: -34, r: 12 },
    { cx: 0, cy: -38, r: 13 },
    { cx: 22, cy: -33, r: 12 },
    { cx: -12, cy: -45, r: 11.5 },
    { cx: 12, cy: -44, r: 11.5 },
    { cx: 0, cy: -52, r: 11 },
  ];

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Tomato Heap */}
      {tomatoes.map((tm, idx) => (
        <g key={idx}>
          <circle cx={tm.cx} cy={tm.cy} r={tm.r} fill="#dc2626" stroke={OUTLINE} strokeWidth={3.2} />
          <circle cx={tm.cx - 3.5} cy={tm.cy - 4} r={3} fill="#fca5a5" opacity={0.75} />
          <path
            d={`M ${tm.cx - 4} ${tm.cy - tm.r + 3} L ${tm.cx} ${tm.cy - tm.r + 6} L ${tm.cx + 4} ${tm.cy - tm.r + 3}`}
            fill="none"
            stroke="#15803d"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </g>
      ))}
      {spilled && (
        <>
          <circle cx={-48} cy={-6} r={9} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.8} />
          <circle cx={52} cy={-4} r={10} fill="#ef4444" stroke={OUTLINE} strokeWidth={2.8} />
        </>
      )}

      {/* Woven Cane Basket */}
      <path
        d="M -38 -28 L 38 -28 L 28 0 C 16 5, -16 5, -28 0 Z"
        fill="#d97706"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <line x1={-34} y1={-16} x2={34} y2={-16} stroke="#92400e" strokeWidth={2.5} />
      <line x1={-31} y1={-7} x2={31} y2={-7} stroke="#92400e" strokeWidth={2.5} />
      {[-18, -6, 6, 18].map((wx) => (
        <line key={wx} x1={wx} y1={-28} x2={wx * 0.78} y2={1} stroke="#78350f" strokeWidth={2.2} />
      ))}
      <rect x={-41} y={-32} width={82} height={8} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={3.5} />
    </g>
  );
};

/**
 * 5. PushcartProp — Wooden `ঠেলাগাড়ি` piled with glossy purple brinjals (`বেগুন`) and jute bundles (`পাট`).
 * Anchored at ground `y = 0`.
 */
export const PushcartProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  wheelSpin?: number;
  rolling?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  wheelSpin,
  rolling = false,
}) => {
  const frame = useCurrentFrame();
  const spin = wheelSpin ?? (rolling ? frame * 7 : 0);
  const bump = rolling ? Math.abs(Math.sin(frame * 0.45)) * 2.5 : 0;

  return (
    <g transform={`translate(${x}, ${y - bump}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={0} cy={2 + bump} rx={115} ry={12} fill="rgba(2, 6, 23, 0.32)" />

      {/* Jute Bundles (`পাট`) */}
      <g transform="translate(-32, -88)">
        <path d="M -38 14 C -44 -20, 32 -24, 38 14 Z" fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.8} />
        <line x1={-12} y1={-12} x2={-14} y2={14} stroke="#78350f" strokeWidth={4} />
        <line x1={12} y1={-12} x2={14} y2={14} stroke="#78350f" strokeWidth={4} />
        <path d="M -28 -2 L 26 -2" stroke="#eab308" strokeWidth={2.5} opacity={0.7} />
      </g>

      {/* Glossy Purple Brinjals (`বেগুন`) */}
      <g transform="translate(36, -86)">
        {[
          { bx: -24, by: 0, rot: -18 },
          { bx: -4, by: -6, rot: 12 },
          { bx: 18, by: -2, rot: 25 },
          { bx: -14, by: -18, rot: -8 },
          { bx: 8, by: -20, rot: 16 },
        ].map((b, i) => (
          <g key={i} transform={`translate(${b.bx}, ${b.by}) rotate(${b.rot})`}>
            <ellipse cx={0} cy={0} rx={10} ry={18} fill="#581c87" stroke={OUTLINE} strokeWidth={3.2} />
            <ellipse cx={-3} cy={-4} rx={3} ry={8} fill="#a855f7" opacity={0.48} />
            <path d="M -7 -15 Q 0 -22 7 -15 L 0 -10 Z" fill="#15803d" stroke={OUTLINE} strokeWidth={2.2} />
          </g>
        ))}
      </g>

      {/* Push Handles (extending left) */}
      <path d="M -82 -76 L -140 -86" stroke={OUTLINE} strokeWidth={11} strokeLinecap="round" />
      <path d="M -82 -76 L -140 -86" stroke="#92400e" strokeWidth={6} strokeLinecap="round" />

      {/* Wooden Cart Bed */}
      <rect x={-86} y={-84} width={172} height={24} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={4.2} />
      <rect x={-86} y={-68} width={172} height={8} fill="#78350f" />
      {[-56, -18, 20, 58].map((sx) => (
        <rect key={sx} x={sx} y={-106} width={10} height={26} rx={2} fill="#92400e" stroke={OUTLINE} strokeWidth={3} />
      ))}
      <line x1={-86} y1={-98} x2={86} y2={-98} stroke="#78350f" strokeWidth={5} />

      {/* Support Rest Leg */}
      <path d="M -74 -60 L -80 -2" stroke={OUTLINE} strokeWidth={8} strokeLinecap="round" />
      <path d="M -74 -60 L -80 -2" stroke="#78350f" strokeWidth={4} strokeLinecap="round" />

      {/* Large Spoked Cart Wheels */}
      {[-24, 48].map((wx, idx) => (
        <g key={idx} transform={`translate(${wx}, -40)`}>
          <circle cx={0} cy={0} r={40} fill="none" stroke={OUTLINE} strokeWidth={10} />
          <circle cx={0} cy={0} r={40} fill="none" stroke="#451a03" strokeWidth={5.5} />
          <g transform={`rotate(${spin})`}>
            {[0, 45, 90, 135].map((deg) => (
              <line key={deg} x1={-36} y1={0} x2={36} y2={0} stroke="#92400e" strokeWidth={4.5} transform={`rotate(${deg})`} />
            ))}
          </g>
          <circle cx={0} cy={0} r={9} fill="#475569" stroke={OUTLINE} strokeWidth={3.5} />
        </g>
      ))}
    </g>
  );
};

/**
 * 6. BrassPaanBoxProp — Ornate brass `কাঁসার বাটা` with betel leaves, nuts, and lime pot.
 * Supports `bounceY` for Scene 3 takhtaposh slam. Anchored at base `y = 0`.
 */
export const BrassPaanBoxProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  bounceY?: number;
}> = ({ x = 0, y = 0, scale = 1, bounceY = 0 }) => (
  <g transform={`translate(${x}, ${y + bounceY}) scale(${scale})`}>
    <ellipse cx={0} cy={2 - bounceY} rx={44} ry={7} fill="rgba(2, 6, 23, 0.28)" />
    {/* Brass Base Pedestal & Bowl */}
    <path d="M -22 0 L -14 -12 L 14 -12 L 22 0 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={3.5} />
    <path d="M -40 -26 L 40 -26 L 30 -10 L -30 -10 Z" fill="#f59e0b" stroke={OUTLINE} strokeWidth={3.8} />
    <ellipse cx={0} cy={-26} rx={40} ry={9} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.5} />

    {/* Heart-shaped Betel Leaves (`পান`) */}
    <path d="M -28 -28 C -34 -46, -12 -52, -8 -30 Z" fill="#15803d" stroke={OUTLINE} strokeWidth={2.8} />
    <path d="M -18 -30 C -22 -48, 0 -52, 2 -30 Z" fill="#16a34a" stroke={OUTLINE} strokeWidth={2.8} />

    {/* Lime Pot (`চুনের কৌটা`) & Betel Nuts */}
    <rect x={8} y={-40} width={14} height={14} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.8} />
    <circle cx={-2} cy={-29} r={4.5} fill="#78350f" stroke={OUTLINE} strokeWidth={2} />
    <circle cx={26} cy={-29} r={4.5} fill="#92400e" stroke={OUTLINE} strokeWidth={2} />
  </g>
);

/**
 * 7. HookahProp — Traditional ornate rural `হুঁকো` with bubbling pot, coiled pipe, and smoke wisps.
 * Anchored at base `y = 0`.
 */
export const HookahProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  smoking?: boolean;
}> = ({ x = 0, y = 0, scale = 1, flipX = false, smoking = true }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={0} cy={2} rx={26} ry={6} fill="rgba(2, 6, 23, 0.3)" />

      {/* Coiled Pipe (`নল`) */}
      <path
        d="M -10 -46 C -44 -52, -52 -12, -26 -4 C -8 2, -32 -32, -64 -58"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <path
        d="M -10 -46 C -44 -52, -52 -12, -26 -4 C -8 2, -32 -32, -64 -58"
        fill="none"
        stroke="#b45309"
        strokeWidth={4}
        strokeLinecap="round"
      />

      {/* Base Coconut/Brass Pot */}
      <path
        d="M -18 0 L -22 -24 C -22 -42, 22 -42, 22 -24 L 18 0 Z"
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <ellipse cx={0} cy={-22} rx={20} ry={5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.5} />

      {/* Upright Stem (`নলচা`) */}
      <rect x={-5} y={-86} width={10} height={50} rx={3} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />
      <circle cx={0} cy={-62} r={7} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.8} />

      {/* Top Charcoal Bowl (`কল্কে`) */}
      <path d="M -14 -102 L 14 -102 L 8 -86 L -8 -86 Z" fill="#b91c1c" stroke={OUTLINE} strokeWidth={3.5} />
      <ellipse cx={0} cy={-103} rx={10} ry={4} fill="#f97316" />

      {/* Smoke Wisps */}
      {smoking &&
        [0, 1, 2].map((i) => {
          const cycle = ((frame + i * 20) % 60) / 60;
          const sy = -112 - cycle * 45;
          const sx = Math.sin(cycle * Math.PI * 2 + i) * 7;
          return (
            <path
              key={i}
              d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx - 6).toFixed(1)} ${(sy - 10).toFixed(1)} ${sx.toFixed(1)} ${(sy - 20).toFixed(1)}`}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth={3}
              strokeLinecap="round"
              opacity={(Math.sin(cycle * Math.PI) * 0.65).toFixed(2)}
            />
          );
        })}
    </g>
  );
};

/**
 * 8. PeacockFanProp — Ornate `ময়ূরপঙ্খী হাতপাখা` (peacock-feather hand fan) for Barek.
 * Anchored at bottom of handle `y = 0`.
 */
export const PeacockFanProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  fanning?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, fanning = true }) => {
  const frame = useCurrentFrame();
  const wave = fanning ? Math.sin(frame * 0.42) * 18 : 0;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot + wave}) scale(${scale})`}>
      <rect x={-3} y={-28} width={6} height={30} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={2.8} />
      <path
        d="M 0 -26 C -34 -30, -44 -72, 0 -86 C 44 -72, 34 -30, 0 -26 Z"
        fill="#0f766e"
        stroke={OUTLINE}
        strokeWidth={3.8}
      />
      <path
        d="M 0 -32 C -24 -36, -32 -66, 0 -78 C 32 -66, 24 -36, 0 -32 Z"
        fill="#facc15"
        stroke={OUTLINE}
        strokeWidth={2.2}
      />
      <ellipse cx={0} cy={-56} rx={12} ry={16} fill="#1d4ed8" stroke={OUTLINE} strokeWidth={2.2} />
      <circle cx={0} cy={-58} r={5} fill="#0f172a" />
      <circle cx={-2} cy={-60} r={1.8} fill="#ffffff" />
    </g>
  );
};

/**
 * 9. PalmFanProp — Rural woven `তালপাতার পাখা` (palmyra palm leaf fan).
 * Anchored at bottom of handle `y = 0`.
 */
export const PalmFanProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  fanning?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, fanning = true }) => {
  const frame = useCurrentFrame();
  const wave = fanning ? Math.sin(frame * 0.45) * 16 : 0;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot + wave}) scale(${scale})`}>
      <rect x={-3} y={-24} width={6} height={26} rx={2} fill="#92400e" stroke={OUTLINE} strokeWidth={2.6} />
      <path
        d="M -4 -22 C -32 -26, -38 -68, 0 -78 C 38 -68, 32 -26, 4 -22 Z"
        fill="#eab308"
        stroke={OUTLINE}
        strokeWidth={3.6}
      />
      {[-20, -10, 0, 10, 20].map((rx) => (
        <line key={rx} x1={0} y1={-24} x2={rx * 1.15} y2={-68 + Math.abs(rx) * 0.4} stroke="#854d0e" strokeWidth={2} />
      ))}
      <path d="M -28 -44 C -10 -34, 10 -34, 28 -44" fill="none" stroke="#dc2626" strokeWidth={2.6} />
    </g>
  );
};

/**
 * 10. SpearProp — Ancestral bamboo `সড়কি` spear with iron head & red tassel.
 * Anchored at bottom butt `y = 0`.
 */
export const SpearProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-4.5} y={-210} width={9} height={210} rx={3} fill="#a16207" stroke={OUTLINE} strokeWidth={3.5} />
    {[-50, -110, -165].map((ny) => (
      <line key={ny} x1={-4.5} y1={ny} x2={4.5} y2={ny} stroke="#78350f" strokeWidth={3} />
    ))}
    {/* Red Tassel */}
    <path d="M -4 -204 L -14 -184 L -4 -188 L 6 -182 L 4 -204 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={2.4} />
    {/* Brass Collar & Iron Tip */}
    <rect x={-6} y={-216} width={12} height={10} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.5} />
    <path d="M -9 -216 L 0 -256 L 9 -216 Z" fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.5} />
    <line x1={0} y1={-250} x2={0} y2={-218} stroke="#475569" strokeWidth={2} />
  </g>
);

/**
 * 11. EurekaLightbulbProp — Giant comic glowing yellow lightbulb with radial glow rays.
 */
export const EurekaLightbulbProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  pulse?: boolean;
}> = ({ x = 0, y = 0, scale = 1, pulse = true }) => {
  const frame = useCurrentFrame();
  const glow = pulse ? 0.85 + Math.sin(frame * 0.35) * 0.15 : 1;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <circle cx={0} cy={-26} r={54} fill="#fef08a" opacity={0.35 * glow} />
      {/* Radial Comic Rays */}
      {[0, 45, 90, 135, 180, 225, 315].map((deg) => (
        <line
          key={deg}
          x1={0}
          y1={-48}
          x2={0}
          y2={-66 - (pulse ? (frame % 8 > 3 ? 6 : 0) : 0)}
          stroke="#facc15"
          strokeWidth={5}
          strokeLinecap="round"
          transform={`translate(0, -26) rotate(${deg}) translate(0, 26)`}
        />
      ))}
      <path
        d="M -24 -28 C -26 -54, 26 -54, 24 -28 C 22 -14, 14 -6, 12 4 L -12 4 C -14 -6, -22 -14, -24 -28 Z"
        fill="#fde047"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <path d="M -8 -22 L -4 -34 L 0 -22 L 4 -34 L 8 -22" fill="none" stroke="#ea580c" strokeWidth={3} strokeLinecap="round" />
      <rect x={-11} y={4} width={22} height={14} rx={3} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3.5} />
      <line x1={-10} y1={11} x2={10} y2={11} stroke={OUTLINE} strokeWidth={2.5} />
    </g>
  );
};

/**
 * 12. UmbrellaProp — Colorful striped village umbrella. Anchored at handle grip `y = 0`.
 */
export const UmbrellaProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <line x1={0} y1={-110} x2={0} y2={0} stroke={OUTLINE} strokeWidth={5.5} strokeLinecap="round" />
    <path d="M 0 0 C 0 12, 14 12, 14 2" fill="none" stroke="#78350f" strokeWidth={5} strokeLinecap="round" />
    <path d="M -68 -78 C -56 -116, 56 -116, 68 -78 Q 34 -88 0 -78 Q -34 -88 -68 -78 Z" fill="#dc2626" stroke={OUTLINE} strokeWidth={4} />
    <path d="M -28 -82 C -22 -112, 22 -112, 28 -82 Q 0 -88 -28 -82 Z" fill="#facc15" stroke={OUTLINE} strokeWidth={3} />
    <line x1={0} y1={-114} x2={0} y2={-124} stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
  </g>
);

/**
 * 13. SharbatGlassProp — Tall glass of chilled lemon-mint sharbat. Anchored at base `y = 0`.
 */
export const SharbatGlassProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Lemon Slice on Rim */}
    <circle cx={14} cy={-44} r={10} fill="#fde047" stroke={OUTLINE} strokeWidth={2.8} />
    <circle cx={14} cy={-44} r={6.5} fill="#fef08a" />
    {/* Glass & Drink */}
    <path d="M -14 -44 L 14 -44 L 10 0 L -10 0 Z" fill="#e0f2fe" stroke={OUTLINE} strokeWidth={3.5} />
    <path d="M -12 -36 L 12 -36 L 9 -2 L -9 -2 Z" fill="#bef264" />
    {/* Ice Cubes & Mint */}
    <rect x={-7} y={-32} width={8} height={8} rx={1.5} transform="rotate(14 -3 -28)" fill="#f8fafc" opacity={0.85} />
    <ellipse cx={4} cy={-38} rx={5} ry={3} fill="#15803d" stroke={OUTLINE} strokeWidth={1.8} />
  </g>
);

/**
 * 14. RoadRollerProp — Chugging vintage diesel road roller with exhaust smoke puffs.
 * Anchored at bottom of rollers `y = 0`.
 */
export const RoadRollerProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  chugging?: boolean;
}> = ({ x = 0, y = 0, scale = 1, flipX = false, chugging = true }) => {
  const frame = useCurrentFrame();
  const vib = chugging ? Math.sin(frame * 1.4) * 2 : 0;

  return (
    <g transform={`translate(${x}, ${y + vib}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={0} cy={4 - vib} rx={140} ry={14} fill="rgba(2, 6, 23, 0.34)" />

      {/* Exhaust Smoke Puffs */}
      {chugging &&
        [0, 1, 2].map((i) => {
          const cycle = ((frame + i * 16) % 48) / 48;
          const sy = -182 - cycle * 64;
          const sx = 44 - cycle * 38;
          return (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={10 + cycle * 16}
              fill="#64748b"
              opacity={(1 - cycle) * 0.55}
            />
          );
        })}

      {/* Chimney */}
      <rect x={42} y={-176} width={12} height={46} rx={3} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />

      {/* Chassis & Boiler Hood */}
      <rect x={-82} y={-132} width={156} height={68} rx={10} fill="#eab308" stroke={OUTLINE} strokeWidth={4.5} />
      <rect x={-72} y={-118} width={68} height={36} rx={6} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3} />

      {/* Canopy Roof & Driver Seat */}
      <rect x={-96} y={-194} width={8} height={64} fill="#334155" stroke={OUTLINE} strokeWidth={3} />
      <rect x={-14} y={-194} width={8} height={64} fill="#334155" stroke={OUTLINE} strokeWidth={3} />
      <path d="M -110 -194 L 2 -194 L -6 -208 L -102 -208 Z" fill="#b91c1c" stroke={OUTLINE} strokeWidth={4} />

      {/* Front Heavy Iron Drum Roller */}
      <circle cx={72} cy={-44} r={44} fill="#475569" stroke={OUTLINE} strokeWidth={4.5} />
      <circle cx={72} cy={-44} r={24} fill="#64748b" stroke={OUTLINE} strokeWidth={3.5} />
      <circle cx={72} cy={-44} r={7} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.5} />

      {/* Rear Heavy Drive Wheel */}
      <circle cx={-66} cy={-48} r={48} fill="#334155" stroke={OUTLINE} strokeWidth={4.5} />
      <circle cx={-66} cy={-48} r={26} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3.5} />
      <circle cx={-66} cy={-48} r={8} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.5} />
    </g>
  );
};

/**
 * 15a. SpadeProp — Rural iron `কোদাল` spade. Anchored at tip `y = 0`.
 */
export const SpadeProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-4} y={-126} width={8} height={116} rx={3} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />
    <path d="M -16 -14 L 16 -14 L 12 6 L -12 6 Z" fill="#475569" stroke={OUTLINE} strokeWidth={3.8} />
    <path d="M -10 -4 L 10 -4" stroke="#78350f" strokeWidth={3} opacity={0.7} />
  </g>
);

/**
 * 15b. RedFlagProp — Bamboo pole with fluttering red boundary flag (`লাল নিশান`).
 * Anchored at pole base `y = 0`.
 */
export const RedFlagProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
}> = ({ x = 0, y = 0, scale = 1 }) => {
  const frame = useCurrentFrame();
  const wave = Math.sin(frame * 0.22) * 8;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect x={-3} y={-110} width={6} height={110} rx={2} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3} />
      <path
        d={`M 3 -108 Q 28 ${-114 + wave} 52 ${-98 - wave * 0.5} L 3 -78 Z`}
        fill="#dc2626"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
    </g>
  );
};

/**
 * 15c. BrickHeapProp — Multi-brick pyramid pile of red baked bricks (`ইট`) and surki.
 * Anchored at ground `y = 0`.
 */
export const BrickHeapProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
}> = ({ x = 0, y = 0, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={2} rx={68} ry={10} fill="rgba(2, 6, 23, 0.28)" />
    {/* Base red dust mound */}
    <path d="M -66 0 Q 0 -22 66 0 Z" fill="#9a3412" />
    {/* Stacked bricks */}
    {[
      [-46, -18], [-16, -18], [14, -18], [44, -18],
      [-32, -34], [-2, -34], [28, -34],
      [-16, -50], [14, -50],
      [0, -66],
    ].map(([bx, by], i) => (
      <rect
        key={i}
        x={bx - 14}
        y={by}
        width={28}
        height={15}
        rx={2}
        fill={i % 2 === 0 ? "#dc2626" : "#b91c1c"}
        stroke={OUTLINE}
        strokeWidth={3}
      />
    ))}
  </g>
);

/**
 * 16a. SignboardProp — Wooden posts & black-tarred board clearly displaying Matobbor's credit text.
 * Supports `tarCoverage` (0..1) so Matobbor & Barek can paint black tar over it in Scene 6 S87!
 * Anchored at post base `y = 0`.
 */
export const SignboardProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  tarCoverage?: number;
}> = ({ x = 0, y = 0, scale = 1, tarCoverage = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={3} rx={118} ry={12} fill="rgba(2, 6, 23, 0.34)" />
    {/* Twin Timber Posts */}
    <rect x={-82} y={-220} width={16} height={220} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
    <rect x={66} y={-220} width={16} height={220} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />

    {/* Outer Framed Board */}
    <rect x={-148} y={-280} width={296} height={134} rx={8} fill="#92400e" stroke={OUTLINE} strokeWidth={4.5} />
    <rect x={-136} y={-268} width={272} height={110} rx={4} fill="#0f172a" stroke="#ca8a04" strokeWidth={2.5} />

    {/* Readable Bangla Inscription */}
    <text
      x={0}
      y={-236}
      textAnchor="middle"
      fill="#fef9c3"
      fontFamily="'Hind Siliguri', sans-serif"
      fontWeight={700}
      fontSize={21}
    >
      দানবীর জনাব রমিজ মাতব্বরের
    </text>
    <text
      x={0}
      y={-206}
      textAnchor="middle"
      fill="#ffffff"
      fontFamily="'Hind Siliguri', sans-serif"
      fontWeight={700}
      fontSize={21}
    >
      একক দূরদর্শী পরিকল্পনায়
    </text>
    <text
      x={0}
      y={-176}
      textAnchor="middle"
      fill="#fde047"
      fontFamily="'Hind Siliguri', sans-serif"
      fontWeight={700}
      fontSize={22}
    >
      নির্মিত মডেল সড়ক
    </text>

    {/* Progressive Black Coal-Tar Overpaint (Scene 6 S87) */}
    {tarCoverage > 0 && (
      <g opacity={Math.min(1, tarCoverage * 1.15)}>
        {tarCoverage > 0.1 && (
          <path
            d={`M -132 -254 Q -40 -262 ${-120 + tarCoverage * 245} -244 L ${-120 + tarCoverage * 245} -224 Q -50 -230 -132 -224 Z`}
            fill="#020617"
          />
        )}
        {tarCoverage > 0.38 && (
          <path
            d={`M -128 -220 Q -20 -226 ${-118 + tarCoverage * 242} -212 L ${-118 + tarCoverage * 242} -192 Q -25 -196 -128 -192 Z`}
            fill="#020617"
          />
        )}
        {tarCoverage > 0.68 && (
          <path
            d={`M -130 -190 Q -15 -194 ${-118 + tarCoverage * 242} -180 L ${-118 + tarCoverage * 242} -162 Q -10 -164 -130 -162 Z`}
            fill="#020617"
          />
        )}
      </g>
    )}
  </g>
);

/**
 * 16b. TarBucketBrushProp — Dented iron bucket of black tar (`আলকাতরা`) with brush.
 * Anchored at bucket base `y = 0`.
 */
export const TarBucketBrushProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  hasBrush?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, hasBrush = true }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <ellipse cx={0} cy={2} rx={24} ry={5} fill="rgba(2, 6, 23, 0.3)" />
    {/* Brush sticking out */}
    {hasBrush && (
      <g transform="translate(8, -32) rotate(22)">
        <rect x={-3} y={-34} width={6} height={36} rx={2} fill="#92400e" stroke={OUTLINE} strokeWidth={2.5} />
        <rect x={-9} y={-2} width={18} height={14} rx={2} fill="#020617" stroke={OUTLINE} strokeWidth={2.8} />
      </g>
    )}
    {/* Handle & Bucket */}
    <path d="M -20 -36 Q 0 -58 20 -36" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
    <path d="M -22 -36 L 22 -36 L 16 0 L -16 0 Z" fill="#475569" stroke={OUTLINE} strokeWidth={3.8} />
    <ellipse cx={0} cy={-36} rx={22} ry={5.5} fill="#020617" stroke={OUTLINE} strokeWidth={3} />
    {/* Tar Drip */}
    <path d="M -8 -31 Q -6 -14 -4 -22 Q -2 -10 0 -31 Z" fill="#020617" />
  </g>
);

/**
 * 17. MudSplashVfx — Dynamic comic mud splash crown & flying droplets for Scene 1 S05.
 * Progress `0..1`. Anchored at ditch surface `y = 0`.
 */
export const MudSplashVfx: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  progress: number;
}> = ({ x = 0, y = 0, scale = 1, progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const spread = 0.4 + progress * 0.9;
  const alpha = progress < 0.7 ? 1 : Math.max(0, (1 - progress) / 0.3);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={alpha}>
      {/* Splash Crown */}
      <path
        d={`M ${-90 * spread} 0 C ${-75 * spread} ${-80 * spread}, ${-42 * spread} ${-34 * spread}, ${-24 * spread} ${-110 * spread}
            C ${-8 * spread} ${-48 * spread}, ${12 * spread} ${-52 * spread}, ${26 * spread} ${-116 * spread}
            C ${46 * spread} ${-38 * spread}, ${76 * spread} ${-76 * spread}, ${92 * spread} 0 Z`}
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
      {/* Flying Mud Blobs */}
      {[
        { dx: -110, dy: -90, r: 11 },
        { dx: -68, dy: -145, r: 9 },
        { dx: 0, dy: -165, r: 12 },
        { dx: 74, dy: -140, r: 9.5 },
        { dx: 118, dy: -82, r: 10 },
      ].map((b, i) => (
        <circle
          key={i}
          cx={b.dx * progress}
          cy={b.dy * Math.sin(progress * Math.PI * 0.85)}
          r={b.r * (1 - progress * 0.35)}
          fill={i % 2 === 0 ? "#57361a" : "#92400e"}
          stroke={OUTLINE}
          strokeWidth={2.8}
        />
      ))}
    </g>
  );
};

/**
 * 18. BrassSpittoonProp — Ornate brass `পিতলের পিকদানি` for Matobbor's courtyard/baithak (Scenes 2-3).
 * Anchored at base `y = 0`.
 */
export const BrassSpittoonProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
}> = ({ x = 0, y = 0, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={2} rx={22} ry={5.5} fill="rgba(2, 6, 23, 0.28)" />
    {/* Pedestal Foot */}
    <path d="M -16 0 L -10 -10 L 10 -10 L 16 0 Z" fill="#b45309" stroke={OUTLINE} strokeWidth={3.2} />
    {/* Bulbous Brass Body */}
    <ellipse cx={0} cy={-22} rx={20} ry={14} fill="#f59e0b" stroke={OUTLINE} strokeWidth={3.8} />
    <path d="M -12 -24 Q -6 -30 0 -22" fill="none" stroke="#fef3c7" strokeWidth={2.5} strokeLinecap="round" />
    {/* Flared Funnel Neck & Rim */}
    <path d="M -10 -32 L -22 -48 L 22 -48 L 10 -32 Z" fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.6} />
    <ellipse cx={0} cy={-48} rx={22} ry={6} fill="#7f1d1d" stroke={OUTLINE} strokeWidth={3.2} />
  </g>
);

/**
 * 19. MeasuringTapeProp — Mason's yellow `ফিতা` measuring tape + optional white lime `চুনের কৌটা` (Scenes 2 & 5).
 * Anchored at base `y = 0`.
 */
export const MeasuringTapeProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  showChalkTin?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, showChalkTin = true }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <ellipse cx={0} cy={2} rx={36} ry={6.5} fill="rgba(2, 6, 23, 0.26)" />
    {/* Unrolled Tape Ribbon */}
    <path
      d="M 8 -10 Q 34 -4 56 -12 L 54 -4 Q 32 4 8 -2 Z"
      fill="#facc15"
      stroke={OUTLINE}
      strokeWidth={2.6}
    />
    {[22, 34, 46].map((tx) => (
      <line key={tx} x1={tx} y1={-8} x2={tx} y2={-3} stroke={OUTLINE} strokeWidth={1.8} />
    ))}
    {/* Coiled Tape Reel */}
    <circle cx={-4} cy={-16} r={16} fill="#dc2626" stroke={OUTLINE} strokeWidth={3.6} />
    <circle cx={-4} cy={-16} r={8} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.6} />
    <circle cx={-4} cy={-16} r={3} fill={OUTLINE} />

    {/* Optional Lime Chalk Tin (`চুনের কৌটা`) */}
    {showChalkTin && (
      <g transform="translate(-32, 0)">
        <rect x={-11} y={-26} width={22} height={26} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.2} />
        <rect x={-11} y={-18} width={22} height={9} fill="#0284c7" />
        <ellipse cx={0} cy={-26} rx={11} ry={3.5} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.4} />
      </g>
    )}
  </g>
);

/**
 * 20. GreenCoconutProp — Freshly cut tender green coconut (`ডাব`) with striped straw (Scene 5).
 * Anchored at base `y = 0`.
 */
export const GreenCoconutProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Striped Drinking Straw */}
    <path
      d="M 2 -32 L 10 -62 L 24 -68"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 2 -32 L 10 -62 L 24 -68"
      fill="none"
      stroke="#f8fafc"
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1={6} y1={-46} x2={9} y2={-56} stroke="#ef4444" strokeWidth={3.2} />

    {/* Green Coconut Body */}
    <path
      d="M -20 -18 C -24 -36, 24 -36, 20 -18 C 20 -2, 12 4, 0 4 C -12 4, -20 -2, -20 -18 Z"
      fill="#16a34a"
      stroke={OUTLINE}
      strokeWidth={3.8}
    />
    {/* Cel-Shade Highlight */}
    <path d="M -13 -22 Q -10 -8 -4 -2" fill="none" stroke="#86efac" strokeWidth={3} strokeLinecap="round" opacity={0.75} />
    {/* Cut Top Rim & Water Hole */}
    <ellipse cx={0} cy={-31} rx={15} ry={5.5} fill="#fef9c3" stroke={OUTLINE} strokeWidth={2.8} />
    <ellipse cx={0} cy={-31} rx={6} ry={2.4} fill="#0f172a" />
  </g>
);

/**
 * 21. TeacupProp — Steaming ceramic/glass rural milk-tea cup (`চা`) for Scene 6 Tea Stall.
 * Anchored at base `y = 0`.
 */
export const TeacupProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  steam?: boolean;
  variant?: "ceramic" | "glass";
}> = ({ x = 0, y = 0, scale = 1, rot = 0, steam = true, variant = "ceramic" }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {steam &&
        [0, 1].map((i) => {
          const cyc = ((frame + i * 20) % 40) / 40;
          const sy = -36 - cyc * 32;
          const sx = (i === 0 ? -5 : 5) + Math.sin(cyc * Math.PI * 2) * 3;
          return (
            <path
              key={i}
              d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx - 5).toFixed(1)} ${(sy - 8).toFixed(1)} ${sx.toFixed(1)} ${(sy - 16).toFixed(1)}`}
              fill="none"
              stroke="#f8fafc"
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={(Math.sin(cyc * Math.PI) * 0.72).toFixed(2)}
            />
          );
        })}

      {variant === "ceramic" && (
        <path
          d="M 13 -24 C 24 -24, 24 -8, 12 -8"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      )}
      <path
        d="M -14 -30 L 14 -30 L 10 0 L -10 0 Z"
        fill={variant === "glass" ? "#e0f2fe" : "#f8fafc"}
        stroke={OUTLINE}
        strokeWidth={3.4}
      />
      <path d="M -12 -24 L 12 -24 L 9 -2 L -9 -2 Z" fill="#b45309" opacity={0.92} />
      <ellipse cx={0} cy={-30} rx={14} ry={4} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.6} />
      <ellipse cx={0} cy={-25} rx={11} ry={2.5} fill="#d97706" />
    </g>
  );
};
