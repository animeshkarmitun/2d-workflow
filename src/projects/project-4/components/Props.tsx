import React from "react";
import { useCurrentFrame } from "remotion";

const OUTLINE = "#0f172a";

/**
 * Animated 4-point sparkle stars for freshly washed shining cups, shiny mug, & coins.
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
            strokeWidth={3.4}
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
            strokeWidth={3.4}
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
 * Habib's iconic Tin/Enamel Mug (টিনের মগ):
 * - `dented={false}`: shiny new enamel/tin mug in 30-year flashback (S54-S56)
 * - `dented={true}`: visibly dented, battered, scuffed tin mug in present day (S12-S80)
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
      {/* Steam wisps */}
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

      {/* Mug Handle */}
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
        </>
      )}

      {dented ? (
        /* Dented, scuffed tin mug */
        <g>
          {/* Deformed dented body */}
          <path
            d="M -21 -21 L 20 -19 L 17 -5 L 11 4 L 19 13 L 18 22 C 14 25, -15 25, -19 22 L -17 6 L -22 -4 Z"
            fill="#cbd5e1"
            stroke={OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          {/* Right-side cel shadow & dent crease */}
          <path
            d="M 5 -18 L 19 -18 L 16 -5 L 10 4 L 18 13 L 17 21 L 5 22 Z"
            fill="#94a3b8"
            opacity={0.7}
          />
          {/* Deep dent shading & rust/scuff marks */}
          <path
            d="M 9 -4 Q 15 3 11 10"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <path
            d="M -16 2 Q -10 8 -14 14"
            fill="none"
            stroke="#475569"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <ellipse cx={-6} cy={12} rx={6} ry={3.5} fill="#78350f" opacity={0.42} />
          <ellipse cx={6} cy={-6} rx={4} ry={2.5} fill="#78350f" opacity={0.35} />
          {/* Chipped dark-blue enamel rim */}
          <path
            d="M -21 -21 Q 0 -17 20 -19"
            fill="none"
            stroke="#1e3a8a"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <ellipse
            cx={0}
            cy={-20}
            rx={20}
            ry={4.8}
            fill={hasTea ? "#92400e" : "#64748b"}
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          {hasTea && <ellipse cx={0} cy={-19.5} rx={15} ry={2.8} fill="#d97706" opacity={0.7} />}
        </g>
      ) : (
        /* Shiny new enamel/tin mug (30-year flashback) */
        <g>
          <path
            d="M -21 -21 L 21 -21 L 19 22 C 19 25, -19 25, -19 22 Z"
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={3.8}
          />
          {/* Subtle right cel-shading */}
          <path
            d="M 8 -20 L 20 -20 L 18 22 L 8 23 Z"
            fill="#cbd5e1"
            opacity={0.65}
          />
          {/* Glossy vertical shine */}
          <rect x={-14} y={-14} width={6} height={31} rx={3} fill="#ffffff" opacity={0.9} />
          {/* Crisp cobalt-blue enamel rim */}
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
          {hasTea && <ellipse cx={0} cy={-20} rx={16} ry={3} fill="#f59e0b" opacity={0.8} />}
          <SparkleStars
            positions={[
              { x: -16, y: -24, scale: 0.65, phase: 0.2 },
              { x: 18, y: -12, scale: 0.52, phase: 1.5 },
            ]}
          />
        </g>
      )}

      {heldByHand !== "none" && (
        <g transform={`scale(${handFlip}, 1)`}>
          <path
            d="M 18 -6 C 29 -8, 35 2, 32 16 C 29 22, 21 20, 17 14 Z"
            fill={skinTone}
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          <path
            d="M 15 -12 C 23 -16, 28 -9, 22 -4 C 19 -2, 15 -4, 15 -12 Z"
            fill={skinTone}
            stroke={OUTLINE}
            strokeWidth={2.6}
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
 * Shattered glass teacup shards + spilled tea puddle on dirt floor.
 */
export const BrokenGlassProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  spread?: number;
}> = ({ x = 0, y = 0, scale = 1, spread = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse
      cx={0}
      cy={4}
      rx={44 * spread}
      ry={12 * spread}
      fill="#78350f"
      opacity={0.78}
    />
    <ellipse
      cx={14 * spread}
      cy={8}
      rx={22 * spread}
      ry={7 * spread}
      fill="#92400e"
      opacity={0.72}
    />
    <path
      d="M -18 -2 Q -4 10 12 2 L 8 8 Q -6 14 -20 4 Z"
      fill="#e0f2fe"
      stroke={OUTLINE}
      strokeWidth={2.4}
    />
    {[
      { sx: -28, sy: -4, pts: "-6,4 4,-6 8,5", rot: -18 },
      { sx: 22, sy: -3, pts: "-5,3 6,-5 7,6", rot: 25 },
      { sx: -6, sy: 10, pts: "-7,2 2,-5 6,4", rot: 10 },
      { sx: 36, sy: 7, pts: "-4,2 4,-3 3,4", rot: -32 },
      { sx: -40, sy: 6, pts: "-4,3 3,-4 5,3", rot: 40 },
    ].map((sh, i) => (
      <g
        key={i}
        transform={`translate(${(sh.sx * spread).toFixed(1)}, ${sh.sy}) rotate(${sh.rot})`}
      >
        <polygon
          points={sh.pts}
          fill="#bae6fd"
          stroke={OUTLINE}
          strokeWidth={2}
        />
        <line x1={-2} y1={1} x2={3} y2={-2} stroke="#ffffff" strokeWidth={1.3} />
      </g>
    ))}
  </g>
);

/**
 * Village bucket with curved handle, optional water & cups inside, and animated splashes.
 */
export const WaterBucketProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  filled?: boolean;
  splashing?: boolean;
  hasCupsInside?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  filled = true,
  splashing = false,
  hasCupsInside = false,
}) => {
  const frame = useCurrentFrame();
  const splashBob = splashing ? Math.abs(Math.sin(frame * 0.42)) * 8 : 0;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      <ellipse cx={0} cy={38} rx={36} ry={8} fill="rgba(2, 6, 23, 0.34)" />
      <path
        d="M -28 -26 C -26 -54, 26 -54, 28 -26"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d="M -28 -26 C -26 -54, 26 -54, 28 -26"
        fill="none"
        stroke="#94a3b8"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <path
        d="M -30 -26 L 30 -26 L 23 34 C 22 38, -22 38, -23 34 Z"
        fill="#0284c7"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      <path d="M -20 -20 L -15 30 L -8 30 L -11 -20 Z" fill="#38bdf8" opacity={0.42} />
      <line x1={-27} y1={-4} x2={27} y2={-4} stroke={OUTLINE} strokeWidth={2.2} opacity={0.45} />
      <line x1={-25} y1={14} x2={25} y2={14} stroke={OUTLINE} strokeWidth={2.2} opacity={0.45} />
      <ellipse
        cx={0}
        cy={-26}
        rx={30}
        ry={7.5}
        fill="#0369a1"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      {filled && (
        <ellipse cx={0} cy={-24} rx={25} ry={5.5} fill="#7dd3fc" opacity={0.9} />
      )}
      {hasCupsInside && (
        <g>
          <rect
            x={-14}
            y={-32}
            width={13}
            height={11}
            rx={2}
            fill="rgba(224, 242, 254, 0.85)"
            stroke={OUTLINE}
            strokeWidth={2.2}
            transform="rotate(-12 -8 -26)"
          />
          <rect
            x={2}
            y={-31}
            width={13}
            height={11}
            rx={2}
            fill="rgba(224, 242, 254, 0.85)"
            stroke={OUTLINE}
            strokeWidth={2.2}
            transform="rotate(14 8 -25)"
          />
        </g>
      )}
      {splashing && (
        <g fill="#bae6fd" stroke="#0284c7" strokeWidth={1.4}>
          <circle cx={-18} cy={-38 - splashBob} r={3.5} />
          <circle cx={0} cy={-44 - splashBob * 1.2} r={4} />
          <circle cx={18} cy={-36 - splashBob * 0.8} r={3.2} />
        </g>
      )}
    </g>
  );
};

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
        <path
          d="M 0 60 L 0 74 C 0 86, 18 86, 18 74"
          fill="none"
          stroke="#78350f"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <path
          d="M -68 -14 C -58 -62, 58 -62, 68 -14 Q 34 -24 0 -14 Q -34 -24 -68 -14 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={4}
        />
        <line x1={-28} y1={-50} x2={-22} y2={-17} stroke={OUTLINE} strokeWidth={2.2} />
        <line x1={28} y1={-50} x2={22} y2={-17} stroke={OUTLINE} strokeWidth={2.2} />
      </g>
    ) : (
      <g>
        <line x1={0} y1={-76} x2={0} y2={-62} stroke="#94a3b8" strokeWidth={4.5} strokeLinecap="round" />
        <path
          d="M -4 -62 L 4 -62 L 10 38 C 4 44, -4 44, -10 38 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        <rect x={-9} y={-8} width={18} height={6} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={1.8} />
        <path
          d="M 0 40 L 0 60 C 0 74, 18 74, 18 62"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={8.5}
          strokeLinecap="round"
        />
        <path
          d="M 0 40 L 0 60 C 0 74, 18 74, 18 62"
          fill="none"
          stroke="#78350f"
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      </g>
    )}
  </g>
);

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
      <rect
        x={-26}
        y={-22}
        width={52}
        height={40}
        rx={6}
        fill="#b45309"
        stroke={OUTLINE}
        strokeWidth={3.6}
      />
      <rect
        x={-21}
        y={-17}
        width={42}
        height={30}
        rx={4}
        fill="#fef3c7"
        stroke={OUTLINE}
        strokeWidth={2.2}
      />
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
      {lit && (
        <circle
          cx={0}
          cy={2}
          r={88 * flicker}
          fill="rgba(253, 224, 71, 0.22)"
        />
      )}
      <circle cx={0} cy={-44} r={6} fill="none" stroke={OUTLINE} strokeWidth={3} />
      <path
        d="M -22 -14 C -24 -42, 24 -42, 22 -14"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={3}
      />
      <path
        d="M -16 -24 L 16 -24 L 10 -36 L -10 -36 Z"
        fill="#991b1b"
        stroke={OUTLINE}
        strokeWidth={3}
      />
      <ellipse
        cx={0}
        cy={0}
        rx={19}
        ry={22}
        fill={lit ? "rgba(254, 240, 138, 0.85)" : "rgba(203, 213, 225, 0.45)"}
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      {lit && (
        <g transform={`scale(${flicker.toFixed(2)})`}>
          <path d="M 0 -13 C -7 -3, -6 7, 0 9 C 6 7, 7 -3, 0 -13 Z" fill="#f97316" />
          <path d="M 0 -8 C -3 -1, -3 5, 0 7 C 3 5, 3 -1, 0 -8 Z" fill="#fef08a" />
        </g>
      )}
      <path d="M -21 -14 L -24 18 M 21 -14 L 24 18" stroke={OUTLINE} strokeWidth={2.5} />
      <path
        d="M -22 20 L 22 20 L 26 34 C 26 38, -26 38, -26 34 Z"
        fill="#b91c1c"
        stroke={OUTLINE}
        strokeWidth={3.5}
      />
      <rect x={-16} y={16} width={32} height={6} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={2.4} />
    </g>
  );
};

