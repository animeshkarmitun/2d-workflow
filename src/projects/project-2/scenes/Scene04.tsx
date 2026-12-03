import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import { KarimSaheb, RahimChacha, Sajal } from "../components/Cast";
import { WarehouseExteriorBackdrop, WarehouseInteriorBackdrop } from "../components/Backdrops";
import { ElectricSparkBurst } from "../components/FireVfx";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s4Start + localSec;

  const rahimMouth = getCharacterMouth("elder", globalSec);
  const karimMouth = getCharacterMouth("villain", globalSec);

  // Beat A (0..12.16s): Warehouse exterior establishing pan
  if (localSec < 12.16) {
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 6.5, fromZoom: 1.0, toZoom: 1.08, fromPanX: -40, toPanX: 30 },
      { startSec: 6.5, endSec: 12.16, fromZoom: 1.15, toZoom: 1.28, focusX: 960, focusY: 420 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseExteriorBackdrop timeOfDay="evening" />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.35} />
      </div>
    );
  }

  // Beat B (12.16..41.5s): Inside warehouse — sparking wires + Rahim pleads, Karim dismisses
  if (localSec < 41.5) {
    const sparkActive =
      (localSec > 16.5 && localSec < 18.6) || (localSec > 31.0 && localSec < 32.8);
    const rahimLeaving = localSec >= 38.5;
    const rahimX = rahimLeaving
      ? interpolate(localSec, [38.5, 41.5], [1160, 1520], { extrapolateRight: "clamp" })
      : 1160;
    const shots: CameraShot[] = [
      { startSec: 12.16, endSec: 16.8, fromZoom: 1.04, toZoom: 1.14, focusX: 950, focusY: 460 },
      { startSec: 16.8, endSec: 25.0, fromZoom: 1.54, toZoom: 1.66, focusX: 1160, focusY: 470 },
      { startSec: 25.0, endSec: 30.0, fromZoom: 1.58, toZoom: 1.72, focusX: 740, focusY: 465 },
      { startSec: 30.0, endSec: 34.5, fromZoom: 1.56, toZoom: 1.68, focusX: 1160, focusY: 470 },
      { startSec: 34.5, endSec: 38.5, fromZoom: 1.62, toZoom: 1.76, focusX: 740, focusY: 465 },
      { startSec: 38.5, endSec: 41.5, fromZoom: 1.18, toZoom: 1.28, focusX: 1160, focusY: 495 },
    ];

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseInteriorBackdrop frayedWires={true} />
            <ElectricSparkBurst x={965} y={440} active={sparkActive} />
            <KarimSaheb
              x={740}
              y={540}
              scale={1.08}
              expression={localSec > 24 ? "angry" : "neutral"}
              gesture={localSec > 24 && localSec < 34 ? "waveOff" : "idle"}
              pointingRight={localSec >= 34}
              mouthOpen={karimMouth}
              lookX={3}
            />
            <RahimChacha
              x={rahimX}
              y={548}
              scale={1.04}
              pose={rahimLeaving ? "sideWalk" : "front"}
              walkPhase={rahimLeaving ? frame * 0.24 : 0}
              expression={rahimLeaving ? "ashamed" : "sad"}
              gesture={!rahimLeaving ? "plead" : "idle"}
              sweatDrop={localSec > 29 && !rahimLeaving}
              headTilt={rahimLeaving ? 10 : 4}
              mouthOpen={rahimMouth}
              lookX={-3}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.4} />
      </div>
    );
  }

  // Beat C (41.5..57.45s): Sajal ashamed/concerned about his father's arrogance
  const shots: CameraShot[] = [
    { startSec: 41.5, endSec: 48.0, fromZoom: 1.48, toZoom: 1.62, focusX: 1120, focusY: 470 },
    { startSec: 48.0, endSec: 53.0, fromZoom: 1.54, toZoom: 1.66, focusX: 760, focusY: 465 },
    { startSec: 53.0, endSec: 57.45, fromZoom: 1.15, toZoom: 1.24, focusX: 940, focusY: 485 },
  ];
  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <WarehouseInteriorBackdrop frayedWires={true} />
          <KarimSaheb x={760} y={540} scale={1.08} expression="angry" gesture="waveOff" lookX={1} />
          <Sajal
            x={1120}
            y={548}
            scale={1.06}
            expression="ashamed"
            gesture="plead"
            headTilt={8}
            lookX={-3}
          />
        </svg>
      </CameraShotRig>
      <CinematicVignette strength={0.38} />
    </div>
  );
};
