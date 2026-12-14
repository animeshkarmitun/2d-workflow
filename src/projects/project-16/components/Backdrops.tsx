import React from "react";
import { useCurrentFrame } from "remotion";
import { ParallaxLayer } from "../../../components/CameraRig";
import type { AmbientMood, AmbientSetting } from "../../../components/AmbientLife";

const OUTLINE = "#0f172a";
const MAJOR_STROKE = 4.2;
const INNER_STROKE = 2.4;
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

// ===========================================================================
// 1. SHARED COORDINATE LANDMARKS & AMBIENT CONFIG
// ===========================================================================

export const PROJECT16_COORDINATES = {
  groundY: 695,
  subtitleClearY: 780,

  // Bazaar Shop Exterior (Scenes 1, 6, 7)
  bazaarShopCenterX: 960,
  bazaarShutterLeftX: 640,
  bazaarShutterRightX: 1280,
  bazaarShutterTopY: 315,
  bazaarPadlockPos: { x: 960, y: 668 },
  bazaarLeftStandingX: 740,
  bazaarRightStandingX: 1140,

  // Courtyard & Veranda (Scene 2)
  verandaFloorY: 665,
  verandaDoorwayX: 760,
  shitalpatiCenterX: 740,
  shitalpatiLeftX: 430,
  shitalpatiRightX: 1040,
  shitalpatiSeatY: 665,
  acharStandX: 1075,
  guavaTreeX: 1560,

  // Bedroom at Night (Scene 3)
  bedroomWindowCenterX: 390,
  bedroomBedCenterX: 850,
  bedroomBedSeatY: 580,
  bedroomLampPos: { x: 1210, y: 520 },
  bedroomMirrorX: 1370,
  bedroomFanPos: { x: 960, y: 112 },

  // Shop Interior & Eavesdropping Curtain (Scene 4)
  shopCounterCenterX: 840,
  shopCounterTopY: 555,
  shopChairX: 760,
  shopChairSeatY: 595,
  shopGuestStoolX: 1190,
  shopGuestStoolSeatY: 610,
  shopDoorwayX: 1580,
  shopCurtainLeftEdgeX: 320,
  shopCurtainRightEdgeX: 1600,
  shopFanPos: { x: 960, y: 112 },

  // Parlor / Baithakkhana (Scene 5)
  parlorSofaCenterX: 690,
  parlorSofaLeftSeatX: 590,
  parlorSofaRightSeatX: 790,
  parlorSofaSeatY: 595,
  parlorChairX: 1330,
  parlorChairSeatY: 595,
  parlorTableCenterX: 1065,
  parlorTableTopY: 610,
  parlorTeaSteamPos: { x: 1030, y: 585 },
  parlorFanPos: { x: 960, y: 112 },
} as const;

export type Project16AmbientKey =
  | "bazaarExterior"
  | "bazaarDusk"
  | "bazaarMorning"
  | "courtyardDay"
  | "courtyardNight"
  | "bedroomNight"
  | "shopInterior"
  | "parlorDay";

export interface Project16AmbientSpec {
  setting: AmbientSetting;
  mood: AmbientMood;
  wind: number;
  wallY: number;
  groundY: number;
  lampPos: { x: number; y: number };
  fanPos: { x: number; y: number };
  steamPos: { x: number; y: number };
}

export const PROJECT16_AMBIENT_CONFIG: Record<
  Project16AmbientKey,
  Project16AmbientSpec
