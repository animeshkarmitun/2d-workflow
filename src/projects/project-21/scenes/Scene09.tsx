import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  FPS,
  SCENE_TIMES,
  VOICE_SEGMENTS,
  getCharacterMouth,
  getGapRange,
} from "../storyData";
import { BabaActor, RayhanActor } from "../components/Cast";
import { NightApartmentBackdrop, NightDeskForeground } from "../components/Backdrops";

const lt = (globalSec: number) => globalSec - SCENE_TIMES.s9Start;

export const Scene09: React.FC = () => {
  const frame = useCurrentFrame();
  const localT = frame / FPS;
  const globalT = SCENE_TIMES.s9Start + localT;

  const ringGap = getGapRange("sfx-phonering");
  const segBaba1 = VOICE_SEGMENTS[55]; // 386.42 -> 391.38
  const segRayhan1 = VOICE_SEGMENTS[56]; // 391.83 -> 395.19
  const segBaba2 = VOICE_SEGMENTS[57]; // 395.59 -> 401.03
  const segRayhan2 = VOICE_SEGMENTS[58]; // 401.48 -> 412.36
  const segBaba3 = VOICE_SEGMENTS[59]; // 412.91 -> 426.03
  const segRayhan3 = VOICE_SEGMENTS[60]; // 426.53 -> 430.69
  const segBaba4 = VOICE_SEGMENTS[61]; // 431.09 -> 445.01
  const segRayhan4 = VOICE_SEGMENTS[62]; // 445.66 -> 449.10

  const isRinging = globalT >= ringGap.startSec && globalT < ringGap.endSec;
  const showBabaPip = globalT >= 386.1 && globalT <= 445.45;
  const pipEnter = spring({
    frame: Math.max(0, (globalT - 386.1) * FPS),
    fps: FPS,
    config: { damping: 16, stiffness: 130, mass: 0.9 },
  });
  const pipExit = interpolate(globalT, [445.05, 445.45], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pipOpacity = pipEnter * pipExit;

  const isBabaSpeaking =
    (globalT >= segBaba1.startSec && globalT <= segBaba1.endSec) ||
    (globalT >= segBaba2.startSec && globalT <= segBaba2.endSec) ||
    (globalT >= segBaba3.startSec && globalT <= segBaba3.endSec) ||
    (globalT >= segBaba4.startSec && globalT <= segBaba4.endSec);

  const babaExpression =
    globalT >= segBaba2.startSec && globalT <= segBaba2.endSec + 0.2
      ? "worried"
      : globalT >= 418.0 && globalT <= segBaba3.endSec
        ? "serious"
        : "warm";

  const rayhanExpression =
    globalT >= segRayhan2.startSec && globalT < 406.0
      ? "hurt"
      : globalT >= segRayhan3.startSec && globalT <= segRayhan3.endSec
        ? "hurt"
        : globalT >= segBaba2.startSec && globalT < segRayhan2.startSec
          ? "hurt"
          : "sad";

  const rayhanHeadTilt =
    globalT >= segRayhan4.startSec
      ? 10
      : globalT >= 406.0 && globalT <= segRayhan2.endSec
        ? 7
        : globalT >= segBaba3.startSec && globalT <= segBaba3.endSec
          ? 5
          : globalT >= segRayhan1.startSec && globalT <= segRayhan1.endSec
            ? 4
            : 3;

  const shots: CameraShot[] = [
    { startSec: lt(SCENE_TIMES.s9Start), endSec: lt(386.4), fromZoom: 1.0, toZoom: 1.09, focusX: 1120, focusY: 518, screenTargetX: 1040, screenTargetY: 478, easing: "smooth", handheldIntensity: 0.15 },
    { startSec: lt(386.4), endSec: lt(389.2), fromZoom: 1.08, toZoom: 1.15, focusX: 1220, focusY: 500, screenTargetX: 1240, screenTargetY: 465, easing: "smooth", handheldIntensity: 0.13 },
    { startSec: lt(389.2), endSec: lt(391.8), fromZoom: 1.16, toZoom: 1.24, focusX: 1220, focusY: 494, screenTargetX: 1250, screenTargetY: 460, easing: "snap", handheldIntensity: 0.14 },
    { startSec: lt(391.8), endSec: lt(395.55), fromZoom: 1.25, toZoom: 1.34, focusX: 1220, focusY: 488, screenTargetX: 1260, screenTargetY: 454, easing: "snap", handheldIntensity: 0.15 },
    { startSec: lt(395.55), endSec: lt(398.5), fromZoom: 1.16, toZoom: 1.1, focusX: 1220, focusY: 500, screenTargetX: 1240, screenTargetY: 465, easing: "smooth", handheldIntensity: 0.13 },
    { startSec: lt(398.5), endSec: lt(401.4), fromZoom: 1.18, toZoom: 1.26, focusX: 1220, focusY: 494, screenTargetX: 1250, screenTargetY: 460, easing: "smooth", handheldIntensity: 0.14 },
    { startSec: lt(401.4), endSec: lt(404.2), fromZoom: 1.27, toZoom: 1.35, focusX: 1220, focusY: 486, screenTargetX: 1260, screenTargetY: 452, easing: "snap", handheldIntensity: 0.16 },
    { startSec: lt(404.2), endSec: lt(407.0), fromZoom: 1.34, toZoom: 1.42, fromRollDeg: 0, toRollDeg: 0.65, focusX: 1220, focusY: 480, screenTargetX: 1260, screenTargetY: 448, easing: "smooth", handheldIntensity: 0.18 },
    { startSec: lt(407.0), endSec: lt(409.9), fromZoom: 1.41, toZoom: 1.48, fromRollDeg: 0.65, toRollDeg: 0.4, focusX: 1220, focusY: 475, screenTargetX: 1260, screenTargetY: 446, easing: "snap", handheldIntensity: 0.18 },
    { startSec: lt(409.9), endSec: lt(412.8), fromZoom: 1.36, toZoom: 1.44, focusX: 1220, focusY: 478, screenTargetX: 1255, screenTargetY: 448, easing: "smooth", handheldIntensity: 0.15 },
    { startSec: lt(412.8), endSec: lt(415.7), fromZoom: 1.18, toZoom: 1.12, focusX: 1220, focusY: 500, screenTargetX: 1240, screenTargetY: 465, easing: "smooth", handheldIntensity: 0.12 },
    { startSec: lt(415.7), endSec: lt(418.4), fromZoom: 1.2, toZoom: 1.28, focusX: 1220, focusY: 492, screenTargetX: 1252, screenTargetY: 458, easing: "snap", handheldIntensity: 0.14 },
    { startSec: lt(418.4), endSec: lt(422.4), fromZoom: 1.14, toZoom: 1.23, focusX: 1220, focusY: 494, screenTargetX: 1250, screenTargetY: 460, easing: "smooth", handheldIntensity: 0.13 },
    { startSec: lt(422.4), endSec: lt(426.4), fromZoom: 1.24, toZoom: 1.32, focusX: 1220, focusY: 488, screenTargetX: 1255, screenTargetY: 454, easing: "snap", handheldIntensity: 0.14 },
    { startSec: lt(426.4), endSec: lt(431.05), fromZoom: 1.33, toZoom: 1.42, focusX: 1220, focusY: 482, screenTargetX: 1260, screenTargetY: 450, easing: "snap", handheldIntensity: 0.16 },
    { startSec: lt(431.05), endSec: lt(434.2), fromZoom: 1.18, toZoom: 1.12, focusX: 1220, focusY: 500, screenTargetX: 1240, screenTargetY: 465, easing: "smooth", handheldIntensity: 0.12 },
    { startSec: lt(434.2), endSec: lt(437.4), fromZoom: 1.18, toZoom: 1.27, focusX: 1220, focusY: 492, screenTargetX: 1252, screenTargetY: 458, easing: "snap", handheldIntensity: 0.13 },
    { startSec: lt(437.4), endSec: lt(440.8), fromZoom: 1.26, toZoom: 1.33, focusX: 1220, focusY: 488, screenTargetX: 1256, screenTargetY: 454, easing: "smooth", handheldIntensity: 0.13 },
    { startSec: lt(440.8), endSec: lt(445.35), fromZoom: 1.24, toZoom: 1.34, focusX: 1220, focusY: 486, screenTargetX: 1260, screenTargetY: 452, easing: "snap", handheldIntensity: 0.14 },
    { startSec: lt(445.35), endSec: lt(SCENE_TIMES.s9End), fromZoom: 1.34, toZoom: 1.5, focusX: 1220, focusY: 478, screenTargetX: 1020, screenTargetY: 452, easing: "smooth", handheldIntensity: 0.14 },
  ];

  // Ringing desk phone vibration pulse during the 2s silent ringtone beat
  const ringVibX = isRinging ? Math.sin(frame * 2.1) * 4.5 : 0;
  const ringWave1 = (frame * 0.08) % 1;
  const ringWave2 = (frame * 0.08 + 0.5) % 1;

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <NightApartmentBackdrop />
        <DustMotes count={14} color="#fde68a" />
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <RayhanActor
            variant="casual"
            x={1220}
            y={960}
            scale={1.34}
            flipX={true}
            expression={rayhanExpression}
            gesture="idle"
            gestureKeyframes={[
              { startSec: SCENE_TIMES.s9Start, gesture: "idle" },
              { startSec: ringGap.endSec + 0.01, gesture: "holdingPhone" },
            ]}
            timeSec={globalT}
            fps={FPS}
            mouthOpen={getCharacterMouth("rayhan", globalT)}
            tears={globalT >= 406.0}
            headTilt={rayhanHeadTilt}
            bodyLean={globalT >= segRayhan4.startSec ? 3 : 1}
            lookX={globalT >= segRayhan4.startSec ? 0 : 2}
            lookY={globalT >= 406.0 ? 2 : 0}
          />
        </svg>
        <NightDeskForeground />
        {isRinging && (
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <g transform={`translate(${980 + ringVibX}, 834)`}>
              {[ringWave1, ringWave2].map((w, idx) => (
                <ellipse
                  key={idx}
                  cx={0}
                  cy={-6}
                  rx={46 + w * 78}
                  ry={16 + w * 30}
                  fill="none"
                  stroke={idx === 0 ? "#fde68a" : "#7dd3fc"}
                  strokeWidth={3.5}
                  opacity={(1 - w) * 0.72}
                />
              ))}
              <rect
                x={-34}
                y={-12}
                width={68}
                height={24}
                rx={6}
                fill="#0f172a"
                stroke="#38bdf8"
                strokeWidth={2.5}
              />
              <rect x={-26} y={-8} width={52} height={14} rx={3} fill="#fde68a" opacity={0.85} />
            </g>
          </svg>
        )}
      </CameraShotRig>

      <CinematicVignette strength={0.46} />

      {showBabaPip && (
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 108,
            width: 520,
            height: 500,
            borderRadius: 28,
            border: "4px solid #fde68a",
            overflow: "hidden",
            boxShadow: isBabaSpeaking
              ? "0 20px 55px rgba(0,0,0,0.6), 0 0 32px rgba(253,230,138,0.28)"
              : "0 20px 50px rgba(0,0,0,0.55)",
            opacity: pipOpacity,
            transform: `scale(${(0.92 + pipEnter * 0.08 * (0.94 + pipExit * 0.06)).toFixed(3)})`,
            transformOrigin: "left center",
            backgroundColor: "#2d241f",
          }}
        >
          <svg width={520} height={500} viewBox="0 0 520 500">
            <defs>
              <radialGradient id="babaWarmBg" cx="62%" cy="38%" r="72%">
                <stop offset="0%" stopColor="#4f3d30" />
                <stop offset="55%" stopColor="#322721" />
                <stop offset="100%" stopColor="#1e1714" />
              </radialGradient>
            </defs>
            <rect x={0} y={0} width={520} height={500} fill="url(#babaWarmBg)" />
            {/* Cozy warm village home details (0px dark outline) */}
            <rect x={28} y={36} width={118} height={240} rx={6} fill="#3c2f27" opacity={0.78} />
            <rect x={42} y={50} width={90} height={212} rx={4} fill="#1f2937" opacity={0.62} />
            <circle cx={96} cy={92} r={16} fill="#fef3c7" opacity={0.5} />
            <rect x={368} y={76} width={112} height={92} rx={6} fill="#46362c" opacity={0.7} />
            <rect x={380} y={88} width={88} height={68} rx={4} fill="#5c4738" opacity={0.58} />
            {/* Warm tungsten glow pool */}
            <ellipse cx={390} cy={220} rx={170} ry={190} fill="#fde68a" opacity={0.08} />
            {/* Subtle floating dust motes */}
            {[
              [140, 120, 2.2],
              [330, 95, 1.8],
              [420, 210, 2.4],
              [210, 240, 1.9],
            ].map(([mx, my, mr], i) => (
              <circle
                key={i}
                cx={mx + Math.sin(frame * 0.04 + i * 1.9) * 10}
                cy={my + Math.cos(frame * 0.03 + i * 2.4) * 8}
                r={mr}
                fill="#fef3c7"
                opacity={0.34}
              />
            ))}
            <BabaActor
              x={248}
              y={525}
              scale={1.08}
              flipX={false}
              expression={babaExpression}
              gesture="idle"
              gestureKeyframes={[
                { startSec: SCENE_TIMES.s9Start, gesture: "idle" },
                { startSec: 385.4, gesture: "holdingPhone" },
              ]}
              timeSec={globalT}
              fps={FPS}
              mouthOpen={getCharacterMouth("baba", globalT)}
              headTilt={globalT >= segBaba4.startSec ? 3 : 0}
              lookX={2}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              left: 16,
              bottom: 14,
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "6px 15px",
              borderRadius: 999,
              backgroundColor: "rgba(28, 25, 23, 0.82)",
              border: "1px solid rgba(253, 230, 138, 0.45)",
              color: "#fef3c7",
              fontSize: 21,
              fontWeight: 700,
              fontFamily: '"Hind Siliguri", sans-serif',
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: isBabaSpeaking ? "#4ade80" : "#fbbf24",
                opacity: isBabaSpeaking ? 0.65 + 0.35 * Math.sin(frame * 0.45) : 0.75,
              }}
            />
            বাবা • ফোনে
          </div>
        </div>
      )}
    </div>
  );
};
