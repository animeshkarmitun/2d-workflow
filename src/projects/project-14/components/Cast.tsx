import React from "react";
import { useCurrentFrame } from "remotion";
import {
  CharacterRig,
  resolveCharacterAppearance,
  type CharacterAppearance,
  type CharacterProps,
} from "../../../components/Characters";
import type { CharacterId } from "../storyData";

const OUTLINE = "#0f172a";

export const CHARACTER_BASE_SCALES: Record<CharacterId, number> = {
  alamgir: 1.0,
  makbul: 1.04,
  rahela: 0.96,
  latifa: 0.94,
  masum: 1.02,
  tekka: 0.96,
} as const;

/**
 * Returns the `y` prop to anchor a character's feet cleanly on `groundY` (default 695,
 * safely clearing the y=780 subtitle zone on 1920x1080).
 */
export function groundYFor(
  character: CharacterId,
  groundY = 695,
  scale = 1
): number {
  const effectiveScale = scale * CHARACTER_BASE_SCALES[character];
  return Math.round(groundY - 182 * effectiveScale);
}

export interface Project14CharacterProps extends CharacterProps {
  /** Alias for `flipX` so scene animators can pass either `flip` or `flipX`. */
  flip?: boolean;
  /** Ground contact shadow beneath feet (defaults to true). */
  showShadow?: boolean;
}

interface ComputedRigTransforms {
  rootTransform: string;
  bodyTransform: string;
  headTransform: string;
  leftWrist: { x: number; y: number };
  rightWrist: { x: number; y: number };
  isSide: boolean;
  isKneel: boolean;
  legSwing: number;
}

/**
 * Mirrors CharacterRig's exact root/torso/head/wrist transforms so layered dress-up
 * and props (sweet pot, yellow measuring tape, sharbat glass, ghomta, mud splatters,
 * sunglasses, gamcha, bamboo stick) stay pixel-locked to `bodyLean`, `headTilt`,
 * `flip`/`flipX`, `squashX/Y`, `walkPhase`, `pose`, and `gesture`.
 */
function useRigTransforms(
  props: Project14CharacterProps,
  effectiveScale: number,
  blinkOffset: number
): ComputedRigTransforms {
  const rawFrame = useCurrentFrame();
  const {
    x = 0,
    y = 0,
    flipX = false,
    flip,
    expression = "neutral",
    pose = "front",
    gesture = "idle",
    mouthOpen = 0,
    walkPhase = 0,
    pointingRight = false,
    tremble = false,
    headTilt = 0,
    bodyLean = 0,
    squashX = 1,
    squashY = 1,
    followThroughLag = 0,
    animateOnTwos = false,
  } = props;

  const resolvedFlip = flipX || Boolean(flip);
  const frame = animateOnTwos ? Math.floor(rawFrame / 2) * 2 : rawFrame;
  const shakeX = tremble ? Math.sin(frame * 1.9) * 3 : 0;
  const shakeY = tremble ? Math.cos(frame * 2.3) * 1.5 : 0;
  const breathY = Math.sin(frame * 0.09 + blinkOffset) * 1.6;
  const talkBobY = -mouthOpen * 3.2;
  const effectiveHeadTilt =
    headTilt +
    (expression === "ashamed" && headTilt === 0 ? 10 : 0) +
    mouthOpen * 2.2 +
    followThroughLag * 0.55;

  const sx = resolvedFlip ? -effectiveScale : effectiveScale;

  if (pose === "sideWalk" || pose === "sideRun") {
    const isRun = pose === "sideRun";
    const stride = Math.sin(walkPhase) * (isRun ? 36 : 26);
    const bounce = Math.abs(Math.cos(walkPhase)) * (isRun ? 7 : 4);
    const lean = isRun ? 14 : 6;
    const armSwing = stride * (isRun ? 0.95 : 0.65);
    const backSwing = walkPhase === 0 ? 11 : -armSwing;
    const frontSwing = walkPhase === 0 ? -11 : armSwing;
    const footAnchorY = 183 + bounce;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const frontRad = toRad(frontSwing);
    const backRad = toRad(backSwing);

    return {
      rootTransform: `translate(${x}, ${y - bounce}) scale(${sx}, ${effectiveScale}) translate(0, ${footAnchorY}) scale(${squashX}, ${squashY}) translate(0, ${-footAnchorY})`,
      bodyTransform: `rotate(${lean})`,
      headTransform: `translate(8, -74)`,
      leftWrist: {
        x: -8 - Math.sin(backRad) * 72,
        y: -5 + Math.cos(backRad) * 72,
      },
      rightWrist: {
        x: 10 - Math.sin(frontRad) * 74,
        y: -5 + Math.cos(frontRad) * 74,
      },
      isSide: true,
      isKneel: false,
      legSwing: stride,
    };
  }

  if (pose === "kneel") {
    const sobBob = Math.sin(frame * 0.25) * 2.5 + breathY * 0.6;
    const handY = gesture === "plead" ? 28 : 44;
    return {
      rootTransform: `translate(${x + shakeX}, ${y + 38 + shakeY}) scale(${sx}, ${effectiveScale}) translate(0, 144) scale(${squashX}, ${squashY}) translate(0, -144)`,
      bodyTransform: `translate(0, ${sobBob}) rotate(${8 + bodyLean})`,
      headTransform: `translate(4, ${-70 + talkBobY}) rotate(${effectiveHeadTilt})`,
      leftWrist:
        gesture === "handsOnHead"
          ? { x: -26, y: -96 }
          : gesture === "armsOutPanic"
            ? { x: -84, y: -56 }
            : gesture === "coverFace"
              ? { x: -16, y: -62 }
              : gesture === "hugLeft"
                ? { x: -88, y: -12 }
                : gesture === "reachLeft"
                  ? { x: -82, y: -34 }
                  : gesture === "holdHandLeft"
                    ? { x: -76, y: 18 }
                    : { x: -18, y: handY },
      rightWrist:
        gesture === "handsOnHead"
          ? { x: 26, y: -96 }
          : gesture === "armsOutPanic"
            ? { x: 84, y: -56 }
            : gesture === "waveOff"
              ? { x: 84, y: -28 }
              : gesture === "coverFace"
                ? { x: 16, y: -62 }
                : gesture === "comfortReach"
                  ? { x: 82, y: -34 }
                  : gesture === "hugRight"
                    ? { x: 88, y: -12 }
                    : gesture === "holdHandRight"
                      ? { x: 76, y: 18 }
                      : gesture === "handOnHeart"
                        ? { x: 14, y: 10 }
                        : { x: 18, y: handY },
      isSide: false,
      isKneel: true,
      legSwing: 0,
    };
  }

  const legSwing = walkPhase !== 0 ? Math.sin(walkPhase) * 20 : 0;
  const gestureBob = Math.sin(frame * 0.16) * 3;
  const pointShake = pointingRight ? Math.sin(frame * 0.5) * 4 : 0;

  let leftArmRot = walkPhase !== 0 ? -legSwing * 0.75 : 12;
  let rightArmRot = walkPhase !== 0 ? legSwing * 0.75 : -12;
  if (gesture === "comfortReach") {
    leftArmRot = 12;
    rightArmRot = -68 + gestureBob * 0.5;
  } else if (gesture === "reachLeft") {
    leftArmRot = 68 - gestureBob * 0.5;
    rightArmRot = -12;
  } else if (gesture === "waveOff") {
    leftArmRot = 14;
    rightArmRot = -102 + Math.sin(frame * 0.35) * 14;
  } else if (gesture === "armsOutPanic") {
    leftArmRot = 52 + gestureBob * 0.8;
    rightArmRot = -52 - gestureBob * 0.8;
  } else if (gesture === "hugRight") {
    leftArmRot = 16;
    rightArmRot = -76;
  } else if (gesture === "hugLeft") {
    leftArmRot = 76;
    rightArmRot = -16;
  }

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const lRad = toRad(leftArmRot);
  const rRad = toRad(pointingRight ? -78 + pointShake : rightArmRot);

  let leftWrist = {
    x: -39 - Math.sin(lRad) * 77,
    y: -10 + Math.cos(lRad) * 77,
  };
  let rightWrist = {
    x: 39 - Math.sin(rRad) * 77,
    y: -10 + Math.cos(rRad) * 77,
  };

  if (!pointingRight) {
    if (gesture === "plead") {
      leftWrist = { x: -22, y: 18 + gestureBob * 0.5 };
      rightWrist = { x: 22, y: 18 + gestureBob * 0.5 };
    } else if (gesture === "handOnHeart") {
      rightWrist = { x: 14, y: 14 };
    } else if (gesture === "holdHandLeft") {
      leftWrist = { x: -76, y: 48 };
    } else if (gesture === "holdHandRight") {
      rightWrist = { x: 76, y: 48 };
    } else if (gesture === "coverFace") {
      leftWrist = { x: -20, y: -64 + gestureBob * 0.3 };
      rightWrist = { x: 20, y: -64 + gestureBob * 0.3 };
    } else if (gesture === "handsOnHead") {
      leftWrist = { x: -32, y: -112 + gestureBob * 0.3 };
      rightWrist = { x: 32, y: -112 + gestureBob * 0.3 };
    } else if (gesture === "cough") {
      rightWrist = { x: 16, y: -46 + Math.sin(frame * 0.6) * 3 };
    }
  }

  return {
    rootTransform: `translate(${x + shakeX}, ${y + shakeY}) scale(${sx}, ${effectiveScale}) translate(0, 182) scale(${squashX}, ${squashY}) translate(0, -182)`,
    bodyTransform: `translate(0, ${breathY}) rotate(${bodyLean})`,
    headTransform: `translate(0, ${-74 + talkBobY}) rotate(${effectiveHeadTilt})`,
    leftWrist,
    rightWrist,
    isSide: false,
    isKneel: false,
    legSwing,
  };
}

