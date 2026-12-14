import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  CircuitHouseBackdrop,
  PROJECT11_AMBIENT_MAP,
} from "../components/Backdrops";
import {
  RabeyaCharacter,
  SumiCharacter,
  TanvirCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const s5Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s5Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s5Start).toFixed(3)),
  ...extra,
});

const TANVIR_KNEEL_SEC = 473.5 - SCENE_TIMES.s5Start; // ~40.66s
const TANVIR_KNEEL_FRAME = Math.round(TANVIR_KNEEL_SEC * FPS);
const TANVIR_STAND_SEC = 524.73 - SCENE_TIMES.s5Start; // ~91.89s
const TANVIR_STAND_FRAME = Math.round(TANVIR_STAND_SEC * FPS);
const HAND_HOLD_SEC = 459.41 - SCENE_TIMES.s5Start; // ~26.57s
const HAND_HOLD_FRAME = Math.round(HAND_HOLD_SEC * FPS);
const STROKE_HEAD_SEC = 506.49 - SCENE_TIMES.s5Start; // ~73.65s
const STROKE_HEAD_FRAME = Math.round(STROKE_HEAD_SEC * FPS);
const STOP_HAND_SEC = 532.71 - SCENE_TIMES.s5Start; // ~99.87s
const STOP_HAND_FRAME = Math.round(STOP_HAND_SEC * FPS);

const SCENE5_SHOTS: CameraShot[] = [
  // seg 47 (433.19-442.63s): Guestroom establishing & bedside setup
  s5Shot("S102", { fromZoom: 1.0, toZoom: 1.08, focusX: 1020, focusY: 485 }),
  s5Shot("S103", { fromZoom: 1.45, toZoom: 1.54, focusX: 1060, focusY: 475 }),
  // seg 48 (443.03-452.55s): Tanvir & Sumi attending, Rabeya wakes
  s5Shot("S104", { fromZoom: 1.46, toZoom: 1.56, focusX: 1045, focusY: 470 }),
  s5Shot("S105", { fromZoom: 1.85, toZoom: 1.98, focusX: 1020, focusY: 425 }),
  // seg 49 (452.95-459.11s): Sumi reassuring Rabeya
  s5Shot("S106", { fromZoom: 1.82, toZoom: 1.92, focusX: 1240, focusY: 440 }),
  s5Shot("S107", { fromZoom: 1.50, toZoom: 1.58, focusX: 1120, focusY: 465 }),
  // seg 50 (459.41-465.17s): Sumi lifts Rabeya's hand in both hands
  s5Shot("S108", { fromZoom: 1.72, toZoom: 1.84, focusX: 1093, focusY: 485 }),
  s5Shot("S109", { fromZoom: 1.84, toZoom: 1.94, focusX: 1166, focusY: 435 }),
  // seg 51 (465.57-472.29s): Rabeya asks who they are
  s5Shot("S110", { fromZoom: 1.88, toZoom: 2.02, focusX: 1020, focusY: 435 }),
  s5Shot("S111", { fromZoom: 1.72, toZoom: 1.82, focusX: 1093, focusY: 475 }),
  // seg 52 (472.59-477.79s): Tanvir kneels at the foot of the bed
  s5Shot("S112", { fromZoom: 1.62, toZoom: 1.72, focusX: 945, focusY: 490 }),
  s5Shot("S113", { fromZoom: 1.74, toZoom: 1.84, focusX: 890, focusY: 475 }),
  // seg 53 (478.09-490.09s): Tanvir tells the Class 8 gold bangles story
  s5Shot("S114", { fromZoom: 1.85, toZoom: 1.96, focusX: 890, focusY: 470 }),
  s5Shot("S115", { fromZoom: 1.88, toZoom: 1.98, focusX: 1020, focusY: 435 }),
  s5Shot("S116", { fromZoom: 1.62, toZoom: 1.74, focusX: 955, focusY: 480 }),
  // seg 54 (490.49-506.09s): Sumi tells the 3-mile typhoid notes story
  s5Shot("S117", { fromZoom: 1.86, toZoom: 1.98, focusX: 1200, focusY: 435 }),
  s5Shot("S118", { fromZoom: 1.46, toZoom: 1.56, focusX: 1045, focusY: 475 }),
  s5Shot("S119", { fromZoom: 1.90, toZoom: 2.04, focusX: 1020, focusY: 435 }),
  // seg 55 (506.49-514.17s): Rabeya strokes kneeling Tanvir's head
  s5Shot("S120", { fromZoom: 1.74, toZoom: 1.88, focusX: 945, focusY: 460 }),
  s5Shot("S121", { fromZoom: 1.88, toZoom: 1.98, focusX: 1005, focusY: 418 }),
  // seg 56 (514.57-524.33s): Rabeya speaks affectionately to both students
  s5Shot("S122", { fromZoom: 1.72, toZoom: 1.82, focusX: 950, focusY: 460 }),
  s5Shot("S123", { fromZoom: 1.45, toZoom: 1.56, focusX: 1045, focusY: 470 }),
  // seg 57 (524.73-532.41s): Tanvir stands up angrily to arrest Arif
  s5Shot("S124", {
    fromZoom: 1.64,
    toZoom: 1.78,
    focusX: 870,
    focusY: 455,
    handheldIntensity: 0.9,
  }),
  s5Shot("S125", {
    fromZoom: 1.88,
    toZoom: 2.00,
    focusX: 870,
    focusY: 430,
    handheldIntensity: 1.0,
  }),
  // seg 58 (532.71-540.71s): Rabeya grips Tanvir's hand firmly to stop him
  s5Shot("S126", { fromZoom: 1.78, toZoom: 1.90, focusX: 945, focusY: 485 }),
  s5Shot("S127", { fromZoom: 1.86, toZoom: 1.96, focusX: 1020, focusY: 435 }),
  // seg 59 (541.01-552.37s): Rabeya refuses revenge; Tanvir softens
  s5Shot("S128", { fromZoom: 1.86, toZoom: 1.96, focusX: 1020, focusY: 435 }),
  s5Shot("S129", { fromZoom: 1.78, toZoom: 1.88, focusX: 870, focusY: 440 }),
  s5Shot("S130", { fromZoom: 1.46, toZoom: 1.10, focusX: 1030, focusY: 475 }),
];

function getActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const dur = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / dur));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s5Start + localSec;
  const currentZoom = getActiveZoom(SCENE5_SHOTS, localSec);

  const rabeyaMouth = getCharacterMouth("rabeya", globalSec);
  const sumiMouth = getCharacterMouth("sumi", globalSec);
  const tanvirMouth = getCharacterMouth("tanvir", globalSec);

  // Mutually exclusive phases across Scene 5
  const isWakingPhase = globalSec < 459.26;
  const isHoldHandsPhase = globalSec >= 459.26 && globalSec < 472.44;
  const isKneelConfessPhase = globalSec >= 472.44 && globalSec < 506.29;
  const isStrokeHeadPhase = globalSec >= 506.29 && globalSec < 524.53;
  const isStopArrestPhase = globalSec >= 524.53;

  // Motion springs for physical beats
  const holdHandSq = computeSquashStretch(frame, HAND_HOLD_FRAME, FPS, 0.08);
  const kneelAntic = computeAnticipation(frame, TANVIR_KNEEL_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.12,
  });
  const kneelSq = computeSquashStretch(frame, TANVIR_KNEEL_FRAME + 6, FPS, 0.14);
  const kneelFollow = computeFollowThrough(frame, TANVIR_KNEEL_FRAME + 4, FPS, {
    amplitude: 5,
  });
  const standAntic = computeAnticipation(frame, TANVIR_STAND_FRAME, FPS, {
    windupFrames: 6,
    windupAmount: 1,
    squashAmount: 0.12,
  });
  const standSq = computeSquashStretch(frame, TANVIR_STAND_FRAME + 5, FPS, 0.13);
  const strokeFollow = computeFollowThrough(frame, STROKE_HEAD_FRAME + 3, FPS, {
    amplitude: 4,
  });
  const stopHandSq = computeSquashStretch(frame, STOP_HAND_FRAME, FPS, 0.1);

  const rabeyaBedRestY = groundYFor("rabeya", 665);
  const rabeyaFloorY = groundYFor("rabeya", 695);
  const sumiFloorY = groundYFor("sumi", 695);
  const tanvirFloorY = groundYFor("tanvir", 695);

  const sumiApproachX = interpolate(globalSec, [459.26, 460.4], [1265, 1166], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sumiBackX = interpolate(globalSec, [472.44, 473.6], [1166, 1200], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rabeyaWakingEyesOpen = globalSec >= 447.8;

  return (
    <AbsoluteFill style={{ backgroundColor: "#fef3c7", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE5_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <CircuitHouseBackdrop />

          <AmbientSceneLayer
            {...PROJECT11_AMBIENT_MAP.scene5}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Phase 1 (seg 47-49): Rabeya waking in guest bed, Tanvir & Sumi bedside */}
          {isWakingPhase && (
            <g>
              <TanvirCharacter
                x={815}
                y={tanvirFloorY}
                variant="magistrate"
                lookX={3}
                expression={globalSec < 448.0 ? "sad" : "gentle"}
                gesture="handOnHeart"
                bodyLean={3}
                headTilt={3}
                mouthOpen={tanvirMouth}
              />

              <RabeyaCharacter
                x={1020}
                y={rabeyaBedRestY}
                variant="dignified"
                lookX={rabeyaWakingEyesOpen ? 3 : 0}
                lookY={rabeyaWakingEyesOpen ? 0 : 3}
                expression={rabeyaWakingEyesOpen ? "sad" : "sick"}
                gesture={globalSec >= 451.0 ? "idle" : "handOnHeart"}
                headTilt={rabeyaWakingEyesOpen ? 2 : 7}
                bodyLean={-3}
                showShadow={false}
                mouthOpen={rabeyaMouth}
              />

              {/* Crisp folded white sheet & teal blanket tucked over Rabeya's lap in bed */}
              <g>
                <path
                  d="M 946 575 L 1126 575 L 1134 622 L 946 622 Z"
                  fill="#0d9488"
                  stroke="#0f172a"
                  strokeWidth={3.6}
                  strokeLinejoin="round"
                />
                <path
                  d="M 946 575 Q 1036 584 1126 575 L 1126 590 Q 1036 598 946 590 Z"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth={3}
                />
              </g>

              <SumiCharacter
                x={1245}
                y={sumiFloorY}
                isDoctorCoat={true}
                lookX={-3}
                expression="gentle"
                gesture={globalSec >= 452.95 ? "comfortReach" : "handOnHeart"}
                bodyLean={-4}
                headTilt={-3}
                mouthOpen={sumiMouth}
              />
            </g>
          )}

          {/* Phase 2 (seg 50-51): PHYSICAL CONTACT #1 — Sumi holds Rabeya's hands (~146px apart) */}
          {isHoldHandsPhase && (
            <g>
              <TanvirCharacter
                x={815}
                y={tanvirFloorY}
                variant="magistrate"
                lookX={3}
                expression="gentle"
                gesture="handOnHeart"
                bodyLean={4}
                headTilt={4}
                mouthOpen={tanvirMouth}
              />

              <RabeyaCharacter
                x={1020}
                y={rabeyaFloorY}
                variant="dignified"
                lookX={3}
                expression={globalSec >= 465.5 ? "sad" : "relieved"}
                gesture="holdHandRight"
                headTilt={2}
                bodyLean={3}
                squashX={holdHandSq.scaleX}
                squashY={holdHandSq.scaleY}
                mouthOpen={rabeyaMouth}
              />

              <SumiCharacter
                x={sumiApproachX}
                y={sumiFloorY}
                isDoctorCoat={true}
                lookX={-3}
                expression="gentle"
                gesture="holdHandLeft"
                tears={true}
                headTilt={-3}
                bodyLean={-4}
                squashX={holdHandSq.scaleX}
                squashY={holdHandSq.scaleY}
                mouthOpen={sumiMouth}
              />
            </g>
          )}

          {/* Phase 3 (seg 52-54): Tanvir kneels, Class 8 bangles & 3-mile typhoid notes */}
          {isKneelConfessPhase && (
            <g>
              <TanvirCharacter
                x={890}
                y={tanvirFloorY}
                variant="magistrate"
                pose={localSec < TANVIR_KNEEL_SEC ? "front" : "kneel"}
                lookX={3}
                expression={globalSec >= 478.0 ? "crying" : "sad"}
                gesture={
                  localSec < TANVIR_KNEEL_SEC
                    ? "idle"
                    : globalSec < 484.5
                      ? "plead"
                      : "handOnHeart"
                }
                tears={globalSec >= 478.0}
                headTilt={8}
                bodyLean={4}
                squashX={
                  localSec < TANVIR_KNEEL_SEC + 0.3
                    ? kneelAntic.squashX
                    : kneelSq.scaleX
                }
                squashY={
                  localSec < TANVIR_KNEEL_SEC + 0.3
                    ? kneelAntic.squashY
                    : kneelSq.scaleY
                }
                followThroughLag={kneelFollow}
                mouthOpen={tanvirMouth}
              />

              <RabeyaCharacter
                x={1020}
                y={rabeyaFloorY}
                variant="dignified"
                lookX={globalSec >= 490.5 && globalSec < 501.0 ? 3 : -3}
                expression={globalSec >= 498.0 ? "crying" : "shocked"}
                gesture={globalSec >= 495.0 ? "handOnHeart" : "idle"}
                tears={globalSec >= 498.0}
                headTilt={globalSec >= 498.0 ? 4 : -2}
                bodyLean={-3}
                mouthOpen={rabeyaMouth}
              />

              <SumiCharacter
                x={sumiBackX}
                y={sumiFloorY}
                isDoctorCoat={true}
                lookX={-3}
                expression={globalSec >= 490.5 ? "crying" : "gentle"}
                gesture={
                  globalSec >= 490.5 && globalSec < 500.5
                    ? "handOnHeart"
                    : globalSec >= 500.5
                      ? "plead"
                      : "idle"
                }
                tears={globalSec >= 491.0}
                headTilt={-4}
                bodyLean={-5}
                mouthOpen={sumiMouth}
              />
            </g>
          )}

          {/* Phase 4 (seg 55-56): PHYSICAL CONTACT #2 — Rabeya strokes kneeling Tanvir's head (~115px apart) */}
          {isStrokeHeadPhase && (
            <g>
              <TanvirCharacter
                x={890}
                y={tanvirFloorY}
                variant="magistrate"
                pose="kneel"
                lookX={3}
                expression="crying"
                gesture="handOnHeart"
                tears={true}
                headTilt={6}
                bodyLean={5}
                mouthOpen={tanvirMouth}
              />

              <RabeyaCharacter
                x={1005}
                y={groundYFor("rabeya", 665)}
                variant="dignified"
                lookX={-3}
                expression={globalSec >= 514.5 ? "relieved" : "crying"}
                gesture="reachLeft"
                tears={true}
                headTilt={4}
                bodyLean={-5}
                followThroughLag={strokeFollow}
                mouthOpen={rabeyaMouth}
              />

              <SumiCharacter
                x={1200}
                y={sumiFloorY}
                isDoctorCoat={true}
                lookX={-3}
                expression="relieved"
                gesture="plead"
                tears={true}
                headTilt={-3}
                bodyLean={-3}
                mouthOpen={sumiMouth}
              />
            </g>
          )}

          {/* Phase 5 (seg 57-59): Tanvir threatens arrest; PHYSICAL CONTACT #3 — Rabeya grips his hand firmly (~150px apart) */}
          {isStopArrestPhase && (
            <g>
              <TanvirCharacter
                x={870}
                y={tanvirFloorY}
                variant="magistrate"
                pose="front"
                lookX={3}
                expression={
                  globalSec < 532.7
                    ? "angry"
                    : globalSec < 544.8
                      ? "sad"
                      : "relieved"
                }
                gesture={
                  globalSec < 532.7
                    ? "waveOff"
                    : globalSec < 550.0
                      ? "holdHandRight"
                      : "handOnHeart"
                }
                headTilt={globalSec < 532.7 ? -2 : 4}
                bodyLean={globalSec < 532.7 ? 5 : 3}
                squashX={
                  globalSec < 525.4
                    ? standAntic.squashX
                    : globalSec < 527.0
                      ? standSq.scaleX
                      : stopHandSq.scaleX
                }
                squashY={
                  globalSec < 525.4
                    ? standAntic.squashY
                    : globalSec < 527.0
                      ? standSq.scaleY
                      : stopHandSq.scaleY
                }
                mouthOpen={tanvirMouth}
              />

              <RabeyaCharacter
                x={1020}
                y={rabeyaFloorY}
                variant="dignified"
                lookX={-3}
                expression={globalSec < 532.7 ? "shocked" : "gentle"}
                gesture={
                  globalSec < 532.7
                    ? "handOnHeart"
                    : globalSec < 550.0
                      ? "holdHandLeft"
                      : "plead"
                }
                headTilt={globalSec >= 532.7 ? -3 : 0}
                bodyLean={-4}
                squashX={globalSec >= 532.7 ? stopHandSq.scaleX : 1}
                squashY={globalSec >= 532.7 ? stopHandSq.scaleY : 1}
                mouthOpen={rabeyaMouth}
              />

              <SumiCharacter
                x={1210}
                y={sumiFloorY}
                isDoctorCoat={true}
                lookX={-3}
                expression={globalSec < 544.5 ? "sad" : "relieved"}
                gesture="handOnHeart"
                headTilt={-2}
                bodyLean={-3}
                mouthOpen={sumiMouth}
              />
            </g>
          )}
        </svg>

        <DustMotes count={22} color="#fef3c7" />
        <DramaticSpotlight
          xPct={52}
          yPct={44}
          color="rgba(254, 243, 199, 0.16)"
          darkness={0.22}
        />
      </CameraShotRig>

      <CinematicVignette strength={0.2} />
    </AbsoluteFill>
  );
};
