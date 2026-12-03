import React from "react";
import { useCurrentFrame } from "remotion";

const OUTLINE = "#0f172a";

/**
 * Animated 4-point sparkle stars for freshly washed shining cups & clean stall (S36).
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
  const isRight = heldByHand === "right";
  const handFlip = heldByHand === "left" ? -1 : 1;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Steam wisps rising from hot tea */}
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

      {/* Optional ceramic handle */}
      {variant === "ceramic" && (
        <path
          d="M 15 -10 C 27 -10, 27 10, 14 11"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={6.5}
          strokeLinecap="round"
        />
      )}
      {variant === "ceramic" && (
        <path
          d="M 15 -10 C 27 -10, 27 10, 14 11"
          fill="none"
          stroke="#f8fafc"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
      )}

      {/* Cup body */}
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
          {/* Glass vertical flutes & rim highlight */}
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
          {hasTea && <ellipse cx={0} cy={-16} rx={15} ry={3.8} fill="#b45309" stroke={OUTLINE} strokeWidth={2.5} />}
        </g>
      )}

      {/* Articulated fingers & thumb when held by hand */}
      {heldByHand !== "none" && (
        <g transform={`scale(${handFlip}, 1)`}>
          {/* Palm & wrist cuff at side */}
          <path
            d="M 13 -6 C 24 -8, 30 2, 27 16 C 24 22, 16 20, 12 14 Z"
            fill={skinTone}
            stroke={OUTLINE}
            strokeWidth={3.2}
          />
          {/* Thumb on upper rim */}
          <path
            d="M 10 -12 C 18 -16, 23 -9, 17 -4 C 14 -2, 10 -4, 10 -12 Z"
            fill={skinTone}
            stroke={OUTLINE}
            strokeWidth={2.6}
          />
          {/* Distinct wrapped fingers */}
          {[-2, 5, 12].map((fy, idx) => (
            <rect
              key={idx}
              x={isRight ? 4 : 4}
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
 * Shattered glass teacup shards + spilled tea puddle on dirt floor (S08, S09).
 */
export const BrokenGlassProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  spread?: number;
}> = ({ x = 0, y = 0, scale = 1, spread = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Spilled hot tea puddle */}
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
    {/* Broken glass rim crescent */}
    <path
      d="M -18 -2 Q -4 10 12 2 L 8 8 Q -6 14 -20 4 Z"
      fill="#e0f2fe"
      stroke={OUTLINE}
      strokeWidth={2.4}
    />
    {/* Scattered sharp glass shards */}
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
      {/* Ground contact shadow */}
      <ellipse cx={0} cy={38} rx={36} ry={8} fill="rgba(2, 6, 23, 0.34)" />

      {/* Handle behind/over rim */}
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

      {/* Bucket main body */}
      <path
        d="M -30 -26 L 30 -26 L 23 34 C 22 38, -22 38, -23 34 Z"
        fill="#0284c7"
        stroke={OUTLINE}
        strokeWidth={4}
      />
      {/* Highlight & ribbed rings */}
      <path d="M -20 -20 L -15 30 L -8 30 L -11 -20 Z" fill="#38bdf8" opacity={0.42} />
      <line x1={-27} y1={-4} x2={27} y2={-4} stroke={OUTLINE} strokeWidth={2.2} opacity={0.45} />
      <line x1={-25} y1={14} x2={25} y2={14} stroke={OUTLINE} strokeWidth={2.2} opacity={0.45} />

      {/* Rim */}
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
        {/* Shaft & wooden J-handle */}
        <line x1={0} y1={-46} x2={0} y2={62} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
        <path
          d="M 0 60 L 0 74 C 0 86, 18 86, 18 74"
          fill="none"
          stroke="#78350f"
          strokeWidth={6}
          strokeLinecap="round"
        />
        {/* Domed black canopy */}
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
        {/* Tip ferrule */}
        <line x1={0} y1={-76} x2={0} y2={-62} stroke="#94a3b8" strokeWidth={4.5} strokeLinecap="round" />
        {/* Folded cloth cone */}
        <path
          d="M -4 -62 L 4 -62 L 10 38 C 4 44, -4 44, -10 38 Z"
          fill="#1e293b"
          stroke={OUTLINE}
          strokeWidth={3.6}
        />
        {/* Retaining strap */}
        <rect x={-9} y={-8} width={18} height={6} rx={2} fill="#475569" stroke={OUTLINE} strokeWidth={1.8} />
        {/* Wooden J-handle */}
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
      {/* Telescopic antenna */}
      <line x1={-16} y1={-22} x2={-28} y2={-58} stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
      <line x1={-16} y1={-22} x2={-28} y2={-58} stroke="#cbd5e1" strokeWidth={2} strokeLinecap="round" />
      <circle cx={-28} cy={-58} r={3} fill="#94a3b8" stroke={OUTLINE} strokeWidth={1.5} />

      {/* Main casing */}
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
      {/* Cream faceplate */}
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
      {/* Speaker grille bars */}
      {[-12, -7, -2, 3].map((gy) => (
        <line key={gy} x1={-16} y1={gy} x2={4} y2={gy} stroke="#451a03" strokeWidth={2.2} strokeLinecap="round" />
      ))}
      {/* Tuning dial */}
      <rect x={8} y={-13} width={10} height={22} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={1.6} />
      <line x1={9} y1={-3} x2={17} y2={-3} stroke="#ef4444" strokeWidth={2} />
      {/* Carry strap */}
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
      {/* Top hanging ring & wire bail */}
      <circle cx={0} cy={-44} r={6} fill="none" stroke={OUTLINE} strokeWidth={3} />
      <path
        d="M -22 -14 C -24 -42, 24 -42, 22 -14"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={3}
      />
      {/* Chimney cap */}
      <path
        d="M -16 -24 L 16 -24 L 10 -36 L -10 -36 Z"
        fill="#991b1b"
        stroke={OUTLINE}
        strokeWidth={3}
      />
      {/* Glass globe */}
      <ellipse
        cx={0}
        cy={0}
        rx={19}
        ry={22}
        fill={lit ? "rgba(254, 240, 138, 0.85)" : "rgba(203, 213, 225, 0.45)"}
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      {/* Flame inside globe */}
      {lit && (
        <g transform={`scale(${flicker.toFixed(2)})`}>
          <path
            d="M 0 -13 C -7 -3, -6 7, 0 9 C 6 7, 7 -3, 0 -13 Z"
            fill="#f97316"
          />
          <path
            d="M 0 -8 C -3 -1, -3 5, 0 7 C 3 5, 3 -1, 0 -8 Z"
            fill="#fef08a"
          />
        </g>
      )}
      {/* Protective side wire guards */}
      <path d="M -21 -14 L -24 18 M 21 -14 L 24 18" stroke={OUTLINE} strokeWidth={2.5} />
      {/* Kerosene tank base */}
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
    {/* Bamboo node marks */}
    {[-12, 20, 50].map((ny) => (
      <line key={ny} x1={-3.5} y1={ny} x2={3.5} y2={ny} stroke="#451a03" strokeWidth={2.4} />
    ))}
    {/* Rubber tip */}
    <rect x={-4} y={71} width={8} height={8} rx={2} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
  </g>
);
