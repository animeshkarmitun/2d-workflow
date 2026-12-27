import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ParallaxLayer } from "../../../components/CameraRig";

const FG_STROKE = "#18181b";

/**
 * Illustrated, desaturated, 0px-stroke Dhaka city skyline seen through office/apartment glass.
 * Supports day, warmAfternoon, goldenDawn, and night moods!
 */
const IllustratedCitySkyline: React.FC<{
  mood?: "day" | "afternoon" | "golden" | "night";
}> = ({ mood = "day" }) => {
  const frame = useCurrentFrame();
  const cloudDrift = (frame * 0.22) % 420;
  const birdX = ((frame * 1.1) % 2100) - 100;
  const birdFlap = Math.sin(frame * 0.22) * 5;

  const palette = {
    day: {
      skyTop: "#c7ddd9", skyBot: "#e5efe9", far: "#b3c7c2", mid: "#98b3ad",
      win: "#d6e5e1", treeBack: "#94b49f", treeFront: "#7ca189", orb: "#f7e09f",
    },
    afternoon: {
      skyTop: "#d9e0d7", skyBot: "#f2e4cc", far: "#c3c7be", mid: "#acb2aa",
      win: "#e5dfd4", treeBack: "#a7b9a1", treeFront: "#8ea589", orb: "#f5d38c",
    },
    golden: {
      skyTop: "#d8cdb8", skyBot: "#fae7b8", far: "#c9b99b", mid: "#b0a085",
      win: "#f2e4c7", treeBack: "#93ab86", treeFront: "#7b946e", orb: "#fde047",
    },
    night: {
      skyTop: "#0f172a", skyBot: "#1e293b", far: "#1b283c", mid: "#24344d",
      win: "#fde68a", treeBack: "#182c25", treeFront: "#12231d", orb: "#fef9c3",
    },
  }[mood];

  const isNight = mood === "night";

  const midTowers = [
    { x: 140, y: 340, w: 170, h: 460, cols: 3, rows: 9, spire: false },
    { x: 510, y: 290, w: 190, h: 510, cols: 4, rows: 10, spire: true },
    { x: 980, y: 320, w: 175, h: 480, cols: 3, rows: 9, spire: false },
    { x: 1310, y: 265, w: 195, h: 535, cols: 4, rows: 11, spire: true },
    { x: 1620, y: 345, w: 185, h: 455, cols: 3, rows: 9, spire: false },
  ];

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id={`p21Sky-${mood}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBot} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill={`url(#p21Sky-${mood})`} />

      <ParallaxLayer depth={0.35}>
        {/* Sun / Moon */}
        <circle cx={1490} cy={195} r={isNight ? 78 : 126} fill={palette.orb} opacity={isNight ? 0.14 : 0.34} />
        <circle cx={1490} cy={195} r={isNight ? 46 : 74} fill={palette.orb} opacity={0.86} />
        {isNight && <circle cx={1508} cy={182} r={42} fill={palette.skyTop} opacity={0.95} />}

        {/* Faint twinkling stars at night OR drifting clouds during day */}
        {isNight ? (
          <g fill="#fef9c3">
            {[
              [210, 120], [340, 190], [580, 95], [760, 165], [990, 110],
              [1180, 175], [1340, 100], [1690, 130], [1810, 210],
            ].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r={2 + (i % 2)} opacity={0.45 + 0.35 * Math.sin(frame * 0.06 + i * 1.4)} />
            ))}
          </g>
        ) : (
          <>
            <g fill="#ffffff" opacity={mood === "golden" ? 0.52 : 0.62} transform={`translate(${cloudDrift - 180}, 0)`}>
              <rect x={160} y={118} width={230} height={44} rx={22} />
              <rect x={212} y={92} width={126} height={38} rx={19} />
              <rect x={860} y={160} width={270} height={46} rx={23} />
              <rect x={922} y={136} width={140} height={36} rx={18} />
              <rect x={1480} y={228} width={200} height={38} rx={19} />
            </g>
            <g fill="none" stroke={mood === "golden" ? "#78716c" : "#64748b"} strokeWidth={2.2} strokeLinecap="round" opacity={0.46}>
              <path d={`M ${birdX},165 Q ${birdX + 8},${157 + birdFlap} ${birdX + 16},165 Q ${birdX + 24},${157 + birdFlap} ${birdX + 32},165`} />
              <path d={`M ${birdX + 52},192 Q ${birdX + 59},${185 - birdFlap * 0.7} ${birdX + 66},192 Q ${birdX + 73},${185 - birdFlap * 0.7} ${birdX + 80},192`} />
            </g>
          </>
        )}

        {/* Distant skyline */}
        <g fill={palette.far}>
          <rect x={50} y={280} width={150} height={510} rx={3} />
          <rect x={90} y={258} width={54} height={24} />
          <rect x={290} y={210} width={175} height={580} rx={3} />
          <rect x={340} y={180} width={72} height={32} />
          <rect x={710} y={250} width={190} height={540} rx={3} />
          <rect x={1150} y={195} width={165} height={595} rx={3} />
          <rect x={1226} y={145} width={6} height={52} />
          <rect x={1490} y={295} width={150} height={495} rx={3} />
        </g>

        {/* Mid skyline with window grids */}
        <g>
          {midTowers.map((t, ti) => (
            <g key={ti}>
              <rect x={t.x} y={t.y} width={t.w} height={t.h} rx={3} fill={palette.mid} />
              <rect x={t.x + 22} y={t.y - 18} width={48} height={20} fill={palette.mid} />
              {t.spire && <rect x={t.x + t.w * 0.5 - 3} y={t.y - 54} width={6} height={56} fill={palette.mid} />}
              {Array.from({ length: t.rows }).map((_, r) =>
                Array.from({ length: t.cols }).map((__, c) => {
                  const lit = isNight ? (r * 3 + c * 7 + ti) % 4 === 0 : true;
                  if (!lit) return null;
                  const wx = t.x + 22 + c * ((t.w - 44) / t.cols) + 4;
                  const wy = t.y + 24 + r * 36;
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={wx}
                      y={wy}
                      width={(t.w - 44) / t.cols - 12}
                      height={18}
                      rx={2}
                      fill={palette.win}
                      opacity={isNight ? 0.52 : (r + c + ti) % 5 === 0 ? 0.35 : 0.7}
                    />
                  );
                })
              )}
            </g>
          ))}
        </g>

        {/* Multi-lobe organic treetops */}
        <g fill={palette.treeBack} opacity={0.9}>
          {[90, 210, 350, 520, 690, 860, 1040, 1220, 1390, 1580, 1760, 1900].map((cx, i) => (
            <circle key={`tb-${i}`} cx={cx} cy={715 + (i % 3) * 14} r={62 + (i % 2) * 20} />
          ))}
        </g>
        <g fill={palette.treeFront}>
          {[140, 310, 480, 640, 820, 990, 1170, 1350, 1520, 1710, 1860].map((cx, i) => (
            <circle key={`tf-${i}`} cx={cx} cy={748 + (i % 2) * 12} r={54 + (i % 3) * 14} />
          ))}
          <rect x={-120} y={755} width={2200} height={140} />
        </g>
      </ParallaxLayer>

      {/* Subtle floating dust motes */}
      {!isNight && (
        <g fill="#fef9c3" opacity={mood === "golden" ? 0.58 : 0.4}>
          {[
            { x: 640, y: 210, sp: 0.04, r: 4 },
            { x: 920, y: 310, sp: 0.03, r: 3 },
            { x: 1180, y: 260, sp: 0.05, r: 3.5 },
            { x: 1380, y: 340, sp: 0.035, r: 4.5 },
            { x: 1520, y: 190, sp: 0.045, r: 3 },
          ].map((d, i) => (
            <circle key={i} cx={d.x + Math.sin(frame * d.sp + i * 2) * 18} cy={d.y + Math.cos(frame * d.sp * 0.8 + i) * 14} r={d.r} />
          ))}
        </g>
      )}
    </svg>
  );
};