> = {
  bazaarExterior: {
    setting: "city-street",
    mood: "tense",
    wind: 0.42,
    wallY: 510,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  bazaarDusk: {
    setting: "city-street",
    mood: "sad",
    wind: 0.35,
    wallY: 510,
    groundY: 695,
    lampPos: { x: 1520, y: 265 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  bazaarMorning: {
    setting: "village-morning",
    mood: "hopeful",
    wind: 0.28,
    wallY: 510,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  courtyardDay: {
    setting: "mansion-day",
    mood: "hopeful",
    wind: 0.24,
    wallY: 525,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  courtyardNight: {
    setting: "night-alley",
    mood: "sad",
    wind: 0.22,
    wallY: 525,
    groundY: 695,
    lampPos: { x: 760, y: 390 },
    fanPos: { x: -400, y: -400 },
    steamPos: { x: -400, y: -400 },
  },
  bedroomNight: {
    setting: "night-alley",
    mood: "sad",
    wind: 0.15,
    wallY: 510,
    groundY: 695,
    lampPos: { x: 1210, y: 520 },
    fanPos: { x: 960, y: 112 },
    steamPos: { x: -400, y: -400 },
  },
  shopInterior: {
    setting: "interior-modest",
    mood: "calm",
    wind: 0.12,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: 960, y: 112 },
    steamPos: { x: -400, y: -400 },
  },
  parlorDay: {
    setting: "interior-modest",
    mood: "tense",
    wind: 0.15,
    wallY: 520,
    groundY: 695,
    lampPos: { x: -400, y: -400 },
    fanPos: { x: 960, y: 112 },
    steamPos: { x: 1030, y: 585 },
  },
};

// ===========================================================================
// 2. BACKDROP 1: BAZAAR SHOP EXTERIOR ("মাহমুদ ইলেকট্রনিক্স অ্যান্ড ফার্নিচার")
// ===========================================================================

export interface BazaarShopExteriorBackdropProps {
  /** 0 = fully open, 0.5 = half, 1 = fully closed */
  shutterProgress?: number;
  /** Iron padlock latched onto closed shutter hasp */
  isPadlocked?: boolean;
  timeOfDay?: "lateAfternoon" | "dusk" | "goldenMorning";
  /** Festive marigold bunting + fresh boxes for Scene 7 reopening */
  isReopened?: boolean;
  /** Grounded concrete/wooden shop step (x=790..930, y=669..695) for Mahmud seated on step */
  showStoop?: boolean;
}

export const BazaarShopExteriorBackdrop: React.FC<
  BazaarShopExteriorBackdropProps
> = ({
  shutterProgress = 1,
  isPadlocked = false,
  timeOfDay = "lateAfternoon",
  isReopened = false,
  showStoop = false,
}) => {
  const clampedShutter = Math.max(0, Math.min(1, shutterProgress));
  const shutterBottomY = 315 + clampedShutter * 373; // 315 -> 688

  const skyTop =
    timeOfDay === "goldenMorning"
      ? "#0284c7"
      : timeOfDay === "dusk"
        ? "#1e1b4b"
        : "#ea580c";
  const skyMid =
    timeOfDay === "goldenMorning"
      ? "#7dd3fc"
      : timeOfDay === "dusk"
        ? "#7c2d12"
        : "#fdba74";
  const skyBot =
    timeOfDay === "goldenMorning"
      ? "#fef08a"
      : timeOfDay === "dusk"
        ? "#c2410c"
        : "#fef3c7";

  const streetFill =
    timeOfDay === "dusk"
      ? "#334155"
      : timeOfDay === "goldenMorning"
        ? "#64748b"
        : "#475569";

  return (
    <g>
      <defs>
        <linearGradient id="p16-bazaar-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="55%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <linearGradient id="p16-shutter-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="50%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* FAR PLANE (depth 0.35): Sky, sun glow, distant market tree-line */}
      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill="url(#p16-bazaar-sky)" />

        {/* Sun / late-afternoon glow */}
        <circle
          cx={timeOfDay === "goldenMorning" ? 340 : 1580}
          cy={timeOfDay === "dusk" ? 275 : 205}
          r={timeOfDay === "goldenMorning" ? 72 : 90}
          fill={timeOfDay === "dusk" ? "#fb923c" : "#fef08a"}
          opacity={timeOfDay === "dusk" ? 0.55 : 0.72}
        />

        {/* Distant bazaar rooftops & lush village trees */}
        <g opacity={0.62}>
          <path
            d="M -420 520 Q -260 400 -100 470 Q 90 360 280 460 Q 480 390 660 480 L 1380 480 Q 1560 380 1760 460 Q 1960 380 2260 510 L 2260 720 L -420 720 Z"
            fill={timeOfDay === "dusk" ? "#1e293b" : "#14532d"}
          />
          <rect x={120} y={365} width={220} height={160} fill="#334155" opacity={0.5} />
          <rect x={1520} y={345} width={260} height={180} fill="#334155" opacity={0.5} />
        </g>
      </ParallaxLayer>

      {/* MIDGROUND PLANE (depth 1.0): Bazaar street, neighboring stalls, Mahmud's shop */}
      <ParallaxLayer depth={1.0}>
        {/* Ground & paved bazaar road */}
        <rect x={-180} y={695} width={2280} height={460} fill={streetFill} />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        {/* Road shoulder / drainage curb */}
        <rect x={-180} y={695} width={2280} height={22} fill="#94a3b8" opacity={0.35} />
        <line x1={-180} y1={717} x2={2100} y2={717} stroke={OUTLINE} strokeWidth={2.2} opacity={0.55} />

        {/* Left neighbor stall (tea & grocery awning) */}
        <g>
          <rect
            x={40}
            y={245}
            width={480}
            height={450}
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          <rect x={80} y={350} width={390} height={345} fill="#334155" stroke={OUTLINE} strokeWidth={3.5} />
          {/* Striped shop awning */}
          <polygon
            points="25,295 535,295 555,355 5,355"
            fill="#0284c7"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          {[60, 140, 220, 300, 380, 460].map((ax, i) => (
            <polygon
              key={i}
              points={`${ax},295 ${ax + 40},295 ${ax + 46},355 ${ax - 6},355`}
              fill="#f8fafc"
              opacity={0.85}
            />
          ))}
          {/* Wooden bench outside tea stall */}
          <ellipse cx={275} cy={695} rx={125} ry={10} fill="rgba(2, 6, 23, 0.32)" />
          <rect x={165} y={625} width={220} height={18} rx={3} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
          <rect x={185} y={643} width={16} height={52} fill="#451a03" stroke={OUTLINE} strokeWidth={2.6} />
          <rect x={350} y={643} width={16} height={52} fill="#451a03" stroke={OUTLINE} strokeWidth={2.6} />
        </g>

        {/* Right neighbor shop + wooden utility pole */}
        <g>
          <rect
            x={1400}
            y={235}
            width={490}
            height={460}
            fill="#e2e8f0"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          <rect x={1445} y={355} width={380} height={340} fill="#475569" stroke={OUTLINE} strokeWidth={3.5} />
          <polygon
            points="1385,295 1905,295 1920,355 1370,355"
            fill="#15803d"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          {/* Utility pole & sagging bazaar electric wires */}
          <rect x={1510} y={110} width={20} height={585} fill="#451a03" stroke={OUTLINE} strokeWidth={3.4} />
          <ellipse cx={1520} cy={695} rx={24} ry={6} fill="rgba(2, 6, 23, 0.35)" />
          <line x1={1475} y1={145} x2={1565} y2={145} stroke="#334155" strokeWidth={6} />
          <path d="M -60 120 Q 750 185 1510 145" fill="none" stroke={OUTLINE} strokeWidth={2.6} />
          <path d="M 1510 145 Q 1750 175 2040 130" fill="none" stroke={OUTLINE} strokeWidth={2.6} />
          {/* Street lamp bulb */}
          <path d="M 1520 210 Q 1480 210 1468 245" fill="none" stroke="#1e293b" strokeWidth={5} />
          <ellipse cx={1468} cy={250} rx={16} ry={8} fill="#334155" stroke={OUTLINE} strokeWidth={2.5} />
          {timeOfDay === "dusk" && (
            <circle cx={1468} cy={262} r={54} fill="#fde047" opacity={0.22} />
          )}
        </g>

        {/* CENTER HERO BUILDING: "মাহমুদ ইলেকট্রনিক্স অ্যান্ড ফার্নিচার" */}
        <g>
          {/* Building contact shadow */}
          <ellipse cx={960} cy={695} rx={445} ry={14} fill="rgba(2, 6, 23, 0.35)" />

          {/* Main masonry facade */}
          <rect
            x={530}
            y={145}
            width={860}
            height={550}
            rx={4}
            fill="#f1f5f9"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          <rect x={530} y={145} width={860} height={36} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
          {/* Side masonry pillars */}
          <rect x={545} y={295} width={82} height={400} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.2} />
          <rect x={1293} y={295} width={82} height={400} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.2} />

          {/* Signboard fascia */}
          <rect
            x={555}
            y={186}
            width={810}
            height={98}
            rx={8}
            fill="#1e3a8a"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          <rect
            x={567}
            y={196}
            width={786}
            height={78}
            rx={5}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={3}
          />
          <text
            x={960}
            y={246}
            textAnchor="middle"
            fontFamily={FONT_STACK}
            fontSize={38}
            fontWeight={700}
            fill="#fef08a"
          >
            মাহমুদ ইলেকট্রনিক্স অ্যান্ড ফার্নিচার
          </text>
          {/* Small fan & TV sign emblems */}
          <circle cx={608} cy={235} r={16} fill="#0284c7" stroke="#fbbf24" strokeWidth={2} />
          <rect x={1294} y={221} width={32} height={24} rx={3} fill="#0284c7" stroke="#fbbf24" strokeWidth={2} />

          {/* Interior recess visible behind shutter when open */}
          <rect
            x={640}
            y={315}
            width={640}
            height={380}
            fill={isReopened ? "#fef3c7" : "#1e293b"}
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          {clampedShutter < 0.95 && (
            <g opacity={0.9}>
              {/* Interior shelves & TV silhouette */}
              <rect x={665} y={355} width={220} height={18} fill="#92400e" stroke={OUTLINE} strokeWidth={2} />
              <rect x={685} y={318} width={54} height={36} rx={3} fill="#334155" stroke={OUTLINE} strokeWidth={2} />
              <rect x={1010} y={355} width={240} height={18} fill="#92400e" stroke={OUTLINE} strokeWidth={2} />
              <circle cx={1085} cy={334} r={18} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2} />
              <rect x={760} y={555} width={400} height={140} fill="#b45309" stroke={OUTLINE} strokeWidth={3} />
            </g>
          )}

          {/* Animated Rolling Metal Shutter */}
          <g>
            {/* Shutter roll housing box */}
            <rect
              x={632}
              y={292}
              width={656}
              height={34}
              rx={5}
              fill="#475569"
              stroke={OUTLINE}
              strokeWidth={MAJOR_STROKE}
            />
            {clampedShutter > 0.02 && (
              <g>
                <rect
                  x={640}
                  y={322}
                  width={640}
                  height={Math.max(8, shutterBottomY - 322)}
                  fill="url(#p16-shutter-metal)"
                  stroke={OUTLINE}
                  strokeWidth={MAJOR_STROKE}
                />
                {/* Horizontal corrugated shutter slats */}
                {Array.from(
                  { length: Math.floor((shutterBottomY - 330) / 22) },
                  (_, i) => 342 + i * 22
                ).map((sy) => (
                  <line
                    key={sy}
                    x1={643}
                    y1={sy}
                    x2={1277}
                    y2={sy}
                    stroke={OUTLINE}
                    strokeWidth={INNER_STROKE}
                    opacity={0.62}
                  />
                ))}
                {/* Bottom shutter grip bar */}
                <rect
                  x={638}
                  y={shutterBottomY - 14}
                  width={644}
                  height={14}
                  fill="#334155"
                  stroke={OUTLINE}
                  strokeWidth={3.2}
                />
              </g>
            )}
          </g>

          {/* Heavy Iron Padlock on closed shutter hasp */}
          {isPadlocked && clampedShutter >= 0.85 && (
            <g transform="translate(960, 668)">
              {/* Steel hasp staples */}
              <rect x={-18} y={-22} width={36} height={12} rx={2} fill="#64748b" stroke={OUTLINE} strokeWidth={2.5} />
              <path
                d="M -11 -12 L -11 -26 Q 0 -38 11 -26 L 11 -12"
                fill="none"
                stroke="#334155"
                strokeWidth={7}
                strokeLinecap="round"
              />
              <path
                d="M -11 -12 L -11 -26 Q 0 -38 11 -26 L 11 -12"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <rect x={-19} y={-12} width={38} height={32} rx={5} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.4} />
              <rect x={-13} y={-5} width={26} height={18} rx={2} fill="#334155" />
              <circle cx={0} cy={2} r={3.5} fill="#94a3b8" />
              <rect x={-1.8} y={3} width={3.6} height={8} fill="#94a3b8" />
            </g>
          )}

          {/* Grounded Concrete / Wooden Shop Step (x=790..930, y=669..695) */}
          {showStoop && (
            <g>
              <ellipse cx={860} cy={696} rx={78} ry={8} fill="rgba(2, 6, 23, 0.36)" />
              <rect
                x={790}
                y={669}
                width={140}
                height={26}
                rx={3}
                fill="#94a3b8"
                stroke={OUTLINE}
                strokeWidth={3.6}
              />
              {/* Top concrete tread highlight & wooden edge plank */}
              <rect
                x={786}
                y={669}
                width={148}
                height={9}
                rx={2}
                fill="#cbd5e1"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              <line x1={825} y1={678} x2={825} y2={695} stroke={OUTLINE} strokeWidth={1.8} opacity={0.45} />
              <line x1={895} y1={678} x2={895} y2={695} stroke={OUTLINE} strokeWidth={1.8} opacity={0.45} />
            </g>
          )}

          {/* Scene 7 Reopened Decorations: Festive marigold bunting + fresh stock cartons */}
          {isReopened && (
            <g>
              {/* Marigold & mango-leaf bunting garland */}
              <path
                d="M 555 292 Q 755 348 960 292 Q 1165 348 1365 292"
                fill="none"
                stroke="#15803d"
                strokeWidth={4}
              />
              {[600, 665, 735, 810, 885, 960, 1035, 1110, 1185, 1255, 1320].map(
                (gx, i) => {
                  const t = ((gx - 555) % 405) / 405;
                  const gy = 292 + Math.sin(t * Math.PI) * 32;
                  return (
                    <circle
                      key={i}
                      cx={gx}
                      cy={gy}
                      r={9}
                      fill={i % 2 === 0 ? "#f97316" : "#facc15"}
                      stroke={OUTLINE}
                      strokeWidth={2}
                    />
                  );
                }
              )}

              {/* Fresh stock display crates flanking doorway */}
              <g transform="translate(585, 695)">
                <ellipse cx={0} cy={0} rx={48} ry={8} fill="rgba(2, 6, 23, 0.3)" />
                <rect x={-38} y={-62} width={76} height={62} rx={3} fill="#d97706" stroke={OUTLINE} strokeWidth={3.4} />
                <rect x={-26} y={-48} width={52} height={24} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2} />
                <rect x={-28} y={-106} width={58} height={44} rx={3} fill="#f59e0b" stroke={OUTLINE} strokeWidth={3.2} />
              </g>
              <g transform="translate(1335, 695)">
                <ellipse cx={0} cy={0} rx={48} ry={8} fill="rgba(2, 6, 23, 0.3)" />
                <rect x={-36} y={-56} width={72} height={56} rx={3} fill="#0284c7" stroke={OUTLINE} strokeWidth={3.4} />
                <circle cx={0} cy={-28} r={14} fill="#bae6fd" stroke={OUTLINE} strokeWidth={2} />
              </g>
            </g>
          )}
        </g>
      </ParallaxLayer>
    </g>
  );
};

