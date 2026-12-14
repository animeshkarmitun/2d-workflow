import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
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
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  MotiVerandaBackdrop,
  PROJECT12_AMBIENT_MAP,
  PROJECT12_COORDINATES,
  PalmHandFanProp,
  RedBriefcaseProp,
} from "../components/Backdrops";
import {
  JulhasCharacter,
  KaderCharacter,
  MotiCharacter,
  TekkaCharacter,
  ZohraCharacter,
  groundYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  seg,
} from "../storyData";

const s3Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s3Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s3Start).toFixed(3)),
  ...extra,
});

// Local SFX & Action timings (relative to s3Start = 214.53s)
const SPIT_SEC = Number((seg(33).startSec + 0.1 - SCENE_TIMES.s3Start).toFixed(3)); // 16.49s
const SPIT_FRAME = Math.round(SPIT_SEC * FPS);
const BRIEFCASE_GRAB_SEC = Number((seg(40).startSec + 1.2 - SCENE_TIMES.s3Start).toFixed(3)); // 64.1s
const BRIEFCASE_GRAB_FRAME = Math.round(BRIEFCASE_GRAB_SEC * FPS);
const TEKKA_DASH_SEC = 104.8;
const TEKKA_DASH_FRAME = Math.round(TEKKA_DASH_SEC * FPS);

const ZOHRA_REST_X = 640;
const ZOHRA_TUG_X = 832; // 960 - 832 = 128px (~125px contact distance!)
const JULHAS_X = PROJECT12_COORDINATES.bambooMoraPos.x; // 960
const KADER_REST_X = 1245;
const MOTI_X = 1405;