export const ForegroundOfficePlant: React.FC<{ side?: "left" | "right"; yOffset?: number }> = ({
  side = "right",
  yOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.042 + (side === "left" ? 1.5 : 0)) * 2.4;
  const isRight = side === "right";
  const tx = isRight ? 1765 : 155;
  const flip = isRight ? 1 : -1;

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <ParallaxLayer depth={1.25}>
        <g transform={`translate(${tx}, ${1060 + yOffset}) scale(${flip}, 1) rotate(${sway})`}>
          <path d="M 10,40 Q -75,-150 -205,-250 Q -120,-305 -16,-165 Q 20,-65 16,40 Z" fill="#356e4f" stroke={FG_STROKE} strokeWidth={3.1} strokeLinejoin="round" />
          <path d="M 20,40 Q -18,-210 -64,-345 Q 32,-335 58,-155 Q 64,-35 38,40 Z" fill="#488d67" stroke={FG_STROKE} strokeWidth={3.1} strokeLinejoin="round" />
          <path d="M 28,25 Q 4,-165 -44,-310" stroke="#28533b" strokeWidth={2.5} fill="none" />
          <path d="M -10,40 Q -155,-70 -285,-115 Q -225,-200 -74,-112 Q 8,-52 14,40 Z" fill="#56a176" stroke={FG_STROKE} strokeWidth={3.1} strokeLinejoin="round" />
          <path d="M -8,18 Q -138,-68 -252,-108" stroke="#28533b" strokeWidth={2.5} fill="none" />
          <path d="M 45,40 Q 115,-140 190,-220 Q 225,-135 120,-20 Q 75,20 55,40 Z" fill="#488d67" stroke={FG_STROKE} strokeWidth={3.1} strokeLinejoin="round" />
        </g>
      </ParallaxLayer>
    </svg>
  );
};

