import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ParallaxLayer } from "../../../components/CameraRig";

const FG_STROKE = "#18181b";

/**
 * Illustrated, desaturated, 0px-stroke Dhaka skyline seen through office glass.
 * Adds window grids, rooftop details, drifting clouds, gliding birds & layered treetops
 * so backgrounds feel alive and crafted while NEVER competing with foreground characters.
 */
const IllustratedCitySkyline: React.FC<{ warmAfternoon?: boolean }> = ({
  warmAfternoon = false,
}) => {
  const frame = useCurrentFrame();
  const cloudDrift = (frame * 0.25) % 420;
  const birdX = ((frame * 1.15) % 2100) - 100;
  const birdFlap = Math.sin(frame * 0.24) * 5;

  const skyTop = warmAfternoon ? "#d9e0d7" : "#c7ddd9";
  const skyBot = warmAfternoon ? "#f2e4cc" : "#e5efe9";
  const bldgFar = warmAfternoon ? "#c3c7be" : "#b3c7c2";
  const bldgMid = warmAfternoon ? "#acb2aa" : "#98b3ad";
  const winTint = warmAfternoon ? "#e5dfd4" : "#d6e5e1";
  const treeBack = warmAfternoon ? "#a7b9a1" : "#94b49f";
  const treeFront = warmAfternoon ? "#8ea589" : "#7ca189";
  const sunFill = warmAfternoon ? "#f5d38c" : "#f7e09f";

  const midTowers = [
    { x: 140, y: 340, w: 170, h: 460, cols: 3, rows: 9, spire: false },
    { x: 510, y: 290, w: 190, h: 510, cols: 4, rows: 10, spire: true },
    { x: 980, y: 320, w: 175, h: 480, cols: 3, rows: 9, spire: false },
    { x: 1310, y: 265, w: 195, h: 535, cols: 4, rows: 11, spire: true },
    { x: 1620, y: 345, w: 185, h: 455, cols: 3, rows: 9, spire: false },
  ];

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <linearGradient id="wf3SkyV2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1920} height={1080} fill="url(#wf3SkyV2)" />

      {/* Properly nested SVG ParallaxLayer (depth 0.35 moves slower for true 2.5D depth!) */}
      <ParallaxLayer depth={0.35}>
        {/* Soft sun glow */}
        <circle cx={1490} cy={195} r={126} fill={sunFill} opacity={0.32} />
        <circle cx={1490} cy={195} r={74} fill={sunFill} opacity={0.86} />

        {/* Gently drifting soft clouds */}
        <g fill="#ffffff" opacity={0.62} transform={`translate(${cloudDrift - 180}, 0)`}>
          <rect x={160} y={118} width={230} height={44} rx={22} />
          <rect x={212} y={92} width={126} height={38} rx={19} />
          <rect x={860} y={160} width={270} height={46} rx={23} />
          <rect x={922} y={136} width={140} height={36} rx={18} />
          <rect x={1480} y={228} width={200} height={38} rx={19} />
        </g>

        {/* Distant gliding birds (0px muted silhouettes) */}
        <g
          fill="none"
          stroke={warmAfternoon ? "#78716c" : "#64748b"}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.48}
        >
          <path d={`M ${birdX},${165} Q ${birdX + 8},${157 + birdFlap} ${birdX + 16},${165} Q ${birdX + 24},${157 + birdFlap} ${birdX + 32},${165}`} />
          <path d={`M ${birdX + 52},${192} Q ${birdX + 59},${185 - birdFlap * 0.7} ${birdX + 66},${192} Q ${birdX + 73},${185 - birdFlap * 0.7} ${birdX + 80},${192}`} />
          <path d={`M ${birdX - 38},${186} Q ${birdX - 31},${180 + birdFlap * 0.8} ${birdX - 24},${186} Q ${birdX - 17},${180 + birdFlap * 0.8} ${birdX - 10},${186}`} />
        </g>

        {/* Distant atmospheric skyline silhouettes with rooftop tanks & steps */}
        <g fill={bldgFar}>
          <rect x={50} y={280} width={150} height={510} rx={3} />
          <rect x={90} y={258} width={54} height={24} />
          <rect x={290} y={210} width={175} height={580} rx={3} />
          <rect x={340} y={180} width={72} height={32} />
          <rect x={710} y={250} width={190} height={540} rx={3} />
          <rect x={1150} y={195} width={165} height={595} rx={3} />
          <rect x={1226} y={145} width={6} height={52} />
          <rect x={1490} y={295} width={150} height={495} rx={3} />
        </g>

        {/* Closer towers with subtle faint window grids & rooftop AC blocks */}
        <g>
          {midTowers.map((t, ti) => (
            <g key={ti}>
              <rect x={t.x} y={t.y} width={t.w} height={t.h} rx={3} fill={bldgMid} />
              <rect x={t.x + 22} y={t.y - 18} width={48} height={20} fill={bldgMid} />
              {t.spire && (
                <rect x={t.x + t.w * 0.5 - 3} y={t.y - 54} width={6} height={56} fill={bldgMid} />
              )}
              {Array.from({ length: t.rows }).map((_, r) =>
                Array.from({ length: t.cols }).map((__, c) => {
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
                      fill={winTint}
                      opacity={(r + c + ti) % 5 === 0 ? 0.35 : 0.72}
                    />
                  );
                })
              )}
            </g>
          ))}
        </g>

        {/* Lush multi-lobe organic treetops (NOT a giant flat oval!) */}
        <g fill={treeBack} opacity={0.9}>
          {[90, 210, 350, 520, 690, 860, 1040, 1220, 1390, 1580, 1760, 1900].map((cx, i) => (
            <circle key={`tb-${i}`} cx={cx} cy={715 + (i % 3) * 14} r={62 + (i % 2) * 20} />
          ))}
        </g>
        <g fill={treeFront}>
          {[140, 310, 480, 640, 820, 990, 1170, 1350, 1520, 1710, 1860].map((cx, i) => (
            <circle key={`tf-${i}`} cx={cx} cy={748 + (i % 2) * 12} r={54 + (i % 3) * 14} />
          ))}
          <rect x={-120} y={755} width={2200} height={140} />
        </g>
      </ParallaxLayer>

      {/* Gently floating sunlit dust motes (subtle living warmth) */}
      <g fill="#fef9c3" opacity={0.42}>
        {[
          { x: 640, y: 210, sp: 0.04, r: 4 },
          { x: 920, y: 310, sp: 0.03, r: 3 },
          { x: 1180, y: 260, sp: 0.05, r: 3.5 },
          { x: 1380, y: 340, sp: 0.035, r: 4.5 },
          { x: 1520, y: 190, sp: 0.045, r: 3 },
        ].map((d, i) => (
          <circle
            key={i}
            cx={d.x + Math.sin(frame * d.sp + i * 2) * 18}
            cy={d.y + Math.cos(frame * d.sp * 0.8 + i) * 14}
            r={d.r}
          />
        ))}
      </g>
    </svg>
  );
};

