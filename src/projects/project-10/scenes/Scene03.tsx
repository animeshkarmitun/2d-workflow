import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette } from "../../../components/Atmosphere";
import type { CameraShot } from "../../../components/CameraRig";
import {
  MessRoomBackdrop,
  PROJECT10_AMBIENT_MAP,
  VillageBrickHomeBackdrop,
} from "../components/Backdrops";
import {
  MatiurCharacter,
  ShimulCharacter,
  SufiyaCharacter,
  SumonCharacter,
  groundYFor,
} from "../components/Cast";
import { TiffinBoxProp, VideoCallSplitLayout } from "../components/StoryProps";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s3Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s3Start).toFixed(3)),
  ...extra,
});

const LEFT_SHOTS: CameraShot[] = [
  s3Shot("S55", { fromZoom: 1.02, toZoom: 1.12, focusX: 830, focusY: 495 }),
  s3Shot("S56", { fromZoom: 1.38, toZoom: 1.48, focusX: 855, focusY: 500 }),
  s3Shot("S57", { fromZoom: 1.65, toZoom: 1.75, focusX: 855, focusY: 485 }),
  s3Shot("S58", { fromZoom: 1.75, toZoom: 1.84, focusX: 855, focusY: 480 }),
  s3Shot("S59", { fromZoom: 1.68, toZoom: 1.58, focusX: 855, focusY: 490 }),
  s3Shot("S60", { fromZoom: 1.25, toZoom: 1.32, focusX: 855, focusY: 500 }),
  s3Shot("S61", { fromZoom: 1.32, toZoom: 1.4, focusX: 855, focusY: 495 }),
  s3Shot("S62", { fromZoom: 1.45, toZoom: 1.55, focusX: 855, focusY: 490 }),
  s3Shot("S63", { fromZoom: 1.55, toZoom: 1.65, focusX: 855, focusY: 485 }),
  s3Shot("S64", { fromZoom: 1.78, toZoom: 1.88, focusX: 855, focusY: 480 }),
  s3Shot("S65", { fromZoom: 1.82, toZoom: 1.9, focusX: 855, focusY: 500 }),
  s3Shot("S66", { fromZoom: 1.72, toZoom: 1.82, focusX: 855, focusY: 485 }),
  s3Shot("S67", { fromZoom: 1.84, toZoom: 1.94, focusX: 855, focusY: 480 }),
  s3Shot("S68", { fromZoom: 1.78, toZoom: 1.7, focusX: 855, focusY: 490 }),
  s3Shot("S69", { fromZoom: 1.48, toZoom: 1.56, focusX: 855, focusY: 495 }),
  s3Shot("S70", { fromZoom: 1.56, toZoom: 1.64, focusX: 855, focusY: 490 }),
  s3Shot("S71", { fromZoom: 1.78, toZoom: 1.88, focusX: 855, focusY: 482 }),
  s3Shot("S72", { fromZoom: 1.86, toZoom: 1.94, focusX: 855, focusY: 480 }),
  s3Shot("S73", { fromZoom: 1.72, toZoom: 1.64, focusX: 855, focusY: 490 }),
  s3Shot("S74", { fromZoom: 1.56, toZoom: 1.66, focusX: 855, focusY: 490 }),
  s3Shot("S75", { fromZoom: 1.66, toZoom: 1.76, focusX: 855, focusY: 485 }),
  s3Shot("S76", { fromZoom: 1.15, toZoom: 1.32, focusX: 870, focusY: 510 }),
  s3Shot("S77", { fromZoom: 1.32, toZoom: 1.52, focusX: 875, focusY: 520 }),
  s3Shot("S78", { fromZoom: 1.52, toZoom: 1.72, focusX: 880, focusY: 535 }),
];

