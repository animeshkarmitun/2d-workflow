import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FPS } from "../storyData";
import { SonCharacter } from "../../../components/Characters";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";

export const Scene4TheLetter: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / FPS; // relative to Scene 4 start (0 .. 18.77s)
  const absSec = 22.48 + timeSec;

  // Strictly exclusive phases — zero bleed-through across cuts
  const phase: "room" | "letter" | "sonShock" =
    absSec < 27.15 ? "room" : absSec < 38.2 ? "letter" : "sonShock";

  const roomZoom = interpolate(absSec, [22.48, 27.15], [1, 1.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const unfoldScaleY = interpolate(absSec, [27.15, 27.55], [0.22, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const letterDriftScale = interpolate(absSec, [27.55, 38.2], [1.0, 1.045], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const line1Opacity = interpolate(absSec, [28.3, 28.8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const line2Opacity = interpolate(absSec, [30.7, 31.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const line3Opacity = interpolate(absSec, [33.8, 34.3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      {phase === "room" && (
        <div
          style={{
            width: 1920,
            height: 1080,
            transform: `scale(${roomZoom}) translate(-120px, -16px)`,
            transformOrigin: "center center",
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              <radialGradient id="deskLampCone" cx="0.5" cy="0.2" r="0.7">
                <stop offset="0%" stopColor="#fef08a" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#fef08a" stopOpacity={0} />
              </radialGradient>
            </defs>

            <rect width={1920} height={770} fill="#1e293b" />
            <rect y={770} width={1920} height={310} fill="#3f2718" stroke="#0f172a" strokeWidth={4} />

            {/* Empty Bed */}
            <rect x={120} y={530} width={450} height={240} rx={12} fill="#78350f" stroke="#0f172a" strokeWidth={5} />
            <rect x={140} y={505} width={410} height={80} rx={14} fill="#cbd5e1" stroke="#0f172a" strokeWidth={4} />
            <rect x={155} y={480} width={120} height={45} rx={14} fill="#f8fafc" stroke="#0f172a" strokeWidth={3.5} />

            {/* Bookshelf on Wall */}
            <rect x={750} y={240} width={280} height={20} rx={4} fill="#78350f" stroke="#0f172a" strokeWidth={4} />
            <rect x={780} y={180} width={26} height={60} fill="#dc2626" stroke="#0f172a" strokeWidth={3} />
            <rect x={808} y={190} width={22} height={50} fill="#2563eb" stroke="#0f172a" strokeWidth={3} />
            <rect x={832} y={175} width={28} height={65} fill="#d97706" stroke="#0f172a" strokeWidth={3} />

            {/* Wooden Desk with Lamp & Letter */}
            <rect x={1060} y={540} width={520} height={32} rx={6} fill="#78350f" stroke="#0f172a" strokeWidth={5} />
            <rect x={1100} y={572} width={32} height={210} fill="#451a03" stroke="#0f172a" strokeWidth={4} />
            <rect x={1505} y={572} width={32} height={210} fill="#451a03" stroke="#0f172a" strokeWidth={4} />

            <circle cx={1360} cy={460} r={340} fill="url(#deskLampCone)" />
            <rect x={1450} y={515} width={70} height={25} rx={6} fill="#334155" stroke="#0f172a" strokeWidth={3.5} />
            <path d="M 1485 515 L 1485 400 L 1410 385" fill="none" stroke="#475569" strokeWidth={10} strokeLinecap="round" />
            <polygon points="1365,375 1445,375 1465,425 1345,425" fill="#fbbf24" stroke="#0f172a" strokeWidth={4} />

            {/* Folded Old Letter on Desk */}
            <g transform="translate(1240, 520)">
              <rect x={-55} y={-8} width={110} height={22} rx={4} fill="#fef3c7" stroke="#0f172a" strokeWidth={3} />
              <line x1={-36} y1={2} x2={36} y2={2} stroke="#92400e" strokeWidth={2.5} />
            </g>

            <SonCharacter
              x={interpolate(absSec, [22.48, 25.2], [500, 840], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
              y={565}
              scale={1.82}
              expression="neutral"
              walkPhase={absSec < 25.2 ? frame * 0.18 : 0}
              lookX={3.2}
            />
          </svg>
        </div>
      )}

      {phase === "letter" && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 42%, #292524 0%, #090d16 100%)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 1920,
              height: 1080,
              transform: `scale(${letterDriftScale}, ${letterDriftScale * unfoldScaleY})`,
              transformOrigin: "center 440px",
              position: "relative",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <svg
              width={1920}
              height={1080}
              viewBox="0 0 1920 1080"
              style={{ position: "absolute", inset: 0 }}
            >
              {/* Aged Paper raised cleanly above subtitle badge */}
              <rect
                x={410}
                y={90}
                width={1100}
                height={680}
                rx={16}
                fill="#fef3c7"
                stroke="#78350f"
                strokeWidth={6}
              />
              {/* Ruled horizontal letter lines */}
              {[220, 290, 360, 430, 500, 570, 640].map((ly, idx) => (
                <line
                  key={idx}
                  x1={470}
                  y1={ly}
                  x2={1450}
                  y2={ly}
                  stroke="#d97706"
                  strokeOpacity={0.22}
                  strokeWidth={2}
                />
              ))}
              {/* Fold crease */}
              <line x1={410} y1={430} x2={1510} y2={430} stroke="#b45309" strokeOpacity={0.32} strokeWidth={3} />

              {/* Hands gripping left/right edges */}
              <ellipse cx={412} cy={530} rx={44} ry={32} fill="#d99b72" stroke="#0f172a" strokeWidth={4.5} />
              <ellipse cx={1508} cy={530} rx={44} ry={32} fill="#d99b72" stroke="#0f172a" strokeWidth={4.5} />

              {/* Red House Deed Seal */}
              <g transform="translate(1350, 650) rotate(-10)" opacity={line2Opacity}>
                <circle cx={0} cy={0} r={66} fill="none" stroke="#dc2626" strokeWidth={5} strokeDasharray="8 4" />
                <circle cx={0} cy={0} r={52} fill="none" stroke="#dc2626" strokeWidth={3} />
                <text
                  x={0}
                  y={7}
                  textAnchor="middle"
                  fontSize={19}
                  fontWeight="bold"
                  fill="#dc2626"
                  fontFamily='"Hind Siliguri", "Nirmala UI", sans-serif'
                >
                  বাড়ির দলিল
                </text>
              </g>

              {/* Medicine & Savings Pouch motif on left bottom of letter */}
              <g transform="translate(560, 648)" opacity={line3Opacity}>
                <rect x={-32} y={-28} width={44} height={58} rx={8} fill="#ef4444" stroke="#0f172a" strokeWidth={3.5} />
                <rect x={-22} y={-40} width={24} height={12} rx={3} fill="#f8fafc" stroke="#0f172a" strokeWidth={3} />
                <line x1={-10} y1={-12} x2={-10} y2={12} stroke="#ffffff" strokeWidth={5} />
                <line x1={-22} y1={0} x2={2} y2={0} stroke="#ffffff" strokeWidth={5} />
                <circle cx={48} cy={8} r={22} fill="#16a34a" stroke="#0f172a" strokeWidth={3.5} />
                <text x={48} y={16} textAnchor="middle" fontSize={22} fontWeight="bold" fill="#fef3c7">
                  ৳
                </text>
              </g>
            </svg>

            {/* Letter Bangla Text */}
            <div
              style={{
                position: "relative",
                width: 940,
                marginTop: 155,
                color: "#451a03",
                fontFamily: '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
                fontSize: 39,
                fontWeight: 600,
                lineHeight: 1.78,
                textAlign: "left",
              }}
            >
              <div style={{ opacity: line1Opacity, marginBottom: 14 }}>
                “বাবা হিসেবে তোমাকে কিছু দিতে পারিনি,
              </div>
              <div style={{ opacity: line2Opacity, marginBottom: 14, color: "#9a3412" }}>
                শুধু এই বাড়িটা তোমার নামে করে দিয়েছি।
              </div>
              <div style={{ opacity: line3Opacity, color: "#7f1d1d" }}>
                নিজের শেষ চিকিৎসার টাকাটাও তোমার ভবিষ্যতের জন্য রেখে গেলাম।”
              </div>
            </div>
          </div>

          <DustMotes count={22} color="#fde68a" />
        </AbsoluteFill>
      )}

      {phase === "sonShock" && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 45%, #1e293b 0%, #020617 100%)",
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <SonCharacter
              x={960}
              y={715}
              scale={3.05}
              expression="shocked"
              tears={true}
              tremble={true}
              lookY={1.5}
            />
            <g transform={`translate(${960 + Math.sin(frame * 2.1) * 5}, ${785 + Math.cos(frame * 2.5) * 3})`}>
              <rect x={-160} y={-40} width={320} height={180} rx={8} fill="#fef3c7" stroke="#0f172a" strokeWidth={5} />
              <line x1={-120} y1={10} x2={120} y2={10} stroke="#92400e" strokeWidth={4} />
              <line x1={-120} y1={45} x2={90} y2={45} stroke="#92400e" strokeWidth={4} />
            </g>
          </svg>
        </AbsoluteFill>
      )}

      <CinematicVignette strength={0.6} />
    </AbsoluteFill>
  );
};
