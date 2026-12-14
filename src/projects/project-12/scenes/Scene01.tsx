import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
} from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AirmailEnvelopeProp,
  BiscuitDropProp,
  PROJECT12_AMBIENT_MAP,
  PROJECT12_COORDINATES,
  TeaCupProp,
  TeaStallBackdrop,
} from "../components/Backdrops";
import {
  DokandarCharacter,
  KaderCharacter,
  MotiCharacter,
  TekkaCharacter,
  VillagerCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  STORY_SUBTITLE,
  STORY_TITLE,
  getCharacterMouth,
  seg,
} from "../storyData";

const FONT_STACK =
  '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif';

const s1Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s1Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s1Start).toFixed(3)),
  ...extra,
});

// Key SFX local timings (s1Start = 0)
const TEA_CLINK_SEC = Number((seg(1).startSec - 0.3 - SCENE_TIMES.s1Start).toFixed(3));
const BENCH_SLAP_SEC = Number((seg(7).startSec + 0.1 - SCENE_TIMES.s1Start).toFixed(3));
const BENCH_SLAP_FRAME = Math.round(BENCH_SLAP_SEC * FPS);
const COMIC_DRUM_SEC = Number((seg(8).endSec - 0.2 - SCENE_TIMES.s1Start).toFixed(3));
const COMIC_DRUM_FRAME = Math.round(COMIC_DRUM_SEC * FPS);
const CUP_SPLASH_SEC = Number((seg(10).startSec + 1.8 - SCENE_TIMES.s1Start).toFixed(3));
const CUP_SPLASH_FRAME = Math.round(CUP_SPLASH_SEC * FPS);

// Stage coordinates (all at or above groundY = 695, clear of y=780 subtitles)
const MOKBUL_X = 515;
const MOTI_STOP_X = 945;
const ENVELOPE_BENCH_X = 1070;
const ENVELOPE_BENCH_Y = 625;
const TEKKA_X = 1155;
const TEACUP_RIGHT_X = 1245;
const TEACUP_RIGHT_Y = 618;
const KADER_X = 1335;

