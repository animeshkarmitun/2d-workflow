import React from "react";

const OUTLINE = "#0f172a";

const CartoonTree: React.FC<{
  x: number;
  y: number;
  scale?: number;
  dark?: boolean;
}> = ({ x, y, scale = 1, dark = false }) => {
  const leafDark = dark ? "#0f172a" : "#14532d";
  const leafMid = dark ? "#1e293b" : "#15803d";
  const leafTop = dark ? "#334155" : "#22c55e";
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect x={-16} y={-20} width={32} height={150} rx={6} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
      <circle cx={-52} cy={-44} r={66} fill={leafDark} stroke={OUTLINE} strokeWidth={3.5} />
      <circle cx={52} cy={-40} r={62} fill={leafMid} stroke={OUTLINE} strokeWidth={3.5} />
      <circle cx={0} cy={-95} r={76} fill={leafMid} stroke={OUTLINE} strokeWidth={3.5} />
      <circle cx={-16} cy={-112} r={42} fill={leafTop} opacity={0.35} />
    </g>
  );
};

export const MansionGateBackdrop: React.FC<{
  mood?: "day" | "tense" | "dusk";
  gateOpen?: number;
}> = ({ mood = "day", gateOpen = 0 }) => {
  const skyTop = mood === "tense" ? "#1e1b4b" : mood === "dusk" ? "#312e81" : "#38bdf8";
  const skyBot = mood === "tense" ? "#450a0a" : mood === "dusk" ? "#f97316" : "#bae6fd";
  const isDark = mood !== "day";

  return (
    <g>
      <defs>
        <linearGradient id="p2-mansion-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#p2-mansion-sky)" />

      {/* Multi-lobe Trees with Trunks */}
      <CartoonTree x={250} y={500} scale={1.15} dark={isDark} />
      <CartoonTree x={1670} y={495} scale={1.2} dark={isDark} />

      {/* Grand Mansion Building */}
      <g transform="translate(520, 140)">
        <rect x={0} y={90} width={880} height={360} rx={8} fill="#f8fafc" stroke={OUTLINE} strokeWidth={4} />
        <polygon points="-30,95 440,-20 910,95" fill="#991b1b" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Pillars */}
        {[80, 240, 620, 780].map((px) => (
          <rect key={px} x={px} y={110} width={34} height={340} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3} />
        ))}
        {/* Balcony French Doors + Ornate Railing (never a blank rectangle) */}
        <g transform="translate(320, 132)">
          <rect x={0} y={0} width={240} height={100} rx={6} fill="#fef08a" stroke={OUTLINE} strokeWidth={3.5} opacity={0.9} />
          {[60, 120, 180].map((mx) => (
            <line key={mx} x1={mx} y1={0} x2={mx} y2={100} stroke="#78350f" strokeWidth={3.5} />
          ))}
          <rect x={-12} y={76} width={264} height={28} fill="rgba(15, 23, 42, 0.14)" stroke={OUTLINE} strokeWidth={3.5} />
          {[12, 42, 72, 102, 132, 162, 192, 222, 246].map((rx) => (
            <line key={rx} x1={rx} y1={76} x2={rx} y2={104} stroke={OUTLINE} strokeWidth={3} />
          ))}
        </g>
        {[140, 680].map((wx) => (
          <g key={wx}>
            <rect x={wx} y={150} width={80} height={100} rx={6} fill="#7dd3fc" stroke={OUTLINE} strokeWidth={3} />
            <line x1={wx + 40} y1={150} x2={wx + 40} y2={250} stroke={OUTLINE} strokeWidth={2.5} />
            <line x1={wx} y1={200} x2={wx + 80} y2={200} stroke={OUTLINE} strokeWidth={2.5} />
          </g>
        ))}
        {/* Grand front door */}
        <rect x={390} y={280} width={100} height={170} rx={8} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <circle cx={474} cy={368} r={6} fill="#fbbf24" />
      </g>

      {/* Luxury Sedan parked inside courtyard + ground shadow */}
      <g transform="translate(1210, 480)">
        <ellipse cx={142} cy={118} rx={152} ry={16} fill="rgba(2, 6, 23, 0.35)" />
        <path
          d="M 10 55 L 45 12 L 185 12 L 235 52 L 285 60 L 285 95 L 0 95 L 0 60 Z"
          fill="#0f172a"
          stroke="#475569"
          strokeWidth={3.5}
        />
        <polygon points="56,20 115,20 115,52 24,52" fill="#94a3b8" />
        <polygon points="126,20 178,20 218,52 126,52" fill="#94a3b8" />
        <circle cx={62} cy={95} r={26} fill="#1e293b" stroke="#cbd5e1" strokeWidth={5} />
        <circle cx={225} cy={95} r={26} fill="#1e293b" stroke="#cbd5e1" strokeWidth={5} />
      </g>

      {/* Boundary wall & Ornate Iron Gate */}
      <rect x={0} y={500} width={660} height={190} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={4} />
      <rect x={1260} y={500} width={660} height={190} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={4} />
      <rect x={630} y={410} width={60} height={285} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={4} />
      <rect x={1230} y={410} width={60} height={285} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={4} />
      <circle cx={660} cy={398} r={22} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.5} />
      <circle cx={1260} cy={398} r={22} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.5} />

      {/* Iron Gate Leaves */}
      <g transform={`translate(${690 - gateOpen * 160}, 445)`}>
        <rect x={0} y={0} width={270} height={245} fill="rgba(15,23,42,0.18)" stroke={OUTLINE} strokeWidth={4} />
        {[35, 75, 115, 155, 195, 235].map((bx) => (
          <line key={bx} x1={bx} y1={0} x2={bx} y2={245} stroke="#1e293b" strokeWidth={6} />
        ))}
      </g>
      <g transform={`translate(${960 + gateOpen * 160}, 445)`}>
        <rect x={0} y={0} width={270} height={245} fill="rgba(15,23,42,0.18)" stroke={OUTLINE} strokeWidth={4} />
        {[35, 75, 115, 155, 195, 235].map((bx) => (
          <line key={bx} x1={bx} y1={0} x2={bx} y2={245} stroke="#1e293b" strokeWidth={6} />
        ))}
      </g>

      {/* Pavement, Wall Contact Shadow & Street */}
      <rect x={0} y={690} width={1920} height={390} fill="#475569" />
      <rect x={0} y={690} width={1920} height={22} fill="#94a3b8" />
      <rect x={0} y={712} width={1920} height={18} fill="rgba(2, 6, 23, 0.22)" />
    </g>
  );
};

