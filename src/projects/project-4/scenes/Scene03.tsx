import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import {
  CinematicVignette,
  DustMotes,
  SpeedLines,
} from "../../../components/Atmosphere";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CARTOON_SPRINGS,
  computeAnticipation,
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  HabibCharacter,
  MontuCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  BrokenGlassProp,
  TeaCupProp,
  TeaStallBackdrop,
  WaterBucketProp,
} from "../components/Backdrops";
import {
  FPS,
  ON_SCREEN_TITLES,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const SCENE_START = SCENE_TIMES.s3Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

function computeActiveZoom(shots: CameraShot[], sec: number): number {
  const active =
    shots.find((s) => sec >= s.startSec && sec < s.endSec) ??
    shots[shots.length - 1];
  const duration = Math.max(0.05, active.endSec - active.startSec);
  const t = Math.max(0, Math.min(1, (sec - active.startSec) / duration));
  const eased = Easing.out(Easing.cubic)(t);
  const z0 = active.fromZoom ?? 1;
  const z1 = active.toZoom ?? z0;
  return z0 + (z1 - z0) * eased;
}

const TitlePill: React.FC<{
  text: string;
  startSec: number;
  endSec: number;
  globalSec: number;
  frame: number;
}> = ({ text, startSec, endSec, globalSec, frame }) => {
  if (globalSec < startSec || globalSec >= endSec) return null;
  const enter = spring({
    frame: Math.max(0, frame - toLocalFrame(startSec)),
    fps: FPS,
    config: CARTOON_SPRINGS.popIn,
  });
  const fadeOut = interpolate(globalSec, [endSec - 0.35, endSec], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(enter, [0, 1], [0.84, 1]);
  const translateY = interpolate(enter, [0, 1], [-12, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 42,
        left: 52,
        padding: "10px 26px",
        borderRadius: 999,
        backgroundColor: "rgba(15, 23, 42, 0.84)",
        border: "2.5px solid #fbbf24",
        boxShadow: "0 10px 28px rgba(2, 6, 23, 0.45)",
        color: "#fef3c7",
        fontSize: 30,
        fontWeight: 700,
        fontFamily:
          '"Hind Siliguri", "Noto Sans Bengali", "Nirmala UI", sans-serif',
        opacity: enter * fadeOut,
        transform: `translateY(${translateY}px) scale(${scale})`,
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      {text}
    </div>
  );
};

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const habibMouth = getCharacterMouth("habib", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const daduMouth = getCharacterMouth("dadu", globalSec);

  const habibY = groundYFor("habib", 695);
  const montuY = groundYFor("montu", 695);

  const ambientBg01 = AMBIENT_LOCATIONS.BG01_day;
  const s11Title = ON_SCREEN_TITLES[2]; // "পরের দিন"

  // S11 (58.01s – 65.28s): Montu kneeling by WaterBucket scrubbing cups; Habib scolds from right
  if (globalSec < SHOT_TIMES.S11.endSec) {
    const cutSec = 62.55;
    const barkFrame = toLocalFrame(62.85);
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S11.startSec),
        endSec: toLocalSec(cutSec),
        fromZoom: 1.36,
        toZoom: 1.46,
        focusX: 980,
        focusY: 535,
      },
      {
        startSec: toLocalSec(cutSec),
        endSec: toLocalSec(SHOT_TIMES.S11.endSec),
        fromZoom: 1.56,
        toZoom: 1.68,
        focusX: 1185,
        focusY: 485,
        shakeEvents: [{ startFrame: barkFrame, durationFrames: 8, intensity: 7 }],
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const montuSpeaking = globalSec >= 60.4 && globalSec <= 62.45;
    const habibSpeaking = globalSec < 60.2 || globalSec >= 62.65;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="afternoon"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood="tense"
              scatterAtFrames={[barkFrame]}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            {/* WaterBucket beside Montu on ground */}
            <WaterBucketProp
              x={660}
              y={660}
              scale={1.0}
              filled={true}
              splashing={true}
              hasCupsInside={true}
            />

            {/* Montu kneeling beside bucket scrubbing cups */}
            <MontuCharacter
              x={745}
              y={montuY}
              pose="kneel"
              flip={false}
              lookX={montuSpeaking ? 3 : -2}
              lookY={montuSpeaking ? -2 : 3}
              headTilt={montuSpeaking ? 5 : 8}
              expression={montuSpeaking ? "sad" : "ashamed"}
              gesture="plead"
              mouthOpen={montuMouth}
            />

            {/* Habib scolding from counter/stove */}
            <HabibCharacter
              x={1260}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode={habibSpeaking ? "inHand" : "shoulder"}
              expression="angry"
              gesture={habibSpeaking ? "waveOff" : "idle"}
              bodyLean={habibSpeaking ? -5 : 0}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>

        <DustMotes count={16} color="#fed7aa" />
        <CinematicVignette strength={0.26} />
        <TitlePill
          text={s11Title.text}
          startSec={s11Title.startSec}
          endSec={s11Title.endSec}
          globalSec={globalSec}
          frame={frame}
        />
      </AbsoluteFill>
    );
  }

  // S12 (65.28s – 75.445s): Dented Mug Setup — Montu reaches toward shelf DentedTinMugProp; Habib snaps!
  if (globalSec < SHOT_TIMES.S12.endSec) {
    const cut1End = 68.1;
    const cut2End = 72.9;
    const snapSec = 68.22;
    const snapFrame = toLocalFrame(snapSec);

    const shakeEvents: ShakeEvent[] = [
      { startFrame: snapFrame, durationFrames: 10, intensity: 10 },
    ];
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S12.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.44,
        toZoom: 1.54,
        focusX: 995,
        focusY: 455,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(cut2End),
        fromZoom: 1.62,
        toZoom: 1.76,
        focusX: 1095,
        focusY: 430,
        shakeEvents,
      },
      {
        startSec: toLocalSec(cut2End),
        endSec: toLocalSec(SHOT_TIMES.S12.endSec),
        fromZoom: 1.66,
        toZoom: 1.78,
        focusX: 1180,
        focusY: 435,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const isCut1 = globalSec < cut1End;
    const isCut2 = globalSec >= cut1End && globalSec < cut2End;
    const isCut3 = globalSec >= cut2End;
    const habibSnapping = globalSec >= snapSec && globalSec <= 70.1;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="afternoon"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood="tense"
              scatterAtFrames={[snapFrame]}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            <WaterBucketProp
              x={660}
              y={660}
              scale={1.0}
              filled={true}
              splashing={false}
              hasCupsInside={true}
            />

            {/* Montu stands at x=860 reaching toward shelf DentedTinMugProp, then shrinks back */}
            <MontuCharacter
              x={860}
              y={montuY}
              flip={false}
              lookX={3}
              lookY={isCut1 ? -3 : 1}
              expression={isCut1 ? "neutral" : "ashamed"}
              gesture={isCut1 ? "comfortReach" : "plead"}
              headTilt={isCut1 ? -5 : 9}
              bodyLean={isCut1 ? 5 : -3}
              sweatDrop={!isCut1}
              mouthOpen={montuMouth}
            />

            {/* Wet glass teacup held in Montu's left hand (setup for S13 drop) */}
            <TeaCupProp
              x={812}
              y={576}
              scale={0.92}
              variant="glass"
              hasTea={false}
              sparkling={true}
              heldByHand="left"
            />

            {/* Habib snapping furiously when Montu reaches for the dented tin mug */}
            <HabibCharacter
              x={1260}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode={
                habibSnapping ? "raisedSnap" : isCut3 ? "inHand" : "shoulder"
              }
              expression="angry"
              gesture={isCut2 ? "waveOff" : isCut3 ? "handOnHeart" : "idle"}
              bodyLean={habibSnapping || isCut3 ? -6 : 0}
              headTilt={isCut3 ? -4 : 0}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>

        <SpeedLines
          startFrame={snapFrame}
          durationFrames={5}
          direction="left"
          color="#fef08a"
          opacity={0.62}
        />
        <CinematicVignette strength={0.3} />
      </AbsoluteFill>
    );
  }

  // S13 (75.445s – 78.67s): Startled by Habib's bark, Montu jumps & drops cup along parabolic arc -> shatter!
  if (globalSec < SHOT_TIMES.S13.endSec) {
    const startleSec = 75.6;
    const impactSec = 75.95;
    const startleFrame = toLocalFrame(startleSec);
    const impactFrame = toLocalFrame(impactSec);

    const shakeEvents: ShakeEvent[] = [
      { startFrame: impactFrame, durationFrames: 12, intensity: 12 },
    ];
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S13.startSec),
        endSec: toLocalSec(SHOT_TIMES.S13.endSec),
        fromZoom: 1.4,
        toZoom: 1.54,
        focusX: 985,
        focusY: 535,
        handheldIntensity: 1.4,
        shakeEvents,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    const ant = computeAnticipation(frame, startleFrame, FPS, {
      windupFrames: 5,
      windupAmount: 8,
      squashAmount: 0.16,
    });
    const jumpArcT = interpolate(
      frame,
      [startleFrame, impactFrame + 8],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const montuJumpPos = computeArcPosition(
      jumpArcT,
      { x: 860, y: montuY },
      { x: 845, y: montuY },
      42
    );
    const montuSquash = computeSquashStretch(
      frame,
      impactFrame + 8,
      FPS,
      0.14
    );
    const montuFollow = computeFollowThrough(frame, startleFrame, FPS, {
      amplitude: 8,
    });

    const hasShattered = frame >= impactFrame;
    const dropT = interpolate(
      frame,
      [startleFrame - 2, impactFrame],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const cupPos = computeArcPosition(
      dropT,
      { x: 898, y: 560 },
      { x: 940, y: 694 },
      28
    );
    const shatterSpread = hasShattered
      ? spring({
          frame: frame - impactFrame,
          fps: FPS,
          config: CARTOON_SPRINGS.snappy,
        })
      : 0;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="afternoon"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood="tense"
              scatterAtFrames={[impactFrame]}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            <WaterBucketProp
              x={660}
              y={660}
              scale={1.0}
              filled={true}
              splashing={false}
              hasCupsInside={true}
            />

            {/* Montu startled jump */}
            <MontuCharacter
              x={frame >= startleFrame ? montuJumpPos.x : 860}
              y={frame >= startleFrame ? montuJumpPos.y : montuY}
              flip={false}
              lookX={3}
              lookY={hasShattered ? 4 : -1}
              expression="scared"
              gesture="armsOutPanic"
              sweatDrop={true}
              headTilt={ant.phase === "windup" ? 8 : -6}
              followThroughLag={montuFollow}
              squashX={jumpArcT >= 1 ? montuSquash.scaleX : ant.squashX}
              squashY={jumpArcT >= 1 ? montuSquash.scaleY : ant.squashY}
            />

            {/* Dropping cup along parabolic arc -> shattered glass on dirt floor */}
            {!hasShattered ? (
              <TeaCupProp
                x={cupPos.x}
                y={cupPos.y}
                rot={dropT * 115}
                scale={0.95}
                variant="glass"
                hasTea={false}
              />
            ) : (
              <BrokenGlassProp
                x={940}
                y={694}
                scale={1.05}
                spread={0.45 + shatterSpread * 0.7}
              />
            )}

            {/* Habib snapping gamcha in rage */}
            <HabibCharacter
              x={1260}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode="raisedSnap"
              expression="angry"
              gesture="waveOff"
              bodyLean={-7}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>

        <SpeedLines
          startFrame={impactFrame}
          durationFrames={6}
          direction="radial"
          color="#fef08a"
          opacity={0.72}
        />
        <CinematicVignette strength={0.34} />
      </AbsoluteFill>
    );
  }

  // S14 (78.67s – 81.59s): Tight close-up on Montu crying ("আমি তো চেষ্টা করি…")
  if (globalSec < SHOT_TIMES.S14.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S14.startSec),
        endSec: toLocalSec(SHOT_TIMES.S14.endSec),
        fromZoom: 1.92,
        toZoom: 2.05,
        focusX: 855,
        focusY: 470,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TeaStallBackdrop
              lighting="afternoon"
              showDentedMugOnShelf={true}
              showCashbox={true}
              cupsOnShelf={5}
            />
            <AmbientSceneLayer
              setting={ambientBg01.setting}
              mood="sad"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg01.wallY}
              groundY={ambientBg01.groundY}
            />

            <BrokenGlassProp x={940} y={694} scale={1.05} spread={1.15} />

            <MontuCharacter
              x={855}
              y={montuY}
              flip={false}
              lookX={2}
              lookY={3}
              expression="crying"
              gesture="plead"
              tears={true}
              tremble={true}
              headTilt={12}
              bodyLean={4}
              mouthOpen={montuMouth}
            />
          </svg>
        </CameraShotRig>

        <CinematicVignette strength={0.44} />
      </AbsoluteFill>
    );
  }

  // S15 (81.59s – 89.68s): Dadu seated squarely on bamboo bench smiling knowingly toward shelf dented mug while Habib vents
  const cutSec = 85.3;
  const shotsS15: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S15.startSec),
      endSec: toLocalSec(cutSec),
      fromZoom: 1.28,
      toZoom: 1.38,
      focusX: 960,
      focusY: 515,
    },
    {
      startSec: toLocalSec(cutSec),
      endSec: toLocalSec(SHOT_TIMES.S15.endSec),
      fromZoom: 1.56,
      toZoom: 1.72,
      focusX: 675,
      focusY: 505,
    },
  ];
  const zoomS15 = computeActiveZoom(shotsS15, localSec);
  const daduSpeaking = globalSec >= cutSec;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shotsS15} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <TeaStallBackdrop
            lighting="afternoon"
            showDentedMugOnShelf={true}
            showCashbox={true}
            cupsOnShelf={5}
            showRadio={false}
          />
          <AmbientSceneLayer
            setting={ambientBg01.setting}
            mood="calm"
            cameraZoom={zoomS15}
            fps={FPS}
            wallY={ambientBg01.wallY}
            groundY={ambientBg01.groundY}
          />

          <WaterBucketProp
            x={660}
            y={660}
            scale={1.0}
            filled={true}
            splashing={false}
            hasCupsInside={true}
          />
          <BrokenGlassProp x={940} y={694} scale={1.05} spread={1.15} />

          {/* Dadu seated squarely on bamboo bench (x=565, y=536) smiling knowingly toward dented mug */}
          <DaduCharacter
            x={565}
            y={536}
            flip={false}
            lookX={3}
            lookY={-2}
            withRadio={true}
            expression="gentle"
            gesture={daduSpeaking ? "handOnHeart" : "idle"}
            headTilt={daduSpeaking ? -5 : -2}
            mouthOpen={daduMouth}
          />

          {/* Montu kneeling quietly by shattered glass */}
          <MontuCharacter
            x={875}
            y={montuY}
            pose="kneel"
            flip={false}
            lookX={-3}
            lookY={2}
            expression="sad"
            gesture="handOnHeart"
            headTilt={10}
          />

          {/* Habib venting to Dadu */}
          <HabibCharacter
            x={1240}
            y={habibY}
            flip={true}
            lookX={3}
            gamchaMode="inHand"
            expression="angry"
            gesture="plead"
            bodyLean={-4}
            headTilt={-2}
            mouthOpen={habibMouth}
          />
        </svg>
      </CameraShotRig>

      <DustMotes count={16} color="#fed7aa" />
      <CinematicVignette strength={0.28} />
    </AbsoluteFill>
  );
};