const RIGHT_SHOTS: CameraShot[] = [
  s3Shot("S55", { fromZoom: 1.0, toZoom: 1.08, focusX: 830, focusY: 480 }),
  s3Shot("S56", { fromZoom: 1.1, toZoom: 1.18, focusX: 830, focusY: 480 }),
  s3Shot("S57", { fromZoom: 1.2, toZoom: 1.28, focusX: 835, focusY: 475 }),
  s3Shot("S58", { fromZoom: 1.28, toZoom: 1.34, focusX: 835, focusY: 475 }),
  s3Shot("S59", { fromZoom: 1.34, toZoom: 1.4, focusX: 835, focusY: 470 }),
  s3Shot("S60", { fromZoom: 1.95, toZoom: 2.02, focusX: 745, focusY: 445 }),
  s3Shot("S61", { fromZoom: 2.02, toZoom: 2.08, focusX: 745, focusY: 440 }),
  s3Shot("S62", { fromZoom: 2.06, toZoom: 1.98, focusX: 745, focusY: 438 }),
  s3Shot("S63", { fromZoom: 1.36, toZoom: 1.42, focusX: 835, focusY: 465 }),
  s3Shot("S64", { fromZoom: 1.32, toZoom: 1.38, focusX: 835, focusY: 470 }),
  s3Shot("S65", { fromZoom: 1.38, toZoom: 1.44, focusX: 835, focusY: 465 }),
  s3Shot("S66", { fromZoom: 1.34, toZoom: 1.4, focusX: 835, focusY: 465 }),
  s3Shot("S67", { fromZoom: 1.38, toZoom: 1.44, focusX: 835, focusY: 465 }),
  s3Shot("S68", { fromZoom: 1.96, toZoom: 2.04, focusX: 1055, focusY: 445 }),
  s3Shot("S69", { fromZoom: 2.04, toZoom: 2.08, focusX: 1055, focusY: 440 }),
  s3Shot("S70", { fromZoom: 2.0, toZoom: 1.95, focusX: 1050, focusY: 445 }),
  s3Shot("S71", { fromZoom: 1.34, toZoom: 1.4, focusX: 835, focusY: 465 }),
  s3Shot("S72", { fromZoom: 1.4, toZoom: 1.44, focusX: 835, focusY: 465 }),
  s3Shot("S73", { fromZoom: 1.36, toZoom: 1.42, focusX: 835, focusY: 465 }),
  s3Shot("S74", { fromZoom: 1.96, toZoom: 2.06, focusX: 745, focusY: 440 }),
  s3Shot("S75", { fromZoom: 2.06, toZoom: 2.08, focusX: 745, focusY: 438 }),
  s3Shot("S76", { fromZoom: 1.28, toZoom: 1.2, focusX: 830, focusY: 475 }),
  s3Shot("S77", { fromZoom: 1.2, toZoom: 1.15, focusX: 830, focusY: 475 }),
  s3Shot("S78", { fromZoom: 1.15, toZoom: 1.12, focusX: 830, focusY: 475 }),
];

