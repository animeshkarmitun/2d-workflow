import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  FazluCharacter,
  MokbulCharacter,
  TapeFlagProp,
  groundYFor,
} from "../components/Cast";
import {
  BeelBorderBackdrop,
  PROJECT9_AMBIENT_MAP,
  PROJECT9_COORDINATES,
  SalineVisionOverlay,
} from "../components/Backdrops";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";
import { buildSceneShots, computeActiveZoom, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s4Start;
const SCENE_END = SCENE_TIMES.s4End;
const GROUND_Y = PROJECT9_COORDINATES.groundY;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const mokbulMouth = getCharacterMouth("mokbul", globalSec);
  const fazluMouth = getCharacterMouth("fazlu", globalSec);

  const mokbulY = groundYFor("mokbul", GROUND_Y);
  const fazluY = groundYFor("fazlu", GROUND_Y);

  // Align the Saline Vision window cleanly with the second shot inside seg(57)
  const visionShot = React.useMemo(() => {
    const keys = Object.keys(SHOT_TIMES).filter((k) => {
      const t = SHOT_TIMES[k];
      const mid = (t.startSec + t.endSec) / 2;
      return mid >= seg(57).startSec && mid < seg(58).startSec;
    });
    return SHOT_TIMES[keys[keys.length - 1]];
  }, []);

  const visionStartSec = visionShot.startSec;
  const visionEndSec = visionShot.endSec;

  const warningBellSec = seg(57).startSec + 0.05;
  const warningBellFrame = toLocalFrame(warningBellSec);
  const realizationCutFrame = toLocalFrame(seg(58).startSec);

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        // Seg 49: Wide beel establishing -> sweet & saline canals + chalk line
        if (midSec < seg(50).startSec) {
          if (idx === 0) {
            return { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 485 };
          }
          if (idx === 1) {
            return { fromZoom: 1.38, toZoom: 1.48, focusX: 840, focusY: 515 };
          }
          return { fromZoom: 1.46, toZoom: 1.56, focusX: 850, focusY: 475 };
        }
        // Seg 50: Mokbul praising Fazlu's straight chalk line
        if (midSec < seg(51).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.72, toZoom: 1.84, focusX: 650, focusY: 450 }
            : { fromZoom: 1.46, toZoom: 1.56, focusX: 850, focusY: 470 };
        }
        // Seg 51: Fazlu puffing chest proudly
        if (midSec < seg(52).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.82, toZoom: 1.94, focusX: 1050, focusY: 445 }
            : { fromZoom: 1.48, toZoom: 1.58, focusX: 850, focusY: 470 };
        }
        // Segs 52..53: Mokbul scratching head, acting clueless
        if (midSec < seg(54).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.78, toZoom: 1.9, focusX: 650, focusY: 450 }
            : { fromZoom: 1.5, toZoom: 1.6, focusX: 850, focusY: 470 };
        }
        // Seg 54: Fazlu reassuring Mokbul
        if (midSec < seg(55).startSec) {
          return { fromZoom: 1.76, toZoom: 1.88, focusX: 1050, focusY: 448 };
        }
        // Segs 55..56: Mokbul asking about 5-cubit Chaitra saline tide & 10-cubit high mound
        if (midSec < seg(57).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.44, toZoom: 1.56, focusX: 980, focusY: 480 }
            : { fromZoom: 1.8, toZoom: 1.92, focusX: 1050, focusY: 450 };
        }
        // Seg 57 (Part 1): Rapid eye-zoom into Fazlu's shocked face on warning bell
        if (midSec < visionStartSec) {
          return {
            fromZoom: 1.85,
            toZoom: 2.1,
            focusX: 1050,
            focusY: 432,
            handheldIntensity: 0.45,
            shakeEvents: [
              { startFrame: warningBellFrame, durationFrames: 12, intensity: 11 },
            ],
          };
        }
        // Seg 57 (Part 2): Full-frame Saline Scorch Nightmare Vision
        if (midSec < visionEndSec) {
          return {
            fromZoom: 1.0,
            toZoom: 1.06,
            focusX: 960,
            focusY: 480,
            handheldIntensity: 0.45,
          };
        }
        // Segs 58..59: Sharp cut back to tight close-up on Fazlu trembling & calculating
        if (midSec < seg(60).startSec) {
          return idx % 2 === 0
            ? {
                fromZoom: 1.94,
                toZoom: 2.06,
                focusX: 1050,
                focusY: 438,
                handheldIntensity: 0.55,
              }
            : { fromZoom: 1.86, toZoom: 1.98, focusX: 1050, focusY: 445 };
        }
        // Seg 60: Mokbul playing innocent
        if (midSec < seg(61).startSec) {
          return { fromZoom: 1.84, toZoom: 1.96, focusX: 650, focusY: 448 };
        }
        // Seg 61: Fazlu humbly acknowledging his blind spot
        return idx % 2 === 0
          ? { fromZoom: 1.86, toZoom: 1.98, focusX: 1050, focusY: 445 }
          : { fromZoom: 1.48, toZoom: 1.58, focusX: 850, focusY: 470 };
      }),
    [visionEndSec, visionStartSec, warningBellFrame]
  );

  const activeZoom = computeActiveZoom(shots, localSec);

  // Mutually exclusive vision toggle — zero cross-fade ghosting
  const inVision = globalSec >= visionStartSec && globalSec < visionEndSec;
  const visionProgress = inVision
    ? interpolate(globalSec, [visionStartSec, visionEndSec - 0.3], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const shockSquash = computeSquashStretch(frame, warningBellFrame, FPS, 0.14);
  const panicFollow = computeFollowThrough(frame, realizationCutFrame, FPS, {
    delayFrames: 2,
    amplitude: 5,
  });

  const isPreVisionShock =
    globalSec >= seg(56).startSec + 2.5 && globalSec < visionStartSec;
  const isPostVisionPanic =
    globalSec >= visionEndSec && globalSec < seg(60).startSec;
  const isGratefulEnd = globalSec >= seg(61).startSec;

  const tapeDropT = interpolate(
    globalSec,
    [visionEndSec, visionEndSec + 0.42],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const droppedTapePos = computeArcPosition(
    tapeDropT,
    { x: 1090, y: 575 },
    { x: 1165, y: GROUND_Y - 12 },
    36
  );
  const droppedTapeRot = interpolate(tapeDropT, [0, 1], [-14, 72]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {inVision ? (
            <SalineVisionOverlay progress={visionProgress} />
          ) : (
            <g>
              <BeelBorderBackdrop lineState="old" />

              <AmbientSceneLayer
                {...PROJECT9_AMBIENT_MAP.scene4}
                cameraZoom={activeZoom}
                fps={FPS}
              />

              {/* Dropped tape/flag arcing cleanly into the open beside Fazlu */}
              {globalSec >= visionEndSec && (
                <g>
                  <ellipse
                    cx={1165}
                    cy={GROUND_Y + 2}
                    rx={22 * Math.max(0.35, tapeDropT)}
                    ry={5 * Math.max(0.35, tapeDropT)}
                    fill="rgba(2, 6, 23, 0.24)"
                  />
                  <TapeFlagProp
                    x={droppedTapePos.x}
                    y={droppedTapePos.y}
                    scale={0.9}
                    rot={droppedTapeRot}
                    mode="tapeOnly"
                  />
                </g>
              )}

              {/* Mokbul Doctor on Left (x = 650, lookX = 3) */}
              <MokbulCharacter
                x={650}
                y={mokbulY}
                lookX={3}
                umbrella="folded"
                expression="gentle"
                gesture={
                  globalSec >= seg(60).startSec && globalSec < seg(61).startSec
                    ? "handOnHeart"
                    : globalSec >= seg(55).startSec &&
                        globalSec < seg(57).startSec
                      ? "comfortReach"
                      : globalSec >= seg(52).startSec &&
                          globalSec < seg(54).startSec
                        ? "plead"
                        : globalSec >= seg(50).startSec &&
                            globalSec < seg(51).startSec
                          ? "comfortReach"
                          : "idle"
                }
                headTilt={
                  globalSec >= seg(52).startSec && globalSec < seg(61).startSec
                    ? -6
                    : 0
                }
                bodyLean={
                  globalSec >= seg(55).startSec && globalSec < seg(57).startSec
                    ? 4
                    : 2
                }
                mouthOpen={mokbulMouth}
              />

              {/* Fazlu on Right (x = 1050) */}
              <FazluCharacter
                x={1050}
                y={fazluY}
                lookX={
                  globalSec >= seg(56).startSec && globalSec < visionStartSec
                    ? 3
                    : -3
                }
                tapeFlag={globalSec < visionEndSec}
                expression={
                  isPostVisionPanic || isPreVisionShock
                    ? "scared"
                    : isGratefulEnd
                      ? "relieved"
                      : globalSec >= seg(51).startSec &&
                          globalSec < seg(55).startSec
                        ? "relieved"
                        : "neutral"
                }
                gesture={
                  isPostVisionPanic
                    ? globalSec >= seg(59).startSec
                      ? "coverFace"
                      : "handsOnHead"
                    : isGratefulEnd
                      ? "plead"
                      : globalSec >= seg(54).startSec &&
                          globalSec < seg(55).startSec
                        ? "waveOff"
                        : globalSec >= seg(51).startSec &&
                            globalSec < seg(52).startSec
                          ? "handOnHeart"
                          : "idle"
                }
                sweatDrop={isPreVisionShock || isPostVisionPanic}
                tremble={isPreVisionShock || isPostVisionPanic}
                headTilt={
                  isGratefulEnd
                    ? 5
                    : isPostVisionPanic
                      ? 4 + panicFollow * 0.5
                      : 0
                }
                bodyLean={
                  globalSec >= seg(51).startSec && globalSec < seg(52).startSec
                    ? -5
                    : isPostVisionPanic
                      ? 4
                      : -2
                }
                squashX={shockSquash.scaleX}
                squashY={shockSquash.scaleY}
                mouthOpen={fazluMouth}
              />
            </g>
          )}
        </svg>

        <SpeedLines
          startFrame={warningBellFrame}
          durationFrames={6}
          direction="radial"
          color="#fbbf24"
          opacity={0.82}
        />

        {!inVision && (
          <DustMotes count={14} color="rgba(254, 243, 199, 0.48)" />
        )}

        {(inVision || isPostVisionPanic) && (
          <DramaticSpotlight
            xPct={inVision ? 50 : 55}
            yPct={inVision ? 46 : 42}
            color={
              inVision
                ? "rgba(239, 68, 68, 0.16)"
                : "rgba(251, 191, 36, 0.14)"
            }
            darkness={inVision ? 0.52 : 0.44}
          />
        )}
      </CameraShotRig>

      <CinematicVignette strength={inVision || isPostVisionPanic ? 0.42 : 0.22} />
    </AbsoluteFill>
  );
};
