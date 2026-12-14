import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  MoonlightShaft,
} from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import { DipToBlack } from "../../../components/SceneTransition";
import { computeFollowThrough } from "../../../lib/cartoonMotion";
import {
  BedroomNightBackdrop,
  CourtyardVerandaBackdrop,
  PROJECT16_AMBIENT_CONFIG,
} from "../components/Backdrops";
import {
  Amena,
  Mahmud,
  Rupa,
  type AmenaExpression,
  type AmenaGesture,
  type MahmudGesture,
  type RupaExpression,
  type RupaGesture,
} from "../components/Cast";
import {
  FPS,
  SCENE_FRAMES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s3Start).toFixed(3));

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Exact split between Sub-phase A (Courtyard Night, Segs 18-20) and Sub-phase B (Bedroom Night, Segs 21-25)
const PHASE_SPLIT_SEC = Number(
  ((seg(20).endSec + seg(21).startSec) / 2 - SCENE_TIMES.s3Start).toFixed(3)
);

const SEG19_START = localSecOf(seg(19).startSec);
const SEG20_START = localSecOf(seg(20).startSec);
const SEG21_START = localSecOf(seg(21).startSec);
const SEG22_START = localSecOf(seg(22).startSec);
const SEG23_START = localSecOf(seg(23).startSec);
const SEG24_START = localSecOf(seg(24).startSec);
const SEG25_START = localSecOf(seg(25).startSec);

const MAHMUD_SIT_START = SEG21_START + 2.2;
const MAHMUD_SIT_END = SEG21_START + 5.8;
const RUPA_TURN_FRAME = Math.round((SEG25_START + 1.2) * FPS);

