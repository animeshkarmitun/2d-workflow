import React from "react";
import { useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import { Amena, KarimSaheb, RahimChacha, Rakib, Worker } from "../components/Cast";
import {
  ModestHomeBackdrop,
  SchoolBooksProp,
  SchoolGateBackdrop,
  WarehouseExteriorBackdrop,
} from "../components/Backdrops";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene09: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s9Start + localSec;

  const karimMouth = getCharacterMouth("villain", globalSec);
  const rakibMouth = getCharacterMouth("male", globalSec);

  // Beat A (0..16.1s): Karim arranges Amena's treatment & gifts Rakib school books
  if (localSec < 16.1) {
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 6.5, fromZoom: 1.05, toZoom: 1.15, focusX: 900, focusY: 485 },
      { startSec: 6.5, endSec: 16.1, fromZoom: 1.42, toZoom: 1.56, focusX: 960, focusY: 480 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <ModestHomeBackdrop timeOfDay="day" />
            <Amena x={520} y={535} scale={1.04} expression="relieved" gesture="handOnHeart" lookX={3} />
            <Rakib x={920} y={548} scale={1.04} expression="relieved" gesture="handOnHeart" lookX={3} />
            <KarimSaheb x={1260} y={540} scale={1.08} expression="gentle" gesture="comfortReach" flipX={true} lookX={3} />
            <SchoolBooksProp x={820} y={525} scale={0.9} />
          </svg>
          <DustMotes count={18} color="#fef08a" />
        </CameraShotRig>
        <CinematicVignette strength={0.2} />
      </div>
    );
  }

  // Beat B (16.1..32.7s): Upgraded safe warehouse & respectful treatment
  if (localSec < 32.7) {
    const shots: CameraShot[] = [
      { startSec: 16.1, endSec: 25.0, fromZoom: 1.02, toZoom: 1.12, fromPanX: -30, toPanX: 25 },
      { startSec: 25.0, endSec: 32.7, fromZoom: 1.42, toZoom: 1.55, focusX: 960, focusY: 485 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseExteriorBackdrop timeOfDay="day" upgraded={true} />
            <KarimSaheb x={720} y={542} scale={1.08} expression="gentle" gesture="comfortReach" lookX={3} />
            <RahimChacha x={1060} y={548} scale={1.04} expression="relieved" gesture="handOnHeart" lookX={-3} />
            <Worker x={1280} y={550} scale={1.02} expression="gentle" lookX={-3} />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.18} />
      </div>
    );
  }

  // Beat C (32.7..67.02s): Rakib in school uniform + heartfelt conversation with Karim
  const shots: CameraShot[] = [
    { startSec: 32.7, endSec: 42.5, fromZoom: 1.05, toZoom: 1.18, focusX: 960, focusY: 490 },
    { startSec: 42.5, endSec: 47.5, fromZoom: 1.56, toZoom: 1.68, focusX: 1140, focusY: 470 },
    { startSec: 47.5, endSec: 56.5, fromZoom: 1.58, toZoom: 1.72, focusX: 780, focusY: 475 },
    { startSec: 56.5, endSec: 67.02, fromZoom: 1.62, toZoom: 1.76, focusX: 1140, focusY: 470 },
  ];
  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <SchoolGateBackdrop />
          <Rakib
            x={780}
            y={548}
            scale={1.05}
            schoolUniform={true}
            expression="relieved"
            gesture={rakibMouth > 0.15 ? "handOnHeart" : "idle"}
            mouthOpen={rakibMouth}
            lookX={3}
          />
          <KarimSaheb
            x={1140}
            y={542}
            scale={1.08}
            expression="gentle"
            gesture={localSec > 56 ? "handOnHeart" : "idle"}
            tears={localSec > 56}
            mouthOpen={karimMouth}
            lookX={-3}
          />
        </svg>
        <DustMotes count={18} color="#fef08a" />
      </CameraShotRig>
      <CinematicVignette strength={0.22} />
    </div>
  );
};