export const ModestHomeBackdrop: React.FC<{
  timeOfDay?: "night" | "morning" | "day";
}> = ({ timeOfDay = "night" }) => {
  const wallColor =
    timeOfDay === "morning" ? "#fde68a" : timeOfDay === "day" ? "#fef3c7" : "#283548";
  const wallShadow =
    timeOfDay === "morning" ? "#f59e0b" : timeOfDay === "day" ? "#e2e8f0" : "#1e293b";
  const windowSky =
    timeOfDay === "morning" ? "#7dd3fc" : timeOfDay === "day" ? "#bae6fd" : "#0f172a";

  return (
    <g>
      <rect width={1920} height={1080} fill={wallColor} />
      <rect x={0} y={640} width={1920} height={440} fill={wallShadow} opacity={0.45} />
      <rect x={0} y={695} width={1920} height={385} fill="#57534e" />
      <rect x={0} y={695} width={1920} height={18} fill="rgba(2, 6, 23, 0.28)" />
      <line x1={0} y1={695} x2={1920} y2={695} stroke={OUTLINE} strokeWidth={4} />

      <path d="M 260 220 L 295 270 L 270 320 L 310 365" fill="none" stroke={OUTLINE} strokeWidth={2.5} opacity={0.3} />

      {/* Window */}
      <g transform="translate(1320, 160)">
        <rect x={0} y={0} width={280} height={240} rx={6} fill={windowSky} stroke={OUTLINE} strokeWidth={5} />
        {timeOfDay === "night" && <circle cx={210} cy={65} r={28} fill="#fef9c3" />}
        <line x1={140} y1={0} x2={140} y2={240} stroke="#78350f" strokeWidth={8} />
        <line x1={0} y1={120} x2={280} y2={120} stroke="#78350f" strokeWidth={8} />
      </g>

      {timeOfDay === "morning" && (
        <polygon points="1320,160 1600,160 1120,760 660,760" fill="rgba(254, 240, 138, 0.28)" />
      )}
      {timeOfDay === "night" && (
        <polygon points="1320,160 1600,160 1160,760 720,760" fill="rgba(147, 197, 253, 0.14)" />
      )}

      {/* Simple Wooden Bed + Ground Contact Shadow */}
      <g transform="translate(80, 470)">
        <ellipse cx={215} cy={234} rx={220} ry={16} fill="rgba(2, 6, 23, 0.42)" />
        <rect x={0} y={115} width={430} height={38} rx={6} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={14} y={150} width={26} height={80} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={386} y={150} width={26} height={80} fill="#451a03" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={0} y={40} width={26} height={110} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={24} y={84} width={396} height={36} rx={10} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={36} y={66} width={92} height={28} rx={12} fill="#f8fafc" stroke={OUTLINE} strokeWidth={3} />
        <rect x={150} y={84} width={264} height={38} rx={10} fill="#7c3aed" opacity={0.75} stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Small wooden table + Ground Contact Shadow */}
      <g transform="translate(560, 540)">
        <ellipse cx={80} cy={162} rx={92} ry={12} fill="rgba(2, 6, 23, 0.42)" />
        <rect x={0} y={0} width={160} height={22} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={16} y={22} width={18} height={138} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        <rect x={126} y={22} width={18} height={138} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        <rect x={38} y={-44} width={28} height={44} rx={5} fill="#0ea5e9" stroke={OUTLINE} strokeWidth={3} />
        <rect x={44} y={-54} width={16} height={10} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.5} />
        <rect x={92} y={-32} width={26} height={32} rx={3} fill="#bae6fd" opacity={0.8} stroke={OUTLINE} strokeWidth={3} />
      </g>
    </g>
  );
};

