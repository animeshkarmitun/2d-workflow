import React from "react";
import { useCurrentFrame } from "remotion";

const OUTLINE = "#0f172a";

/**
 * Animated 4-point sparkle stars for freshly washed shining cups, shiny spring, & medals.
 */
export const SparkleStars: React.FC<{
  positions: Array<{ x: number; y: number; scale?: number; phase?: number }>;
  color?: string;
}> = ({ positions, color = "#fef9c3" }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {positions.map((p, idx) => {
        const pulse =
          0.35 + 0.65 * Math.abs(Math.sin(frame * 0.14 + (p.phase ?? idx * 1.1)));
        const s = (p.scale ?? 1) * (0.65 + pulse * 0.55);
        return (
          <g
            key={idx}
            transform={`translate(${p.x}, ${p.y}) scale(${s.toFixed(2)})`}
            opacity={pulse}
          >
            <path
              d="M 0 -14 Q 2 -2 14 0 Q 2 2 0 14 Q -2 2 -14 0 Q -2 -2 0 -14 Z"
              fill={color}
              stroke="#fbbf24"
              strokeWidth={1.2}
            />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Small village faceted glass or ceramic tea cup with optional tea, steam, sparkle,
 * and articulated gripping fingers when held in close-up.
 */
export const TeaCupProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  variant?: "glass" | "ceramic";
  hasTea?: boolean;
  steam?: boolean;
  sparkling?: boolean;
  heldByHand?: "left" | "right" | "none";
  skinTone?: string;
  skinShadow?: string;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  variant = "glass",
  hasTea = true,
  steam = false,
  sparkling = false,
  heldByHand = "none",
  skinTone = "#dca278",
  skinShadow = "#c98b60",
}) => {
  const frame = useCurrentFrame();
  const handFlip = heldByHand === "left" ? -1 : 1;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {steam && hasTea && (
        <g opacity={0.62}>
          {[0, 1, 2].map((i) => {
            const cycle = ((frame + i * 18) % 54) / 54;
            const sy = -22 - cycle * 38;
            const sx = (i - 1) * 7 + Math.sin(cycle * Math.PI * 2) * 4;
            const alpha = Math.sin(cycle * Math.PI);
            return (
              <path
                key={i}
                d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx - 5).toFixed(1)} ${(sy - 9).toFixed(1)} ${sx.toFixed(1)} ${(sy - 18).toFixed(1)}`}
                fill="none"
                stroke="#f8fafc"
                strokeWidth={2.5}
                strokeLinecap="round"
                opacity={alpha.toFixed(2)}
              />
            );
          })}
        </g>
      )}

      {variant === "ceramic" && (
        <>
          <path
            d="M 15 -10 C 27 -10, 27 10, 14 11"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={6.5}
            strokeLinecap="round"
          />
          <path
            d="M 15 -10 C 27 -10, 27 10, 14 11"
            fill="none"
            stroke="#f8fafc"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </>
      )}

      {variant === "glass" ? (
        <g>
          <path
            d="M -16 -18 L 16 -18 L 12 18 C 12 21, -12 21, -12 18 Z"
            fill="rgba(224, 242, 254, 0.72)"
            stroke={OUTLINE}
            strokeWidth={3.6}
          />
          {hasTea && (
            <path
              d="M -14 -8 L 14 -8 L 11 16 C 11 18, -11 18, -11 16 Z"
              fill="#b45309"
            />
          )}
          {hasTea && (
            <ellipse cx={0} cy={-8} rx={13.5} ry={3.2} fill="#f59e0b" opacity={0.85} />
          )}
          <line x1={-8} y1={-4} x2={-6} y2={15} stroke="#ffffff" strokeWidth={2} opacity={0.65} />
          <line x1={0} y1={-4} x2={0} y2={16} stroke="#ffffff" strokeWidth={1.6} opacity={0.45} />
          <line x1={8} y1={-4} x2={6} y2={15} stroke="#0f172a" strokeWidth={1.4} opacity={0.22} />
          <ellipse
            cx={0}
            cy={-18}
            rx={16}
            ry={3.8}
            fill="rgba(248, 250, 252, 0.55)"
            stroke={OUTLINE}
            strokeWidth={2.6}
          />
        </g>
      ) : (
        <g>
          <path
            d="M -16 -16 L 16 -16 L 12 17 C 12 20, -12 20, -12 17 Z"
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={3.6}
          />
          <rect x={-14.5} y={-8} width={29} height={4} fill="#dc2626" opacity={0.85} />
          {hasTea && (
            <ellipse
              cx={0}
              cy={-16}
              rx={15}
              ry={3.8}
              fill="#b45309"
              stroke={OUTLINE}
              strokeWidth={2.5}
            />
          )}
        </g>
      )}

      {heldByHand !== "none" && (
        <g transform={`scale(${handFlip}, 1)`}>
          <path
            d="M 13 -6 C 24 -8, 30 2, 27 16 C 24 22, 16 20, 12 14 Z"
            fill={skinTone}
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <path
            d="M 10 -12 C 18 -16, 23 -9, 17 -4 C 14 -2, 10 -4, 10 -12 Z"
            fill={skinTone}
            stroke={OUTLINE}
            strokeWidth={2.6}
          />
          {[-2, 5, 12].map((fy, idx) => (
            <rect
              key={idx}
              x={4}
              y={fy}
              width={15 - idx * 1.2}
              height={5.8}
              rx={2.9}
              fill={idx === 1 ? skinTone : skinShadow}
              stroke={OUTLINE}
              strokeWidth={2.2}
            />
          ))}
        </g>
      )}

      {sparkling && (
        <SparkleStars
          positions={[
            { x: -16, y: -20, scale: 0.65, phase: 0.3 },
            { x: 17, y: -12, scale: 0.55, phase: 1.7 },
          ]}
        />
      )}
    </g>
  );
};

/**
 * Habib's iconic Dented Tin/Enamel Mug (টিনের মগ).
 */
export const DentedTinMugProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  dented?: boolean;
  hasTea?: boolean;
  steam?: boolean;
  heldByHand?: "left" | "right" | "none";
  skinTone?: string;
  skinShadow?: string;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  dented = true,
  hasTea = true,
  steam = false,
  heldByHand = "none",
  skinTone = "#dca278",
  skinShadow = "#c98b60",
}) => {
  const frame = useCurrentFrame();
  const handFlip = heldByHand === "left" ? -1 : 1;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {steam && hasTea && (
        <g opacity={0.62}>
          {[0, 1, 2].map((i) => {
            const cycle = ((frame + i * 18) % 54) / 54;
            const sy = -28 - cycle * 40;
            const sx = (i - 1) * 8 + Math.sin(cycle * Math.PI * 2) * 4;
            const alpha = Math.sin(cycle * Math.PI);
            return (
              <path
                key={i}
                d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx - 5).toFixed(1)} ${(sy - 9).toFixed(1)} ${sx.toFixed(1)} ${(sy - 18).toFixed(1)}`}
                fill="none"
                stroke="#f8fafc"
                strokeWidth={2.6}
                strokeLinecap="round"
                opacity={alpha.toFixed(2)}
              />
            );
          })}
        </g>
      )}

      {dented ? (
        <>
          <path
            d="M 19 -12 C 33 -14, 34 6, 20 14"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={7.5}
            strokeLinecap="round"
          />
          <path
            d="M 19 -12 C 33 -14, 34 6, 20 14"
            fill="none"
            stroke="#94a3b8"
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <path
            d="M -21 -21 L 20 -19 L 17 -5 L 11 4 L 19 13 L 18 22 C 14 25, -15 25, -19 22 L -17 6 L -22 -4 Z"
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path d="M 5 -18 L 19 -18 L 16 -5 L 10 4 L 18 13 L 17 21 L 5 22 Z" fill="#94a3b8" opacity={0.7} />
          <path d="M 9 -4 Q 15 3 11 10" fill="none" stroke={OUTLINE} strokeWidth={2.4} strokeLinecap="round" />
          <ellipse cx={-6} cy={12} rx={6} ry={3.5} fill="#78350f" opacity={0.42} />
          <path d="M -21 -21 Q 0 -17 20 -19" fill="none" stroke="#1e3a8a" strokeWidth={4.5} strokeLinecap="round" />
          <ellipse
            cx={0}
            cy={-20}
            rx={20}
            ry={4.8}
            fill={hasTea ? "#92400e" : "#64748b"}
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
        </>
      ) : (
        <>
          <path
            d="M 20 -13 C 34 -13, 34 12, 20 13"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={7.5}
            strokeLinecap="round"
          />
          <path
            d="M 20 -13 C 34 -13, 34 12, 20 13"
            fill="none"
            stroke="#f8fafc"
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          <path
            d="M -21 -21 L 21 -21 L 19 22 C 19 25, -19 25, -19 22 Z"
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          <rect x={-14} y={-14} width={6} height={31} rx={3} fill="#ffffff" opacity={0.9} />
          <ellipse
            cx={0}
            cy={-21}
            rx={21}
            ry={5}
            fill={hasTea ? "#b45309" : "#e2e8f0"}
            stroke="#1e40af"
            strokeWidth={3.4}
          />
          <ellipse cx={0} cy={-21} rx={21} ry={5} fill="none" stroke={OUTLINE} strokeWidth={2} />
        </>
      )}

      {heldByHand !== "none" && (
        <g transform={`scale(${handFlip}, 1)`}>
          <path
            d="M 18 -6 C 29 -8, 35 2, 32 16 C 29 22, 21 20, 17 14 Z"
            fill={skinTone}
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {[-2, 5, 12].map((fy, idx) => (
            <rect
              key={idx}
              x={10}
              y={fy}
              width={15 - idx * 1.2}
              height={5.8}
              rx={2.9}
              fill={idx === 1 ? skinTone : skinShadow}
              stroke={OUTLINE}
              strokeWidth={2.2}
            />
          ))}
        </g>
      )}
    </g>
  );
};