// ===========================================================================
// 3. BACKDROP 2: COURTYARD & VERANDA (Scene 2)
// ===========================================================================

export interface CourtyardVerandaBackdropProps {
  timeOfDay?: "day" | "night" | "dusk";
}

export const CourtyardVerandaBackdrop: React.FC<CourtyardVerandaBackdropProps> = ({
  timeOfDay = "day",
}) => {
  const isNight = timeOfDay === "night";
  const isDusk = timeOfDay === "dusk";

  const skyTop = isNight ? "#020617" : isDusk ? "#4338ca" : "#0ea5e9";
  const skyBot = isNight ? "#1e293b" : isDusk ? "#fb923c" : "#bae6fd";
  const groundColor = isNight ? "#3f2e21" : isDusk ? "#7c5838" : "#c29568";
  const verandaFloor = isNight ? "#475569" : "#94a3b8";

  return (
    <g>
      <defs>
        <linearGradient id="p16-courtyard-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>

      {/* FAR PLANE (depth 0.35): Sky, village coconut palms, distant hut */}
      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill="url(#p16-courtyard-sky)" />
        {isNight && (
          <g fill="#f8fafc" opacity={0.65}>
            <circle cx={1580} cy={135} r={28} fill="#fef08a" />
            <circle cx={1592} cy={128} r={25} fill={skyTop} />
            {[
              [220, 95],
              [480, 145],
              [820, 82],
              [1220, 120],
              [1790, 98],
            ].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r={2.4} />
            ))}
          </g>
        )}
        {/* Distant village bamboo & palm tree-line */}
        <path
          d="M -420 560 Q -120 430 160 510 Q 540 420 960 500 Q 1380 410 1760 490 Q 2040 420 2280 540 L 2280 730 L -420 730 Z"
          fill={isNight ? "#0f172a" : "#15803d"}
          opacity={0.55}
        />
      </ParallaxLayer>

      {/* MIDGROUND PLANE (depth 1.0): Tin-roofed veranda, shitalpati, achar jars, guava tree */}
      <ParallaxLayer depth={1.0}>
        {/* Swept earthen courtyard (uthan) */}
        <rect x={-180} y={695} width={2280} height={460} fill={groundColor} />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

        {/* Bamboo fence (bera) on right courtyard */}
        <g>
          <rect x={1180} y={515} width={780} height={180} fill={isNight ? "#451a03" : "#b45309"} stroke={OUTLINE} strokeWidth={3.6} />
          {Array.from({ length: 14 }, (_, i) => 1210 + i * 54).map((bx) => (
            <line key={bx} x1={bx} y1={515} x2={bx} y2={695} stroke={OUTLINE} strokeWidth={2.4} opacity={0.55} />
          ))}
          <line x1={1180} y1={565} x2={1960} y2={565} stroke={OUTLINE} strokeWidth={3} />
          <line x1={1180} y1={635} x2={1960} y2={635} stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* Main Village House & Tin-Roofed Veranda */}
        <g>
          <ellipse cx={690} cy={695} rx={575} ry={14} fill="rgba(2, 6, 23, 0.34)" />

          {/* Back wall of house */}
          <rect
            x={160}
            y={285}
            width={1060}
            height={380}
            fill={isNight ? "#334155" : "#fef3c7"}
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          {/* Lower wall wainscot */}
          <rect
            x={160}
            y={555}
            width={1060}
            height={110}
            fill={isNight ? "#1e293b" : "#d97706"}
            opacity={0.35}
          />

          {/* Wooden doorway leading inside (x = 760) */}
          <rect
            x={695}
            y={360}
            width={130}
            height={305}
            fill={isNight ? "#0f172a" : "#1e293b"}
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          {/* Open wooden door leaf with warm interior glow */}
          <rect
            x={645}
            y={364}
            width={52}
            height={300}
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          {isNight && (
            <rect x={702} y={365} width={116} height={295} fill="#fbbf24" opacity={0.18} />
          )}

          {/* Wooden barred house window on left */}
          <rect x={315} y={390} width={150} height={115} fill="#334155" stroke={OUTLINE} strokeWidth={3.6} />
          {[352, 390, 428].map((wx) => (
            <line key={wx} x1={wx} y1={390} x2={wx} y2={505} stroke={OUTLINE} strokeWidth={2.8} />
          ))}

          {/* Raised veranda plinth (seat/floor at y = 665, step down to y = 695) */}
          <rect
            x={140}
            y={665}
            width={1100}
            height={30}
            fill={verandaFloor}
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />

          {/* Corrugated tin sloped roof */}
          <polygon
            points="95,298 1280,298 1210,188 180,188"
            fill={isNight ? "#334155" : "#64748b"}
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
            strokeLinejoin="round"
          />
          {Array.from({ length: 22 }, (_, i) => 165 + i * 50).map((rx) => (
            <line
              key={rx}
              x1={rx}
              y1={192}
              x2={rx - 14}
              y2={296}
              stroke={OUTLINE}
              strokeWidth={2}
              opacity={0.45}
            />
          ))}

          {/* Timber veranda pillars */}
          {[215, 625, 1175].map((px) => (
            <g key={px}>
              <rect
                x={px}
                y={298}
                width={22}
                height={367}
                fill="#78350f"
                stroke={OUTLINE}
                strokeWidth={3.4}
              />
              <rect x={px - 6} y={648} width={34} height={17} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.5} />
            </g>
          ))}

          {/* Woven Shitalpati mat on veranda (x=420..1040, y=656..670, seatY=665) */}
          <g>
            <polygon
              points="415,670 1045,670 1020,653 440,653"
              fill="#fde68a"
              stroke={OUTLINE}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            <polygon
              points="424,667 1036,667 1018,657 442,657"
              fill="none"
              stroke="#b91c1c"
              strokeWidth={2.5}
              strokeDasharray="12 6"
            />
          </g>

          {/* 3 Glass Pickle Jars (Achar Boyam) drying in sun */}
          <g transform="translate(1075, 665)">
            <ellipse cx={0} cy={3} rx={48} ry={7} fill="rgba(2, 6, 23, 0.25)" />
            {[
              { dx: -28, h: 34, fill: "#b45309" },
              { dx: 0, h: 42, fill: "#991b1b" },
              { dx: 28, h: 31, fill: "#854d0e" },
            ].map((jar, idx) => (
              <g key={idx} transform={`translate(${jar.dx}, 0)`}>
                <rect
                  x={-11}
                  y={-jar.h}
                  width={22}
                  height={jar.h}
                  rx={5}
                  fill="#e0f2fe"
                  fillOpacity={0.78}
                  stroke={OUTLINE}
                  strokeWidth={2.4}
                />
                <rect
                  x={-9}
                  y={-jar.h + 10}
                  width={18}
                  height={jar.h - 12}
                  rx={3}
                  fill={jar.fill}
                  opacity={0.82}
                />
                {/* Red cloth-tied lid */}
                <path
                  d={`M -11 ${-jar.h + 2} L 11 ${-jar.h + 2} L 8 ${-jar.h - 7} L -8 ${-jar.h - 7} Z`}
                  fill="#dc2626"
                  stroke={OUTLINE}
                  strokeWidth={2}
                />
              </g>
            ))}
          </g>
        </g>

        {/* Guava Tree (Peyara Gach) on right courtyard (x = 1560, y = 695) */}
        <g transform="translate(1560, 695)">
          <ellipse cx={0} cy={0} rx={88} ry={13} fill="rgba(2, 6, 23, 0.34)" />
          {/* Curved organic trunk & branches */}
          <path
            d="M -22 0 Q -12 -120 -18 -245 L 14 -245 Q 10 -120 26 0 Z"
            fill="#5c3a21"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          <path
            d="M -8 -210 Q -85 -270 -115 -315 L -95 -325 Q -60 -280 0 -225 Z"
            fill="#5c3a21"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          <path
            d="M 8 -220 Q 75 -275 110 -310 L 92 -325 Q 55 -285 -4 -235 Z"
            fill="#5c3a21"
            stroke={OUTLINE}
            strokeWidth={3.4}
          />
          {/* Lush multi-lobe guava canopy */}
          <circle cx={-105} cy={-345} r={82} fill={isNight ? "#0f172a" : "#14532d"} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <circle cx={105} cy={-335} r={78} fill={isNight ? "#1e293b" : "#15803d"} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <circle cx={0} cy={-405} r={96} fill={isNight ? "#1e293b" : "#16a34a"} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <circle cx={-25} cy={-425} r={48} fill="#4ade80" opacity={isNight ? 0.08 : 0.25} />
          {/* Hanging ripe guavas */}
          {[
            [-75, -285],
            [-15, -325],
            [68, -280],
            [115, -315],
          ].map(([gx, gy], i) => (
            <circle
              key={i}
              cx={gx}
              cy={gy}
              r={10}
              fill={isNight ? "#65a30d" : "#bef264"}
              stroke={OUTLINE}
              strokeWidth={2.2}
            />
          ))}
        </g>
      </ParallaxLayer>
    </g>
  );
};