/**
 * Bold, gently swaying Foreground Office Foliage (anchors frame edges across zoomed shots!).
 */
export const ForegroundOfficePlant: React.FC<{
  side?: "left" | "right";
  yOffset?: number;
}> = ({ side = "right", yOffset = 0 }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.045 + (side === "left" ? 1.5 : 0)) * 2.4;
  const isRight = side === "right";
  const tx = isRight ? 1765 : 155;
  const flip = isRight ? 1 : -1;

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <ParallaxLayer depth={1.25}>
        <g transform={`translate(${tx}, ${1060 + yOffset}) scale(${flip}, 1) rotate(${sway})`}>
          {/* Deep rear leaf */}
          <path
            d="M 10,40 Q -75,-150 -205,-250 Q -120,-305 -16,-165 Q 20,-65 16,40 Z"
            fill="#356e4f"
            stroke={FG_STROKE}
            strokeWidth={3.1}
            strokeLinejoin="round"
          />
          {/* Tall center palm frond */}
          <path
            d="M 20,40 Q -18,-210 -64,-345 Q 32,-335 58,-155 Q 64,-35 38,40 Z"
            fill="#488d67"
            stroke={FG_STROKE}
            strokeWidth={3.1}
            strokeLinejoin="round"
          />
          <path d="M 28,25 Q 4,-165 -44,-310" stroke="#28533b" strokeWidth={2.5} fill="none" />
          {/* Wide inner-reaching leaf */}
          <path
            d="M -10,40 Q -155,-70 -285,-115 Q -225,-200 -74,-112 Q 8,-52 14,40 Z"
            fill="#56a176"
            stroke={FG_STROKE}
            strokeWidth={3.1}
            strokeLinejoin="round"
          />
          <path d="M -8,18 Q -138,-68 -252,-108" stroke="#28533b" strokeWidth={2.5} fill="none" />
          {/* Outer corner leaf */}
          <path
            d="M 45,40 Q 115,-140 190,-220 Q 225,-135 120,-20 Q 75,20 55,40 Z"
            fill="#488d67"
            stroke={FG_STROKE}
            strokeWidth={3.1}
            strokeLinejoin="round"
          />
        </g>
      </ParallaxLayer>
    </svg>
  );
};