const SCENE1_SHOTS: CameraShot[] = [
  // Seg 0 (0..12.255s): Morning Chawk Bazaar establishing shots + title card
  s1Shot("S001", { fromZoom: 1.0, toZoom: 1.08, focusX: 960, focusY: 470 }),
  s1Shot("S002", { fromZoom: 1.24, toZoom: 1.34, focusX: 660, focusY: 475 }),
  s1Shot("S003", { fromZoom: 1.46, toZoom: 1.56, focusX: 1240, focusY: 475 }),

  // Seg 1 (12.255..17.86s): Mokbul serving dudh-cha & malai-cha
  s1Shot("S004", { fromZoom: 1.76, toZoom: 1.88, focusX: MOKBUL_X, focusY: 455 }),
  s1Shot("S005", { fromZoom: 1.48, toZoom: 1.58, focusX: 1235, focusY: 475 }),

  // Seg 2 (17.86..24.8s): Tekka sipping tea, noticing crowd chatter
  s1Shot("S006", { fromZoom: 1.86, toZoom: 1.96, focusX: TEKKA_X, focusY: 458 }),
  s1Shot("S007", { fromZoom: 1.24, toZoom: 1.34, focusX: 1320, focusY: 475 }),

  // Seg 3 (24.8..33.26s): Kader explains Moti Sordar's Londoni son is arriving
  s1Shot("S008", { fromZoom: 1.86, toZoom: 1.96, focusX: KADER_X, focusY: 448 }),
  s1Shot("S009", { fromZoom: 1.48, toZoom: 1.58, focusX: 1245, focusY: 472 }),

  // Seg 4 (33.26..40.68s): Villager bystander gossips about pounds briefcase
  s1Shot("S010", { fromZoom: 1.78, toZoom: 1.9, focusX: 1515, focusY: 462 }),
  s1Shot("S011", { fromZoom: 1.32, toZoom: 1.42, focusX: 1295, focusY: 475 }),

  // Seg 5 (40.68..46.34s): Moti Sordar struts in with shawl, cane & airmail letter
  s1Shot("S012", { fromZoom: 1.06, toZoom: 1.15, focusX: 640, focusY: 475 }),
  s1Shot("S013", { fromZoom: 1.36, toZoom: 1.48, focusX: 895, focusY: 470 }),

  // Seg 6 (46.34..53.61s): Moti orders special malai-cha for everyone
  s1Shot("S014", { fromZoom: 1.85, toZoom: 1.96, focusX: MOTI_STOP_X, focusY: 445 }),
  s1Shot("S015", { fromZoom: 1.36, toZoom: 1.46, focusX: 985, focusY: 472 }),

  // Seg 7 (53.61..59.19s): Bench slap with London airmail envelope
  s1Shot("S016", {
    fromZoom: 1.5,
    toZoom: 1.62,
    focusX: 1035,
    focusY: 492,
    handheldIntensity: 0.65,
    shakeEvents: [
      { startFrame: BENCH_SLAP_FRAME, durationFrames: 10, intensity: 7.5 },
    ],
  }),
  s1Shot("S017", { fromZoom: 1.84, toZoom: 1.96, focusX: ENVELOPE_BENCH_X, focusY: 525 }),

  // Seg 8 (59.19..68.47s): Moti boasts "Call him Mister J.J.!" + comic drum hit
  s1Shot("S018", { fromZoom: 1.86, toZoom: 1.98, focusX: MOTI_STOP_X, focusY: 445 }),
  s1Shot("S019", {
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 1075,
    focusY: 468,
    shakeEvents: [
      { startFrame: COMIC_DRUM_FRAME, durationFrames: 8, intensity: 6.0 },
    ],
  }),

  // Seg 9 (68.47..75.65s): Tekka panics hearing "Mister J.J."
  s1Shot("S020", { fromZoom: 1.88, toZoom: 2.0, focusX: TEKKA_X, focusY: 455 }),
  s1Shot("S021", { fromZoom: 1.48, toZoom: 1.58, focusX: 1075, focusY: 468 }),

  // Seg 10 (75.65..80.43s): Biscuit drops in parabolic arc into teacup & splashes
  s1Shot("S022", {
    fromZoom: 1.64,
    toZoom: 1.78,
    focusX: 1210,
    focusY: 510,
    shakeEvents: [
      { startFrame: CUP_SPLASH_FRAME, durationFrames: 7, intensity: 4.5 },
    ],
  }),

  // Seg 11 (80.43..88.89s): Moti brags about buying half of Chawk Bazaar
  s1Shot("S023", { fromZoom: 1.86, toZoom: 1.98, focusX: MOTI_STOP_X, focusY: 445 }),
  s1Shot("S024", { fromZoom: 1.28, toZoom: 1.38, focusX: 1085, focusY: 470 }),

  // Seg 12 (88.89..93.59s): Mokbul chimes in excitedly
  s1Shot("S025", { fromZoom: 1.82, toZoom: 1.92, focusX: MOKBUL_X, focusY: 455 }),

  // Seg 13 (93.59..100.85s): Kader smirks with crow-peacock proverb
  s1Shot("S026", { fromZoom: 1.88, toZoom: 2.0, focusX: KADER_X, focusY: 448 }),
  s1Shot("S027", { fromZoom: 1.46, toZoom: 1.56, focusX: 1140, focusY: 468 }),

  // Seg 14 (100.85..107.87s): Moti snaps angrily at Kader
  s1Shot("S028", { fromZoom: 1.88, toZoom: 2.0, focusX: MOTI_STOP_X, focusY: 445 }),
  s1Shot("S029", { fromZoom: 1.48, toZoom: 1.58, focusX: 1140, focusY: 468 }),

  // Seg 15 (107.87..115.44s): Tekka sighs over cold tea & wide transition to noon
  s1Shot("S030", { fromZoom: 1.85, toZoom: 1.94, focusX: TEKKA_X, focusY: 458 }),
  s1Shot("S031", { fromZoom: 1.36, toZoom: 1.04, focusX: 960, focusY: 475 }),
];