// ===========================================================================
// 4. BACKDROP 3: BEDROOM AT NIGHT (Scene 3)
// ===========================================================================

export interface BedroomNightBackdropProps {
  lampOn?: boolean;
}

export const BedroomNightBackdrop: React.FC<BedroomNightBackdropProps> = ({
  lampOn = true,
}) => {
  return (
    <g>
      <defs>
        <radialGradient id="p16-bedside-lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity={0.52} />
          <stop offset="60%" stopColor="#f59e0b" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* FAR PLANE (depth 0.35): Night sky & moon visible through window */}
      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill="#020617" />
        <circle cx={345} cy={250} r={26} fill="#fef08a" opacity={0.85} />
        <circle cx={356} cy={244} r={23} fill="#020617" />
        <circle cx={445} cy={230} r={2.5} fill="#e2e8f0" />
        <circle cx={475} cy={295} r={2} fill="#e2e8f0" />
      </ParallaxLayer>

      {/* MIDGROUND PLANE (depth 1.0): Bedroom walls, barred window, khat, bedside lamp, mirror */}
      <ParallaxLayer depth={1.0}>
        {/* Room back wall with window cutout */}
        <path
          d="M -180 -120 L 2100 -120 L 2100 695 L -180 695 Z M 250 195 L 250 415 L 530 415 L 530 195 Z"
          fill="#1e293b"
          fillRule="evenodd"
        />
        {/* Subtle wall molding & baseboard */}
        <rect x={-180} y={660} width={2280} height={35} fill="#0f172a" />

        {/* Cool cement bedroom floor */}
        <rect x={-180} y={695} width={2280} height={460} fill="#334155" />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        {/* Woven floor rug */}
        <polygon
          points="560,722 1140,722 1105,698 595,698"
          fill="#7f1d1d"
          stroke={OUTLINE}
          strokeWidth={2.4}
        />

        {/* Moonlit Barred Window (x=250..530, y=195..415) */}
        <g>
          <rect
            x={250}
            y={195}
            width={280}
            height={220}
            fill="none"
            stroke="#475569"
            strokeWidth={10}
          />
          <rect
            x={245}
            y={190}
            width={290}
            height={230}
            fill="none"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          {[320, 390, 460].map((bx) => (
            <line key={bx} x1={bx} y1={195} x2={bx} y2={415} stroke={OUTLINE} strokeWidth={4.5} />
          ))}
          <line x1={250} y1={305} x2={530} y2={305} stroke={OUTLINE} strokeWidth={4} />
          {/* Moonlight sill tint */}
          <rect x={235} y={415} width={310} height={18} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={3.2} />
        </g>

        {/* Framed wedding photo & calendar on wall */}
        <rect x={795} y={205} width={110} height={85} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={3.2} />
        <rect x={807} y={217} width={86} height={61} fill="#94a3b8" stroke={OUTLINE} strokeWidth={1.8} />

        {/* Wooden Khat / Bed (x=580..1120, mattress top seatY=580) */}
        <g>
          <ellipse cx={850} cy={695} rx={290} ry={13} fill="rgba(2, 6, 23, 0.45)" />
          {/* Carved wooden headboard & footboard */}
          <rect x={575} y={455} width={28} height={240} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={595} y={485} width={495} height={95} fill="#78350f" stroke={OUTLINE} strokeWidth={3.4} />
          <rect x={1088} y={525} width={28} height={170} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          {/* Mattress (seatY = 580) */}
          <rect x={598} y={580} width={494} height={46} rx={6} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          {/* Bed rail frame */}
          <rect x={598} y={624} width={494} height={28} fill="#5c3a21" stroke={OUTLINE} strokeWidth={3.6} />
          {/* Folded kantha quilt & pillows */}
          <ellipse cx={660} cy={572} rx={44} ry={15} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.8} />
          <rect x={895} y={562} width={175} height={38} rx={7} fill="#0f766e" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* Bedside Wooden Table + Warm Glowing Table Lamp (lampPos ~ 1210, 520) */}
        <g>
          <ellipse cx={1210} cy={695} rx={65} ry={10} fill="rgba(2, 6, 23, 0.42)" />
          <rect x={1152} y={575} width={116} height={120} rx={3} fill="#5c3a21" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={1164} y={588} width={92} height={36} fill="#78350f" stroke={OUTLINE} strokeWidth={2.4} />
          <circle cx={1210} cy={606} r={3.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.4} />

          {/* Lamp */}
          {lampOn && (
            <circle cx={1210} cy={520} r={220} fill="url(#p16-bedside-lamp-glow)" />
          )}
          <rect x={1204} y={536} width={12} height={39} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.4} />
          <ellipse cx={1210} cy={574} rx={18} ry={5} fill="#475569" stroke={OUTLINE} strokeWidth={2.2} />
          <polygon
            points="1192,502 1228,502 1238,538 1182,538"
            fill={lampOn ? "#fef08a" : "#64748b"}
            stroke={OUTLINE}
            strokeWidth={3}
          />
        </g>

        {/* Tall Wooden Dressing Mirror (x ~ 1370) */}
        <g>
          <ellipse cx={1375} cy={695} rx={92} ry={11} fill="rgba(2, 6, 23, 0.44)" />
          {/* Lower cabinet */}
          <rect x={1295} y={515} width={160} height={180} rx={3} fill="#451a03" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={1310} y={530} width={130} height={42} fill="#78350f" stroke={OUTLINE} strokeWidth={2.4} />
          {/* Comb & powder tin on dresser */}
          <rect x={1325} y={505} width={24} height={10} rx={2} fill="#fb7185" stroke={OUTLINE} strokeWidth={1.8} />
          <rect x={1375} y={509} width={36} height={6} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={1.6} />

          {/* Arched mirror frame */}
          <path
            d="M 1305 515 L 1305 275 Q 1375 235 1445 275 L 1445 515 Z"
            fill="#5c3a21"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          {/* Mirror glass */}
          <path
            d="M 1320 500 L 1320 286 Q 1375 254 1430 286 L 1430 500 Z"
            fill="#64748b"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          <line x1={1338} y1={315} x2={1395} y2={280} stroke="#cbd5e1" strokeWidth={4} opacity={0.35} />
          <line x1={1335} y1={355} x2={1418} y2={302} stroke="#cbd5e1" strokeWidth={2.5} opacity={0.25} />
        </g>
      </ParallaxLayer>
    </g>
  );
};