/**
 * Scene 1: Modern Glass Boardroom with animated wall presentation screen & warm wood slats.
 */
export const BoardroomBackdrop: React.FC = () => {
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
      <IllustratedCitySkyline warmAfternoon={false} />
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* Subtle aluminum glass mullions */}
        <g fill="#bcc9cc" opacity={0.62}>
          <rect x={0} y={0} width={1920} height={60} />
          <rect x={430} y={60} width={16} height={760} />
          <rect x={1470} y={60} width={16} height={760} />
          <rect x={950} y={60} width={12} height={760} opacity={0.45} />
        </g>

        {/* Left warm acoustic wood slat wall */}
        <rect x={0} y={60} width={430} height={820} fill="#e7dccb" />
        {[40, 90, 140, 190, 240, 290, 340, 390].map((lx) => (
          <line key={lx} x1={lx} y1={60} x2={lx} y2={880} stroke="#d1c2ac" strokeWidth={3} />
        ))}
        {/* Minimalist framed art */}
        <g transform="translate(105, 165)">
          <rect x={0} y={0} width={220} height={270} rx={4} fill="#b59d82" />
          <rect x={14} y={14} width={192} height={242} fill="#f4efe6" />
          <circle cx={110} cy={125} r={54} fill="#7ca189" opacity={0.7} />
          <path d="M 14,256 Q 90,150 206,220 L 206,256 Z" fill="#c79e72" opacity={0.55} />
        </g>

        {/* Right subtle side wall edge */}
        <rect x={1486} y={60} width={434} height={820} fill="#e7dccb" opacity={0.38} />

        {/* Wall-mounted presentation screen (animated rising bars + consistent +42%!) */}
        <g transform="translate(650, 92)">
          <rect
            x={0}
            y={0}
            width={620}
            height={328}
            rx={14}
            fill="#f8fafc"
            stroke="#94a3b8"
            strokeWidth={3}
          />
          <rect x={22} y={22} width={576} height={36} rx={6} fill="#e2e8f0" />
          <rect x={36} y={33} width={220} height={14} rx={4} fill="#64748b" />
          {[140, 195, 250, 300].map((gy) => (
            <line key={gy} x1={60} y1={gy} x2={415} y2={gy} stroke="#e2e8f0" strokeWidth={2} />
          ))}
          {bars.map((b, i) => {
            const curH = b.h * barGrowth;
            return (
              <rect
                key={i}
                x={b.x}
                y={300 - curH}
                width={56}
                height={curH}
                rx={6}
                fill={b.fill}
              />
            );
          })}
          {/* Smooth trend arrow */}
          <path
            d={`M 102,${290 - 74 * barGrowth} L 192,${290 - 114 * barGrowth} L 282,${290 - 158 * barGrowth} L 372,${290 - 204 * barGrowth}`}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <circle cx={372} cy={290 - 204 * barGrowth} r={8} fill="#f59e0b" />
          <rect x={440} y={108} width={144} height={74} rx={10} fill="#ecfdf5" />
          <text
            x={512}
            y={157}
            textAnchor="middle"
            fill="#059669"
            fontSize={34}
            fontWeight={800}
            fontFamily="sans-serif"
          >
            +42%
          </text>
        </g>

        {/* Diagonal daylight sheen across glass */}
        <polygon points="1080,60 1820,60 1520,880 780,880" fill="#ffffff" opacity={0.14} />

        {/* Lower conference room wainscoting */}
        <rect x={0} y={760} width={1920} height={320} fill="#d7cbb9" />

        {/* High-back office chairs behind seated actors */}
        {[380, 960, 1545].map((cx, i) => (
          <g key={i} transform={`translate(${cx}, 690)`}>
            <rect
              x={-110}
              y={-180}
              width={220}
              height={320}
              rx={38}
              fill={i === 1 ? "#475569" : "#334155"}
              opacity={0.55}
            />
          </g>
        ))}
      </svg>
    </>
  );
};

