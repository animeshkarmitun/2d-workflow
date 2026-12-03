import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette, DramaticSpotlight } from "../../../components/Atmosphere";
import { Darowan, KarimSaheb, Rakib } from "../components/Cast";
import { LeatherWalletProp, MansionGateBackdrop } from "../components/Backdrops";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;

  const rakibMouth = getCharacterMouth("male", globalSec);
  const darowanMouth = getCharacterMouth("elder", globalSec);
  const karimMouth = getCharacterMouth("villain", globalSec);

  // Beat A (0..13.87s): Rakib walking with vegetables, spots dropped wallet
  if (localSec < 13.87) {
    const rakibX = interpolate(localSec, [0, 9.5], [260, 780], {
      extrapolateRight: "clamp",
    });
    const isWalking = localSec < 9.5;
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 9.5, fromZoom: 1.02, toZoom: 1.12, focusX: rakibX, focusY: 510 },
      { startSec: 9.5, endSec: 13.87, fromZoom: 1.48, toZoom: 1.65, focusX: 900, focusY: 560 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MansionGateBackdrop mood="day" gateOpen={0} />
            <LeatherWalletProp x={1020} y={725} scale={0.95} />
            <Rakib
              x={rakibX}
              y={550}
              scale={1.04}
              pose={isWalking ? "sideWalk" : "front"}
              walkPhase={isWalking ? frame * 0.28 : 0}
              holdingBag={true}
              expression={localSec > 9.5 ? "shocked" : "neutral"}
              headTilt={localSec > 9.5 ? 10 : 0}
              lookX={3}
              lookY={localSec > 9.5 ? 4 : 0}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.22} />
      </div>
    );
  }

  // Beat B (13.87..25.2s): Close-up insert of open wallet full of cash & papers
  if (localSec < 25.2) {
    const shots: CameraShot[] = [
      { startSec: 13.87, endSec: 25.2, fromZoom: 1.0, toZoom: 1.14, focusX: 960, focusY: 500 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <rect width={1920} height={1080} fill="#334155" />
            <ellipse cx={960} cy={540} rx={480} ry={280} fill="#475569" />
            <LeatherWalletProp x={960} y={500} scale={2.5} open={true} />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.45} />
      </div>
    );
  }

  // Beat C (25.2..50.3s): Rakib calls out, Darowan emerges and takes wallet inside
  if (localSec < 50.3) {
    const gateOpen = interpolate(localSec, [34.0, 38.0], [0, 0.75], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const darowanX =
      localSec < 46.5
        ? interpolate(localSec, [35.0, 39.0], [930, 820], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : interpolate(localSec, [46.5, 50.3], [820, 960], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
    const shots: CameraShot[] = [
      { startSec: 25.2, endSec: 34.5, fromZoom: 1.45, toZoom: 1.6, focusX: 1140, focusY: 475 },
      { startSec: 34.5, endSec: 41.2, fromZoom: 1.45, toZoom: 1.58, focusX: 840, focusY: 475 },
      { startSec: 41.2, endSec: 46.8, fromZoom: 1.42, toZoom: 1.56, focusX: 1120, focusY: 475 },
      { startSec: 46.8, endSec: 50.3, fromZoom: 1.08, toZoom: 1.15, focusX: 960, focusY: 495 },
    ];

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MansionGateBackdrop mood="day" gateOpen={gateOpen} />
            {localSec >= 34.5 && (
              <Darowan
                x={darowanX}
                y={548}
                scale={1.04}
                pose={localSec < 39 || localSec > 46.5 ? "sideWalk" : "front"}
                walkPhase={frame * 0.25}
                flipX={localSec < 46.5}
                expression={darowanMouth > 0.15 ? "angry" : "neutral"}
                gesture={darowanMouth > 0.15 ? "waveOff" : "idle"}
                mouthOpen={darowanMouth}
                lookX={2}
              />
            )}
            <Rakib
              x={1140}
              y={555}
              scale={1.04}
              expression="gentle"
              gesture={rakibMouth > 0.15 ? "plead" : "idle"}
              mouthOpen={rakibMouth}
              lookX={-3}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.25} />
      </div>
    );
  }

  // Beat D (50.3..110.2s): Karim accuses & insults Rakib — dynamic speaker/listener close-up cuts!
  if (localSec < 110.2) {
    const isAngry = localSec >= 68.5;
    const isShouting = localSec >= 81.0;
    const shots: CameraShot[] = [
      { startSec: 50.3, endSec: 57.0, fromZoom: 1.12, toZoom: 1.24, focusX: 920, focusY: 490 },
      { startSec: 57.0, endSec: 61.5, fromZoom: 1.56, toZoom: 1.68, focusX: 860, focusY: 465 },
      { startSec: 61.5, endSec: 68.5, fromZoom: 1.52, toZoom: 1.64, focusX: 1160, focusY: 475 },
      { startSec: 68.5, endSec: 77.5, fromZoom: 1.62, toZoom: 1.75, focusX: 860, focusY: 465 },
      { startSec: 77.5, endSec: 81.5, fromZoom: 1.6, toZoom: 1.72, focusX: 1160, focusY: 475 },
      { startSec: 81.5, endSec: 90.0, fromZoom: 1.88, toZoom: 2.05, focusX: 860, focusY: 460 },
      { startSec: 90.0, endSec: 97.0, fromZoom: 1.84, toZoom: 1.98, focusX: 1160, focusY: 470 },
      { startSec: 97.0, endSec: 106.5, fromZoom: 1.88, toZoom: 2.04, focusX: 860, focusY: 460 },
      { startSec: 106.5, endSec: 110.2, fromZoom: 1.15, toZoom: 1.25, focusX: 900, focusY: 490 },
    ];

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig
          shots={shots}
          fps={FPS}
          shakeEvents={[
            { startFrame: Math.round(81.5 * FPS), durationFrames: 16, intensity: 8 },
            { startFrame: Math.round(99.6 * FPS), durationFrames: 18, intensity: 10 },
          ]}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <MansionGateBackdrop mood={isShouting ? "tense" : "day"} gateOpen={0.85} />
            <Darowan
              x={460}
              y={548}
              scale={1.0}
              expression={localSec > 106 ? "angry" : "neutral"}
              gesture={localSec > 106 ? "waveOff" : "handOnHeart"}
              pointingRight={localSec > 106}
              lookX={3}
            />
            <KarimSaheb
              x={860}
              y={540}
              scale={1.1}
              expression={isAngry ? "angry" : "neutral"}
              pointingRight={isShouting}
              gesture={!isShouting && isAngry ? "waveOff" : localSec < 68.5 ? "handOnHeart" : "idle"}
              headTilt={localSec < 68.5 ? 9 : 0}
              bodyLean={isShouting ? 5 : localSec < 68.5 ? 3 : 0}
              mouthOpen={karimMouth}
              lookX={3}
            />
            <Rakib
              x={1160}
              y={555}
              scale={1.04}
              expression={localSec > 90 ? "crying" : isAngry ? "shocked" : "gentle"}
              gesture={
                localSec < 68.5 || (localSec > 77 && localSec < 97)
                  ? "plead"
                  : localSec >= 97
                    ? "handOnHeart"
                    : "idle"
              }
              headTilt={localSec > 100 ? 10 : localSec < 68.5 ? 4 : 0}
              bodyLean={localSec < 68.5 ? -3 : 0}
              tears={localSec > 98}
              tremble={localSec > 99}
              mouthOpen={rakibMouth}
              lookX={-3}
            />
          </svg>
        </CameraShotRig>
        {isShouting ? (
          <DramaticSpotlight xPct={50} yPct={45} darkness={0.5} />
        ) : (
          <CinematicVignette strength={0.28} />
        )}
      </div>
    );
  }

  // Beat E (110.2..124.09s): Rakib walks away heartbroken in tears
  const walkX = interpolate(localSec, [110.2, 124.09], [1080, 1680], {
    extrapolateRight: "clamp",
  });
  const shots: CameraShot[] = [
    { startSec: 110.2, endSec: 116.5, fromZoom: 1.55, toZoom: 1.66, focusX: walkX, focusY: 485 },
    { startSec: 116.5, endSec: 124.09, fromZoom: 1.05, toZoom: 1.15, focusX: 1380, focusY: 500 },
  ];
  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <MansionGateBackdrop mood="dusk" gateOpen={0} />
          <Rakib
            x={walkX}
            y={555}
            scale={1.03}
            pose="sideWalk"
            walkPhase={frame * 0.2}
            expression="crying"
            headTilt={10}
            tears={true}
            holdingBag={true}
          />
        </svg>
      </CameraShotRig>
      <CinematicVignette strength={0.5} />
    </div>
  );
};