function getCameraZoomAtFrame(shots: CameraShot[], sec: number): number {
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

const OpeningTitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const pop = spring({
    frame,
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(frame, [245, 282], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (fadeOut <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: 52,
        pointerEvents: "none",
        opacity: fadeOut,
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          padding: "20px 54px",
          borderRadius: 24,
          background:
            "linear-gradient(155deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.92))",
          border: "4px solid #fbbf24",
          boxShadow: "0 18px 42px rgba(2, 6, 23, 0.52)",
          textAlign: "center",
          transform: `scale(${0.76 + pop * 0.24})`,
        }}
      >
        <div
          style={{
            fontSize: 54,
            fontWeight: 700,
            color: "#fef08a",
            lineHeight: 1.15,
          }}
        >
          {STORY_TITLE}
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 23,
            fontWeight: 600,
            color: "#7dd3fc",
            letterSpacing: "0.04em",
          }}
        >
          {STORY_SUBTITLE}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s1Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE1_SHOTS, localSec);

  const dokandarMouth = getCharacterMouth("dokandar", globalSec);
  const tekkaMouth = getCharacterMouth("tekka", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);
  const motiMouth = getCharacterMouth("moti", globalSec);
  const bystanderMouth = getCharacterMouth("bystander", globalSec);

  const dokandarY = groundYFor("dokandar", PROJECT12_COORDINATES.groundY);
  const tekkaY = groundYFor("tekka", PROJECT12_COORDINATES.groundY);
  const kaderY = groundYFor("kader", PROJECT12_COORDINATES.groundY);
  const motiY = groundYFor("moti", PROJECT12_COORDINATES.groundY);
  const bystanderY = groundYFor("bystander", PROJECT12_COORDINATES.groundY);

  // Moti entrance (40.7s -> 46.1s)
  const motiPresent = localSec >= 40.6;
  const isMotiWalking = localSec >= 40.6 && localSec < 46.1;
  const motiX = interpolate(
    localSec,
    [40.6, 46.1],
    [130, MOTI_STOP_X],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const motiWalkPhase = isMotiWalking ? (localSec - 40.6) * 6.4 : 0;

  // Moti bench slap anticipation, squash & follow-through
  const motiAntic = computeAnticipation(frame, BENCH_SLAP_FRAME, FPS, {
    windupFrames: 8,
    windupAmount: 1,
    squashAmount: 0.14,
  });
  const motiSquash = computeSquashStretch(frame, BENCH_SLAP_FRAME, FPS, 0.15);
  const motiFollow = computeFollowThrough(frame, BENCH_SLAP_FRAME, FPS, {
    amplitude: 6,
  });

  // Envelope tracking: carried in Moti's hand until slap at BENCH_SLAP_SEC, then rests on bench
  const envelopeOnBench = localSec >= BENCH_SLAP_SEC;
  const envelopeDropT = interpolate(
    localSec,
    [BENCH_SLAP_SEC - 0.18, BENCH_SLAP_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const carriedEnvPos = {
    x: motiX + 48,
    y: 558 + Math.sin(motiWalkPhase) * 4,
  };
  const slappedEnvPos = computeArcPosition(
    envelopeDropT,
    { x: MOTI_STOP_X + 52, y: 525 },
    { x: ENVELOPE_BENCH_X, y: ENVELOPE_BENCH_Y },
    -42
  );

  // Tekka biscuit drop into teacup (76.2s -> CUP_SPLASH_SEC = 77.60s)
  const biscuitFalling = localSec >= 76.2;
  const biscuitFallT = interpolate(
    localSec,
    [76.2, CUP_SPLASH_SEC],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const biscuitPos = computeArcPosition(
    biscuitFallT,
    { x: TEKKA_X + 38, y: 518 },
    { x: TEACUP_RIGHT_X, y: TEACUP_RIGHT_Y - 12 },
    -58
  );
  const biscuitSoggy = interpolate(
    localSec,
    [CUP_SPLASH_SEC, CUP_SPLASH_SEC + 1.1],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Tekka startle squash at comic drum hit
  const tekkaSquash = computeSquashStretch(frame, COMIC_DRUM_FRAME, FPS, 0.13);
  const tekkaStartled = localSec >= 68.1 && localSec < 81.0;

  // Staggered expressions & gestures (zero twin acting!)
  const tekkaFlip = localSec >= 41.2 && localSec < 107.8;
  const tekkaGesture =
    localSec >= 68.1 && localSec < 75.5
      ? "armsOutPanic"
      : localSec >= 18.0 && localSec < 24.6
        ? "handOnHeart"
        : localSec >= 107.8
          ? "waveOff"
          : "idle";

  const kaderGesture =
    localSec >= 93.6 && localSec < 100.8
      ? "waveOff"
      : localSec >= 25.0 && localSec < 33.1
        ? "comfortReach"
        : "idle";

  const motiAngry = localSec >= 100.8 && localSec < 108.5;
  const motiGesture = isMotiWalking
    ? "idle"
    : localSec >= BENCH_SLAP_SEC - 0.35 && localSec < BENCH_SLAP_SEC + 1.2
      ? "comfortReach"
      : localSec >= 59.2 && localSec < 68.2
        ? "handOnHeart"
        : localSec >= 80.4 && localSec < 88.8
          ? "plead"
          : motiAngry
            ? "waveOff"
            : "idle";

  return (
    <AbsoluteFill style={{ backgroundColor: "#fef3c7" }}>
      <CameraShotRig shots={SCENE1_SHOTS} fps={FPS}>
        <div style={{ width: 1920, height: 1080, position: "relative" }}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0 }}
          >
            <TeaStallBackdrop variant="morning" />

            <AmbientSceneLayer
              {...PROJECT12_AMBIENT_MAP.scene1}
              scatterAtFrames={[BENCH_SLAP_FRAME, COMIC_DRUM_FRAME]}
              cameraZoom={currentZoom}
              fps={FPS}
            />

            {/* Bystander under Banyan Tree (left background) */}
            <VillagerCharacter
              variant={0}
              x={345}
              y={bystanderY}
              lookX={3}
              expression={
                localSec >= 54.0 && localSec < 76.0 ? "shocked" : "gentle"
              }
              gesture={
                localSec >= 54.0 && localSec < 60.0 ? "handOnHeart" : "idle"
              }
              headTilt={localSec >= 43.0 ? -3 : 0}
            />

            {/* Mokbul (Dokandar) serving tea at counter */}
            <DokandarCharacter
              x={MOKBUL_X}
              y={dokandarY}
              lookX={3}
              expression={
                localSec >= 88.9 && localSec < 93.6
                  ? "gentle"
                  : localSec >= 68.1 && localSec < 75.6
                    ? "shocked"
                    : "neutral"
              }
              gesture={
                localSec >= TEA_CLINK_SEC && localSec < 17.8
                  ? "comfortReach"
                  : localSec >= 88.9 && localSec < 93.6
                    ? "plead"
                    : "idle"
              }
              bodyLean={localSec >= TEA_CLINK_SEC && localSec < 17.8 ? 4 : 0}
              mouthOpen={dokandarMouth}
            />

            {/* Teacup resting on left bench near counter + Teacup between Tekka & Kader */}
            <TeaCupProp x={695} y={618} scale={0.88} hasSteam={true} malaiFoam={true} />
            <TeaCupProp
              x={TEACUP_RIGHT_X}
              y={TEACUP_RIGHT_Y}
              scale={0.95}
              hasSteam={localSec < 107.0}
              malaiFoam={true}
            />

            {/* Tekka on right bamboo bench */}
            <TekkaCharacter
              x={TEKKA_X}
              y={tekkaY}
              flip={tekkaFlip}
              lookX={tekkaFlip ? 3 : 3}
              expression={
                tekkaStartled
                  ? "scared"
                  : localSec >= 107.8
                    ? "sad"
                    : localSec >= 18.0 && localSec < 25.0
                      ? "gentle"
                      : "neutral"
              }
              gesture={tekkaGesture}
              tremble={localSec >= 68.4 && localSec < 75.5}
              sweatDrop={localSec >= 68.4 && localSec < 79.0}
              headTilt={
                tekkaStartled
                  ? -6
                  : localSec >= 107.8
                    ? 6
                    : 0
              }
              squashX={tekkaSquash.scaleX}
              squashY={tekkaSquash.scaleY}
              mouthOpen={tekkaMouth}
            />

            {/* Biscuit hovering in Tekka's hand before startle, then arcing into teacup */}
            {!biscuitFalling && localSec >= 10.0 && localSec < 76.2 && (
              <BiscuitDropProp
                x={tekkaFlip ? TEKKA_X - 38 : TEKKA_X + 38}
                y={558 + Math.sin(frame * 0.14) * 3}
                scale={0.82}
                soggyProgress={0}
              />
            )}
            {biscuitFalling && localSec < 82.0 && (
              <BiscuitDropProp
                x={biscuitPos.x}
                y={biscuitPos.y}
                scale={0.95}
                soggyProgress={biscuitSoggy}
              />
            )}

            {/* Kader on right side of bench */}
            <KaderCharacter
              x={KADER_X}
              y={kaderY}
              flip={true}
              lookX={3}
              expression={
                localSec >= 93.6 && localSec < 108.0
                  ? "gentle"
                  : localSec >= 68.1 && localSec < 76.0
                    ? "shocked"
                    : "neutral"
              }
              gesture={kaderGesture}
              headTilt={localSec >= 93.6 && localSec < 101.0 ? -5 : 1}
              bodyLean={localSec >= 93.6 && localSec < 101.0 ? -3 : 0}
              mouthOpen={kaderMouth}
            />

            {/* Right-side Village Bystanders */}
            <VillagerCharacter
              variant={1}
              x={1515}
              y={bystanderY}
              flip={true}
              lookX={3}
              expression={localSec >= 54.0 && localSec < 66.0 ? "shocked" : "neutral"}
              gesture={
                localSec >= 33.4 && localSec < 40.5
                  ? "plead"
                  : localSec >= 68.4 && localSec < 74.5
                    ? "coverFace"
                    : "idle"
              }
              mouthOpen={bystanderMouth}
            />
            <VillagerCharacter
              variant={2}
              x={1670}
              y={bystanderY}
              flip={true}
              lookX={3}
              expression={localSec >= 68.5 && localSec < 80.0 ? "gentle" : "neutral"}
              gesture={
                localSec >= 34.0 && localSec < 40.5
                  ? "handOnHeart"
                  : "idle"
              }
            />

            {/* Moti Sordar entering & boasting */}
            {motiPresent && (
              <MotiCharacter
                x={motiX}
                y={motiY}
                pose={isMotiWalking ? "sideWalk" : "front"}
                walkPhase={motiWalkPhase}
                lookX={3}
                withShawl={true}
                withCane={!isMotiWalking}
                expression={
                  motiAngry
                    ? "angry"
                    : localSec >= 46.4 && localSec < 93.5
                      ? "gentle"
                      : "neutral"
                }
                gesture={motiGesture}
                bodyLean={
                  motiAngry
                    ? 5
                    : localSec >= BENCH_SLAP_SEC - 0.3 && localSec < BENCH_SLAP_SEC + 0.6
                      ? 6
                      : -2
                }
                headTilt={motiAngry ? -4 : -2}
                sweatDrop={motiAngry}
                tremble={localSec >= 101.0 && localSec < 106.5}
                squashX={
                  localSec >= BENCH_SLAP_SEC - 0.4 && localSec < BENCH_SLAP_SEC + 1.2
                    ? motiAntic.squashX * motiSquash.scaleX
                    : 1
                }
                squashY={
                  localSec >= BENCH_SLAP_SEC - 0.4 && localSec < BENCH_SLAP_SEC + 1.2
                    ? motiAntic.squashY * motiSquash.scaleY
                    : 1
                }
                followThroughLag={motiFollow}
                mouthOpen={motiMouth}
              />
            )}

            {/* Oversized Red-Blue Airmail Letter "FROM LONDON" */}
            {motiPresent && (
              <AirmailEnvelopeProp
                x={
                  envelopeOnBench
                    ? ENVELOPE_BENCH_X
                    : localSec >= BENCH_SLAP_SEC - 0.18
                      ? slappedEnvPos.x
                      : carriedEnvPos.x
                }
                y={
                  envelopeOnBench
                    ? ENVELOPE_BENCH_Y
                    : localSec >= BENCH_SLAP_SEC - 0.18
                      ? slappedEnvPos.y
                      : carriedEnvPos.y
                }
                scale={0.68}
                rotation={envelopeOnBench ? -7 : -14}
              />
            )}
          </svg>

          {/* Exaggeration speed lines on bench slap & comic drum reveal */}
          <SpeedLines
            startFrame={BENCH_SLAP_FRAME}
            durationFrames={5}
            direction="radial"
            color="#fef08a"
            opacity={0.58}
            count={16}
          />
          <SpeedLines
            startFrame={COMIC_DRUM_FRAME}
            durationFrames={4}
            direction="right"
            color="#fde047"
            opacity={0.48}
            count={14}
          />

          <DustMotes count={22} color="#fef9c3" />
        </div>
      </CameraShotRig>

      {/* Subtle warm morning sunbeam spotlight */}
      <DramaticSpotlight
        xPct={82}
        yPct={14}
        color="rgba(254, 240, 138, 0.14)"
        darkness={0.1}
      />
      <CinematicVignette strength={0.18} />
      <OpeningTitleCard />
    </AbsoluteFill>
  );
};
