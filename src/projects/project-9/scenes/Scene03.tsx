import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig } from "../../../components/CameraRig";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  ClayGhotiProp,
  FazluCharacter,
  MokbulCharacter,
  UmbrellaProp,
  groundYFor,
} from "../components/Cast";
import {
  FazluCourtyardBackdrop,
  PROJECT9_AMBIENT_MAP,
  PROJECT9_COORDINATES,
} from "../components/Backdrops";
import { FPS, SCENE_TIMES, getCharacterMouth } from "../storyData";
import { buildSceneShots, computeActiveZoom, seg } from "./sceneHelpers";

const SCENE_START = SCENE_TIMES.s3Start;
const SCENE_END = SCENE_TIMES.s3End;
const GROUND_Y = PROJECT9_COORDINATES.groundY;
const VERANDAH_Y = PROJECT9_COORDINATES.verandahTopY;

const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const fazluMouth = getCharacterMouth("fazlu", globalSec);
  const mokbulMouth = getCharacterMouth("mokbul", globalSec);

  const fazluVerandahY = groundYFor("fazlu", VERANDAH_Y);
  const mokbulYardY = groundYFor("mokbul", GROUND_Y);
  const mokbulVerandahY = groundYFor("mokbul", VERANDAH_Y);

  // Key dramatic timing milestones
  const mokbulEnterSec = seg(35).startSec;
  const mokbulArriveYardSec = seg(35).startSec + 2.2;
  const stepToVerandahStartSec = seg(37).startSec;
  const stepToVerandahEndSec = seg(37).startSec + 2.0;
  const riseStartSec = seg(36).startSec;
  const meltRealizationSec = seg(48).startSec;

  const riseFrame = toLocalFrame(riseStartSec);
  const meltFrame = toLocalFrame(meltRealizationSec);

  const shots = React.useMemo(
    () =>
      buildSceneShots(SCENE_START, SCENE_END, (_key, midSec, idx) => {
        // Seg 33: Blazing noon courtyard establishing -> guava tree/dove insert -> brooding Fazlu
        if (midSec < seg(34).startSec) {
          if (idx === 0) {
            return { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 470 };
          }
          if (idx === 1) {
            return { fromZoom: 1.56, toZoom: 1.68, focusX: 1510, focusY: 380 };
          }
          return { fromZoom: 1.48, toZoom: 1.58, focusX: 620, focusY: 465 };
        }
        // Seg 34: Fazlu puffing hookah in noon courtyard (Mokbul stays offscreen until seg 35)
        if (midSec < seg(35).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.66, toZoom: 1.78, focusX: 595, focusY: 455 }
            : { fromZoom: 1.06, toZoom: 1.14, focusX: 960, focusY: 475 };
        }
        // Seg 35: Mokbul strides in from right under umbrella, wiping brow in courtyard heat
        if (midSec < seg(36).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.16, toZoom: 1.26, focusX: 1320, focusY: 475 }
            : { fromZoom: 1.72, toZoom: 1.84, focusX: 1220, focusY: 450 };
        }
        // Seg 36: Fazlu startled & rising respectfully on verandah (Mokbul cleanly offscreen right)
        if (midSec < seg(37).startSec) {
          return { fromZoom: 1.82, toZoom: 1.94, focusX: 580, focusY: 425 };
        }
        // Segs 37..38: Mokbul steps into shade + Fazlu invites & calls for cool water
        if (midSec < seg(39).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.46, toZoom: 1.56, focusX: 740, focusY: 445 }
            : { fromZoom: 1.76, toZoom: 1.88, focusX: 595, focusY: 420 };
        }
        // Segs 39..41: Cool clay ghoti water relief + Fazlu's heavy heart
        if (midSec < seg(42).startSec) {
          if (midSec < seg(40).startSec) {
            return { fromZoom: 1.62, toZoom: 1.74, focusX: 750, focusY: 435 };
          }
          if (midSec < seg(41).startSec) {
            return { fromZoom: 1.84, toZoom: 1.96, focusX: 795, focusY: 420 };
          }
          return { fromZoom: 1.84, toZoom: 1.96, focusX: 595, focusY: 418 };
        }
        // Seg 42: Mokbul begins his 20-year-old mistake story
        if (midSec < seg(43).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.48, toZoom: 1.58, focusX: 695, focusY: 435 }
            : { fromZoom: 1.86, toZoom: 1.98, focusX: 795, focusY: 420 };
        }
        // Seg 43: Fazlu wide-eyed ("আপনে ভুল করছিলেন কবে?!")
        if (midSec < seg(44).startSec) {
          return { fromZoom: 1.9, toZoom: 2.02, focusX: 595, focusY: 418 };
        }
        // Seg 44: Mokbul describing extra zero overdose
        if (midSec < seg(45).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.86, toZoom: 1.98, focusX: 795, focusY: 420 }
            : { fromZoom: 1.5, toZoom: 1.6, focusX: 695, focusY: 435 };
        }
        // Seg 45: Fazlu gasping ("সর্বনাশ! তারপর কী হইলো?!")
        if (midSec < seg(46).startSec) {
          return { fromZoom: 1.92, toZoom: 2.04, focusX: 595, focusY: 418 };
        }
        // Segs 46..47: Mentor saving Mokbul's dignity in private
        if (midSec < seg(48).startSec) {
          return idx % 2 === 0
            ? { fromZoom: 1.88, toZoom: 2.0, focusX: 795, focusY: 420 }
            : idx % 3 === 1
              ? { fromZoom: 1.86, toZoom: 1.96, focusX: 595, focusY: 418 }
              : { fromZoom: 1.48, toZoom: 1.58, focusX: 695, focusY: 435 };
        }
        // Seg 48: Fazlu falls silent, lowers hookah pipe, pride melting
        return idx % 2 === 0
          ? { fromZoom: 1.9, toZoom: 2.04, focusX: 595, focusY: 418 }
          : { fromZoom: 1.52, toZoom: 1.62, focusX: 685, focusY: 440 };
      }),
    []
  );

  const activeZoom = computeActiveZoom(shots, localSec);

  // Fazlu sitting/kneeling on verandah (segs 33..35) -> stands on seg 36
  const fazluSitting = globalSec < riseStartSec;
  const fazluRiseSquash = computeSquashStretch(frame, riseFrame, FPS, 0.11);
  const fazluMeltFollow = computeFollowThrough(frame, meltFrame, FPS, {
    delayFrames: 4,
    amplitude: 4,
  });

  // Mokbul arrival & stepping onto verandah shade
  const mokbulPresent = globalSec >= mokbulEnterSec;
  const yardEntryT = interpolate(
    globalSec,
    [mokbulEnterSec, mokbulArriveYardSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const verandahStepT = interpolate(
    globalSec,
    [stepToVerandahStartSec, stepToVerandahEndSec],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const mokbulX =
    globalSec < stepToVerandahStartSec
      ? interpolate(yardEntryT, [0, 1], [2020, 1220])
      : interpolate(verandahStepT, [0, 1], [1220, 795]);
  const mokbulY =
    globalSec < stepToVerandahStartSec
      ? mokbulYardY
      : interpolate(verandahStepT, [0, 1], [mokbulYardY, mokbulVerandahY]);
  const mokbulWalking =
    (globalSec >= mokbulEnterSec && yardEntryT < 0.96) ||
    (globalSec >= stepToVerandahStartSec && verandahStepT < 0.96);

  const mokbulOnVerandah = globalSec >= stepToVerandahEndSec;
  const umbrellaState: "open" | "folded" =
    globalSec < seg(36).startSec + 0.4 ? "open" : "folded";

  // Clay ghoti transfer on seg 39
  const fazluHoldingGhoti =
    globalSec >= seg(38).endSec && globalSec < seg(39).startSec + 1.8;
  const ghotiRestingBeside = globalSec >= seg(39).startSec + 1.8;

  const isQuietStoryBeat = globalSec >= seg(42).startSec;
  const isMeltBeat = globalSec >= meltRealizationSec;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <FazluCourtyardBackdrop />

          <AmbientSceneLayer
            {...PROJECT9_AMBIENT_MAP.scene3}
            cameraZoom={activeZoom}
            fps={FPS}
          />

          {/* Fazlu on Verandah (x = 595, lookX = 3) */}
          <FazluCharacter
            x={595}
            y={fazluVerandahY}
            pose={fazluSitting ? "kneel" : "front"}
            lookX={3}
            hukko={globalSec >= seg(36).startSec ? "lowered" : "smoking"}
            clayGhoti={fazluHoldingGhoti}
            expression={
              isMeltBeat
                ? "ashamed"
                : globalSec >= seg(45).startSec && globalSec < seg(46).startSec
                  ? "shocked"
                  : globalSec >= seg(43).startSec && globalSec < seg(44).startSec
                    ? "shocked"
                    : globalSec >= seg(41).startSec && globalSec < seg(42).startSec
                      ? "sad"
                      : globalSec >= seg(38).startSec && globalSec < seg(41).startSec
                        ? "gentle"
                        : globalSec >= seg(36).startSec &&
                            globalSec < seg(37).startSec
                          ? "shocked"
                          : "sad"
            }
            gesture={
              fazluHoldingGhoti
                ? "comfortReach"
                : globalSec >= seg(38).startSec && globalSec < seg(39).startSec
                  ? "comfortReach"
                  : globalSec >= seg(41).startSec && globalSec < seg(42).startSec
                    ? "plead"
                    : globalSec >= seg(36).startSec &&
                        globalSec < seg(37).startSec
                      ? "plead"
                      : "idle"
            }
            headTilt={
              isMeltBeat
                ? 8 + fazluMeltFollow * 0.4
                : globalSec >= seg(41).startSec && globalSec < seg(42).startSec
                  ? 7
                  : 0
            }
            bodyLean={isMeltBeat ? 4 : fazluSitting ? -2 : 2}
            squashX={fazluRiseSquash.scaleX}
            squashY={fazluRiseSquash.scaleY}
            mouthOpen={fazluMouth}
          />

          {/* Clay Ghoti set cleanly on macha beside Mokbul after drinking */}
          {ghotiRestingBeside && (
            <ClayGhotiProp
              x={692}
              y={640}
              scale={0.95}
              showShadow={true}
            />
          )}

          {/* Grounded Folded Umbrella Leaning Beside Verandah Post Once Mokbul Steps Up */}
          {mokbulOnVerandah && (
            <g>
              <ellipse
                cx={885}
                cy={GROUND_Y + 2}
                rx={22}
                ry={5}
                fill="rgba(2, 6, 23, 0.24)"
              />
              <UmbrellaProp
                x={915}
                y={GROUND_Y - 104}
                rot={16}
                mode="folded"
              />
            </g>
          )}

          {/* Mokbul Doctor Walking In With Umbrella -> Sharing Cool Water & Story */}
          {mokbulPresent && (
            <MokbulCharacter
              x={mokbulX}
              y={mokbulY}
              pose={mokbulWalking ? "sideWalk" : "front"}
              flip={mokbulWalking}
              walkPhase={mokbulWalking ? frame * 0.36 : 0}
              lookX={-3}
              umbrella={mokbulOnVerandah ? false : umbrellaState}
              sweatDrop={globalSec < seg(39).startSec + 2.5}
              expression={
                globalSec >= seg(39).startSec + 2.0 &&
                globalSec < seg(41).startSec
                  ? "relieved"
                  : globalSec >= seg(35).startSec &&
                      globalSec < seg(39).startSec
                    ? "sick"
                    : "gentle"
              }
              gesture={
                globalSec >= seg(46).startSec && globalSec < seg(48).startSec
                  ? "handOnHeart"
                  : globalSec >= seg(44).startSec && globalSec < seg(46).startSec
                    ? "comfortReach"
                    : isQuietStoryBeat
                      ? "handOnHeart"
                      : globalSec >= seg(39).startSec + 2.0 &&
                          globalSec < seg(41).startSec
                        ? "handOnHeart"
                        : globalSec >= seg(37).startSec &&
                            globalSec < seg(38).startSec
                          ? "comfortReach"
                          : globalSec >= seg(35).startSec &&
                              globalSec < seg(37).startSec
                            ? "handOnHeart"
                            : "idle"
              }
              headTilt={
                globalSec >= seg(39).startSec + 1.5 &&
                globalSec < seg(40).startSec
                  ? -8
                  : isQuietStoryBeat
                    ? -4
                    : 0
              }
              bodyLean={isQuietStoryBeat ? -4 : -2}
              mouthOpen={mokbulMouth}
            />
          )}
        </svg>

        <DustMotes count={14} color="rgba(254, 249, 195, 0.45)" />

        {isMeltBeat && (
          <DramaticSpotlight
            xPct={34}
            yPct={42}
            color="rgba(254, 240, 138, 0.14)"
            darkness={0.44}
          />
        )}
      </CameraShotRig>

      <CinematicVignette strength={isMeltBeat ? 0.36 : 0.2} />
    </AbsoluteFill>
  );
};