// ===========================================================================
// 5. BACKDROP 4: SHOP INTERIOR + FOREGROUND DOORWAY CURTAIN (Scene 4)
// ===========================================================================

export interface ShopInteriorBackdropProps {
  /** Use warm daylight shop or dim tense interior */
  lighting?: "bright" | "tense";
}

export const ShopInteriorBackdrop: React.FC<ShopInteriorBackdropProps> = ({
  lighting = "bright",
}) => {
  const wallFill = lighting === "tense" ? "#cbd5e1" : "#f8fafc";
  const floorFill = lighting === "tense" ? "#64748b" : "#94a3b8";

  return (
    <g>
      {/* FAR PLANE (depth 0.35): Bazaar street glimpse outside right doorway */}
      <ParallaxLayer depth={0.35}>
        <rect x={-460} y={-260} width={2840} height={1580} fill="#bae6fd" />
        <path
          d="M 1380 480 Q 1620 400 1980 490 L 1980 730 L 1380 730 Z"
          fill="#15803d"
          opacity={0.48}
        />
      </ParallaxLayer>

      {/* MIDGROUND PLANE (depth 1.0): Shop walls, shelves, electronics stock, counter, chairs */}
      <ParallaxLayer depth={1.0}>
        {/* Wall with right doorway opening */}
        <path
          d="M -180 -120 L 2100 -120 L 2100 695 L -180 695 Z M 1515 245 L 1515 695 L 1735 695 L 1735 245 Z"
          fill={wallFill}
          fillRule="evenodd"
        />
        <rect x={-180} y={662} width={1695} height={33} fill="#cbd5e1" />

        {/* Shop floor */}
        <rect x={-180} y={695} width={2280} height={460} fill={floorFill} />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

        {/* Display Shelves with Ceiling Fans, Rice Cookers & TVs */}
        <g>
          <ellipse cx={740} cy={695} rx={575} ry={12} fill="rgba(2, 6, 23, 0.25)" />
          <rect
            x={185}
            y={190}
            width={1110}
            height={445}
            fill="#d97706"
            stroke={OUTLINE}
            strokeWidth={MAJOR_STROKE}
          />
          <rect x={202} y={206} width={1076} height={415} fill="#78350f" stroke={OUTLINE} strokeWidth={2.8} />

          {/* Shelf planks */}
          {[335, 475].map((sy) => (
            <rect
              key={sy}
              x={198}
              y={sy}
              width={1084}
              height={16}
              fill="#b45309"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />
          ))}

          {/* Top shelf: LED/CRT TVs & Ceiling fan boxes */}
          {[240, 395].map((tx, i) => (
            <g key={i} transform={`translate(${tx}, 238)`}>
              <rect x={0} y={0} width={120} height={82} rx={4} fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />
              <rect x={10} y={10} width={100} height={60} fill="#38bdf8" opacity={0.35} />
              <rect x={45} y={82} width={30} height={14} fill="#334155" stroke={OUTLINE} strokeWidth={2} />
            </g>
          ))}
          {[565, 705, 845].map((fx, i) => (
            <g key={i} transform={`translate(${fx}, 244)`}>
              <rect x={0} y={0} width={118} height={90} rx={3} fill="#e0f2fe" stroke={OUTLINE} strokeWidth={2.8} />
              <circle cx={59} cy={45} r={24} fill="#0284c7" opacity={0.35} stroke={OUTLINE} strokeWidth={2} />
              <rect x={14} y={12} width={90} height={14} fill="#0284c7" />
            </g>
          ))}

          {/* Middle shelf: Stainless Steel Rice Cookers & Electric Kettles */}
          {[245, 375, 505, 635].map((rx, i) => (
            <g key={i} transform={`translate(${rx}, 410)`}>
              <rect x={0} y={0} width={78} height={64} rx={8} fill={i % 2 === 0 ? "#f8fafc" : "#fb7185"} stroke={OUTLINE} strokeWidth={2.8} />
              <ellipse cx={39} cy={0} rx={36} ry={8} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.4} />
              <circle cx={39} cy={38} r={7} fill="#334155" />
            </g>
          ))}
          {[800, 935, 1075].map((bx, i) => (
            <g key={i} transform={`translate(${bx}, 386)`}>
              <rect x={0} y={0} width={110} height={88} rx={3} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.8} />
              <rect x={16} y={24} width={78} height={36} fill="#f59e0b" stroke={OUTLINE} strokeWidth={1.8} />
            </g>
          ))}
        </g>

        {/* Wall Calendar & Doorway Frame */}
        <g transform="translate(1365, 245)">
          <rect x={0} y={0} width={96} height={124} rx={3} fill="#ffffff" stroke={OUTLINE} strokeWidth={3} />
          <rect x={0} y={0} width={96} height={34} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.8} />
          <line x1={12} y1={54} x2={84} y2={54} stroke="#94a3b8" strokeWidth={2} />
          <line x1={12} y1={74} x2={84} y2={74} stroke="#94a3b8" strokeWidth={2} />
          <line x1={12} y1={94} x2={84} y2={94} stroke="#94a3b8" strokeWidth={2} />
        </g>

        {/* Doorway frame on right (x=1515..1735) */}
        <rect x={1515} y={245} width={220} height={450} fill="none" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={1503} y={236} width={244} height={18} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />

        {/* Shopkeeper Chair behind counter (x=760, seatY=595) */}
        <g transform="translate(760, 695)">
          <rect x={-32} y={-165} width={64} height={70} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.2} />
          <rect x={-36} y={-100} width={72} height={14} rx={3} fill="#92400e" stroke={OUTLINE} strokeWidth={3} />
          <rect x={-30} y={-86} width={12} height={86} fill="#451a03" stroke={OUTLINE} strokeWidth={2.6} />
          <rect x={18} y={-86} width={12} height={86} fill="#451a03" stroke={OUTLINE} strokeWidth={2.6} />
        </g>

        {/* Guest Wooden Stool beside counter (x=1190, seatY=610) */}
        <g transform="translate(1190, 695)">
          <ellipse cx={0} cy={0} rx={36} ry={7} fill="rgba(2, 6, 23, 0.28)" />
          <rect x={-30} y={-85} width={60} height={12} rx={3} fill="#b45309" stroke={OUTLINE} strokeWidth={3} />
          <rect x={-24} y={-73} width={11} height={73} fill="#78350f" stroke={OUTLINE} strokeWidth={2.4} />
          <rect x={13} y={-73} width={11} height={73} fill="#78350f" stroke={OUTLINE} strokeWidth={2.4} />
        </g>
      </ParallaxLayer>
    </g>
  );
};

