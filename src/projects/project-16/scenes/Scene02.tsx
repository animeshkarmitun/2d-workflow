import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import { CinematicVignette, DustMotes } from "../../../components/Atmosphere";
import {
  CameraShotRig,
  useCameraState,
  type CameraShot,
} from "../../../components/CameraRig";
import { FlashbackTransition } from "../../../components/SceneTransition";
import {
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  CourtyardVerandaBackdrop,
  PROJECT16_AMBIENT_CONFIG,
} from "../components/Backdrops";
import {
  Amena,
  Jorina,
  Mahmud,
  Rupa,
  type AmenaExpression,
  type AmenaGesture,
  type JorinaExpression,
  type JorinaGesture,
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
  Number((globalSec - SCENE_TIMES.s2Start).toFixed(3));

const s2Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: localSecOf(SHOT_TIMES[key].startSec),
  endSec: localSecOf(SHOT_TIMES[key].endSec),
  ...extra,
});

// Key timing anchors in scene-local seconds
const SEG8_START = localSecOf(seg(8).startSec);
const SEG9_START = localSecOf(seg(9).startSec);
const SEG10_START = localSecOf(seg(10).startSec);
const SEG11_START = localSecOf(seg(11).startSec);
const SEG12_START = localSecOf(seg(12).startSec);
const SEG13_START = localSecOf(seg(13).startSec);
const SEG14_START = localSecOf(seg(14).startSec);
const SEG15_START = localSecOf(seg(15).startSec);
const SEG15_END = localSecOf(seg(15).endSec);
const SEG16_START = localSecOf(seg(16).startSec);
const SEG17_START = localSecOf(seg(17).startSec);

const RUPA_ENTER_START = SEG9_START + 8.0; // Amena calls Rupa inside seg(9)
const RUPA_ENTER_END = SEG10_START - 0.3;
const BOWL_PLACED_SEC = SEG10_START + 0.65;

const SEG10_FRAME = Math.round(SEG10_START * FPS);
const SEG12_PUNCH_FRAME = Math.round((SEG12_START + 10.2) * FPS);
const SEG14_FRAME = Math.round(SEG14_START * FPS);
const SEG14_PUNCH_FRAME = Math.round((SEG14_START + 14.0) * FPS);
const MAHMUD_FACEPALM_FRAME = Math.round((SEG15_START + 3.2) * FPS);

