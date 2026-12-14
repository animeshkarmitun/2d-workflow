import React from "react";
import { useCurrentFrame } from "remotion";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";

const OUTLINE = "#0f172a";

export const PROJECT11_COORDINATES = {
  groundY: 695,
  // Scene 1: Old Study & Sepia Flashback
  bookshelfPos: { x: 430, y: 695 },
  awardFramePos: { x: 430, y: 270 },
  teaTablePos: { x: 1270, y: 695 },
  portraitPos: { x: 1270, y: 472 },
  armchairStudyPos: { x: 1555, y: 695 },
  rabeyaStudyPos: { x: 960, y: 695 },
  arifStudyPos: { x: 1450, y: 695 },
  flashbackRabeyaPos: { x: 780, y: 695 },
  flashbackSalehPos: { x: 1120, y: 695 },
  // Scene 2: Modern Apartment Dining
  kitchenCounterPos: { x: 310, y: 695 },
  inhalerBagPos: { x: 325, y: 465 },
  diningTableCenter: { x: 960, y: 695 },
  diningTableTopY: 560,
  rabeyaDiningPos: { x: 715, y: 695 },
  arifDiningPos: { x: 1210, y: 695 },
  sharminDiningPos: { x: 1475, y: 695 },
  // Scene 3: Narrow Service Balcony
  washingMachinePos: { x: 270, y: 695 },
  cartonStackPos: { x: 520, y: 695 },
  shatteredBottlePos: { x: 930, y: 710 },
  tossedTrunkPos: { x: 775, y: 702 },
  chowkiPos: { x: 1450, y: 695 },
  chowkiTopY: 615,
  rabeyaBalconyPos: { x: 1350, y: 695 },
  sharminBalconyPos: { x: 640, y: 695 },
  arifBalconyPos: { x: 465, y: 695 },
  // Scene 4: Rainy City Road & Bus Stand
  streetLampPos: { x: 420, y: 205 },
  busStandCenter: { x: 1060, y: 695 },
  busBenchSeatY: 625,
  roadSurfaceY: 695,
  pajeroStopPos: { x: 1580, y: 702 },
  rabeyaBenchPos: { x: 1040, y: 695 },
  tanvirRainPos: { x: 1260, y: 695 },
  // Scene 5: Government Circuit House Guestroom
  guestWindowPos: { x: 390, y: 270 },
  salineStandPos: { x: 675, y: 695 },
  guestBedCenter: { x: 1060, y: 695 },
  bedTopY: 580,
  nebulizerTablePos: { x: 1465, y: 695 },
  rabeyaBedPos: { x: 1020, y: 695 },
  sumiWardPos: { x: 1265, y: 695 },
  tanvirWardPos: { x: 815, y: 695 },
  // Scene 6: Arif's Drawing Room
  mainDoorPos: { x: 270, y: 695 },
  policeGuardDoorPos: { x: 265, y: 695 },
  centerTablePos: { x: 1180, y: 695 },
  centerTableTopY: 632,
  sofaCenterPos: { x: 1440, y: 695 },
  tanvirDrawingPos: { x: 760, y: 695 },
  arifDrawingPos: { x: 1140, y: 695 },
  sharminDrawingPos: { x: 1455, y: 695 },
  // Scene 7: New School Campus & Teacher Cottage
  signboardPos: { x: 700, y: 315 },
  armchairGardenPos: { x: 960, y: 695 },
  armchairSeatY: 615,
  coffeeTablePos: { x: 1095, y: 695 },
  rabeyaGardenPos: { x: 960, y: 695 },
  sumiGardenPos: { x: 1140, y: 695 },
  tanvirGardenPos: { x: 1320, y: 695 },
  schoolChildPositions: [
    { x: 640, y: 695 },
    { x: 760, y: 695 },
    { x: 845, y: 695 },
  ],
} as const;

export interface Project11AmbientConfig {
  setting: AmbientSetting;
  mood: AmbientMood;
  wallY: number;
  groundY: number;
  fanPos: { x: number; y: number };
  lampPos: { x: number; y: number };
  steamPos: { x: number; y: number };
  enableAmbient: boolean;
}

export type Project11SceneKey =
  | "scene1"
  | "scene1Flashback"
  | "scene2"
  | "scene3"
  | "scene4"
  | "scene5"
  | "scene6"
  | "scene7";

export const PROJECT11_AMBIENT_MAP: Record<
  Project11SceneKey,
  Project11AmbientConfig
> = {
  scene1: {
    setting: "interior-modest",
    mood: "sad",
    wallY: 545,
    groundY: 695,
    fanPos: { x: 960, y: 95 },
    lampPos: { x: 1650, y: 260 },
    steamPos: { x: 1270, y: 500 },
    enableAmbient: true,
  },
  scene1Flashback: {
    setting: "village-morning",
    mood: "calm",
    wallY: 545,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 1650, y: 240 },
    steamPos: { x: 1270, y: 500 },
    enableAmbient: true,
  },
  scene2: {
    setting: "interior-modest",
    mood: "tense",
    wallY: 540,
    groundY: 695,
    fanPos: { x: 960, y: 90 },
    lampPos: { x: 310, y: 180 },
    steamPos: { x: 1120, y: 515 },
    enableAmbient: true,
  },
  scene3: {
    setting: "rain-street",
    mood: "sad",
    wallY: 560,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 960, y: 115 },
    steamPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene4: {
    setting: "rain-street",
    mood: "sad",
    wallY: 610,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 420, y: 205 },
    steamPos: { x: -600, y: -600 },
    enableAmbient: true,
  },
  scene5: {
    setting: "interior-modest",
    mood: "hopeful",
    wallY: 540,
    groundY: 695,
    fanPos: { x: 960, y: 88 },
    lampPos: { x: 390, y: 220 },
    steamPos: { x: 1465, y: 540 },
    enableAmbient: true,
  },
  scene6: {
    setting: "mansion-day",
    mood: "tense",
    wallY: 550,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 270, y: 210 },
    steamPos: { x: 1180, y: 585 },
    enableAmbient: false,
  },
  scene7: {
    setting: "village-morning",
    mood: "hopeful",
    wallY: 565,
    groundY: 695,
    fanPos: { x: -600, y: -600 },
    lampPos: { x: 1420, y: 210 },
    steamPos: { x: 1095, y: 590 },
    enableAmbient: true,
  },
};

// ===========================================================================
// 1. OldStudyBackdrop — Scene 1 ("পুরনো বৈঠকখানা ও ফ্ল্যাশব্যাক স্মৃতি, সকাল")
// ===========================================================================