/**
 * Foreground shop counter desk (x=540..1140, y=555..695) wrapped in <ParallaxLayer depth={1.0}>.
 * Render AFTER Kader & Mahmud (who sits on the chair at x=760 behind the counter).
 */
export const ShopCounterForeground: React.FC = () => (
  <ParallaxLayer depth={1.0}>
    <g>
      <ellipse cx={840} cy={695} rx={315} ry={11} fill="rgba(2, 6, 23, 0.34)" />
      <rect x={540} y={555} width={600} height={140} rx={3} fill="#92400e" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      <rect x={530} y={548} width={620} height={18} rx={3} fill="#b45309" stroke={OUTLINE} strokeWidth={3.4} />
      <rect x={565} y={585} width={550} height={92} fill="#78350f" stroke={OUTLINE} strokeWidth={2.2} />
      {/* Ledger book (hishab khata) & water jug on counter */}
      <rect x={630} y={536} width={96} height={12} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.4} />
      <rect x={1020} y={504} width={34} height={44} rx={6} fill="#e0f2fe" fillOpacity={0.82} stroke={OUTLINE} strokeWidth={2.4} />
    </g>
  </ParallaxLayer>
);

export interface ShopCurtainForegroundProps {
  /** Which edge of the screen the red doorway curtain hangs from */
  side?: "left" | "right";
  /** 0 = closed curtain, 1 = parted to edge (default 0.18: covers doorway edge x≈1515..1980 for peeking) */
  openAmount?: number;
  blurPx?: number;
}

