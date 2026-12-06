import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DustMotes,
  FirelightPulse,
  SpeedLines,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import {
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  AMBIENT_LOCATIONS,
  MasterWoodenRadioProp,
  TwoStallsRoadBackdrop,
} from "../components/Backdrops";
import {
  BabluCharacter,
  DaduCharacter,
  HabibCharacter,
  KashemCharacter,
  MasterCharacter,
  MontuCharacter,
  NupurCharacter,
  groundYFor,
} from "../components/Cast";
import {
  LocationPillOverlay,
  computeActiveZoom,
} from "../components/SceneOverlays";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
} from "../storyData";

const S14_START = SCENE_TIMES.s14Start;
const localOf = (globalSec: number) =>
  Number((globalSec - S14_START).toFixed(3));
const toLocalFrame = (globalSec: number) =>
  Math.max(0, Math.round((globalSec - S14_START) * FPS));

const SCENE14_SHOTS: CameraShot[] = [
  // S76: Crowded lively stall; Habib leaps center-stage acting out his mic blunder
  {
    startSec: localOf(SHOT_TIMES.S76.startSec),
    endSec: localOf(SHOT_TIMES.S76.endSec),
    fromZoom: 1.04,
    toZoom: 1.18,
    focusX: 880,
    focusY: 480,
  },
  // S77: Everyone laughs at Habib's "চিনি দুই সের!" self-mockery
  {
    startSec: localOf(SHOT_TIMES.S77.startSec),
    endSec: localOf(SHOT_TIMES.S77.startSec) + 3.7,
    fromZoom: 1.32,
    toZoom: 1.42,
    focusX: 860,
    focusY: 475,
  },
  {
    startSec: localOf(SHOT_TIMES.S77.startSec) + 3.7,
    endSec: localOf(SHOT_TIMES.S77.endSec),
    fromZoom: 1.42,
    toZoom: 1.24,
    focusX: 960,
    focusY: 485,
  },
  // S78: Habib pulls both nails/medals off pole; Kashem admits "ভুল আইডিয়া"
  {
    startSec: localOf(SHOT_TIMES.S78.startSec),
    endSec: localOf(SHOT_TIMES.S78.startSec) + 3.3,
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 960,
    focusY: 465,
  },
  {
    startSec: localOf(SHOT_TIMES.S78.startSec) + 3.3,
    endSec: localOf(SHOT_TIMES.S78.endSec),
    fromZoom: 1.52,
    toZoom: 1.62,
    focusX: 1130,
    focusY: 475,
  },
  // S79: Montu steps forward trembling; Bablu starts "স্প্রিং মি—", Master stops him
  {
    startSec: localOf(SHOT_TIMES.S79.startSec),
    endSec: localOf(SHOT_TIMES.S79.endSec),
    fromZoom: 1.36,
    toZoom: 1.46,
    focusX: 840,
    focusY: 485,
  },
  // S80: Montu places repaired radio into Master's hands
  {
    startSec: localOf(SHOT_TIMES.S80.startSec),
    endSec: localOf(SHOT_TIMES.S80.endSec),
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 635,
    focusY: 500,
  },
  // S81: Emotional peak close-up — Master cries & hums Bhatiyali on-key
  {
    startSec: localOf(SHOT_TIMES.S81.startSec),
    endSec: localOf(SHOT_TIMES.S81.startSec) + 3.8,
    fromZoom: 1.84,
    toZoom: 1.92,
    focusX: 550,
    focusY: 470,
  },
  {
    startSec: localOf(SHOT_TIMES.S81.startSec) + 3.8,
    endSec: localOf(SHOT_TIMES.S81.endSec),
    fromZoom: 1.92,
    toZoom: 1.8,
    focusX: 575,
    focusY: 475,
  },
  // S82: Tight two-shot — Habib rests gentle hand silently on Montu's shoulder
  {
    startSec: localOf(SHOT_TIMES.S82.startSec),
    endSec: localOf(SHOT_TIMES.S82.endSec),
    fromZoom: 1.72,
    toZoom: 1.82,
    focusX: 750,
    focusY: 485,
  },
  // S83: Master hugs radio ("তোর হাতেই বাজলো") looking at Montu
  {
    startSec: localOf(SHOT_TIMES.S83.startSec),
    endSec: localOf(SHOT_TIMES.S83.endSec),
    fromZoom: 1.48,
    toZoom: 1.58,
    focusX: 640,
    focusY: 485,
  },
];