/**
 * Foreground Conference Table with wood grain, folder & water glass.
 */
export const BoardroomTableForeground: React.FC = () => (
  <svg
    width={1920}
    height={1080}
    viewBox="0 0 1920 1080"
    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
  >
    <path
      d="M -40,860 L 1960,860 L 1980,1100 L -60,1100 Z"
      fill="#8b6246"
      stroke={FG_STROKE}
      strokeWidth={3.2}
    />
    <rect x={-40} y={860} width={2000} height={18} fill="#a47859" />
    {/* Subtle horizontal wood grain */}
    <path d="M 120,910 Q 520,902 980,914 M 1140,928 Q 1480,922 1840,930" stroke="#755038" strokeWidth={2.5} fill="none" opacity={0.55} />
    {/* Presentation folder on far-left corner (keeps center subtitle pill unobstructed!) */}
    <path
      d="M 160,892 L 340,892 L 370,946 L 136,946 Z"
      fill="#f8fafc"
      stroke={FG_STROKE}
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
    <rect x={1560} y={840} width={42} height={58} rx={6} fill="rgba(224,242,254,0.78)" stroke={FG_STROKE} strokeWidth={2.4} />
  </svg>
);

/**
 * Scene 2: Kamal Shaheb's Warm Executive Cabin (rich bookshelf, Venetian blinds header, certificates).
 */