function forwardRigProps(
  props: Project14CharacterProps,
  effectiveScale: number,
  blinkOffset: number,
  appearance: CharacterAppearance
): CharacterProps {
  const {
    flip,
    flipX,
    scale: _s,
    showShadow: _sh,
    appearance: customApp,
    ...rest
  } = props;
  return {
    blinkOffset,
    ...rest,
    scale: effectiveScale,
    flipX: flipX ?? Boolean(flip),
    appearance: { ...appearance, ...customApp },
  };
}

// ---------------------------------------------------------------------------
// Shared Reusable Prop Drawings (Sweet Pot, Measuring Tape, Brass Tray)
// ---------------------------------------------------------------------------

/** Clay pot of Bogura doi & rosogolla wrapped with red cloth lid */
const SweetClayPot: React.FC<{ x?: number; y?: number; scale?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Hanging twine cradle */}
    <path d="M -14 -34 L -18 -6 M 14 -34 L 18 -6" stroke="#fde68a" strokeWidth={2.6} />
    <path d="M -15 -34 Q 0 -46 15 -34" fill="none" stroke="#b45309" strokeWidth={3.5} />
    {/* Earthenware terracotta belly */}
    <ellipse cx={0} cy={6} rx={24} ry={20} fill="#c2410c" stroke={OUTLINE} strokeWidth={3.6} />
    <path d="M -14 4 Q -6 14 10 12" fill="none" stroke="#fdba74" strokeWidth={2.5} opacity={0.5} />
    {/* Red cloth lid tied cleanly around rim */}
    <path
      d="M -21 -6 Q 0 -22 21 -6 L 18 2 Q 0 6 -18 2 Z"
      fill="#dc2626"
      stroke={OUTLINE}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
    <path d="M -17 -3 Q 0 3 17 -3" fill="none" stroke="#fbbf24" strokeWidth={2.8} />
    <circle cx={0} cy={-1} r={3.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.6} />
  </g>
);