// ── 1. Boardroom (Day / Golden Dawn) ──────────────────────────────────────────

export const BoardroomBackdrop: React.FC<{ golden?: boolean; chairs?: number[] }> = ({
  golden = false,
  chairs = [380, 960, 1545],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const barGrowth = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 95 } });
  const bars = [
    { x: 74, h: 74, fill: "#93c5fd" },
    { x: 164, h: 114, fill: "#60a5fa" },
    { x: 254, h: 158, fill: "#38bdf8" },
    { x: 344, h: 204, fill: "#0284c7" },
  ];

  return (
    <>
      <IllustratedCitySkyline mood={golden ? "golden" : "day"} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g fill="#bcc9cc" opacity={0.62}>
          <rect x={0} y={0} width={1920} height={60} />
          <rect x={430} y={60} width={16} height={760} />
          <rect x={1470} y={60} width={16} height={760} />
          <rect x={950} y={60} width={12} height={760} opacity={0.45} />
        </g>
        <rect x={0} y={60} width={430} height={820} fill={golden ? "#ebe0c9" : "#e7dccb"} />
        {[40, 90, 140, 190, 240, 290, 340, 390].map((lx) => (
          <line key={lx} x1={lx} y1={60} x2={lx} y2={880} stroke="#d1c2ac" strokeWidth={3} />
        ))}
        <g transform="translate(105, 165)">
          <rect x={0} y={0} width={220} height={270} rx={4} fill="#b59d82" />
          <rect x={14} y={14} width={192} height={242} fill="#f4efe6" />
          <circle cx={110} cy={125} r={54} fill="#7ca189" opacity={0.7} />
          <path d="M 14,256 Q 90,150 206,220 L 206,256 Z" fill="#c79e72" opacity={0.55} />
        </g>
        <rect x={1486} y={60} width={434} height={820} fill={golden ? "#ebe0c9" : "#e7dccb"} opacity={0.38} />
        <g transform="translate(650, 92)">
          <rect x={0} y={0} width={620} height={328} rx={14} fill="#f8fafc" stroke="#94a3b8" strokeWidth={3} />
          <rect x={22} y={22} width={576} height={36} rx={6} fill="#e2e8f0" />
          <rect x={36} y={33} width={220} height={14} rx={4} fill="#64748b" />
          {[140, 195, 250, 300].map((gy) => (
            <line key={gy} x1={60} y1={gy} x2={415} y2={gy} stroke="#e2e8f0" strokeWidth={2} />
          ))}
          {bars.map((b, i) => (
            <rect key={i} x={b.x} y={300 - b.h * barGrowth} width={56} height={b.h * barGrowth} rx={6} fill={b.fill} />
          ))}
          <path d={`M 102,${290 - 74 * barGrowth} L 192,${290 - 114 * barGrowth} L 282,${290 - 158 * barGrowth} L 372,${290 - 204 * barGrowth}`} fill="none" stroke="#f59e0b" strokeWidth={5} strokeLinecap="round" />
          <circle cx={372} cy={290 - 204 * barGrowth} r={8} fill="#f59e0b" />
          <rect x={440} y={108} width={144} height={74} rx={10} fill="#ecfdf5" />
          <text x={512} y={157} textAnchor="middle" fill="#059669" fontSize={34} fontWeight={800} fontFamily="sans-serif">+42%</text>
        </g>
        <polygon points="1080,60 1820,60 1520,880 780,880" fill={golden ? "#fef08a" : "#ffffff"} opacity={golden ? 0.2 : 0.14} />
        <rect x={0} y={760} width={1920} height={320} fill="#d7cbb9" />
        {chairs.map((cx, i) => (
          <g key={i} transform={`translate(${cx}, 690)`}>
            <rect x={-110} y={-180} width={220} height={320} rx={38} fill={i === 1 ? "#475569" : "#334155"} opacity={0.55} />
          </g>
        ))}
      </svg>
    </>
  );
};

export const BoardroomTableForeground: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <path d="M -40,860 L 1960,860 L 1980,1100 L -60,1100 Z" fill="#8b6246" stroke={FG_STROKE} strokeWidth={3.2} />
    <rect x={-40} y={860} width={2000} height={18} fill="#a47859" />
    <path d="M 120,910 Q 520,902 980,914 M 1140,928 Q 1480,922 1840,930" stroke="#755038" strokeWidth={2.5} fill="none" opacity={0.55} />
    <path d="M 160,892 L 340,892 L 370,946 L 136,946 Z" fill="#f8fafc" stroke={FG_STROKE} strokeWidth={2.5} strokeLinejoin="round" />
    <rect x={1560} y={840} width={42} height={58} rx={6} fill="rgba(224,242,254,0.78)" stroke={FG_STROKE} strokeWidth={2.4} />
  </svg>
);