const SCENE3_SHOTS: CameraShot[] = [
  // Seg 31 (0..9.995s): Veranda shitalpati & JJ lounging on bamboo mora with briefcase
  s3Shot("S059", { fromZoom: 1.0, toZoom: 1.1, focusX: 960, focusY: 470 }),
  s3Shot("S060", { fromZoom: 1.5, toZoom: 1.62, focusX: JULHAS_X, focusY: 465 }),

  // Seg 32 (9.995..16.24s): Crowded veranda & paan-chewing Zohra Buri in left corner
  s3Shot("S061", { fromZoom: 1.14, toZoom: 1.22, focusX: 985, focusY: 475 }),
  s3Shot("S062", { fromZoom: 1.78, toZoom: 1.9, focusX: ZOHRA_REST_X, focusY: 460 }),

  // Seg 33 (16.24..21.42s): Zohra spits into spittoon & steps in to tug loose coat thread
  s3Shot("S063", { fromZoom: 1.46, toZoom: 1.6, focusX: 720, focusY: 485 }),

  // Seg 34 (21.42..29.24s): "আষাঢ়ের গরমে কম্বল? মশারি বানাইছস?!"
  s3Shot("S064", { fromZoom: 1.84, toZoom: 1.96, focusX: ZOHRA_TUG_X, focusY: 455 }),
  s3Shot("S065", { fromZoom: 1.54, toZoom: 1.66, focusX: 895, focusY: 468 }),

  // Seg 35 (29.24..37.71s): Julhas snaps ("Old lady, call me JJ! Minus ten degree!")
  s3Shot("S066", { fromZoom: 1.88, toZoom: 2.0, focusX: JULHAS_X, focusY: 445 }),
  s3Shot("S067", { fromZoom: 1.48, toZoom: 1.58, focusX: 860, focusY: 468 }),

  // Seg 36 (37.71..44.89s): Moti boasts loudly about London snow cars & 20 foreigners
  s3Shot("S068", { fromZoom: 1.86, toZoom: 1.98, focusX: MOTI_X, focusY: 448 }),
  s3Shot("S069", { fromZoom: 1.4, toZoom: 1.5, focusX: 1185, focusY: 468 }),

  // Seg 37 (44.89..49.42s): Tekka wide-eyed ("বিশটা সাহেব আপনেরে স্যার স্যার কয়?!")
  s3Shot("S070", { fromZoom: 1.86, toZoom: 1.96, focusX: 1500, focusY: 458 }),

  // Seg 38 (49.42..55.57s): Julhas brags ("Of course! London City runs in my hand!")
  s3Shot("S071", { fromZoom: 1.88, toZoom: 1.98, focusX: JULHAS_X, focusY: 445 }),
  s3Shot("S072", { fromZoom: 1.46, toZoom: 1.56, focusX: 1090, focusY: 468 }),

  // Seg 39 (55.57..62.75s): Kader steps forward politely asking about London chocolates
  s3Shot("S073", { fromZoom: 1.86, toZoom: 1.96, focusX: 1145, focusY: 448 }),
  s3Shot("S074", { fromZoom: 1.5, toZoom: 1.6, focusX: 1055, focusY: 468 }),

  // Seg 40 (62.75..68.01s): Julhas panics & clutches red briefcase tight to his chest!
  s3Shot("S075", {
    fromZoom: 1.64,
    toZoom: 1.78,
    focusX: JULHAS_X,
    focusY: 472,
    shakeEvents: [
      { startFrame: BRIEFCASE_GRAB_FRAME, durationFrames: 7, intensity: 4.5 },
    ],
  }),

  // Seg 41 (68.01..75.12s): "No chocolate! Security lock — alarm will ring!"
  s3Shot("S076", { fromZoom: 1.88, toZoom: 2.0, focusX: JULHAS_X, focusY: 448 }),
  s3Shot("S077", { fromZoom: 1.48, toZoom: 1.58, focusX: 1055, focusY: 468 }),

  // Seg 42 (75.12..80.22s): Zohra gasps ("বাক্সের ভেতর আবার অ্যালার্মও আছে?!")
  s3Shot("S078", { fromZoom: 1.86, toZoom: 1.96, focusX: ZOHRA_REST_X, focusY: 458 }),

  // Seg 43 (80.22..86.92s): Tekka enters with brass glass of tubewell water; JJ recoils
  s3Shot("S079", { fromZoom: 1.38, toZoom: 1.5, focusX: 1120, focusY: 475 }),
  s3Shot("S080", { fromZoom: 1.56, toZoom: 1.68, focusX: 1045, focusY: 470 }),

  // Seg 44 (86.92..96.74s): "Throat infection! Unhygienic!"
  s3Shot("S081", { fromZoom: 1.88, toZoom: 2.0, focusX: JULHAS_X, focusY: 445 }),
  s3Shot("S082", { fromZoom: 1.48, toZoom: 1.58, focusX: 1055, focusY: 468 }),

  // Seg 45 (96.74..102.48s): Tekka baffled ("থ্রোট ইনফেকশন? গলায় পোকা কামড়ায়?!")
  s3Shot("S083", { fromZoom: 1.86, toZoom: 1.96, focusX: 1130, focusY: 458 }),
  s3Shot("S084", { fromZoom: 1.48, toZoom: 1.58, focusX: 1265, focusY: 468 }),

  // Seg 46 (102.48..107.83s): Moti yells at Tekka to run fetch mineral bottle
  s3Shot("S085", {
    fromZoom: 1.52,
    toZoom: 1.64,
    focusX: 1345,
    focusY: 468,
    shakeEvents: [
      { startFrame: TEKKA_DASH_FRAME, durationFrames: 6, intensity: 4.5 },
    ],
  }),

  // Seg 47 (107.83..115.97s): Kader inspects Julhas's pruned white fingers closely
  s3Shot("S086", { fromZoom: 1.86, toZoom: 1.96, focusX: 1135, focusY: 448 }),
  s3Shot("S087", { fromZoom: 1.54, toZoom: 1.66, focusX: 1045, focusY: 470 }),

  // Seg 48 (115.97..121.54s): Julhas laughs it off ("Swimming pool!") & zoom out
  s3Shot("S088", { fromZoom: 1.88, toZoom: 1.98, focusX: JULHAS_X, focusY: 445 }),
  s3Shot("S089", { fromZoom: 1.44, toZoom: 1.04, focusX: 960, focusY: 475 }),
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

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s3Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE3_SHOTS, localSec);

  const zohraMouth = getCharacterMouth("zohra", globalSec);
  const julhasMouth = getCharacterMouth("julhas", globalSec);
  const motiMouth = getCharacterMouth("moti", globalSec);
  const tekkaMouth = getCharacterMouth("tekka", globalSec);
  const kaderMouth = getCharacterMouth("kader", globalSec);

  // Julhas perched awkwardly on bamboo mora (`y = 655` ground line so hips align with mora top `y=617`)
  const julhasSeatedY = groundYFor("julhas", 656);
  const zohraY = groundYFor("zohra", PROJECT12_COORDINATES.groundY);
  const kaderY = groundYFor("kader", PROJECT12_COORDINATES.groundY);
  const motiY = groundYFor("moti", PROJECT12_COORDINATES.groundY);
  const tekkaY = groundYFor("tekka", PROJECT12_COORDINATES.groundY);

  // Zohra spit -> step in to tug Julhas's velvet coat thread -> step back
  const isZohraSpitting = localSec >= SPIT_SEC - 0.3 && localSec < SPIT_SEC + 0.9;
  const spitT = interpolate(
    localSec,
    [SPIT_SEC, SPIT_SEC + 0.65],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const spitArc = computeArcPosition(
    spitT,
    { x: ZOHRA_REST_X - 24, y: 472 },
    { x: PROJECT12_COORDINATES.spittoonPos.x, y: 655 },
    -45
  );

  const zohraWalkInT = interpolate(
    localSec,
    [17.6, 19.6],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const zohraWalkBackT = interpolate(
    localSec,
    [29.4, 31.2],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const zohraX =
    localSec < 29.4
      ? ZOHRA_REST_X + (ZOHRA_TUG_X - ZOHRA_REST_X) * zohraWalkInT
      : ZOHRA_TUG_X + (ZOHRA_REST_X - ZOHRA_TUG_X) * zohraWalkBackT;
  const isZohraWalking =
    (localSec >= 17.6 && localSec < 19.6) ||
    (localSec >= 29.4 && localSec < 31.2);
  const zohraWalkPhase = isZohraWalking ? localSec * 6.2 : 0;
  const isZohraTuggingThread = localSec >= 19.6 && localSec < 29.2;

  // Kader steps forward politely for chocolate (55.7..62.6s) & finger inspection (107.8..116.0s)
  const kaderStepChoc = interpolate(
    localSec,
    [55.2, 56.6],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const kaderBackChoc = interpolate(
    localSec,
    [74.5, 76.0],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const kaderStepFingers = interpolate(
    localSec,
    [107.6, 109.2],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const kaderShiftX =
    localSec < 75.0
      ? -105 * (kaderStepChoc - kaderBackChoc)
      : localSec >= 107.6
        ? -110 * kaderStepFingers
        : 0;
  const kaderX = KADER_REST_X + kaderShiftX;

  // Tekka: stands stage-right -> walks to 1130 with brass water glass (80.2..83.2s) -> runs off right at 104.8s
  const tekkaEnterGlassT = interpolate(
    localSec,
    [80.2, 83.0],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const tekkaDashT = interpolate(
    localSec,
    [TEKKA_DASH_SEC, TEKKA_DASH_SEC + 2.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const isTekkaWalkingIn = localSec >= 80.2 && localSec < 83.0;
  const isTekkaDashingOut = localSec >= TEKKA_DASH_SEC && localSec < 107.6;
  const tekkaGone = localSec >= 107.6;
  const tekkaX =
    localSec < 80.2
      ? 1500
      : localSec < TEKKA_DASH_SEC
        ? 1500 + (1130 - 1500) * tekkaEnterGlassT
        : 1130 + (1760 - 1130) * tekkaDashT;
  const tekkaWalkPhase = isTekkaWalkingIn
    ? (localSec - 80.2) * 6.5
    : isTekkaDashingOut
      ? (localSec - TEKKA_DASH_SEC) * 11.5
      : 0;
  const holdingBrassGlass = localSec >= 80.2 && localSec < 104.6;

  const tekkaAntic = computeAnticipation(frame, TEKKA_DASH_FRAME, FPS, {
    windupFrames: 7,
    windupAmount: 1,
    squashAmount: 0.14,
  });

  // Julhas hugging briefcase tight at seg 40..41
  const julhasHuggingCase = localSec >= 62.8 && localSec < 75.2;
  const julhasRefusingWater = localSec >= 85.0 && localSec < 96.7;
  const julhasGrabSquash = computeSquashStretch(
    frame,
    BRIEFCASE_GRAB_FRAME,
    FPS,
    0.13
  );
  const julhasFollow = computeFollowThrough(frame, BRIEFCASE_GRAB_FRAME, FPS, {
    amplitude: 5,
  });

  const julhasExpression =
    localSec >= 29.3 && localSec < 37.7
      ? "angry"
      : julhasHuggingCase
        ? "scared"
        : julhasRefusingWater
          ? "angry"
          : "gentle";

  const julhasGesture = julhasHuggingCase
    ? "plead"
    : julhasRefusingWater || (localSec >= 29.3 && localSec < 37.7)
      ? "waveOff"
      : localSec >= 116.0
        ? "comfortReach"
        : "idle";

  const briefcaseY = julhasHuggingCase ? 562 : 596;
  const briefcaseScale = julhasHuggingCase ? 0.66 : 0.62;

  const motiGesture =
    localSec >= 37.7 && localSec < 44.9
      ? "handOnHeart"
      : localSec >= 102.5 && localSec < 107.8
        ? "waveOff"
        : "idle";

  return (
    <AbsoluteFill style={{ backgroundColor: "#fde68a" }}>
      <CameraShotRig shots={SCENE3_SHOTS} fps={FPS}>
        <div style={{ width: 1920, height: 1080, position: "relative" }}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0 }}
          >
            <MotiVerandaBackdrop />

            <AmbientSceneLayer
              {...PROJECT12_AMBIENT_MAP.scene3}
              cameraZoom={currentZoom}
              fps={FPS}
            />

            {/* Zohra Buri stage-left: spits paan -> tugs loose coat thread -> gasps */}
            <ZohraCharacter
              x={zohraX}
              y={zohraY}
              flip={isZohraSpitting}
              pose={isZohraWalking ? "sideWalk" : "front"}
              walkPhase={zohraWalkPhase}
              lookX={3}
              chewingPaan={true}
              expression={
                localSec >= 75.2 && localSec < 80.2
                  ? "shocked"
                  : isZohraTuggingThread
                    ? "gentle"
                    : "neutral"
              }
              gesture={
                isZohraTuggingThread
                  ? "comfortReach"
                  : localSec >= 75.2 && localSec < 80.2
                    ? "handOnHeart"
                    : "idle"
              }
              headTilt={isZohraSpitting ? -4 : isZohraTuggingThread ? -3 : 2}
              bodyLean={isZohraTuggingThread ? 4 : 0}
              mouthOpen={zohraMouth}
            />

            {/* Paan spit arc droplet into brass spittoon */}
            {localSec >= SPIT_SEC && localSec <= SPIT_SEC + 0.68 && (
              <circle
                cx={spitArc.x}
                cy={spitArc.y}
                r={5}
                fill="#b91c1c"
                stroke="#0f172a"
                strokeWidth={1.8}
              />
            )}

            {/* Moti Sordar on right boasting & ordering Tekka */}
            <MotiCharacter
              x={MOTI_X}
              y={motiY}
              flip={true}
              lookX={3}
              withShawl={true}
              withCane={true}
              expression={
                localSec >= 37.7 && localSec < 44.9
                  ? "angry"
                  : localSec >= 102.5 && localSec < 107.8
                    ? "angry"
                    : "gentle"
              }
              gesture={motiGesture}
              headTilt={localSec >= 37.7 && localSec < 44.9 ? -4 : 0}
              mouthOpen={motiMouth}
            />

            {/* Palm hand fan anchored to Moti's idle front hand (hidden during handOnHeart/waveOff) */}
            {motiGesture === "idle" && (
              <PalmHandFanProp
                x={MOTI_X - 57}
                y={562}
                scale={0.74}
                rotation={-22 + Math.sin(frame * 0.24) * 14}
              />
            )}

            {/* Julhas perched awkwardly on center bamboo mora */}
            <JulhasCharacter
              x={JULHAS_X}
              y={julhasSeatedY}
              lookX={
                localSec >= 21.4 && localSec < 37.7
                  ? -3
                  : localSec >= 55.6 && localSec < 120.0
                    ? 3
                    : 0
              }
              variant="londonSuit"
              sweatStains={true}
              sweatDrop={true}
              tremble={julhasHuggingCase}
              expression={julhasExpression}
              gesture={julhasGesture}
              bodyLean={
                julhasRefusingWater
                  ? -7
                  : julhasHuggingCase
                    ? 5
                    : -3
              }
              headTilt={
                julhasRefusingWater
                  ? -6
                  : localSec >= 29.3 && localSec < 37.7
                    ? -4
                    : 2
              }
              squashX={julhasGrabSquash.scaleX}
              squashY={julhasGrabSquash.scaleY}
              followThroughLag={julhasFollow}
              mouthOpen={julhasMouth}
            />

            {/* Loose velvet coat thread tugged by Zohra */}
            {isZohraTuggingThread && (
              <path
                d={`M ${JULHAS_X - 36} 508 Q 912 ${522 + Math.sin(frame * 0.4) * 5} ${zohraX + 76} 506`}
                fill="none"
                stroke="#6366f1"
                strokeWidth={3}
                strokeLinecap="round"
              />
            )}

            {/* Giant Red Briefcase clutched on Julhas's lap / chest */}
            <RedBriefcaseProp
              x={JULHAS_X}
              y={briefcaseY}
              scale={briefcaseScale}
              rotation={julhasHuggingCase ? -4 : 0}
              state="closed"
            />

            {/* Kader observing & stepping forward cleanly */}
            <KaderCharacter
              x={kaderX}
              y={kaderY}
              flip={true}
              lookX={3}
              expression={
                localSec >= 107.8 && localSec < 116.0
                  ? "gentle"
                  : "neutral"
              }
              gesture={
                (localSec >= 55.7 && localSec < 62.6) ||
                (localSec >= 107.8 && localSec < 116.0)
                  ? "comfortReach"
                  : "idle"
              }
              headTilt={localSec >= 107.8 && localSec < 116.0 ? -5 : 1}
              bodyLean={localSec >= 55.7 && localSec < 62.6 ? 3 : 0}
              mouthOpen={kaderMouth}
            />

            {/* Tekka bringing tubewell water glass -> baffled -> dashing out */}
            {!tekkaGone && (
              <g>
                <TekkaCharacter
                  x={tekkaX}
                  y={tekkaY}
                  flip={!isTekkaDashingOut}
                  pose={
                    isTekkaDashingOut
                      ? "sideRun"
                      : isTekkaWalkingIn
                        ? "sideWalk"
                        : "front"
                  }
                  walkPhase={tekkaWalkPhase}
                  lookX={3}
                  expression={
                    localSec >= 96.8 && localSec < 103.5
                      ? "scared"
                      : localSec >= 44.9 && localSec < 49.4
                        ? "shocked"
                        : "neutral"
                  }
                  gesture={
                    holdingBrassGlass && !isTekkaWalkingIn
                      ? "comfortReach"
                      : localSec >= 44.9 && localSec < 49.4
                        ? "handOnHeart"
                        : localSec >= 96.8 && localSec < 103.5
                          ? "plead"
                          : "idle"
                  }
                  squashX={
                    localSec >= TEKKA_DASH_SEC - 0.35 &&
                    localSec < TEKKA_DASH_SEC + 0.6
                      ? tekkaAntic.squashX
                      : 1
                  }
                  squashY={
                    localSec >= TEKKA_DASH_SEC - 0.35 &&
                    localSec < TEKKA_DASH_SEC + 0.6
                      ? tekkaAntic.squashY
                      : 1
                  }
                  mouthOpen={tekkaMouth}
                />

                {/* Brass glass of tubewell water in Tekka's outstretched hand */}
                {holdingBrassGlass && (
                  <g
                    transform={`translate(${
                      isTekkaWalkingIn ? tekkaX - 48 : tekkaX - 74
                    }, ${isTekkaWalkingIn ? 548 : 504})`}
                  >
                    <polygon
                      points="-12,18 12,18 16,-14 -16,-14"
                      fill="#fbbf24"
                      stroke="#0f172a"
                      strokeWidth={3}
                    />
                    <ellipse
                      cx={0}
                      cy={-14}
                      rx={16}
                      ry={4.5}
                      fill="#bae6fd"
                      stroke="#0f172a"
                      strokeWidth={2.2}
                    />
                  </g>
                )}
              </g>
            )}
          </svg>

          <SpeedLines
            startFrame={TEKKA_DASH_FRAME}
            durationFrames={5}
            direction="right"
            color="#fef08a"
            opacity={0.55}
            count={14}
          />

          <DustMotes count={20} color="#fde68a" />
        </div>
      </CameraShotRig>

      <DramaticSpotlight
        xPct={50}
        yPct={44}
        color="rgba(254, 243, 199, 0.14)"
        darkness={0.22}
      />
      <CinematicVignette strength={0.22} />
    </AbsoluteFill>
  );
};
