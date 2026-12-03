import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CARTOON_SPRINGS, onTwos } from "../lib/cartoonMotion";

const SOFT_OUTLINE = "#1e293b";

/**
 * Deterministic pseudo-random number in [0, 1) from integer index and salt.
 */
function seededUnit(index: number, salt = 1): number {
  const n = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

// ---------------------------------------------------------------------------
// 1. FlyingBirds — distant flocks + optional SFX-reactive scatter trigger
// ---------------------------------------------------------------------------

export interface FlyingBirdsProps {
  count?: number;
  startX?: number;
  endX?: number;
  y?: number;
  scale?: number;
  color?: string;
  variant?: "flock" | "crows" | "vesper";
  /** Frame when birds get startled (e.g. synced to door slam / shout / thunder) */
  scatterAtFrame?: number;
  /** If true and scatterAtFrame is set, birds perch near y until startled */
  perchBeforeScatter?: boolean;
  startFrame?: number;
  durationFrames?: number;
  fps?: number;
  onTwosCadence?: boolean;
  opacity?: number;
}

export const FlyingBirds: React.FC<FlyingBirdsProps> = ({
  count = 5,
  startX = -100,
  endX = 2040,
  y = 175,
  scale = 1,
  color,
  variant = "flock",
  scatterAtFrame,
  perchBeforeScatter = false,
  startFrame = 0,
  durationFrames = 260,
  fps: fpsProp,
  onTwosCadence = true,
  opacity = 0.72,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps: configFps } = useVideoConfig();
  const fps = fpsProp ?? configFps;
  const f = onTwos(rawFrame, onTwosCadence);

  const defaultColor =
    variant === "crows" ? "#0f172a" : variant === "vesper" ? "#312e81" : "#334155";
  const fill = color ?? defaultColor;

  const birds = React.useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const s1 = seededUnit(i, 11);
      const s2 = seededUnit(i, 23);
      const s3 = seededUnit(i, 37);
      // V-formation bias for flocks, wider cluster for crows
      const offsetX =
        variant === "flock" ? -i * (34 + s1 * 18) : (s1 - 0.5) * 260;
      const offsetY =
        variant === "flock"
          ? (i % 2 === 0 ? 1 : -1) * Math.ceil(i / 2) * (16 + s2 * 8)
          : (s2 - 0.5) * 90;
      return {
        offsetX,
        offsetY,
        birdScale: (0.76 + s3 * 0.42) * scale,
        flapPhase: s1 * Math.PI * 2,
        flapSpeed: 0.34 + s2 * 0.14,
        scatterAngle: -Math.PI * (0.28 + s1 * 0.44),
        scatterSpeed: 11 + s3 * 7,
      };
    });
  }, [count, scale, variant]);

  const progress = Math.max(
    0,
    Math.min(1, (rawFrame - startFrame) / Math.max(1, durationFrames))
  );
  const baseGlideX = interpolate(progress, [0, 1], [startX, endX]);

  const scatterRel =
    scatterAtFrame !== undefined ? rawFrame - scatterAtFrame : -1;
  const isScattering = scatterAtFrame !== undefined && scatterRel >= 0;

  return (
    <g opacity={opacity}>
      {birds.map((b, idx) => {
        let bx = baseGlideX + b.offsetX;
        let by = y + b.offsetY + Math.sin(f * 0.08 + idx) * 6;
        let flap = Math.sin(f * b.flapSpeed + b.flapPhase);

        if (perchBeforeScatter && scatterAtFrame !== undefined) {
          const perchCenterX = (startX + endX) * 0.5 + b.offsetX * 0.7;
          const perchY = y + (idx % 2) * 8;
          if (!isScattering) {
            bx = perchCenterX;
            by = perchY;
            flap = 0; // Wings folded while perched
          } else {
            const burst = spring({
              frame: scatterRel,
              fps,
              config: CARTOON_SPRINGS.snappy,
            });
            const vx = Math.cos(b.scatterAngle) * b.scatterSpeed;
            const vy = Math.sin(b.scatterAngle) * b.scatterSpeed;
            bx = perchCenterX + vx * scatterRel * (0.65 + burst * 0.45);
            by = perchY + vy * scatterRel * (0.75 + burst * 0.45);
            flap = Math.sin(f * (b.flapSpeed * 1.9) + b.flapPhase);
          }
        } else if (isScattering) {
          const boost = Math.min(48, scatterRel) * 7.5;
          bx += Math.cos(b.scatterAngle) * boost * (idx % 2 === 0 ? 1 : -0.6);
          by += Math.sin(b.scatterAngle) * boost * 1.25;
          flap = Math.sin(f * (b.flapSpeed * 1.75) + b.flapPhase);
        }

        if (bx < -160 || bx > 2080 || by < -120 || by > 1120) return null;

        const wingTipY = -14 * flap;
        const perched = perchBeforeScatter && !isScattering;

        return (
          <g
            key={idx}
            transform={`translate(${bx.toFixed(1)}, ${by.toFixed(1)}) scale(${b.birdScale.toFixed(2)})`}
          >
            {perched ? (
              <g>
                <ellipse cx={0} cy={0} rx={8} ry={5} fill={fill} />
                <circle cx={6} cy={-4} r={3.5} fill={fill} />
                <polygon points="9,-4 13,-3 9,-2" fill="#f59e0b" />
                <polygon points="-7,1 -14,5 -9,4" fill={fill} />
              </g>
            ) : (
              <g>
                {/* Wing curves */}
                <path
                  d={`M -16 ${wingTipY.toFixed(1)} Q -8 ${(wingTipY * 0.65 - 6).toFixed(1)} 0 0 Q 8 ${(wingTipY * 0.65 - 6).toFixed(1)} 16 ${wingTipY.toFixed(1)}`}
                  fill="none"
                  stroke={fill}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
                {/* Subtle body */}
                <ellipse cx={0} cy={1} rx={4.2} ry={2.2} fill={fill} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. DriftingClouds — slow layered sky clouds
// ---------------------------------------------------------------------------

export interface DriftingCloudsProps {
  count?: number;
  y?: number;
  tint?: string;
  opacity?: number;
  speed?: number;
}

export const DriftingClouds: React.FC<DriftingCloudsProps> = ({
  count = 3,
  y = 135,
  tint = "#f8fafc",
  opacity = 0.52,
  speed = 0.35,
}) => {
  const frame = useCurrentFrame();

  const clouds = React.useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const s1 = seededUnit(i, 41);
      const s2 = seededUnit(i, 53);
      return {
        startX: (i / Math.max(1, count)) * 1950 + s1 * 180,
        cy: y + (s2 - 0.5) * 95,
        scale: 0.78 + s1 * 0.55,
        rate: speed * (0.7 + s2 * 0.6),
      };
    });
  }, [count, y, speed]);

  return (
    <g opacity={opacity}>
      {clouds.map((c, idx) => {
        const cx = ((c.startX + frame * c.rate) % 2360) - 220;
        return (
          <g
            key={idx}
            transform={`translate(${cx.toFixed(1)}, ${c.cy.toFixed(1)}) scale(${c.scale.toFixed(2)})`}
            fill={tint}
          >
            <ellipse cx={0} cy={10} rx={78} ry={22} />
            <circle cx={-34} cy={-2} r={28} />
            <circle cx={6} cy={-14} r={36} />
            <circle cx={46} cy={-2} r={24} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. SwayingTree — wind-responsive multi-lobe / palm / banyan trees
// ---------------------------------------------------------------------------

export interface SwayingTreeProps {
  x: number;
  y: number;
  scale?: number;
  dark?: boolean;
  windStrength?: number;
  variant?: "leafy" | "palm" | "banyan";
  onTwosCadence?: boolean;
}

export const SwayingTree: React.FC<SwayingTreeProps> = ({
  x,
  y,
  scale = 1,
  dark = false,
  windStrength = 0.35,
  variant = "leafy",
  onTwosCadence = true,
}) => {
  const rawFrame = useCurrentFrame();
  const f = onTwos(rawFrame, onTwosCadence);
  const swayDeg =
    (Math.sin(f * 0.065 + x * 0.01) * 2.2 + Math.sin(f * 0.13) * 0.7) *
    windStrength;

  const leafDark = dark ? "#0f172a" : "#14532d";
  const leafMid = dark ? "#1e293b" : "#15803d";
  const leafTop = dark ? "#334155" : "#22c55e";
  const trunk = dark ? "#291408" : "#451a03";

  if (variant === "palm") {
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        <path
          d="M -10 130 Q -4 50 4 -80 L 14 -80 Q 10 50 12 130 Z"
          fill={trunk}
          stroke={SOFT_OUTLINE}
          strokeWidth={2.2}
        />
        <g transform={`translate(8, -80) rotate(${(swayDeg * 1.6).toFixed(2)})`}>
          {[-160, -128, -52, -16, 24].map((ang, i) => (
            <path
              key={i}
              d="M 0 0 Q 52 -24 98 20 Q 48 -2 0 6 Z"
              fill={i % 2 === 0 ? leafMid : leafDark}
              stroke={SOFT_OUTLINE}
              strokeWidth={1.8}
              transform={`rotate(${ang})`}
            />
          ))}
        </g>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect
        x={-15}
        y={-20}
        width={30}
        height={150}
        rx={6}
        fill={trunk}
        stroke={SOFT_OUTLINE}
        strokeWidth={2.2}
      />
      <g transform={`translate(0, -18) rotate(${swayDeg.toFixed(2)})`}>
        {variant === "banyan" && (
          <>
            <line x1={-46} y1={-12} x2={-48} y2={135} stroke={trunk} strokeWidth={4} />
            <line x1={48} y1={-12} x2={52} y2={135} stroke={trunk} strokeWidth={3.5} />
          </>
        )}
        <circle cx={-52} cy={-26} r={64} fill={leafDark} stroke={SOFT_OUTLINE} strokeWidth={2.2} />
        <circle cx={52} cy={-22} r={60} fill={leafMid} stroke={SOFT_OUTLINE} strokeWidth={2.2} />
        <circle cx={0} cy={-76} r={74} fill={leafMid} stroke={SOFT_OUTLINE} strokeWidth={2.2} />
        <circle cx={-16} cy={-94} r={40} fill={leafTop} opacity={0.32} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. WindLeaves — drifting dry leaves / gusts above subtitle line
// ---------------------------------------------------------------------------

export interface WindLeavesProps {
  count?: number;
  color?: string;
  windStrength?: number;
  yRange?: [number, number];
  opacity?: number;
  onTwosCadence?: boolean;
}

export const WindLeaves: React.FC<WindLeavesProps> = ({
  count = 10,
  color = "#b45309",
  windStrength = 0.55,
  yRange = [360, 720],
  opacity = 0.68,
  onTwosCadence = true,
}) => {
  const rawFrame = useCurrentFrame();
  const f = onTwos(rawFrame, onTwosCadence);
  const [minY, maxY] = yRange;

  const leaves = React.useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const s1 = seededUnit(i, 61);
      const s2 = seededUnit(i, 73);
      const s3 = seededUnit(i, 89);
      return {
        startX: s1 * 2000,
        baseY: minY + s2 * (maxY - minY),
        speedX: (4.5 + s3 * 6.5) * (0.5 + windStrength),
        flutterAmp: 12 + s1 * 18,
        rotSpeed: (s2 > 0.5 ? 1 : -1) * (4 + s3 * 6),
        scale: 0.75 + s3 * 0.55,
        phase: s1 * Math.PI * 2,
      };
    });
  }, [count, minY, maxY, windStrength]);

  return (
    <g opacity={opacity}>
      {leaves.map((l, idx) => {
        const lx = ((l.startX + f * l.speedX) % 2140) - 110;
        const ly = Math.min(
          735,
          l.baseY + Math.sin(f * 0.14 + l.phase) * l.flutterAmp
        );
        const rot = f * l.rotSpeed;
        return (
          <g
            key={idx}
            transform={`translate(${lx.toFixed(1)}, ${ly.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${l.scale.toFixed(2)})`}
          >
            <path
              d="M -8 0 Q 0 -6 8 0 Q 0 6 -8 0 Z"
              fill={color}
              stroke={SOFT_OUTLINE}
              strokeWidth={1.2}
            />
            <line x1={-6} y1={0} x2={6} y2={0} stroke="#fef3c7" strokeWidth={0.8} opacity={0.45} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. StrayCat — articulated background cat (wall/sidewalk walker or sitter)
// ---------------------------------------------------------------------------

export interface StrayCatProps {
  startX?: number;
  endX?: number;
  /** Keep within 490..720 so it clears BanglaSubtitle */
  y?: number;
  scale?: number;
  direction?: 1 | -1;
  behavior?: "walk" | "sitAndBlink" | "scurry";
  coatColor?: string;
  startFrame?: number;
  durationFrames?: number;
  scurryAtFrame?: number;
  opacity?: number;
  onTwosCadence?: boolean;
}

export const StrayCat: React.FC<StrayCatProps> = ({
  startX = -70,
  endX = 1990,
  y = 502,
  scale = 0.85,
  direction = 1,
  behavior = "walk",
  coatColor = "#334155",
  startFrame = 0,
  durationFrames = 260,
  scurryAtFrame,
  opacity = 0.84,
  onTwosCadence = true,
}) => {
  const rawFrame = useCurrentFrame();
  const f = onTwos(rawFrame, onTwosCadence);

  const triggeredScurry =
    scurryAtFrame !== undefined && rawFrame >= scurryAtFrame;
  const activeBehavior = triggeredScurry ? "scurry" : behavior;

  const progress = Math.max(
    0,
    Math.min(1, (rawFrame - startFrame) / Math.max(1, durationFrames))
  );

  let cx = startX;
  if (activeBehavior === "walk") {
    cx = interpolate(progress, [0, 1], [startX, endX]);
  } else if (activeBehavior === "scurry") {
    const rel = triggeredScurry ? rawFrame - (scurryAtFrame ?? startFrame) : rawFrame - startFrame;
    const base =
      behavior === "sitAndBlink" ? startX : interpolate(progress, [0, 1], [startX, endX]);
    cx = base + direction * Math.max(0, rel) * 14;
  }

  if (cx < -140 || cx > 2060) return null;

  const safeY = Math.min(725, y);
  const strideFreq = activeBehavior === "scurry" ? 0.55 : 0.28;
  const legA =
    activeBehavior === "sitAndBlink" ? 0 : Math.sin(f * strideFreq) * 10;
  const legB =
    activeBehavior === "sitAndBlink" ? 0 : -Math.sin(f * strideFreq) * 10;
  const tailWag = Math.sin(f * 0.18) * 10;
  const bobY =
    activeBehavior === "sitAndBlink"
      ? Math.sin(f * 0.08) * 1
      : Math.abs(Math.sin(f * strideFreq)) * -2.5;
  const blink = f % 96 >= 90;

  return (
    <g
      opacity={opacity}
      transform={`translate(${cx.toFixed(1)}, ${safeY}) scale(${direction * scale}, ${scale})`}
    >
      {/* Ground contact shadow */}
      <ellipse cx={0} cy={23} rx={24} ry={4.5} fill="rgba(2, 6, 23, 0.28)" />

      {activeBehavior === "sitAndBlink" ? (
        <g transform={`translate(0, ${bobY.toFixed(1)})`}>
          {/* Tail curled up */}
          <path
            d={`M -12 18 Q -28 ${12 + tailWag * 0.4} -24 ${-6 + tailWag * 0.5}`}
            fill="none"
            stroke={coatColor}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          {/* Sitting torso */}
          <ellipse cx={-2} cy={6} rx={13} ry={16} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={2} />
          {/* Front paws */}
          <rect x={2} y={14} width={6} height={9} rx={3} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={1.8} />
          {/* Head & Ears */}
          <circle cx={6} cy={-12} r={10.5} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={2} />
          <polygon points="-2,-19 2,-30 7,-20" fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={1.8} />
          <polygon points="8,-20 13,-30 16,-19" fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={1.8} />
          {/* Eyes */}
          {blink ? (
            <path d="M 3 -12 L 8 -12 M 10 -12 L 14 -12" stroke="#fde047" strokeWidth={1.6} />
          ) : (
            <>
              <circle cx={6} cy={-12} r={1.8} fill="#fde047" />
              <circle cx={12} cy={-12} r={1.8} fill="#fde047" />
            </>
          )}
        </g>
      ) : (
        <g transform={`translate(0, ${bobY.toFixed(1)})`}>
          {/* Back legs */}
          <line x1={-14} y1={8} x2={-16 + legB} y2={22} stroke={coatColor} strokeWidth={5} strokeLinecap="round" />
          <line x1={11} y1={8} x2={13 + legA} y2={22} stroke={coatColor} strokeWidth={5} strokeLinecap="round" />
          {/* S-curve tail */}
          <path
            d={`M -18 0 Q -32 ${-12 + tailWag * 0.5} -26 ${-24 + tailWag * 0.7}`}
            fill="none"
            stroke={coatColor}
            strokeWidth={5}
            strokeLinecap="round"
          />
          {/* Sleek body */}
          <ellipse cx={0} cy={2} rx={20} ry={10} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={2} />
          {/* Front legs */}
          <line x1={-11} y1={9} x2={-11 + legA} y2={22} stroke={coatColor} strokeWidth={5} strokeLinecap="round" />
          <line x1={14} y1={9} x2={14 + legB} y2={22} stroke={coatColor} strokeWidth={5} strokeLinecap="round" />
          {/* Head & ears */}
          <circle cx={19} cy={-7} r={9.5} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={2} />
          <polygon points="13,-14 15,-24 20,-15" fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={1.7} />
          <polygon points="20,-15 24,-24 26,-13" fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={1.7} />
          <circle cx={23} cy={-8} r={1.6} fill="#fde047" />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. StrayDog — articulated desi street dog (trot / sniff / sleepCurled)
// ---------------------------------------------------------------------------

export interface StrayDogProps {
  startX?: number;
  endX?: number;
  /** Keep within 560..725 so it clears BanglaSubtitle */
  y?: number;
  scale?: number;
  direction?: 1 | -1;
  behavior?: "trot" | "sniff" | "sleepCurled";
  coatColor?: string;
  startFrame?: number;
  durationFrames?: number;
  scurryAtFrame?: number;
  opacity?: number;
  onTwosCadence?: boolean;
}

export const StrayDog: React.FC<StrayDogProps> = ({
  startX = -110,
  endX = 2020,
  y = 692,
  scale = 0.9,
  direction = 1,
  behavior = "trot",
  coatColor = "#b45309",
  startFrame = 0,
  durationFrames = 280,
  scurryAtFrame,
  opacity = 0.85,
  onTwosCadence = true,
}) => {
  const rawFrame = useCurrentFrame();
  const f = onTwos(rawFrame, onTwosCadence);

  const triggeredScurry =
    scurryAtFrame !== undefined && rawFrame >= scurryAtFrame;

  const progress = Math.max(
    0,
    Math.min(1, (rawFrame - startFrame) / Math.max(1, durationFrames))
  );

  // Sniff pauses briefly mid-walk to lower nose toward ground
  const sniffCycle = Math.sin(f * 0.06);
  const isSniffing = behavior === "sniff" && !triggeredScurry && sniffCycle > 0.35;

  let dx = startX;
  if (behavior !== "sleepCurled") {
    dx = interpolate(progress, [0, 1], [startX, endX]);
    if (triggeredScurry) {
      dx += direction * (rawFrame - (scurryAtFrame ?? startFrame)) * 11;
    }
  }

  if (dx < -160 || dx > 2080) return null;

  const safeY = Math.min(725, y);
  const strideFreq = triggeredScurry ? 0.5 : 0.25;
  const legA = isSniffing ? 0 : Math.sin(f * strideFreq) * 11;
  const legB = isSniffing ? 0 : -Math.sin(f * strideFreq) * 11;
  const tailWag = Math.sin(f * 0.32) * 14;
  const headDropY = isSniffing ? 16 + Math.sin(f * 0.45) * 2.5 : 0;
  const headRot = isSniffing ? 34 : 0;
  const trotBob = isSniffing ? 0 : Math.abs(Math.sin(f * strideFreq)) * -2.8;

  return (
    <g
      opacity={opacity}
      transform={`translate(${dx.toFixed(1)}, ${safeY}) scale(${direction * scale}, ${scale})`}
    >
      <ellipse cx={0} cy={28} rx={32} ry={5.5} fill="rgba(2, 6, 23, 0.28)" />

      {behavior === "sleepCurled" && !triggeredScurry ? (
        <g transform={`scale(1, ${(1 + Math.sin(f * 0.09) * 0.035).toFixed(3)})`}>
          <ellipse cx={-2} cy={14} rx={27} ry={14.5} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={2.1} />
          {/* Curled bushy tail wrapping outside */}
          <path
            d="M -26 12 Q -36 22 -14 25 Q 2 27 12 22"
            fill="none"
            stroke="#78350f"
            strokeWidth={6}
            strokeLinecap="round"
          />
          {/* Tucked paws */}
          <ellipse cx={16} cy={23} rx={7} ry={3.5} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={1.7} />
          {/* Resting head, muzzle & ear */}
          <circle cx={15} cy={10} r={10} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={2} />
          <ellipse cx={23} cy={13} rx={5.5} ry={4} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={1.8} />
          <circle cx={27} cy={12} r={2} fill="#0f172a" />
          <ellipse cx={11} cy={11} rx={4} ry={7.5} fill="#78350f" stroke={SOFT_OUTLINE} strokeWidth={1.6} transform="rotate(20 11 11)" />
          <path d="M 16 8 Q 18 10 20 8" fill="none" stroke="#0f172a" strokeWidth={1.5} strokeLinecap="round" />
        </g>
      ) : (
        <g transform={`translate(0, ${trotBob.toFixed(1)})`}>
          {/* Far legs */}
          <line x1={-19} y1={10} x2={-21 + legB} y2={27} stroke="#78350f" strokeWidth={6} strokeLinecap="round" />
          <line x1={15} y1={10} x2={17 + legA} y2={27} stroke="#78350f" strokeWidth={6} strokeLinecap="round" />

          {/* Wagging tail */}
          <path
            d={`M -25 -2 Q -38 ${-14 + tailWag * 0.5} -32 ${-24 + tailWag * 0.7}`}
            fill="none"
            stroke={coatColor}
            strokeWidth={5.5}
            strokeLinecap="round"
          />

          {/* Torso */}
          <ellipse cx={0} cy={2} rx={27} ry={13} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={2.2} />
          {/* Subtle lighter chest patch */}
          <ellipse cx={18} cy={4} rx={8} ry={9} fill="#fef3c7" opacity={0.45} />

          {/* Near legs */}
          <line x1={-15} y1={10} x2={-15 + legA} y2={27} stroke={coatColor} strokeWidth={6} strokeLinecap="round" />
          <line x1={19} y1={10} x2={19 + legB} y2={27} stroke={coatColor} strokeWidth={6} strokeLinecap="round" />

          {/* Head + Muzzle + Floppy Ear */}
          <g transform={`translate(26, ${(-9 + headDropY).toFixed(1)}) rotate(${headRot})`}>
            <circle cx={0} cy={0} r={11.5} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={2.1} />
            <ellipse cx={11} cy={2} rx={8} ry={5.5} fill={coatColor} stroke={SOFT_OUTLINE} strokeWidth={2} />
            <circle cx={17} cy={0} r={2.3} fill="#0f172a" />
            <ellipse cx={-4} cy={3} rx={4.5} ry={8} fill="#78350f" stroke={SOFT_OUTLINE} strokeWidth={1.6} transform="rotate(14 -4 3)" />
            <circle cx={4} cy={-3} r={1.8} fill="#0f172a" />
          </g>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. LampMoths & Fireflies — night atmospheric life
// ---------------------------------------------------------------------------

export const LampMoths: React.FC<{
  x: number;
  y: number;
  radius?: number;
  count?: number;
  color?: string;
  opacity?: number;
}> = ({ x, y, radius = 44, count = 6, color = "#fef08a", opacity = 0.75 }) => {
  const frame = useCurrentFrame();

  const moths = React.useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      rx: radius * (0.45 + seededUnit(i, 101) * 0.65),
      ry: radius * (0.35 + seededUnit(i, 107) * 0.5),
      speed: 0.14 + seededUnit(i, 113) * 0.14,
      phase: seededUnit(i, 127) * Math.PI * 2,
    }));
  }, [count, radius]);

  return (
    <g opacity={opacity}>
      {moths.map((m, idx) => {
        const mx = x + Math.sin(frame * m.speed + m.phase) * m.rx;
        const my = y + Math.cos(frame * m.speed * 1.3 + m.phase) * m.ry;
        const flap = Math.abs(Math.sin(frame * 0.8 + idx));
        return (
          <g key={idx} transform={`translate(${mx.toFixed(1)}, ${my.toFixed(1)}) rotate(${((idx % 2 === 0 ? 1 : -1) * 18).toFixed(0)})`}>
            <ellipse cx={-2.5} cy={0} rx={2.6} ry={1.4 + flap * 1.4} fill={color} transform="rotate(-25 -2.5 0)" />
            <ellipse cx={2.5} cy={0} rx={2.6} ry={1.4 + flap * 1.4} fill={color} transform="rotate(25 2.5 0)" />
          </g>
        );
      })}
    </g>
  );
};

export const Fireflies: React.FC<{
  count?: number;
  area?: { x: number; y: number; w: number; h: number };
  color?: string;
  opacity?: number;
}> = ({
  count = 14,
  area = { x: 80, y: 420, w: 1760, h: 280 },
  color = "#fde047",
  opacity = 0.8,
}) => {
  const frame = useCurrentFrame();

  const flies = React.useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      bx: area.x + seededUnit(i, 131) * area.w,
      by: area.y + seededUnit(i, 137) * area.h,
      phase: seededUnit(i, 149) * Math.PI * 2,
      speed: 0.04 + seededUnit(i, 157) * 0.04,
      size: 2.2 + seededUnit(i, 163) * 2.2,
    }));
  }, [count, area.x, area.y, area.w, area.h]);

  return (
    <g opacity={opacity}>
      {flies.map((fl, idx) => {
        const fx = fl.bx + Math.sin(frame * fl.speed + fl.phase) * 28;
        const fy = fl.by + Math.cos(frame * fl.speed * 0.8 + fl.phase) * 16;
        const glow = 0.25 + 0.75 * Math.max(0, Math.sin(frame * 0.09 + fl.phase));
        return (
          <g key={idx} transform={`translate(${fx.toFixed(1)}, ${fy.toFixed(1)})`} opacity={glow}>
            <circle cx={0} cy={0} r={fl.size * 2.8} fill={color} opacity={0.22} />
            <circle cx={0} cy={0} r={fl.size} fill="#fef9c3" />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. CeilingFan & SteamWisps — subtle interior living motion
// ---------------------------------------------------------------------------

export const CeilingFan: React.FC<{
  x: number;
  y: number;
  scale?: number;
  speed?: "off" | "slow" | "fast";
  color?: string;
  opacity?: number;
}> = ({ x, y, scale = 1, speed = "slow", color = "#475569", opacity = 0.85 }) => {
  const frame = useCurrentFrame();
  const omega = speed === "off" ? 0 : speed === "fast" ? 0.38 : 0.14;
  const angle = frame * omega;

  return (
    <g opacity={opacity} transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Ceiling mount & rod */}
      <rect x={-16} y={-52} width={32} height={8} rx={3} fill={color} stroke={SOFT_OUTLINE} strokeWidth={1.8} />
      <rect x={-4} y={-44} width={8} height={36} fill={color} stroke={SOFT_OUTLINE} strokeWidth={1.8} />
      {/* 3 foreshortened blades */}
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((offset, idx) => {
        const a = angle + offset;
        const bx = Math.cos(a) * 115;
        const by = Math.sin(a) * 14;
        const bladeHalfW = 7 + Math.abs(Math.sin(a)) * 6;
        return (
          <path
            key={idx}
            d={`M 0 0 L ${(bx * 0.92).toFixed(1)} ${(by - bladeHalfW).toFixed(1)} Q ${bx.toFixed(1)} ${by.toFixed(1)} ${(bx * 0.92).toFixed(1)} ${(by + bladeHalfW).toFixed(1)} Z`}
            fill="#94a3b8"
            stroke={SOFT_OUTLINE}
            strokeWidth={1.6}
          />
        );
      })}
      <ellipse cx={0} cy={0} rx={22} ry={10} fill={color} stroke={SOFT_OUTLINE} strokeWidth={2} />
    </g>
  );
};

export const SteamWisps: React.FC<{
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  color?: string;
}> = ({ x, y, scale = 1, opacity = 0.45, color = "#f8fafc" }) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={opacity} transform={`translate(${x}, ${y}) scale(${scale})`}>
      {[0, 1, 2].map((i) => {
        const cycle = ((frame + i * 24) % 72) / 72;
        const riseY = -cycle * 55;
        const driftX = (i - 1) * 9 + Math.sin(cycle * Math.PI * 2) * 5;
        const fade = Math.sin(cycle * Math.PI);
        return (
          <path
            key={i}
            d={`M ${driftX.toFixed(1)} ${riseY.toFixed(1)} Q ${(driftX - 7).toFixed(1)} ${(riseY - 12).toFixed(1)} ${driftX.toFixed(1)} ${(riseY - 24).toFixed(1)}`}
            fill="none"
            stroke={color}
            strokeWidth={3.2}
            strokeLinecap="round"
            opacity={(fade * 0.85).toFixed(2)}
          />
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. AmbientSceneLayer — situation-aware background life director
// ---------------------------------------------------------------------------

export type AmbientSetting =
  | "village-morning"
  | "mansion-day"
  | "city-street"
  | "night-alley"
  | "rain-street"
  | "interior-modest"
  | "fire-chaos";

export type AmbientMood = "hopeful" | "calm" | "sad" | "tense" | "scary";

export interface AmbientSceneLayerProps {
  setting: AmbientSetting;
  mood?: AmbientMood;
  wind?: number;
  /** Frame(s) of loud SFX hits (door slam, shout, thunder) to startle birds/animals */
  scatterAtFrames?: number[];
  /** Current CameraShotRig zoom; auto-suppresses distracting street walkers on tight close-ups */
  cameraZoom?: number;
  fps?: number;
  wallY?: number;
  groundY?: number;
  lampPos?: { x: number; y: number };
  steamPos?: { x: number; y: number };
  fanPos?: { x: number; y: number };
}

export const AmbientSceneLayer: React.FC<AmbientSceneLayerProps> = ({
  setting,
  mood = "calm",
  wind = 0.35,
  scatterAtFrames = [],
  cameraZoom = 1,
  fps = 24,
  wallY = 502,
  groundY = 692,
  lampPos = { x: 1580, y: 310 },
  steamPos = { x: 1120, y: 635 },
  fanPos = { x: 960, y: 120 },
}) => {
  const firstScatter = scatterAtFrames[0];

  // Auto-suppress distracting ground/wall walkers on tight close-ups (zoom >= 1.65)
  const walkerZoomOpacity = interpolate(cameraZoom, [1.45, 1.72], [0.85, 0.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (setting === "village-morning") {
    return (
      <g>
        <DriftingClouds count={3} y={125} opacity={0.55} speed={0.32} />
        <FlyingBirds
          count={mood === "sad" ? 4 : 6}
          y={170}
          variant={mood === "sad" ? "vesper" : "flock"}
          scatterAtFrame={firstScatter}
          fps={fps}
        />
        <WindLeaves
          count={6}
          color={mood === "hopeful" ? "#15803d" : "#b45309"}
          windStrength={wind}
          opacity={0.45}
        />
      </g>
    );
  }

  if (setting === "mansion-day") {
    const isTense = mood === "tense" || mood === "scary";
    return (
      <g>
        {!isTense && <DriftingClouds count={2} y={115} opacity={0.45} speed={0.28} />}
        <FlyingBirds
          count={isTense ? 4 : 5}
          y={isTense ? 290 : 145}
          variant={isTense ? "crows" : "flock"}
          perchBeforeScatter={isTense && firstScatter !== undefined}
          scatterAtFrame={firstScatter}
          fps={fps}
        />
        {!isTense && (
          <StrayCat
            startX={1320}
            endX={1860}
            y={wallY}
            scale={0.78}
            behavior="sitAndBlink"
            scurryAtFrame={firstScatter}
            opacity={walkerZoomOpacity}
          />
        )}
        {isTense && <WindLeaves count={8} color="#78350f" windStrength={Math.max(0.5, wind)} />}
      </g>
    );
  }

  if (setting === "city-street") {
    const isTense = mood === "tense" || mood === "scary";
    return (
      <g>
        <FlyingBirds
          count={4}
          y={165}
          variant={isTense ? "crows" : "vesper"}
          scatterAtFrame={firstScatter}
          fps={fps}
        />
        {!isTense ? (
          <StrayDog
            startX={-90}
            endX={1980}
            y={groundY}
            scale={0.84}
            behavior={mood === "sad" ? "sniff" : "trot"}
            scurryAtFrame={firstScatter}
            opacity={walkerZoomOpacity}
          />
        ) : (
          <WindLeaves count={10} color="#92400e" windStrength={Math.max(0.55, wind)} />
        )}
      </g>
    );
  }

  if (setting === "night-alley") {
    return (
      <g>
        <Fireflies count={10} opacity={mood === "scary" ? 0.35 : 0.72} />
        <LampMoths x={lampPos.x} y={lampPos.y} />
        {mood === "scary" ? (
          <StrayCat
            startX={1480}
            endX={1960}
            y={wallY}
            scale={0.82}
            coatColor="#0f172a"
            behavior="sitAndBlink"
            scurryAtFrame={firstScatter}
            opacity={walkerZoomOpacity}
          />
        ) : (
          <StrayDog
            startX={210}
            y={groundY}
            scale={0.84}
            behavior="sleepCurled"
            scurryAtFrame={firstScatter}
            opacity={walkerZoomOpacity}
          />
        )}
      </g>
    );
  }

  if (setting === "rain-street") {
    return (
      <g>
        <StrayDog
          startX={340}
          endX={1980}
          y={groundY}
          scale={0.82}
          behavior="trot"
          scurryAtFrame={0}
          opacity={walkerZoomOpacity}
        />
        <WindLeaves count={12} color="#334155" windStrength={Math.max(0.75, wind)} opacity={0.55} />
      </g>
    );
  }

  if (setting === "interior-modest") {
    const showComfort = mood !== "scary" && cameraZoom < 1.65;
    return (
      <g>
        <CeilingFan
          x={fanPos.x}
          y={fanPos.y}
          speed={mood === "tense" ? "off" : "slow"}
          opacity={cameraZoom >= 1.65 ? 0.25 : 0.78}
        />
        {showComfort && <SteamWisps x={steamPos.x} y={steamPos.y} />}
      </g>
    );
  }

  // "fire-chaos" — zero playful animals; startled birds scatter + swirling ash debris
  return (
    <g>
      <FlyingBirds
        count={5}
        y={240}
        variant="crows"
        perchBeforeScatter={firstScatter !== undefined}
        scatterAtFrame={firstScatter ?? 8}
        fps={fps}
        opacity={0.78}
      />
      <WindLeaves count={14} color="#ea580c" windStrength={0.9} opacity={0.5} />
    </g>
  );
};