// ── 2. Manager Cabin ──────────────────────────────────────────────────────────

export const ManagerCabinBackdrop: React.FC<{ golden?: boolean }> = ({ golden = false }) => (
  <>
    <IllustratedCitySkyline mood={golden ? "golden" : "afternoon"} />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={630} height={1080} fill="#e5d5bf" />
      <rect x={1440} y={0} width={480} height={1080} fill="#e5d5bf" />
      <rect x={630} y={0} width={810} height={78} fill="#d2bfa5" />
      {[90, 180, 270, 360, 450, 540, 1540, 1660, 1780].map((wx) => (
        <line key={wx} x1={wx} y1={0} x2={wx} y2={1080} stroke="#cfb99e" strokeWidth={2.5} />
      ))}
      {[82, 98, 114, 130].map((by) => (
        <line key={by} x1={630} y1={by} x2={1440} y2={by} stroke="#cbd5c7" strokeWidth={6} opacity={0.65} />
      ))}
      <g transform="translate(76, 128)">
        <rect x={0} y={0} width={460} height={500} rx={8} fill="#c8ae90" />
        {[128, 254, 380].map((sy) => (
          <rect key={sy} x={14} y={sy} width={432} height={14} fill="#ad8e6d" />
        ))}
        <rect x={30} y={40} width={34} height={88} rx={3} fill="#4f6d7a" />
        <rect x={68} y={54} width={28} height={74} rx={3} fill="#9c6644" />
        <rect x={100} y={36} width={36} height={92} rx={3} fill="#3d5a4f" />
        <rect x={140} y={48} width={26} height={80} rx={3} fill="#7f5539" />
        <path d="M 210,128 L 228,54 L 254,60 L 236,128 Z" fill="#8b5e3c" />
        <g transform="translate(340, 48)">
          <rect x={16} y={64} width={44} height={16} rx={3} fill="#5c4033" />
          <path d="M 24,20 L 52,20 L 44,58 L 32,58 Z" fill="#d9a13b" />
          <circle cx={38} cy={22} r={16} fill="#e5b85c" />
        </g>
        <rect x={32} y={168} width={40} height={86} rx={3} fill="#5b7285" />
        <rect x={78} y={176} width={38} height={78} rx={3} fill="#4a5d6e" />
        <rect x={122} y={164} width={42} height={90} rx={3} fill="#92755b" />
        <g transform="translate(226, 200)">
          <path d="M 0,54 L 8,22 L 42,22 L 50,54 Z" fill="#b57a55" />
          <path d="M 25,22 Q 4,-12 10,-28 Q 28,-10 25,22 Z" fill="#5e8c6a" />
          <path d="M 25,22 Q 48,-8 44,-26 Q 28,-6 25,22 Z" fill="#4f7c5b" />
        </g>
        <g transform="translate(318, 168)">
          <rect x={0} y={0} width={96} height={82} rx={4} fill="#8c6f55" />
          <rect x={8} y={8} width={80} height={66} fill="#efe7da" />
          <circle cx={34} cy={34} r={11} fill="#b0947d" />
          <circle cx={60} cy={38} r={9} fill="#b0947d" />
          <path d="M 18,74 Q 48,44 78,74 Z" fill="#9a8370" />
        </g>
        <rect x={38} y={322} width={132} height={18} rx={3} fill="#7c9082" />
        <rect x={44} y={342} width={140} height={18} rx={3} fill="#5c6b73" />
        <rect x={34} y={362} width={152} height={18} rx={3} fill="#9c7e63" />
        <rect x={280} y={302} width={38} height={78} rx={3} fill="#4f5d75" />
        <rect x={324} y={310} width={36} height={70} rx={3} fill="#8b6b58" />
        <rect x={366} y={298} width={40} height={82} rx={3} fill="#5f7a68" />
      </g>
      <g transform="translate(1510, 148)">
        <rect x={0} y={0} width={300} height={224} rx={6} fill="#ad8f6f" />
        <rect x={16} y={16} width={268} height={192} rx={2} fill="#faf5ec" />
        <rect x={54} y={56} width={192} height={14} rx={4} fill="#cbd5e1" />
        <rect x={80} y={88} width={140} height={10} rx={4} fill="#cbd5e1" />
        <circle cx={150} cy={150} r={22} fill="#e5b85c" />
      </g>
      <rect x={630} y={78} width={810} height={760} fill={golden ? "#fef08a" : "#fef3c7"} opacity={golden ? 0.2 : 0.14} />
      <rect x={360} y={505} width={240} height={360} rx={42} fill="#334155" opacity={0.48} />
      <rect x={1320} y={535} width={220} height={330} rx={38} fill="#475569" opacity={0.42} />
    </svg>
  </>
);

