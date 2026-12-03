import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { Amena, KarimSaheb, Rakib, Sajal } from "../components/Cast";
import {
  ModestHomeBackdrop,
  OfficeBackdrop,
  SchoolGateBackdrop,
} from "../components/Backdrops";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene10: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s10Start + localSec;

  const karimMouth = getCharacterMouth("villain", globalSec);
  const sajalMouth = getCharacterMouth("deep", globalSec);

  // Beat A (0..18.7s): Months later — Amena healthy, Rakib walking happily to school
  if (localSec < 18.7) {
    const walkX =
      localSec >= 5.0
        ? interpolate(localSec, [5.0, 18.7], [860, 1460], { extrapolateRight: "clamp" })
        : 860;
    const isWalking = localSec >= 5.0;
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 8.5, fromZoom: 1.05, toZoom: 1.18, focusX: 700, focusY: 485 },
      { startSec: 8.5, endSec: 18.7, fromZoom: 1.15, toZoom: 1.32, focusX: walkX - 240, focusY: 495 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {localSec < 8.5 ? (
              <>
                <ModestHomeBackdrop timeOfDay="day" />
                <Amena x={540} y={535} scale={1.04} expression="relieved" gesture="handOnHeart" lookX={3} />
                <Rakib
                  x={walkX}
                  y={548}
                  scale={1.04}
                  schoolUniform={true}
                  pose={isWalking ? "sideWalk" : "front"}
                  walkPhase={isWalking ? frame * 0.25 : 0}
                  expression="relieved"
                />
              </>
            ) : (
              <>
                <SchoolGateBackdrop />
                <Rakib
                  x={walkX - 240}
                  y={548}
                  scale={1.04}
                  schoolUniform={true}
                  pose="sideWalk"
                  walkPhase={frame * 0.25}
                  expression="relieved"
                />
              </>
            )}
          </svg>
          <DustMotes count={18} color="#fef08a" />
        </CameraShotRig>
        <CinematicVignette strength={0.18} />
      </div>
    );
  }

  // Beat B (18.7..43.0s): Karim & Sajal in office — alternating close-ups
  if (localSec < 43.0) {
    const shots: CameraShot[] = [
      { startSec: 18.7, endSec: 23.0, fromZoom: 1.04, toZoom: 1.12, focusX: 950, focusY: 480 },
      { startSec: 23.0, endSec: 36.8, fromZoom: 1.54, toZoom: 1.68, focusX: 760, focusY: 455 },
      { startSec: 36.8, endSec: 43.0, fromZoom: 1.54, toZoom: 1.66, focusX: 1140, focusY: 460 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <OfficeBackdrop />
            <KarimSaheb
              x={760}
              y={525}
              scale={1.08}
              expression="gentle"
              gesture="handOnHeart"
              mouthOpen={karimMouth}
              lookX={3}
            />
            <Sajal
              x={1140}
              y={530}
              scale={1.06}
              expression="relieved"
              gesture={sajalMouth > 0.15 ? "comfortReach" : "idle"}
              flipX={sajalMouth > 0.15}
              mouthOpen={sajalMouth}
              lookX={sajalMouth > 0.15 ? 3 : -3}
            />
          </svg>
          <DustMotes count={18} color="#fef08a" />
        </CameraShotRig>
        <CinematicVignette strength={0.22} />
      </div>
    );
  }

  // Beat C (43.0..76.36s): Final moral reflection & uplifting golden card
  const cardFade = interpolate(localSec, [43.0, 45.0], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        background: "radial-gradient(circle at center, #1e293b 0%, #020617 100%)",
      }}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ opacity: 0.1 }}>
        <SchoolGateBackdrop />
      </svg>
      <DustMotes count={30} color="#fde047" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 180px",
          paddingBottom: 180,
          textAlign: "center",
          opacity: cardFade,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(2, 6, 23, 0.76)",
            border: "2px solid rgba(250, 204, 21, 0.35)",
            borderRadius: 28,
            padding: "44px 64px",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.6)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              padding: "10px 28px",
              borderRadius: 999,
              border: "2px solid #facc15",
              color: "#facc15",
              fontSize: 28,
              fontWeight: 700,
              fontFamily: '"Hind Siliguri", sans-serif',
              marginBottom: 24,
            }}
          >
            মূল শিক্ষা
          </div>
          <div
            style={{
              color: "#f8fafc",
              fontSize: 50,
              fontWeight: 700,
              lineHeight: 1.45,
              fontFamily: '"Hind Siliguri", sans-serif',
              textShadow: "0 6px 24px rgba(0,0,0,0.7)",
            }}
          >
            মানুষের মূল্য তার সম্পদ দিয়ে নয়,
            <br />
            তার চরিত্র ও মানবিকতা দিয়ে বিচার করতে হয়।
          </div>
        </div>
      </div>
      <CinematicVignette strength={0.45} />
    </div>
  );
};
