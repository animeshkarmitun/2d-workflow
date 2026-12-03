import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette } from "../../../components/Atmosphere";
import { Rakib, Sajal } from "../components/Cast";
import { TeaShopBackdrop, WaterBottleProp } from "../components/Backdrops";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;

  const rakibMouth = getCharacterMouth("male", globalSec);
  const sajalMouth = getCharacterMouth("deep", globalSec);

  // Beat A (0..22.9s): Sajal arrives by car and walks to Rakib's roadside stall
  if (localSec < 22.9) {
    const sajalX =
      localSec < 8.4
        ? 1380
        : interpolate(localSec, [8.4, 18.0], [1380, 1020], {
            extrapolateRight: "clamp",
          });
    const walking = localSec >= 8.4 && localSec < 18.0;
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 8.4, fromZoom: 1.02, toZoom: 1.1, focusX: 780, focusY: 495 },
      { startSec: 8.4, endSec: 15.0, fromZoom: 1.25, toZoom: 1.38, focusX: sajalX, focusY: 495 },
      { startSec: 15.0, endSec: 22.9, fromZoom: 1.48, toZoom: 1.6, focusX: 830, focusY: 480 },
    ];

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaShopBackdrop />
            <Rakib
              x={640}
              y={540}
              scale={1.04}
              expression={localSec > 13 ? "shocked" : "neutral"}
              sweatDrop={localSec > 13}
              lookX={3}
            />
            {localSec >= 8.4 && (
              <Sajal
                x={sajalX}
                y={545}
                scale={1.06}
                pose={walking ? "sideWalk" : "front"}
                flipX={walking}
                walkPhase={walking ? frame * 0.25 : 0}
                expression="gentle"
                lookX={-3}
              />
            )}
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.22} />
      </div>
    );
  }

  // Beat B (22.9..30.5s): Water bottle drops; Sajal kneels kindly to pick it up
  if (localSec < 30.5) {
    const bottleY = interpolate(localSec, [22.9, 25.0], [500, 710], {
      extrapolateRight: "clamp",
    });
    const bottleRot = interpolate(localSec, [22.9, 25.0], [0, 78], {
      extrapolateRight: "clamp",
    });
    const shots: CameraShot[] = [
      { startSec: 22.9, endSec: 26.5, fromZoom: 1.35, toZoom: 1.52, focusX: 860, focusY: 540 },
      { startSec: 26.5, endSec: 30.5, fromZoom: 1.48, toZoom: 1.62, focusX: 960, focusY: 515 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaShopBackdrop />
            <Rakib
              x={690}
              y={545}
              scale={1.05}
              expression="shocked"
              gesture="plead"
              sweatDrop={true}
              lookX={3}
              lookY={2}
            />
            <Sajal
              x={1010}
              y={555}
              scale={1.06}
              pose={localSec > 25.5 ? "kneel" : "front"}
              gesture="plead"
              flipX={true}
              expression="gentle"
              headTilt={localSec > 25.5 ? 8 : 0}
              lookX={-2}
            />
            <WaterBottleProp x={860} y={bottleY} rot={bottleRot} scale={0.95} />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.25} />
      </div>
    );
  }

  // Beat C (30.5..82.52s): Sincere close-up cuts — recognition, shame, and grace
  const sajalShocked = localSec >= 51.5 && localSec <= 56.5;
  const sajalAshamed = localSec > 56.5;
  const shots: CameraShot[] = [
    { startSec: 30.5, endSec: 36.0, fromZoom: 1.48, toZoom: 1.6, focusX: 1060, focusY: 475 },
    { startSec: 36.0, endSec: 40.5, fromZoom: 1.52, toZoom: 1.64, focusX: 720, focusY: 475 },
    { startSec: 40.5, endSec: 47.0, fromZoom: 1.54, toZoom: 1.66, focusX: 1060, focusY: 475 },
    { startSec: 47.0, endSec: 52.5, fromZoom: 1.54, toZoom: 1.66, focusX: 720, focusY: 475 },
    { startSec: 52.5, endSec: 58.5, fromZoom: 1.62, toZoom: 1.76, focusX: 1060, focusY: 475 },
    { startSec: 58.5, endSec: 63.5, fromZoom: 1.56, toZoom: 1.68, focusX: 720, focusY: 475 },
    { startSec: 63.5, endSec: 72.0, fromZoom: 1.62, toZoom: 1.75, focusX: 1060, focusY: 475 },
    { startSec: 72.0, endSec: 82.52, fromZoom: 1.54, toZoom: 1.68, focusX: 720, focusY: 475 },
  ];

  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <TeaShopBackdrop />
          <Rakib
            x={720}
            y={545}
            scale={1.06}
            expression={localSec > 72 ? "relieved" : "neutral"}
            gesture={localSec > 72 ? "handOnHeart" : rakibMouth > 0.15 ? "plead" : "idle"}
            headTilt={localSec > 46 && localSec < 54 ? 6 : 0}
            mouthOpen={rakibMouth}
            lookX={3}
          />
          <Sajal
            x={1060}
            y={545}
            scale={1.08}
            expression={sajalShocked ? "shocked" : sajalAshamed ? "ashamed" : "gentle"}
            gesture={sajalAshamed ? "handOnHeart" : sajalShocked ? "coverFace" : "idle"}
            headTilt={sajalAshamed ? 10 : 0}
            mouthOpen={sajalMouth}
            lookX={-3}
          />
        </svg>
      </CameraShotRig>
      <CinematicVignette strength={0.24} />
    </div>
  );
};