export const ManagerDeskForeground: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <path d="M -40,866 L 1960,866 L 1980,1100 L -60,1100 Z" fill="#7c5338" stroke={FG_STROKE} strokeWidth={3.2} />
    <rect x={-40} y={866} width={2000} height={16} fill="#966849" />
    <path d="M 80,925 Q 600,916 1120,928" stroke="#64412c" strokeWidth={2.5} fill="none" opacity={0.5} />
    {/* Brass nameplate placed cleanly left of solo zoom subtitle center */}
    <g transform="translate(185, 838)">
      <path d="M 0,30 L 16,0 L 204,0 L 220,30 Z" fill="#1e293b" stroke={FG_STROKE} strokeWidth={2.4} />
      <text x={110} y={21} textAnchor="middle" fill="#fbbf24" fontSize={15} fontWeight={700} fontFamily='"Hind Siliguri", sans-serif'>
        কামাল আহমেদ • ম্যানেজার
      </text>
    </g>
    <g transform="translate(1580, 818)">
      <rect x={0} y={0} width={48} height={54} rx={8} fill="#f8fafc" stroke={FG_STROKE} strokeWidth={2.5} />
      <path d="M 48,12 C 64,12 64,38 48,38" fill="none" stroke={FG_STROKE} strokeWidth={2.5} />
    </g>
  </svg>
);

// ── 3. Open-Plan Office Desk ──────────────────────────────────────────────────

export const OfficeDeskBackdrop: React.FC<{ golden?: boolean }> = ({ golden = false }) => (
  <>
    <IllustratedCitySkyline mood={golden ? "golden" : "afternoon"} />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={1920} height={68} fill="#c4ccc9" opacity={0.68} />
      <rect x={0} y={68} width={430} height={820} fill={golden ? "#ebe7dc" : "#e2e6e1"} />
      <rect x={1490} y={68} width={430} height={820} fill={golden ? "#ebe7dc" : "#e2e6e1"} />
      <g transform="translate(76, 150)">
        <rect x={0} y={0} width={290} height={220} rx={8} fill="#cfb99e" />
        <rect x={22} y={24} width={96} height={74} rx={3} fill="#fef3c7" />
        <circle cx={70} cy={32} r={4} fill="#dc2626" opacity={0.7} />
        <rect x={144} y={38} width={116} height={82} rx={3} fill="#dbeafe" />
        <circle cx={202} cy={46} r={4} fill="#2563eb" opacity={0.7} />
        <rect x={42} y={124} width={104} height={66} rx={3} fill="#fce7f3" />
        <rect x={170} y={136} width={88} height={58} rx={3} fill="#dcfce7" />
      </g>
      <g>
        <rect x={60} y={530} width={460} height={290} rx={10} fill="#c6cec9" />
        <rect x={190} y={480} width={150} height={95} rx={6} fill="#9aa5a0" />
        <rect x={202} y={492} width={126} height={70} rx={3} fill="#d7e1dc" />
        <rect x={256} y={575} width={18} height={26} fill="#9aa5a0" />
        <rect x={1350} y={520} width={520} height={300} rx={10} fill="#c6cec9" />
        <rect x={1510} y={472} width={160} height={100} rx={6} fill="#9aa5a0" />
        <rect x={1522} y={484} width={136} height={74} rx={3} fill="#d7e1dc" />
      </g>
      {[610, 1290].map((lx) => (
        <g key={lx}>
          <polygon points={`${lx - 32},142 ${lx + 32},142 ${lx + 240},780 ${lx - 240},780`} fill="#fef3c7" opacity={golden ? 0.14 : 0.1} />
          <line x1={lx} y1={0} x2={lx} y2={138} stroke="#94a3b8" strokeWidth={3} />
          <path d={`M ${lx - 48},142 L ${lx + 48},142 L ${lx + 34},110 L ${lx - 34},110 Z`} fill="#475569" />
          <ellipse cx={lx} cy={143} rx={38} ry={8} fill="#fef08a" opacity={0.82} />
        </g>
      ))}
    </svg>
  </>
);

export const WorkstationDeskForeground: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <path d="M -40,872 L 1960,872 L 1980,1100 L -60,1100 Z" fill="#d4c3ad" stroke={FG_STROKE} strokeWidth={3.2} />
    <rect x={-40} y={872} width={2000} height={14} fill="#e2d4c2" />
    <g transform="translate(220, 822)">
      <line x1={12} y1={0} x2={6} y2={-28} stroke="#2563eb" strokeWidth={5} strokeLinecap="round" />
      <line x1={26} y1={0} x2={32} y2={-24} stroke="#dc2626" strokeWidth={5} strokeLinecap="round" />
      <rect x={0} y={0} width={44} height={54} rx={6} fill="#475569" stroke={FG_STROKE} strokeWidth={2.4} />
    </g>
    <g transform="translate(1410, 774)">
      <path d="M 0,104 L 24,0 L 236,0 L 214,104 Z" fill="#475569" stroke={FG_STROKE} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={120} cy={52} r={13} fill="#94a3b8" />
    </g>
  </svg>
);