/**
 * Foreground red doorway curtain wrapped in <ParallaxLayer depth={1.35}>
 * for Rupa's Scene 4 eavesdropping POV. Render AFTER midground characters.
 */
export const ShopCurtainForeground: React.FC<ShopCurtainForegroundProps> = ({
  side = "left",
  openAmount = 0.18,
  blurPx = 1.6,
}) => {
  const frame = useCurrentFrame();
  const breeze = Math.sin(frame * 0.08) * 5;
  const clampedOpen = Math.max(0, Math.min(1, openAmount));
  // At openAmount=0.18 with side="right": left edge sits at x≈1519 covering doorway x=1515..1980
  const width = 500 - clampedOpen * 220;
  const startX = side === "left" ? -60 : 1980 - width;
  const innerEdgeX = side === "left" ? startX + width : startX;

  return (
    <ParallaxLayer depth={1.35} blurPx={blurPx}>
      <g>
        {/* Brass curtain rod at top */}
        <rect
          x={-120}
          y={24}
          width={2160}
          height={14}
          rx={7}
          fill="#d97706"
          stroke={OUTLINE}
          strokeWidth={3}
        />

        {/* Heavy pleated red doorway curtain */}
        <path
          d={
            side === "left"
              ? `M ${startX} 36 L ${innerEdgeX} 36 Q ${innerEdgeX - 16 + breeze} 520 ${innerEdgeX + breeze * 0.6} 1120 L ${startX} 1120 Z`
              : `M ${innerEdgeX} 36 L ${startX + width} 36 L ${startX + width} 1120 L ${innerEdgeX + breeze * 0.6} 1120 Q ${innerEdgeX - 16 + breeze} 520 ${innerEdgeX} 36 Z`
          }
          fill="#991b1b"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        {/* Vertical fabric pleats */}
        {[0.22, 0.48, 0.74].map((frac, idx) => {
          const px = startX + width * frac;
          return (
            <path
              key={idx}
              d={`M ${px} 42 Q ${px - 10 + breeze * 0.6} 520 ${px + breeze * 0.4} 1110`}
              fill="none"
              stroke={idx % 2 === 0 ? "#7f1d1d" : "#dc2626"}
              strokeWidth={18}
              opacity={0.55}
            />
          );
        })}

        {/* Brass rings */}
        {[0.12, 0.38, 0.64, 0.88].map((frac, idx) => (
          <circle
            key={idx}
            cx={startX + width * frac}
            cy={32}
            r={9}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={3.5}
          />
        ))}
      </g>
    </ParallaxLayer>
  );
};

// ===========================================================================
// 6. BACKDROP 5: PARLOR / BAITHAKKHANA (Scene 5)
// ===========================================================================

export interface ParlorBaithakkhanaBackdropProps {
  /** Toggle intact signed stamp paper vs torn shreds + spilled teacup */
  papersTorn?: boolean;
  timeOfDay?: "day" | "dusk";
}

export const ParlorBaithakkhanaBackdrop: React.FC<
  ParlorBaithakkhanaBackdropProps