/**
 * Vintage pocket transistor radio with telescopic antenna, speaker grille & optional music notes.
 */
export const PocketRadioProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  playing?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, playing = false }) => {
  const frame = useCurrentFrame();

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      <line x1={-16} y1={-22} x2={-28} y2={-58} stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
      <line x1={-16} y1={-22} x2={-28} y2={-58} stroke="#cbd5e1" strokeWidth={2} strokeLinecap="round" />
      <circle cx={-28} cy={-58} r={3} fill="#94a3b8" stroke={OUTLINE} strokeWidth={1.5} />
      <rect x={-26} y={-22} width={52} height={40} rx={6} fill="#b45309" stroke={OUTLINE} strokeWidth={3.8} />
      <rect x={-21} y={-17} width={42} height={30} rx={4} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
      {[-12, -7, -2, 3].map((gy) => (
        <line key={gy} x1={-16} y1={gy} x2={4} y2={gy} stroke="#451a03" strokeWidth={2.2} strokeLinecap="round" />
      ))}
      <rect x={8} y={-13} width={10} height={22} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={1.6} />
      <line x1={9} y1={-3} x2={17} y2={-3} stroke="#ef4444" strokeWidth={2} />
      <path d="M 24 -12 Q 33 -4 24 8" fill="none" stroke="#451a03" strokeWidth={3} />

      {playing && (
        <g>
          {[0, 1].map((i) => {
            const cyc = ((frame + i * 24) % 48) / 48;
            const ny = -32 - cyc * 34;
            const nx = 14 + i * 16 + Math.sin(cyc * Math.PI * 2) * 5;
            const alpha = Math.sin(cyc * Math.PI);
            return (
              <text
                key={i}
                x={nx}
                y={ny}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={1}
                fontSize={18}
                fontWeight={700}
                opacity={alpha}
              >
                {i === 0 ? "♪" : "♫"}
              </text>
            );
          })}
        </g>
      )}
    </g>
  );
};

/**
 * Traditional village kerosene hurricane lantern with wire guard & warm flame glow.
 */
