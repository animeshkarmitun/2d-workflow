import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CameraRig, CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { Amena, Darowan, KarimSaheb, Rakib, Worker } from "../components/Cast";
import {
  LeatherWalletProp,
  MansionGateBackdrop,
  ModestHomeBackdrop,
  WarehouseExteriorBackdrop,
} from "../components/Backdrops";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s1Start + localSec;

  const amenaMouth = getCharacterMouth("female", globalSec);
  const rakibMouth = getCharacterMouth("male", globalSec);

  // Beat A (0..14.8s): Cold open hook — rapid cuts from tight angry Karim -> stunned Rakib -> two-shot
  if (localSec < 14.8) {
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 4.8, fromZoom: 1.55, toZoom: 1.72, focusX: 690, focusY: 465 },
      { startSec: 4.8, endSec: 9.6, fromZoom: 1.58, toZoom: 1.75, focusX: 1160, focusY: 470 },
      { startSec: 9.6, endSec: 14.8, fromZoom: 1.12, toZoom: 1.24, focusX: 920, focusY: 490 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig
          shots={shots}
          fps={FPS}
          shakeEvents={[{ startFrame: Math.round(3.5 * FPS), durationFrames: 16, intensity: 9 }]}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MansionGateBackdrop mood="tense" gateOpen={0.75} />
            <KarimSaheb
              x={680}
              y={540}
              scale={1.12}
              expression="angry"
              pointingRight={true}
              bodyLean={5}
              lookX={3}
            />
            <Darowan x={450} y={548} scale={1.0} expression="angry" gesture="waveOff" lookX={3} />
            <Rakib
              x={1160}
              y={555}
              scale={1.06}
              expression="shocked"
              gesture="plead"
              tears={true}
              headTilt={-4}
              lookX={-3}
            />
            <LeatherWalletProp x={910} y={715} scale={0.9} />
          </svg>
        </CameraShotRig>
        <DramaticSpotlight xPct={50} yPct={45} darkness={0.48} />
      </div>
    );
  }

  // Beat B (14.8..23.2s): Foreshadowing — close push on kneeling weeping Karim beside Rakib
  if (localSec < 23.2) {
    const shots: CameraShot[] = [
      { startSec: 14.8, endSec: 19.0, fromZoom: 1.15, toZoom: 1.32, focusX: 950, focusY: 500 },
      { startSec: 19.0, endSec: 23.2, fromZoom: 1.58, toZoom: 1.72, focusX: 810, focusY: 515 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <ModestHomeBackdrop timeOfDay="night" />
            <rect width={1920} height={1080} fill="rgba(2, 6, 23, 0.35)" />
            <KarimSaheb
              x={810}
              y={550}
              scale={1.08}
              pose="kneel"
              gesture="plead"
              expression="crying"
              tears={true}
              headTilt={12}
              lookX={2}
            />
            <Rakib
              x={1140}
              y={545}
              scale={1.08}
              expression="gentle"
              gesture="comfortReach"
              flipX={true}
              headTilt={6}
              lookX={3}
            />
          </svg>
          <DustMotes count={20} color="#fde68a" />
        </CameraShotRig>
        <DramaticSpotlight xPct={45} yPct={50} darkness={0.62} />
      </div>
    );
  }

  // Beat C (23.2..27.26s): Story Title Card
  if (localSec < 27.26) {
    const opacity = interpolate(localSec, [23.2, 24.0, 26.5, 27.26], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          width: 1920,
          height: 1080,
          background: "radial-gradient(circle at center, #1e1b4b 0%, #020617 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 160px",
          textAlign: "center",
          opacity,
        }}
      >
        <div
          style={{
            color: "#fbbf24",
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.35,
            fontFamily: '"Hind Siliguri", sans-serif',
            textShadow: "0 8px 30px rgba(0,0,0,0.7)",
          }}
        >
          গরিব ছেলেকে অপমান করে বিপদে পড়ল ধনী ব্যক্তি!
        </div>
        <div
          style={{
            marginTop: 28,
            color: "#e2e8f0",
            fontSize: 34,
            fontWeight: 600,
            fontFamily: '"Hind Siliguri", sans-serif',
          }}
        >
          মানুষের মূল্য সম্পদে নয়, চরিত্র ও মানবিকতায়
        </div>
      </div>
    );
  }

  // Beat D (27.26..52.2s): Karim Saheb's wealth & arrogance — wide -> Karim close-up -> dismissal
  if (localSec < 52.2) {
    const shots: CameraShot[] = [
      { startSec: 27.26, endSec: 36.0, fromZoom: 1.0, toZoom: 1.08, fromPanX: -30, toPanX: 25 },
      { startSec: 36.0, endSec: 43.5, fromZoom: 1.48, toZoom: 1.62, focusX: 860, focusY: 470 },
      { startSec: 43.5, endSec: 52.2, fromZoom: 1.25, toZoom: 1.38, focusX: 1050, focusY: 485 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MansionGateBackdrop mood="day" gateOpen={0.9} />
            <KarimSaheb
              x={860}
              y={540}
              scale={1.08}
              expression={localSec > 38 ? "angry" : "neutral"}
              gesture={localSec > 43 ? "waveOff" : "idle"}
              headTilt={localSec > 38 ? -5 : 0}
              lookX={3}
            />
            <Worker
              x={1240}
              y={555}
              scale={1.02}
              expression={localSec > 43 ? "ashamed" : "sad"}
              gesture={localSec > 43 ? "plead" : "idle"}
              headTilt={localSec > 43 ? 8 : 0}
              lookX={-3}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.25} />
      </div>
    );
  }

  // Beat E (52.2..76.2s): Rakib's honest hard work — tracking walk + medium reaction
  if (localSec < 76.2) {
    const walkX = interpolate(localSec, [52.2, 76.2], [380, 1460], {
      extrapolateRight: "clamp",
    });
    const shots: CameraShot[] = [
      { startSec: 52.2, endSec: 62.0, fromZoom: 1.05, toZoom: 1.16, focusX: walkX, focusY: 510 },
      { startSec: 62.0, endSec: 70.0, fromZoom: 1.38, toZoom: 1.5, focusX: walkX, focusY: 485 },
      { startSec: 70.0, endSec: 76.2, fromZoom: 1.15, toZoom: 1.25, focusX: walkX, focusY: 500 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseExteriorBackdrop timeOfDay="day" />
            <Rakib
              x={walkX}
              y={555}
              scale={1.02}
              pose="sideWalk"
              walkPhase={frame * 0.28}
              holdingBag={true}
              expression="gentle"
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.24} />
      </div>
    );
  }

  // Beat F (76.2..101.32s): Amena & Rakib at home — cut to speaker close-ups!
  const shots: CameraShot[] = [
    { startSec: 76.2, endSec: 80.0, fromZoom: 1.02, toZoom: 1.1, focusX: 980, focusY: 495 },
    { startSec: 80.0, endSec: 89.0, fromZoom: 1.55, toZoom: 1.66, focusX: 860, focusY: 470 },
    { startSec: 89.0, endSec: 95.4, fromZoom: 1.55, toZoom: 1.68, focusX: 1160, focusY: 475 },
    { startSec: 95.4, endSec: 101.32, fromZoom: 1.15, toZoom: 1.26, focusX: 1010, focusY: 485 },
  ];

  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <ModestHomeBackdrop timeOfDay="night" />
          <Amena
            x={860}
            y={535}
            scale={1.06}
            expression={localSec > 85 ? "gentle" : "sick"}
            gesture={amenaMouth > 0.15 ? "comfortReach" : "idle"}
            mouthOpen={amenaMouth}
            lookX={3}
          />
          <Rakib
            x={1160}
            y={550}
            scale={1.04}
            expression="gentle"
            gesture={rakibMouth > 0.15 ? "handOnHeart" : "idle"}
            mouthOpen={rakibMouth}
            lookX={-3}
          />
        </svg>
        <DustMotes count={18} color="#fde68a" />
      </CameraShotRig>
      <CinematicVignette strength={0.44} />
    </div>
  );
};