/**
 * Curved-hook bamboo walking cane for Dadu (Rahim Dadu).
 */
export const BambooCaneProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <path
      d="M 16 -46 C 16 -64, 0 -64, 0 -46 L 0 76"
      fill="none"
      stroke={OUTLINE}
      strokeWidth={11}
      strokeLinecap="round"
    />
    <path
      d="M 16 -46 C 16 -64, 0 -64, 0 -46 L 0 76"
      fill="none"
      stroke="#92400e"
      strokeWidth={6.5}
      strokeLinecap="round"
    />
    {[-12, 20, 50].map((ny) => (
      <line key={ny} x1={-3.5} y1={ny} x2={3.5} y2={ny} stroke="#451a03" strokeWidth={2.4} />
    ))}
    <rect x={-4} y={71} width={8} height={8} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
  </g>
);

/**
 * Painted village tin cashbox (টিনের ক্যাশবাক্স) for tea-stall counter.
 */
export const TinCashboxProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  openLid?: boolean;
  coinsInside?: boolean;
}> = ({
  x = 0,
  y = 0,
  scale = 1,
  rot = 0,
  openLid = false,
  coinsInside = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {/* Contact shadow */}
    <ellipse cx={0} cy={22} rx={44} ry={7} fill="rgba(2, 6, 23, 0.3)" />

    {openLid && (
      <g>
        {/* Open hinged lid tilted back */}
        <path
          d="M -38 -10 L -32 -42 L 32 -42 L 38 -10 Z"
          fill="#0f766e"
          stroke={OUTLINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <rect x={-10} y={-48} width={20} height={7} rx={2} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.2} />
        {/* Dark interior cavity */}
        <rect x={-34} y={-10} width={68} height={14} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2.8} />
        {coinsInside && (
          <g>
            {[
              { cx: -18, cy: -4, fill: "#e2e8f0" },
              { cx: -6, cy: -3, fill: "#fbbf24" },
              { cx: 7, cy: -5, fill: "#e2e8f0" },
              { cx: 19, cy: -3, fill: "#cbd5e1" },
              { cx: 0, cy: -7, fill: "#fde047" },
            ].map((c, idx) => (
              <ellipse
                key={idx}
                cx={c.cx}
                cy={c.cy}
                rx={7}
                ry={3.5}
                fill={c.fill}
                stroke={OUTLINE}
                strokeWidth={1.8}
              />
            ))}
          </g>
        )}
      </g>
    )}

    {/* Cashbox base */}
    <rect
      x={-38}
      y={-6}
      width={76}
      height={28}
      rx={4}
      fill="#115e59"
      stroke={OUTLINE}
      strokeWidth={3.8}
    />
    {/* Metallic corner braces */}
    <rect x={-38} y={-6} width={10} height={28} rx={2} fill="#0d9488" stroke={OUTLINE} strokeWidth={2} opacity={0.6} />
    <rect x={28} y={-6} width={10} height={28} rx={2} fill="#0d9488" stroke={OUTLINE} strokeWidth={2} opacity={0.6} />

    {!openLid && (
      <g>
        {/* Closed lid */}
        <rect
          x={-40}
          y={-18}
          width={80}
          height={14}
          rx={4}
          fill="#14b8a6"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        {/* Top carry handle */}
        <path d="M -12 -18 L -12 -25 L 12 -25 L 12 -18" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
      </g>
    )}

    {/* Front brass latch & keyhole */}
    <rect x={-9} y={-4} width={18} height={14} rx={2} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2.4} />
    <circle cx={0} cy={3} r={2.2} fill={OUTLINE} />
  </g>
);

