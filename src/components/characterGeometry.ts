export type CharacterFaceShape = "round" | "oval" | "squareJaw" | "chubby" | "gaunt";

export type CharacterBodyBuild =
  | "regular"
  | "slim"
  | "broad"
  | "stout"
  | "elderHunched";

export type CharacterAgeLook = "child" | "youth" | "adult" | "middle" | "elder";

export type CharacterBeardStyle =
  | "none"
  | "stubble"
  | "trimmed"
  | "longWhite"
  | "goatee";

export type CharacterNoseStyle = "none" | "button" | "pointed" | "broad" | "hooked";

export type CharacterGlassesStyle = "round" | "rect" | "halfMoon";

export type CharacterProportionPreset =
  | "standard"
  | "tallLanky"
  | "shortStout"
  | "petiteYouth"
  | "elderStooped"
  | "heroicBroad"
  | "childCompact";

export interface ProportionPresetConfig {
  scaleX: number;
  scaleY: number;
  headScale: number;
  defaultBodyBuild?: CharacterBodyBuild;
  defaultFaceShape?: CharacterFaceShape;
  defaultAgeLook?: CharacterAgeLook;
}

export const CHARACTER_PROPORTION_PRESETS: Record<
  CharacterProportionPreset,
  ProportionPresetConfig
> = {
  standard: { scaleX: 1, scaleY: 1, headScale: 1 },
  tallLanky: {
    scaleX: 0.91,
    scaleY: 1.09,
    headScale: 0.94,
    defaultBodyBuild: "slim",
    defaultFaceShape: "oval",
  },
  shortStout: {
    scaleX: 1.1,
    scaleY: 0.91,
    headScale: 1.03,
    defaultBodyBuild: "stout",
    defaultFaceShape: "chubby",
  },
  petiteYouth: {
    scaleX: 0.92,
    scaleY: 0.94,
    headScale: 1.03,
    defaultBodyBuild: "slim",
    defaultFaceShape: "oval",
  },
  elderStooped: {
    scaleX: 0.97,
    scaleY: 0.95,
    headScale: 1,
    defaultBodyBuild: "elderHunched",
    defaultAgeLook: "elder",
  },
  heroicBroad: {
    scaleX: 1.06,
    scaleY: 1.04,
    headScale: 0.96,
    defaultBodyBuild: "broad",
    defaultFaceShape: "squareJaw",
  },
  childCompact: {
    scaleX: 0.78,
    scaleY: 0.76,
    headScale: 1.15,
    defaultBodyBuild: "slim",
    defaultFaceShape: "round",
    defaultAgeLook: "child",
  },
};

export interface FaceContourMetrics {
  earX: number;
  chinY: number;
  path: string;
  shadePath: string;
  rimPath: string;
  rimStrokePath: string;
  sidePath: string;
}