export const OldStudyBackdrop: React.FC<{
  isFlashback?: boolean;
}> = ({ isFlashback = false }) => {
  const frame = useCurrentFrame();
  const rayPulse = 0.24 + Math.sin(frame * 0.05) * 0.04;

  return (
    <g>
      <defs>
        <linearGradient id="p11-s1-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isFlashback ? "#f5deb3" : "#fef3c7"} />
          <stop offset="100%" stopColor={isFlashback ? "#e6c38d" : "#fde68a"} />
        </linearGradient>
        <linearGradient id="p11-s1-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <radialGradient id="p11-s1-sepia-vig" cx="50%" cy="50%" r="70%">
          <stop offset="55%" stopColor="rgba(120, 53, 15, 0)" />
          <stop offset="100%" stopColor="rgba(69, 26, 3, 0.58)" />
        </radialGradient>
      </defs>

      {/* Layer 1: Warm Cream Living Room Wall & Teak Wainscot */}
      <rect x={0} y={0} width={1920} height={695} fill="url(#p11-s1-wall)" />
      <rect
        x={0}
        y={520}
        width={1920}
        height={175}
        fill="#92400e"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <rect
        x={0}
        y={512}
        width={1920}
        height={14}
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />

      {/* Open Verandah Archway on Right letting in morning sunshine */}
      <g transform="translate(1480, 95)">
        <path
          d="M 0 600 L 0 120 C 0 30, 320 30, 320 120 L 320 600 Z"
          fill={isFlashback ? "#fde68a" : "#bae6fd"}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Distant sunlit mango trees visible through verandah */}
        <path
          d="M 20 510 Q 95 430 175 490 Q 255 425 305 510 L 305 600 L 20 600 Z"
          fill="#15803d"
          opacity={0.78}
        />
        {/* Verandah horizontal balustrade */}
        <rect
          x={0}
          y={485}
          width={320}
          height={16}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        {[40, 100, 160, 220, 280].map((bx) => (
          <rect
            key={bx}
            x={bx - 5}
            y={501}
            width={10}
            height={99}
            fill="#92400e"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
        ))}
        {/* Draped cream curtain on left edge of arch */}
        <path
          d="M 4 115 C 58 210, 48 410, 62 595 L 4 595 Z"
          fill="#fffbeb"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
      </g>

      {/* Framed Best Teacher Gold Medal & Certificate on Left-Center Wall */}
      <g transform="translate(430, 175)">
        <rect
          x={-175}
          y={-75}
          width={350}
          height={145}
          rx={6}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <rect
          x={-160}
          y={-60}
          width={320}
          height={115}
          fill="#fffbeb"
          stroke="#b45309"
          strokeWidth={2.5}
        />
        {/* Gold medal ribbon & coin */}
        <polygon points="-132,-48 -114,-48 -123,-14" fill="#dc2626" />
        <circle
          cx={-123}
          cy={-6}
          r={20}
          fill="#fbbf24"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <circle cx={-123} cy={-6} r={11} fill="#f59e0b" />
        {/* Certificate Bengali inscription */}
        <text
          x={28}
          y={-18}
          textAnchor="middle"
          fill="#78350f"
          fontSize={22}
          fontWeight={700}
          fontFamily="Hind Siliguri, sans-serif"
        >
          সেরা শিক্ষিকা
        </text>
        <text
          x={28}
          y={16}
          textAnchor="middle"
          fill="#0f172a"
          fontSize={24}
          fontWeight={700}
          fontFamily="Hind Siliguri, sans-serif"
        >
          রাবেয়া খাতুন
        </text>
        <line
          x1={-55}
          y1={32}
          x2={115}
          y2={32}
          stroke="#b45309"
          strokeWidth={2.5}
        />
      </g>

      {/* Layer 2: Wooden Bookshelf (x = 240..620) */}
      <g transform="translate(430, 695)">
        <ellipse cx={0} cy={4} rx={198} ry={12} fill="rgba(2, 6, 23, 0.28)" />
        <rect
          x={-185}
          y={-345}
          width={370}
          height={345}
          rx={4}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {[-320, -210, -105].map((sy, idx) => (
          <g key={idx}>
            <rect
              x={-170}
              y={sy}
              width={340}
              height={92}
              fill="#451a03"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            {/* Stacked colorful books */}
            {[
              { x: -155, w: 22, h: 74, c: "#0284c7" },
              { x: -130, w: 20, h: 68, c: "#dc2626" },
              { x: -107, w: 25, h: 78, c: "#15803d" },
              { x: -79, w: 18, h: 64, c: "#d97706" },
              { x: -58, w: 24, h: 72, c: "#7c3aed" },
              { x: 60, w: 22, h: 75, c: "#0f766e" },
              { x: 85, w: 24, h: 70, c: "#b45309" },
              { x: 112, w: 20, h: 66, c: "#1e3a8a" },
            ].map((b, bi) => (
              <rect
                key={bi}
                x={b.x}
                y={sy + 90 - b.h}
                width={b.w}
                height={b.h}
                rx={2}
                fill={b.c}
                stroke={OUTLINE}
                strokeWidth={2.4}
              />
            ))}
          </g>
        ))}
        {/* Golden trophy cup on top of bookshelf */}
        <g transform="translate(115, -345)">
          <rect
            x={-16}
            y={-12}
            width={32}
            height={12}
            fill="#451a03"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
          <path
            d="M -16 -52 L 16 -52 L 10 -12 L -10 -12 Z"
            fill="#fbbf24"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <circle cx={0} cy={-34} r={6} fill="#fef08a" />
        </g>
      </g>

      {/* Wooden Side Table with Teapot & Saleh's Portrait (x = 1270, y = 695) */}
      <g transform="translate(1270, 695)">
        <ellipse cx={0} cy={4} rx={126} ry={11} fill="rgba(2, 6, 23, 0.28)" />
        {/* Table legs */}
        <rect
          x={-96}
          y={-148}
          width={18}
          height={148}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <rect
          x={78}
          y={-148}
          width={18}
          height={148}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        {/* Table top (y = 532) */}
        <rect
          x={-118}
          y={-164}
          width={236}
          height={20}
          rx={4}
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />

        {/* Ceramic Teapot */}
        <g transform="translate(-52, -164)">
          <ellipse
            cx={0}
            cy={-22}
            rx={24}
            ry={20}
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <path
            d="M 22 -24 Q 38 -30 34 -12 Q 30 -4 20 -12"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <path
            d="M -22 -22 L -36 -34 L -30 -38 L -18 -28"
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          <circle
            cx={0}
            cy={-43}
            r={6}
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
        </g>

        {/* Saleh Ahmed's Framed Smiling Portrait (shown in present day, hidden in flashback) */}
        {!isFlashback ? (
          <g transform="translate(42, -164)">
            {/* Frame stand leg */}
            <line
              x1={16}
              y1={-40}
              x2={34}
              y2={0}
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <rect
              x={-48}
              y={-124}
              width={96}
              height={120}
              rx={5}
              fill="#451a03"
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <rect
              x={-38}
              y={-114}
              width={76}
              height={100}
              fill="#fef3c7"
              stroke="#b45309"
              strokeWidth={2}
            />
            {/* Smiling portrait silhouette */}
            <path
              d="M -26 -14 C -24 -42, 24 -42, 26 -14 Z"
              fill="#cbd5e1"
              stroke={OUTLINE}
              strokeWidth={2.5}
            />
            <circle
              cx={0}
              cy={-66}
              r={22}
              fill="#e4b58f"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />
            <path
              d="M -21 -68 C -18 -88, 18 -88, 21 -68 C 12 -76, -12 -76, -21 -68 Z"
              fill="#94a3b8"
            />
            {/* Kind glasses & mustache */}
            <circle
              cx={-8}
              cy={-66}
              r={6}
              fill="none"
              stroke={OUTLINE}
              strokeWidth={1.8}
            />
            <circle
              cx={8}
              cy={-66}
              r={6}
              fill="none"
              stroke={OUTLINE}
              strokeWidth={1.8}
            />
            <path
              d="M -8 -57 Q 0 -61 8 -57"
              fill="none"
              stroke="#475569"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <path
              d="M -6 -52 Q 0 -47 6 -52"
              fill="none"
              stroke={OUTLINE}
              strokeWidth={2}
              strokeLinecap="round"
            />
            {/* Black mourning ribbon on top-left corner */}
            <polygon
              points="-48,-96 -48,-124 -16,-124"
              fill="#0f172a"
            />
            {/* Dried marigold garland around lower frame */}
            {[-36, -22, -8, 8, 22, 36].map((gx, gi) => (
              <circle
                key={gi}
                cx={gx}
                cy={-8 + Math.abs(gx) * 0.14}
                r={7}
                fill={gi % 2 === 0 ? "#d97706" : "#b45309"}
                stroke={OUTLINE}
                strokeWidth={1.8}
              />
            ))}
          </g>
        ) : (
          /* In flashback, warm vase of fresh marigolds sits on table instead */
          <g transform="translate(46, -164)">
            <path
              d="M -14 0 L 14 0 L 10 -34 L -10 -34 Z"
              fill="#0284c7"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <circle cx={-8} cy={-44} r={9} fill="#f59e0b" stroke={OUTLINE} strokeWidth={2} />
            <circle cx={8} cy={-44} r={9} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
            <circle cx={0} cy={-54} r={9} fill="#f97316" stroke={OUTLINE} strokeWidth={2} />
          </g>
        )}
      </g>

      {/* Soft Morning Sunlight Shafts (0px stroke) */}
      <polygon
        points="1540,120 1800,120 1280,695 920,695"
        fill="#fef9c3"
        opacity={rayPulse}
      />

      {/* Layer 3: Polished Wooden Floor (y = 695..1080) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="url(#p11-s1-floor)"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <g stroke="#451a03" strokeWidth={2.4} opacity={0.4}>
        {[260, 560, 880, 1200, 1520].map((fx) => (
          <line key={fx} x1={fx} y1={695} x2={fx - 90} y2={1080} />
        ))}
      </g>

      {/* Woven Study Rug cleanly above subtitle line (y = 698..768) */}
      <ellipse
        cx={960}
        cy={732}
        rx={340}
        ry={28}
        fill="#991b1b"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      <ellipse
        cx={960}
        cy={732}
        rx={295}
        ry={20}
        fill="none"
        stroke="#fbbf24"
        strokeWidth={2.5}
      />

      {/* Warm Sepia Memory Tint & Vignette in Flashback Mode */}
      {isFlashback && (
        <g>
          <rect
            x={0}
            y={0}
            width={1920}
            height={1080}
            fill="rgba(180, 83, 9, 0.22)"
          />
          <rect
            x={0}
            y={0}
            width={1920}
            height={1080}
            fill="url(#p11-s1-sepia-vig)"
          />
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 2. ModernDiningBackdrop — Scene 2 ("আধুনিক ফ্ল্যাটের ডাইনিং ও রান্নাঘর, দুপুর")
// ===========================================================================

export const ModernDiningBackdrop: React.FC = () => {
  return (
    <g>
      <defs>
        <linearGradient id="p11-s2-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id="p11-s2-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
      </defs>

      {/* Layer 1: Glossy Apartment Wall */}
      <rect x={0} y={0} width={1920} height={695} fill="url(#p11-s2-wall)" />

      {/* Subtle Wall Tile / Panel Molding */}
      <g stroke="#cbd5e1" strokeWidth={2.2}>
        {[640, 960, 1280, 1600].map((wx) => (
          <line key={wx} x1={wx} y1={0} x2={wx} y2={695} />
        ))}
        <line x1={620} y1={520} x2={1920} y2={520} />
      </g>

      {/* Modern Hanging Dining Chandelier */}
      <g transform="translate(960, 0)">
        <line x1={0} y1={0} x2={0} y2={155} stroke={OUTLINE} strokeWidth={4} />
        <rect
          x={-110}
          y={155}
          width={220}
          height={12}
          rx={5}
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        {[-70, 0, 70].map((lx) => (
          <g key={lx} transform={`translate(${lx}, 167)`}>
            <path
              d="M -20 0 L 20 0 L 28 30 L -28 30 Z"
              fill="#fef08a"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <ellipse
              cx={0}
              cy={58}
              rx={52}
              ry={26}
              fill="rgba(254, 240, 138, 0.22)"
            />
          </g>
        ))}
      </g>

      {/* Recessed Kitchen Pass-Through Counter on Left (x = 80..540) */}
      <g>
        <rect
          x={80}
          y={150}
          width={460}
          height={340}
          rx={4}
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Upper kitchen cabinets */}
        {[100, 250, 400].map((cx) => (
          <rect
            key={cx}
            x={cx}
            y={170}
            width={125}
            height={115}
            rx={3}
            fill="#475569"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
        ))}
        {/* Backsplash glossy tiles */}
        <rect
          x={96}
          y={295}
          width={428}
          height={180}
          fill="#e0f2fe"
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        {/* Granite countertop (top at y = 475) */}
        <rect
          x={65}
          y={475}
          width={490}
          height={24}
          rx={4}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <rect
          x={80}
          y={499}
          width={460}
          height={196}
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Rabeya's cloth handbag + visible asthma inhaler peeking out on counter! */}
        <g transform="translate(325, 475)">
          <path
            d="M -22 -48 Q 0 -74 22 -48"
            fill="none"
            stroke="#451a03"
            strokeWidth={5}
          />
          <rect
            x={-42}
            y={-48}
            width={84}
            height={48}
            rx={8}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          {/* Blue asthma inhaler tip peeking out */}
          <path
            d="M 14 -60 L 28 -60 L 28 -44 L 14 -44 Z"
            fill="#0284c7"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
        </g>
      </g>

      {/* Modern Abstract Wall Painting on Right */}
      <g transform="translate(1540, 260)">
        <rect
          x={-110}
          y={-80}
          width={220}
          height={160}
          rx={4}
          fill="#0f172a"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect x={-96} y={-66} width={192} height={132} fill="#fef3c7" />
        <circle cx={-30} cy={-10} r={34} fill="#f59e0b" opacity={0.8} />
        <rect x={15} y={-35} width={55} height={75} fill="#0284c7" opacity={0.78} />
      </g>

      {/* Layer 2: Glass-Top Dining Table & Chairs (x = 960, y = 695) */}
      <g transform="translate(960, 695)">
        <ellipse cx={0} cy={5} rx={360} ry={16} fill="rgba(2, 6, 23, 0.25)" />

        {/* Left & Right Wooden Dining Chairs */}
        {[-285, 285].map((cx, idx) => (
          <g key={idx} transform={`translate(${cx}, 0)`}>
            <rect
              x={idx === 0 ? -48 : 34}
              y={-185}
              width={14}
              height={185}
              rx={3}
              fill="#475569"
              stroke={OUTLINE}
              strokeWidth={3.8}
            />
            <rect
              x={-42}
              y={-90}
              width={84}
              height={16}
              rx={4}
              fill="#64748b"
              stroke={OUTLINE}
              strokeWidth={3.8}
            />
            <rect
              x={idx === 0 ? 28 : -42}
              y={-74}
              width={12}
              height={74}
              fill="#334155"
              stroke={OUTLINE}
              strokeWidth={3.4}
            />
          </g>
        ))}

        {/* Chrome Table Legs */}
        <rect
          x={-210}
          y={-122}
          width={16}
          height={122}
          fill="#64748b"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect
          x={194}
          y={-122}
          width={16}
          height={122}
          fill="#64748b"
          stroke={OUTLINE}
          strokeWidth={4}
        />

        {/* Glass Dining Table Top (surface at y = 560 -> local y = -135) */}
        <rect
          x={-255}
          y={-135}
          width={510}
          height={16}
          rx={5}
          fill="rgba(186, 230, 253, 0.56)"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Crisp glass sheen */}
        <line
          x1={-220}
          y1={-129}
          x2={120}
          y2={-129}
          stroke="#ffffff"
          strokeWidth={3}
          opacity={0.75}
        />

        {/* LEFT PLATE (Rabeya): Chipped off-white plate with sparse rice & watery dal bowl */}
        <g transform="translate(-155, -135)">
          {/* Chipped plate */}
          <path
            d="M -46 0 L 42 0 L 34 -8 L -38 -8 Z"
            fill="#f1f5f9"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Small jagged chip on rim */}
          <polygon points="34,-8 42,-8 38,-3" fill="#64748b" />
          {/* Sparse rice mound */}
          <path
            d="M -22 -8 Q -4 -22 14 -8 Z"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth={2}
          />
          {/* Small plain bowl of watery pale yellow masoor dal */}
          <g transform="translate(56, 0)">
            <path
              d="M -20 0 L 20 0 L 24 -16 L -24 -16 Z"
              fill="#e2e8f0"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <ellipse cx={0} cy={-16} rx={22} ry={5} fill="#fef08a" />
          </g>
        </g>

        {/* CENTER: Glass Water Jug */}
        <g transform="translate(0, -135)">
          <rect
            x={-16}
            y={-58}
            width={32}
            height={58}
            rx={6}
            fill="rgba(224, 242, 254, 0.72)"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <rect x={-13} y={-32} width={26} height={28} fill="#7dd3fc" opacity={0.55} />
        </g>

        {/* RIGHT PLATTER (Arif): Rich Hilsa/Rui Fish Peti & Curry Bowl */}
        <g transform="translate(145, -135)">
          {/* Ornate large plate */}
          <ellipse
            cx={0}
            cy={-4}
            rx={56}
            ry={8}
            fill="#fef3c7"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          {/* Rice mound + large golden-fried fish peti */}
          <path
            d="M -36 -8 Q -10 -28 16 -8 Z"
            fill="#ffffff"
            stroke={OUTLINE}
            strokeWidth={2.2}
          />
          <path
            d="M 4 -10 C 12 -28, 42 -26, 46 -10 C 36 -4, 14 -4, 4 -10 Z"
            fill="#ea580c"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <line x1={16} y1={-16} x2={34} y2={-14} stroke="#fef08a" strokeWidth={3} />
          {/* Rich bhuna curry bowl */}
          <g transform="translate(-62, 0)">
            <path
              d="M -24 0 L 24 0 L 28 -20 L -28 -20 Z"
              fill="#fef3c7"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <ellipse cx={0} cy={-20} rx={26} ry={6} fill="#b91c1c" />
          </g>
        </g>
      </g>

      {/* Layer 3: Polished Tile Floor (y = 695..1080) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="url(#p11-s2-floor)"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <g stroke="#64748b" strokeWidth={2.2} opacity={0.45}>
        {[240, 520, 800, 1080, 1360, 1640].map((fx) => (
          <line key={fx} x1={fx} y1={695} x2={fx - 120} y2={1080} />
        ))}
        <line x1={0} y1={752} x2={1920} y2={752} />
      </g>
    </g>
  );
};

// ===========================================================================
// 3. ServiceBalconyBackdrop — Scene 3 ("সংকীর্ণ সার্ভিস বারান্দা, সন্ধ্যা")
// ===========================================================================

export const ServiceBalconyBackdrop: React.FC<{
  shatteredBottle?: boolean;
  tossedTrunk?: boolean;
}> = ({ shatteredBottle = false, tossedTrunk = false }) => {
  const frame = useCurrentFrame();
  const dripY = (frame * 6) % 85;

  return (
    <g>
      <defs>
        <linearGradient id="p11-s3-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="p11-s3-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Layer 1: Dark Rainy Evening Sky Behind Balcony Railings */}
      <rect x={0} y={0} width={1920} height={695} fill="url(#p11-s3-sky)" />

      {/* Distant Dark Neighboring Apartment Silhouettes in Evening Rain */}
      <g opacity={0.68}>
        <rect x={540} y={130} width={190} height={490} fill="#0f172a" />
        <rect x={770} y={190} width={170} height={430} fill="#1e293b" />
        <rect x={980} y={150} width={210} height={470} fill="#0f172a" />
        {/* Dim yellow lit windows */}
        {[
          [590, 210],
          [660, 210],
          [820, 260],
          [1040, 230],
          [1110, 310],
        ].map(([wx, wy], i) => (
          <rect
            key={i}
            x={wx}
            y={wy}
            width={24}
            height={32}
            fill="#fef08a"
            opacity={0.45}
          />
        ))}
      </g>

      {/* Balcony Concrete Side Walls & Overhang Ceiling */}
      <rect
        x={0}
        y={0}
        width={420}
        height={695}
        fill="url(#p11-s3-wall)"
        stroke={OUTLINE}
        strokeWidth={4.5}
      />
      <rect
        x={1240}
        y={0}
        width={680}
        height={695}
        fill="url(#p11-s3-wall)"
        stroke={OUTLINE}
        strokeWidth={4.5}
      />
      <rect
        x={0}
        y={0}
        width={1920}
        height={88}
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={4.5}
      />

      {/* Cracked Damp Plaster & Spiderwebs in Upper Corners */}
      <g stroke="#94a3b8" strokeWidth={2} fill="none" opacity={0.6}>
        {/* Left corner spiderweb */}
        <path d="M 0 88 L 110 88 M 0 88 L 85 170 M 0 88 L 40 205" />
        <path d="M 55 88 Q 48 125 22 145 M 88 88 Q 76 142 36 178" />
        {/* Right corner spiderweb */}
        <path d="M 1920 88 L 1800 88 M 1920 88 L 1830 175 M 1920 88 L 1880 215" />
        <path d="M 1860 88 Q 1868 128 1898 150 M 1825 88 Q 1838 148 1882 186" />
      </g>
      <path
        d="M 1420 180 L 1460 245 L 1445 310 L 1480 355"
        fill="none"
        stroke="#0f172a"
        strokeWidth={3}
        opacity={0.5}
      />
      <ellipse cx={1620} cy={290} rx={75} ry={45} fill="#1e293b" opacity={0.45} />

      {/* Balcony Iron Grille Railing (x = 420..1240, y = 260..695) */}
      <g>
        <rect
          x={420}
          y={530}
          width={820}
          height={165}
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect
          x={420}
          y={260}
          width={820}
          height={16}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {[490, 565, 640, 715, 790, 865, 940, 1015, 1090, 1165].map((gx) => (
          <line
            key={gx}
            x1={gx}
            y1={276}
            x2={gx}
            y2={530}
            stroke={OUTLINE}
            strokeWidth={5.5}
          />
        ))}
        <line
          x1={420}
          y1={405}
          x2={1240}
          y2={405}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
      </g>

      {/* PVC Drain Pipe + Dripping Tap */}
      <rect
        x={140}
        y={88}
        width={34}
        height={607}
        fill="#64748b"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <circle cx={195} cy={380 + dripY} r={4} fill="#7dd3fc" opacity={0.75} />

      {/* Layer 2: Broken Washing Machine on Left (x = 270, y = 695) */}
      <g transform="translate(270, 695)">
        <ellipse cx={0} cy={4} rx={115} ry={12} fill="rgba(2, 6, 23, 0.35)" />
        {/* Main dented body */}
        <rect
          x={-88}
          y={-195}
          width={176}
          height={195}
          rx={10}
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Tilted broken lid */}
        <polygon
          points="-84,-195 72,-225 78,-205 -80,-180"
          fill="#94a3b8"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Front drum door (cracked) */}
        <circle
          cx={0}
          cy={-95}
          r={52}
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <circle cx={0} cy={-95} r={34} fill="#1e293b" />
        <path
          d="M -18 -114 L 4 -94 L -12 -74"
          fill="none"
          stroke="#94a3b8"
          strokeWidth={2.5}
        />
        {/* Loose hanging hose */}
        <path
          d="M 88 -50 Q 138 -35 128 0"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d="M 88 -50 Q 138 -35 128 0"
          fill="none"
          stroke="#64748b"
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      </g>

      {/* Stacked Old Cardboard Cartons (x = 520, y = 695) */}
      <g transform="translate(520, 695)">
        <ellipse cx={0} cy={4} rx={110} ry={10} fill="rgba(2, 6, 23, 0.3)" />
        <rect
          x={-88}
          y={-96}
          width={176}
          height={96}
          rx={4}
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <rect
          x={-68}
          y={-178}
          width={136}
          height={82}
          rx={4}
          fill="#d97706"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Packing tape & twine */}
        <line x1={-88} y1={-48} x2={88} y2={-48} stroke="#fef3c7" strokeWidth={5} />
        <line x1={0} y1={-178} x2={0} y2={0} stroke="#451a03" strokeWidth={4} />
      </g>

      {/* Wooden Chowki Cot on Right (x = 1480, y = 695, top = 615) */}
      <g transform="translate(1480, 695)">
        <ellipse cx={0} cy={4} rx={210} ry={12} fill="rgba(2, 6, 23, 0.34)" />
        <rect
          x={-185}
          y={-76}
          width={22}
          height={76}
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect
          x={163}
          y={-76}
          width={22}
          height={76}
          fill="#451a03"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect
          x={-198}
          y={-94}
          width={396}
          height={22}
          rx={4}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Thin crumpled sheet & worn pillow */}
        <path
          d="M -186 -94 Q -40 -110 184 -94 L 184 -86 L -186 -86 Z"
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <ellipse
          cx={135}
          cy={-106}
          rx={38}
          ry={12}
          fill="#94a3b8"
          stroke={OUTLINE}
          strokeWidth={3}
        />
      </g>

      {/* Layer 3: Wet Balcony Tile Floor (y = 695..1080) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Wet floor puddles (above y = 780) */}
      <ellipse cx={760} cy={732} rx={165} ry={16} fill="#38bdf8" opacity={0.24} />
      <ellipse cx={1120} cy={722} rx={125} ry={12} fill="#38bdf8" opacity={0.2} />

      {/* Shattered Glass Medicine Bottle Prop */}
      {shatteredBottle && (
        <g transform="translate(930, 718)">
          <ellipse cx={0} cy={4} rx={58} ry={11} fill="#78350f" opacity={0.65} />
          {/* Sharp glass shards */}
          <polygon
            points="-26,2 -14,-10 -6,4"
            fill="#d97706"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
          <polygon
            points="6,0 24,-8 18,8"
            fill="#f59e0b"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
          <polygon
            points="-6,8 4,-4 10,10"
            fill="#fef3c7"
            stroke={OUTLINE}
            strokeWidth={2}
          />
          <rect
            x={-44}
            y={-6}
            width={16}
            height={10}
            rx={2}
            fill="#b45309"
            stroke={OUTLINE}
            strokeWidth={2.5}
          />
        </g>
      )}

      {/* Tossed Dented Tin Trunk & Two Torn Cotton Sarees */}
      {tossedTrunk && (
        <g transform="translate(775, 712)">
          <ellipse cx={0} cy={6} rx={96} ry={12} fill="rgba(2, 6, 23, 0.45)" />
          {/* Dented rusty tin trunk */}
          <g transform="rotate(-6)">
            <rect
              x={-68}
              y={-52}
              width={136}
              height={54}
              rx={5}
              fill="#475569"
              stroke={OUTLINE}
              strokeWidth={4}
            />
            <rect
              x={-68}
              y={-52}
              width={136}
              height={16}
              rx={3}
              fill="#64748b"
              stroke={OUTLINE}
              strokeWidth={3.2}
            />
            <rect
              x={-12}
              y={-40}
              width={24}
              height={12}
              rx={2}
              fill="#fbbf24"
              stroke={OUTLINE}
              strokeWidth={2.2}
            />
          </g>
          {/* Crumpled cotton sarees spilled next to trunk */}
          <path
            d="M 38 -8 C 58 -24, 92 -18, 108 0 C 86 12, 48 10, 38 -8 Z"
            fill="#e2e8f0"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <path
            d="M 62 4 C 82 -10, 118 -4, 128 12 C 102 20, 74 16, 62 4 Z"
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={3}
          />
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 4. RainyBusStandBackdrop & GovtBlackPajero — Scene 4 ("বৃষ্টির রাস্তা, রাত")
// ===========================================================================

export const GovtBlackPajero: React.FC<{
  x: number;
  y?: number;
  scale?: number;
  headlightsOn?: boolean;
  brakeGlow?: boolean;
  wheelSpin?: number;
}> = ({
  x,
  y = 702,
  scale = 1,
  headlightsOn = true,
  brakeGlow = true,
  wheelSpin = 0,
}) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Contact shadow under SUV */}
      <ellipse cx={0} cy={8} rx={245} ry={16} fill="rgba(2, 6, 23, 0.55)" />

      {/* Bright Headlight Beam Cones pointing left */}
      {headlightsOn && (
        <polygon
          points="-222,-74 -720,-150 -720,30 -222,-52"
          fill="rgba(254, 240, 138, 0.28)"
        />
      )}

      {/* Red Brake Tail-Light Glow */}
      {brakeGlow && (
        <ellipse
          cx={236}
          cy={-78}
          rx={38}
          ry={22}
          fill="rgba(239, 68, 68, 0.45)"
        />
      )}

      {/* SUV Main Chassis */}
      <path
        d="M -225 -32 L -225 -92 L -155 -108 L -98 -178 L 155 -178 L 210 -114 L 222 -32 Z"
        fill="#0f172a"
        stroke={OUTLINE}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {/* Metallic lower bumper & roof rack */}
      <rect
        x={-92}
        y={-188}
        width={235}
        height={10}
        rx={4}
        fill="#475569"
        stroke={OUTLINE}
        strokeWidth={3}
      />
      <rect
        x={-232}
        y={-42}
        width={464}
        height={18}
        rx={6}
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={4}
      />

      {/* Tinted Windows */}
      <polygon
        points="-142,-108 -90,-168 -10,-168 -10,-108"
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      <rect
        x={6}
        y={-168}
        width={88}
        height={60}
        rx={3}
        fill="#334155"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      <polygon
        points="110,-168 152,-168 192,-114 110,-108"
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />

      {/* Official Government Emblem Crest on Door */}
      <circle
        cx={-42}
        cy={-74}
        r={13}
        fill="#fbbf24"
        stroke={OUTLINE}
        strokeWidth={2.2}
      />
      <circle cx={-42} cy={-74} r={6} fill="#15803d" />

      {/* Green Government Number Plate */}
      <rect
        x={-200}
        y={-64}
        width={52}
        height={16}
        rx={2}
        fill="#15803d"
        stroke="#f8fafc"
        strokeWidth={2}
      />

      {/* Headlight & Taillight */}
      <ellipse
        cx={-222}
        cy={-66}
        rx={9}
        ry={14}
        fill={headlightsOn ? "#fef08a" : "#94a3b8"}
        stroke={OUTLINE}
        strokeWidth={2.8}
      />
      <rect
        x={214}
        y={-94}
        width={12}
        height={28}
        rx={3}
        fill={brakeGlow ? "#ef4444" : "#991b1b"}
        stroke={OUTLINE}
        strokeWidth={2.8}
      />

      {/* Alloy Wheels */}
      {[-135, 135].map((wx) => (
        <g key={wx} transform={`translate(${wx}, -20)`}>
          <circle
            cx={0}
            cy={0}
            r={38}
            fill="#020617"
            stroke={OUTLINE}
            strokeWidth={4.5}
          />
          <circle
            cx={0}
            cy={0}
            r={22}
            fill="#94a3b8"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <g transform={`rotate(${wheelSpin})`}>
            {[0, 60, 120].map((ang) => (
              <line
                key={ang}
                x1={-18}
                y1={0}
                x2={18}
                y2={0}
                stroke="#334155"
                strokeWidth={3.5}
                transform={`rotate(${ang})`}
              />
            ))}
          </g>
        </g>
      ))}
    </g>
  );
};