/**
 * Classic 8-anna coin (আট আনা / ৫০ পয়সা) with milled silver rim & optional label.
 */
export const CoinProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  sparkling?: boolean;
  label?: string;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, sparkling = false, label }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <circle cx={0} cy={0} r={22} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={3.6} />
    <circle cx={0} cy={0} r={17} fill="#e2e8f0" stroke="#64748b" strokeWidth={1.8} strokeDasharray="3 2.5" />
    {/* Glossy coin highlight */}
    <path d="M -11 -11 A 15 15 0 0 1 8 -13" fill="none" stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round" />
    {label ? (
      <text
        x={0}
        y={5}
        textAnchor="middle"
        fill="#1e293b"
        fontSize={12}
        fontWeight={800}
        fontFamily="Hind Siliguri, sans-serif"
      >
        {label}
      </text>
    ) : (
      <text
        x={0}
        y={6}
        textAnchor="middle"
        fill="#334155"
        fontSize={14}
        fontWeight={800}
        fontFamily="Hind Siliguri, sans-serif"
      >
        ৮
      </text>
    )}
    {sparkling && (
      <SparkleStars
        positions={[
          { x: -18, y: -18, scale: 0.55, phase: 0.1 },
          { x: 18, y: 14, scale: 0.48, phase: 1.4 },
        ]}
      />
    )}
  </g>
);

