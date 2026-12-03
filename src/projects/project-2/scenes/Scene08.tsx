import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { Amena, KarimSaheb, RahimChacha, Rakib, Sajal } from "../components/Cast";
import { ModestHomeBackdrop } from "../components/Backdrops";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s8Start + localSec;

  const rakibMouth = getCharacterMouth("male", globalSec);
  const karimMouth = getCharacterMouth("villain", globalSec);
  const amenaMouth = getCharacterMouth("female", globalSec);

  // Beat A (0..18.5s): Morning — Karim, Sajal & Rahim arrive as Rakib prepares medicine
  if (localSec < 18.5) {
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 8.5, fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 485 },
      { startSec: 8.5, endSec: 18.5, fromZoom: 1.48, toZoom: 1.6, focusX: 950, focusY: 475 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <ModestHomeBackdrop timeOfDay="morning" />
            <defs>
              <clipPath id="p2-s8-bed-clip-a">
                <rect x={140} y={320} width={360} height={246} />
              </clipPath>
            </defs>
            <g clipPath="url(#p2-s8-bed-clip-a)">
              <Amena x={300} y={505} scale={0.95} expression="sick" lookX={3} />
            </g>
            <rect x={230} y={554} width={264} height={42} rx={12} fill="#7c3aed" stroke="#0f172a" strokeWidth={3.5} />
            <Rakib
              x={820}
              y={548}
              scale={1.04}
              expression={localSec > 15 ? "shocked" : "neutral"}
              lookX={localSec > 15 ? 3 : -2}
            />
            <KarimSaheb
              x={1220}
              y={540}
              scale={1.08}
              expression="ashamed"
              gesture="handOnHeart"
              headTilt={8}
              lookX={-3}
            />
            <Sajal x={1420} y={546} scale={1.04} expression="gentle" lookX={-3} />
            <RahimChacha x={1600} y={548} scale={1.02} expression="gentle" lookX={-3} />
          </svg>
          <DustMotes count={22} color="#fef08a" />
        </CameraShotRig>
        <CinematicVignette strength={0.3} />
      </div>
    );
  }

  // Beat B (18.5..56.5s): Slow emotional apology — Karim bows head & kneels in tears, Rakib comforts
  if (localSec < 56.5) {
    const isKneeling = localSec >= 37.8 && localSec < 52.0;
    const shots: CameraShot[] = [
      { startSec: 18.5, endSec: 24.5, fromZoom: 1.72, toZoom: 1.88, focusX: 820, focusY: 470 },
      { startSec: 24.5, endSec: 37.8, fromZoom: 1.76, toZoom: 1.94, focusX: 1160, focusY: 465 },
      { startSec: 37.8, endSec: 49.0, fromZoom: 1.82, toZoom: 2.02, focusX: 1160, focusY: 510 },
      { startSec: 49.0, endSec: 56.5, fromZoom: 1.56, toZoom: 1.72, focusX: 980, focusY: 480 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <ModestHomeBackdrop timeOfDay="morning" />
            <defs>
              <clipPath id="p2-s8-bed-clip-b">
                <rect x={140} y={320} width={360} height={246} />
              </clipPath>
            </defs>
            <g clipPath="url(#p2-s8-bed-clip-b)">
              <Amena x={300} y={505} scale={0.95} expression="gentle" lookX={3} />
            </g>
            <rect x={230} y={554} width={264} height={42} rx={12} fill="#7c3aed" stroke="#0f172a" strokeWidth={3.5} />
            <Rakib
              x={isKneeling ? 910 : 820}
              y={548}
              scale={1.05}
              expression="relieved"
              gesture={localSec >= 49 ? "comfortReach" : "handOnHeart"}
              mouthOpen={rakibMouth}
              lookX={3}
              lookY={isKneeling ? 3 : 0}
            />
            <KarimSaheb
              x={1160}
              y={548}
              scale={1.08}
              pose={isKneeling ? "kneel" : "front"}
              flipX={isKneeling}
              gesture="plead"
              expression="crying"
              headTilt={localSec >= 37.8 ? 14 : 8}
              tears={true}
              mouthOpen={karimMouth}
              lookX={-3}
              lookY={localSec >= 37.8 ? 2 : 0}
            />
            <Sajal x={1460} y={548} scale={1.04} expression="sad" gesture="handOnHeart" lookX={-3} />
          </svg>
          <DustMotes count={24} color="#fef08a" />
        </CameraShotRig>
        <DramaticSpotlight xPct={55} yPct={48} darkness={0.36} />
      </div>
    );
  }

  // Beat C (56.5..81.37s): Karim honors Amena — warm alternating speaker close-ups
  const shots: CameraShot[] = [
    { startSec: 56.5, endSec: 65.0, fromZoom: 1.56, toZoom: 1.68, focusX: 1220, focusY: 470 },
    { startSec: 65.0, endSec: 74.0, fromZoom: 1.58, toZoom: 1.72, focusX: 760, focusY: 465 },
    { startSec: 74.0, endSec: 81.37, fromZoom: 1.32, toZoom: 1.45, focusX: 980, focusY: 480 },
  ];
  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <ModestHomeBackdrop timeOfDay="morning" />
          <Amena
            x={760}
            y={535}
            scale={1.04}
            expression="relieved"
            gesture={amenaMouth > 0.15 ? "handOnHeart" : "idle"}
            mouthOpen={amenaMouth}
            lookX={3}
          />
          <Rakib x={960} y={548} scale={1.04} expression="gentle" lookX={2} />
          <KarimSaheb
            x={1220}
            y={542}
            scale={1.08}
            expression="gentle"
            gesture="handOnHeart"
            headTilt={6}
            tears={true}
            mouthOpen={karimMouth}
            lookX={-3}
          />
          <Sajal x={1440} y={548} scale={1.04} expression="gentle" lookX={-3} />
        </svg>
        <DustMotes count={22} color="#fef08a" />
      </CameraShotRig>
      <CinematicVignette strength={0.28} />
    </div>
  );
};