export const HurricaneLanternProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  lit?: boolean;
  swingDeg?: number;
}> = ({ x = 0, y = 0, scale = 1, lit = true, swingDeg = 0 }) => {
  const frame = useCurrentFrame();
  const flicker = 0.85 + Math.sin(frame * 0.55) * 0.12 + Math.cos(frame * 0.9) * 0.06;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${swingDeg}) scale(${scale})`}>
      {lit && <circle cx={0} cy={2} r={88 * flicker} fill="rgba(253, 224, 71, 0.22)" />}
      <circle cx={0} cy={-44} r={6} fill="none" stroke={OUTLINE} strokeWidth={3} />
      <path d="M -22 -14 C -24 -42, 24 -42, 22 -14" fill="none" stroke={OUTLINE} strokeWidth={3} />
      <path d="M -16 -24 L 16 -24 L 10 -36 L -10 -36 Z" fill="#991b1b" stroke={OUTLINE} strokeWidth={3.5} />
      <ellipse
        cx={0}
        cy={0}
        rx={19}
        ry={22}
        fill={lit ? "rgba(254, 240, 138, 0.85)" : "rgba(203, 213, 225, 0.45)"}
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      {lit && (
        <g transform={`scale(${flicker.toFixed(2)})`}>
          <path d="M 0 -13 C -7 -3, -6 7, 0 9 C 6 7, 7 -3, 0 -13 Z" fill="#f97316" />
          <path d="M 0 -8 C -3 -1, -3 5, 0 7 C 3 5, 3 -1, 0 -8 Z" fill="#fef08a" />
        </g>
      )}
      <path d="M -21 -14 L -24 18 M 21 -14 L 24 18" stroke={OUTLINE} strokeWidth={2.5} />
      <path d="M -22 20 L 22 20 L 26 34 C 26 38, -26 38, -26 34 Z" fill="#b91c1c" stroke={OUTLINE} strokeWidth={3.8} />
      <rect x={-16} y={16} width={32} height={6} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={2.4} />
    </g>
  );
};

/**
 * Curved-hook bamboo walking cane for Dadu or Master's desk cane.
 */
export const BambooCaneProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <path d="M 16 -46 C 16 -64, 0 -64, 0 -46 L 0 76" fill="none" stroke={OUTLINE} strokeWidth={11} strokeLinecap="round" />
    <path d="M 16 -46 C 16 -64, 0 -64, 0 -46 L 0 76" fill="none" stroke="#92400e" strokeWidth={6.5} strokeLinecap="round" />
    {[-12, 20, 50].map((ny) => (
      <line key={ny} x1={-3.5} y1={ny} x2={3.5} y2={ny} stroke="#451a03" strokeWidth={2.4} />
    ))}
    <rect x={-4} y={71} width={8} height={8} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
  </g>
);

/**
 * Painted village tin cashbox (টিনের ক্যাশবাক্স).
 */
export const TinCashboxProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  openLid?: boolean;
  coinsInside?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, openLid = false, coinsInside = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <ellipse cx={0} cy={22} rx={44} ry={7} fill="rgba(2, 6, 23, 0.3)" />
    {openLid && (
      <g>
        <path
          d="M -38 -10 L -32 -42 L 32 -42 L 38 -10 Z"
          fill="#0f766e"
          stroke={OUTLINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <rect x={-10} y={-48} width={20} height={7} rx={2} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.2} />
        <rect x={-34} y={-10} width={68} height={14} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.8} />
        {coinsInside && (
          <g>
            {[
              { cx: -18, cy: -4, fill: "#e2e8f0" },
              { cx: -6, cy: -3, fill: "#fbbf24" },
              { cx: 7, cy: -5, fill: "#e2e8f0" },
              { cx: 19, cy: -3, fill: "#cbd5e1" },
            ].map((c, idx) => (
              <ellipse key={idx} cx={c.cx} cy={c.cy} rx={7} ry={3.5} fill={c.fill} stroke={OUTLINE} strokeWidth={1.8} />
            ))}
          </g>
        )}
      </g>
    )}
    <rect x={-38} y={-6} width={76} height={28} rx={4} fill="#115e59" stroke={OUTLINE} strokeWidth={3.8} />
    {!openLid && (
      <g>
        <rect x={-40} y={-18} width={80} height={14} rx={4} fill="#14b8a6" stroke={OUTLINE} strokeWidth={3.6} />
        <path d="M -12 -18 L -12 -25 L 12 -25 L 12 -18" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
      </g>
    )}
    <rect x={-9} y={-4} width={18} height={14} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.4} />
    <circle cx={0} cy={3} r={2.2} fill={OUTLINE} />
  </g>
);

/**
 * Twin Sugar & Salt Glass Jars ('চিনি' ও 'লবন').
 */
export const SugarSaltJarsProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  labeled?: boolean;
}> = ({ x = 0, y = 0, scale = 1, labeled = true }) => {
  const jars = [
    { offsetX: -38, label: "চিনি", tilt: -4 },
    { offsetX: 39, label: "লবন", tilt: 3.5 },
  ];

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {jars.map((jar, idx) => (
        <g key={idx} transform={`translate(${jar.offsetX}, 0)`}>
          <ellipse cx={0} cy={37} rx={26} ry={5} fill="rgba(2, 6, 23, 0.22)" />
          <rect
            x={-23}
            y={-28}
            width={46}
            height={64}
            rx={9}
            fill="rgba(224, 242, 254, 0.65)"
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
          <rect x={-19} y={-6} width={38} height={38} rx={5} fill="#f8fafc" />
          <rect x={-20} y={-38} width={40} height={12} rx={3} fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />
          {labeled && (
            <g transform={`translate(0, 8) rotate(${jar.tilt})`}>
              <path d="M -18 -11 L 17 -12 L 19 10 L -16 11 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth={2} />
              <text
                x={1}
                y={5}
                textAnchor="middle"
                fill="#0f172a"
                fontSize={13}
                fontWeight={800}
                fontFamily="Hind Siliguri, sans-serif"
              >
                {jar.label}
              </text>
            </g>
          )}
        </g>
      ))}
    </g>
  );
};

/**
 * 3-tier stainless steel village tiffin carrier (টিফিন ক্যারিয়ার) for Rokeya.
 */
export const TiffinCarrierProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <path d="M -10 -34 C -10 -46, 10 -46, 10 -34" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
    <rect x={-22} y={-24} width={6} height={54} rx={2} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.4} />
    <rect x={16} y={-24} width={6} height={54} rx={2} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.4} />
    {[14, -4, -22].map((ty, idx) => (
      <g key={idx}>
        <rect x={-18} y={ty} width={36} height={18} rx={3} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={-13} y={ty + 2} width={7} height={14} fill="#ffffff" opacity={0.7} />
        <rect x={8} y={ty + 2} width={8} height={14} fill="#94a3b8" opacity={0.45} />
      </g>
    ))}
    <ellipse cx={0} cy={-23} rx={19} ry={4.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3} />
  </g>
);

/**
 * Wooden-framed school slate (স্লেট) with optional Bangla chalk letters.
 */
export const SlateProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  chalkWriting?: boolean;
  onGround?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, chalkWriting = true, onGround = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {onGround && <ellipse cx={0} cy={22} rx={44} ry={8} fill="rgba(2, 6, 23, 0.28)" />}
    <rect x={-36} y={-26} width={72} height={52} rx={4} fill="#92400e" stroke={OUTLINE} strokeWidth={3.8} />
    <rect x={-29} y={-19} width={58} height={38} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.4} />
    {chalkWriting && (
      <g>
        <text
          x={-18}
          y={2}
          fill="#f8fafc"
          fontSize={16}
          fontWeight={700}
          opacity={0.9}
          fontFamily="Hind Siliguri, sans-serif"
        >
          অ আ
        </text>
        <path
          d="M -20 11 Q -6 7 6 12 Q 16 14 22 9"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={2}
          strokeLinecap="round"
          opacity={0.7}
        />
      </g>
    )}
    <rect
      x={14}
      y={13}
      width={16}
      height={5}
      rx={2}
      fill="#f8fafc"
      stroke={OUTLINE}
      strokeWidth={1.6}
      transform="rotate(-18 22 15)"
    />
  </g>
);

/**
 * Classic black village umbrella (folded or open) with wooden J-handle.
 */
export const UmbrellaProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  open?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, open = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {open ? (
      <g>
        <line x1={0} y1={-46} x2={0} y2={62} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <path d="M 0 60 L 0 74 C 0 86, 18 86, 18 74" fill="none" stroke="#78350f" strokeWidth={6} strokeLinecap="round" />
        <path
          d="M -68 -14 C -58 -62, 58 -62, 68 -14 Q 34 -24 0 -14 Q -34 -24 -68 -14 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4}
        />
      </g>
    ) : (
      <g>
        <line x1={0} y1={-76} x2={0} y2={-62} stroke="#94a3b8" strokeWidth={4.5} strokeLinecap="round" />
        <path d="M -4 -62 L 4 -62 L 10 38 C 4 44, -4 44, -10 38 Z" fill="#1e293b" stroke={OUTLINE} strokeWidth={3.6} />
        <rect x={-9} y={-8} width={18} height={6} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={1.8} />
        <path d="M 0 40 L 0 60 C 0 74, 18 74, 18 62" fill="none" stroke={OUTLINE} strokeWidth={8.5} strokeLinecap="round" />
        <path d="M 0 40 L 0 60 C 0 74, 18 74, 18 62" fill="none" stroke="#78350f" strokeWidth={4.5} strokeLinecap="round" />
      </g>
    )}
  </g>
);

/**
 * Bengali newspaper (খবরের কাগজ) for Jalal Master.
 */
export const NewspaperProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  folded?: boolean;
  chewed?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, folded = true, chewed = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {folded ? (
      <g>
        <path
          d={
            chewed
              ? "M -24 -30 L 14 -30 L 8 -20 L 20 -16 L 11 -6 L 24 0 L 24 30 L -24 30 Z"
              : "M -24 -30 L 24 -30 L 24 30 L -24 30 Z"
          }
          fill="#f1f5f9"
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <rect x={-19} y={-24} width={chewed ? 26 : 38} height={8} rx={1} fill="#1e293b" />
        {[-10, -2, 6, 14, 21].map((ly) => (
          <line key={ly} x1={-18} y1={ly} x2={16} y2={ly} stroke="#64748b" strokeWidth={2.4} />
        ))}
      </g>
    ) : (
      <g>
        <path
          d={
            chewed
              ? "M -42 -28 L 28 -28 L 20 -16 L 34 -10 L 24 0 L 40 8 L 42 28 L -42 28 Z"
              : "M -42 -28 L 42 -28 L 42 28 L -42 28 Z"
          }
          fill="#f1f5f9"
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <line x1={0} y1={-28} x2={0} y2={28} stroke="#94a3b8" strokeWidth={2.2} />
        <rect x={-36} y={-22} width={30} height={8} fill="#1e293b" />
        <rect x={6} y={-22} width={chewed ? 18 : 30} height={14} fill="#cbd5e1" stroke="#64748b" strokeWidth={1.5} />
        {[-6, 2, 10, 18].map((ly) => (
          <g key={ly}>
            <line x1={-36} y1={ly} x2={-6} y2={ly} stroke="#64748b" strokeWidth={2.2} />
            <line x1={6} y1={ly} x2={34} y2={ly} stroke="#64748b" strokeWidth={2.2} />
          </g>
        ))}
      </g>
    )}
  </g>
);

/**
 * Nupur's red hair ribbon bow (লাল ফিতা).
 */
export const RedRibbonProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  chewed?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, chewed = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {chewed ? (
      <g>
        <path
          d="M -14 -4 Q -6 -10 0 -2 Q 10 -12 16 -2 L 10 8 Q 2 3 -5 9 L -16 4 Z"
          fill="#dc2626"
          stroke={OUTLINE}
          strokeWidth={2.6}
        />
        <path d="M -4 4 L -12 18 M 4 4 L 11 16" stroke="#ef4444" strokeWidth={3.5} strokeLinecap="round" />
      </g>
    ) : (
      <g>
        <polygon points="-14,-8 0,0 -14,8" fill="#ef4444" stroke={OUTLINE} strokeWidth={2.4} />
        <polygon points="14,-8 0,0 14,8" fill="#ef4444" stroke={OUTLINE} strokeWidth={2.4} />
        <path d="M -3 3 L -9 18 M 3 3 L 9 18" stroke="#dc2626" strokeWidth={3.6} strokeLinecap="round" />
        <circle cx={0} cy={0} r={4.2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.2} />
      </g>
    )}
  </g>
);

// ===========================================================================
// EPISODE 4 ("স্প্রিং মিয়া — পর্ব ৪") NEW PROPS
// ===========================================================================

/**
 * Jalal Master's beloved vintage wooden tabletop radio (মাস্টারের কাঠের রেডিও).
 * Supports open rear/top shell revealing internal circuit & battery spring terminal,
 * music notes when playing, and rising soot smoke when shorted out!
 */
export const MasterWoodenRadioProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  openShell?: boolean;
  springState?: "missing" | "worn" | "new";
  playing?: boolean;
  sootSmoke?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  openShell = false,
  springState = "worn",
  playing = false,
  sootSmoke = false,
}) => {
  const frame = useCurrentFrame();
  const speakerPulse = playing ? 1 + Math.sin(frame * 0.65) * 0.035 : 1;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Contact shadow */}
      <ellipse cx={0} cy={38} rx={68} ry={10} fill="rgba(2, 6, 23, 0.34)" />

      {/* Telescopic antenna */}
      <line x1={-46} y1={-34} x2={-64} y2={-86} stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
      <line x1={-46} y1={-34} x2={-64} y2={-86} stroke="#cbd5e1" strokeWidth={2} strokeLinecap="round" />
      <circle cx={-64} cy={-86} r={3.5} fill="#e2e8f0" stroke={OUTLINE} strokeWidth={1.8} />

      {/* Top carry handle */}
      <path
        d="M -26 -34 L -22 -47 L 22 -47 L 26 -34"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <path
        d="M -26 -34 L -22 -47 L 22 -47 L 26 -34"
        fill="none"
        stroke="#451a03"
        strokeWidth={3.2}
        strokeLinejoin="round"
      />

      {/* Rubber feet */}
      <rect x={-48} y={32} width={14} height={6} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.2} />
      <rect x={34} y={32} width={14} height={6} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.2} />

      {/* Main vintage teak wooden cabinet */}
      <rect
        x={-60}
        y={-34}
        width={120}
        height={68}
        rx={9}
        fill="#92400e"
        stroke={OUTLINE}
        strokeWidth={4.2}
      />
      {/* Cel-shading right shadow & wood grain highlight */}
      <path d="M 40 -32 L 54 -32 C 57 -32, 58 -29, 58 -26 L 58 26 C 58 30, 56 32, 52 32 L 40 32 Z" fill="#78350f" opacity={0.75} />
      <line x1={-50} y1={-26} x2={48} y2={-26} stroke="#b45309" strokeWidth={3} strokeLinecap="round" opacity={0.65} />

      {openShell ? (
        /* Open shell cutaway showing internal circuit, coil, battery & spring slot */
        <g>
          {/* Hinged wooden cover propped open above */}
          <path
            d="M -56 -34 L -48 -68 L 48 -68 L 56 -34 Z"
            fill="#78350f"
            stroke={OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <rect x={-42} y={-62} width={84} height={22} rx={3} fill="#451a03" opacity={0.55} />

          {/* Dark internal chassis */}
          <rect x={-51} y={-25} width={102} height={50} rx={5} fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />

          {/* Green PCB circuit board on left */}
          <rect x={-45} y={-19} width={48} height={38} rx={3} fill="#15803d" stroke={OUTLINE} strokeWidth={2.4} />
          {/* Solder tracks & capacitor/resistor components */}
          <circle cx={-34} cy={-8} r={5} fill="#38bdf8" stroke={OUTLINE} strokeWidth={1.8} />
          <rect x={-22} y={-13} width={12} height={8} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.6} />
          <path d="M -38 8 L -14 8 L -8 2" fill="none" stroke="#fde047" strokeWidth={2} strokeLinecap="round" />
          {/* Copper coil */}
          <rect x={-38} y={6} width={16} height={9} rx={2} fill="#d97706" stroke={OUTLINE} strokeWidth={1.6} />
          <line x1={-34} y1={6} x2={-34} y2={15} stroke="#78350f" strokeWidth={1.4} />
          <line x1={-30} y1={6} x2={-30} y2={15} stroke="#78350f" strokeWidth={1.4} />
          <line x1={-26} y1={6} x2={-26} y2={15} stroke="#78350f" strokeWidth={1.4} />

          {/* Battery compartment & Spring terminal on right */}
          <rect x={8} y={-19} width={38} height={38} rx={3} fill="#334155" stroke={OUTLINE} strokeWidth={2.2} />
          {/* Battery cell */}
          <rect x={13} y={-14} width={16} height={28} rx={3} fill="#dc2626" stroke={OUTLINE} strokeWidth={2} />
          <rect x={13} y={-14} width={16} height={7} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.6} />

          {/* Brass terminal plate */}
          <rect x={38} y={-12} width={5} height={24} rx={1} fill="#d97706" stroke={OUTLINE} strokeWidth={1.5} />

          {/* Spring state inside terminal slot (x: 29..38) */}
          {springState === "missing" && (
            <g>
              {/* Broken empty gap & tiny snapped stub */}
              <path d="M 38 -2 L 34 -4 L 36 0" fill="none" stroke="#94a3b8" strokeWidth={2} />
              <circle cx={33} cy={0} r={2.2} fill="#ef4444" opacity={0.85} />
            </g>
          )}
          {springState === "worn" && (
            <path
              d="M 38 -4 L 31 -2 L 37 1 L 30 4 L 38 7"
              fill="none"
              stroke="#78716c"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {springState === "new" && (
            <g>
              <path
                d="M 38 -6 L 30 -4 L 38 -1 L 30 2 L 38 5 L 30 8"
                fill="none"
                stroke="#f8fafc"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <SparkleStars positions={[{ x: 34, y: -12, scale: 0.45, phase: 0.4 }]} />
            </g>
          )}
        </g>
      ) : (
        /* Closed vintage wooden radio front face */
        <g>
          {/* Woven cream speaker cloth grille on left */}
          <g transform={`scale(${speakerPulse.toFixed(3)})`}>
            <rect
              x={-50}
              y={-24}
              width={56}
              height={48}
              rx={5}
              fill="#fef3c7"
              stroke={OUTLINE}
              strokeWidth={3}
            />
            {[-14, -5, 4, 13].map((gy) => (
              <line key={gy} x1={-45} y1={gy} x2={1} y2={gy} stroke="#92400e" strokeWidth={2.4} opacity={0.7} />
            ))}
            {[-38, -26, -14, -2].map((gx) => (
              <line key={gx} x1={gx} y1={-19} x2={gx} y2={19} stroke="#b45309" strokeWidth={1.6} opacity={0.45} />
            ))}
            {/* Brass corner badge */}
            <circle cx={-22} cy={0} r={7} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
          </g>

          {/* Tuning dial window & knobs on right */}
          <rect x={12} y={-24} width={38} height={24} rx={3} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.8} />
          <rect x={15} y={-20} width={32} height={16} rx={2} fill="#fde68a" />
          {/* Dial tick marks & red needle */}
          {[20, 26, 32, 38, 44].map((tx) => (
            <line key={tx} x1={tx} y1={-18} x2={tx} y2={-13} stroke="#451a03" strokeWidth={1.4} />
          ))}
          <line x1={29} y1={-20} x2={29} y2={-4} stroke="#dc2626" strokeWidth={2.4} />

          {/* Two rotary bakelite/brass knobs */}
          <circle cx={21} cy={14} r={7.5} fill="#451a03" stroke={OUTLINE} strokeWidth={2.4} />
          <circle cx={21} cy={14} r={3.5} fill="#fbbf24" />
          <circle cx={42} cy={14} r={7.5} fill="#451a03" stroke={OUTLINE} strokeWidth={2.4} />
          <circle cx={42} cy={14} r={3.5} fill="#fbbf24" />
        </g>
      )}

      {/* Scorched soot & rising smoke puffs (S17-S20!) */}
      {sootSmoke && (
        <g>
          <ellipse cx={16} cy={-26} rx={22} ry={8} fill="#1e293b" opacity={0.55} />
          {[0, 1, 2, 3].map((i) => {
            const cyc = ((frame + i * 14) % 56) / 56;
            const sy = -36 - cyc * 68;
            const sx = 12 + (i - 1.5) * 9 + Math.sin(cyc * Math.PI * 2 + i) * 7;
            const alpha = Math.sin(cyc * Math.PI) * 0.72;
            return (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r={7 + cyc * 14}
                fill={i % 2 === 0 ? "#475569" : "#334155"}
                opacity={alpha}
              />
            );
          })}
        </g>
      )}

      {/* Floating musical notes when playing */}
      {playing && (
        <g>
          {[0, 1, 2].map((i) => {
            const cyc = ((frame + i * 18) % 54) / 54;
            const ny = -48 - cyc * 44;
            const nx = -10 + i * 24 + Math.sin(cyc * Math.PI * 2) * 6;
            const alpha = Math.sin(cyc * Math.PI);
            return (
              <text
                key={i}
                x={nx}
                y={ny}
                fill="#fbbf24"
                stroke={OUTLINE}
                strokeWidth={1}
                fontSize={20}
                fontWeight={800}
                opacity={alpha}
              >
                {i % 2 === 0 ? "♪" : "♫"}
              </text>
            );
          })}
        </g>
      )}
    </g>
  );
};

/**
 * Montu's old milk tin toolbox ("মন্টুর যন্তর") with uneven hand-painted label & tools inside.
 */
export const MontuToolTinProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  open?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, open = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <ellipse cx={0} cy={28} rx={42} ry={8} fill="rgba(2, 6, 23, 0.3)" />

    {open && (
      <g>
        {/* Lid leaning beside tin on right */}
        <g transform="translate(46, 16) rotate(58)">
          <ellipse cx={0} cy={0} rx={24} ry={6.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.2} />
          <ellipse cx={0} cy={-2} rx={17} ry={4} fill="#94a3b8" />
        </g>

        {/* Dark tin interior */}
        <ellipse cx={0} cy={-22} rx={30} ry={7.5} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.2} />

        {/* Peeking tools inside: screwdriver, tweezers, coiled wire */}
        <g transform="translate(-14, -28) rotate(-20)">
          <rect x={-3} y={-20} width={6} height={16} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2} />
          <line x1={0} y1={-4} x2={0} y2={10} stroke="#cbd5e1" strokeWidth={2.8} />
        </g>
        <g transform="translate(2, -26) rotate(10)">
          <path d="M -3 6 L 0 -18 L 3 6" fill="none" stroke="#e2e8f0" strokeWidth={2.5} strokeLinejoin="round" />
        </g>
        <path
          d="M 10 -22 C 14 -32, 22 -30, 18 -20"
          fill="none"
          stroke="#d97706"
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      </g>
    )}

    {/* Tin cylinder body */}
    <path
      d="M -30 -22 L 30 -22 L 30 24 C 30 30, -30 30, -30 24 Z"
      fill="#e2e8f0"
      stroke={OUTLINE}
      strokeWidth={3.8}
    />
    {/* Faded old blue milk-tin stripe & rust spots */}
    <rect x={-29} y={-14} width={58} height={8} fill="#0284c7" opacity={0.42} />
    <ellipse cx={-18} cy={17} rx={7} ry={4} fill="#b45309" opacity={0.45} />
    <ellipse cx={19} cy={-16} rx={5} ry={3} fill="#b45309" opacity={0.4} />
    {/* Right cel shadow */}
    <path d="M 14 -21 L 29 -21 L 29 24 C 24 27, 18 28, 14 27 Z" fill="#94a3b8" opacity={0.55} />

    {/* Uneven hand-painted paper label "মন্টুর যন্তর" */}
    <g transform="translate(0, 5) rotate(-3)">
      <path
        d="M -27 -11 L 26 -13 L 28 11 L -25 12 Z"
        fill="#fef3c7"
        stroke={OUTLINE}
        strokeWidth={2.2}
      />
      <text
        x={0}
        y={4}
        textAnchor="middle"
        fill="#991b1b"
        fontSize={10.5}
        fontWeight={800}
        fontFamily="Hind Siliguri, sans-serif"
      >
        মন্টুর যন্তর
      </text>
    </g>

    {!open && (
      <g>
        <ellipse cx={0} cy={-22} rx={31} ry={7.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.6} />
        <ellipse cx={0} cy={-23} rx={22} ry={4.2} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2} />
      </g>
    )}
  </g>
);

/**
 * Old metal village flashlight/torch (পুরনো টর্চ লাইট), optional open tail & lit beam.
 */
export const OldTorchProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  open?: boolean;
  lit?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, open = false, lit = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Warm light beam cone when lit */}
    {lit && (
      <polygon
        points="36,-14 175,-62 175,62 36,14"
        fill="#fef08a"
        opacity={0.34}
      />
    )}

    {/* Ribbed metal cylinder barrel */}
    <rect x={-36} y={-11} width={54} height={22} rx={4} fill="#64748b" stroke={OUTLINE} strokeWidth={3.6} />
    {[-24, -14, -4, 6].map((rx) => (
      <line key={rx} x1={rx} y1={-9} x2={rx} y2={9} stroke="#334155" strokeWidth={2.2} />
    ))}
    {/* Red slide switch */}
    <rect x={-6} y={-15} width={14} height={5} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2} />

    {/* Flared torch head */}
    <path
      d="M 18 -11 L 34 -18 L 38 -18 L 38 18 L 34 18 L 18 11 Z"
      fill="#b91c1c"
      stroke={OUTLINE}
      strokeWidth={3.6}
      strokeLinejoin="round"
    />
    <ellipse cx={38} cy={0} rx={4} ry={17} fill={lit ? "#fef9c3" : "#bae6fd"} stroke={OUTLINE} strokeWidth={2.6} />

    {open ? (
      /* Unscrewed tail cap & exposed spring + D-cell battery */
      <g>
        <rect x={-52} y={-8} width={16} height={16} rx={2} fill="#eab308" stroke={OUTLINE} strokeWidth={2.2} />
        <path d="M -54 0 L -62 -4 L -60 2 L -66 4" fill="none" stroke="#e2e8f0" strokeWidth={2.5} strokeLinecap="round" />
        <g transform="translate(-74, 14) rotate(-25)">
          <rect x={-6} y={-11} width={12} height={22} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={2.8} />
        </g>
      </g>
    ) : (
      /* Closed tail cap */
      <rect x={-43} y={-12} width={9} height={24} rx={3} fill="#334155" stroke={OUTLINE} strokeWidth={3.2} />
    )}
  </g>
);

/**
 * Hero Helical Spring (স্প্রিং) — can be compact or sprung, shiny or worn,
 * and optionally tied with a tiny red-thread medal tag for S89-S90!
 */
export const SpringProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  sprung?: boolean;
  worn?: boolean;
  withMedalTag?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  sprung = false,
  worn = false,
  withMedalTag = false,
}) => {
  const frame = useCurrentFrame();
  const bounce = sprung ? Math.sin(frame * 0.45) * 3 : 0;
  const height = (sprung ? 44 : 28) + bounce;
  const strokeColor = worn ? "#78716c" : "#e2e8f0";
  const highlightColor = worn ? "#a8a29e" : "#ffffff";

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Dark outline pass for crisp coil silhouette */}
      <path
        d={`M -11 ${(-height / 2).toFixed(1)} L 11 ${(-height * 0.3).toFixed(1)} L -11 ${(-height * 0.1).toFixed(1)} L 11 ${(height * 0.1).toFixed(1)} L -11 ${(height * 0.3).toFixed(1)} L 11 ${(height / 2).toFixed(1)}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={7.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Metallic coil core */}
      <path
        d={`M -11 ${(-height / 2).toFixed(1)} L 11 ${(-height * 0.3).toFixed(1)} L -11 ${(-height * 0.1).toFixed(1)} L 11 ${(height * 0.1).toFixed(1)} L -11 ${(height * 0.3).toFixed(1)} L 11 ${(height / 2).toFixed(1)}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth={3.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Metallic glint */}
      <path
        d={`M -10 ${(-height / 2).toFixed(1)} L 9 ${(-height * 0.3).toFixed(1)}`}
        fill="none"
        stroke={highlightColor}
        strokeWidth={1.6}
        strokeLinecap="round"
      />

      {!worn && (
        <SparkleStars positions={[{ x: 14, y: -14, scale: 0.55, phase: 0.4 }]} />
      )}

      {withMedalTag && (
        <g transform={`translate(0, ${(height / 2 + 2).toFixed(1)})`}>
          <path d="M 0 -2 Q -4 10 0 18" fill="none" stroke="#dc2626" strokeWidth={2.5} />
          <circle cx={0} cy={27} r={11} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.6} />
          <circle cx={0} cy={27} r={7} fill="#fde047" />
          <path d="M 0 22 L 2 26 L 6 26 L 3 29 L 4 33 L 0 30 L -4 33 L -3 29 L -6 26 L -2 26 Z" fill="#b45309" />
        </g>
      )}
    </g>
  );
};

/**
 * Folded or opened pocket paper slip: Habib's market list or Kashem's prize list!
 */
export const FoldedPaperProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  opened?: boolean;
  variant?: "marketList" | "prizeList";
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  opened = false,
  variant = "marketList",
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {!opened ? (
      /* Folded paper slip */
      <g>
        <path
          d="M -18 -14 L 18 -14 L 16 14 L -18 14 Z"
          fill={variant === "prizeList" ? "#fef08a" : "#fef3c7"}
          stroke={OUTLINE}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        <polygon points="8,-14 18,-4 8,-4" fill="#e2e8f0" stroke={OUTLINE} strokeWidth={2.2} />
        <line x1={-12} y1={2} x2={12} y2={2} stroke="#94a3b8" strokeWidth={1.8} strokeDasharray="3 2" />
      </g>
    ) : (
      /* Opened sheet with readable Bangla list lines */
      <g>
        <rect
          x={-34}
          y={-42}
          width={68}
          height={84}
          rx={3}
          fill={variant === "prizeList" ? "#fef9c3" : "#fef3c7"}
          stroke={OUTLINE}
          strokeWidth={3.4}
        />
        {/* Fold crease */}
        <line x1={-34} y1={0} x2={34} y2={0} stroke="#cbd5e1" strokeWidth={2} />
        {variant === "marketList" ? (
          <g>
            <text x={0} y={-25} textAnchor="middle" fill="#1e293b" fontSize={11} fontWeight={800} fontFamily="Hind Siliguri, sans-serif">
              হাটের ফর্দ
            </text>
            <line x1={-24} y1={-19} x2={24} y2={-19} stroke="#94a3b8" strokeWidth={1.5} />
            {[
              { y: -6, text: "১. চিনি ২ সের" },
              { y: 12, text: "২. আদা ½ সের" },
              { y: 29, text: "৩. মুসুরির ডাল" },
            ].map((row, idx) => (
              <text
                key={idx}
                x={-24}
                y={row.y}
                fill="#334155"
                fontSize={9}
                fontWeight={700}
                fontFamily="Hind Siliguri, sans-serif"
              >
                {row.text}
              </text>
            ))}
          </g>
        ) : (
          <g>
            <rect x={-28} y={-36} width={56} height={15} rx={2} fill="#dc2626" />
            <text x={0} y={-25} textAnchor="middle" fill="#fef08a" fontSize={9.5} fontWeight={800} fontFamily="Hind Siliguri, sans-serif">
              বিজয় দিবস
            </text>
            {[
              { y: -7, text: "★ ১ম পুরস্কার" },
              { y: 11, text: "★ ২য় পুরস্কার" },
              { y: 28, text: "★ ৩য় পুরস্কার" },
            ].map((row, idx) => (
              <text
                key={idx}
                x={-25}
                y={row.y}
                fill="#7f1d1d"
                fontSize={9.5}
                fontWeight={700}
                fontFamily="Hind Siliguri, sans-serif"
              >
                {row.text}
              </text>
            ))}
          </g>
        )}
      </g>
    )}
  </g>
);

/**
 * Village bamboo-pole megaphone microphone (বাঁশের মাইক) with cord & screeching feedback waves.
 */
export const BambooMicProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  feedbackWaves?: boolean;
}> = ({ x = 0, y = 0, scale = 1, feedbackWaves = false }) => {
  const frame = useCurrentFrame();
  const pulse = feedbackWaves ? Math.sin(frame * 0.7) * 4 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Contact shadow at pole base */}
      <ellipse cx={0} cy={142} rx={24} ry={6} fill="rgba(2, 6, 23, 0.3)" />

      {/* Segmented bamboo pole */}
      <rect x={-7} y={-110} width={14} height={250} rx={4} fill="#ca8a04" stroke={OUTLINE} strokeWidth={3.8} />
      {[-70, -25, 20, 65, 110].map((ny) => (
        <line key={ny} x1={-8} y1={ny} x2={8} y2={ny} stroke="#451a03" strokeWidth={3} />
      ))}

      {/* Coiled black cord down pole */}
      <path
        d="M 10 -88 C 20 -65, -14 -40, 12 -10 C 20 18, -12 45, 10 85 L 18 138"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinecap="round"
      />

      {/* Lashed metal megaphone horn at top */}
      <g transform="translate(8, -102) rotate(-14)">
        <rect x={-16} y={-10} width={18} height={20} rx={3} fill="#475569" stroke={OUTLINE} strokeWidth={3.2} />
        <polygon
          points="0,-10 42,-28 42,28 0,10"
          fill="#e2e8f0"
          stroke={OUTLINE}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        <ellipse cx={42} cy={0} rx={6} ry={28} fill="#1e293b" stroke={OUTLINE} strokeWidth={3.2} />
        <ellipse cx={40} cy={0} rx={3} ry={11} fill="#dc2626" />
        {/* Rope lashing to bamboo */}
        <line x1={-12} y1={-12} x2={-4} y2={14} stroke="#78350f" strokeWidth={4} />
        <line x1={-4} y1={-12} x2={-12} y2={14} stroke="#78350f" strokeWidth={4} />

        {/* Feedback screech shockwaves */}
        {feedbackWaves && (
          <g>
            {[0, 1, 2].map((w) => {
              const rOff = 56 + w * 18 + pulse;
              return (
                <path
                  key={w}
                  d={`M ${rOff} ${-18 - w * 8} Q ${rOff + 14} 0 ${rOff} ${18 + w * 8}`}
                  fill="none"
                  stroke={w % 2 === 0 ? "#ef4444" : "#facc15"}
                  strokeWidth={3.6}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}
      </g>
    </g>
  );
};

/**
 * Repair shop soldering iron (সোল্ডারিং আয়রন / রাংঝাল) with optional glowing hot tip & rising smoke.
 */
export const SolderingIronProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  hot?: boolean;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, hot = false }) => {
  const frame = useCurrentFrame();

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Power cord tail */}
      <path d="M -42 0 C -58 6, -64 -10, -76 -4" fill="none" stroke={OUTLINE} strokeWidth={3.4} strokeLinecap="round" />
      {/* Wooden/Bakelite handle */}
      <rect x={-42} y={-8} width={36} height={16} rx={5} fill="#78350f" stroke={OUTLINE} strokeWidth={3.4} />
      <rect x={-12} y={-9} width={8} height={18} rx={2} fill="#dc2626" stroke={OUTLINE} strokeWidth={2.4} />
      {/* Metal barrel shaft */}
      <rect x={-4} y={-4} width={34} height={8} rx={2} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3} />
      {/* Pointed copper soldering tip */}
      <polygon
        points="30,-4 48,0 30,4"
        fill={hot ? "#fb923c" : "#d97706"}
        stroke={OUTLINE}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      {hot && (
        <g>
          <circle cx={46} cy={0} r={8} fill="#fde047" opacity={0.45} />
          {[0, 1].map((i) => {
            const cyc = ((frame + i * 20) % 44) / 44;
            const sy = -8 - cyc * 32;
            const sx = 44 + Math.sin(cyc * Math.PI * 2 + i) * 5;
            const alpha = Math.sin(cyc * Math.PI) * 0.6;
            return (
              <path
                key={i}
                d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx - 4).toFixed(1)} ${(sy - 8).toFixed(1)} ${sx.toFixed(1)} ${(sy - 16).toFixed(1)}`}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={2.2}
                strokeLinecap="round"
                opacity={alpha.toFixed(2)}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