// ── 4. Office Corridor (Scene 6) ──────────────────────────────────────────────

export const OfficeCorridorBackdrop: React.FC = () => (
  <>
    <IllustratedCitySkyline mood="afternoon" />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={1920} height={74} fill="#bcc6c4" opacity={0.7} />
      <rect x={0} y={74} width={320} height={1006} fill="#dfd9ce" />
      <rect x={1600} y={74} width={320} height={1006} fill="#dfd9ce" />
      {/* Soft office floor & railing */}
      <rect x={0} y={780} width={1920} height={300} fill="#c9c2b5" />
      <line x1={320} y1={780} x2={1600} y2={780} stroke="#a69e90" strokeWidth={6} />
      <g fill="#aeb8b5" opacity={0.55}>
        <rect x={720} y={74} width={14} height={706} />
        <rect x={1180} y={74} width={14} height={706} />
      </g>
      {/* Muted directory sign */}
      <g transform="translate(66, 190)">
        <rect x={0} y={0} width={190} height={240} rx={8} fill="#b5b2a8" />
        <rect x={24} y={32} width={142} height={18} rx={4} fill="#f4f1ea" />
        {[76, 114, 152, 190].map((ly) => (
          <rect key={ly} x={24} y={ly} width={116} height={12} rx={3} fill="#e5e0d5" />
        ))}
      </g>
      {/* Subtle wall clock */}
      <g transform="translate(1760, 210)">
        <circle cx={0} cy={0} r={54} fill="#f8fafc" stroke="#94a3b8" strokeWidth={6} />
        <line x1={0} y1={0} x2={0} y2={-30} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
        <line x1={0} y1={0} x2={24} y2={10} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
      </g>
    </svg>
  </>
);

// ── 5. Night Home Apartment (Scene 9) ─────────────────────────────────────────

export const NightApartmentBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.03) * 4;
  return (
    <>
      <IllustratedCitySkyline mood="night" />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {/* Warm moody slate bedroom/study walls flanking window */}
        <rect x={0} y={0} width={540} height={1080} fill="#1f2937" />
        <rect x={1380} y={0} width={540} height={1080} fill="#1f2937" />
        <rect x={540} y={0} width={840} height={90} fill="#172030" />
        {/* Soft swaying window curtains (0px dark outline!) */}
        <path d={`M 540,86 L 670,86 Q ${680 + sway},460 ${650 + sway},840 L 540,840 Z`} fill="#334155" opacity={0.92} />
        <path d={`M 1380,86 L 1250,86 Q ${1240 - sway},460 ${1270 - sway},840 L 1380,840 Z`} fill="#334155" opacity={0.92} />
        {/* Framed family photo on left wall */}
        <g transform="translate(150, 210)">
          <rect x={0} y={0} width={220} height={175} rx={6} fill="#3f3f46" />
          <rect x={14} y={14} width={192} height={147} fill="#52525b" />
          <circle cx={82} cy={72} r={22} fill="#a1a1aa" opacity={0.6} />
          <circle cx={136} cy={78} r={19} fill="#a1a1aa" opacity={0.6} />
          <path d="M 38,161 Q 110,98 182,161 Z" fill="#71717a" opacity={0.65} />
        </g>
        {/* Warm brass bedside/desk lamp glow pool */}
        <polygon points="1450,420 1590,420 1760,920 1050,920" fill="#fde68a" opacity={0.14} />
        <rect x={1510} y={440} width={14} height={410} fill="#94a3b8" />
        <path d="M 1435,440 L 1600,440 L 1568,350 L 1468,350 Z" fill="#fef3c7" stroke={FG_STROKE} strokeWidth={2.5} />
      </svg>
    </>
  );
};

export const NightDeskForeground: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <path d="M -40,860 L 1960,860 L 1980,1100 L -60,1100 Z" fill="#3b2f2a" stroke={FG_STROKE} strokeWidth={3.2} />
    <rect x={-40} y={860} width={2000} height={14} fill="#524139" />
    {/* Closed laptop + mug on night desk */}
    <rect x={1460} y={840} width={220} height={22} rx={5} fill="#475569" stroke={FG_STROKE} strokeWidth={2.5} />
    <rect x={260} y={808} width={44} height={54} rx={7} fill="#cbd5e1" stroke={FG_STROKE} strokeWidth={2.4} />
  </svg>
);

// ── In-World Silent Prop Cutaways & Story Cards ───────────────────────────────