export const RainyBusStandBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const neonFlicker = 0.72 + Math.sin(frame * 0.25) * 0.14;

  return (
    <g>
      <defs>
        <linearGradient id="p11-s4-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="55%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="p11-s4-lamp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Layer 1: Stormy Night Sky */}
      <rect x={0} y={0} width={1920} height={660} fill="url(#p11-s4-sky)" />

      {/* Distant Dark City Buildings + Glowing Neon Shop Signs */}
      <g opacity={0.85}>
        {[
          { x: 40, w: 180, h: 320 },
          { x: 240, w: 150, h: 250 },
          { x: 520, w: 200, h: 340 },
          { x: 1420, w: 210, h: 360 },
          { x: 1650, w: 230, h: 290 },
        ].map((b, idx) => (
          <rect
            key={idx}
            x={b.x}
            y={640 - b.h}
            width={b.w}
            height={b.h}
            fill="#0f172a"
            stroke="#1e293b"
            strokeWidth={2.5}
          />
        ))}
        {/* Glowing neon shop signs */}
        <g opacity={neonFlicker}>
          <rect
            x={80}
            y={470}
            width={140}
            height={38}
            rx={5}
            fill="#0284c7"
            stroke="#38bdf8"
            strokeWidth={2.5}
          />
          <text
            x={150}
            y={496}
            textAnchor="middle"
            fill="#f8fafc"
            fontSize={18}
            fontWeight={700}
            fontFamily="Hind Siliguri, sans-serif"
          >
            মেডিকেল হল
          </text>
          <rect
            x={1450}
            y={455}
            width={155}
            height={38}
            rx={5}
            fill="#be185d"
            stroke="#f472b6"
            strokeWidth={2.5}
          />
          <text
            x={1527}
            y={481}
            textAnchor="middle"
            fill="#f8fafc"
            fontSize={18}
            fontWeight={700}
            fontFamily="Hind Siliguri, sans-serif"
          >
            বাস কাউন্টার
          </text>
        </g>
      </g>

      {/* Glowing Streetlamp (x = 420) */}
      <g>
        <rect
          x={412}
          y={195}
          width={16}
          height={495}
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <path
          d="M 420 195 Q 470 175 510 205"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={10}
          strokeLinecap="round"
        />
        <ellipse cx={510} cy={210} rx={22} ry={10} fill="#fef08a" />
        <polygon points="510,215 260,695 760,695" fill="url(#p11-s4-lamp)" />
      </g>

      {/* Layer 2: Dilapidated Corrugated Tin-Shed Bus Stand (x = 760..1360) */}
      <g transform="translate(1060, 695)">
        <ellipse cx={0} cy={6} rx={320} ry={14} fill="rgba(2, 6, 23, 0.45)" />
        {/* Rusted iron back pillars */}
        {[-255, 255].map((px) => (
          <rect
            key={px}
            x={px - 10}
            y={-295}
            width={20}
            height={295}
            fill="#475569"
            stroke={OUTLINE}
            strokeWidth={4.2}
          />
        ))}
        {/* Back metal sheet */}
        <rect
          x={-260}
          y={-215}
          width={520}
          height={155}
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Faded bus stop sign */}
        <rect
          x={-95}
          y={-260}
          width={190}
          height={34}
          rx={4}
          fill="#1e3a8a"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        <text
          x={0}
          y={-237}
          textAnchor="middle"
          fill="#fde68a"
          fontSize={20}
          fontWeight={700}
          fontFamily="Hind Siliguri, sans-serif"
        >
          যাত্রী ছাউনি
        </text>
        {/* Tilted corrugated tin roof */}
        <polygon
          points="-310,-288 310,-318 320,-292 -300,-265"
          fill="#64748b"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Wooden Bench (seatTopY = 625 -> local y = -70) */}
        <rect
          x={-205}
          y={-58}
          width={14}
          height={58}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <rect
          x={191}
          y={-58}
          width={14}
          height={58}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <rect
          x={-220}
          y={-72}
          width={440}
          height={18}
          rx={4}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4}
        />
      </g>

      {/* Layer 3: Wet Asphalt Road & Neon Reflections (y = 695..1080) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="#0f172a"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Shimmering streetlamp & neon reflections in wet puddles (strictly y = 708..765) */}
      <ellipse
        cx={490}
        cy={726}
        rx={140}
        ry={16}
        fill="#fbbf24"
        opacity={0.26}
      />
      <ellipse
        cx={160}
        cy={738}
        rx={110}
        ry={12}
        fill="#38bdf8"
        opacity={0.28 * neonFlicker}
      />
      <ellipse
        cx={1520}
        cy={732}
        rx={125}
        ry={13}
        fill="#f472b6"
        opacity={0.26 * neonFlicker}
      />
    </g>
  );
};

