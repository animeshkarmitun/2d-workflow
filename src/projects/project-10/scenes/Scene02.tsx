import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  PROJECT10_AMBIENT_MAP,
  VillageBrickHomeBackdrop,
} from "../components/Backdrops";
import {
  MatiurCharacter,
  ShimulCharacter,
  SufiyaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  CrackedPhoneProp,
  HandheldPhoneFrame,
  RedMotorbikeProp,
  TeacupProp,
  WinnowingKulaProp,
} from "../components/StoryProps";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const s2Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s2Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s2Start).toFixed(3)),
  ...extra,
});

const BIRDS_SCATTER_FRAME = Math.round((129.9 - SCENE_TIMES.s2Start) * FPS);
const PILLAR_KICK_SEC = Number((139.0 - SCENE_TIMES.s2Start).toFixed(2));
const PILLAR_KICK_FRAME = Math.round(PILLAR_KICK_SEC * FPS);
const PHONE_THROW_START_SEC = 73.7;
const PHONE_THROW_END_SEC = 74.9;
const PHONE_THROW_FRAME = Math.round(73.9 * FPS);

const SCENE2_SHOTS: CameraShot[] = [
  s2Shot("S31", { fromZoom: 1.0, toZoom: 1.08, focusX: 880, focusY: 480 }),
  s2Shot("S32", { fromZoom: 1.48, toZoom: 1.56, focusX: 680, focusY: 465 }),
  s2Shot("S33", { fromZoom: 1.5, toZoom: 1.58, focusX: 820, focusY: 470 }),
  s2Shot("S34", {
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 340,
    focusY: 495,
    handheldIntensity: 1.2,
  }),
  s2Shot("S35", { fromZoom: 1.15, toZoom: 1.25, focusX: 1180, focusY: 475 }),
  s2Shot("S36", {
    fromZoom: 1.62,
    toZoom: 1.72,
    focusX: 1160,
    focusY: 475,
    shakeEvents: [
      { startFrame: PILLAR_KICK_FRAME, durationFrames: 10, intensity: 11 },
    ],
  }),
  s2Shot("S37", { fromZoom: 1.76, toZoom: 1.86, focusX: 705, focusY: 440 }),
  s2Shot("S38", { fromZoom: 1.48, toZoom: 1.56, focusX: 600, focusY: 465 }),
  s2Shot("S39", { fromZoom: 1.82, toZoom: 1.9, focusX: 705, focusY: 440 }),
  s2Shot("S40", { fromZoom: 1.52, toZoom: 1.62, focusX: 460, focusY: 465 }),
  s2Shot("S41", { fromZoom: 1.85, toZoom: 1.92, focusX: 440, focusY: 450 }),
  s2Shot("S42", { fromZoom: 1.48, toZoom: 1.56, focusX: 590, focusY: 465 }),
  s2Shot("S43", { fromZoom: 1.78, toZoom: 1.88, focusX: 445, focusY: 450 }),
  s2Shot("S44", { fromZoom: 1.76, toZoom: 1.86, focusX: 1080, focusY: 445 }),
  s2Shot("S45", { fromZoom: 1.48, toZoom: 1.58, focusX: 920, focusY: 470 }),
  s2Shot("S46", { fromZoom: 1.86, toZoom: 1.95, focusX: 1080, focusY: 440 }),
  s2Shot("S47", { fromZoom: 1.52, toZoom: 1.6, focusX: 900, focusY: 465 }),
  s2Shot("S48", { fromZoom: 1.68, toZoom: 1.78, focusX: 1160, focusY: 465 }),
  s2Shot("S49", { fromZoom: 1.56, toZoom: 1.68, focusX: 1250, focusY: 495 }),
  s2Shot("S50", { fromZoom: 1.82, toZoom: 1.92, focusX: 1080, focusY: 442 }),
  s2Shot("S51", { fromZoom: 1.48, toZoom: 1.56, focusX: 920, focusY: 465 }),
  s2Shot("S52", { fromZoom: 1.78, toZoom: 1.88, focusX: 705, focusY: 442 }),
  s2Shot("S53", { fromZoom: 1.68, toZoom: 1.8, focusX: 1290, focusY: 485 }),
  s2Shot("S54", { fromZoom: 1.8, toZoom: 1.9, focusX: 1320, focusY: 470 }),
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

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s2Start + localSec;
  const currentZoom = getActiveZoom(SCENE2_SHOTS, localSec);

  const matiurMouth = getCharacterMouth("matiur", globalSec);
  const sufiyaMouth = getCharacterMouth("sufiya", globalSec);
  const shimulMouth = getCharacterMouth("shimul", globalSec);

  // Motorbike passes across background dirt road during seg 14 (13.5..18.5s)
  const bikeActive = localSec >= 13.4 && localSec <= 18.8;
  const bikeX = interpolate(localSec, [13.4, 18.8], [-160, 2080], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Shimul pillar kick choreography (walk 18.2..21.2s, kick beat 21.6..23.2s)
  const isWalkToPillar = localSec >= 18.2 && localSec < 21.2;
  const isKickBeat = localSec >= 21.2 && localSec < 23.8;
  const isKickPhase = isWalkToPillar || isKickBeat;
  const shimulKickX = interpolate(
    localSec,
    [18.2, 21.2, 22.3, PILLAR_KICK_SEC, 23.8, 24.8],
    [1080, 1146, 1142, 1148, 1138, 1080],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const kickWalkPhase = isWalkToPillar
    ? localSec * 6.0
    : localSec >= 21.6 && localSec <= 23.2
      ? interpolate(
          localSec,
          [21.6, 22.3, PILLAR_KICK_SEC, 23.2],
          [0.35, 0.78, -Math.PI / 2, 0.0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;
  const kickAntic = computeAnticipation(frame, PILLAR_KICK_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.16,
  });
  const kickSquash = computeSquashStretch(frame, PILLAR_KICK_FRAME, FPS, 0.16);
  const kickFollow = computeFollowThrough(frame, PILLAR_KICK_FRAME, FPS, {
    amplitude: 6,
  });

  // Phone arc throw onto takhtoposh in seg 20 (73.7..74.9s)
  const phoneThrown = localSec >= PHONE_THROW_START_SEC;
  const phoneThrowT = interpolate(
    localSec,
    [PHONE_THROW_START_SEC, PHONE_THROW_END_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const phonePos = computeArcPosition(
    phoneThrowT,
    { x: 1090, y: 535 },
    { x: 1380, y: 604 },
    96
  );
  const phoneRot =
    localSec < PHONE_THROW_END_SEC
      ? interpolate(phoneThrowT, [0, 1], [-18, 265])
      : 78;

  // Ringing phase (seg 23, 86.5..94.49s)
  const isRingingPhase = localSec >= 86.4;
  const ringPulse = 0.7 + Math.sin(frame * 0.45) * 0.3;

  const matiurY = groundYFor("matiur", 668);
  const sufiyaY = groundYFor("sufiya", 695);
  const shimulY = groundYFor("shimul", 668);

  const matiurFacingLeft = localSec >= 24.0 && localSec < 55.0;
  const sufiyaSpeaking = localSec >= 37.2 && localSec < 54.8;
  const shimulSpeaking =
    (localSec >= 55.0 && localSec < 73.2) ||
    (localSec >= 76.5 && localSec < 83.0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#bae6fd" }}>
      <CameraShotRig shots={SCENE2_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            {/* Clips the background motorbike behind the main brick house walls */}
            <clipPath id="p10-s2-road-clip">
              <rect x={-300} y={400} width={745} height={320} />
              <rect x={1590} y={400} width={720} height={320} />
            </clipPath>
          </defs>

          <VillageBrickHomeBackdrop timeOfDay="morning" />

          {/* Background Motorbike speeding down the dirt road behind the house */}
          {bikeActive && (
            <g clipPath="url(#p10-s2-road-clip)">
              <RedMotorbikeProp
                x={bikeX}
                y={656}
                scale={0.74}
                speed={28}
                exhaustPuffs={true}
              />
            </g>
          )}

          {/* Morning clouds, birds (startled when bike revs), and leaves */}
          <AmbientSceneLayer
            {...PROJECT10_AMBIENT_MAP.scene2}
            scatterAtFrames={[BIRDS_SCATTER_FRAME]}
            cameraZoom={currentZoom}
            fps={FPS}
          />

          {/* Sufiya in sunlit courtyard with kula */}
          <SufiyaCharacter
            x={440}
            y={sufiyaY}
            lookX={3}
            expression={
              localSec < 24.0
                ? "gentle"
                : sufiyaSpeaking
                  ? "sad"
                  : localSec >= 55.0
                    ? "ashamed"
                    : "sad"
            }
            gesture={sufiyaSpeaking ? "plead" : "idle"}
            bodyLean={sufiyaSpeaking ? 3 : 0}
            headTilt={sufiyaSpeaking ? 6 : 2}
            mouthOpen={sufiyaMouth}
          />
          {!sufiyaSpeaking ? (
            <WinnowingKulaProp
              x={486}
              y={598}
              rot={-10 + Math.sin(frame * 0.22) * 5}
              withRice={true}
            />
          ) : (
            <WinnowingKulaProp
              x={510}
              y={686}
              rot={-58}
              scale={0.95}
              withRice={true}
            />
          )}

          {/* Matiur on verandah near aram-kedara */}
          <MatiurCharacter
            x={705}
            y={matiurY}
            flip={matiurFacingLeft}
            lookX={matiurFacingLeft ? -3 : 3}
            expression={
              localSec < 14.0
                ? "gentle"
                : localSec >= 24.0 && localSec < 37.5
                  ? "angry"
                  : localSec >= 76.5 && localSec < 83.0
                    ? "shocked"
                    : localSec >= 82.8
                      ? "gentle"
                      : "sad"
            }
            gesture={
              localSec >= 24.3 && localSec < 37.2
                ? "waveOff"
                : localSec >= 82.8 && localSec < 87.0
                  ? "handOnHeart"
                  : "idle"
            }
            bodyLean={
              localSec >= 24.3 && localSec < 37.2
                ? 4
                : localSec >= 82.8
                  ? 2
                  : 0
            }
            mouthOpen={matiurMouth}
          />
          {localSec < 24.0 ? (
            <TeacupProp x={744} y={562} scale={0.94} steaming={true} />
          ) : (
            <TeacupProp x={662} y={588} scale={0.9} steaming={true} />
          )}

          {/* Shimul on verandah (pillar kick, rant, phone throw, call grab) */}
          <ShimulCharacter
            x={isKickPhase ? shimulKickX : isRingingPhase ? 1165 : 1080}
            y={shimulY}
            variant="casual"
            flip={!isKickPhase && !isRingingPhase}
            pose={
              isWalkToPillar || (localSec >= 21.6 && localSec <= 23.2)
                ? "sideWalk"
                : "front"
            }
            lookX={isKickPhase || isRingingPhase ? 3 : -3}
            expression={
              localSec >= 82.8 && localSec < 86.5
                ? "sad"
                : "angry"
            }
            gesture={
              isKickPhase
                ? localSec >= PILLAR_KICK_SEC && localSec < PILLAR_KICK_SEC + 0.6
                  ? "armsOutPanic"
                  : "idle"
                : shimulSpeaking
                  ? localSec < 63.5
                    ? "armsOutPanic"
                    : "waveOff"
                  : isRingingPhase
                    ? "comfortReach"
                    : "idle"
            }
            bodyLean={
              isKickPhase
                ? kickAntic.offset * 10
                : shimulSpeaking
                  ? -5
                  : isRingingPhase
                    ? 6
                    : 2
            }
            headTilt={isKickPhase ? kickFollow : 0}
            squashX={
              isKickPhase ? kickAntic.squashX * kickSquash.scaleX : 1
            }
            squashY={
              isKickPhase ? kickAntic.squashY * kickSquash.scaleY : 1
            }
            walkPhase={isKickPhase ? kickWalkPhase : 0}
            mouthOpen={shimulMouth}
          />

          {/* CrackedPhoneProp thrown onto takhtoposh in seg 20 */}
          {phoneThrown && !isRingingPhase && (
            <CrackedPhoneProp
              x={phonePos.x}
              y={phonePos.y}
              rot={phoneRot}
              scale={1.15}
              screenOn={true}
              showShadow={localSec >= PHONE_THROW_END_SEC}
            />
          )}
        </svg>

        {/* Speed lines on motorbike roar, pillar kick, and phone throw */}
        <SpeedLines
          startFrame={Math.round(14.0 * FPS)}
          durationFrames={14}
          direction="right"
          color="#fef08a"
          opacity={0.52}
        />
        <SpeedLines
          startFrame={PILLAR_KICK_FRAME}
          durationFrames={5}
          direction="right"
          color="#f8fafc"
          opacity={0.72}
        />
        <SpeedLines
          startFrame={PHONE_THROW_FRAME}
          durationFrames={5}
          direction="right"
          color="#f8fafc"
          opacity={0.65}
        />

        {/* Incoming Video Call Ringing HandheldPhoneFrame in seg 23 */}
        {isRingingPhase && (
          <HandheldPhoneFrame
            x={1430}
            y={475}
            width={285}
            height={480}
            ringing={localSec < 91.5}
            callingLabel="সুমন"
            isLive={localSec >= 91.5}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                background:
                  "linear-gradient(160deg, #0f172a 0%, #1e293b 65%, #0f766e 100%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "#f8fafc",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: "50%",
                  backgroundColor: "#0f766e",
                  border: "4px solid #fef08a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 40,
                  fontWeight: 700,
                }}
              >
                সু
              </div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>সুমন ভাই</div>
              <div
                style={{
                  fontSize: 18,
                  color: "#7dd3fc",
                  opacity: ringPulse,
                }}
              >
                {localSec >= 91.5
                  ? "লাউডস্পিকার অন হচ্ছে..."
                  : "ইনকামিং ভিডিও কল..."}
              </div>
            </div>
          </HandheldPhoneFrame>
        )}
      </CameraShotRig>

      <CinematicVignette strength={0.14} />
    </AbsoluteFill>
  );
};