export const WarehouseExteriorBackdrop: React.FC<{
  timeOfDay?: "evening" | "night" | "day";
  upgraded?: boolean;
  onFire?: boolean;
}> = ({ timeOfDay = "evening", upgraded = false, onFire = false }) => {
  const skyTop = timeOfDay === "night" ? "#020617" : timeOfDay === "day" ? "#0284c7" : "#1e1b4b";
  const skyBot = onFire
    ? "#451a03"
    : timeOfDay === "night"
      ? "#1e293b"
      : timeOfDay === "day"
        ? "#bae6fd"
        : "#ea580c";

  return (
    <g>
      <defs>
        <linearGradient id="p2-wh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#p2-wh-sky)" />

      {/* Main Warehouse Building */}
      <g transform="translate(260, 170)">
        <polygon points="-20,80 700,-30 1420,80" fill="#334155" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={0} y={80} width={1400} height={445} fill="#475569" stroke={OUTLINE} strokeWidth={4.5} />
        {Array.from({ length: 16 }, (_, i) => (
          <line key={i} x1={i * 90 + 45} y1={80} x2={i * 90 + 45} y2={525} stroke="#334155" strokeWidth={3} />
        ))}
        {/* Horizontal structural beam */}
        <line x1={0} y1={185} x2={1400} y2={185} stroke="#334155" strokeWidth={6} />

        {/* Warehouse Signboard */}
        <rect x={470} y={105} width={360} height={46} rx={6} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.5} />
        <text
          x={650}
          y={137}
          textAnchor="middle"
          fill="#fbbf24"
          fontSize={24}
          fontWeight={700}
          fontFamily='"Hind Siliguri", sans-serif'
        >
          করিম এন্টারপ্রাইজ — গুদাম
        </text>

        {/* Upper Warehouse Windows (glow bright orange when onFire) */}
        {[120, 910].map((wx) => (
          <g key={wx} transform={`translate(${wx}, 145)`}>
            <rect
              x={0}
              y={0}
              width={165}
              height={78}
              rx={4}
              fill={onFire ? "#f97316" : timeOfDay === "day" ? "#7dd3fc" : "#0f172a"}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            {onFire && <rect x={16} y={14} width={133} height={50} fill="#fde047" opacity={0.45} />}
            <line x1={55} y1={0} x2={55} y2={78} stroke={OUTLINE} strokeWidth={3.5} />
            <line x1={110} y1={0} x2={110} y2={78} stroke={OUTLINE} strokeWidth={3.5} />
          </g>
        ))}

        {/* Main Rolling Shutter Door */}
        <rect
          x={480}
          y={210}
          width={340}
          height={315}
          fill={onFire ? "#431407" : "#1e293b"}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {[245, 285, 325, 365, 405, 445, 485].map((sy) => (
          <line key={sy} x1={484} y1={sy} x2={816} y2={sy} stroke="#0f172a" strokeWidth={3} opacity={0.7} />
        ))}

        {/* Leaning Metal Ladder on Left Wall */}
        <g transform="translate(330, 225) rotate(-8)">
          <line x1={0} y1={0} x2={0} y2={295} stroke="#94a3b8" strokeWidth={6} />
          <line x1={48} y1={0} x2={48} y2={295} stroke="#94a3b8" strokeWidth={6} />
          {[35, 80, 125, 170, 215, 260].map((ry) => (
            <line key={ry} x1={0} y1={ry} x2={48} y2={ry} stroke="#cbd5e1" strokeWidth={4} />
          ))}
        </g>

        {/* Framed Rear Steel Door + Concrete Step + Handle (never floating) */}
        <g transform="translate(1142, 282)">
          <rect x={-8} y={-8} width={132} height={248} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
          <rect x={0} y={0} width={116} height={235} fill="#475569" stroke={OUTLINE} strokeWidth={3.5} />
          <rect x={16} y={24} width={84} height={68} fill={onFire ? "#ea580c" : "#334155"} stroke={OUTLINE} strokeWidth={3} />
          <line x1={0} y1={130} x2={116} y2={130} stroke="#334155" strokeWidth={5} />
          <rect x={92} y={118} width={12} height={24} rx={3} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.5} />
          <rect x={-14} y={235} width={144} height={14} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {upgraded && (
          <g transform="translate(920, 96)">
            <rect x={0} y={0} width={220} height={58} rx={8} fill="#16a34a" stroke={OUTLINE} strokeWidth={3.5} />
            <circle cx={34} cy={29} r={14} fill="#f8fafc" />
            <path d="M 27 29 L 33 35 L 43 22" fill="none" stroke="#16a34a" strokeWidth={4} />
          </g>
        )}
      </g>

      {/* Stacked cargo crates + ground shadow */}
      <g transform="translate(100, 560)">
        <ellipse cx={120} cy={134} rx={145} ry={14} fill="rgba(2, 6, 23, 0.45)" />
        <rect x={0} y={0} width={130} height={130} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
        <line x1={0} y1={0} x2={130} y2={130} stroke="#78350f" strokeWidth={5} />
        <rect x={135} y={30} width={110} height={100} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
      </g>

      {/* Ground + building drop shadow + Fire floor reflections */}
      <rect x={0} y={690} width={1920} height={390} fill="#1e293b" />
      <rect x={0} y={690} width={1920} height={18} fill="#64748b" />
      <rect x={240} y={708} width={1440} height={22} fill="rgba(2, 6, 23, 0.35)" />
      {onFire && (
        <g opacity={0.38}>
          <ellipse cx={910} cy={765} rx={360} ry={48} fill="#ea580c" />
          <ellipse cx={910} cy={755} rx={210} ry={28} fill="#f59e0b" />
        </g>
      )}
    </g>
  );
};

