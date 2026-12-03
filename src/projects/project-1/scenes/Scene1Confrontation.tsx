import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FPS, getSpeechMouthActivity } from "../storyData";
import { FatherCharacter, SonCharacter } from "../../../components/Characters";
import { CinematicVignette } from "../../../components/Atmosphere";
import { CameraRig } from "../../../components/CameraRig";

const LivingRoomBackground: React.FC = () => (
  <>
    <defs>
      <linearGradient id="wallGrad1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3b2f4a" />
        <stop offset="100%" stopColor="#261f33" />
      </linearGradient>
      <radialGradient id="lampGlow1" cx="0.5" cy="0.28" r="0.62">
        <stop offset="0%" stopColor="#fef08a" stopOpacity={0.4} />
        <stop offset="100%" stopColor="#fef08a" stopOpacity={0} />
      </radialGradient>
    </defs>

    {/* Wall, Baseboard & Floor */}
    <rect width={1920} height={780} fill="url(#wallGrad1)" />
    <rect y={760} width={1920} height={22} fill="#3f2718" stroke="#0f172a" strokeWidth={3} />
    <rect y={780} width={1920} height={300} fill="#4a3525" stroke="#0f172a" strokeWidth={4} />

    {/* Rug */}
    <ellipse cx={960} cy={885} rx={560} ry={82} fill="#7c2d12" stroke="#0f172a" strokeWidth={4} />
    <ellipse cx={960} cy={885} rx={470} ry={58} fill="#9a3412" />

    {/* Hanging Lamp Glow */}
    <circle cx={960} cy={220} r={540} fill="url(#lampGlow1)" />
    <line x1={960} y1={0} x2={960} y2={135} stroke="#0f172a" strokeWidth={5} />
    <polygon points="900,135 1020,135 1055,195 865,195" fill="#fbbf24" stroke="#0f172a" strokeWidth={4} />

    {/* Window + Curtains on Left */}
    <rect x={125} y={180} width={220} height={290} fill="#0f172a" stroke="#451a03" strokeWidth={10} />
    <rect x={137} y={192} width={92} height={126} fill="#1e293b" />
    <rect x={241} y={192} width={92} height={126} fill="#1e293b" />
    <rect x={137} y={330} width={92} height={126} fill="#1e293b" />
    <rect x={241} y={330} width={92} height={126} fill="#1e293b" />
    <path d="M 105 170 L 160 170 L 145 495 L 100 495 Z" fill="#7f1d1d" stroke="#0f172a" strokeWidth={4} />
    <path d="M 310 170 L 365 170 L 370 495 L 325 495 Z" fill="#7f1d1d" stroke="#0f172a" strokeWidth={4} />

    {/* Sofa under window */}
    <g transform="translate(115, 575)">
      <rect x={0} y={40} width={330} height={145} rx={18} fill="#312e81" stroke="#0f172a" strokeWidth={5} />
      <rect x={-18} y={70} width={45} height={120} rx={14} fill="#3730a3" stroke="#0f172a" strokeWidth={4} />
      <rect x={303} y={70} width={45} height={120} rx={14} fill="#3730a3" stroke="#0f172a" strokeWidth={4} />
      <rect x={25} y={96} width={280} height={70} rx={10} fill="#4338ca" stroke="#0f172a" strokeWidth={4} />
    </g>

    {/* Wall Clock & Family Portrait */}
    <circle cx={1255} cy={225} r={54} fill="#f8fafc" stroke="#451a03" strokeWidth={8} />
    <line x1={1255} y1={225} x2={1255} y2={192} stroke="#0f172a" strokeWidth={5} strokeLinecap="round" />
    <line x1={1255} y1={225} x2={1282} y2={236} stroke="#dc2626" strokeWidth={4} strokeLinecap="round" />

    <rect x={490} y={200} width={165} height={205} rx={8} fill="#78350f" stroke="#0f172a" strokeWidth={5} />
    <rect x={510} y={220} width={125} height={165} fill="#fef3c7" stroke="#0f172a" strokeWidth={3} />
    <circle cx={572} cy={285} r={24} fill="#cbd5e1" stroke="#0f172a" strokeWidth={3} />
    <path d="M 538 355 Q 572 318 606 355" fill="#64748b" stroke="#0f172a" strokeWidth={3} />

    {/* Side Table with Vase */}
    <rect x={1325} y={625} width={135} height={22} rx={5} fill="#78350f" stroke="#0f172a" strokeWidth={4} />
    <rect x={1345} y={647} width={18} height={133} fill="#451a03" stroke="#0f172a" strokeWidth={3} />
    <rect x={1422} y={647} width={18} height={133} fill="#451a03" stroke="#0f172a" strokeWidth={3} />
    <path d="M 1375 625 L 1368 575 L 1416 575 L 1409 625 Z" fill="#0d9488" stroke="#0f172a" strokeWidth={3.5} />

    {/* Wooden Door on Right */}
    <rect x={1520} y={190} width={250} height={590} fill="#5c2d16" stroke="#0f172a" strokeWidth={6} />
    <rect x={1548} y={225} width={194} height={220} fill="#7c3f1d" stroke="#0f172a" strokeWidth={4} />
    <rect x={1548} y={475} width={194} height={250} fill="#7c3f1d" stroke="#0f172a" strokeWidth={4} />
    <circle cx={1565} cy={500} r={12} fill="#fbbf24" stroke="#0f172a" strokeWidth={3} />
  </>
);