export const Scene14: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = S14_START + localSec;

  const zoom = computeActiveZoom(SCENE14_SHOTS, localSec);
  const habibMouth = getCharacterMouth("habib", globalSec);
  const kashemMouth = getCharacterMouth("kashem", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const babluMouth = getCharacterMouth("bablu", globalSec);
  const masterMouth = getCharacterMouth("master", globalSec);

  const isS76 = globalSec < SHOT_TIMES.S76.endSec;
  const isS77 =
    globalSec >= SHOT_TIMES.S77.startSec && globalSec < SHOT_TIMES.S77.endSec;
  const isS78 =
    globalSec >= SHOT_TIMES.S78.startSec && globalSec < SHOT_TIMES.S78.endSec;
  const isS79 =
    globalSec >= SHOT_TIMES.S79.startSec && globalSec < SHOT_TIMES.S79.endSec;
  const isS80 =
    globalSec >= SHOT_TIMES.S80.startSec && globalSec < SHOT_TIMES.S80.endSec;
  const isS81 =
    globalSec >= SHOT_TIMES.S81.startSec && globalSec < SHOT_TIMES.S81.endSec;
  const isS82 =
    globalSec >= SHOT_TIMES.S82.startSec && globalSec < SHOT_TIMES.S82.endSec;
  const isS83 = globalSec >= SHOT_TIMES.S83.startSec;

  const medalsRemoved = globalSec >= 467.8;

  const afternoonRim = {
    rimLightColor: "#fb923c",
    rimLightOpacity: 0.34,
  } as const;

  // S76 Habib center-stage leap (960 -> 840)
  const habibGroundY = groundYFor("habib", 695);
  const s76LeapT = interpolate(globalSec, [454.1, 454.95], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s76HabibPos = computeArcPosition(
    s76LeapT,
    { x: 960, y: habibGroundY },
    { x: 840, y: habibGroundY },
    72
  );
  const s76LandFrame = toLocalFrame(454.95);
  const s76HabibSq = computeSquashStretch(frame, s76LandFrame, FPS, 0.14);
  const s76HabibFollow = computeFollowThrough(frame, s76LandFrame, FPS, {
    delayFrames: 2,
    amplitude: 4.5,
  });

  // S76 Montu walks slightly inward (420 -> 450)
  const s76MontuX = interpolate(localSec, [0, 2.0], [420, 450], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#1e1b4b",
      }}
    >
      <CameraShotRig shots={SCENE14_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          <TwoStallsRoadBackdrop
            lighting="afternoon"
            medalState={medalsRemoved ? "removed" : "both"}
            montuTinUnderBench={true}
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS.BG07_day}
            cameraZoom={zoom}
            scatterAtFrames={[toLocalFrame(454.1)]}
            fps={FPS}
          />

          {/* S76: Crowded stall; Habib leaps center-stage acting out his mic story */}
          {isS76 && (
            <g>
              <DaduCharacter
                x={360}
                y={groundYFor("dadu", 695)}
                withCane={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
              <MontuCharacter
                x={s76MontuX}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="sad"
                gesture="plead"
                {...afternoonRim}
              />
              <MasterWoodenRadioProp
                x={s76MontuX + 34}
                y={566}
                scale={0.68}
                openShell={false}
              />
              <MasterCharacter
                x={550}
                y={groundYFor("master", 695)}
                lookX={3}
                expression="neutral"
                gesture="handOnHeart"
                {...afternoonRim}
              />
              <HabibCharacter
                x={s76HabibPos.x}
                y={s76HabibPos.y}
                lookX={-3}
                expression="relieved"
                gesture={s76LeapT < 1 ? "armsOutPanic" : "waveOff"}
                gamchaMode="inHand"
                pocketPapers={0}
                squashX={s76HabibSq.scaleX}
                squashY={s76HabibSq.scaleY}
                followThroughLag={s76HabibFollow}
                mouthOpen={habibMouth}
                {...afternoonRim}
              />
              <KashemCharacter
                x={1260}
                y={groundYFor("kashem", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                {...afternoonRim}
              />
              <BabluCharacter
                x={1390}
                y={groundYFor("bablu", 695)}
                flip={true}
                lookX={3}
                expression="shocked"
                gesture="idle"
                {...afternoonRim}
              />
              <NupurCharacter
                x={1490}
                y={groundYFor("nupur", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
            </g>
          )}

          {/* S77: Everyone laughs warmly at Habib's "চিনি দুই সের!" pantomime */}
          {isS77 && (
            <g>
              <DaduCharacter
                x={360}
                y={groundYFor("dadu", 695)}
                withCane={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                {...afternoonRim}
              />
              <MontuCharacter
                x={450}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
              <MasterWoodenRadioProp
                x={484}
                y={566}
                scale={0.68}
                openShell={false}
              />
              <MasterCharacter
                x={550}
                y={groundYFor("master", 695)}
                lookX={3}
                headTilt={-3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
              <HabibCharacter
                x={840}
                y={groundYFor("habib", 695)}
                lookX={globalSec >= 462.5 ? 3 : -3}
                expression="relieved"
                gesture={globalSec >= 462.5 ? "armsOutPanic" : "waveOff"}
                gamchaMode="inHand"
                pocketPapers={0}
                headTilt={-4}
                mouthOpen={habibMouth}
                {...afternoonRim}
              />
              <KashemCharacter
                x={1260}
                y={groundYFor("kashem", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="handOnHeart"
                headTilt={-3}
                {...afternoonRim}
              />
              <BabluCharacter
                x={1390}
                y={groundYFor("bablu", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="plead"
                {...afternoonRim}
              />
              <NupurCharacter
                x={1490}
                y={groundYFor("nupur", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                headTilt={4}
                gesture="idle"
                {...afternoonRim}
              />
            </g>
          )}

          {/* S78: Habib pulls both nails/items off pole; Kashem admits "ভুল আইডিয়া" */}
          {isS78 && (
            <g>
              <MasterCharacter
                x={545}
                y={groundYFor("master", 695)}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
              <MontuCharacter
                x={450}
                y={groundYFor("montu", 695)}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
              <MasterWoodenRadioProp
                x={484}
                y={566}
                scale={0.68}
                openShell={false}
              />
              <HabibCharacter
                x={940}
                y={groundYFor("habib", 695)}
                lookX={3}
                expression="relieved"
                gesture={globalSec < 469.5 ? "comfortReach" : "idle"}
                gamchaMode="shoulder"
                pocketPapers={medalsRemoved ? 2 : 0}
                mouthOpen={habibMouth}
                {...afternoonRim}
              />
              <KashemCharacter
                x={1190}
                y={groundYFor("kashem", 695)}
                flip={true}
                lookX={3}
                expression="ashamed"
                headTilt={8}
                gesture="handOnHeart"
                mouthOpen={kashemMouth}
                {...afternoonRim}
              />
              <BabluCharacter
                x={1390}
                y={groundYFor("bablu", 695)}
                flip={true}
                lookX={3}
                expression="neutral"
                gesture="idle"
                {...afternoonRim}
              />
              <NupurCharacter
                x={1490}
                y={groundYFor("nupur", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
            </g>
          )}

          {/* S79: Montu steps forward trembling; Bablu starts "স্প্রিং মি—", Master stops him */}
          {isS79 && (
            <g>
              <DaduCharacter
                x={360}
                y={groundYFor("dadu", 695)}
                withCane={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
              <MasterCharacter
                x={520}
                y={groundYFor("master", 695)}
                lookX={3}
                expression="neutral"
                gesture="comfortReach"
                mouthOpen={masterMouth}
                {...afternoonRim}
              />
              <MontuCharacter
                x={730}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={3}
                tremble={true}
                expression="scared"
                gesture="plead"
                {...afternoonRim}
              />
              <MasterWoodenRadioProp
                x={688}
                y={566}
                scale={0.7}
                openShell={false}
              />
              <HabibCharacter
                x={940}
                y={groundYFor("habib", 695)}
                lookX={-3}
                expression="gentle"
                gesture="idle"
                gamchaMode="shoulder"
                pocketPapers={2}
                {...afternoonRim}
              />
              <KashemCharacter
                x={1220}
                y={groundYFor("kashem", 695)}
                flip={true}
                lookX={3}
                expression="neutral"
                gesture="idle"
                {...afternoonRim}
              />
              <BabluCharacter
                x={1350}
                y={groundYFor("bablu", 695)}
                flip={true}
                lookX={3}
                expression="shocked"
                gesture="plead"
                mouthOpen={babluMouth}
                {...afternoonRim}
              />
            </g>
          )}

          {/* S80: Montu places MasterWoodenRadioProp into Master's hands & turns knob */}
          {isS80 && (
            <g>
              <DaduCharacter
                x={360}
                y={groundYFor("dadu", 695)}
                withCane={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
              <MasterCharacter
                x={550}
                y={groundYFor("master", 695)}
                lookX={3}
                expression="gentle"
                gesture="plead"
                {...afternoonRim}
              />
              <MasterWoodenRadioProp
                x={604}
                y={566}
                scale={0.74}
                openShell={false}
                springState="new"
                playing={globalSec >= 482.5}
              />
              <MontuCharacter
                x={710}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={3}
                expression="gentle"
                gesture="comfortReach"
                mouthOpen={montuMouth}
                {...afternoonRim}
              />
              <HabibCharacter
                x={940}
                y={groundYFor("habib", 695)}
                lookX={-3}
                expression="gentle"
                gesture="handOnHeart"
                gamchaMode="shoulder"
                pocketPapers={2}
                {...afternoonRim}
              />
            </g>
          )}

          {/* S81: Emotional peak close-up — Master cries & hums Bhatiyali on-key */}
          {isS81 && (
            <g>
              <MasterCharacter
                x={550}
                y={groundYFor("master", 695)}
                lookX={3}
                expression="gentle"
                tears={true}
                headTilt={-5}
                gesture="handOnHeart"
                mouthOpen={masterMouth}
                {...afternoonRim}
              />
              <MasterWoodenRadioProp
                x={608}
                y={578}
                scale={0.74}
                rot={5}
                openShell={false}
                springState="new"
                playing={true}
              />
              <MontuCharacter
                x={710}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={3}
                expression="relieved"
                gesture="idle"
                {...afternoonRim}
              />
            </g>
          )}

          {/* S82: Tight two-shot — Habib rests gentle hand silently on Montu's shoulder */}
          {isS82 && (
            <g>
              <MasterCharacter
                x={550}
                y={groundYFor("master", 695)}
                lookX={3}
                expression="gentle"
                tears={true}
                gesture="handOnHeart"
                {...afternoonRim}
              />
              <MasterWoodenRadioProp
                x={608}
                y={578}
                scale={0.74}
                rot={5}
                openShell={false}
                springState="new"
                playing={true}
              />
              <MontuCharacter
                x={690}
                y={groundYFor("montu", 695)}
                lookX={3}
                tears={true}
                expression="relieved"
                gesture="handOnHeart"
                headTilt={-3}
                {...afternoonRim}
              />
              <HabibCharacter
                x={820}
                y={groundYFor("habib", 695)}
                lookX={-3}
                expression="gentle"
                gesture="reachLeft"
                gamchaMode="shoulder"
                pocketPapers={2}
                mouthOpen={0}
                {...afternoonRim}
              />
            </g>
          )}

          {/* S83: Master hugs radio ("তোর হাতেই বাজলো") looking warmly at Montu */}
          {isS83 && (
            <g>
              <DaduCharacter
                x={360}
                y={groundYFor("dadu", 695)}
                withCane={true}
                lookX={3}
                expression="gentle"
                gesture="idle"
                {...afternoonRim}
              />
              <MasterCharacter
                x={550}
                y={groundYFor("master", 695)}
                lookX={3}
                expression="gentle"
                tears={true}
                gesture="handOnHeart"
                mouthOpen={masterMouth}
                {...afternoonRim}
              />
              <MasterWoodenRadioProp
                x={608}
                y={578}
                scale={0.74}
                rot={5}
                openShell={false}
                springState="new"
                playing={true}
              />
              <MontuCharacter
                x={730}
                y={groundYFor("montu", 695)}
                flip={true}
                lookX={3}
                tears={true}
                expression="relieved"
                gesture="plead"
                {...afternoonRim}
              />
              <HabibCharacter
                x={880}
                y={groundYFor("habib", 695)}
                lookX={-3}
                expression="relieved"
                gesture="idle"
                gamchaMode="shoulder"
                pocketPapers={2}
                {...afternoonRim}
              />
            </g>
          )}
        </svg>

        {isS76 && (
          <SpeedLines
            startFrame={toLocalFrame(454.1)}
            durationFrames={7}
            direction="radial"
            color="#fef08a"
            opacity={0.68}
          />
        )}
        {isS81 && <FirelightPulse intensity={0.2} />}
        <DustMotes count={isS81 ? 24 : 14} color="#fde68a" />
      </CameraShotRig>

      <CinematicVignette strength={isS81 ? 0.42 : 0.28} />
      <LocationPillOverlay globalSec={globalSec} sceneStartSec={S14_START} />
    </div>
  );
};