export const WarehouseInteriorBackdrop: React.FC<{
  dark?: boolean;
  frayedWires?: boolean;
  upgraded?: boolean;
}> = ({ dark = false, frayedWires = true, upgraded = false }) => (
  <g>
    <rect width={1920} height={1080} fill={dark ? "#090d16" : "#1e293b"} />
    {/* Subtle wall seam lines */}
    {[240, 420, 560].map((wy) => (
      <line key={wy} x1={0} y1={wy} x2={1920} y2={wy} stroke="#0f172a" strokeWidth={2} opacity={0.35} />
    ))}
    {/* Steel roof rafters */}
    {[160, 560, 960, 1360, 1760].map((rx) => (
      <rect key={rx} x={rx - 18} y={0} width={36} height={700} fill="#0f172a" />
    ))}
    <rect x={0} y={0} width={1920} height={72} fill="#0f172a" />

    {/* Hanging industrial lamps with light cones */}
    {[480, 1440].map((lx) => (
      <g key={lx} transform={`translate(${lx}, 72)`}>
        <line x1={0} y1={0} x2={0} y2={85} stroke="#475569" strokeWidth={5} />
        <polygon points="-36,115 36,115 20,85 -20,85" fill="#334155" stroke={OUTLINE} strokeWidth={3} />
        {!dark && (
          <polygon points="-32,115 32,115 210,620 -210,620" fill="rgba(254, 240, 138, 0.08)" />
        )}
      </g>
    ))}

    {/* Tall cargo shelves / crates + floor shadows */}
    <g transform="translate(120, 320)">
      <ellipse cx={210} cy={374} rx={235} ry={16} fill="rgba(2, 6, 23, 0.5)" />
      <rect x={0} y={0} width={220} height={370} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
      <line x1={0} y1={120} x2={220} y2={120} stroke={OUTLINE} strokeWidth={4} />
      <line x1={0} y1={240} x2={220} y2={240} stroke={OUTLINE} strokeWidth={4} />
      <rect x={235} y={140} width={180} height={230} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
      <line x1={235} y1={140} x2={415} y2={370} stroke="#78350f" strokeWidth={4} />
    </g>
    <g transform="translate(1480, 340)">
      <ellipse cx={130} cy={354} rx={155} ry={16} fill="rgba(2, 6, 23, 0.5)" />
      <rect x={0} y={0} width={260} height={350} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
      <line x1={0} y1={170} x2={260} y2={170} stroke={OUTLINE} strokeWidth={4} />
    </g>

    {/* Electrical junction box on rear wall */}
    <g transform="translate(910, 210)">
      <rect x={0} y={0} width={110} height={140} rx={6} fill="#475569" stroke={OUTLINE} strokeWidth={4} />
      {upgraded ? (
        <path d="M 55 140 L 55 240 L 180 240" fill="none" stroke="#22c55e" strokeWidth={10} />
      ) : (
        frayedWires && (
          <g fill="none" strokeWidth={5}>
            <path d="M 35 140 Q 10 190 48 235" stroke="#ef4444" />
            <path d="M 75 140 Q 105 185 65 242" stroke="#eab308" />
          </g>
        )
      )}
    </g>

    <rect x={0} y={690} width={1920} height={390} fill="#334155" />
    <rect x={0} y={690} width={1920} height={22} fill="rgba(2, 6, 23, 0.35)" />
    <line x1={0} y1={690} x2={1920} y2={690} stroke={OUTLINE} strokeWidth={4} />
  </g>
);