/** Bright yellow carpenter measuring tape coil & optional extended ribbon */
const YellowMeasuringTape: React.FC<{
  mode: "tuckedUnderArm" | "inHand" | "extended";
  lengthPx?: number;
}> = ({ mode, lengthPx = 150 }) => {
  if (mode === "tuckedUnderArm") {
    return (
      <g transform="translate(-34, 16) rotate(-14)">
        <rect
          x={-11}
          y={-15}
          width={22}
          height={30}
          rx={7}
          fill="#facc15"
          stroke={OUTLINE}
          strokeWidth={3.2}
        />
        <circle cx={0} cy={0} r={5} fill="#0f172a" />
        <path
          d="M -8 10 L -14 34 L -6 36 L -2 12"
          fill="#facc15"
          stroke={OUTLINE}
          strokeWidth={2.4}
        />
        <line x1={-12} y1={20} x2={-7} y2={20} stroke={OUTLINE} strokeWidth={1.8} />
        <line x1={-13} y1={27} x2={-8} y2={27} stroke={OUTLINE} strokeWidth={1.8} />
      </g>
    );
  }

  const tapeLen = Math.max(40, lengthPx);
  const tickPositions: number[] = [];
  if (mode === "extended") {
    for (let tx = 18; tx < tapeLen - 8; tx += 12) {
      tickPositions.push(tx);
    }
  }

  return (
    <g>
      {/* Extended taut measuring ribbon */}
      {mode === "extended" && (
        <g>
          <rect
            x={8}
            y={-5}
            width={tapeLen}
            height={11}
            rx={2}
            fill="#facc15"
            stroke={OUTLINE}
            strokeWidth={2.8}
          />
          {tickPositions.map((tx, idx) => (
            <line
              key={tx}
              x1={tx}
              y1={-5}
              x2={tx}
              y2={idx % 2 === 0 ? 2 : -1}
              stroke={OUTLINE}
              strokeWidth={1.8}
            />
          ))}
          {/* Silver metal end-hook */}
          <path
            d={`M ${8 + tapeLen} -6 L ${13 + tapeLen} -6 L ${13 + tapeLen} 8 L ${9 + tapeLen} 8`}
            fill="none"
            stroke="#94a3b8"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </g>
      )}
      {/* Hanging ribbon tail when coiled in hand */}
      {mode === "inHand" && (
        <g>
          <path
            d="M 6 4 L 18 28 L 10 31 L 0 8"
            fill="#facc15"
            stroke={OUTLINE}
            strokeWidth={2.4}
          />
          <line x1={8} y1={14} x2={13} y2={13} stroke={OUTLINE} strokeWidth={1.8} />
          <line x1={11} y1={21} x2={16} y2={20} stroke={OUTLINE} strokeWidth={1.8} />
        </g>
      )}
      {/* Bright yellow tape reel casing */}
      <rect
        x={-14}
        y={-14}
        width={28}
        height={28}
        rx={9}
        fill="#facc15"
        stroke={OUTLINE}
        strokeWidth={3.2}
      />
      <circle cx={0} cy={0} r={6} fill="#334155" stroke={OUTLINE} strokeWidth={2} />
      <rect x={-14} y={-4} width={6} height={8} rx={2} fill="#ef4444" stroke={OUTLINE} strokeWidth={1.6} />
    </g>
  );
};

/** Brass sweet platter with chomchom & sandesh */
const BrassSweetTray: React.FC<{ x?: number; y?: number; scale?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Brass platter rim */}
    <ellipse cx={0} cy={4} rx={36} ry={10} fill="#d97706" stroke={OUTLINE} strokeWidth={3.4} />
    <ellipse cx={0} cy={1} rx={32} ry={8} fill="#fbbf24" stroke={OUTLINE} strokeWidth={2} />
    {/* Chomchom & Sandesh sweets */}
    <ellipse cx={-14} cy={-3} rx={8} ry={5} fill="#9a3412" stroke={OUTLINE} strokeWidth={2.2} />
    <ellipse cx={0} cy={-5} rx={8} ry={5} fill="#fef3c7" stroke={OUTLINE} strokeWidth={2.2} />
    <ellipse cx={14} cy={-3} rx={8} ry={5} fill="#b45309" stroke={OUTLINE} strokeWidth={2.2} />
    <ellipse cx={-6} cy={-9} rx={7} ry={4.5} fill="#fde68a" stroke={OUTLINE} strokeWidth={2.2} />
    <ellipse cx={8} cy={-9} rx={7} ry={4.5} fill="#c2410c" stroke={OUTLINE} strokeWidth={2.2} />
    {/* Mawa sprinkle dots */}
    <circle cx={-14} cy={-4} r={1.6} fill="#fef3c7" />
    <circle cx={14} cy={-4} r={1.6} fill="#fef3c7" />
  </g>
);

// ---------------------------------------------------------------------------
// 1. AlamgirCharacter — Honest Carpenter (26 yrs)
// ---------------------------------------------------------------------------

export interface AlamgirCharacterProps extends Project14CharacterProps {
  /** Clay pot of Bogura doi & rosogolla wrapped with red cloth lid */
  holdingSweetPot?: boolean;
  /** Yellow carpenter measuring tape state */
  tapeMode?: "none" | "tuckedUnderArm" | "inHand" | "extended";
  /** Extended ribbon length in px when tapeMode="extended" (default 150) */
  tapeLengthPx?: number;
  /** Scene 7 festive groom shawl, flower garland & wedding pagri */
  groomMode?: boolean;
}