const SCENE3_SHOTS: CameraShot[] = [
  // Sub-phase A: Segs 18-20 (Courtyard Night Doorway)
  s3Shot("S055", {
    fromZoom: 1.0,
    toZoom: 1.1,
    focusX: 820,
    focusY: 475,
    easing: "smooth",
  }),
  s3Shot("S056", {
    fromZoom: 1.32,
    toZoom: 1.44,
    focusX: 730,
    focusY: 485,
    easing: "smooth",
  }),
  s3Shot("S057", {
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 690,
    focusY: 465,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S058", {
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 755,
    focusY: 475,
    easing: "smooth",
  }),
  s3Shot("S059", {
    fromZoom: 1.82,
    toZoom: 1.94,
    focusX: 690,
    focusY: 460,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S060", {
    fromZoom: 1.46,
    toZoom: 1.58,
    focusX: 755,
    focusY: 475,
    easing: "smooth",
  }),
  s3Shot("S061", {
    fromZoom: 1.76,
    toZoom: 1.9,
    focusX: 798,
    focusY: 445,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S062", {
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 755,
    focusY: 470,
    easing: "smooth",
  }),
  s3Shot("S063", {
    fromZoom: 1.72,
    toZoom: 1.86,
    focusX: 690,
    focusY: 465,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S064", {
    fromZoom: 1.48,
    toZoom: 1.38,
    focusX: 755,
    focusY: 470,
    easing: "smooth",
  }),

  // Sub-phase B: Segs 21-25 (Bedroom Night)
  s3Shot("S065", {
    fromZoom: 1.12,
    toZoom: 1.24,
    focusX: 1020,
    focusY: 470,
    easing: "linear",
  }),
  s3Shot("S066", {
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 1290,
    focusY: 455,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S067", {
    fromZoom: 1.4,
    toZoom: 1.5,
    focusX: 1060,
    focusY: 475,
    easing: "smooth",
  }),

  // Seg 22: Mahmud seated on bed gently explaining
  s3Shot("S068", {
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 860,
    focusY: 465,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S069", {
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 1290,
    focusY: 455,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S070", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: 860,
    focusY: 460,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S071", {
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 1070,
    focusY: 475,
    easing: "smooth",
  }),

  // Seg 23: Rupa retorts defensively — "সব সত্যি কথাই কইছি!"
  s3Shot("S072", {
    fromZoom: 1.72,
    toZoom: 1.92,
    focusX: 1290,
    focusY: 450,
    screenTargetX: 1220,
    easing: "snap",
    fromRollDeg: -1.8,
    toRollDeg: 0,
  }),
  s3Shot("S073", {
    fromZoom: 1.78,
    toZoom: 1.9,
    focusX: 860,
    focusY: 465,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S074", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 1290,
    focusY: 450,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S075", {
    fromZoom: 1.42,
    toZoom: 1.5,
    focusX: 1070,
    focusY: 475,
    easing: "smooth",
  }),

  // Seg 24: Mahmud explains words are like arrows from a bow
  s3Shot("S076", {
    fromZoom: 1.68,
    toZoom: 1.8,
    focusX: 860,
    focusY: 465,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S077", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 860,
    focusY: 460,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S078", {
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 1290,
    focusY: 455,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s3Shot("S079", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 860,
    focusY: 460,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s3Shot("S080", {
    fromZoom: 1.42,
    toZoom: 1.5,
    focusX: 1070,
    focusY: 475,
    easing: "smooth",
  }),

  // Seg 25: Rupa turns away stubbornly ("ঘুমাও তো এখন!")
  s3Shot("S081", {
    fromZoom: 1.76,
    toZoom: 1.92,
    focusX: 1290,
    focusY: 450,
    screenTargetX: 1220,
    easing: "snap",
    fromRollDeg: 1.6,
    toRollDeg: 0,
  }),
  s3Shot("S082", {
    fromZoom: 1.45,
    toZoom: 1.32,
    focusX: 1070,
    focusY: 475,
    easing: "smooth",
  }),
  s3Shot("S083", {
    fromZoom: 1.24,
    toZoom: 1.08,
    focusX: 980,
    focusY: 475,
    easing: "smooth",
  }),
];

const AmbientWithZoom: React.FC<{
  configKey: "courtyardNight" | "bedroomNight";
}> = ({ configKey }) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT16_AMBIENT_CONFIG[configKey]}
      cameraZoom={zoom}
      fps={FPS}
    />
  );
};

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;
  const totalFrames = SCENE_FRAMES.s3End - SCENE_FRAMES.s3Start;

  const amenaMouth = getCharacterMouth("amena", globalSec);
  const mahmudMouth = getCharacterMouth("mahmud", globalSec);
  const rupaMouth = getCharacterMouth("rupa", globalSec);

  const isCourtyardPhase = localSec < PHASE_SPLIT_SEC;

  // Sub-phase A (Courtyard Night): Mahmud steps out from doorway x=760 -> x=798 (~108px contact spacing from Amena x=690)
  const mahmudOutStart = SEG19_START + 2.0;
  const mahmudOutEnd = SEG20_START - 0.3;
  const isMahmudSteppingOut =
    isCourtyardPhase && localSec >= mahmudOutStart && localSec < mahmudOutEnd;
  const mahmudCourtyardX =
    localSec < mahmudOutStart
      ? 760
      : isMahmudSteppingOut
        ? interpolate(localSec, [mahmudOutStart, mahmudOutEnd], [760, 798], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 798;
  const mahmudCourtyardOpacity =
    localSec < mahmudOutStart - 1.5
      ? 0
      : interpolate(localSec, [mahmudOutStart - 1.5, mahmudOutStart], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const mahmudCourtyardWalk = isMahmudSteppingOut
    ? (localSec - mahmudOutStart) * 7.5
    : 0;

  const amenaGesture: AmenaGesture =
    localSec < SEG20_START ? "wipeEyes" : "idle";
  const amenaExpression: AmenaExpression =
    localSec < SEG20_START + 8.0 ? "crying" : "worried";

  // During seg(20), Mahmud comforts Amena at tight ~108px contact spacing (798 vs 690)
  const mahmudCourtyardGesture: MahmudGesture =
    localSec >= SEG20_START && localSec < SEG20_START + 11.5
      ? "comfortReach"
      : localSec >= SEG20_START + 11.5
        ? "plead"
        : "idle";

  // Sub-phase B (Bedroom Night): Mahmud walks to bed (x=640 -> 860), then sits (seatHeight=112)
  const isMahmudWalkingBed =
    !isCourtyardPhase &&
    localSec >= MAHMUD_SIT_START &&
    localSec < MAHMUD_SIT_END;
  const mahmudBedX =
    localSec < MAHMUD_SIT_START
      ? 640
      : isMahmudWalkingBed
        ? interpolate(localSec, [MAHMUD_SIT_START, MAHMUD_SIT_END], [640, 860], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 860;
  const mahmudSeated = !isCourtyardPhase && localSec >= MAHMUD_SIT_END;
  const mahmudBedWalk = isMahmudWalkingBed
    ? (localSec - MAHMUD_SIT_START) * 8
    : 0;

  const mahmudBedGesture: MahmudGesture = !mahmudSeated
    ? "idle"
    : localSec >= SEG22_START && localSec < SEG23_START
      ? "plead"
      : localSec >= SEG24_START && localSec < SEG25_START
        ? Math.floor(localSec * 0.4) % 2 === 0
          ? "comfortReach"
          : "plead"
        : "idle";

  // Rupa at mirror x=1290: combHair -> defensive -> turns away stubbornly in Seg 25
  const rupaTurnedAway = localSec >= SEG25_START + 1.0;
  const rupaFollow = computeFollowThrough(frame, RUPA_TURN_FRAME, FPS, {
    amplitude: 10,
  });

  const rupaGesture: RupaGesture =
    localSec < SEG22_START
      ? "combHair"
      : localSec >= SEG23_START && localSec < SEG24_START
        ? Math.floor(localSec * 0.6) % 2 === 0
          ? "gossipLean"
          : "animatedPointing"
        : "idle";

  const rupaExpression: RupaExpression =
    localSec >= SEG23_START && localSec < SEG24_START
      ? "shockedGasp"
      : "dismissive";

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <CameraShotRig shots={SCENE3_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {isCourtyardPhase ? (
            <g>
              <CourtyardVerandaBackdrop timeOfDay="night" />
              <AmbientWithZoom configKey="courtyardNight" />

              {/* Amena outside doorway weeping softly */}
              <Amena
                x={690}
                y={695}
                facing="right"
                pose="threeQuarter"
                gesture={amenaGesture}
                expression={amenaExpression}
                mouthOpen={amenaMouth}
                tears={true}
                headTilt={6}
                bodyLean={3}
                lookX={2}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.28}
              />

              {/* Mahmud stepping out to comfort Amena at ~130px spacing */}
              {mahmudCourtyardOpacity > 0.01 && (
                <g opacity={mahmudCourtyardOpacity}>
                  <Mahmud
                    x={mahmudCourtyardX}
                    y={695}
                    flipX={true}
                    pose={isMahmudSteppingOut ? "sideWalk" : "threeQuarter"}
                    walkPhase={mahmudCourtyardWalk}
                    gesture={mahmudCourtyardGesture}
                    expression="tenderSad"
                    mouthOpen={mahmudMouth}
                    headTilt={7}
                    bodyLean={4}
                    lookX={-2}
                    rimLightColor="#93c5fd"
                    rimLightOpacity={0.28}
                  />
                </g>
              )}
            </g>
          ) : (
            <g>
              <BedroomNightBackdrop lampOn={true} />
              <AmbientWithZoom configKey="bedroomNight" />

              {/* Mahmud seated on wooden khat (x=860, y=695, seatHeight=112) */}
              <Mahmud
                x={mahmudBedX}
                y={695}
                seatHeight={112}
                facing="right"
                pose={
                  mahmudSeated
                    ? "seated"
                    : isMahmudWalkingBed
                      ? "sideWalk"
                      : "threeQuarter"
                }
                walkPhase={mahmudBedWalk}
                gesture={mahmudBedGesture}
                expression="tenderSad"
                mouthOpen={mahmudMouth}
                headTilt={6}
                bodyLean={2}
                lookX={2}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.35}
              />

              {/* Rupa by mirror x=1290 -> turns away stubbornly at end */}
              <Rupa
                x={1290}
                y={695}
                flipX={!rupaTurnedAway}
                pose="threeQuarter"
                costume="loud"
                gesture={rupaGesture}
                expression={rupaExpression}
                mouthOpen={rupaMouth}
                headTilt={rupaTurnedAway ? -6 : -3}
                bodyLean={rupaTurnedAway ? -5 : 2}
                lookX={rupaTurnedAway ? 2 : -2}
                followThroughLag={rupaFollow}
                rimLightColor="#93c5fd"
                rimLightOpacity={0.35}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Atmospheric moonlight & floating dust in Bedroom Night sub-phase */}
      {!isCourtyardPhase && (
        <>
          <MoonlightShaft opacity={0.22} />
          <DustMotes count={18} color="#bfdbfe" />
        </>
      )}

      <CinematicVignette strength={isCourtyardPhase ? 0.36 : 0.34} />

      <DipToBlack
        totalFrames={totalFrames}
        fadeInFrames={10}
        fadeOutFrames={12}
      />
    </AbsoluteFill>
  );
};