// ===========================================================================
// 5. CircuitHouseBackdrop — Scene 5 ("সরকারি সার্কিট হাউজের গেস্টরুম, সকাল")
// ===========================================================================

export const CircuitHouseBackdrop: React.FC = () => {
  return (
    <g>
      <defs>
        <linearGradient id="p11-s5-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fefce8" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="p11-s5-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>

      {/* Layer 1: Warm-Lit Circuit House Guestroom Walls */}
      <rect x={0} y={0} width={1920} height={695} fill="url(#p11-s5-wall)" />
      {/* Mahogany wainscot paneling */}
      <rect
        x={0}
        y={525}
        width={1920}
        height={170}
        fill="#78350f"
        stroke={OUTLINE}
        strokeWidth={4}
      />

      {/* Tall Sunlit Window with Parted Curtains (x = 220..560) */}
      <g transform="translate(220, 120)">
        <rect
          x={0}
          y={0}
          width={340}
          height={310}
          fill="#bae6fd"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <line x1={170} y1={0} x2={170} y2={310} stroke={OUTLINE} strokeWidth={4} />
        <line x1={0} y1={155} x2={340} y2={155} stroke={OUTLINE} strokeWidth={4} />
        {/* Parted teal curtains */}
        <path
          d="M -16 -8 L 76 -8 Q 48 155 68 320 L -16 320 Z"
          fill="#0f766e"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        <path
          d="M 264 -8 L 356 -8 L 356 320 L 272 320 Q 292 155 264 -8 Z"
          fill="#0f766e"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
      </g>

      {/* Morning Sunlight Beam across Guestroom */}
      <polygon
        points="220,120 560,120 1180,695 620,695"
        fill="#fef9c3"
        opacity={0.28}
      />

      {/* Framed Bangladesh Landscape Art on Right Wall */}
      <g transform="translate(1540, 235)">
        <rect
          x={-110}
          y={-75}
          width={220}
          height={150}
          rx={4}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect x={-96} y={-61} width={192} height={122} fill="#bae6fd" />
        <path d="M -96 25 Q -20 -10 96 20 L 96 61 L -96 61 Z" fill="#15803d" />
        <circle cx={45} cy={-24} r={18} fill="#fde047" />
      </g>

      {/* Layer 2: Metal IV Saline Stand (x = 675, y = 695) */}
      <g transform="translate(675, 695)">
        <ellipse cx={0} cy={4} rx={52} ry={9} fill="rgba(2, 6, 23, 0.25)" />
        {/* Wheeled base */}
        <line x1={-40} y1={-6} x2={40} y2={-6} stroke={OUTLINE} strokeWidth={6} />
        <rect
          x={-5}
          y={-410}
          width={10}
          height={404}
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
        {/* Hook & hanging IV saline bottle */}
        <path
          d="M 0 -410 L 38 -410 L 38 -394"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        <rect
          x={22}
          y={-394}
          width={32}
          height={56}
          rx={8}
          fill="#e0f2fe"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        <rect x={25} y={-368} width={26} height={26} fill="#38bdf8" opacity={0.45} />
        {/* Thin saline tube curving toward bed */}
        <path
          d="M 38 -338 Q 62 -220 135 -165"
          fill="none"
          stroke="#94a3b8"
          strokeWidth={2.5}
        />
      </g>

      {/* Comfortable White-Sheet Guest Bed (x = 1060, y = 695, bedTopY = 580) */}
      <g transform="translate(1060, 695)">
        <ellipse cx={0} cy={5} rx={315} ry={14} fill="rgba(2, 6, 23, 0.28)" />
        {/* Mahogany Headboard & Footboard */}
        <rect
          x={-295}
          y={-215}
          width={28}
          height={215}
          rx={4}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <rect
          x={267}
          y={-145}
          width={24}
          height={145}
          rx={4}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Bed base frame */}
        <rect
          x={-275}
          y={-88}
          width={550}
          height={44}
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        {/* Crisp white mattress & folded teal blanket */}
        <rect
          x={-268}
          y={-122}
          width={536}
          height={38}
          rx={8}
          fill="#ffffff"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <path
          d="M -60 -122 L 262 -122 L 268 -84 L -60 -84 Z"
          fill="#0d9488"
          stroke={OUTLINE}
          strokeWidth={3.8}
        />
        {/* Plump white pillows */}
        <ellipse
          cx={-205}
          cy={-134}
          rx={52}
          ry={18}
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
      </g>

      {/* Bedside Table with Nebulizer Machine (x = 1465, y = 695) */}
      <g transform="translate(1465, 695)">
        <ellipse cx={0} cy={4} rx={88} ry={10} fill="rgba(2, 6, 23, 0.26)" />
        <rect
          x={-68}
          y={-125}
          width={136}
          height={125}
          rx={4}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.2}
        />
        <rect
          x={-76}
          y={-136}
          width={152}
          height={14}
          rx={3}
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        {/* Nebulizer machine unit */}
        <rect
          x={-48}
          y={-186}
          width={68}
          height={50}
          rx={6}
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <circle cx={-32} cy={-160} r={5} fill="#22c55e" />
        <rect x={-18} y={-168} width={26} height={14} rx={2} fill="#bae6fd" />
        {/* Coiled nebulizer hose & mask */}
        <path
          d="M 20 -160 Q 48 -175 44 -144"
          fill="none"
          stroke="#94a3b8"
          strokeWidth={3}
        />
        <ellipse
          cx={46}
          cy={-144}
          rx={12}
          ry={8}
          fill="rgba(186, 230, 253, 0.72)"
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
      </g>

      {/* Layer 3: Warm Polished Floor (y = 695..1080) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="url(#p11-s5-floor)"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <ellipse
        cx={1060}
        cy={732}
        rx={380}
        ry={26}
        fill="#0f766e"
        opacity={0.3}
      />
    </g>
  );
};

// ===========================================================================
// 6. ArifDrawingRoomBackdrop — Scene 6 ("আরিফের ড্রয়িংরুম, বিকেল")
// ===========================================================================

export const ArifDrawingRoomBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const sirenFlash = Math.floor(frame / 6) % 2 === 0;

  return (
    <g>
      <defs>
        <linearGradient id="p11-s6-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
      </defs>

      {/* Layer 1: Upscale Drawing Room Wall */}
      <rect x={0} y={0} width={1920} height={695} fill="url(#p11-s6-wall)" />

      {/* Wide Open Main Doorway on Left (x = 120..420) showing Police Beacon outside */}
      <g>
        <rect
          x={120}
          y={155}
          width={300}
          height={540}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Corridor / Exterior Porch Sky */}
        <rect x={134} y={170} width={272} height={420} fill="#334155" />
        {/* Distant waiting govt/police vehicle silhouette with flashing red/blue beacon */}
        <g transform="translate(270, 560)">
          <rect
            x={-78}
            y={-42}
            width={156}
            height={42}
            rx={6}
            fill="#0f172a"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <rect
            x={-48}
            y={-72}
            width={96}
            height={34}
            rx={5}
            fill="#1e293b"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          {/* Flashing beacon light bar */}
          <rect
            x={-22}
            y={-82}
            width={22}
            height={10}
            rx={2}
            fill={sirenFlash ? "#ef4444" : "#7f1d1d"}
          />
          <rect
            x={0}
            y={-82}
            width={22}
            height={10}
            rx={2}
            fill={!sirenFlash ? "#38bdf8" : "#1e3a8a"}
          />
          <circle
            cx={sirenFlash ? -12 : 12}
            cy={-78}
            r={62}
            fill={sirenFlash ? "#ef4444" : "#38bdf8"}
            opacity={0.28}
          />
        </g>
        {/* Swung-open wooden main door leaf */}
        <polygon
          points="120,155 48,185 48,695 120,695"
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
      </g>

      {/* Luxury Wall Art & Potted Indoor Plant */}
      <g transform="translate(960, 235)">
        <rect
          x={-165}
          y={-85}
          width={330}
          height={170}
          rx={4}
          fill="#0f172a"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect x={-150} y={-70} width={300} height={140} fill="#fef3c7" />
        <polygon points="-120,50 -20,-40 80,50" fill="#b45309" opacity={0.78} />
        <circle cx={65} cy={-25} r={28} fill="#0284c7" opacity={0.7} />
      </g>

      <g transform="translate(1780, 695)">
        <ellipse cx={0} cy={4} rx={52} ry={9} fill="rgba(2, 6, 23, 0.25)" />
        <path
          d="M -32 -78 L 32 -78 L 24 0 L -24 0 Z"
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {[-28, 0, 28].map((ang, i) => (
          <ellipse
            key={i}
            cx={ang * 0.8}
            cy={-118}
            rx={18}
            ry={44}
            fill="#15803d"
            stroke={OUTLINE}
            strokeWidth={3}
            transform={`rotate(${ang} ${ang * 0.8} -118)`}
          />
        ))}
      </g>

      {/* Layer 2: Plush Modern Sofa (x = 1440, y = 695) */}
      <g transform="translate(1440, 695)">
        <ellipse cx={0} cy={5} rx={280} ry={14} fill="rgba(2, 6, 23, 0.26)" />
        <rect
          x={-255}
          y={-155}
          width={510}
          height={95}
          rx={16}
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect
          x={-268}
          y={-95}
          width={536}
          height={72}
          rx={12}
          fill="#475569"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect
          x={-268}
          y={-125}
          width={42}
          height={105}
          rx={10}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect
          x={226}
          y={-125}
          width={42}
          height={105}
          rx={10}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Decorative throw pillows */}
        <rect
          x={-195}
          y={-136}
          width={58}
          height={48}
          rx={8}
          fill="#fbbf24"
          stroke={OUTLINE}
          strokeWidth={3}
          transform="rotate(-8 -166 -112)"
        />
        <rect
          x={135}
          y={-136}
          width={58}
          height={48}
          rx={8}
          fill="#be185d"
          stroke={OUTLINE}
          strokeWidth={3}
          transform="rotate(8 164 -112)"
        />
      </g>

      {/* Glass Center Table with Untouched Tea & Snacks Tray (strictly above y = 780) */}
      <g transform="translate(1180, 695)">
        <ellipse cx={0} cy={4} rx={155} ry={10} fill="rgba(2, 6, 23, 0.26)" />
        <rect
          x={-125}
          y={-52}
          width={14}
          height={52}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <rect
          x={111}
          y={-52}
          width={14}
          height={52}
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <rect
          x={-150}
          y={-64}
          width={300}
          height={14}
          rx={4}
          fill="rgba(186, 230, 253, 0.58)"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Untouched snacks tray & porcelain teapot */}
        <ellipse
          cx={-48}
          cy={-64}
          rx={38}
          ry={6}
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={2.8}
        />
        <circle cx={-60} cy={-72} r={8} fill="#d97706" stroke={OUTLINE} strokeWidth={2} />
        <circle cx={-42} cy={-74} r={8} fill="#b45309" stroke={OUTLINE} strokeWidth={2} />
        <ellipse
          cx={48}
          cy={-82}
          rx={22}
          ry={18}
          fill="#ffffff"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <rect
          x={84}
          y={-82}
          width={18}
          height={18}
          rx={3}
          fill="#ffffff"
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
      </g>

      {/* Layer 3: Polished Marble Floor (y = 695..1080) */}
      <rect
        x={0}
        y={695}
        width={1920}
        height={385}
        fill="#cbd5e1"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <ellipse
        cx={1260}
        cy={732}
        rx={340}
        ry={24}
        fill="#94a3b8"
        opacity={0.45}
      />
    </g>
  );
};