const SCENE2_SHOTS: CameraShot[] = [
  // Seg 7: Wide sunlit courtyard establishing veranda, guava tree & shitalpati
  s2Shot("S022", {
    fromZoom: 1.0,
    toZoom: 1.08,
    focusX: 840,
    focusY: 480,
    easing: "smooth",
  }),
  s2Shot("S023", {
    fromZoom: 1.18,
    toZoom: 1.28,
    focusX: 740,
    focusY: 505,
    easing: "smooth",
  }),

  // Seg 8: Jorina probing Amena on mat
  s2Shot("S024", {
    fromZoom: 1.62,
    toZoom: 1.74,
    focusX: 1010,
    focusY: 495,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s2Shot("S025", {
    fromZoom: 1.4,
    toZoom: 1.48,
    focusX: 740,
    focusY: 505,
    easing: "smooth",
  }),
  s2Shot("S026", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 1010,
    focusY: 495,
    screenTargetX: 1220,
    easing: "smooth",
  }),

  // Seg 9: Amena humbly replies and calls Rupa out from doorway
  s2Shot("S027", {
    fromZoom: 1.68,
    toZoom: 1.8,
    focusX: 475,
    focusY: 495,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s2Shot("S028", {
    fromZoom: 1.4,
    toZoom: 1.48,
    focusX: 740,
    focusY: 505,
    easing: "smooth",
  }),
  s2Shot("S029", {
    fromZoom: 1.68,
    toZoom: 1.82,
    focusX: 475,
    focusY: 495,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s2Shot("S030", {
    fromZoom: 1.38,
    toZoom: 1.5,
    focusX: 745,
    focusY: 490,
    easing: "linear",
  }),

  // Seg 10: Rupa bursts in — "নদীর পেটে চইলা গেছে!"
  s2Shot("S031", {
    fromZoom: 1.52,
    toZoom: 1.66,
    focusX: 730,
    focusY: 470,
    screenTargetX: 710,
    easing: "smooth",
  }),
  s2Shot("S032", {
    fromZoom: 1.56,
    toZoom: 1.88,
    focusX: 725,
    focusY: 455,
    screenTargetX: 710,
    easing: "snap",
    fromRollDeg: 2.0,
    toRollDeg: 0,
    shakeEvents: [{ startFrame: SEG10_FRAME + 2, durationFrames: 8, intensity: 6 }],
  }),

  // Seg 11: Amena tries to hush Rupa
  s2Shot("S033", {
    fromZoom: 1.76,
    toZoom: 1.88,
    focusX: 475,
    focusY: 495,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s2Shot("S034", {
    fromZoom: 1.42,
    toZoom: 1.5,
    focusX: 610,
    focusY: 495,
    easing: "smooth",
  }),

  // Seg 12: Rupa spills the homestead mortgage secret — "ভিটাও বাঁধা!"
  s2Shot("S035", {
    fromZoom: 1.62,
    toZoom: 1.74,
    focusX: 725,
    focusY: 465,
    screenTargetX: 710,
    easing: "smooth",
  }),
  s2Shot("S036", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 1010,
    focusY: 495,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s2Shot("S037", {
    fromZoom: 1.52,
    toZoom: 1.88,
    focusX: 725,
    focusY: 455,
    screenTargetX: 710,
    easing: "snap",
    fromRollDeg: -2.2,
    toRollDeg: 0,
  }),
  s2Shot("S038", {
    fromZoom: 1.74,
    toZoom: 1.84,
    focusX: 475,
    focusY: 495,
    screenTargetX: 700,
    easing: "smooth",
  }),

  // Seg 13: Jorina gasps in glee — "অ্যাঁ! কও কী বউমা!"
  s2Shot("S039", {
    fromZoom: 1.76,
    toZoom: 1.94,
    focusX: 1010,
    focusY: 495,
    screenTargetX: 1220,
    easing: "snap",
    fromRollDeg: -1.8,
    toRollDeg: 0,
  }),
  s2Shot("S040", {
    fromZoom: 1.4,
    toZoom: 1.48,
    focusX: 745,
    focusY: 500,
    easing: "smooth",
  }),

  // Seg 14: Rupa's motor-mouth storm (salty curry & tractor snoring!)
  s2Shot("S041", {
    fromZoom: 1.68,
    toZoom: 1.78,
    focusX: 725,
    focusY: 460,
    screenTargetX: 710,
    easing: "smooth",
  }),
  s2Shot("S042", {
    fromZoom: 1.72,
    toZoom: 1.84,
    focusX: 475,
    focusY: 495,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s2Shot("S043", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 1010,
    focusY: 495,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s2Shot("S044", {
    fromZoom: 1.56,
    toZoom: 1.92,
    focusX: 725,
    focusY: 450,
    screenTargetX: 710,
    easing: "snap",
    fromRollDeg: 2.5,
    toRollDeg: 1.2,
    shakeEvents: [
      { startFrame: SEG14_PUNCH_FRAME, durationFrames: 9, intensity: 7 },
    ],
  }),
  s2Shot("S045", {
    fromZoom: 1.42,
    toZoom: 1.52,
    focusX: 745,
    focusY: 500,
    easing: "smooth",
  }),

  // Seg 15: Mahmud peeks at doorway x=760, facepalms & steps back
  s2Shot("S046", {
    fromZoom: 1.74,
    toZoom: 1.88,
    focusX: 760,
    focusY: 445,
    screenTargetX: 960,
    easing: "smooth",
  }),
  s2Shot("S047", {
    fromZoom: 1.86,
    toZoom: 1.96,
    focusX: 760,
    focusY: 440,
    screenTargetX: 960,
    easing: "smooth",
  }),

  // Seg 16: Jorina stands up to leave with sly compliment
  s2Shot("S048", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 920,
    focusY: 490,
    easing: "smooth",
  }),
  s2Shot("S049", {
    fromZoom: 1.74,
    toZoom: 1.86,
    focusX: 1030,
    focusY: 455,
    screenTargetX: 1220,
    easing: "smooth",
  }),
  s2Shot("S050", {
    fromZoom: 1.7,
    toZoom: 1.82,
    focusX: 475,
    focusY: 495,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s2Shot("S051", {
    fromZoom: 1.42,
    toZoom: 1.32,
    focusX: 880,
    focusY: 485,
    easing: "smooth",
  }),

  // Seg 17: Jorina walks cleanly off-screen right with wicked smirk; ominous mid-roll re-hook
  s2Shot("S052", {
    fromZoom: 1.38,
    toZoom: 1.3,
    focusX: 1180,
    focusY: 470,
    easing: "linear",
  }),
  s2Shot("S053", {
    fromZoom: 1.32,
    toZoom: 1.18,
    focusX: 1240,
    focusY: 470,
    easing: "smooth",
  }),
  s2Shot("S054", {
    fromZoom: 1.16,
    toZoom: 1.04,
    focusX: 960,
    focusY: 475,
    easing: "smooth",
  }),
];

const AmbientWithZoom: React.FC<{ scatterAtFrames: number[] }> = ({
  scatterAtFrames,
}) => {
  const { zoom } = useCameraState();
  return (
    <AmbientSceneLayer
      {...PROJECT16_AMBIENT_CONFIG.courtyardDay}
      cameraZoom={zoom}
      scatterAtFrames={scatterAtFrames}
      fps={FPS}
    />
  );
};

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;

  const amenaMouth = getCharacterMouth("amena", globalSec);
  const jorinaMouth = getCharacterMouth("jorina", globalSec);
  const rupaMouth = getCharacterMouth("rupa", globalSec);

  // Rupa entry from doorway (x=760 -> x=725, y=695)
  const rupaVisible = localSec >= RUPA_ENTER_START;
  const isRupaWalkingIn =
    localSec >= RUPA_ENTER_START && localSec < RUPA_ENTER_END;
  const rupaX = isRupaWalkingIn
    ? interpolate(localSec, [RUPA_ENTER_START, RUPA_ENTER_END], [760, 725], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 725;
  const rupaWalkPhase = isRupaWalkingIn
    ? (localSec - RUPA_ENTER_START) * 9
    : 0;

  // Rupa bangle-jingle bursts & squash/follow-through
  const rupaFollow =
    computeFollowThrough(frame, SEG10_FRAME, FPS, { amplitude: 14 }) +
    computeFollowThrough(frame, SEG14_FRAME, FPS, { amplitude: 16 });

  const rupaPunchSquash =
    frame >= SEG14_PUNCH_FRAME && frame < SEG14_PUNCH_FRAME + 16
      ? computeSquashStretch(frame, SEG14_PUNCH_FRAME, FPS, 0.12)
      : frame >= SEG12_PUNCH_FRAME && frame < SEG12_PUNCH_FRAME + 14
        ? computeSquashStretch(frame, SEG12_PUNCH_FRAME, FPS, 0.1)
        : { scaleX: 1, scaleY: 1 };

  const bowlOnVeranda = localSec >= BOWL_PLACED_SEC;

  const rupaGesture: RupaGesture = !bowlOnVeranda
    ? "holdingBowl"
    : localSec >= SEG10_START && localSec < SEG11_START
      ? "animatedPointing"
      : localSec >= SEG12_START && localSec < SEG13_START
        ? "gossipLean"
        : localSec >= SEG14_START && localSec < SEG15_START
          ? Math.floor(localSec * 0.65) % 2 === 0
            ? "animatedPointing"
            : "gossipLean"
          : "idle";

  const rupaExpression: RupaExpression = !bowlOnVeranda
    ? "obliviousSmile"
    : localSec >= SEG10_START && localSec < SEG16_START
      ? "excitedGossip"
      : "obliviousSmile";

  // Amena seated on shitalpati left (x=475, y=695, seatHeight=30 -> sits at 665)
  const amenaGesture: AmenaGesture =
    localSec >= SEG11_START && localSec < SEG12_START
      ? "seatedPat"
      : localSec >= SEG14_START + 4.0 && localSec < SEG16_START
        ? "wipeEyes"
        : "idle";

  const amenaExpression: AmenaExpression =
    localSec < SEG10_START
      ? "affectionate"
      : localSec < SEG14_START
        ? "worried"
        : "sadSilent";

  // Jorina seated on shitalpati right (x=1010, y=695, seatHeight=30), stands in Seg 16, walks cleanly off-screen right in Seg 17
  const jorinaStanding = localSec >= SEG16_START - 0.3;
  const jorinaWalkingOut = localSec >= SEG17_START;
  const jorinaX = jorinaWalkingOut
    ? interpolate(localSec, [SEG17_START, SEG17_START + 11.8], [1035, 2060], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : jorinaStanding
      ? 1035
      : 1010;
  const jorinaOpacity = jorinaWalkingOut
    ? interpolate(jorinaX, [1820, 1960], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const jorinaWalkPhase =
    jorinaWalkingOut && jorinaX < 1980
      ? (localSec - SEG17_START) * 7.8
      : 0;

  const jorinaGesture: JorinaGesture = jorinaWalkingOut
    ? "waveOff"
    : localSec >= SEG16_START
      ? "waveOff"
      : localSec >= SEG13_START && localSec < SEG14_START
        ? "coverSmirk"
        : localSec >= SEG14_START + 8.0
          ? "coverSmirk"
          : localSec >= SEG8_START && localSec < SEG9_START
            ? "gossipGesture"
            : "holdingPaanBox";

  const jorinaExpression: JorinaExpression =
    localSec >= SEG13_START && localSec < SEG14_START
      ? "shockedGossip"
      : localSec >= SEG14_START + 6.0
        ? "nosySmirk"
        : "amused";

  // Mahmud doorway facepalm in Seg 15
  const showMahmudDoorway =
    localSec >= SEG15_START - 0.5 && localSec <= SEG15_END + 0.6;
  const mahmudSlide = showMahmudDoorway
    ? localSec < SEG15_START + 2.0
      ? interpolate(localSec, [SEG15_START - 0.5, SEG15_START + 1.5], [795, 760], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : localSec > SEG15_END - 2.2
        ? interpolate(localSec, [SEG15_END - 2.2, SEG15_END + 0.4], [760, 805], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 760
    : 805;
  const mahmudOpacity = showMahmudDoorway
    ? Math.min(
        interpolate(localSec, [SEG15_START - 0.4, SEG15_START + 0.6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        interpolate(localSec, [SEG15_END - 0.6, SEG15_END + 0.5], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      )
    : 0;
  const mahmudFollow = computeFollowThrough(frame, MAHMUD_FACEPALM_FRAME, FPS, {
    amplitude: 9,
  });

  // Ominous vignette pulse on Seg 17 mid-roll re-hook
  const vignetteStrength =
    localSec >= SEG17_START
      ? interpolate(
          localSec,
          [SEG17_START, SEG17_START + 9.0],
          [0.2, 0.54],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0.18;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0ea5e9" }}>
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <CourtyardVerandaBackdrop timeOfDay="day" />

          <AmbientWithZoom scatterAtFrames={[SEG10_FRAME, SEG14_FRAME]} />

          {/* Mahmud peeking in doorway (x=760, veranda plinth y=665) in Seg 15 */}
          {showMahmudDoorway && (
            <g opacity={mahmudOpacity}>
              <Mahmud
                x={mahmudSlide}
                y={665}
                scale={0.94}
                facing="right"
                pose="threeQuarter"
                gesture="rubbingForehead"
                expression="embarrassed"
                mouthOpen={0}
                sweatDrop={true}
                headTilt={14}
                bodyLean={4}
                lookX={2}
                followThroughLag={mahmudFollow}
              />
            </g>
          )}

          {/* Placed Naru Bowl on veranda plinth once Rupa puts it down */}
          {bowlOnVeranda && (
            <g transform="translate(658, 665)">
              <ellipse cx={0} cy={1} rx={20} ry={4} fill="rgba(2,6,23,0.25)" />
              <path
                d="M -18 -14 Q 0 2 18 -14 Z"
                fill="#e2e8f0"
                stroke="#0f172a"
                strokeWidth={2.6}
              />
              <circle cx={-6} cy={-15} r={5} fill="#78350f" stroke="#0f172a" strokeWidth={1.6} />
              <circle cx={5} cy={-15} r={5} fill="#78350f" stroke="#0f172a" strokeWidth={1.6} />
              <circle cx={0} cy={-21} r={5} fill="#92400e" stroke="#0f172a" strokeWidth={1.6} />
            </g>
          )}

          {/* Amena seated naturally on shitalpati left (y=695, seatHeight=30 -> hips at 665) */}
          <Amena
            x={475}
            y={695}
            seatHeight={30}
            facing="right"
            pose="seated"
            gesture={amenaGesture}
            expression={amenaExpression}
            mouthOpen={amenaMouth}
            headTilt={localSec >= SEG10_START ? 5 : 2}
            bodyLean={localSec >= SEG14_START ? 2 : 0}
            lookX={2}
          />

          {/* Rupa emerging from doorway and motor-mouthing */}
          {rupaVisible && (
            <Rupa
              x={rupaX}
              y={695}
              facing="right"
              pose={isRupaWalkingIn ? "sideWalk" : "threeQuarter"}
              walkPhase={rupaWalkPhase}
              costume="loud"
              gesture={rupaGesture}
              expression={rupaExpression}
              mouthOpen={rupaMouth}
              headTilt={localSec >= SEG14_START ? -5 : 2}
              bodyLean={localSec >= SEG12_START && localSec < SEG15_START ? 5 : 1}
              lookX={2}
              squashX={rupaPunchSquash.scaleX}
              squashY={rupaPunchSquash.scaleY}
              followThroughLag={rupaFollow}
            />
          )}

          {/* Jorina seated on shitalpati right, then standing and walking cleanly off-screen right */}
          {jorinaOpacity > 0.01 && (
            <g opacity={jorinaOpacity}>
              <Jorina
                x={jorinaX}
                y={695}
                seatHeight={30}
                flipX={!jorinaWalkingOut}
                pose={
                  jorinaWalkingOut
                    ? "sideWalk"
                    : jorinaStanding
                      ? "threeQuarter"
                      : "seated"
                }
                walkPhase={jorinaWalkPhase}
                gesture={jorinaGesture}
                expression={jorinaExpression}
                mouthOpen={jorinaMouth}
                headTilt={localSec >= SEG14_START ? -6 : 0}
                bodyLean={jorinaWalkingOut ? 3 : -2}
                lookX={jorinaWalkingOut ? 2 : -2}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      <DustMotes count={14} color="#fef3c7" />
      <CinematicVignette strength={vignetteStrength} />

      {/* Warm flashback arrival pulse at opening of Scene 2 */}
      <FlashbackTransition
        startFrame={0}
        durationFrames={18}
        direction="toPast"
      />
    </AbsoluteFill>
  );
};