export const ManagerCabinBackdrop: React.FC = () => (
  <>
    <IllustratedCitySkyline warmAfternoon={true} />
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0 }}
    >
      {/* Warm wood cabin walls */}
      <rect x={0} y={0} width={630} height={1080} fill="#e5d5bf" />
      <rect x={1440} y={0} width={480} height={1080} fill="#e5d5bf" />
      <rect x={630} y={0} width={810} height={78} fill="#d2bfa5" />

      {/* Subtle wood panel seams */}
      {[90, 180, 270, 360, 450, 540, 1540, 1660, 1780].map((wx) => (
        <line key={wx} x1={wx} y1={0} x2={wx} y2={1080} stroke="#cfb99e" strokeWidth={2.5} />
      ))}

      {/* Soft Venetian blinds top valance */}
      {[82, 98, 114, 130].map((by) => (
        <line key={by} x1={630} y1={by} x2={1440} y2={by} stroke="#cbd5c7" strokeWidth={6} opacity={0.65} />
      ))}

      {/* Rich Executive Bookshelf (varied books, binders, trophy & mini succulent — ZERO blank squares!) */}
      <g transform="translate(76, 128)">
        <rect x={0} y={0} width={460} height={500} rx={8} fill="#c8ae90" />
        {[128, 254, 380].map((sy) => (
          <rect key={sy} x={14} y={sy} width={432} height={14} fill="#ad8e6d" />
        ))}
        {/* Row 1: varied books */}
        <rect x={30} y={40} width={34} height={88} rx={3} fill="#4f6d7a" />
        <rect x={68} y={54} width={28} height={74} rx={3} fill="#9c6644" />
        <rect x={100} y={36} width={36} height={92} rx={3} fill="#3d5a4f" />
        <rect x={140} y={48} width={26} height={80} rx={3} fill="#7f5539" />
        <rect x={170} y={58} width={24} height={70} rx={3} fill="#6b705c" />
        {/* Leaning book */}
        <path d="M 210,128 L 228,54 L 254,60 L 236,128 Z" fill="#8b5e3c" />
        {/* Gold award trophy */}
        <g transform="translate(340, 48)">
          <rect x={16} y={64} width={44} height={16} rx={3} fill="#5c4033" />
          <path d="M 24,20 L 52,20 L 44,58 L 32,58 Z" fill="#d9a13b" />
          <circle cx={38} cy={22} r={16} fill="#e5b85c" />
        </g>

        {/* Row 2: binders + framed photo */}
        <rect x={32} y={168} width={40} height={86} rx={3} fill="#5b7285" />
        <rect x={78} y={176} width={38} height={78} rx={3} fill="#4a5d6e" />
        <rect x={122} y={164} width={42} height={90} rx={3} fill="#92755b" />
        {/* Mini potted desk plant */}
        <g transform="translate(226, 200)">
          <path d="M 0,54 L 8,22 L 42,22 L 50,54 Z" fill="#b57a55" />
          <path d="M 25,22 Q 4,-12 10,-28 Q 28,-10 25,22 Z" fill="#5e8c6a" />
          <path d="M 25,22 Q 48,-8 44,-26 Q 28,-6 25,22 Z" fill="#4f7c5b" />
        </g>
        {/* Framed family photo */}
        <g transform="translate(318, 168)">
          <rect x={0} y={0} width={96} height={82} rx={4} fill="#8c6f55" />
          <rect x={8} y={8} width={80} height={66} fill="#efe7da" />
          <circle cx={34} cy={34} r={11} fill="#b0947d" />
          <circle cx={60} cy={38} r={9} fill="#b0947d" />
          <path d="M 18,74 Q 48,44 78,74 Z" fill="#9a8370" />
        </g>

        {/* Row 3: stacked folders */}
        <rect x={38} y={322} width={132} height={18} rx={3} fill="#7c9082" />
        <rect x={44} y={342} width={140} height={18} rx={3} fill="#5c6b73" />
        <rect x={34} y={362} width={152} height={18} rx={3} fill="#9c7e63" />
        <rect x={280} y={302} width={38} height={78} rx={3} fill="#4f5d75" />
        <rect x={324} y={310} width={36} height={70} rx={3} fill="#8b6b58" />
        <rect x={366} y={298} width={40} height={82} rx={3} fill="#5f7a68" />
      </g>

      {/* Framed Certificate on right wall */}
      <g transform="translate(1510, 148)">
        <rect x={0} y={0} width={300} height={224} rx={6} fill="#ad8f6f" />
        <rect x={16} y={16} width={268} height={192} rx={2} fill="#faf5ec" />
        <rect x={54} y={56} width={192} height={14} rx={4} fill="#cbd5e1" />
        <rect x={80} y={88} width={140} height={10} rx={4} fill="#cbd5e1" />
        <circle cx={150} cy={150} r={22} fill="#e5b85c" />
      </g>

      {/* Warm afternoon light wash */}
      <rect x={630} y={78} width={810} height={760} fill="#fef3c7" opacity={0.14} />

      {/* High-back chairs */}
      <rect x={360} y={505} width={240} height={360} rx={42} fill="#334155" opacity={0.48} />
      <rect x={1320} y={535} width={220} height={330} rx={38} fill="#475569" opacity={0.42} />
    </svg>
  </>
);

/**
 * Foreground Manager Desk — brass nameplate placed FAR LEFT (x=140) so subtitle pill never covers it!
 */
export const ManagerDeskForeground: React.FC = () => (
  <svg
    width={1920}
    height={1080}
    viewBox="0 0 1920 1080"
    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
  >
    <path
      d="M -40,866 L 1960,866 L 1980,1100 L -60,1100 Z"
      fill="#7c5338"
      stroke={FG_STROKE}
      strokeWidth={3.2}
    />
    <rect x={-40} y={866} width={2000} height={16} fill="#966849" />
    <path d="M 80,925 Q 600,916 1120,928" stroke="#64412c" strokeWidth={2.5} fill="none" opacity={0.5} />

    {/* Brass nameplate placed cleanly between left plant leaf and center subtitle pill */}
    <g transform="translate(300, 838)">
      <path d="M 0,32 L 18,0 L 222,0 L 240,32 Z" fill="#1e293b" stroke={FG_STROKE} strokeWidth={2.4} />
      <text
        x={120}
        y={22}
        textAnchor="middle"
        fill="#fbbf24"
        fontSize={16}
        fontWeight={700}
        fontFamily='"Hind Siliguri", sans-serif'
      >
        কামাল আহমেদ • ম্যানেজার
      </text>
    </g>

    {/* Coffee mug */}
    <g transform="translate(1560, 818)">
      <rect x={0} y={0} width={48} height={54} rx={8} fill="#f8fafc" stroke={FG_STROKE} strokeWidth={2.5} />
      <path d="M 48,12 C 64,12 64,38 48,38" fill="none" stroke={FG_STROKE} strokeWidth={2.5} />
    </g>
  </svg>
);