> = ({ papersTorn = false, timeOfDay = "day" }) => {
  const wallFill = timeOfDay === "dusk" ? "#e2e8f0" : "#fefce8";
  const floorFill = timeOfDay === "dusk" ? "#64748b" : "#94a3b8";

  return (
    <g>
      {/* FAR PLANE (depth 0.35): Sunlight / trees seen through parlor window */}
      <ParallaxLayer depth={0.35}>
        <rect
          x={-460}
          y={-260}
          width={2840}
          height={1580}
          fill={timeOfDay === "dusk" ? "#fb923c" : "#bae6fd"}
        />
        <circle cx={340} cy={310} r={95} fill="#15803d" opacity={0.5} />
      </ParallaxLayer>

      {/* MIDGROUND PLANE (depth 1.0): Parlor walls, sofa, chair, tea table, clock */}
      <ParallaxLayer depth={1.0}>
        {/* Wall with window cutout */}
        <path
          d="M -180 -120 L 2100 -120 L 2100 695 L -180 695 Z M 220 185 L 220 445 L 455 445 L 455 185 Z"
          fill={wallFill}
          fillRule="evenodd"
        />
        <rect x={-180} y={660} width={2280} height={35} fill="#cbd5e1" />

        {/* Parlor floor */}
        <rect x={-180} y={695} width={2280} height={460} fill={floorFill} />
        <line x1={-180} y1={695} x2={2100} y2={695} stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        {/* Woven center parlor rug */}
        <polygon
          points="440,730 1480,730 1425,698 495,698"
          fill="#0f766e"
          stroke={OUTLINE}
          strokeWidth={2.6}
        />

        {/* Window frame + parted light curtains */}
        <rect x={215} y={180} width={245} height={270} fill="none" stroke="#78350f" strokeWidth={8} />
        <rect x={215} y={180} width={245} height={270} fill="none" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <line x1={338} y1={185} x2={338} y2={445} stroke={OUTLINE} strokeWidth={3.5} />
        <path d="M 218 184 L 270 184 Q 248 310 232 455 L 218 455 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.4} />
        <path d="M 405 184 L 457 184 L 457 455 L 442 455 Q 425 310 405 184 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.4} />

        {/* Framed Bangla calligraphy plaque */}
        <g transform="translate(560, 215)">
          <rect x={0} y={0} width={170} height={105} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3.4} />
          <rect x={12} y={12} width={146} height={81} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2} />
          <text
            x={85}
            y={60}
            textAnchor="middle"
            fontFamily={FONT_STACK}
            fontSize={22}
            fontWeight={700}
            fill="#14532d"
          >
            বিসমিল্লাহ
          </text>
        </g>

        {/* Wall Clock (x = 960, y = 195) */}
        <g transform="translate(960, 195)">
          <circle cx={0} cy={0} r={42} fill="#78350f" stroke={OUTLINE} strokeWidth={3.6} />
          <circle cx={0} cy={0} r={33} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.2} />
          <line x1={0} y1={0} x2={0} y2={-22} stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
          <line x1={0} y1={0} x2={16} y2={8} stroke={OUTLINE} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={0} cy={0} r={3} fill="#dc2626" />
        </g>

        {/* Wooden Sofa (x=460..920, seatY=595) */}
        <g>
          <ellipse cx={690} cy={695} rx={245} ry={12} fill="rgba(2, 6, 23, 0.34)" />
          {/* Backrest */}
          <rect x={475} y={480} width={430} height={115} rx={6} fill="#78350f" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={495} y={498} width={390} height={88} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={2.4} />
          {/* Cushions */}
          <rect x={495} y={572} width={190} height={36} rx={6} fill="#d97706" stroke={OUTLINE} strokeWidth={2.8} />
          <rect x={695} y={572} width={190} height={36} rx={6} fill="#d97706" stroke={OUTLINE} strokeWidth={2.8} />
          {/* Armrests & carved legs */}
          <rect x={460} y={548} width={32} height={147} rx={4} fill="#5c3a21" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={888} y={548} width={32} height={147} rx={4} fill="#5c3a21" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={492} y={608} width={396} height={34} fill="#78350f" stroke={OUTLINE} strokeWidth={3.2} />
        </g>

        {/* Right Wooden Armchair (x=1220..1440, seatY=595) */}
        <g>
          <ellipse cx={1330} cy={695} rx={118} ry={10} fill="rgba(2, 6, 23, 0.32)" />
          <rect x={1235} y={482} width={190} height={112} rx={6} fill="#78350f" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={1245} y={574} width={170} height={36} rx={6} fill="#d97706" stroke={OUTLINE} strokeWidth={2.8} />
          <rect x={1220} y={550} width={28} height={145} rx={4} fill="#5c3a21" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={1412} y={550} width={28} height={145} rx={4} fill="#5c3a21" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
          <rect x={1248} y={610} width={164} height={32} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
        </g>

        {/* Center Tea Table (x=940..1190, topY=610) */}
        <g>
          <ellipse cx={1065} cy={695} rx={136} ry={10} fill="rgba(2, 6, 23, 0.34)" />
          {/* Legs */}
          <rect x={958} y={624} width={16} height={71} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
          <rect x={1156} y={624} width={16} height={71} fill="#451a03" stroke={OUTLINE} strokeWidth={3} />
          {/* Tabletop (topY = 610) */}
          <rect x={940} y={610} width={250} height={18} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />

          {/* Teapot + 2 teacups */}
          <g transform="translate(1015, 610)">
            <ellipse cx={0} cy={-14} rx={16} ry={13} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2.4} />
            <path d="M 14 -16 Q 24 -22 22 -8" fill="none" stroke={OUTLINE} strokeWidth={2.4} />
            <path d="M -15 -14 L -24 -22" stroke={OUTLINE} strokeWidth={3.4} strokeLinecap="round" />
            <rect x={28} y={-13} width={13} height={13} rx={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
            {papersTorn ? (
              <rect
                x={46}
                y={-9}
                width={13}
                height={12}
                rx={2}
                fill="#f8fafc"
                stroke={OUTLINE}
                strokeWidth={2}
                transform="rotate(75 52 -3)"
              />
            ) : (
              <rect x={48} y={-13} width={13} height={13} rx={2} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
            )}
          </g>

          {/* Stamp paper intact vs torn paper shreds */}
          {!papersTorn ? (
            <g transform="translate(1118, 608)">
              <polygon
                points="-28,2 34,2 42,-8 -20,-8"
                fill="#fefce8"
                stroke={OUTLINE}
                strokeWidth={2.2}
              />
              <rect x={-16} y={-6} width={44} height={3} fill="#fbbf24" />
              {/* Pen resting on paper */}
              <line x1={18} y1={-4} x2={44} y2={-9} stroke="#0f172a" strokeWidth={3} strokeLinecap="round" />
            </g>
          ) : (
            <g>
              {/* Torn stamp paper shreds on table & floor */}
              <polygon points="1095,609 1118,608 1122,601 1100,602" fill="#fefce8" stroke={OUTLINE} strokeWidth={1.8} />
              <polygon points="1132,610 1158,608 1152,602 1136,603" fill="#fefce8" stroke={OUTLINE} strokeWidth={1.8} />
              <polygon points="1032,692 1058,688 1064,696 1036,698" fill="#fefce8" stroke={OUTLINE} strokeWidth={1.8} />
              <polygon points="1096,690 1122,694 1114,701 1090,697" fill="#fefce8" stroke={OUTLINE} strokeWidth={1.8} />
              <polygon points="1142,684 1166,689 1158,696 1138,691" fill="#fde68a" stroke={OUTLINE} strokeWidth={1.8} />
            </g>
          )}
        </g>
      </ParallaxLayer>
    </g>
  );
};