function evaluatePanelShot(shots: CameraShot[], sec: number) {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  const zoom = z0 + (z1 - z0) * eased;
  const focusX = active.focusX ?? 880;
  const focusY = active.focusY ?? 475;
  const rawTx = 478 - focusX * zoom;
  const rawTy = 465 - focusY * zoom;
  const tx = Math.max(956 - 1920 * zoom, Math.min(0, rawTx));
  const ty = Math.max(1080 - 1080 * zoom, Math.min(0, rawTy));
  return { zoom, tx, ty };
}

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;

  const disconnected = globalSec >= 301.2;

  const leftCam = evaluatePanelShot(LEFT_SHOTS, localSec);
  const rightCam = evaluatePanelShot(RIGHT_SHOTS, localSec);

  const sumonMouth = disconnected ? 0 : getCharacterMouth("sumon", globalSec);
  const matiurMouth = disconnected
    ? 0
    : getCharacterMouth("matiur", globalSec);
  const shimulMouth = disconnected
    ? 0
    : getCharacterMouth("shimul", globalSec);

  const matiurSpeaking =
    (globalSec >= 238.9 && globalSec < 252.0) ||
    (globalSec >= 290.8 && globalSec < 300.7);
  const shimulSpeaking = globalSec >= 268.0 && globalSec < 278.5;
  const sumonPleading =
    (globalSec >= 257.8 && globalSec < 268.0) ||
    (globalSec >= 282.8 && globalSec < 290.7);
  const sumonFrozen =
    (globalSec >= 252.2 && globalSec < 257.8) || disconnected;

  // Single hot tear falling onto dry rice plate in seg 34 (302..315s global)
  const tearDropActive = globalSec >= 304.0;
  const tearDropT = interpolate(globalSec, [304.5, 307.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tearX = interpolate(tearDropT, [0, 1], [872, 916]);
  const tearY = interpolate(tearDropT, [0, 1], [508, 676]);
  const splashScale = interpolate(globalSec, [307.2, 308.6], [0.2, 1.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const splashOpacity = interpolate(globalSec, [307.2, 308.6], [0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sufiyaExpression =
    globalSec < 237.0
      ? ("sad" as const)
      : globalSec < 252.0
        ? ("ashamed" as const)
        : globalSec < 278.5
          ? ("sad" as const)
          : ("crying" as const);
  const sufiyaGesture =
    globalSec < 237.0
      ? ("idle" as const)
      : globalSec < 252.0
        ? ("handOnHeart" as const)
        : globalSec < 278.5
          ? ("plead" as const)
          : globalSec < 301.2
            ? ("handOnHeart" as const)
            : ("idle" as const);
  const sufiyaHeadTilt =
    globalSec < 237.0 ? 2 : globalSec < 252.0 ? 8 : globalSec < 278.5 ? 5 : 10;

  const sumonY = groundYFor("sumon", 695);
  const matiurY = groundYFor("matiur", 668);
  const sufiyaY = groundYFor("sufiya", 668);
  const shimulY = groundYFor("shimul", 668);

  const leftPanel = (
    <div
      style={{
        width: 1920,
        height: 1080,
        transform: `translate(${leftCam.tx}px, ${leftCam.ty}px) scale(${leftCam.zoom})`,
        transformOrigin: "0 0",
      }}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <MessRoomBackdrop timeOfDay="day" fanSpeed={1.2} />
        <AmbientSceneLayer
          {...PROJECT10_AMBIENT_MAP.scene3Left}
          cameraZoom={leftCam.zoom}
          fps={FPS}
        />

        <SumonCharacter
          x={850}
          y={sumonY}
          variant="mess"
          tiredEyes={true}
          pose="kneel"
          lookX={0}
          expression={
            globalSec < 235.0
              ? "gentle"
              : globalSec < 252.0
                ? "sad"
                : globalSec < 276.0
                  ? "sad"
                  : "crying"
          }
          gesture={
            sumonPleading
              ? "plead"
              : globalSec >= 225.8 && globalSec < 232.0
                ? "handOnHeart"
                : "idle"
          }
          bodyLean={sumonFrozen ? 0 : sumonPleading ? 4 : 2}
          headTilt={disconnected ? 10 : sumonPleading ? 5 : 2}
          tears={globalSec >= 276.5}
          mouthOpen={sumonMouth}
        />

        {/* Dry rice plate / open TiffinBox beside Sumon's knees */}
        <TiffinBoxProp x={918} y={704} open={true} scale={1.12} />

        {/* Single hot tear falling onto dry rice plate in seg 34 */}
        {tearDropActive && tearDropT < 1 && (
          <path
            d={`M ${tearX} ${tearY - 8} C ${tearX + 5} ${tearY - 2}, ${tearX + 5} ${tearY + 5}, ${tearX} ${tearY + 7} C ${tearX - 5} ${tearY + 5}, ${tearX - 5} ${tearY - 2}, ${tearX} ${tearY - 8} Z`}
            fill="#7dd3fc"
            stroke="#0f172a"
            strokeWidth={1.8}
          />
        )}
        {globalSec >= 307.2 && globalSec <= 309.0 && (
          <ellipse
            cx={916}
            cy={677}
            rx={14 * splashScale}
            ry={4.5 * splashScale}
            fill="none"
            stroke="#7dd3fc"
            strokeWidth={2.2}
            opacity={splashOpacity}
          />
        )}
      </svg>
      <CinematicVignette strength={disconnected ? 0.36 : 0.18} />
    </div>
  );

  const rightPanel = (
    <div
      style={{
        width: 1920,
        height: 1080,
        transform: `translate(${rightCam.tx}px, ${rightCam.ty}px) scale(${rightCam.zoom})`,
        transformOrigin: "0 0",
        opacity: disconnected ? 0.34 : 1,
        filter: disconnected ? "grayscale(0.72)" : undefined,
      }}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <VillageBrickHomeBackdrop timeOfDay="morning" />
        <AmbientSceneLayer
          {...PROJECT10_AMBIENT_MAP.scene3Right}
          cameraZoom={rightCam.zoom}
          fps={FPS}
        />

        <SufiyaCharacter
          x={600}
          y={sufiyaY}
          lookX={2}
          expression={sufiyaExpression}
          gesture={sufiyaGesture}
          bodyLean={1}
          headTilt={sufiyaHeadTilt}
          tears={globalSec >= 278.5}
          mouthOpen={0}
        />

        <MatiurCharacter
          x={775}
          y={matiurY}
          lookX={0}
          expression={globalSec >= 236.5 ? "angry" : "neutral"}
          gesture={matiurSpeaking ? "waveOff" : "idle"}
          bodyLean={matiurSpeaking ? 5 : 1}
          mouthOpen={matiurMouth}
        />

        <ShimulCharacter
          x={1015}
          y={shimulY}
          variant="casual"
          flip={true}
          lookX={-1}
          expression="angry"
          gesture={shimulSpeaking ? "armsOutPanic" : "idle"}
          bodyLean={shimulSpeaking ? -6 : -2}
          mouthOpen={shimulMouth}
        />
      </svg>
      <CinematicVignette strength={0.14} />
    </div>
  );

  return (
    <VideoCallSplitLayout
      leftPanel={leftPanel}
      rightPanel={rightPanel}
      leftLabel="পরবাসের মেস রুম"
      rightLabel="দেশের বাড়ির বারান্দা"
      disconnected={disconnected}
    />
  );
};