/**
 * Scene 3: Detailed Open-Plan Modern Office Backdrop (corkboard, monitors, soft pendant glow).
 */
export const OfficeDeskBackdrop: React.FC = () => (
  <>
    <IllustratedCitySkyline warmAfternoon={true} />
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0 }}
    >
      <rect x={0} y={0} width={1920} height={68} fill="#c4ccc9" opacity={0.68} />
      <rect x={0} y={68} width={430} height={820} fill="#e2e6e1" />
      <rect x={1490} y={68} width={430} height={820} fill="#e2e6e1" />

      {/* Left Corkboard with colorful pinned notes */}
      <g transform="translate(76, 150)">
        <rect x={0} y={0} width={290} height={220} rx={8} fill="#cfb99e" />
        <rect x={22} y={24} width={96} height={74} rx={3} fill="#fef3c7" />
        <circle cx={70} cy={32} r={4} fill="#dc2626" opacity={0.7} />
        <rect x={144} y={38} width={116} height={82} rx={3} fill="#dbeafe" />
        <circle cx={202} cy={46} r={4} fill="#2563eb" opacity={0.7} />
        <rect x={42} y={124} width={104} height={66} rx={3} fill="#fce7f3" />
        <rect x={170} y={136} width={88} height={58} rx={3} fill="#dcfce7" />
      </g>

      {/* Distant acoustic cubicle partitions + faint monitors (0px stroke, muted) */}
      <g>
        <rect x={60} y={530} width={460} height={290} rx={10} fill="#c6cec9" />
        <rect x={190} y={480} width={150} height={95} rx={6} fill="#9aa5a0" />
        <rect x={202} y={492} width={126} height={70} rx={3} fill="#d7e1dc" />
        <rect x={256} y={575} width={18} height={26} fill="#9aa5a0" />

        <rect x={1350} y={520} width={520} height={300} rx={10} fill="#c6cec9" />
        <rect x={1510} y={472} width={160} height={100} rx={6} fill="#9aa5a0" />
        <rect x={1522} y={484} width={136} height={74} rx={3} fill="#d7e1dc" />
      </g>

      {/* Soft hanging pendant lamps with warm cone glow */}
      {[610, 1290].map((lx) => (
        <g key={lx}>
          <polygon
            points={`${lx - 32},142 ${lx + 32},142 ${lx + 240},780 ${lx - 240},780`}
            fill="#fef3c7"
            opacity={0.1}
          />
          <line x1={lx} y1={0} x2={lx} y2={138} stroke="#94a3b8" strokeWidth={3} />
          <path d={`M ${lx - 48},142 L ${lx + 48},142 L ${lx + 34},110 L ${lx - 34},110 Z`} fill="#475569" />
          <ellipse cx={lx} cy={143} rx={38} ry={8} fill="#fef08a" opacity={0.82} />
        </g>
      ))}
    </svg>
  </>
);

/**
 * Foreground Open-Plan Desk with laptop & pen holder.
 */