// ===========================================================================
// 7. SchoolCampusBackdrop — Scene 7 ("নতুন বিদ্যাপীঠ ও শিক্ষক পল্লী, সূর্যাস্ত")
// ===========================================================================

export const SchoolCampusBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const flagWave = Math.sin(frame * 0.16) * 6;
  const sunGlow = 1 + Math.sin(frame * 0.06) * 0.04;

  return (
    <g>
      <defs>
        <linearGradient id="p11-s7-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c2410c" />
          <stop offset="45%" stopColor="#f97316" />
          <stop offset="82%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
        <linearGradient id="p11-s7-lawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>

      {/* Layer 1: Golden-Crimson Sunset Sky & Setting Sun */}
      <rect x={0} y={0} width={1920} height={600} fill="url(#p11-s7-sky)" />
      <circle
        cx={1460}
        cy={235}
        r={165 * sunGlow}
        fill="#fef08a"
        opacity={0.34}
      />
      <circle cx={1460} cy={235} r={78} fill="#fef9c3" opacity={0.94} />

      {/* Distant Green Tree Line */}
      <path
        d="M 0 565 Q 190 485 380 545 T 760 535 T 1180 545 T 1580 520 T 1920 555 L 1920 620 L 0 620 Z"
        fill="#14532d"
        opacity={0.82}
      />

      {/* Modern School Building on Left-Center (x = 190..1030) */}
      <g>
        <ellipse cx={610} cy={695} rx={445} ry={14} fill="rgba(2, 6, 23, 0.24)" />
        {/* Main 2-story cream & teal academic building */}
        <rect
          x={210}
          y={290}
          width={800}
          height={370}
          rx={4}
          fill="#fef3c7"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <rect
          x={190}
          y={258}
          width={840}
          height={36}
          rx={5}
          fill="#0f766e"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Classroom windows */}
        {[260, 405, 800, 910].map((wx) => (
          <g key={wx}>
            <rect
              x={wx}
              y={355}
              width={72}
              height={76}
              rx={4}
              fill="#bae6fd"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
            <rect
              x={wx}
              y={475}
              width={72}
              height={88}
              rx={4}
              fill="#bae6fd"
              stroke={OUTLINE}
              strokeWidth={3.5}
            />
          </g>
        ))}

        {/* Prominent Architectural Signboard: "রাবেয়া খাতুন শিক্ষাঙ্গন ও শান্তি নিবাস" */}
        <g transform="translate(650, 315)">
          <rect
            x={-265}
            y={-34}
            width={530}
            height={54}
            rx={6}
            fill="#0f766e"
            stroke="#fbbf24"
            strokeWidth={4}
          />
          <rect
            x={-265}
            y={-34}
            width={530}
            height={54}
            rx={6}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          <text
            x={0}
            y={1}
            textAnchor="middle"
            fill="#fef9c3"
            fontSize={25}
            fontWeight={700}
            fontFamily="Hind Siliguri, sans-serif"
          >
            রাবেয়া খাতুন শিক্ষাঙ্গন ও শান্তি নিবাস
          </text>
        </g>

        {/* School Flagpole & Fluttering Flag */}
        <line
          x1={1055}
          y1={205}
          x2={1055}
          y2={660}
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        <path
          d={`M 1055 212 Q 1095 ${212 + flagWave} 1138 214 L 1138 262 Q 1095 ${262 + flagWave} 1055 260 Z`}
          fill="#15803d"
          stroke={OUTLINE}
          strokeWidth={3}
        />
        <circle cx={1092} cy={236 + flagWave * 0.4} r={11} fill="#dc2626" />
      </g>

      {/* Cozy Teacher Residence Cottage on Right (x = 1230..1760) */}
      <g>
        <ellipse cx={1495} cy={695} rx={280} ry={12} fill="rgba(2, 6, 23, 0.24)" />
        <rect
          x={1265}
          y={415}
          width={460}
          height={245}
          fill="#ffedd5"
          stroke={OUTLINE}
          strokeWidth={4.5}
        />
        {/* Terracotta sloped cottage roof */}
        <polygon
          points="1220,420 1495,305 1770,420"
          fill="#b91c1c"
          stroke={OUTLINE}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <rect
          x={1445}
          y={495}
          width={100}
          height={165}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect
          x={1320}
          y={490}
          width={86}
          height={78}
          rx={4}
          fill="#fef08a"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <rect
          x={1585}
          y={490}
          width={86}
          height={78}
          rx={4}
          fill="#fef08a"
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
      </g>

      {/* Layer 3: Lush Green School Lawn & Courtyard (y = 595..1080) */}
      <rect
        x={0}
        y={595}
        width={1920}
        height={485}
        fill="url(#p11-s7-lawn)"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Warm Brick Walkway */}
      <rect
        x={0}
        y={658}
        width={1920}
        height={48}
        fill="#fed7aa"
        stroke={OUTLINE}
        strokeWidth={3.2}
        opacity={0.85}
      />

      {/* Blooming Red Oleander (রক্তকরবী) & White Jasmine (বেলি ফুল) Garden Bushes */}
      {[
        { x: 240, type: "oleander" },
        { x: 430, type: "jasmine" },
        { x: 1470, type: "oleander" },
        { x: 1680, type: "jasmine" },
      ].map((bush, idx) => (
        <g key={idx} transform={`translate(${bush.x}, 675)`}>
          <ellipse cx={0} cy={6} rx={82} ry={10} fill="rgba(2, 6, 23, 0.24)" />
          <circle cx={-36} cy={-26} r={38} fill="#166534" stroke={OUTLINE} strokeWidth={3.4} />
          <circle cx={36} cy={-24} r={36} fill="#15803d" stroke={OUTLINE} strokeWidth={3.4} />
          <circle cx={0} cy={-44} r={44} fill="#16a34a" stroke={OUTLINE} strokeWidth={3.4} />
          {/* Blossoms */}
          {[
            [-32, -32],
            [-6, -54],
            [24, -40],
            [38, -16],
            [-14, -18],
          ].map(([fx, fy], fi) => (
            <circle
              key={fi}
              cx={fx}
              cy={fy}
              r={7.5}
              fill={bush.type === "oleander" ? "#ef4444" : "#ffffff"}
              stroke={OUTLINE}
              strokeWidth={1.8}
            />
          ))}
        </g>
      ))}

      {/* Garden Armchair (আরামকেদারা at x = 960, y = 695) + Side Coffee Table */}
      <g transform="translate(960, 695)">
        <ellipse cx={0} cy={4} rx={78} ry={10} fill="rgba(2, 6, 23, 0.28)" />
        {/* Wooden armchair legs, seat & sloped back */}
        <rect
          x={-48}
          y={-82}
          width={14}
          height={82}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        <rect
          x={34}
          y={-82}
          width={14}
          height={82}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        <rect
          x={-44}
          y={-148}
          width={88}
          height={72}
          rx={8}
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <rect
          x={-52}
          y={-84}
          width={104}
          height={18}
          rx={4}
          fill="#b45309"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Cozy cream cushion */}
        <rect
          x={-40}
          y={-94}
          width={80}
          height={12}
          rx={4}
          fill="#fef3c7"
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
      </g>

      {/* Small Wooden Garden Coffee Side Table (x = 1095, y = 695) */}
      <g transform="translate(1095, 695)">
        <ellipse cx={0} cy={4} rx={48} ry={8} fill="rgba(2, 6, 23, 0.26)" />
        <rect
          x={-28}
          y={-58}
          width={12}
          height={58}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        <rect
          x={16}
          y={-58}
          width={12}
          height={58}
          fill="#78350f"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        <rect
          x={-42}
          y={-70}
          width={84}
          height={14}
          rx={3}
          fill="#92400e"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
      </g>

      {/* Warm Golden Sunset Rim Wash (0px stroke) */}
      <rect
        x={0}
        y={0}
        width={1920}
        height={1080}
        fill="rgba(251, 146, 60, 0.1)"
      />
    </g>
  );
};