export function getFaceContour(shape: CharacterFaceShape = "round"): FaceContourMetrics {
  switch (shape) {
    case "oval":
      return {
        earX: 42,
        chinY: 49,
        path: "M 0 -47 C 28 -47, 42 -26, 42 -2 C 42 26, 26 49, 0 49 C -26 49, -42 26, -42 -2 C -42 -26, -28 -47, 0 -47 Z",
        shadePath: "M 12 -44 C 31 -39, 42 -21, 42 -2 C 42 24, 26 45, 8 47 C 25 32, 29 -24, 12 -44 Z",
        rimPath: "M -6 -45 C -29 -41, -42 -22, -42 -2 C -42 24, -27 44, -6 47 C -21 31, -24 -25, -6 -45 Z",
        rimStrokePath: "M -34 -24 C -40 -10, -40 10, -34 24",
        sidePath: "M 2 -46 C 28 -46, 42 -25, 42 -2 C 42 25, 25 48, 0 48 C -25 48, -40 25, -40 -2 C -40 -25, -25 -46, 2 -46 Z",
      };
    case "squareJaw":
      return {
        earX: 45,
        chinY: 46,
        path: "M 0 -46 C 29 -46, 45 -29, 45 -4 C 45 16, 42 33, 30 41 C 18 46, -18 46, -30 41 C -42 33, -45 16, -45 -4 C -45 -29, -29 -46, 0 -46 Z",
        shadePath: "M 14 -43 C 33 -37, 45 -21, 45 -4 C 45 16, 41 32, 28 40 L 14 44 C 28 28, 30 -20, 14 -43 Z",
        rimPath: "M -6 -44 C -30 -39, -45 -22, -45 -4 C -45 16, -41 32, -28 40 L -10 44 C -24 27, -26 -22, -6 -44 Z",
        rimStrokePath: "M -38 -22 C -44 -6, -43 16, -35 31",
        sidePath: "M 0 -45 C 29 -45, 44 -28, 44 -4 C 44 16, 41 33, 28 41 C 16 45, -16 45, -28 41 C -40 33, -43 16, -43 -4 C -43 -28, -27 -45, 0 -45 Z",
      };
    case "chubby":
      return {
        earX: 49,
        chinY: 48,
        path: "M 0 -46 C 29 -46, 47 -28, 48 -4 C 53 16, 44 43, 18 47 C 7 49, -7 49, -18 47 C -44 43, -53 16, -48 -4 C -47 -28, -29 -46, 0 -46 Z",
        shadePath: "M 15 -43 C 34 -37, 47 -21, 48 -4 C 52 16, 42 40, 16 46 C 32 30, 34 -18, 15 -43 Z",
        rimPath: "M -7 -44 C -31 -39, -47 -21, -48 -4 C -52 16, -42 40, -16 46 C -30 29, -31 -19, -7 -44 Z",
        rimStrokePath: "M -41 -22 C -48 -4, -49 18, -37 33",
        sidePath: "M 2 -45 C 29 -45, 46 -27, 47 -4 C 51 16, 42 42, 17 46 C 6 48, -8 48, -19 46 C -42 42, -48 16, -44 -4 C -43 -27, -26 -45, 2 -45 Z",
      };
    case "gaunt":
      return {
        earX: 43,
        chinY: 50,
        path: "M 0 -47 C 27 -47, 43 -27, 43 -6 C 43 8, 34 18, 30 30 C 24 44, 12 50, 0 50 C -12 50, -24 44, -30 30 C -34 18, -43 8, -43 -6 C -43 -27, -27 -47, 0 -47 Z",
        shadePath: "M 13 -44 C 31 -38, 43 -22, 43 -6 C 43 8, 34 18, 30 30 C 24 41, 14 47, 8 49 C 24 31, 28 -22, 13 -44 Z",
        rimPath: "M -6 -45 C -28 -40, -43 -23, -43 -6 C -43 8, -34 18, -30 30 C -24 41, -14 47, -8 49 C -22 31, -24 -22, -6 -45 Z",
        rimStrokePath: "M -36 -23 C -42 -10, -40 8, -32 22",
        sidePath: "M 2 -46 C 27 -46, 42 -26, 42 -6 C 42 8, 34 18, 29 30 C 23 43, 11 49, 0 49 C -11 49, -23 43, -28 30 C -33 18, -41 8, -41 -6 C -41 -26, -25 -46, 2 -46 Z",
      };
    case "round":
    default:
      return {
        earX: 47,
        chinY: 47,
        path: "M 0 -47 A 47 47 0 1 1 0 47 A 47 47 0 1 1 0 -47 Z",
        shadePath: "M 14 -43 A 46 46 0 0 1 14 43 A 34 45 0 0 0 14 -43 Z",
        rimPath: "M -6 -44 A 46 46 0 0 0 -6 44 A 26 45 0 0 1 -6 -44 Z",
        rimStrokePath: "M -38 -24 A 46 46 0 0 0 -38 24",
        sidePath: "M 0 -45 A 45 45 0 1 1 0 45 A 45 45 0 1 1 0 -45 Z",
      };
  }
}