/**
 * Precision steel tweezers (চিমটা) for radio & spring repair.
 */
export const TweezersProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <path
      d="M -30 0 L 28 -7 L 28 -3 L -20 0 L 28 3 L 28 7 Z"
      fill="#cbd5e1"
      stroke={OUTLINE}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
    <line x1={-16} y1={0} x2={12} y2={-3} stroke="#ffffff" strokeWidth={1.4} opacity={0.75} />
  </g>
);

/**
 * Classic mechanic's screwdriver (স্ক্রু-ড্রাইভার).
 */
export const ScrewdriverProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-36} y={-7.5} width={30} height={15} rx={5} fill="#dc2626" stroke={OUTLINE} strokeWidth={3.4} />
    <line x1={-30} y1={-3} x2={-12} y2={-3} stroke="#fca5a5" strokeWidth={2} strokeLinecap="round" />
    <rect x={-6} y={-3} width={34} height={6} rx={1.5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.8} />
    <polygon points="28,-3.5 36,-2 36,2 28,3.5" fill="#475569" stroke={OUTLINE} strokeWidth={2} />
  </g>
);

/**
 * Classroom chalk box (চকের বাক্স) — full with white chalk sticks or mysteriously empty!
 */
export const ChalkBoxProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  empty?: boolean;
}> = ({ x = 0, y = 0, scale = 1, empty = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={22} rx={36} ry={7} fill="rgba(2, 6, 23, 0.25)" />
    {/* Open back flap */}
    <path d="M -28 -14 L -24 -32 L 24 -32 L 28 -14 Z" fill="#eab308" stroke={OUTLINE} strokeWidth={3.2} />
    {/* Interior opening */}
    <rect x={-26} y={-14} width={52} height={14} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.4} />

    {!empty ? (
      /* Rows of white chalk sticks inside */
      <g>
        {[-18, -10, -2, 6, 14].map((cx, i) => (
          <rect
            key={i}
            x={cx}
            y={-22 + (i % 2) * 2}
            width={6}
            height={18}
            rx={2}
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={1.8}
          />
        ))}
      </g>
    ) : (
      /* Subtle white chalk powder speck inside empty box */
      <ellipse cx={0} cy={-7} rx={14} ry={3} fill="#e2e8f0" opacity={0.32} />
    )}

    {/* Cardboard front face */}
    <rect x={-28} y={-8} width={56} height={28} rx={3} fill="#facc15" stroke={OUTLINE} strokeWidth={3.6} />
    <rect x={-22} y={-2} width={44} height={16} rx={2} fill="#1d4ed8" />
    <text
      x={0}
      y={10}
      textAnchor="middle"
      fill="#ffffff"
      fontSize={11}
      fontWeight={800}
      fontFamily="Hind Siliguri, sans-serif"
    >
      চক
    </text>
  </g>
);