export const TitleCardOverlay: React.FC<{ title: string; subtitle?: string; warm?: boolean }> = ({
  title,
  subtitle,
  warm = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: warm
          ? "linear-gradient(135deg, #292524 0%, #44403c 55%, #1c1917 100%)"
          : "linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #020617 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
      }}
    >
      <div
        style={{
          width: 110,
          height: 5,
          borderRadius: 99,
          backgroundColor: "#facc15",
          transform: `scaleX(${enter.toFixed(3)})`,
        }}
      />
      <div
        style={{
          color: "#fefce8",
          fontSize: 82,
          fontWeight: 800,
          fontFamily: '"Hind Siliguri", sans-serif',
          opacity: enter,
          transform: `translateY(${((1 - enter) * 18).toFixed(1)}px)`,
          textShadow: "0 10px 30px rgba(0,0,0,0.45)",
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{
            color: "#cbd5e1",
            fontSize: 36,
            fontWeight: 600,
            fontFamily: '"Hind Siliguri", sans-serif',
            opacity: enter * 0.9,
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};

export const GroupChatInsert: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 190 } });
  const zoom = interpolate(frame, [0, 48], [1, 1.05], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#cbb8a0", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ transform: `scale(${zoom.toFixed(3)})` }}>
        <rect x={0} y={0} width={1920} height={1080} fill="#cbb8a0" />
        {/* Smartphone resting on office desk */}
        <rect x={540} y={50} width={840} height={980} rx={58} fill="#0f172a" stroke={FG_STROKE} strokeWidth={8} />
        <rect x={576} y={96} width={768} height={888} rx={30} fill="#e2e8f0" />
        {/* Header */}
        <rect x={576} y={96} width={768} height={108} rx={26} fill="#1e3a8a" />
        <text x={630} y={162} fill="#fff" fontSize={36} fontWeight={800} fontFamily='"Hind Siliguri", sans-serif'>
          অফিস টিম গ্রুপ (২৪ জন)
        </text>
        {/* Rayhan's reckless public message */}
        <g transform={`translate(960, 430) scale(${(0.9 + pop * 0.1).toFixed(3)}) translate(-960, -430)`}>
          <rect x={636} y={260} width={668} height={310} rx={28} fill="#fef2f2" stroke="#dc2626" strokeWidth={5} />
          <text x={674} y={322} fill="#b91c1c" fontSize={30} fontWeight={800} fontFamily='"Hind Siliguri", sans-serif'>
            রায়হান • এখনই
          </text>
          <text x={674} y={388} fill="#0f172a" fontSize={34} fontWeight={700} fontFamily='"Hind Siliguri", sans-serif'>
            “কামাল স্যারের সিদ্ধান্তটা ভুল ছিল।
          </text>
          <text x={674} y={442} fill="#0f172a" fontSize={34} fontWeight={700} fontFamily='"Hind Siliguri", sans-serif'>
            আমার পরিকল্পনাটাই আসল কার্যকর!”
          </text>
          <text x={674} y={520} fill="#64748b" fontSize={26} fontWeight={600} fontFamily='"Hind Siliguri", sans-serif'>
            সবার দ্বারা দেখা হয়েছে ✓✓ (২৪/২৪)
          </text>
        </g>
        {/* Silent stunned bottom bar */}
        <rect x={636} y={640} width={648} height={86} rx={20} fill="#fff" />
        <text x={960} y={695} textAnchor="middle" fill="#64748b" fontSize={30} fontWeight={600} fontFamily='"Hind Siliguri", sans-serif'>
          কেউ কোনো উত্তর দেয়নি...
        </text>
      </svg>
    </div>
  );
};

export const PromotionEmailInsert: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const popScale = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 12, stiffness: 210, mass: 0.7 } });
  const zoom = interpolate(frame, [0, 48], [1.0, 1.05], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#d4c3ad", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ transform: `scale(${zoom.toFixed(3)})`, transformOrigin: "center center" }}>
        <rect x={0} y={0} width={1920} height={1080} fill="#c4b099" />
        <rect x={0} y={760} width={1920} height={320} fill="#b29c82" />
        <g transform="translate(1690, 560)">
          <circle cx={80} cy={80} r={76} fill="#f8fafc" stroke={FG_STROKE} strokeWidth={4} />
          <circle cx={80} cy={80} r={58} fill="#5c3a21" />
          <path d="M 150,55 C 200,55 200,105 150,105" fill="none" stroke="#f8fafc" strokeWidth={18} strokeLinecap="round" />
        </g>
        <rect x={235} y={70} width={1450} height={745} rx={30} fill="#0f172a" stroke={FG_STROKE} strokeWidth={6} />
        <rect x={265} y={102} width={1390} height={680} rx={10} fill="#f1f5f9" />
        <circle cx={960} cy={86} r={5} fill="#475569" />
        <path d="M 150,815 L 1770,815 L 1850,1050 L 70,1050 Z" fill="#94a3b8" stroke={FG_STROKE} strokeWidth={4} />
        <path d="M 240,842 L 1680,842 L 1720,945 L 200,945 Z" fill="#334155" />
        <rect x={780} y={962} width={360} height={68} rx={10} fill="#cbd5e1" stroke="#475569" strokeWidth={2} />
        <rect x={265} y={102} width={1390} height={82} rx={8} fill="#1e3a8a" />
        <text x={318} y={156} fill="#ffffff" fontSize={36} fontWeight={700} fontFamily='"Hind Siliguri", sans-serif'>
          অফিস ইনবক্স — মানবসম্পদ বিভাগ
        </text>
        <g transform={`translate(960, 465) scale(${(0.86 + popScale * 0.14).toFixed(3)}) translate(-960, -465)`}>
          <rect x={365} y={245} width={1190} height={425} rx={22} fill="#ffffff" stroke="#dc2626" strokeWidth={5} />
          <rect x={425} y={292} width={350} height={54} rx={27} fill="#fee2e2" />
          <text x={600} y={329} textAnchor="middle" fill="#b91c1c" fontSize={30} fontWeight={800} fontFamily='"Hind Siliguri", sans-serif'>
            নতুন পদোন্নতি ঘোষণা
          </text>
          <text x={425} y={422} fill="#0f172a" fontSize={44} fontWeight={800} fontFamily='"Hind Siliguri", sans-serif'>
            পদ: সিনিয়র এক্সিকিউটিভ
          </text>
          <rect x={425} y={476} width={1070} height={140} rx={16} fill="#fef9c3" stroke="#eab308" strokeWidth={4} />
          <text x={472} y={564} fill="#854d0e" fontSize={54} fontWeight={800} fontFamily='"Hind Siliguri", sans-serif'>
            মনোনীত কর্মকর্তা: নাবিল আহমেদ ✓
          </text>
        </g>
      </svg>
    </div>
  );
};

