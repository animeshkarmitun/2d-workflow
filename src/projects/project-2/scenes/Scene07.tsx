import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { KarimSaheb, Rakib, Sajal } from "../components/Cast";
import { WarehouseExteriorBackdrop } from "../components/Backdrops";
import { EmergencyStrobeOverlay, SmokePlumes } from "../components/FireVfx";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s7Start + localSec;

  const karimMouth = getCharacterMouth("villain", globalSec);
  const sajalMouth = getCharacterMouth("deep", globalSec);
  const rakibMouth = getCharacterMouth("male", globalSec);

  // Beat A (0..29.9s): Karim hugs Sajal crying, then Sajal points to Rakib
  if (localSec < 29.9) {
    const isHugging = localSec < 18.5;
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 3.0, fromZoom: 1.08, toZoom: 1.22, focusX: 800, focusY: 485 },
      { startSec: 3.0, endSec: 15.0, fromZoom: 2.04, toZoom: 2.24, focusX: 795, focusY: 455 },
      { startSec: 15.0, endSec: 23.0, fromZoom: 1.52, toZoom: 1.66, focusX: 860, focusY: 475 },
      { startSec: 23.0, endSec: 29.9, fromZoom: 1.62, toZoom: 1.76, focusX: 1280, focusY: 475 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseExteriorBackdrop timeOfDay="night" />
            <SmokePlumes density={8} originX={960} originY={360} />

            <KarimSaheb
              x={isHugging ? 745 : 680}
              y={542}
              scale={1.08}
              expression="crying"
              gesture={isHugging ? "hugRight" : "handOnHeart"}
              tears={true}
              headTilt={isHugging ? 6 : 0}
              mouthOpen={karimMouth}
              lookX={3}
            />
            <Sajal
              x={isHugging ? 845 : 860}
              y={548}
              scale={1.06}
              expression="gentle"
              gesture={isHugging ? "hugLeft" : "idle"}
              pointingRight={localSec >= 20.0}
              mouthOpen={sajalMouth}
              lookX={localSec >= 20.0 ? 3 : -3}
            />
            <Rakib
              x={1280}
              y={552}
              scale={1.04}
              expression="relieved"
              gesture="handOnHeart"
              lookX={-3}
            />
          </svg>
          <EmergencyStrobeOverlay active={localSec < 12} />
        </CameraShotRig>
        <CinematicVignette strength={0.44} />
      </div>
    );
  }

  // Beat B (29.9..69.34s): Slow emotional close-ups — Karim walks to Rakib & breaks down
  const walkDone = localSec >= 50.5;
  const karimX =
    localSec < 47.0
      ? 680
      : !walkDone
        ? interpolate(localSec, [47.0, 50.5], [680, 910], { extrapolateRight: "clamp" })
        : 910;
  const isWalking = localSec >= 47.0 && !walkDone;
  const shots: CameraShot[] = [
    { startSec: 29.9, endSec: 36.5, fromZoom: 1.82, toZoom: 1.98, focusX: 680, focusY: 460 },
    { startSec: 36.5, endSec: 46.8, fromZoom: 1.64, toZoom: 1.8, focusX: 1240, focusY: 470 },
    { startSec: 46.8, endSec: 55.0, fromZoom: 1.32, toZoom: 1.48, focusX: 1050, focusY: 480 },
    { startSec: 55.0, endSec: 58.5, fromZoom: 1.82, toZoom: 1.96, focusX: 1240, focusY: 470 },
    { startSec: 58.5, endSec: 69.34, fromZoom: 1.86, toZoom: 2.05, focusX: 910, focusY: 460 },
  ];

  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <WarehouseExteriorBackdrop timeOfDay="night" />
          <SmokePlumes density={5} originX={960} originY={340} />
          <Sajal x={560} y={548} scale={1.04} expression="gentle" lookX={3} />
          <KarimSaheb
            x={karimX}
            y={542}
            scale={1.08}
            pose={isWalking ? "sideWalk" : "front"}
            walkPhase={isWalking ? frame * 0.18 : 0}
            expression={localSec > 58 ? "crying" : "ashamed"}
            gesture={!isWalking ? "plead" : "idle"}
            headTilt={localSec > 58 ? 10 : 6}
            tears={localSec > 56}
            mouthOpen={karimMouth}
            lookX={3}
          />
          <Rakib
            x={1240}
            y={550}
            scale={1.05}
            expression="gentle"
            gesture="handOnHeart"
            mouthOpen={rakibMouth}
            lookX={-3}
          />
        </svg>
        <DustMotes count={14} color="#fde68a" />
      </CameraShotRig>
      <DramaticSpotlight xPct={55} yPct={46} darkness={0.5} />
    </div>
  );
};