/**
 * Single cylindrical white chalk piece (চক).
 */
export const ChalkPieceProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  length?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, length = 34 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <rect
      x={-length / 2}
      y={-5}
      width={length}
      height={10}
      rx={3.5}
      fill="#f8fafc"
      stroke={OUTLINE}
      strokeWidth={3}
    />
    <line x1={-length / 2 + 4} y1={1.5} x2={length / 2 - 4} y2={1.5} stroke="#cbd5e1" strokeWidth={2} />
  </g>
);

/**
 * Open school notebook showing 8 groups of 7 tally strokes (`৭ × ৮ = ৫৬`).
 */
export const NotebookWithTallyProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <ellipse cx={0} cy={46} rx={78} ry={10} fill="rgba(2, 6, 23, 0.25)" />
    {/* Cover binding */}
    <rect x={-72} y={-44} width={144} height={90} rx={5} fill="#0284c7" stroke={OUTLINE} strokeWidth={4} />
    {/* Left & right open pages */}
    <rect x={-66} y={-38} width={65} height={78} rx={2} fill="#fefce8" stroke={OUTLINE} strokeWidth={2.6} />
    <rect x={1} y={-38} width={65} height={78} rx={2} fill="#fefce8" stroke={OUTLINE} strokeWidth={2.6} />
    {/* Center stitch spine */}
    <line x1={0} y1={-38} x2={0} y2={40} stroke={OUTLINE} strokeWidth={2.8} />

    {/* Ruled lines */}
    {[-22, -8, 6, 20, 32].map((ly) => (
      <g key={ly} stroke="#cbd5e1" strokeWidth={1.4}>
        <line x1={-62} y1={ly} x2={-4} y2={ly} />
        <line x1={4} y1={ly} x2={62} y2={ly} />
      </g>
    ))}

    {/* 8 groups of 7 tally strokes (4 groups on left page, 4 groups on right page) */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((grp) => {
      const isRight = grp >= 4;
      const row = grp % 4;
      const gx = isRight ? 12 : -56;
      const gy = -28 + row * 15;
      return (
        <g key={grp} transform={`translate(${gx}, ${gy})`}>
          {/* 5-bar gate (4 vertical + diagonal slash) + 2 extra strokes = 7! */}
          {[0, 5, 10, 15].map((sx) => (
            <line key={sx} x1={sx} y1={0} x2={sx} y2={10} stroke="#1e3a8a" strokeWidth={2} strokeLinecap="round" />
          ))}
          <line x1={-2} y1={8} x2={17} y2={2} stroke="#dc2626" strokeWidth={2} strokeLinecap="round" />
          <line x1={23} y1={0} x2={23} y2={10} stroke="#1e3a8a" strokeWidth={2} strokeLinecap="round" />
          <line x1={28} y1={0} x2={28} y2={10} stroke="#1e3a8a" strokeWidth={2} strokeLinecap="round" />
        </g>
      );
    })}

    {/* Answer summary at bottom right */}
    <text
      x={34}
      y={36}
      textAnchor="middle"
      fill="#b91c1c"
      fontSize={10.5}
      fontWeight={800}
      fontFamily="Hind Siliguri, sans-serif"
    >
      ৭ × ৮ = ৫৬
    </text>
  </g>
);