export const WarehouseForegroundSilhouettes: React.FC = () => (
  <g pointerEvents="none" opacity={0.72}>
    <rect x={-30} y={660} width={185} height={440} rx={8} fill="#020617" />
    <rect x={1755} y={640} width={200} height={460} rx={8} fill="#020617" />
  </g>
);

export const TeaShopBackdrop: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="p2-tea-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#fed7aa" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#p2-tea-sky)" />

    <CartoonTree x={1650} y={480} scale={1.2} />

    {/* Small Food & Tea Stall + shadow */}
    <g transform="translate(180, 220)">
      <ellipse cx={290} cy={476} rx={320} ry={18} fill="rgba(2, 6, 23, 0.35)" />
      <rect x={0} y={60} width={580} height={410} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4} />
      <polygon points="-35,70 615,70 590,-10 -10,-10" fill="#dc2626" stroke={OUTLINE} strokeWidth={4} />
      <text
        x={290}
        y={42}
        textAnchor="middle"
        fill="#fef08a"
        fontSize={32}
        fontWeight={700}
        fontFamily='"Hind Siliguri", sans-serif'
      >
        চা-নাস্তা ও পানীয়
      </text>
      <rect x={25} y={280} width={530} height={190} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
      {[90, 170, 250].map((jx) => (
        <rect key={jx} x={jx} y={210} width={52} height={70} rx={8} fill="#bae6fd" stroke={OUTLINE} strokeWidth={3} opacity={0.85} />
      ))}
    </g>

    {/* Parked Car on Right + shadow */}
    <g transform="translate(1320, 500)">
      <ellipse cx={142} cy={118} rx={152} ry={15} fill="rgba(2, 6, 23, 0.4)" />
      <path
        d="M 10 55 L 45 12 L 185 12 L 235 52 L 285 60 L 285 95 L 0 95 L 0 60 Z"
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      <circle cx={62} cy={95} r={24} fill="#0f172a" stroke="#cbd5e1" strokeWidth={5} />
      <circle cx={225} cy={95} r={24} fill="#0f172a" stroke="#cbd5e1" strokeWidth={5} />
    </g>

    <rect x={0} y={690} width={1920} height={390} fill="#475569" />
  </g>
);

