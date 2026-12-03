import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { CinematicVignette, FirelightPulse } from "../../../components/Atmosphere";
import { Firefighter, KarimSaheb, Rakib, Sajal, Worker } from "../components/Cast";
import {
  WarehouseExteriorBackdrop,
  WarehouseForegroundSilhouettes,
  WarehouseInteriorBackdrop,
} from "../components/Backdrops";
import {
  ElectricSparkBurst,
  EmbersOverlay,
  EmergencyStrobeOverlay,
  FireFloorReflection,
  FlameCluster,
  SmokePlumes,
} from "../components/FireVfx";
import { FPS, getCharacterMouth, SCENE_TIMES } from "../storyData";

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;

  const karimMouth = getCharacterMouth("villain", globalSec);
  const sajalMouth = getCharacterMouth("deep", globalSec);
  const rakibMouth = getCharacterMouth("male", globalSec);
  const workerMouth = getCharacterMouth("elder", globalSec);

  // Beat A (0..10.4s): Night inside warehouse checking accounts
  if (localSec < 10.4) {
    const shots: CameraShot[] = [
      { startSec: 0, endSec: 5.2, fromZoom: 1.02, toZoom: 1.12, focusX: 930, focusY: 485 },
      { startSec: 5.2, endSec: 10.4, fromZoom: 1.52, toZoom: 1.66, focusX: 880, focusY: 475 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseInteriorBackdrop frayedWires={true} />
            <KarimSaheb x={780} y={540} scale={1.08} expression="neutral" lookX={3} />
            <Sajal x={1080} y={548} scale={1.06} expression="gentle" headTilt={-3} lookX={-3} />
            <WarehouseForegroundSilhouettes />
          </svg>
        </CameraShotRig>
        <CinematicVignette strength={0.45} />
      </div>
    );
  }

  // Beat B (10.4..18.8s): Electrical short-circuit spark & fire erupts — distinct non-twin reactions
  if (localSec < 18.8) {
    const sparkOn = localSec < 14.5;
    const fireScale = interpolate(localSec, [12.0, 18.8], [0.25, 1.45], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const shots: CameraShot[] = [
      { startSec: 10.4, endSec: 13.5, fromZoom: 1.65, toZoom: 1.88, focusX: 965, focusY: 430, handheldIntensity: 10 },
      { startSec: 13.5, endSec: 16.0, fromZoom: 1.85, toZoom: 2.02, focusX: 680, focusY: 465, handheldIntensity: 14 },
      { startSec: 16.0, endSec: 18.8, fromZoom: 1.85, toZoom: 2.02, focusX: 1220, focusY: 470, handheldIntensity: 14 },
    ];
    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig
          shots={shots}
          fps={FPS}
          shakeEvents={[
            { startFrame: Math.round(10.5 * FPS), durationFrames: 20, intensity: 14 },
            { startFrame: Math.round(15.0 * FPS), durationFrames: 20, intensity: 12 },
          ]}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseInteriorBackdrop dark={true} frayedWires={true} />
            <ElectricSparkBurst x={965} y={445} active={sparkOn} />
            {localSec > 12.0 && (
              <>
                <FireFloorReflection x={960} y={725} rx={300} />
                <FlameCluster x={960} y={690} scale={fireScale} variant={1} charredBase={true} />
                <FlameCluster x={780} y={700} scale={fireScale * 0.9} variant={2} charredBase={true} />
                <FlameCluster x={1150} y={700} scale={fireScale * 0.95} variant={3} charredBase={true} />
                <SmokePlumes density={12} originX={960} originY={580} />
              </>
            )}
            <KarimSaheb
              x={680}
              y={550}
              scale={1.06}
              expression="scared"
              gesture="coverFace"
              bodyLean={-6}
              tremble={true}
              sweatDrop={true}
              rimLightColor="#fb923c"
              rimLightOpacity={0.74}
              lookX={3}
            />
            <Sajal
              x={1220}
              y={555}
              scale={1.05}
              expression="sad"
              gesture="armsOutPanic"
              bodyLean={5}
              tremble={localSec > 13.5}
              sweatDrop={true}
              rimLightColor="#fb923c"
              rimLightOpacity={0.74}
              lookX={-3}
            />
            <WarehouseForegroundSilhouettes />
          </svg>
          <EmbersOverlay count={26} />
        </CameraShotRig>
        <FirelightPulse intensity={0.28} />
        <CinematicVignette strength={0.58} />
      </div>
    );
  }

  // Beat C (18.8..49.8s): Trapped inside — distinct poses (no twin acting!), flames on crates + behind/front depth
  if (localSec < 49.8) {
    const cratesFallen = localSec >= 32.0;
    const shots: CameraShot[] = [
      { startSec: 18.8, endSec: 25.0, fromZoom: 1.15, toZoom: 1.28, focusX: 930, focusY: 485, handheldIntensity: 14 },
      { startSec: 25.0, endSec: 29.0, fromZoom: 1.85, toZoom: 2.02, focusX: 1050, focusY: 465, handheldIntensity: 18 },
      { startSec: 29.0, endSec: 34.5, fromZoom: 1.2, toZoom: 1.34, focusX: 1200, focusY: 510, handheldIntensity: 20 },
      { startSec: 34.5, endSec: 41.5, fromZoom: 1.88, toZoom: 2.05, focusX: 810, focusY: 460, handheldIntensity: 18 },
      { startSec: 41.5, endSec: 45.5, fromZoom: 1.88, toZoom: 2.05, focusX: 1050, focusY: 465, handheldIntensity: 16 },
      { startSec: 45.5, endSec: 49.8, fromZoom: 1.22, toZoom: 1.38, focusX: 930, focusY: 490, handheldIntensity: 16 },
    ];

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig
          shots={shots}
          fps={FPS}
          shakeEvents={[
            { startFrame: Math.round(32.2 * FPS), durationFrames: 26, intensity: 18 },
          ]}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseInteriorBackdrop dark={true} frayedWires={false} />
            <FireFloorReflection x={810} y={725} rx={260} />
            <FireFloorReflection x={1050} y={725} rx={240} />
            {/* Background flames burning on cargo crates (different variants & charred bases) */}
            <FlameCluster x={230} y={480} scale={1.15} variant={1} charredBase={true} />
            <FlameCluster x={440} y={695} scale={1.45} variant={2} charredBase={true} />
            <FlameCluster x={1590} y={490} scale={1.2} variant={3} charredBase={true} />

            {cratesFallen && (
              <g transform="translate(1240, 490) rotate(-14)">
                <rect x={0} y={0} width={175} height={165} fill="#92400e" stroke="#0f172a" strokeWidth={5} />
                <rect x={140} y={35} width={150} height={140} fill="#b45309" stroke="#0f172a" strokeWidth={5} />
              </g>
            )}

            <KarimSaheb
              x={810}
              y={545}
              scale={1.08}
              expression="scared"
              gesture={karimMouth > 0.15 ? "plead" : "cough"}
              bodyLean={-5}
              tremble={true}
              sweatDrop={true}
              rimLightColor="#fb923c"
              rimLightOpacity={0.76}
              mouthOpen={karimMouth}
              lookX={3}
            />
            <Sajal
              x={1050}
              y={550}
              scale={1.06}
              expression={localSec > 43 ? "sad" : "scared"}
              gesture={localSec > 43 ? "reachLeft" : "handsOnHead"}
              bodyLean={6}
              tremble={localSec % 0.6 > 0.2}
              sweatDrop={true}
              rimLightColor="#fb923c"
              rimLightOpacity={0.76}
              mouthOpen={sajalMouth}
              lookX={-3}
            />

            {/* Foreground corner flames & smoke for depth */}
            <FlameCluster x={1380} y={712} scale={1.3} variant={0} charredBase={true} />
            <FlameCluster x={165} y={720} scale={1.55} variant={2} charredBase={true} />
            <SmokePlumes density={22} originX={960} originY={540} />
            <WarehouseForegroundSilhouettes />
          </svg>
          <EmbersOverlay count={40} />
        </CameraShotRig>
        <FirelightPulse intensity={0.32} />
        <CinematicVignette strength={0.6} />
      </div>
    );
  }

  // Beat D (49.8..74.0s): Exterior panic — Rakib sprints in & urgently directs worker (no twin acting)
  if (localSec < 74.0) {
    const rakibX =
      localSec < 59.5
        ? interpolate(localSec, [49.8, 59.5], [160, 740], { extrapolateRight: "clamp" })
        : 740;
    const isRunning = localSec >= 54.0 && localSec < 59.5;
    const shots: CameraShot[] = [
      { startSec: 49.8, endSec: 54.5, fromZoom: 1.05, toZoom: 1.15, focusX: 960, focusY: 480, handheldIntensity: 10 },
      { startSec: 54.5, endSec: 60.5, fromZoom: 1.32, toZoom: 1.48, focusX: rakibX, focusY: 490, handheldIntensity: 14 },
      { startSec: 60.5, endSec: 64.5, fromZoom: 1.78, toZoom: 1.94, focusX: 740, focusY: 470, handheldIntensity: 10 },
      { startSec: 64.5, endSec: 70.0, fromZoom: 1.78, toZoom: 1.94, focusX: 1160, focusY: 470, handheldIntensity: 10 },
      { startSec: 70.0, endSec: 74.0, fromZoom: 1.22, toZoom: 1.35, focusX: 950, focusY: 485, handheldIntensity: 12 },
    ];

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig shots={shots} fps={FPS}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseExteriorBackdrop timeOfDay="night" onFire={true} />
            <FireFloorReflection x={910} y={735} rx={340} />
            <FlameCluster x={810} y={692} scale={1.15} variant={1} charredBase={true} />
            <FlameCluster x={910} y={692} scale={1.25} variant={3} charredBase={true} />
            <FlameCluster x={1010} y={692} scale={1.1} variant={2} charredBase={true} />
            <FlameCluster x={170} y={560} scale={0.95} variant={0} charredBase={true} />
            <FlameCluster x={260} y={565} scale={1.05} variant={2} charredBase={true} />
            <SmokePlumes density={18} originX={960} originY={360} />

            <Rakib
              x={rakibX}
              y={550}
              scale={1.04}
              pose={isRunning ? "sideRun" : "front"}
              walkPhase={isRunning ? frame * 0.42 : 0}
              expression="scared"
              gesture={!isRunning ? "comfortReach" : "idle"}
              bodyLean={!isRunning ? 5 : 0}
              tears={true}
              sweatDrop={true}
              rimLightColor="#fb923c"
              rimLightOpacity={0.64}
              mouthOpen={rakibMouth}
              lookX={3}
            />
            <Worker
              x={1160}
              y={550}
              scale={1.04}
              expression="crying"
              gesture="armsOutPanic"
              bodyLean={-4}
              tremble={true}
              sweatDrop={true}
              rimLightColor="#fb923c"
              rimLightOpacity={0.64}
              mouthOpen={workerMouth}
              lookX={-3}
            />
          </svg>
          <EmbersOverlay count={28} />
        </CameraShotRig>
        <FirelightPulse intensity={0.22} />
        <CinematicVignette strength={0.5} />
      </div>
    );
  }

  // Beat E (74.0..139.9s): Back-door rescue — distinct poses & charred warehouse flames
  if (localSec < 139.9) {
    const clearingCrates = localSec >= 118.0;
    const crateShift = clearingCrates
      ? interpolate(localSec, [118.0, 134.0], [0, 260], { extrapolateRight: "clamp" })
      : 0;
    const rushX =
      localSec < 92.5
        ? interpolate(localSec, [74.0, 92.5], [320, 1080], { extrapolateRight: "clamp" })
        : 1080;
    const shots: CameraShot[] = [
      { startSec: 74.0, endSec: 92.5, fromZoom: 1.24, toZoom: 1.42, focusX: rushX, focusY: 490, handheldIntensity: 14 },
      { startSec: 92.5, endSec: 106.0, fromZoom: 1.72, toZoom: 1.9, focusX: 1080, focusY: 470, handheldIntensity: 12 },
      { startSec: 106.0, endSec: 118.0, fromZoom: 1.48, toZoom: 1.66, focusX: 1180, focusY: 495, handheldIntensity: 16 },
      { startSec: 118.0, endSec: 139.9, fromZoom: 1.28, toZoom: 1.45, focusX: 1120, focusY: 495, handheldIntensity: 16 },
    ];

    return (
      <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
        <CameraShotRig
          shots={shots}
          fps={FPS}
          shakeEvents={[
            { startFrame: Math.round(121.0 * FPS), durationFrames: 24, intensity: 14 },
          ]}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <WarehouseExteriorBackdrop timeOfDay="night" onFire={true} />
            <FireFloorReflection x={910} y={735} rx={320} />
            <FlameCluster x={800} y={692} scale={1.12} variant={0} charredBase={true} />
            <FlameCluster x={915} y={692} scale={1.24} variant={2} charredBase={true} />
            <FlameCluster x={1020} y={692} scale={1.05} variant={3} charredBase={true} />
            <FlameCluster x={180} y={565} scale={0.95} variant={1} charredBase={true} />
            <FlameCluster x={270} y={565} scale={1.05} variant={2} charredBase={true} />
            <SmokePlumes density={22} originX={1180} originY={360} />

            <g transform={`translate(${1350 + crateShift}, 565)`}>
              <ellipse cx={95} cy={128} rx={120} ry={14} fill="rgba(2, 6, 23, 0.45)" />
              <rect x={0} y={0} width={115} height={125} fill="#78350f" stroke="#0f172a" strokeWidth={4} />
              <rect x={90} y={25} width={105} height={100} fill="#92400e" stroke="#0f172a" strokeWidth={4} />
            </g>

            <Rakib
              x={rushX}
              y={550}
              scale={1.04}
              pose={localSec < 92.5 ? "sideRun" : "front"}
              walkPhase={localSec < 92.5 ? frame * 0.42 : 0}
              expression="scared"
              pointingRight={localSec >= 115.0}
              gesture={localSec >= 92.5 && localSec < 115.0 ? "plead" : "idle"}
              bodyLean={localSec >= 115.0 ? 6 : 0}
              tears={true}
              sweatDrop={true}
              rimLightColor="#fb923c"
              rimLightOpacity={0.64}
              mouthOpen={rakibMouth}
              lookX={3}
            />
            {localSec >= 115.0 && (
              <Worker
                x={860}
                y={555}
                scale={1.02}
                expression="sad"
                gesture="handOnHeart"
                sweatDrop={true}
                rimLightColor="#fb923c"
                rimLightOpacity={0.64}
                lookX={3}
              />
            )}
          </svg>
          <EmbersOverlay count={32} />
        </CameraShotRig>
        <FirelightPulse intensity={0.24} />
        <CinematicVignette strength={0.55} />
      </div>
    );
  }

  // Beat F (139.9..158.48s): Fire service arrives with strobes & rescues Karim & Sajal
  const rescueX = interpolate(localSec, [145.0, 158.48], [1320, 740], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shots: CameraShot[] = [
    { startSec: 139.9, endSec: 147.0, fromZoom: 1.05, toZoom: 1.15, focusX: 960, focusY: 485 },
    { startSec: 147.0, endSec: 158.48, fromZoom: 1.32, toZoom: 1.48, focusX: rescueX, focusY: 490 },
  ];
  return (
    <div style={{ width: 1920, height: 1080, position: "relative", overflow: "hidden" }}>
      <CameraShotRig shots={shots} fps={FPS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <WarehouseExteriorBackdrop timeOfDay="night" onFire={true} />
          <FireFloorReflection x={900} y={735} rx={240} />
          <FlameCluster x={830} y={692} scale={0.9} intensity={0.75} variant={1} charredBase={true} />
          <FlameCluster x={965} y={692} scale={0.85} intensity={0.75} variant={3} charredBase={true} />
          <SmokePlumes density={16} originX={960} originY={380} />
          <Firefighter
            x={rescueX - 150}
            y={548}
            scale={1.05}
            gesture="comfortReach"
            rimLightColor="#fb923c"
            rimLightOpacity={0.35}
            lookX={2}
          />
          <KarimSaheb
            x={rescueX}
            y={548}
            scale={1.06}
            pose="sideWalk"
            flipX={true}
            walkPhase={frame * 0.2}
            expression="scared"
            tremble={true}
            sweatDrop={true}
            rimLightColor="#fb923c"
            rimLightOpacity={0.42}
          />
          <Sajal
            x={rescueX + 140}
            y={552}
            scale={1.05}
            pose="sideWalk"
            flipX={true}
            walkPhase={frame * 0.2}
            expression="sad"
            rimLightColor="#fb923c"
            rimLightOpacity={0.38}
          />
          <Rakib
            x={430}
            y={552}
            scale={1.03}
            expression="relieved"
            gesture="handOnHeart"
            rimLightColor="#fb923c"
            rimLightOpacity={0.3}
            lookX={3}
          />
        </svg>
        <EmergencyStrobeOverlay active={true} />
      </CameraShotRig>
      <CinematicVignette strength={0.48} />
    </div>
  );
};
