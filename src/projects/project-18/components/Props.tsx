import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CARTOON_SPRINGS } from "../../../lib/cartoonMotion";

const OUTLINE = "#0f172a";
const MAJOR_STROKE = 4.0;
const DETAIL_STROKE = 2.4;
const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

// ===========================================================================
// 1. BRASS BICYCLE BELL (Hero Motif — 1996 polished / 2025-26 rusty / 2026 restored)
// ===========================================================================

export interface BrassBicycleBellProps {
  x?: number;
  y?: number;
  scale?: number;
  condition?: "polished" | "rusty" | "restored";
  /** Frame at which bell starts ringing to animate lever kick + sound waves */
  bellRingFrame?: number;
  ringDurationFrames?: number;
  wetDrops?: boolean;
  onDashboard?: boolean;
}

export const BrassBicycleBell: React.FC<BrassBicycleBellProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  condition = "polished",
  bellRingFrame,
  ringDurationFrames = 36,
  wetDrops = false,
  onDashboard = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = bellRingFrame !== undefined ? frame - bellRingFrame : -1;
  const isRinging = rel >= 0 && rel <= ringDurationFrames;
  const vibX = isRinging ? Math.sin(rel * 2.8) * 2.4 * (1 - rel / ringDurationFrames) : 0;
  const vibY = isRinging ? Math.cos(rel * 3.4) * 1.3 * (1 - rel / ringDurationFrames) : 0;
  const leverKick = isRinging
    ? Math.sin(
        spring({ frame: rel % 14, fps, config: CARTOON_SPRINGS.snappy }) * Math.PI
      ) * 26
    : 0;

  const isRusty = condition === "rusty";
  const domeBase = isRusty ? "#92400e" : condition === "restored" ? "#facc15" : "#fbbf24";
  const domeShade = isRusty ? "#451a03" : "#b45309";
  const domeHi = isRusty ? "#b45309" : "#fef08a";

  return (
    <g transform={`translate(${x + vibX}, ${y + vibY}) scale(${scale})`}>
      {/* Contact shadow */}
      <ellipse
        cx={0}
        cy={26}
        rx={onDashboard ? 42 : 34}
        ry={9}
        fill="rgba(2, 6, 23, 0.36)"
      />

      {/* Handlebar clamp / base collar */}
      {!onDashboard ? (
        <g>
          <rect
            x={-16}
            y={12}
            width={32}
            height={14}
            rx={4}
            fill="#475569"
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <circle cx={-8} cy={19} r={2.4} fill="#94a3b8" stroke={OUTLINE} strokeWidth={1.4} />
          <circle cx={8} cy={19} r={2.4} fill="#94a3b8" stroke={OUTLINE} strokeWidth={1.4} />
        </g>
      ) : (
        <rect
          x={-28}
          y={16}
          width={56}
          height={9}
          rx={4}
          fill="#334155"
          stroke={OUTLINE}
          strokeWidth={3}
        />
      )}

      {/* Lower brass cup */}
      <path
        d="M -32 8 L 32 8 L 28 16 L -28 16 Z"
        fill={domeShade}
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />

      {/* Thumb striker lever */}
      <g transform={`translate(-28, 10) rotate(${leverKick})`}>
        <path
          d="M 0 0 L -20 -4 L -24 2 L -4 6 Z"
          fill="#cbd5e1"
          stroke={OUTLINE}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        <circle cx={-21} cy={-1} r={5} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.4} />
      </g>

      {/* Main brass dome */}
      <path
        d="M -34 8 C -36 -26, 36 -26, 34 8 Z"
        fill={domeBase}
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
        strokeLinejoin="round"
      />
      {/* Cel-shade lower/left crescent */}
      <path
        d="M -32 7 C -33 -12, -16 -22, -2 -22 C -15 -14, -18 -2, -14 7 Z"
        fill={domeShade}
        opacity={0.45}
      />

      {/* Specular shine (dull if rusty, crisp gleam if polished/restored) */}
      <path
        d="M 6 -16 Q 19 -14 24 -2"
        fill="none"
        stroke={domeHi}
        strokeWidth={isRusty ? 2.8 : 4.6}
        strokeLinecap="round"
        opacity={isRusty ? 0.35 : 0.88}
      />
      {!isRusty && (
        <circle cx={14} cy={-14} r={2.8} fill="#ffffff" opacity={0.9} />
      )}

      {/* Rust patches & pitting when aged */}
      {isRusty && (
        <g opacity={0.78}>
          <ellipse cx={-12} cy={-5} rx={7} ry={4} fill="#451a03" />
          <ellipse cx={16} cy={1} rx={5.5} ry={3} fill="#78350f" />
          <circle cx={2} cy={-10} r={3.2} fill="#78350f" />
          <path d="M -22 3 Q -15 -1 -9 4" fill="none" stroke="#451a03" strokeWidth={2.2} />
        </g>
      )}

      {/* Top center nut */}
      <ellipse cx={0} cy={-17} rx={6.5} ry={3.2} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.4} />
      <circle cx={0} cy={-18.5} r={2.2} fill="#64748b" />

      {/* Raindrops for 1998 monsoon close-up */}
      {wetDrops && (
        <g>
          {[
            [-14, -10],
            [6, -4],
            [20, -8],
            [-4, 2],
          ].map(([dx, dy], i) => (
            <g key={i} transform={`translate(${dx}, ${dy})`}>
              <path
                d="M 0 -4 C 2.5 0, 3 4, 0 5.5 C -3 4, -2.5 0, 0 -4 Z"
                fill="#bae6fd"
                stroke="#0284c7"
                strokeWidth={1.2}
              />
            </g>
          ))}
        </g>
      )}

      {/* Concentric comic sound waves when ringing */}
      {isRinging && (
        <g pointerEvents="none">
          {[0, 1].map((waveIdx) => {
            const wRel = (rel - waveIdx * 6 + 36) % 24;
            const op = interpolate(wRel, [0, 6, 23], [0, 0.92, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const rad = 42 + wRel * 2.1;
            return (
              <g key={waveIdx} opacity={op}>
                <path
                  d={`M ${-rad * 0.72} ${-rad * 0.55} Q ${-rad} ${-rad * 0.15} ${-rad * 0.78} ${rad * 0.25}`}
                  fill="none"
                  stroke="#fef08a"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${rad * 0.72} ${-rad * 0.55} Q ${rad} ${-rad * 0.15} ${rad * 0.78} ${rad * 0.25}`}
                  fill="none"
                  stroke="#fef08a"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 2. PHOENIX BICYCLE (Iconic 1990s Black Steel Roadster)
// ===========================================================================

export interface PhoenixBicycleProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: "left" | "right";
  flipX?: boolean;
  condition?: "polished" | "rusty" | "restored";
  wheelSpinDeg?: number;
  bellRingFrame?: number;
  showChildCrossbarSeat?: boolean;
  showCobwebs?: boolean;
  hasCarrierBag?: boolean;
  missingBell?: boolean;
  showShadow?: boolean;
}

export const PhoenixBicycle: React.FC<PhoenixBicycleProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  flipX,
  condition = "polished",
  wheelSpinDeg = 0,
  bellRingFrame,
  showChildCrossbarSeat = true,
  showCobwebs = false,
  hasCarrierBag = false,
  missingBell = false,
  showShadow = true,
}) => {
  const sx = (flipX ?? facing === "left") ? -scale : scale;
  const isRusty = condition === "rusty";
  const isRestored = condition === "restored";

  const frameColor = isRusty ? "#334155" : "#18181b";
  const frameHi = isRusty ? "#64748b" : isRestored ? "#64748b" : "#475569";
  const chrome = isRusty ? "#94a3b8" : "#e2e8f0";
  const seatLeather = isRusty ? "#451a03" : "#78350f";

  const wheelRadius = 56;
  const rearX = -88;
  const frontX = 88;
  const wheelY = -56;

  const renderWheel = (cx: number) => (
    <g transform={`translate(${cx}, ${wheelY})`}>
      {/* Outer rubber tire */}
      <circle
        cx={0}
        cy={0}
        r={wheelRadius}
        fill="none"
        stroke="#09090b"
        strokeWidth={11}
      />
      <circle
        cx={0}
        cy={0}
        r={wheelRadius}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={2.5}
      />
      {/* Chrome rim */}
      <circle
        cx={0}
        cy={0}
        r={wheelRadius - 6}
        fill="none"
        stroke={chrome}
        strokeWidth={4.5}
      />
      <circle
        cx={0}
        cy={0}
        r={wheelRadius - 8.5}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={1.6}
      />
      {/* Rotating spokes */}
      <g transform={`rotate(${wheelSpinDeg})`}>
        {Array.from({ length: 10 }, (_, i) => i * 36).map((deg) => (
          <line
            key={deg}
            x1={0}
            y1={0}
            x2={Math.cos((deg * Math.PI) / 180) * (wheelRadius - 7)}
            y2={Math.sin((deg * Math.PI) / 180) * (wheelRadius - 7)}
            stroke={isRusty ? "#64748b" : "#cbd5e1"}
            strokeWidth={1.8}
          />
        ))}
      </g>
      {/* Hub */}
      <circle cx={0} cy={0} r={7} fill={chrome} stroke={OUTLINE} strokeWidth={2.4} />
      <circle cx={0} cy={0} r={2.5} fill="#334155" />
    </g>
  );

  return (
    <g transform={`translate(${x}, ${y}) scale(${sx}, ${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={2} rx={142} ry={12} fill="rgba(2, 6, 23, 0.34)" />
      )}

      {/* Rear & Front Wheels */}
      {renderWheel(rearX)}
      {renderWheel(frontX)}

      {/* Fenders / Mudguards */}
      <path
        d={`M ${rearX - 52} ${wheelY - 26} A 62 62 0 0 1 ${rearX + 52} ${wheelY - 26}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <path
        d={`M ${rearX - 52} ${wheelY - 26} A 62 62 0 0 1 ${rearX + 52} ${wheelY - 26}`}
        fill="none"
        stroke={frameColor}
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d={`M ${frontX - 52} ${wheelY - 26} A 62 62 0 0 1 ${frontX + 52} ${wheelY - 26}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <path
        d={`M ${frontX - 52} ${wheelY - 26} A 62 62 0 0 1 ${frontX + 52} ${wheelY - 26}`}
        fill="none"
        stroke={frameColor}
        strokeWidth={6}
        strokeLinecap="round"
      />

      {/* Rear Luggage Carrier Rack */}
      <path
        d={`M ${rearX - 42} -124 L -32 -124 L -24 -138 M ${rearX - 28} -124 L ${rearX} ${wheelY}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={7.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${rearX - 42} -124 L -32 -124 L -24 -138 M ${rearX - 28} -124 L ${rearX} ${wheelY}`}
        fill="none"
        stroke={frameColor}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Optional cloth bag strapped on rear rack */}
      {hasCarrierBag && (
        <g transform="translate(-85, -138)">
          <rect
            x={-22}
            y={-22}
            width={44}
            height={24}
            rx={5}
            fill="#92400e"
            stroke={OUTLINE}
            strokeWidth={3}
          />
          <line x1={-8} y1={-22} x2={-8} y2={2} stroke="#fbbf24" strokeWidth={2.5} />
          <line x1={8} y1={-22} x2={8} y2={2} stroke="#fbbf24" strokeWidth={2.5} />
        </g>
      )}

      {/* Diamond Steel Roadster Frame (double top tube feel) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* Outline underpass */}
        <path
          d={`M ${rearX} ${wheelY} L -6 -58 L -34 -146 L 56 -146 L -6 -58 M 50 -162 L ${frontX} ${wheelY}`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={12.5}
        />
        <path
          d={`M ${rearX} ${wheelY} L -30 -138`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={10.5}
        />
        {/* Inner frame paint */}
        <path
          d={`M ${rearX} ${wheelY} L -6 -58 L -34 -146 L 56 -146 L -6 -58 M 50 -162 L ${frontX} ${wheelY}`}
          fill="none"
          stroke={frameColor}
          strokeWidth={7.2}
        />
        <path
          d={`M ${rearX} ${wheelY} L -30 -138`}
          fill="none"
          stroke={frameColor}
          strokeWidth={5.5}
        />
        {/* Subtle gold Phoenix pinstripe on top bar */}
        <line
          x1={-22}
          y1={-146}
          x2={46}
          y2={-146}
          stroke={isRusty ? "#92400e" : "#facc15"}
          strokeWidth={2}
        />
        <line x1={-4} y1={-149} x2={44} y2={-149} stroke={frameHi} strokeWidth={1.6} opacity={0.55} />
      </g>

      {/* Chain Guard & Pedal Crank */}
      <path
        d={`M ${rearX} -62 L -8 -70 C 8 -70, 12 -46, -8 -46 L ${rearX} -52 Z`}
        fill={frameColor}
        stroke={OUTLINE}
        strokeWidth={3}
      />
      <circle cx={-6} cy={-58} r={14} fill={chrome} stroke={OUTLINE} strokeWidth={3} />
      <g transform={`translate(-6, -58) rotate(${wheelSpinDeg * 0.7})`}>
        <line x1={0} y1={0} x2={0} y2={24} stroke={chrome} strokeWidth={5} strokeLinecap="round" />
        <rect x={-9} y={21} width={18} height={7} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
      </g>

      {/* Child crossbar cushion seat (1996 & 1998 scenes) */}
      {showChildCrossbarSeat && (
        <g transform="translate(14, -148)">
          <rect
            x={-22}
            y={-12}
            width={44}
            height={14}
            rx={6}
            fill="#b91c1c"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          <line x1={-10} y1={-12} x2={-10} y2={2} stroke="#fef08a" strokeWidth={2} opacity={0.7} />
          <line x1={10} y1={-12} x2={10} y2={2} stroke="#fef08a" strokeWidth={2} opacity={0.7} />
        </g>
      )}

      {/* Rear Brooks-style Leather Saddle */}
      <g transform="translate(-34, -158)">
        <line x1={0} y1={0} x2={0} y2={14} stroke={chrome} strokeWidth={6} />
        <path
          d="M -22 -4 C -24 -12, -10 -12, 4 -8 L 20 -5 C 24 -3, 22 2, 14 2 L -16 3 C -21 3, -22 0, -22 -4 Z"
          fill={seatLeather}
          stroke={OUTLINE}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
      </g>

      {/* Handlebar Stem, Curved Upright Bars, Grips & Dynamo Headlamp */}
      <g transform="translate(50, -162)">
        <line x1={0} y1={0} x2={-4} y2={-28} stroke={chrome} strokeWidth={7} strokeLinecap="round" />
        <path
          d="M -4 -28 Q 10 -34 26 -24 L 30 -16"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d="M -4 -28 Q 10 -34 26 -24 L 30 -16"
          fill="none"
          stroke={chrome}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
        {/* Leather/rubber hand grip */}
        <path
          d="M 16 -28 L 28 -22"
          stroke="#1e293b"
          strokeWidth={9}
          strokeLinecap="round"
        />
        {/* Front Dynamo Headlamp */}
        <path
          d="M 10 -8 L 24 -12 L 24 2 L 10 -2 Z"
          fill={chrome}
          stroke={OUTLINE}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <ellipse cx={25} cy={-5} rx={3.5} ry={7} fill="#fef08a" stroke={OUTLINE} strokeWidth={2} />

        {/* Brass Bicycle Bell mounted on handlebar */}
        {!missingBell && (
          <BrassBicycleBell
            x={4}
            y={-34}
            scale={0.34}
            condition={condition}
            bellRingFrame={bellRingFrame}
          />
        )}
      </g>

      {/* Rust patches on aged bicycle frame */}
      {isRusty && (
        <g opacity={0.75}>
          <circle cx={14} cy={-146} r={5} fill="#92400e" />
          <circle cx={-12} cy={-105} r={4.5} fill="#78350f" />
          <circle cx={68} cy={-110} r={4} fill="#92400e" />
        </g>
      )}

      {/* Cobwebs under stairwell (Scene 4 montage) */}
      {showCobwebs && (
        <g stroke="#e2e8f0" strokeWidth={1.6} opacity={0.68} fill="none">
          <path d="M -32 -146 Q -6 -108 42 -144" />
          <path d="M -28 -126 Q -2 -96 28 -124" />
          <path d="M -20 -106 Q -2 -82 14 -106" />
          <line x1={-32} y1={-146} x2={-6} y2={-64} />
          <line x1={42} y1={-144} x2={-6} y2={-64} />
          <line x1={4} y1={-146} x2={-6} y2={-64} />
        </g>
      )}
    </g>
  );
};

// ===========================================================================
// 3. INTIMATE MEMORY PROPS (Watch, Khata, Diary, Stove, Tiffin, Lantern, Phone, Trunk)
// ===========================================================================

export const OmegaWatchProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  openBox?: boolean;
}> = ({ x = 0, y = 0, scale = 1, openBox = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {openBox && (
      <g>
        <rect
          x={-48}
          y={-36}
          width={96}
          height={72}
          rx={8}
          fill="#7f1d1d"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        <rect x={-38} y={-26} width={76} height={52} rx={5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2} />
      </g>
    )}
    {/* Brown leather strap */}
    <rect x={-12} y={-52} width={24} height={104} rx={4} fill="#78350f" stroke={OUTLINE} strokeWidth={3} />
    <line x1={-6} y1={-46} x2={-6} y2={46} stroke="#451a03" strokeWidth={1.6} strokeDasharray="4 4" />
    <line x1={6} y1={-46} x2={6} y2={46} stroke="#451a03" strokeWidth={1.6} strokeDasharray="4 4" />
    {/* Gold bezel */}
    <circle cx={0} cy={0} r={24} fill="#fbbf24" stroke={OUTLINE} strokeWidth={3.4} />
    <circle cx={0} cy={0} r={19} fill="#fefce8" stroke={OUTLINE} strokeWidth={2} />
    {/* Hour markers & hands */}
    {[0, 90, 180, 270].map((a) => (
      <line
        key={a}
        x1={Math.cos((a * Math.PI) / 180) * 13}
        y1={Math.sin((a * Math.PI) / 180) * 13}
        x2={Math.cos((a * Math.PI) / 180) * 16.5}
        y2={Math.sin((a * Math.PI) / 180) * 16.5}
        stroke={OUTLINE}
        strokeWidth={2}
      />
    ))}
    <line x1={0} y1={0} x2={0} y2={-11} stroke={OUTLINE} strokeWidth={2.6} strokeLinecap="round" />
    <line x1={0} y1={0} x2={9} y2={4} stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />
    <circle cx={0} cy={0} r={2.2} fill="#b91c1c" />
    {/* Crown */}
    <rect x={23} y={-4} width={5} height={8} rx={1.5} fill="#f59e0b" stroke={OUTLINE} strokeWidth={2} />
  </g>
);

export const BanglaKhataProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  wrapped?: boolean;
}> = ({ x = 0, y = 0, scale = 1, wrapped = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Hardbound 200-page notebook */}
    <rect
      x={-28}
      y={-36}
      width={56}
      height={72}
      rx={4}
      fill={wrapped ? "#d97706" : "#1d4ed8"}
      stroke={OUTLINE}
      strokeWidth={3.2}
    />
    {/* Spine */}
    <rect
      x={-28}
      y={-36}
      width={11}
      height={72}
      rx={2}
      fill={wrapped ? "#92400e" : "#1e3a8a"}
      stroke={OUTLINE}
      strokeWidth={2.6}
    />
    {/* White page edges */}
    <rect x={-16} y={32} width={42} height={5} fill="#fefce8" stroke={OUTLINE} strokeWidth={1.6} />
    {!wrapped ? (
      <>
        <rect x={-10} y={-22} width={30} height={18} rx={2} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.8} />
        <text
          x={5}
          y={-9}
          textAnchor="middle"
          fontFamily={FONT_STACK}
          fontSize={11}
          fontWeight={700}
          fill={OUTLINE}
        >
          বাংলা
        </text>
      </>
    ) : (
      <path d="M -28 0 L 28 0 M 0 -36 L 0 36" stroke="#78350f" strokeWidth={2.4} strokeDasharray="5 3" />
    )}
  </g>
);

export const Diary2008Prop: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  open?: boolean;
  tearDropFrame?: number;
}> = ({ x = 0, y = 0, scale = 1, open = true, tearDropFrame }) => {
  const frame = useCurrentFrame();
  const tearRel = tearDropFrame !== undefined ? Math.max(0, frame - tearDropFrame) : -1;
  const rippleR = tearRel >= 0 ? Math.min(26, 4 + tearRel * 0.9) : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {!open ? (
        <g>
          <rect x={-32} y={-44} width={64} height={88} rx={5} fill="#7f1d1d" stroke={OUTLINE} strokeWidth={3.4} />
          <rect x={-32} y={-44} width={12} height={88} rx={2} fill="#450a0a" stroke={OUTLINE} strokeWidth={2.6} />
          <rect x={-10} y={-22} width={32} height={16} rx={2} fill="#fef3c7" stroke={OUTLINE} strokeWidth={1.8} />
          <text x={6} y={-10} textAnchor="middle" fontFamily={FONT_STACK} fontSize={11} fontWeight={700} fill={OUTLINE}>
            ২০০৮
          </text>
        </g>
      ) : (
        <g>
          {/* Open diary cover & yellowed pages */}
          <rect x={-118} y={-76} width={236} height={152} rx={6} fill="#7f1d1d" stroke={OUTLINE} strokeWidth={3.8} />
          <path
            d="M -110 -68 L 0 -64 L 0 68 L -110 64 Z"
            fill="#fef3c7"
            stroke={OUTLINE}
            strokeWidth={2.6}
          />
          <path
            d="M 0 -64 L 110 -68 L 110 64 L 0 68 Z"
            fill="#fde68a"
            stroke={OUTLINE}
            strokeWidth={2.6}
          />
          {/* Ruled lines */}
          {[-42, -24, -6, 12, 30, 48].map((ly) => (
            <g key={ly} stroke="#cbd5e1" strokeWidth={1.5}>
              <line x1={-98} y1={ly} x2={-12} y2={ly} />
              <line x1={12} y1={ly} x2={98} y2={ly} />
            </g>
          ))}
          {/* Handwritten Bangla entry */}
          <text x={-96} y={-46} fontFamily={FONT_STACK} fontSize={14} fontWeight={700} fill="#1e3a8a">
            ১২ মে, ২০০৮
          </text>
          <text x={-96} y={-26} fontFamily={FONT_STACK} fontSize={11.5} fill="#334155">
            অয়নের সেমিস্টার ফি
          </text>
          <text x={-96} y={-8} fontFamily={FONT_STACK} fontSize={11.5} fill="#334155">
            সত্তর হাজার টাকা...
          </text>
          <text x={14} y={-26} fontFamily={FONT_STACK} fontSize={11.5} fill="#334155">
            শেষ ধানের জমিটুকু
          </text>
          <text x={14} y={-8} fontFamily={FONT_STACK} fontSize={11.5} fill="#334155">
            রেজিস্ট্রি করে দিলাম।
          </text>

          {/* Animated tear stain spreading on page */}
          {tearRel >= 0 && (
            <g transform="translate(52, 22)">
              <circle
                cx={0}
                cy={0}
                r={rippleR}
                fill="#7dd3fc"
                opacity={0.36}
                stroke="#0284c7"
                strokeWidth={1.4}
              />
              <circle cx={0} cy={0} r={4} fill="#38bdf8" opacity={0.75} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

export const KeroseneStoveProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  lit?: boolean;
  hasTawa?: boolean;
}> = ({ x = 0, y = 0, scale = 1, lit = true, hasTawa = true }) => {
  const frame = useCurrentFrame();
  const flicker = lit ? Math.sin(frame * 0.45) * 1.8 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={2} rx={36} ry={7} fill="rgba(2, 6, 23, 0.3)" />
      {/* Brass tank */}
      <ellipse cx={0} cy={-14} rx={30} ry={13} fill="#d97706" stroke={OUTLINE} strokeWidth={3.2} />
      <rect x={-30} y={-14} width={60} height={14} fill="#b45309" stroke={OUTLINE} strokeWidth={3.2} />
      <ellipse cx={0} cy={0} rx={30} ry={8} fill="#92400e" stroke={OUTLINE} strokeWidth={3} />
      {/* Pump handle on right */}
      <line x1={26} y1={-12} x2={44} y2={-18} stroke="#cbd5e1" strokeWidth={4.5} strokeLinecap="round" />
      <rect x={41} y={-23} width={8} height={11} rx={2} fill="#78350f" stroke={OUTLINE} strokeWidth={2} />
      {/* Tripod stand legs */}
      <line x1={-22} y1={-24} x2={-24} y2={-48} stroke="#334155" strokeWidth={4.5} strokeLinecap="round" />
      <line x1={22} y1={-24} x2={24} y2={-48} stroke="#334155" strokeWidth={4.5} strokeLinecap="round" />
      <line x1={0} y1={-26} x2={0} y2={-48} stroke="#334155" strokeWidth={4.5} strokeLinecap="round" />
      <ellipse cx={0} cy={-48} rx={26} ry={5} fill="none" stroke={OUTLINE} strokeWidth={3.4} />
      {/* Blue-orange kerosene flame */}
      {lit && (
        <g transform={`translate(0, -34)`}>
          <path
            d={`M -11 0 Q 0 ${-18 - flicker} 11 0 Z`}
            fill="#38bdf8"
            opacity={0.9}
          />
          <path
            d={`M -6 0 Q 0 ${-11 - flicker * 0.6} 6 0 Z`}
            fill="#fb923c"
          />
        </g>
      )}
      {/* Flat iron tawa & roti */}
      {hasTawa && (
        <g transform="translate(0, -52)">
          <ellipse cx={0} cy={0} rx={28} ry={5} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.6} />
          <line x1={26} y1={0} x2={46} y2={-4} stroke="#1e293b" strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={-2} cy={-2} rx={16} ry={3.2} fill="#fde68a" stroke="#b45309" strokeWidth={1.6} />
        </g>
      )}
    </g>
  );
};

export const TiffinCarrierProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
}> = ({ x = 0, y = 0, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path
      d="M -13 2 L -13 -32 Q 0 -42 13 -32 L 13 2"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={3}
      strokeLinecap="round"
    />
    {[0, -11, -22].map((dy, i) => (
      <rect
        key={i}
        x={-12}
        y={dy - 9}
        width={24}
        height={11}
        rx={2.5}
        fill={i % 2 === 0 ? "#cbd5e1" : "#e2e8f0"}
        stroke={OUTLINE}
        strokeWidth={2.4}
      />
    ))}
    <ellipse cx={0} cy={-31} rx={12} ry={3} fill="#f8fafc" stroke={OUTLINE} strokeWidth={2} />
  </g>
);

export const HurricaneLanternProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  lit?: boolean;
}> = ({ x = 0, y = 0, scale = 1, lit = true }) => {
  const frame = useCurrentFrame();
  const pulse = lit ? 0.9 + Math.sin(frame * 0.25) * 0.1 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {lit && (
        <circle cx={0} cy={-24} r={54} fill="#fbbf24" opacity={0.2 * pulse} />
      )}
      <ellipse cx={0} cy={2} rx={18} ry={4.5} fill="rgba(2, 6, 23, 0.3)" />
      {/* Oil base */}
      <ellipse cx={0} cy={-4} rx={15} ry={6} fill="#991b1b" stroke={OUTLINE} strokeWidth={2.8} />
      {/* Wire guard & bail handle */}
      <path
        d="M -13 -6 Q -18 -26 -11 -44 L 11 -44 Q 18 -26 13 -6"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={2.4}
      />
      <path d="M -9 -48 Q 0 -64 9 -48" fill="none" stroke={OUTLINE} strokeWidth={2.8} />
      {/* Glass globe */}
      <path
        d="M -11 -8 C -15 -22, -12 -36, -8 -41 L 8 -41 C 12 -36, 15 -22, 11 -8 Z"
        fill={lit ? "#fef08a" : "#cbd5e1"}
        fillOpacity={lit ? 0.72 : 0.45}
        stroke={OUTLINE}
        strokeWidth={2.6}
      />
      {lit && (
        <path
          d="M -3 -12 Q 0 -27 3 -12 Z"
          fill="#f97316"
        />
      )}
      {/* Cap */}
      <path d="M -12 -41 L 12 -41 L 8 -49 L -8 -49 Z" fill="#b91c1c" stroke={OUTLINE} strokeWidth={2.6} />
    </g>
  );
};

export const RotaryPhoneProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  ringing?: boolean;
  offHook?: boolean;
}> = ({ x = 0, y = 0, scale = 1, ringing = false, offHook = false }) => {
  const frame = useCurrentFrame();
  const vib = ringing && !offHook ? Math.sin(frame * 2.4) * 2.2 : 0;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Phone base */}
      <path
        d="M -26 6 L -20 -18 L 20 -18 L 26 6 Z"
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      {/* Rotary dial */}
      <circle cx={0} cy={-5} r={10.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.2} />
      <circle cx={0} cy={-5} r={4} fill="#f8fafc" stroke={OUTLINE} strokeWidth={1.6} />
      {/* Cradle plungers when off-hook vs handset resting on cradle */}
      {offHook ? (
        <g>
          <rect x={-16} y={-23} width={5} height={6} rx={1} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.6} />
          <rect x={11} y={-23} width={5} height={6} rx={1} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={1.6} />
          <path
            d="M -22 -4 Q -36 4 -28 14 Q -20 20 -34 26"
            fill="none"
            stroke="#0f172a"
            strokeWidth={2.6}
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g transform={`translate(${vib}, ${ringing ? -Math.abs(vib) * 0.8 : 0})`}>
          <path
            d="M -28 -22 Q 0 -30 28 -22 L 24 -14 Q 0 -20 -24 -14 Z"
            fill="#0f172a"
            stroke={OUTLINE}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
        </g>
      )}
    </g>
  );
};

export const SteelTrunkProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  open?: boolean;
}> = ({ x = 0, y = 0, scale = 1, open = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={3} rx={94} ry={11} fill="rgba(2, 6, 23, 0.34)" />
    {open && (
      <g transform="translate(0, -64) rotate(-14)">
        <rect x={-82} y={-34} width={164} height={34} rx={4} fill="#475569" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
        <rect x={-74} y={-26} width={148} height={18} fill="#334155" />
      </g>
    )}
    {/* Trunk body */}
    <rect x={-84} y={-64} width={168} height={64} rx={5} fill="#64748b" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
    {/* Ribbing & corner brackets */}
    <line x1={-84} y1={-40} x2={84} y2={-40} stroke={OUTLINE} strokeWidth={2.4} opacity={0.55} />
    <line x1={-84} y1={-18} x2={84} y2={-18} stroke={OUTLINE} strokeWidth={2.4} opacity={0.55} />
    <rect x={-84} y={-64} width={16} height={16} fill="#334155" stroke={OUTLINE} strokeWidth={2.4} />
    <rect x={68} y={-64} width={16} height={16} fill="#334155" stroke={OUTLINE} strokeWidth={2.4} />
    {/* Center brass hasp */}
    <rect x={-10} y={-68} width={20} height={18} rx={3} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.6} />
    {!open && (
      <rect x={-88} y={-76} width={176} height={14} rx={4} fill="#475569" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
    )}
  </g>
);