export const OfficeBackdrop: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill="#fef3c7" />
    <rect x={0} y={640} width={1920} height={440} fill="#78350f" />
    <g transform="translate(160, 150)">
      <rect x={0} y={0} width={320} height={460} fill="#451a03" stroke={OUTLINE} strokeWidth={4} />
      {[110, 220, 330].map((sy) => (
        <line key={sy} x1={0} y1={sy} x2={320} y2={sy} stroke="#78350f" strokeWidth={10} />
      ))}
    </g>
    <g transform="translate(1220, 120)">
      <rect x={0} y={0} width={520} height={320} rx={8} fill="#bae6fd" stroke={OUTLINE} strokeWidth={5} />
      <rect x={40} y={140} width={80} height={180} fill="#64748b" />
      <rect x={160} y={90} width={100} height={230} fill="#475569" />
      <rect x={310} y={120} width={90} height={200} fill="#64748b" />
    </g>
    <ellipse cx={960} cy={712} rx={450} ry={18} fill="rgba(2, 6, 23, 0.36)" />
    <rect x={540} y={530} width={840} height={180} rx={8} fill="#78350f" stroke={OUTLINE} strokeWidth={4.5} />
  </g>
);

export const SchoolGateBackdrop: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="p2-school-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#e0f2fe" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#p2-school-sky)" />
    <CartoonTree x={250} y={495} scale={1.15} />
    <CartoonTree x={1670} y={490} scale={1.2} />
    <g transform="translate(460, 190)">
      <rect x={0} y={60} width={1000} height={380} rx={8} fill="#fef3c7" stroke={OUTLINE} strokeWidth={4.5} />
      <polygon points="-20,65 500,-35 1020,65" fill="#dc2626" stroke={OUTLINE} strokeWidth={4.5} />
      {/* School Signboard */}
      <rect x={320} y={92} width={360} height={54} rx={8} fill="#1e3a8a" stroke={OUTLINE} strokeWidth={3.5} />
      <text
        x={500}
        y={128}
        textAnchor="middle"
        fill="#fef08a"
        fontSize={28}
        fontWeight={700}
        fontFamily='"Hind Siliguri", sans-serif'
      >
        আদর্শ উচ্চ বিদ্যালয়
      </text>
      {[120, 290, 620, 790].map((wx) => (
        <rect key={wx} x={wx} y={165} width={95} height={110} rx={6} fill="#7dd3fc" stroke={OUTLINE} strokeWidth={3.5} />
      ))}
      <rect x={440} y={260} width={120} height={180} rx={8} fill="#92400e" stroke={OUTLINE} strokeWidth={4} />
    </g>
    <rect x={0} y={690} width={1920} height={390} fill="#64748b" />
    <rect x={440} y={690} width={1040} height={22} fill="rgba(2, 6, 23, 0.28)" />
  </g>
);

export const LeatherWalletProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  open?: boolean;
}> = ({ x, y, scale = 1, open = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={open ? 64 : 36} rx={open ? 120 : 66} ry={12} fill="rgba(2, 6, 23, 0.35)" />
    {open ? (
      <>
        <rect x={-110} y={-50} width={220} height={105} rx={12} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={-90} y={-68} width={160} height={46} rx={4} fill="#22c55e" stroke={OUTLINE} strokeWidth={3} />
        <rect x={-72} y={-58} width={155} height={44} rx={4} fill="#4ade80" stroke={OUTLINE} strokeWidth={3} />
        <rect x={20} y={-10} width={70} height={46} rx={5} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.5} />
      </>
    ) : (
      <>
        <rect x={-60} y={-32} width={120} height={64} rx={10} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
        <rect x={16} y={-10} width={44} height={20} rx={5} fill="#92400e" stroke={OUTLINE} strokeWidth={3} />
        <circle cx={28} cy={0} r={4} fill="#fbbf24" />
      </>
    )}
  </g>
);

export const WaterBottleProp: React.FC<{
  x: number;
  y: number;
  rot?: number;
  scale?: number;
}> = ({ x, y, rot = 0, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-18} y={-52} width={36} height={96} rx={10} fill="#7dd3fc" opacity={0.9} stroke={OUTLINE} strokeWidth={3.5} />
    <rect x={-18} y={-12} width={36} height={24} fill="#0284c7" stroke={OUTLINE} strokeWidth={2.5} />
    <rect x={-10} y={-66} width={20} height={14} rx={3} fill="#ef4444" stroke={OUTLINE} strokeWidth={3} />
  </g>
);

export const SchoolBooksProp: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <rect x={-55} y={-20} width={110} height={22} rx={4} fill="#ef4444" stroke={OUTLINE} strokeWidth={3} />
    <rect x={-50} y={-42} width={100} height={22} rx={4} fill="#3b82f6" stroke={OUTLINE} strokeWidth={3} />
    <rect x={-45} y={-64} width={92} height={22} rx={4} fill="#22c55e" stroke={OUTLINE} strokeWidth={3} />
  </g>
);