export const AlamgirCharacter: React.FC<AlamgirCharacterProps> = ({
  holdingSweetPot = false,
  tapeMode = "none",
  tapeLengthPx = 150,
  groomMode = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.alamgir;
  const rig = useRigTransforms(rest, effectiveScale, 12);
  const showShadow = rest.showShadow !== false;

  const appearance = resolveCharacterAppearance("poorYouth", {
    outfit: "kurta",
    outfitColor: "#f8fafc",
    outfitAccent: "#d97706",
    sleeveColor: "#f1f5f9",
    collarStyle: "embroideredKurta",
    belt: false,
    pantsColor: "#334155",
    skinTone: "#dca278",
    skinShadow: "#c98b60",
    hairStyle: "short",
    hairColor: "#0f172a",
    shawl: groomMode,
    shawlColor: "#991b1b",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 12, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig {...rigProps} />

      {/* Synced Layered Overlays */}
      <g transform={rig.rootTransform}>
        {/* Shiny new black leather shoes highlight */}
        {!rig.isKneel && (
          <g>
            {rig.isSide ? (
              <>
                <g transform={`translate(-7, 86) rotate(${-rig.legSwing})`}>
                  <path d="M -2 78 Q 6 75 15 79" fill="none" stroke="#e2e8f0" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
                </g>
                <g transform={`translate(7, 86) rotate(${rig.legSwing})`}>
                  <path d="M -1 78 Q 7 75 16 79" fill="none" stroke="#e2e8f0" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
                </g>
              </>
            ) : (
              <>
                <g transform={`translate(-15, 92) rotate(${rig.legSwing})`}>
                  <path d="M -8 78 Q 2 75 11 79" fill="none" stroke="#e2e8f0" strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
                </g>
                <g transform={`translate(15, 92) rotate(${-rig.legSwing})`}>
                  <path d="M -8 78 Q 2 75 11 79" fill="none" stroke="#e2e8f0" strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
                </g>
              </>
            )}
          </g>
        )}

        <g transform={rig.bodyTransform}>
          {/* Gold-bordered groom shawl trim & floral wedding garland (Scene 7) */}
          {groomMode && !rig.isSide && (
            <g>
              <path
                d="M -39 -18 C -42 18, -32 58, -14 78 L -28 84 C -46 62, -48 22, -44 -14 Z"
                fill="#991b1b"
                stroke={OUTLINE}
                strokeWidth={3}
              />
              <path
                d="M -36 -10 C -37 18, -29 52, -16 74"
                fill="none"
                stroke="#fbbf24"
                strokeWidth={3}
              />
              {/* Marigold & Jasmine Wedding Garland */}
              <path
                d="M -20 -18 C -22 24, -10 54, 0 58 C 10 54, 22 24, 20 -18"
                fill="none"
                stroke="#f59e0b"
                strokeWidth={11}
                strokeLinecap="round"
              />
              <path
                d="M -20 -18 C -22 24, -10 54, 0 58 C 10 54, 22 24, 20 -18"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={2.2}
                strokeDasharray="6 6"
              />
              {[-16, -6, 6, 16].map((gx, idx) => (
                <circle
                  key={gx}
                  cx={gx}
                  cy={idx === 1 || idx === 2 ? 44 : 14}
                  r={4.5}
                  fill={idx % 2 === 0 ? "#fef3c7" : "#ef4444"}
                  stroke={OUTLINE}
                  strokeWidth={1.6}
                />
              ))}
            </g>
          )}

          {/* Tape tucked snugly under left arm */}
          {tapeMode === "tuckedUnderArm" && !rig.isSide && (
            <YellowMeasuringTape mode="tuckedUnderArm" />
          )}

          {/* Tape held in right hand (inHand or extended) */}
          {(tapeMode === "inHand" || tapeMode === "extended") && (
            <g transform={`translate(${rig.rightWrist.x + 8}, ${rig.rightWrist.y + 4})`}>
              <YellowMeasuringTape mode={tapeMode} lengthPx={tapeLengthPx} />
            </g>
          )}

          {/* Clay pot of Bogura doi & rosogolla carried cleanly without obscuring face */}
          {holdingSweetPot && (
            <g
              transform={
                rig.isSide
                  ? `translate(${rig.rightWrist.x + 16}, ${rig.rightWrist.y + 20})`
                  : `translate(${rig.rightWrist.x + 14}, ${rig.rightWrist.y + 22})`
              }
            >
              <SweetClayPot scale={0.95} />
            </g>
          )}

          {/* Head-synced Groom Wedding Pagri/Cap (Scene 7) */}
          {groomMode && (
            <g transform={rig.headTransform}>
              <g transform="translate(0, -34)">
                <path
                  d="M -46 10 C -44 -28, 44 -28, 46 10 Q 0 18 -46 10 Z"
                  fill="#fef3c7"
                  stroke={OUTLINE}
                  strokeWidth={3.8}
                />
                <path
                  d="M -42 -2 Q 0 -16 42 -2"
                  fill="none"
                  stroke="#d97706"
                  strokeWidth={5}
                />
                <path
                  d="M -38 6 Q 0 14 38 6"
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth={4}
                />
                {/* Kalgi crest */}
                <path
                  d="M 8 -14 C 14 -38, 28 -36, 20 -12 Z"
                  fill="#fbbf24"
                  stroke={OUTLINE}
                  strokeWidth={2.6}
                />
                <circle cx={12} cy={-10} r={5} fill="#dc2626" stroke={OUTLINE} strokeWidth={2} />
              </g>
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. MakbulCharacter — Landlord Makbul Shikdar (52 yrs)
// ---------------------------------------------------------------------------

export interface MakbulCharacterProps extends Project14CharacterProps {
  /** Vintage phone or folded paper note held in hand */
  holdingPhoneOrPaper?: boolean;
  /** 0..1 comedic anger redness tint on face (Scene 4) */
  faceRedness?: number;
}

export const MakbulCharacter: React.FC<MakbulCharacterProps> = ({
  holdingPhoneOrPaper = false,
  faceRedness = 0,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.makbul;
  const rig = useRigTransforms(rest, effectiveScale, 29);
  const showShadow = rest.showShadow !== false;
  const clampedRed = Math.max(0, Math.min(1, faceRedness));

  const appearance = resolveCharacterAppearance("richBusinessman", {
    outfit: "kurta",
    outfitColor: "#7f1d1d",
    outfitAccent: "#fbbf24",
    collarStyle: "embroideredKurta",
    vest: true,
    vestColor: "#1e1b4b",
    pantsColor: "#f8fafc",
    skinTone: "#e5b895",
    skinShadow: "#d19d77",
    hairStyle: "receding",
    hairColor: "#94a3b8",
    glasses: true,
    mustache: true,
    watch: true,
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 29, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={53 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Gold pocket-watch chain draped across navy vest */}
          {!rig.isSide && (
            <path
              d="M 8 44 Q 20 62 34 52"
              fill="none"
              stroke="#fbbf24"
              strokeWidth={2.8}
              strokeDasharray="4 2"
            />
          )}

          {/* Optional phone or paper held at right hand */}
          {holdingPhoneOrPaper && (
            <g transform={`translate(${rig.rightWrist.x + 6}, ${rig.rightWrist.y - 8}) rotate(-10)`}>
              <rect
                x={-8}
                y={-18}
                width={16}
                height={30}
                rx={4}
                fill="#1e293b"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              <rect x={-5} y={-14} width={10} height={11} rx={1.5} fill="#38bdf8" />
              <line x1={5} y1={-18} x2={5} y2={-26} stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
            </g>
          )}

          {/* Head-synced comedic face redness tint */}
          {clampedRed > 0.02 && (
            <g transform={rig.headTransform}>
              <circle
                cx={0}
                cy={0}
                r={44}
                fill="#ef4444"
                opacity={clampedRed * 0.4}
              />
              {clampedRed >= 0.6 && (
                <g opacity={clampedRed * 0.85}>
                  <circle cx={-56} cy={-30} r={8} fill="#f1f5f9" stroke={OUTLINE} strokeWidth={2} />
                  <circle cx={56} cy={-30} r={8} fill="#f1f5f9" stroke={OUTLINE} strokeWidth={2} />
                </g>
              )}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. RahelaCharacter — Mother Rahela Begum (45 yrs)
// ---------------------------------------------------------------------------

export interface RahelaCharacterProps extends Project14CharacterProps {
  /** Tall glass of cold lemon sharbat with ice cubes */
  holdingSharbatGlass?: boolean;
  /** Brass plate of sweets */
  holdingSweetPlate?: boolean;
  /** Scene 3 scandalized gasp covering mouth with purple/gold saree aanchal */
  aanchalCoverMouth?: boolean;
}

export const RahelaCharacter: React.FC<RahelaCharacterProps> = ({
  holdingSharbatGlass = false,
  holdingSweetPlate = false,
  aanchalCoverMouth = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.rahela;
  const rig = useRigTransforms(rest, effectiveScale, 44);
  const showShadow = rest.showShadow !== false;

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#9333ea",
    outfitAccent: "#f59e0b",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#a855f7",
    bindi: true,
    earrings: true,
    pantsColor: "#9333ea",
    skinTone: "#deb08b",
    skinShadow: "#c8956e",
    hairStyle: "long",
    hairColor: "#334155",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 44, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={50 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.26)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Hair bun & subtle gold bangles */}
          <g transform={rig.headTransform}>
            <circle
              cx={rig.isSide ? -44 : 0}
              cy={rig.isSide ? 18 : -44}
              r={16}
              fill="#334155"
              stroke={OUTLINE}
              strokeWidth={3.6}
            />
            <circle
              cx={rig.isSide ? -46 : 6}
              cy={rig.isSide ? 14 : -46}
              r={4}
              fill="#fbbf24"
              stroke={OUTLINE}
              strokeWidth={1.6}
            />
            {/* Subtle paan-red lip accent */}
            <ellipse cx={0} cy={29} rx={6.5} ry={2.4} fill="#be123c" opacity={0.45} />
          </g>

          {/* Cold lemon sharbat glass with ice cubes & lemon slice */}
          {holdingSharbatGlass && (
            <g transform={`translate(${rig.rightWrist.x + 8}, ${rig.rightWrist.y - 12})`}>
              {/* Coaster tray */}
              <ellipse cx={0} cy={14} rx={18} ry={5} fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.5} />
              {/* Glass */}
              <polygon
                points="-9,-14 9,-14 7,12 -7,12"
                fill="#fef08a"
                stroke={OUTLINE}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              {/* Ice cubes */}
              <rect x={-5} y={-9} width={6} height={6} rx={1} fill="#e0f2fe" stroke="#38bdf8" strokeWidth={1.2} />
              <rect x={1} y={-5} width={5} height={5} rx={1} fill="#e0f2fe" stroke="#38bdf8" strokeWidth={1.2} />
              {/* Green lemon slice on rim */}
              <circle cx={9} cy={-14} r={6} fill="#84cc16" stroke={OUTLINE} strokeWidth={2} />
              <circle cx={9} cy={-14} r={3.5} fill="#fef08a" />
            </g>
          )}

          {/* Brass sweet plate (clamped safely below shoulder line) */}
          {holdingSweetPlate && (
            <g transform={`translate(${rig.leftWrist.x - 10}, ${Math.max(12, rig.leftWrist.y - 6)})`}>
              <BrassSweetTray scale={0.88} />
            </g>
          )}

          {/* Scene 3: Scandalized gasp holding purple-and-gold saree aanchal over mouth */}
          {aanchalCoverMouth && !rig.isSide && (
            <g>
              <path
                d="M -36 -16 C -26 -42, 4 -52, 22 -48 C 28 -36, 18 -18, 2 2 Z"
                fill="#9333ea"
                stroke={OUTLINE}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              <path
                d="M -28 -20 C -14 -42, 8 -46, 20 -44"
                fill="none"
                stroke="#f59e0b"
                strokeWidth={4}
              />
              {rest.gesture !== "coverFace" && (
                <circle cx={14} cy={-44} r={9} fill="#c8956e" stroke={OUTLINE} strokeWidth={3} />
              )}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. LatifaCharacter — Bride Latifa (22 yrs)
// ---------------------------------------------------------------------------

export interface LatifaCharacterProps extends Project14CharacterProps {
  /** Sheer gold-trimmed red bridal ghomta veil over head */
  ghomta?: boolean;
  /** Brass tray with chomchom/sandesh (Scene 4) */
  holdingSweetTray?: boolean;
  /** Scene 7 jasmine/marigold bridal hair flowers, tikli & jewelry */
  bridalMode?: boolean;
  /** Scene 7 playfully holding Alamgir's snatched yellow tape */
  holdingTape?: boolean;
}

export const LatifaCharacter: React.FC<LatifaCharacterProps> = ({
  ghomta = false,
  holdingSweetTray = false,
  bridalMode = false,
  holdingTape = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.latifa;
  const rig = useRigTransforms(rest, effectiveScale, 61);
  const showShadow = rest.showShadow !== false;

  const appearance = resolveCharacterAppearance("mother", {
    outfit: "saree",
    outfitColor: "#dc2626",
    outfitAccent: "#fbbf24",
    collarStyle: "borderedSaree",
    shawl: true,
    shawlColor: "#ef4444",
    bindi: true,
    earrings: true,
    pantsColor: "#dc2626",
    skinTone: "#e5b895",
    skinShadow: "#cf9b74",
    hairStyle: "long",
    hairColor: "#0f172a",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 61, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={48 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.26)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Gold bangles on both wrists */}
          {!rig.isSide && (
            <g>
              <circle cx={rig.leftWrist.x} cy={rig.leftWrist.y - 8} r={9} fill="none" stroke="#fbbf24" strokeWidth={4} />
              <circle cx={rig.rightWrist.x} cy={rig.rightWrist.y - 8} r={9} fill="none" stroke="#fbbf24" strokeWidth={4} />
            </g>
          )}

          {/* Scene 7 Bridal Necklace (Sitahar) */}
          {bridalMode && !rig.isSide && (
            <g>
              <path
                d="M -20 -18 Q 0 12 20 -18"
                fill="none"
                stroke="#fbbf24"
                strokeWidth={5}
                strokeLinecap="round"
              />
              <path
                d="M -24 -16 Q 0 28 24 -16"
                fill="none"
                stroke="#fbbf24"
                strokeWidth={3.5}
              />
              <circle cx={0} cy={10} r={5} fill="#dc2626" stroke="#fbbf24" strokeWidth={2} />
            </g>
          )}

          {/* Brass tray with chomchom & sandesh */}
          {holdingSweetTray && (
            <g transform={`translate(${rig.rightWrist.x - 10}, ${rig.rightWrist.y - 6})`}>
              <BrassSweetTray scale={0.96} />
            </g>
          )}

          {/* Snatched yellow measuring tape (Scene 7) */}
          {holdingTape && (() => {
            const tapeOnLeft =
              rest.gesture === "reachLeft" || rest.gesture === "holdHandLeft";
            const tapeWrist = tapeOnLeft ? rig.leftWrist : rig.rightWrist;
            const tapeOffsetX = tapeOnLeft ? -6 : 6;
            return (
              <g transform={`translate(${tapeWrist.x + tapeOffsetX}, ${tapeWrist.y - 4})`}>
                <YellowMeasuringTape mode="inHand" />
              </g>
            );
          })()}

          {/* Head-synced Bridal Jewelry & Ghomta Veil */}
          <g transform={rig.headTransform}>
            {bridalMode && (
              <g>
                {/* Jasmine & Marigold floral hair garland */}
                {[-38, -24, -10, 10, 24, 38].map((fx, i) => (
                  <circle
                    key={fx}
                    cx={fx}
                    cy={-40 + Math.abs(fx) * 0.25}
                    r={6.5}
                    fill={i % 2 === 0 ? "#fef3c7" : "#f59e0b"}
                    stroke={OUTLINE}
                    strokeWidth={2}
                  />
                ))}
                {/* Gold Tikli */}
                <line x1={0} y1={-46} x2={0} y2={-30} stroke="#fbbf24" strokeWidth={3} />
                <circle cx={0} cy={-29} r={5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />
                {/* Nose ring (Noth) */}
                <circle cx={8} cy={14} r={5.5} fill="none" stroke="#fbbf24" strokeWidth={2.4} />
              </g>
            )}

            {/* Sheer gold-trimmed red ghomta veil arching over head (leaves face visible!) */}
            {ghomta && (
              <g>
                <path
                  d="M -52 38 C -56 -36, -34 -56, 0 -56 C 34 -56, 56 -36, 52 38 L 42 42 C 44 -20, 28 -36, 0 -36 C -28 -36, -44 -20, -42 42 Z"
                  fill="#dc2626"
                  fillOpacity={0.86}
                  stroke={OUTLINE}
                  strokeWidth={3.6}
                  strokeLinejoin="round"
                />
                <path
                  d="M -45 32 C -46 -22, -28 -39, 0 -39 C 28 -39, 46 -22, 45 32"
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. MasumCharacter — Pompous City Groom Masum BSc (30 yrs)
// ---------------------------------------------------------------------------

export interface MasumCharacterProps extends Project14CharacterProps {
  /** Flashy dark sunglasses */
  wearingSunglasses?: boolean;
  /** Scene 5 black-brown gutter mud splatters across face, silk panjabi & shoes */
  mudCovered?: boolean;
  /** Gold ring sparkle / swagger cane */
  holdingCaneOrRing?: boolean;
}

export const MasumCharacter: React.FC<MasumCharacterProps> = ({
  wearingSunglasses = false,
  mudCovered = false,
  holdingCaneOrRing = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.masum;
  const rig = useRigTransforms(rest, effectiveScale, 77);
  const showShadow = rest.showShadow !== false;

  const appearance = resolveCharacterAppearance("modernYouth", {
    outfit: "kurta",
    outfitColor: "#0284c7",
    outfitAccent: "#fbbf24",
    sleeveColor: "#0ea5e9",
    collarStyle: "embroideredKurta",
    belt: false,
    watch: true,
    pantsColor: "#1e293b",
    skinTone: "#e4b48f",
    skinShadow: "#cf9b74",
    hairStyle: "short",
    hairColor: "#0f172a",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 77, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={52 * effectiveScale}
          ry={12 * effectiveScale}
          fill="rgba(2, 6, 23, 0.28)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        {/* Mud on shoes when mudCovered */}
        {mudCovered && !rig.isKneel && (
          <g fill="#451a03" stroke={OUTLINE} strokeWidth={2}>
            <ellipse cx={-13} cy={175} rx={17} ry={7.5} />
            <ellipse cx={17} cy={175} rx={17} ry={7.5} />
          </g>
        )}

        <g transform={rig.bodyTransform}>
          {/* Mud splatters across sky-teal silk panjabi (Scene 5) */}
          {mudCovered && (
            <g>
              <ellipse cx={-14} cy={18} rx={18} ry={12} fill="#451a03" opacity={0.92} />
              <ellipse cx={16} cy={46} rx={22} ry={14} fill="#292524" opacity={0.9} />
              <ellipse cx={-8} cy={78} rx={20} ry={11} fill="#451a03" opacity={0.88} />
              <circle cx={24} cy={12} r={7} fill="#78350f" opacity={0.9} />
              <circle cx={-28} cy={52} r={8} fill="#292524" opacity={0.88} />
              {/* Dripping mud streaks */}
              <path d="M -10 26 L -12 52 M 18 54 L 16 86" stroke="#451a03" strokeWidth={4} strokeLinecap="round" />
            </g>
          )}

          {/* Optional swagger cane or gold ring sparkle */}
          {holdingCaneOrRing && (
            <g transform={`translate(${rig.rightWrist.x}, ${rig.rightWrist.y})`}>
              <line x1={0} y1={2} x2={4} y2={92} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
              <line x1={0} y1={2} x2={4} y2={92} stroke="#92400e" strokeWidth={3} strokeLinecap="round" />
              <path d="M -6 2 Q 2 -8 10 2" fill="none" stroke="#fbbf24" strokeWidth={4.5} strokeLinecap="round" />
              <circle cx={0} cy={-4} r={4} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.6} />
            </g>
          )}

          {/* Head-synced Gelled Hair Crest, Sunglasses & Face Mud */}
          <g transform={rig.headTransform}>
            {/* Gelled pompadour hair crest */}
            <path
              d="M -32 -34 C -24 -64, 18 -66, 36 -38 C 20 -44, -8 -44, -32 -34 Z"
              fill="#0f172a"
              stroke={OUTLINE}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            <path
              d="M -18 -49 Q 4 -56 22 -44"
              fill="none"
              stroke="#38bdf8"
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.75}
            />

            {/* Flashy dark sunglasses */}
            {wearingSunglasses && (
              <g transform="translate(0, -4)">
                <rect x={-38} y={-10} width={32} height={20} rx={5} fill="#0f172a" stroke="#fbbf24" strokeWidth={2.5} />
                <rect x={6} y={-10} width={32} height={20} rx={5} fill="#0f172a" stroke="#fbbf24" strokeWidth={2.5} />
                <line x1={-6} y1={-4} x2={6} y2={-4} stroke="#fbbf24" strokeWidth={3.2} />
                <line x1={-32} y1={-6} x2={-22} y2={6} stroke="#f8fafc" strokeWidth={2.5} opacity={0.7} />
                <line x1={12} y1={-6} x2={22} y2={6} stroke="#f8fafc" strokeWidth={2.5} opacity={0.7} />
              </g>
            )}

            {/* Mud splatters across face & collapsed wet gel crest */}
            {mudCovered && (
              <g>
                <ellipse cx={-20} cy={14} rx={14} ry={9} fill="#451a03" opacity={0.92} />
                <ellipse cx={18} cy={-16} rx={12} ry={7} fill="#292524" opacity={0.88} />
                <circle cx={6} cy={22} r={6} fill="#78350f" opacity={0.9} />
                <path d="M -26 -38 L -20 -18 L -10 -34" fill="#451a03" stroke={OUTLINE} strokeWidth={2} />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. TekkaCharacter — Household Helper Tekka (20 yrs)
// ---------------------------------------------------------------------------

export interface TekkaCharacterProps extends Project14CharacterProps {
  /** Scene 1 wiping mirror with gamcha */
  holdingGamcha?: boolean;
  /** Scene 2 carrying Alamgir's clay pot of sweets */
  holdingSweetPot?: boolean;
  /** Scene 5 holding bamboo stick to defend courtyard */
  holdingBambooStick?: boolean;
}

export const TekkaCharacter: React.FC<TekkaCharacterProps> = ({
  holdingGamcha = false,
  holdingSweetPot = false,
  holdingBambooStick = false,
  ...rest
}) => {
  const effectiveScale = (rest.scale ?? 1) * CHARACTER_BASE_SCALES.tekka;
  const rig = useRigTransforms(rest, effectiveScale, 93);
  const showShadow = rest.showShadow !== false;

  const appearance = resolveCharacterAppearance("worker", {
    outfit: "shirt",
    outfitColor: "#d97706",
    outfitAccent: "#78350f",
    sleeveColor: "#b45309",
    collarStyle: "buttonShirt",
    belt: false,
    pantsColor: "#1e3a8a",
    skinTone: "#d4986e",
    skinShadow: "#bc8057",
    hairStyle: "short",
    hairColor: "#1e293b",
  });

  const rigProps = forwardRigProps(rest, effectiveScale, 93, appearance);

  return (
    <g>
      {showShadow && !rig.isKneel && (
        <ellipse
          cx={rest.x ?? 0}
          cy={(rest.y ?? 0) + 182 * effectiveScale}
          rx={49 * effectiveScale}
          ry={11 * effectiveScale}
          fill="rgba(2, 6, 23, 0.27)"
        />
      )}

      <CharacterRig {...rigProps} />

      <g transform={rig.rootTransform}>
        <g transform={rig.bodyTransform}>
          {/* Rustic lungi-style waist wrap & stripes */}
          {!rig.isSide && (
            <g>
              <rect x={-42} y={82} width={84} height={24} rx={4} fill="#1e3a8a" stroke={OUTLINE} strokeWidth={3.2} />
              <line x1={-38} y1={90} x2={38} y2={90} stroke="#f8fafc" strokeWidth={2.5} opacity={0.75} />
              <line x1={-38} y1={98} x2={38} y2={98} stroke="#ef4444" strokeWidth={2} opacity={0.75} />
            </g>
          )}

          {/* Bright red-and-white checkered Gamcha draped over shoulder */}
          {rig.isSide ? (
            <path
              d="M -18 -20 L 2 -20 L 8 46 L -14 48 Z"
              fill="#dc2626"
              stroke={OUTLINE}
              strokeWidth={2.8}
            />
          ) : (
            <g>
              <path
                d="M -35 -20 C -26 -14, -18 12, -20 48 L -38 46 C -42 16, -42 -8, -35 -20 Z"
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={2.8}
              />
              {[-10, 4, 18, 32].map((gy) => (
                <line
                  key={gy}
                  x1={-37}
                  y1={gy}
                  x2={-21}
                  y2={gy + 2}
                  stroke="#fef2f2"
                  strokeWidth={2.4}
                  opacity={0.85}
                />
              ))}
            </g>
          )}

          {/* Scene 1: Gamcha cloth in hand wiping mirror */}
          {holdingGamcha && (
            <g transform={`translate(${rig.rightWrist.x + 4}, ${rig.rightWrist.y - 6}) rotate(-20)`}>
              <path
                d="M -14 -12 Q 2 -18 16 -8 Q 14 14 -6 16 Q -18 6 -14 -12 Z"
                fill="#dc2626"
                stroke={OUTLINE}
                strokeWidth={3}
              />
              <line x1={-10} y1={-4} x2={12} y2={2} stroke="#fef2f2" strokeWidth={2.5} />
              <line x1={-8} y1={6} x2={8} y2={10} stroke="#fef2f2" strokeWidth={2.5} />
            </g>
          )}

          {/* Scene 2: Carrying Alamgir's sweet pot */}
          {holdingSweetPot && (
            <g transform={`translate(${rig.rightWrist.x + 12}, ${rig.rightWrist.y + 18})`}>
              <SweetClayPot scale={0.92} />
            </g>
          )}

          {/* Scene 5: Bamboo stick held upright to defend courtyard */}
          {holdingBambooStick && (
            <g transform={`translate(${rig.rightWrist.x + 4}, ${rig.rightWrist.y}) rotate(-18)`}>
              <rect
                x={-5}
                y={-125}
                width={10}
                height={180}
                rx={4}
                fill="#ca8a04"
                stroke={OUTLINE}
                strokeWidth={3.4}
              />
              {[-95, -55, -15, 25].map((jy) => (
                <line key={jy} x1={-6} y1={jy} x2={6} y2={jy} stroke="#78350f" strokeWidth={3} />
              ))}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. CourtyardGoat — Cute Bangladeshi Speckled White-Brown Village Goat
// ---------------------------------------------------------------------------

export interface CourtyardGoatProps {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  munching?: boolean;
  startled?: boolean;
  /** World X coordinate of the stake the goat is tied to */
  ropeToX?: number;
  /** World Y coordinate of the stake the goat is tied to */
  ropeToY?: number;
  showShadow?: boolean;
}

/**
 * Cute cel-shaded Bangladeshi speckled white-brown village goat.
 * Anchored at hooves `y = 0`. Supports `munching`, `startled`, `flip`, and `ropeToX/Y`.
 */
export const CourtyardGoat: React.FC<CourtyardGoatProps> = ({
  x,
  y,
  scale = 1,
  flip = false,
  munching = false,
  startled = false,
  ropeToX,
  ropeToY,
  showShadow = true,
}) => {
  const frame = useCurrentFrame();
  const dir = flip ? -1 : 1;

  const jumpY = startled ? -Math.abs(Math.sin(frame * 0.55)) * 14 : 0;
  const munchNod = munching ? Math.sin(frame * 0.42) * 5 : 0;
  const tailWag = Math.sin(frame * (startled ? 0.6 : 0.22)) * 18;
  const earPerk = startled ? -28 : Math.sin(frame * 0.14) * 5;

  // Rope attaches to collar neck anchor in world coordinates
  const collarWorldX = x + dir * 32 * scale;
  const collarWorldY = y + (-56 + jumpY) * scale;

  return (
    <g>
      {/* Optional tether rope behind goat */}
      {ropeToX !== undefined && ropeToY !== undefined && (
        <path
          d={`M ${ropeToX} ${ropeToY} Q ${(ropeToX + collarWorldX) * 0.5} ${Math.max(ropeToY, collarWorldY) + 22} ${collarWorldX} ${collarWorldY}`}
          fill="none"
          stroke="#b45309"
          strokeWidth={3.5 * scale}
          strokeLinecap="round"
        />
      )}

      <g transform={`translate(${x}, ${y + jumpY}) scale(${dir * scale}, ${scale})`}>
        {showShadow && (
          <ellipse
            cx={0}
            cy={-jumpY}
            rx={52}
            ry={10}
            fill="rgba(2, 6, 23, 0.28)"
          />
        )}

        {/* Far legs */}
        <path d="M -26 -36 L -30 -4" fill="none" stroke={OUTLINE} strokeWidth={13} strokeLinecap="round" />
        <path d="M -26 -36 L -30 -4" fill="none" stroke="#cbd5e1" strokeWidth={7} strokeLinecap="round" />
        <path d="M 18 -36 L 20 -4" fill="none" stroke={OUTLINE} strokeWidth={13} strokeLinecap="round" />
        <path d="M 18 -36 L 20 -4" fill="none" stroke="#cbd5e1" strokeWidth={7} strokeLinecap="round" />

        {/* Wagging stubby tail */}
        <g transform={`translate(-44, -64) rotate(${-30 + tailWag})`}>
          <path d="M 0 0 Q -14 -12 -18 -20 Q -6 -20 2 -6 Z" fill="#92400e" stroke={OUTLINE} strokeWidth={3.2} />
        </g>

        {/* Torso */}
        <ellipse cx={-4} cy={-50} rx={44} ry={25} fill="#f8fafc" stroke={OUTLINE} strokeWidth={4} />
        {/* Warm brown speckles */}
        <ellipse cx={-16} cy={-54} rx={14} ry={10} fill="#92400e" />
        <circle cx={12} cy={-44} r={8} fill="#78350f" />
        <circle cx={-2} cy={-62} r={6} fill="#b45309" />

        {/* Near legs + hooves */}
        <path d="M -18 -34 L -20 -3" fill="none" stroke={OUTLINE} strokeWidth={13} strokeLinecap="round" />
        <path d="M -18 -34 L -20 -3" fill="none" stroke="#f8fafc" strokeWidth={7} strokeLinecap="round" />
        <path d="M 26 -34 L 28 -3" fill="none" stroke={OUTLINE} strokeWidth={13} strokeLinecap="round" />
        <path d="M 26 -34 L 28 -3" fill="none" stroke="#f8fafc" strokeWidth={7} strokeLinecap="round" />
        {[-30, -20, 20, 28].map((hx) => (
          <ellipse key={hx} cx={hx} cy={-1} rx={6} ry={3.5} fill="#1e293b" stroke={OUTLINE} strokeWidth={2} />
        ))}

        {/* Neck & Red Collar */}
        <path
          d="M 24 -56 L 34 -78 L 48 -68 L 36 -42 Z"
          fill="#f8fafc"
          stroke={OUTLINE}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        <path d="M 26 -58 L 40 -48" stroke="#dc2626" strokeWidth={6} strokeLinecap="round" />
        <circle cx={38} cy={-45} r={4.5} fill="#fbbf24" stroke={OUTLINE} strokeWidth={1.8} />

        {/* Head */}
        <g transform={`translate(44, -80) rotate(${munchNod})`}>
          {/* Curved cute horns */}
          <path d="M -4 -14 Q -10 -28 -20 -26" fill="none" stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
          <path d="M -4 -14 Q -10 -28 -20 -26" fill="none" stroke="#cbd5e1" strokeWidth={3} strokeLinecap="round" />
          <path d="M 4 -14 Q 0 -28 -8 -26" fill="none" stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
          <path d="M 4 -14 Q 0 -28 -8 -26" fill="none" stroke="#cbd5e1" strokeWidth={3} strokeLinecap="round" />

          {/* Skull & Muzzle */}
          <path
            d="M -14 -14 C -18 2, -6 14, 14 14 L 28 8 C 32 2, 26 -8, 12 -12 C 4 -16, -8 -18, -14 -14 Z"
            fill="#f8fafc"
            stroke={OUTLINE}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          {/* Cute brown patch around eye */}
          <ellipse cx={4} cy={-2} rx={9} ry={7} fill="#92400e" />

          {/* Little goatee beard */}
          <path d="M 16 12 Q 20 22 14 25 Q 10 20 12 13 Z" fill="#cbd5e1" stroke={OUTLINE} strokeWidth={2.2} />

          {/* Expressive eye */}
          <circle cx={6} cy={-3} r={startled ? 5.5 : 4.2} fill="#ffffff" stroke={OUTLINE} strokeWidth={2} />
          <circle cx={7} cy={-3} r={startled ? 2.2 : 2.6} fill="#0f172a" />

          {/* Nose & Munching leaf */}
          <circle cx={26} cy={0} r={2.4} fill="#0f172a" />
          {munching && (
            <path
              d={`M 24 6 Q ${34 + Math.sin(frame * 0.5) * 3} 2 38 10 Q 30 14 24 6 Z`}
              fill="#22c55e"
              stroke={OUTLINE}
              strokeWidth={2}
            />
          )}

          {/* Floppy ear */}
          <g transform={`translate(-10, -4) rotate(${earPerk})`}>
            <ellipse cx={-8} cy={8} rx={6} ry={12} fill="#92400e" stroke={OUTLINE} strokeWidth={3} />
          </g>
        </g>
      </g>
    </g>
  );
};
