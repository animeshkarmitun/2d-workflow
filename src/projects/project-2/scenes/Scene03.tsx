import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  MoonlightShaft,
} from "../../../components/Atmosphere";
import { Amena, Rakib } from "../components/Cast";
import { ModestHomeBackdrop } from "../components/Backdrops";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;

  const rakibMouth = getCharacterMouth("male", globalSec);
  const amenaMouth = getCharacterMouth("female", globalSec);

  // Beat A (0..26.5s): Rakib returns home, Amena coughing sick in bed -> close-ups
  if (localSec < 26.5) {
    const rakibX =
      localSec < 5.0
        ? interpolate(localSec, [0, 5.0], [1380, 740], { extrapolateRight: "clamp" })
        : 740;
    const walking = localSec < 5.0;
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 5.5, fromZoom: 1.05, toZoom: 1.15, focusX: 600, focusY: 500 },
      { startSec: 5.5, endSec: 9.2, fromZoom: 1.52, toZoom: 1.65, focusX: 330, focusY: 455 },
      { startSec: 9.2, endSec: 12.6, fromZoom: 1.58, toZoom: 1.7, focusX: 740, focusY: 470 },
      { startSec: 12.6, endSec: 17.4, fromZoom: 1.58, toZoom: 1.68, focusX: 330, focusY: 455 },
      { startSec: 17.4, endSec: 21.5, fromZoom: 1.6, toZoom: 1.72, focusX: 740, focusY: 470 },
      { startSec: 21.5, endSec: 26.5, fromZoom: 1.32, toZoom: 1.44, focusX: 520, focusY: 480 },
    ];

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <ModestHomeBackdrop timeOfDay="night" />
            <defs>
              <clipPath id="p2-s3-bed-clip">
                <rect x={140} y={320} width={360} height={246} />
              </clipPath>
            </defs>
            <g clipPath="url(#p2-s3-bed-clip)">
              <Amena
                x={310}
                y={505}
                scale={0.96}
                expression="sick"
                gesture={localSec < 8.5 ? "cough" : "idle"}
                tremble={localSec < 8.5}
                headTilt={localSec < 8.5 ? 8 : 4}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.35}
                mouthOpen={amenaMouth}
                lookX={3}
              />
            </g>
            <rect x={230} y={554} width={264} height={42} rx={12} fill="#7c3aed" stroke="#0f172a" strokeWidth={3.5} />
            <Rakib
              x={rakibX}
              y={550}
              scale={1.04}
              pose={walking ? "sideWalk" : "front"}
              flipX={walking}
              walkPhase={walking ? frame * 0.28 : 0}
              expression="sad"
              gesture={!walking && localSec > 16 ? "comfortReach" : "idle"}
              headTilt={localSec > 18 ? 6 : 0}
              rimLightColor="#93c5fd"
              rimLightOpacity={0.35}
              mouthOpen={rakibMouth}
              lookX={-3}
            />
          </svg>
          <DustMotes count={16} color="#fde68a" />
        </CameraShotRig>
        <MoonlightShaft opacity={0.18} />
        <DramaticSpotlight xPct={35} yPct={48} darkness={0.5} />
      </div>
    );
  }

  // Beat B (26.5..33.8s): Close-up of an articulated open hand holding small Taka coins
  if (localSec < 33.8) {
    const shots: CameraShot[] = [
      { startSec: 26.5, endSec: 33.8, fromZoom: 1.0, toZoom: 1.15, focusX: 960, focusY: 530 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <rect width={1920} height={1080} fill="#1e293b" />
            <ellipse cx={960} cy={540} rx={420} ry={250} fill="#334155" />
            {/* Wrist & Sleeve Cuff */}
            <path d="M 650 610 L 820 565 L 845 660 L 665 715 Z" fill="#0d9488" stroke="#0f172a" strokeWidth={6} />
            <path d="M 810 560 L 895 535 L 920 645 L 840 662 Z" fill="#c98b60" stroke="#0f172a" strokeWidth={5.5} />
            {/* Thumb */}
            <path
              d="M 880 545 C 860 470, 915 430, 945 455 C 965 475, 950 520, 935 550 Z"
              fill="#dca278"
              stroke="#0f172a"
              strokeWidth={5.5}
            />
            {/* 4 Extended Fingers */}
            {[
              { x: 1035, y: 440, rot: -18, len: 105 },
              { x: 1080, y: 470, rot: -6, len: 112 },
              { x: 1105, y: 515, rot: 8, len: 102 },
              { x: 1100, y: 565, rot: 22, len: 86 },
            ].map((fg, i) => (
              <g key={i} transform={`translate(${fg.x}, ${fg.y}) rotate(${fg.rot})`}>
                <rect x={0} y={-18} width={fg.len} height={36} rx={18} fill="#dca278" stroke="#0f172a" strokeWidth={5} />
              </g>
            ))}
            {/* Open Palm Base */}
            <path
              d="M 885 545 C 880 480, 985 450, 1085 475 C 1135 510, 1130 620, 1065 655 C 985 685, 895 655, 885 545 Z"
              fill="#dca278"
              stroke="#0f172a"
              strokeWidth={6}
            />
            {/* Palm crease */}
            <path d="M 935 555 Q 995 570 1045 530" fill="none" stroke="#b97c54" strokeWidth={4} strokeLinecap="round" />
            {/* Small humble Taka coins */}
            {[
              { cx: 955, cy: 550, r: 34, label: "৳২" },
              { cx: 1018, cy: 575, r: 30, label: "৳১" },
              { cx: 1052, cy: 530, r: 28, label: "৳৫" },
              { cx: 985, cy: 505, r: 26, label: "৳২" },
            ].map((c, idx) => (
              <g key={idx}>
                <circle cx={c.cx} cy={c.cy} r={c.r} fill="#e2e8f0" stroke="#0f172a" strokeWidth={4} />
                <circle cx={c.cx} cy={c.cy} r={c.r * 0.72} fill="none" stroke="#64748b" strokeWidth={2.5} />
                <text
                  x={c.cx}
                  y={c.cy + 7}
                  textAnchor="middle"
                  fill="#334155"
                  fontSize={20}
                  fontWeight={700}
                  fontFamily='"Hind Siliguri", sans-serif'
                >
                  {c.label}
                </text>
              </g>
            ))}
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.52} />
      </div>
    );
  }

  // Beat C (33.8..63.5s): Mother strokes Rakib's head -> Rakib holds mother's hand (4:41)
  if (localSec < 63.5) {
    const isHeadStroke = localSec >= 39.5 && localSec < 55.0;
    const isHoldHands = localSec >= 55.0;
    const amenaX = isHoldHands ? 910 : isHeadStroke ? 945 : 860;
    const rakibX = isHoldHands ? 1070 : isHeadStroke ? 1065 : 1120;
    const shots: CameraShot[] = [
      { startSec: 33.8, endSec: 39.5, fromZoom: 1.54, toZoom: 1.64, focusX: 1120, focusY: 475 },
      { startSec: 39.5, endSec: 47.0, fromZoom: 1.48, toZoom: 1.6, focusX: 1005, focusY: 485 },
      { startSec: 47.0, endSec: 55.0, fromZoom: 1.58, toZoom: 1.7, focusX: 985, focusY: 475 },
      { startSec: 55.0, endSec: 63.5, fromZoom: 1.56, toZoom: 1.7, focusX: 990, focusY: 505 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <ModestHomeBackdrop timeOfDay="night" />
            <Amena
              x={amenaX}
              y={isHoldHands ? 542 : 535}
              scale={1.05}
              expression="gentle"
              gesture={isHoldHands ? "holdHandRight" : "comfortReach"}
              headTilt={4}
              rimLightColor="#93c5fd"
              rimLightOpacity={0.35}
              mouthOpen={amenaMouth}
              lookX={3}
            />
            <Rakib
              x={rakibX}
              y={isHoldHands ? 542 : 555}
              scale={1.05}
              expression={isHoldHands ? "crying" : "gentle"}
              gesture={isHoldHands ? "holdHandLeft" : "handOnHeart"}
              headTilt={isHeadStroke ? 8 : isHoldHands ? 4 : 0}
              tears={isHoldHands}
              rimLightColor="#93c5fd"
              rimLightOpacity={0.35}
              mouthOpen={rakibMouth}
              lookX={-3}
            />
          </svg>
          <DustMotes count={20} color="#fde68a" />
        </CameraShotRig>
        <MoonlightShaft opacity={0.16} />
        <DramaticSpotlight xPct={52} yPct={46} darkness={0.48} />
      </div>
    );
  }

  // Beat D (63.5..77.05s): Sleepless night by the moonlit window — tight lonely profile push
  const shots: CameraShot[] = [
    { startSec: 63.5, endSec: 70.0, fromZoom: 1.55, toZoom: 1.68, focusX: 1240, focusY: 470 },
    { startSec: 70.0, endSec: 77.05, fromZoom: 1.06, toZoom: 1.14, focusX: 1220, focusY: 470 },
  ];
  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <ModestHomeBackdrop timeOfDay="night" />
          <rect width={1920} height={1080} fill="rgba(2, 6, 23, 0.25)" />
          <Rakib
            x={1240}
            y={545}
            scale={1.06}
            expression="sad"
            gesture="handOnHeart"
            headTilt={8}
            lookX={3}
            lookY={-1}
          />
        </svg>
        <DustMotes count={14} color="#bae6fd" />
      </CameraShotRig>
      <CinematicVignette strength={0.58} />
    </div>
  );
};