/**
 * Aluminium milk pot (দুধের পাতিল) with boiling-over foam & steam for S69-S71.
 */
export const MilkPotProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  boilingOver?: boolean;
  foamLevel?: number;
}> = ({ x = 0, y = 0, scale = 1, boilingOver = false, foamLevel = 1 }) => {
  const frame = useCurrentFrame();
  const bubble = Math.sin(frame * 0.45) * 3.5;
  const fLvl = Math.max(0, Math.min(1.4, foamLevel));

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Steam wisps */}
      <g opacity={boilingOver ? 0.78 : 0.48}>
        {[0, 1, 2].map((i) => {
          const cycle = ((frame + i * 16) % 48) / 48;
          const sy = -30 - cycle * 52;
          const sx = (i - 1) * 14 + Math.sin(cycle * Math.PI * 2) * 5;
          const alpha = Math.sin(cycle * Math.PI);
          return (
            <path
              key={i}
              d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${(sx - 6).toFixed(1)} ${(sy - 11).toFixed(1)} ${sx.toFixed(1)} ${(sy - 22).toFixed(1)}`}
              fill="none"
              stroke="#f8fafc"
              strokeWidth={3}
              strokeLinecap="round"
              opacity={alpha.toFixed(2)}
            />
          );
        })}
      </g>

      {/* Side loop handles */}
      <path d="M -36 -8 C -48 -8, -48 6, -35 8" fill="none" stroke={OUTLINE} strokeWidth={5.5} strokeLinecap="round" />
      <path d="M 36 -8 C 48 -8, 48 6, 35 8" fill="none" stroke={OUTLINE} strokeWidth={5.5} strokeLinecap="round" />

      {/* Aluminium Pot Body */}
      <path
        d="M -35 -18 L 35 -18 L 38 14 C 38 30, -38 30, -38 14 Z"
        fill="#cbd5e1"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Soot darkening at bottom */}
      <path
        d="M -36 14 C -36 29, 36 29, 36 14 L 30 22 C 14 27, -14 27, -30 22 Z"
        fill="#334155"
        opacity={0.55}
      />
      {/* Rim */}
      <ellipse cx={0} cy={-18} rx={36} ry={8} fill="#94a3b8" stroke={OUTLINE} strokeWidth={3.6} />

      {/* Creamy Milk inside */}
      <ellipse cx={0} cy={-17} rx={31} ry={6} fill="#fefce8" />

      {/* Boiling Over Foam & Spill Drips */}
      {boilingOver && (
        <g>
          {/* Rising bubbly milk froth dome */}
          <g transform={`translate(0, ${(-4 * fLvl + bubble * 0.5).toFixed(1)}) scale(${(0.85 + 0.25 * fLvl).toFixed(2)})`}>
            <circle cx={-18} cy={-18} r={11} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.6} />
            <circle cx={18} cy={-18} r={11} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.6} />
            <circle cx={0} cy={-23} r={14} fill="#fefce8" stroke={OUTLINE} strokeWidth={2.6} />
            <circle cx={-7} cy={-26} r={5} fill="#ffffff" />
            <circle cx={9} cy={-24} r={4.5} fill="#ffffff" />
          </g>
          {/* Milk overflowing down sides of pot */}
          <path
            d={`M -34 -16 C -39 -2, -35 12, -31 ${(18 + 10 * fLvl).toFixed(1)} C -28 ${(22 + 10 * fLvl).toFixed(1)}, -24 12, -25 -12 Z`}
            fill="#ffffff"
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
          <path
            d={`M 16 -14 C 24 0, 22 14, 26 ${(22 + 8 * fLvl).toFixed(1)} C 30 ${(24 + 8 * fLvl).toFixed(1)}, 34 8, 34 -14 Z`}
            fill="#ffffff"
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
          <path
            d="M -6 -13 C -8 2, -3 10, 1 12 C 5 10, 7 -2, 6 -13 Z"
            fill="#fefce8"
            stroke={OUTLINE}
            strokeWidth={2.2}
          />
          {/* Sizzling droplets */}
          <circle cx={-28} cy={30 + ((frame * 2) % 14)} r={3} fill="#ffffff" stroke={OUTLINE} strokeWidth={1.4} />
          <circle cx={26} cy={28 + ((frame * 2 + 7) % 14)} r={2.8} fill="#ffffff" stroke={OUTLINE} strokeWidth={1.4} />
        </g>
      )}
    </g>
  );
};

/**
 * Twin Sugar & Salt Glass Jars (চিনি ও লবণের বয়াম):
 * - `labeled={false}`: completely identical unlabeled jars
 * - `labeled={true}`: handwritten uneven paper labels 'চিনি' & 'লবন' (deliberate spelling 'লবন' for S72-S74)
 */
export const SugarSaltJarsProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  labeled?: boolean;
}> = ({ x = 0, y = 0, scale = 1, labeled = false }) => {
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
            strokeWidth={3.4}
          />
          <rect x={-19} y={-6} width={38} height={38} rx={5} fill="#f8fafc" />
          <rect x={-20} y={-38} width={40} height={12} rx={3} fill="#1e293b" stroke={OUTLINE} strokeWidth={3} />
          {labeled && (
            <g transform={`translate(0, 8) rotate(${jar.tilt})`}>
              {/* Uneven hand-torn paper label */}
              <path
                d="M -18 -11 L 17 -12 L 19 10 L -16 11 Z"
                fill="#fef3c7"
                stroke={OUTLINE}
                strokeWidth={2}
              />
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
    {/* Top carry handle */}
    <path d="M -10 -34 C -10 -46, 10 -46, 10 -34" fill="none" stroke={OUTLINE} strokeWidth={4.5} strokeLinecap="round" />
    {/* Side locking metal straps */}
    <rect x={-22} y={-24} width={6} height={54} rx={2} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.4} />
    <rect x={16} y={-24} width={6} height={54} rx={2} fill="#94a3b8" stroke={OUTLINE} strokeWidth={2.4} />
    {/* 3 stacked steel tiers */}
    {[14, -4, -22].map((ty, idx) => (
      <g key={idx}>
        <rect
          x={-18}
          y={ty}
          width={36}
          height={18}
          rx={3}
          fill="#e2e8f0"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        <rect x={-13} y={ty + 2} width={7} height={14} fill="#ffffff" opacity={0.7} />
        <rect x={8} y={ty + 2} width={8} height={14} fill="#94a3b8" opacity={0.45} />
      </g>
    ))}
    {/* Lid cap */}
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
    {onGround && (
      <ellipse cx={0} cy={22} rx={44} ry={8} fill="rgba(2, 6, 23, 0.28)" />
    )}
    {/* Wooden outer frame */}
    <rect
      x={-36}
      y={-26}
      width={72}
      height={52}
      rx={4}
      fill="#92400e"
      stroke={OUTLINE}
      strokeWidth={3.6}
    />
    {/* Slate stone writing surface */}
    <rect
      x={-29}
      y={-19}
      width={58}
      height={38}
      rx={2}
      fill="#1e293b"
      stroke={OUTLINE}
      strokeWidth={2.4}
    />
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
    {/* Small white chalk stick */}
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
 * Nupur's red hair ribbon bow (লাল ফিতা), intact or chewed by Kalachan.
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
        {/* Crumpled, frayed chewed ribbon */}
        <path
          d="M -14 -4 Q -6 -10 0 -2 Q 10 -12 16 -2 L 10 8 Q 2 3 -5 9 L -16 4 Z"
          fill="#dc2626"
          stroke={OUTLINE}
          strokeWidth={2.6}
        />
        <path d="M -4 4 L -12 18 M 4 4 L 11 16" stroke="#ef4444" strokeWidth={3.5} strokeLinecap="round" />
        <ellipse cx={6} cy={1} rx={4} ry={2.5} fill="#991b1b" opacity={0.65} />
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

/**
 * Bengali newspaper (খবরের কাগজ) for Jalal Master, intact or chewed by Kalachan.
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
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        {/* Masthead bar */}
        <rect x={-19} y={-24} width={chewed ? 26 : 38} height={8} rx={1} fill="#1e293b" />
        {/* Article column lines */}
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
          strokeWidth={3.4}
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
 * Crispy golden village tea-stall biscuit(s) (বিস্কুট).
 */
export const BiscuitProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  count?: number;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, count = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    {Array.from({ length: Math.min(3, count) }, (_, i) => (
      <g key={i} transform={`translate(${i * 12}, ${-i * 5}) rotate(${i * 8})`}>
        <rect
          x={-15}
          y={-10}
          width={30}
          height={20}
          rx={5}
          fill="#f59e0b"
          stroke={OUTLINE}
          strokeWidth={2.8}
        />
        <rect x={-12} y={-7} width={24} height={14} rx={3} fill="#fbbf24" opacity={0.55} />
        {[-7, 0, 7].map((bx) => (
          <g key={bx} fill="#92400e">
            <circle cx={bx} cy={-3} r={1.3} />
            <circle cx={bx} cy={3} r={1.3} />
          </g>
        ))}
      </g>
    ))}
  </g>
);
