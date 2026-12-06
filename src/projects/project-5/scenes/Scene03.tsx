import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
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
  computeAnticipation,
  computeArcPosition,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  HabibCharacter,
  KashemCharacter,
  MontuCharacter,
  NupurCharacter,
  ShaplaCharacter,
  groundYFor,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  MasterWoodenRadioProp,
  ScrewdriverProp,
  SpringProp,
  TeaCupProp,
  TwoStallsRoadBackdrop,
} from "../components/Backdrops";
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

const SCENE_START = SCENE_TIMES.s3Start;
const toLocalSec = (gSec: number) => Number((gSec - SCENE_START).toFixed(3));
const toLocalFrame = (gSec: number) => Math.round((gSec - SCENE_START) * FPS);

const MiddleBenchTopOverlay: React.FC = () => (
  <g>
    <rect
      x={782}
      y={626}
      width={356}
      height={22}
      rx={5}
      fill="#92400e"
      stroke="#0f172a"
      strokeWidth={4}
    />
    <line x1={792} y1={636} x2={1128} y2={636} stroke="#451a03" strokeWidth={2.2} opacity={0.5} />
  </g>
);

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_START + localSec;

  const montuMouth = getCharacterMouth("montu", globalSec);
  const daduMouth = getCharacterMouth("dadu", globalSec);
  const kashemMouth = getCharacterMouth("kashem", globalSec);
  const habibMouth = getCharacterMouth("habib", globalSec);

  const montuY = groundYFor("montu", 695);
  const daduY = groundYFor("dadu", 695);
  const kashemY = groundYFor("kashem", 695);
  const habibY = groundYFor("habib", 695);
  const nupurY = groundYFor("nupur", 695);
  const shaplaY = groundYFor("shapla", 695);

  const ambientBg07 = AMBIENT_LOCATIONS.BG07_day;

  // S13 (73.04s – 79.66s): Montu opens radio on middle bench; Dadu & Kashem flank; Nupur & Shapla peek left
  if (globalSec < SHOT_TIMES.S13.endSec) {
    const cut1End = 76.5;
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S13.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.16,
        toZoom: 1.26,
        focusX: 840,
        focusY: 485,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S13.endSec),
        fromZoom: 1.5,
        toZoom: 1.62,
        focusX: 960,
        focusY: 495,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const twistAngle = Math.sin(frame * 0.45) * 8;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="afternoon" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood="calm"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            {/* Nupur & Shapla peeking from left corner */}
            <NupurCharacter
              x={340}
              y={nupurY}
              flip={false}
              lookX={3}
              expression="gentle"
              gesture="idle"
              headTilt={-3}
            />
            <ShaplaCharacter
              x={460}
              y={shaplaY}
              flip={false}
              lookX={3}
              expression="neutral"
              gesture="handOnHeart"
              headTilt={4}
            />

            {/* Dadu & Kashem flanking middle bench */}
            <DaduCharacter
              x={770}
              y={daduY}
              flip={false}
              lookX={3}
              withCane={true}
              expression="gentle"
              gesture="comfortReach"
              headTilt={4}
              mouthOpen={daduMouth}
            />
            <KashemCharacter
              x={1175}
              y={kashemY}
              flip={true}
              lookX={3}
              expression="neutral"
              gesture="idle"
              headTilt={-3}
            />

            {/* Montu leaning over open radio with screwdriver */}
            <MontuCharacter
              x={960}
              y={montuY}
              flip={false}
              lookX={1}
              lookY={2}
              bodyLean={7}
              headTilt={8}
              expression="neutral"
              gesture="comfortReach"
              mouthOpen={montuMouth}
            />

            <MiddleBenchTopOverlay />
            <MasterWoodenRadioProp
              x={960}
              y={592}
              scale={0.92}
              openShell={true}
              springState="worn"
            />
            <ScrewdriverProp
              x={992}
              y={576}
              scale={0.85}
              rot={28 + twistAngle}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef3c7" />
        <CinematicVignette strength={0.22} />
        <LocationPillOverlay globalSec={globalSec} sceneStartSec={SCENE_START} />
      </AbsoluteFill>
    );
  }

  // S14 (79.66s – 89.17s): Kashem & Habib hold TeaCupProp, laughing & bragging
  if (globalSec < SHOT_TIMES.S14.endSec) {
    const cut1End = 84.3;
    const isHabibTurn = globalSec >= cut1End;
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S14.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.48,
        toZoom: 1.58,
        focusX: 1265,
        focusY: 465,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S14.endSec),
        fromZoom: 1.54,
        toZoom: 1.66,
        focusX: 1320,
        focusY: 465,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="afternoon" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood="calm"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            <KashemCharacter
              x={1190}
              y={kashemY}
              flip={true}
              lookX={3}
              expression="relieved"
              gesture={isHabibTurn ? "handOnHeart" : "waveOff"}
              headTilt={-4}
              mouthOpen={kashemMouth}
            />
            <TeaCupProp
              x={1232}
              y={544}
              scale={0.9}
              variant="glass"
              hasTea={true}
              steam={true}
              heldByHand="left"
            />

            <HabibCharacter
              x={1370}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode="shoulder"
              pocketPapers={1}
              expression={isHabibTurn ? "relieved" : "gentle"}
              gesture={isHabibTurn ? "waveOff" : "idle"}
              bodyLean={isHabibTurn ? -5 : 0}
              mouthOpen={habibMouth}
            />
            <TeaCupProp
              x={1324}
              y={556}
              scale={0.9}
              variant="glass"
              hasTea={true}
              steam={true}
              heldByHand="right"
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={14} color="#fef3c7" />
        <CinematicVignette strength={0.22} />
      </AbsoluteFill>
    );
  }

  // S15 (89.17s – 91.70s): Tight shot on Montu + open radio; SpringProp launches parabolically right!
  if (globalSec < SHOT_TIMES.S15.endSec) {
    const launchSec = 89.58;
    const launchFrame = toLocalFrame(launchSec);
    const hasLaunched = globalSec >= launchSec;

    const ant = computeAnticipation(frame, launchFrame, FPS, {
      windupFrames: 7,
      windupAmount: 6,
      squashAmount: 0.14,
    });
    const jumpSquash = computeSquashStretch(frame, launchFrame, FPS, 0.15);

    const springT = interpolate(
      globalSec,
      [launchSec, SHOT_TIMES.S15.endSec - 0.15],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const springPos = computeArcPosition(
      springT,
      { x: 990, y: 586 },
      { x: 1410, y: 390 },
      165
    );

    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S15.startSec),
        endSec: toLocalSec(SHOT_TIMES.S15.endSec),
        fromZoom: 1.66,
        toZoom: 1.78,
        focusX: 980,
        focusY: 510,
        shakeEvents: [
          { startFrame: launchFrame, durationFrames: 8, intensity: 9 },
        ],
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="afternoon" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood="tense"
              scatterAtFrames={[launchFrame]}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            <MontuCharacter
              x={960}
              y={montuY}
              flip={false}
              lookX={hasLaunched ? 3 : 0}
              lookY={hasLaunched ? -2 : 2}
              expression={hasLaunched ? "shocked" : "neutral"}
              gesture={hasLaunched ? "armsOutPanic" : "comfortReach"}
              bodyLean={hasLaunched ? -8 : 8 + ant.offset * 0.5}
              headTilt={hasLaunched ? -8 : 8}
              squashX={hasLaunched ? jumpSquash.scaleX : ant.squashX}
              squashY={hasLaunched ? jumpSquash.scaleY : ant.squashY}
            />

            <MiddleBenchTopOverlay />
            <MasterWoodenRadioProp
              x={960}
              y={592}
              scale={0.92}
              openShell={true}
              springState={hasLaunched ? "missing" : "worn"}
            />

            {!hasLaunched ? (
              <ScrewdriverProp x={990} y={576} scale={0.85} rot={24} />
            ) : (
              <SpringProp
                x={springPos.x}
                y={springPos.y}
                scale={0.95}
                rot={springT * 680}
                sprung={true}
              />
            )}
          </svg>
        </CameraShotRig>

        <SpeedLines
          startFrame={launchFrame}
          durationFrames={6}
          direction="right"
          color="#fef08a"
          opacity={0.78}
        />
        <CinematicVignette strength={0.28} />
      </AbsoluteFill>
    );
  }

  // S16 (91.70s – 94.30s): Cut to Kashem; spring hits & snags on sunglasses!
  if (globalSec < SHOT_TIMES.S16.endSec) {
    const hitSec = 92.05;
    const hitFrame = toLocalFrame(hitSec);
    const hasHit = globalSec >= hitSec;

    const hitSquash = computeSquashStretch(frame, hitFrame, FPS, 0.16);
    const incomingT = interpolate(
      globalSec,
      [SHOT_TIMES.S16.startSec, hitSec],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const incomingPos = computeArcPosition(
      incomingT,
      { x: 1020, y: 410 },
      { x: 1195, y: 392 },
      35
    );

    const shakeEvents: ShakeEvent[] = [
      { startFrame: hitFrame, durationFrames: 11, intensity: 12 },
    ];
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S16.startSec),
        endSec: toLocalSec(SHOT_TIMES.S16.endSec),
        fromZoom: 1.72,
        toZoom: 1.82,
        focusX: 1190,
        focusY: 445,
        shakeEvents,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="afternoon" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood="tense"
              scatterAtFrames={[hitFrame]}
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            <KashemCharacter
              x={1190}
              y={kashemY}
              flip={true}
              lookX={3}
              springOnGlasses={hasHit}
              expression={hasHit ? "shocked" : "neutral"}
              gesture={hasHit ? "armsOutPanic" : "idle"}
              sweatDrop={hasHit}
              headTilt={hasHit ? -8 : 0}
              bodyLean={hasHit ? 7 : 0}
              squashX={hitSquash.scaleX}
              squashY={hitSquash.scaleY}
            />

            {!hasHit && (
              <SpringProp
                x={incomingPos.x}
                y={incomingPos.y}
                scale={0.85}
                rot={incomingT * 360}
                sprung={true}
              />
            )}
          </svg>
        </CameraShotRig>

        <SpeedLines
          startFrame={hitFrame}
          durationFrames={5}
          direction="radial"
          color="#fef08a"
          opacity={0.72}
        />
        <CinematicVignette strength={0.3} />
      </AbsoluteFill>
    );
  }

  // S17 (94.30s – 97.42s): Cut to Montu with sootFace & smoking radio!
  if (globalSec < SHOT_TIMES.S17.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S17.startSec),
        endSec: toLocalSec(SHOT_TIMES.S17.endSec),
        fromZoom: 1.7,
        toZoom: 1.78,
        focusX: 915,
        focusY: 465,
        handheldIntensity: 2.2,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="afternoon" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood="tense"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            <DaduCharacter
              x={725}
              y={daduY}
              flip={false}
              lookX={3}
              withCane={true}
              expression="shocked"
              gesture="comfortReach"
            />

            <MontuCharacter
              x={875}
              y={montuY}
              flip={false}
              lookX={2}
              sootFace={true}
              expression="scared"
              gesture="handsOnHead"
              tremble={true}
              sweatDrop={true}
            />

            <MiddleBenchTopOverlay />
            <MasterWoodenRadioProp
              x={990}
              y={605}
              scale={0.8}
              openShell={true}
              springState="missing"
              sootSmoke={true}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={16} color="#94a3b8" />
        <CinematicVignette strength={0.34} />
      </AbsoluteFill>
    );
  }

  // S18 (97.42s – 104.27s): Kashem holds SpringProp up laughing; Habib joins in!
  if (globalSec < SHOT_TIMES.S18.endSec) {
    const cut1End = 101.0;
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S18.startSec),
        endSec: toLocalSec(cut1End),
        fromZoom: 1.54,
        toZoom: 1.66,
        focusX: 1210,
        focusY: 465,
      },
      {
        startSec: toLocalSec(cut1End),
        endSec: toLocalSec(SHOT_TIMES.S18.endSec),
        fromZoom: 1.52,
        toZoom: 1.64,
        focusX: 1310,
        focusY: 470,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="afternoon" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood="calm"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            <KashemCharacter
              x={1190}
              y={kashemY}
              flip={true}
              lookX={3}
              expression="relieved"
              gesture="comfortReach"
              headTilt={-5}
              mouthOpen={kashemMouth}
            />
            <SpringProp
              x={1130}
              y={492}
              scale={0.95}
              rot={-16}
              sprung={true}
            />

            <HabibCharacter
              x={1370}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode="shoulder"
              pocketPapers={1}
              expression="relieved"
              gesture="waveOff"
              bodyLean={-5}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef3c7" />
        <CinematicVignette strength={0.26} />
      </AbsoluteFill>
    );
  }

  // S19 (104.27s – 109.76s): Habib points ("মিস্তিরি না—স্প্রিং মিয়া! টিং!")
  if (globalSec < SHOT_TIMES.S19.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S19.startSec),
        endSec: toLocalSec(SHOT_TIMES.S19.endSec),
        fromZoom: 1.58,
        toZoom: 1.7,
        focusX: 1300,
        focusY: 465,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="afternoon" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood="calm"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            <KashemCharacter
              x={1175}
              y={kashemY}
              flip={true}
              lookX={3}
              expression="gentle"
              gesture="handOnHeart"
            />
            <SpringProp
              x={1126}
              y={525}
              scale={0.9}
              rot={10}
              sprung={true}
            />

            <HabibCharacter
              x={1355}
              y={habibY}
              flip={true}
              lookX={3}
              gamchaMode="shoulder"
              pocketPapers={1}
              expression="relieved"
              gesture="waveOff"
              pointingRight={true}
              headTilt={-4}
              mouthOpen={habibMouth}
            />
          </svg>
        </CameraShotRig>
        <DustMotes count={12} color="#fef3c7" />
        <CinematicVignette strength={0.28} />
      </AbsoluteFill>
    );
  }

  // S20 (109.76s – 113.21s): Tight close-up on soot-faced Montu forced smile ("হে হে… স্প্রিং মিয়া…")
  if (globalSec < SHOT_TIMES.S20.endSec) {
    const shots: CameraShot[] = [
      {
        startSec: toLocalSec(SHOT_TIMES.S20.startSec),
        endSec: toLocalSec(SHOT_TIMES.S20.endSec),
        fromZoom: 1.84,
        toZoom: 1.92,
        focusX: 960,
        focusY: 440,
      },
    ];
    const zoom = computeActiveZoom(shots, localSec);
    const trembleRot = Math.sin(frame * 1.9) * 3;

    return (
      <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <TwoStallsRoadBackdrop lighting="afternoon" medalState="none" />
            <AmbientSceneLayer
              setting={ambientBg07.setting}
              mood="sad"
              cameraZoom={zoom}
              fps={FPS}
              wallY={ambientBg07.wallY}
              groundY={ambientBg07.groundY}
            />

            <MontuCharacter
              x={960}
              y={montuY}
              flip={false}
              lookX={2}
              sootFace={true}
              expression="sad"
              gesture="comfortReach"
              headTilt={6}
              tremble={true}
              mouthOpen={montuMouth}
            />
            <ScrewdriverProp
              x={1016}
              y={534}
              scale={0.78}
              rot={-22 + trembleRot}
            />

            <MiddleBenchTopOverlay />
            <MasterWoodenRadioProp
              x={960}
              y={620}
              scale={0.78}
              openShell={true}
              springState="missing"
              sootSmoke={true}
            />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.36} />
      </AbsoluteFill>
    );
  }

  // S21 (113.21s – 117.18s): Corner two-shot of Nupur & Shapla NOT laughing
  const shotsS21: CameraShot[] = [
    {
      startSec: toLocalSec(SHOT_TIMES.S21.startSec),
      endSec: toLocalSec(SHOT_TIMES.S21.endSec),
      fromZoom: 1.5,
      toZoom: 1.6,
      focusX: 400,
      focusY: 500,
    },
  ];
  const zoomS21 = computeActiveZoom(shotsS21, localSec);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={shotsS21} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <TwoStallsRoadBackdrop lighting="afternoon" medalState="none" />
          <AmbientSceneLayer
            setting={ambientBg07.setting}
            mood="sad"
            cameraZoom={zoomS21}
            fps={FPS}
            wallY={ambientBg07.wallY}
            groundY={ambientBg07.groundY}
          />

          <NupurCharacter
            x={340}
            y={nupurY}
            flip={false}
            lookX={3}
            expression="sad"
            gesture="idle"
            headTilt={6}
          />
          <ShaplaCharacter
            x={460}
            y={shaplaY}
            flip={false}
            lookX={3}
            expression="neutral"
            gesture="handOnHeart"
            headTilt={4}
          />
        </svg>
      </CameraShotRig>
      <CinematicVignette strength={0.32} />
    </AbsoluteFill>
  );
};