export const Scene1Confrontation: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / FPS;

  const sonMouth = getSpeechMouthActivity(timeSec, 2.25, 6.65);

  // 3 distinct shots:
  // 0.00 - 2.20s: Wide two-shot
  // 2.20 - 6.85s: Tight dramatic close-up on shouting Son
  // 6.85 - 10.18s: Tight reaction close-up on silent Father
  const shot: "wide" | "sonClose" | "fatherClose" =
    timeSec < 2.2 ? "wide" : timeSec < 6.85 ? "sonClose" : "fatherClose";

  const shoutPulse =
    timeSec >= 2.25 && timeSec <= 6.62
      ? 0.65 + 0.35 * Math.abs(Math.sin(frame * 0.45))
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1e1b2e", overflow: "hidden" }}>
      {shot === "wide" && (
        <CameraRig zoom={interpolate(timeSec, [0, 2.2], [1, 1.04])}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <LivingRoomBackground />
            <SonCharacter
              x={745}
              y={565}
              scale={1.85}
              expression={timeSec >= 1.1 ? "angry" : "neutral"}
              lookX={3.2}
            />
            <FatherCharacter
              x={1195}
              y={575}
              scale={1.82}
              flipX={true}
              expression="sad"
              holdingBag={true}
              lookX={3.2}
            />
          </svg>
        </CameraRig>
      )}

      {shot === "sonClose" && (
        <CameraRig
          zoom={interpolate(timeSec, [2.2, 6.85], [1.0, 1.07])}
          shakeEvents={[{ startFrame: Math.round(6.45 * FPS), durationFrames: 10, intensity: 10 }]}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <g transform="translate(-320, -140) scale(1.22)">
              <LivingRoomBackground />
            </g>
            <SonCharacter
              x={840}
              y={740}
              scale={2.78}
              expression="angry"
              mouthOpen={sonMouth}
              pointingRight={true}
              lookX={3.5}
            />
            {shoutPulse > 0 && (
              <g transform="translate(1015, 515)" opacity={shoutPulse}>
                <line x1={0} y1={-40} x2={48} y2={-64} stroke="#ef4444" strokeWidth={8} strokeLinecap="round" />
                <line x1={8} y1={0} x2={64} y2={0} stroke="#ef4444" strokeWidth={8} strokeLinecap="round" />
                <line x1={0} y1={40} x2={48} y2={64} stroke="#ef4444" strokeWidth={8} strokeLinecap="round" />
              </g>
            )}
          </svg>
        </CameraRig>
      )}

      {shot === "fatherClose" && (
        <CameraRig zoom={interpolate(timeSec, [6.85, 10.18], [1.0, 1.08])}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <g transform="translate(-620, -150) scale(1.22)">
              <LivingRoomBackground />
            </g>
            <FatherCharacter
              x={1010}
              y={745}
              scale={2.75}
              flipX={true}
              expression="sad"
              holdingBag={true}
              tears={true}
              lookX={3.4}
              lookY={0.8}
            />
          </svg>
        </CameraRig>
      )}

      <CinematicVignette strength={0.58} />
    </AbsoluteFill>
  );
};