export interface BodyBuildMetrics {
  shoulderHalfW: number;
  hipHalfW: number;
  bellyBulge: number;
  armWidth: number;
  armStroke: number;
  armOutline: number;
  legSpread: number;
  legWidth: number;
  headOffsetX: number;
  headOffsetY: number;
  neckTilt: number;
  torsoExtraLean: number;
  sideTorsoExtraW: number;
}

export function getBodyBuildMetrics(build: CharacterBodyBuild = "regular"): BodyBuildMetrics {
  switch (build) {
    case "slim":
      return {
        shoulderHalfW: 31,
        hipHalfW: 38,
        bellyBulge: 0,
        armWidth: 14,
        armStroke: 13,
        armOutline: 20.5,
        legSpread: 13,
        legWidth: 18,
        headOffsetX: 0,
        headOffsetY: 0,
        neckTilt: 0,
        torsoExtraLean: 0,
        sideTorsoExtraW: -4,
      };
    case "broad":
      return {
        shoulderHalfW: 46,
        hipHalfW: 48,
        bellyBulge: 2,
        armWidth: 19.5,
        armStroke: 18.5,
        armOutline: 26.5,
        legSpread: 17,
        legWidth: 23,
        headOffsetX: 0,
        headOffsetY: -2,
        neckTilt: 0,
        torsoExtraLean: 0,
        sideTorsoExtraW: 6,
      };
    case "stout":
      return {
        shoulderHalfW: 42,
        hipHalfW: 56,
        bellyBulge: 12,
        armWidth: 18.5,
        armStroke: 17.5,
        armOutline: 25.5,
        legSpread: 18,
        legWidth: 23,
        headOffsetX: 0,
        headOffsetY: 2,
        neckTilt: 0,
        torsoExtraLean: 0,
        sideTorsoExtraW: 11,
      };
    case "elderHunched":
      return {
        shoulderHalfW: 36,
        hipHalfW: 44,
        bellyBulge: 3,
        armWidth: 15,
        armStroke: 14,
        armOutline: 21.5,
        legSpread: 14,
        legWidth: 19,
        headOffsetX: 3,
        headOffsetY: 9,
        neckTilt: 10,
        torsoExtraLean: 0,
        sideTorsoExtraW: 2,
      };
    case "regular":
    default:
      return {
        shoulderHalfW: 38,
        hipHalfW: 46,
        bellyBulge: 0,
        armWidth: 17,
        armStroke: 16,
        armOutline: 24,
        legSpread: 15,
        legWidth: 21,
        headOffsetX: 0,
        headOffsetY: 0,
        neckTilt: 0,
        torsoExtraLean: 0,
        sideTorsoExtraW: 0,
      };
  }
}

export function buildFrontTorsoPath(
  metrics: BodyBuildMetrics,
  bodyHeight: number
): string {
  const { shoulderHalfW: sw, hipHalfW: hw, bellyBulge: bb } = metrics;
  if (bb === 0) {
    return `M ${-sw} -18 C ${-(sw + 4)} -26, ${sw + 4} -26, ${sw} -18 L ${hw} ${bodyHeight} C ${hw} ${bodyHeight + 8}, ${-hw} ${bodyHeight + 8}, ${-hw} ${bodyHeight} Z`;
  }
  const midY = Math.round(bodyHeight * 0.56);
  const midW = hw + bb;
  return `M ${-sw} -18 C ${-(sw + 4)} -26, ${sw + 4} -26, ${sw} -18 Q ${midW} ${midY} ${hw} ${bodyHeight} C ${hw} ${bodyHeight + 8}, ${-hw} ${bodyHeight + 8}, ${-hw} ${bodyHeight} Q ${-midW} ${midY} ${-sw} -18 Z`;
}