export const WorkstationDeskForeground: React.FC = () => (
  <svg
    width={1920}
    height={1080}
    viewBox="0 0 1920 1080"
    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
  >
    <path
      d="M -40,872 L 1960,872 L 1980,1100 L -60,1100 Z"
      fill="#d4c3ad"
      stroke={FG_STROKE}
      strokeWidth={3.2}
    />
    <rect x={-40} y={872} width={2000} height={14} fill="#e2d4c2" />
    {/* Sleek pen holder on left */}
    <g transform="translate(220, 822)">
      <line x1={12} y1={0} x2={6} y2={-28} stroke="#2563eb" strokeWidth={5} strokeLinecap="round" />
      <line x1={26} y1={0} x2={32} y2={-24} stroke="#dc2626" strokeWidth={5} strokeLinecap="round" />
      <rect x={0} y={0} width={44} height={54} rx={6} fill="#475569" stroke={FG_STROKE} strokeWidth={2.4} />
    </g>
    {/* Open laptop silhouette on Rayhan's side */}
    <g transform="translate(1410, 774)">
      <path
        d="M 0,104 L 24,0 L 236,0 L 214,104 Z"
        fill="#475569"
        stroke={FG_STROKE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <circle cx={120} cy={52} r={13} fill="#94a3b8" />
    </g>
  </svg>
);

/**
 * In-world HR Promotion Email Cutaway Insert (real laptop resting on desk with keyboard & coffee mug!).
 */
export const PromotionEmailInsert: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const popScale = spring({
    frame: Math.max(0, frame - 3),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });
  const zoom = interpolate(frame, [0, 48], [1.0, 1.06], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#d4c3ad",
        overflow: "hidden",
      }}
    >
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ transform: `scale(${zoom.toFixed(3)})`, transformOrigin: "center center" }}
      >
        {/* Warm wooden office desk surface + coffee mug context */}
        <rect x={0} y={0} width={1920} height={1080} fill="#c4b099" />
        <rect x={0} y={760} width={1920} height={320} fill="#b29c82" />
        {/* Soft coffee mug edge on right */}
        <g transform="translate(1690, 560)">
          <circle cx={80} cy={80} r={76} fill="#f8fafc" stroke={FG_STROKE} strokeWidth={4} />
          <circle cx={80} cy={80} r={58} fill="#5c3a21" />
          <path d="M 150,55 C 200,55 200,105 150,105" fill="none" stroke="#f8fafc" strokeWidth={18} strokeLinecap="round" />
        </g>

        {/* Open Aluminum Laptop Bezel */}
        <rect x={235} y={70} width={1450} height={745} rx={30} fill="#0f172a" stroke={FG_STROKE} strokeWidth={6} />
        <rect x={265} y={102} width={1390} height={680} rx={10} fill="#f1f5f9" />
        {/* Camera dot */}
        <circle cx={960} cy={86} r={5} fill="#475569" />

        {/* Angled aluminum laptop keyboard base */}
        <path d="M 150,815 L 1770,815 L 1850,1050 L 70,1050 Z" fill="#94a3b8" stroke={FG_STROKE} strokeWidth={4} />
        <path d="M 240,842 L 1680,842 L 1720,945 L 200,945 Z" fill="#334155" />
        <rect x={780} y={962} width={360} height={68} rx={10} fill="#cbd5e1" stroke="#475569" strokeWidth={2} />

        {/* Email Client Top Bar */}
        <rect x={265} y={102} width={1390} height={82} rx={8} fill="#1e3a8a" />
        <text
          x={318}
          y={156}
          fill="#ffffff"
          fontSize={36}
          fontWeight={700}
          fontFamily='"Hind Siliguri", sans-serif'
        >
          অফিস ইনবক্স — মানবসম্পদ বিভাগ (HR Notice)
        </text>
        <circle cx={1595} cy={143} r={16} fill="#ef4444" />
        <text x={1595} y={152} textAnchor="middle" fill="#fff" fontSize={22} fontWeight={800}>1</text>

        {/* Pop-in Promotion Announcement Card */}
        <g
          transform={`translate(960, 465) scale(${(0.86 + popScale * 0.14).toFixed(3)}) translate(-960, -465)`}
        >
          <rect
            x={365}
            y={245}
            width={1190}
            height={425}
            rx={22}
            fill="#ffffff"
            stroke="#dc2626"
            strokeWidth={5}
          />
          <rect x={425} y={292} width={350} height={54} rx={27} fill="#fee2e2" />
          <text
            x={600}
            y={329}
            textAnchor="middle"
            fill="#b91c1c"
            fontSize={30}
            fontWeight={800}
            fontFamily='"Hind Siliguri", sans-serif'
          >
            নতুন পদোন্নতি ঘোষণা
          </text>
          <text
            x={425}
            y={422}
            fill="#0f172a"
            fontSize={44}
            fontWeight={800}
            fontFamily='"Hind Siliguri", sans-serif'
          >
            পদ: সিনিয়র এক্সিকিউটিভ (Senior Executive)
          </text>
          <rect
            x={425}
            y={476}
            width={1070}
            height={140}
            rx={16}
            fill="#fef9c3"
            stroke="#eab308"
            strokeWidth={4}
          />
          <text
            x={472}
            y={564}
            fill="#854d0e"
            fontSize={54}
            fontWeight={800}
            fontFamily='"Hind Siliguri", sans-serif'
          >
            মনোনীত কর্মকর্তা: নাবিল আহমেদ ✓
          </text>
        </g>
      </svg>
    </div>
  );
};