export const ReportErrorInsert: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 12, stiffness: 190 } });
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#cbb8a0", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <rect x={0} y={0} width={1920} height={1080} fill="#c4b099" />
        {/* Printed document lying on desk */}
        <rect x={300} y={96} width={1320} height={880} rx={16} fill="#f8fafc" stroke={FG_STROKE} strokeWidth={5} />
        <rect x={300} y={96} width={1320} height={96} rx={12} fill="#334155" />
        <text x={360} y={158} fill="#ffffff" fontSize={38} fontWeight={800} fontFamily='"Hind Siliguri", sans-serif'>
          নতুন প্রজেক্ট বাজেট রিপোর্ট (খসড়া) — নাবিল আহমেদ
        </text>
        {[290, 380, 470, 560].map((ry, i) => (
          <g key={i}>
            <rect x={380} y={ry} width={760} height={36} rx={6} fill="#e2e8f0" />
            <rect x={1210} y={ry} width={310} height={36} rx={6} fill="#cbd5e1" />
          </g>
        ))}
        {/* Highlighted red error box */}
        <g transform={`translate(960, 740) scale(${(0.88 + pop * 0.12).toFixed(3)}) translate(-960, -740)`}>
          <rect x={380} y={648} width={1140} height={190} rx={20} fill="#fef2f2" stroke="#dc2626" strokeWidth={7} />
          <text x={440} y={726} fill="#991b1b" fontSize={44} fontWeight={800} fontFamily='"Hind Siliguri", sans-serif'>
            ⚠ মোট বাজেট হিসাবের ভুল!
          </text>
          <text x={440} y={796} fill="#dc2626" fontSize={52} fontWeight={800} fontFamily='"Hind Siliguri", sans-serif'>
            পার্থক্য: ১৫,০০,০০০ টাকা!
          </text>
        </g>
      </svg>
    </div>
  );
};

export const MoralCardOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(135deg, #1c1917 0%, #292524 50%, #0f172a 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 170px",
        gap: 30,
        textAlign: "center",
      }}
    >
      <div
        style={{
          color: "#facc15",
          fontSize: 36,
          fontWeight: 800,
          letterSpacing: "0.06em",
          fontFamily: '"Hind Siliguri", sans-serif',
          opacity: enter,
        }}
      >
        গল্পের শিক্ষা
      </div>
      <div
        style={{
          color: "#fefce8",
          fontSize: 58,
          fontWeight: 800,
          lineHeight: 1.45,
          fontFamily: '"Hind Siliguri", sans-serif',
          opacity: enter,
          transform: `translateY(${((1 - enter) * 20).toFixed(1)}px)`,
        }}
      >
        নিজেকে বড় প্রমাণ করার সবচেয়ে ভালো উপায় অন্যকে ছোট করা নয় —
        <br />
        <span style={{ color: "#facc15" }}>বরং নিজের কাজ ও সম্মানে জায়গা তৈরি করা।</span>
      </div>
      <div
        style={{
          marginTop: 12,
          color: "#cbd5e1",
          fontSize: 30,
          fontWeight: 600,
          fontFamily: '"Hind Siliguri", sans-serif',
          opacity: enter * 0.85,
        }}
      >
        গল্পের চশমা (Golper Choshma) • পরের গল্পে আবার দেখা হবে
      </div>
    </div>
  );
};