export const OilCanProp: React.FC<{ x?: number; y?: number; scale?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path d="M -10 4 L -8 -12 L 8 -12 L 10 4 Z" fill="#d97706" stroke={OUTLINE} strokeWidth={2.6} />
    <path d="M 4 -12 L 22 -24" stroke="#b45309" strokeWidth={3.5} strokeLinecap="round" />
    <path d="M -10 -10 Q -18 -6 -10 0" fill="none" stroke={OUTLINE} strokeWidth={2.8} />
  </g>
);

// ===========================================================================
// 4. VEHICLES: 1998 SILVER PAJERO SUV & 2026 WHITE LUXURY SEDAN
// ===========================================================================

export interface SilverPajeroPropProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: "left" | "right";
  /** 0 = closed tinted glass, 1 = rear/passenger window rolled down showing Rahat */
  windowOpen?: number;
  showShadow?: boolean;
}

export const SilverPajeroProp: React.FC<SilverPajeroPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "left",
  windowOpen = 0.85,
  showShadow = true,
}) => {
  const sx = facing === "right" ? -scale : scale;
  const glassDrop = Math.max(0, Math.min(1, windowOpen)) * 42;

  return (
    <g transform={`translate(${x}, ${y}) scale(${sx}, ${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={4} rx={245} ry={20} fill="rgba(2, 6, 23, 0.42)" />
      )}
      {/* Spare wheel mounted on back */}
      <rect x={212} y={-136} width={28} height={82} rx={8} fill="#1e293b" stroke={OUTLINE} strokeWidth={MAJOR_STROKE} />
      {/* Boxy 1990s Pajero SUV Body */}
      <path
        d="M -225 -68 L -215 -118 L -145 -126 L -95 -194 L 185 -194 L 218 -118 L 222 -42 L -225 -42 Z"
        fill="#cbd5e1"
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
        strokeLinejoin="round"
      />
      {/* Two-tone lower cladding */}
      <path
        d="M -225 -68 L 222 -68 L 222 -42 L -225 -42 Z"
        fill="#475569"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      {/* Front headlight & chrome grille */}
      <rect x={-225} y={-106} width={22} height={24} rx={4} fill="#fef08a" stroke={OUTLINE} strokeWidth={2.8} />
      {/* Dark interior recess behind rolled-down rear window */}
      <rect x={-78} y={-180} width={96} height={58} rx={4} fill="#0f172a" stroke={OUTLINE} strokeWidth={3} />
      {/* Tinted power window pane (slides down) */}
      <rect
        x={-76}
        y={-178 + glassDrop}
        width={92}
        height={Math.max(8, 54 - glassDrop)}
        rx={2}
        fill="#334155"
        opacity={0.78}
      />
      {/* Rear quarter window */}
      <rect x={34} y={-180} width={132} height={58} rx={4} fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />
      {/* Wheels */}
      {[-145, 132].map((wx) => (
        <g key={wx} transform={`translate(${wx}, -40)`}>
          <circle cx={0} cy={0} r={40} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.6} />
          <circle cx={0} cy={0} r={22} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.6} />
          <circle cx={0} cy={0} r={8} fill="#64748b" stroke={OUTLINE} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
};

export interface WhiteSedanPropProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: "left" | "right";
  variant?: "exterior" | "interiorDashboard";
  doorOpen?: boolean;
  wiperPhase?: number;
  bellOnDash?: boolean;
  bellCondition?: "rusty" | "polished";
  bellRingFrame?: number;
  showShadow?: boolean;
}

export const WhiteSedanProp: React.FC<WhiteSedanPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  variant = "exterior",
  doorOpen = false,
  wiperPhase = 0,
  bellOnDash = true,
  bellCondition = "rusty",
  bellRingFrame,
  showShadow = true,
}) => {
  if (variant === "interiorDashboard") {
    const wiperAngle = Math.sin(wiperPhase) * 34 - 16;
    return (
      <g>
        {/* Windshield wipers sweeping rain */}
        <g transform="translate(520, 650) rotate(0)">
          <line
            x1={0}
            y1={0}
            x2={Math.sin((wiperAngle * Math.PI) / 180) * 340}
            y2={-Math.cos((wiperAngle * Math.PI) / 180) * 340}
            stroke="#0f172a"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>
        <g transform="translate(1320, 650)">
          <line
            x1={0}
            y1={0}
            x2={Math.sin((wiperAngle * Math.PI) / 180) * 340}
            y2={-Math.cos((wiperAngle * Math.PI) / 180) * 340}
            stroke="#0f172a"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>

        {/* Windshield A-pillars & roof header */}
        <path
          d="M -40 -20 L 1960 -20 L 1960 1120 L -40 1120 Z M 95 75 L 1825 75 L 1885 695 L 35 695 Z"
          fill="#0f172a"
          fillRule="evenodd"
          opacity={0.92}
        />

        {/* Plush dark-leather luxury dashboard */}
        <path
          d="M -20 675 Q 960 610 1940 675 L 1940 1100 L -20 1100 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={MAJOR_STROKE}
        />
        <path
          d="M 140 695 Q 960 645 1780 695"
          fill="none"
          stroke="#475569"
          strokeWidth={3}
        />

        {/* Digital AC / Navigation Infotainment Glow (strictly within y=668..756 to clear BanglaSubtitle) */}
        <rect x={855} y={668} width={210} height={88} rx={10} fill="#020617" stroke="#38bdf8" strokeWidth={3} />
        <text x={960} y={705} textAnchor="middle" fontFamily={FONT_STACK} fontSize={21} fontWeight={700} fill="#ef4444">
          ৩.০ কিমি বাকি
        </text>
        <text x={960} y={736} textAnchor="middle" fontFamily={FONT_STACK} fontSize={17} fill="#38bdf8">
          AC 20°C • TRAFFIC
        </text>

        {/* Glowing instrument cluster behind raised steering wheel */}
        <ellipse cx={545} cy={708} rx={126} ry={56} fill="#020617" stroke="#334155" strokeWidth={4} />
        <circle cx={496} cy={710} r={28} fill="none" stroke="#38bdf8" strokeWidth={3.2} />
        <circle cx={594} cy={710} r={28} fill="none" stroke="#ef4444" strokeWidth={3.2} />

        {/* Steering wheel raised to y=740, r=115 so top rim (y=625) meets Oyon's steerWheel hands */}
        <g transform="translate(545, 740)">
          <circle cx={0} cy={0} r={115} fill="none" stroke="#0f172a" strokeWidth={24} />
          <circle cx={0} cy={0} r={115} fill="none" stroke="#334155" strokeWidth={15} />
          <circle cx={0} cy={0} r={34} fill="#1e293b" stroke={OUTLINE} strokeWidth={4} />
          <line x1={-105} y1={0} x2={-34} y2={0} stroke="#334155" strokeWidth={15} />
          <line x1={34} y1={0} x2={105} y2={0} stroke="#334155" strokeWidth={15} />
          <line x1={0} y1={34} x2={0} y2={106} stroke="#334155" strokeWidth={15} />
        </g>

        {/* Hero Rusty Brass Bicycle Bell resting on dashboard */}
        {bellOnDash && (
          <BrassBicycleBell
            x={1085}
            y={658}
            scale={1.35}
            condition={bellCondition}
            bellRingFrame={bellRingFrame}
            onDashboard={true}
          />
        )}
      </g>
    );
  }

  const sx = facing === "left" ? -scale : scale;
  return (
    <g transform={`translate(${x}, ${y}) scale(${sx}, ${scale})`}>
      {showShadow && (
        <ellipse cx={0} cy={4} rx={240} ry={18} fill="rgba(2, 6, 23, 0.42)" />
      )}
      {/* Sleek 40-lakh White Luxury Sedan side profile */}
      <path
        d="M -225 -40 L -218 -96 L -120 -114 L -48 -172 L 96 -172 L 166 -112 L 222 -96 L 226 -40 Z"
        fill="#f8fafc"
        stroke={OUTLINE}
        strokeWidth={MAJOR_STROKE}
        strokeLinejoin="round"
      />
      {/* Subtle lower cel-shading */}
      <path
        d="M -222 -58 L 222 -58 L 224 -40 L -224 -40 Z"
        fill="#cbd5e1"
        opacity={0.65}
      />
      {/* Tinted Cabin Windows */}
      <path
        d="M -102 -114 L -44 -162 L 88 -162 L 146 -114 Z"
        fill="#1e293b"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      <line x1={20} y1={-162} x2={20} y2={-114} stroke={OUTLINE} strokeWidth={5} />
      {/* Open door silhouette */}
      {doorOpen && (
        <path
          d="M -32 -114 L -68 -114 L -68 -42 L -32 -42 Z"
          fill="#e2e8f0"
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
      )}
      {/* Headlight & Red Taillight */}
      <polygon points="204,-94 224,-92 222,-76 202,-80" fill="#fef08a" stroke={OUTLINE} strokeWidth={2.2} />
      <polygon points="-220,-94 -200,-92 -202,-78 -222,-80" fill="#ef4444" stroke={OUTLINE} strokeWidth={2.2} />
      {/* Alloy Wheels */}
      {[-134, 134].map((wx) => (
        <g key={wx} transform={`translate(${wx}, -34)`}>
          <circle cx={0} cy={0} r={34} fill="#0f172a" stroke={OUTLINE} strokeWidth={3.4} />
          <circle cx={0} cy={0} r={20} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.4} />
          <circle cx={0} cy={0} r={6} fill="#334155" />
        </g>
      ))}
    </g>
  );
};
