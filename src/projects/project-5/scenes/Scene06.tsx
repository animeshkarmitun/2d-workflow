import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CameraShotRig,
  type CameraShot,
  type ShakeEvent,
} from "../../../components/CameraRig";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  FirelightPulse,
  SpeedLines,
} from "../../../components/Atmosphere";
import {
  computeArcPosition,
  computeFollowThrough,
  computeSquashStretch,
} from "../../../lib/cartoonMotion";
import {
  DaduCharacter,
  groundYFor,
  HabibCharacter,
  KalachanGoat,
  KashemCharacter,
  MasterCharacter,
  MontuCharacter,
} from "../components/Cast";
import {
  AMBIENT_LOCATIONS,
  HurricaneLanternProp,
  MasterWoodenRadioProp,
  TeaCupProp,
  TwoStallsRoadBackdrop,
} from "../components/Backdrops";
import {
  computeActiveZoom,
  LocationPillOverlay,
} from "../components/SceneOverlays";
import {
  FPS,
  getCharacterMouth,
  getKalachanMouth,
  SCENE_TIMES,
  SHOT_TIMES,
} from "../storyData";

const s31End = SHOT_TIMES.S31.endSec - SCENE_TIMES.s6Start; // 7.31
const s32End = SHOT_TIMES.S32.endSec - SCENE_TIMES.s6Start; // 10.96
const s33End = SHOT_TIMES.S33.endSec - SCENE_TIMES.s6Start; // 18.71
const s34End = SHOT_TIMES.S34.endSec - SCENE_TIMES.s6Start; // 27.11
const s35End = SHOT_TIMES.S35.endSec - SCENE_TIMES.s6Start; // 33.27
const s36End = SHOT_TIMES.S36.endSec - SCENE_TIMES.s6Start; // 37.34

const S32_BOING_SEC = s31End + 1.35; // 8.66s (matches KALACHAN_BLEATS[1] at s32Start + 1.4s)
const S32_BOING_FRAME = Math.round(S32_BOING_SEC * FPS);

const SHOTS: CameraShot[] = [
  // S31a: Kashem hangs spring medal on post nail (0..3.65s)
  {
    startSec: 0,
    endSec: 3.65,
    fromZoom: 1.28,
    toZoom: 1.42,
    focusX: 985,
    focusY: 485,
  },
  // S31b: Habib & Kashem laugh over "স্প্রিং মিয়ার মেডেল!" (3.65..7.31s)
  {
    startSec: 3.65,
    endSec: s31End,
    fromZoom: 1.48,
    toZoom: 1.62,
    focusX: 1015,
    focusY: 480,
  },
  // S32: Tight shot on Kalachan sniffing medal & hopping back on boing (7.31..10.96s)
  {
    startSec: s31End,
    endSec: s32End,
    fromZoom: 1.62,
    toZoom: 1.68,
    focusX: 860,
    focusY: 560,
  },
  // S33a: Montu walks in carrying tea tray; Kashem & Habib duck down (10.96..14.60s)
  {
    startSec: s32End,
    endSec: 14.6,
    fromZoom: 1.22,
    toZoom: 1.32,
    focusX: 940,
    focusY: 495,
  },
  // S33b: Habib & Kashem mock Montu ("স্প্রিং আইলো!") (14.60..18.71s)
  {
    startSec: 14.6,
    endSec: s33End,
    fromZoom: 1.35,
    toZoom: 1.46,
    focusX: 930,
    focusY: 495,
  },
  // S34a: Evening — Dadu holds out lantern ("মন্টু, হারিকেনের স্ক্রুটা একটু…") (18.71..22.85s)
  {
    startSec: s33End,
    endSec: 22.85,
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 625,
    focusY: 495,
  },
  // S34b: Montu pulls back & hides hands ("আমি পারি না, দাদু।") (22.85..27.11s)
  {
    startSec: 22.85,
    endSec: s34End,
    fromZoom: 1.58,
    toZoom: 1.74,
    focusX: 695,
    focusY: 495,
  },
  // S35a: Montu approaches Master with open wooden radio ("স্যার, আপনের রেডিও…") (27.11..30.15s)
  {
    startSec: s34End,
    endSec: 30.15,
    fromZoom: 1.38,
    toZoom: 1.48,
    focusX: 660,
    focusY: 505,
  },
  // S35b: Master gently rubs open radio shell ("থাক, বাবা। পুরান জিনিস তো।") (30.15..33.27s)
  {
    startSec: 30.15,
    endSec: s35End,
    fromZoom: 1.56,
    toZoom: 1.68,
    focusX: 575,
    focusY: 505,
  },
  // S36: Tight close-up on Montu with tears, turning away (33.27..37.34s)
  {
    startSec: s35End,
    endSec: s36End,
    fromZoom: 1.84,
    toZoom: 1.94,
    focusX: 780,
    focusY: 485,
  },
];

const SHAKE_EVENTS: ShakeEvent[] = [
  { startFrame: S32_BOING_FRAME, durationFrames: 7, intensity: 5 },
];

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s6Start + localSec;

  const kashemMouth = getCharacterMouth("kashem", globalSec);
  const habibMouth = getCharacterMouth("habib", globalSec);
  const daduMouth = getCharacterMouth("dadu", globalSec);
  const montuMouth = getCharacterMouth("montu", globalSec);
  const masterMouth = getCharacterMouth("master", globalSec);
  const kalachanMouth = getKalachanMouth(globalSec);
  const zoom = computeActiveZoom(SHOTS, localSec);

  const isS31 = localSec < s31End;
  const isS32 = localSec >= s31End && localSec < s32End;
  const isS33 = localSec >= s32End && localSec < s33End;
  const isS34 = localSec >= s33End && localSec < s34End;
  const isS35 = localSec >= s34End && localSec < s35End;
  const isS36 = localSec >= s35End;

  const isEvening = isS34 || isS35 || isS36;

  const habibGroundY = groundYFor("habib", 695);
  const kashemGroundY = groundYFor("kashem", 695);
  const montuGroundY = groundYFor("montu", 695);
  const daduGroundY = groundYFor("dadu", 695);
  const masterGroundY = groundYFor("master", 695);

  // S32: Kalachan sniffing spring medal, then hopping back on boing
  const hopT = interpolate(
    localSec,
    [S32_BOING_SEC, S32_BOING_SEC + 0.65],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const goatHopPos = computeArcPosition(
    hopT,
    { x: 760, y: 695 },
    { x: 635, y: 695 },
    64
  );
  const goatSquash = computeSquashStretch(frame, S32_BOING_FRAME, FPS, 0.14);
  const goatSprungBack = localSec >= S32_BOING_SEC;

  // S33: Montu walks in carrying wooden tea tray
  const montuWalkProgress = interpolate(
    localSec,
    [s32End, s32End + 3.2],
    [350, 620],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const montuS33Walking = isS33 && localSec < s32End + 3.15;
  const montuS33X = montuWalkProgress;

  // S35: Master gentle follow-through nod
  const masterNodLag = isS35
    ? computeFollowThrough(frame, Math.round(30.4 * FPS), FPS, {
        delayFrames: 2,
        amplitude: 2.5,
      })
    : 0;

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <CameraShotRig shots={SHOTS} fps={FPS} shakeEvents={SHAKE_EVENTS}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <TwoStallsRoadBackdrop
            lighting={isEvening ? "evening" : "day"}
            medalState="springOnly"
            montuTinUnderBench={true}
          />
          <AmbientSceneLayer
            {...AMBIENT_LOCATIONS[isEvening ? "BG07_evening" : "BG07_day"]}
            mood={isS36 || isS35 ? "sad" : isS32 ? "tense" : "calm"}
            scatterAtFrames={[S32_BOING_FRAME]}
            cameraZoom={zoom}
            fps={FPS}
          />

          {/* S31: Kashem reaching toward post nail (x=840, y=444) & Habib laughing */}
          {isS31 && (
            <g>
              <KashemCharacter
                x={localSec < 3.65 ? 895 : 925}
                y={kashemGroundY}
                scale={1.0}
                flip={localSec < 3.65}
                lookX={3}
                expression="relieved"
                gesture={localSec < 3.65 ? "comfortReach" : "handOnHeart"}
                headTilt={localSec < 3.65 ? -4 : 4}
                mouthOpen={kashemMouth}
              />
              <HabibCharacter
                x={1140}
                y={habibGroundY}
                scale={1.0}
                flip={true}
                lookX={3}
                gamchaMode="shoulder"
                pocketPapers={1}
                expression="relieved"
                gesture="waveOff"
                bodyLean={-4}
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S32: Tight shot on Kalachan sniffing spring/tag & hopping back on boing */}
          {isS32 && (
            <g>
              <g
                transform={`translate(${goatHopPos.x}, ${goatHopPos.y}) scale(${goatSquash.scaleX}, ${goatSquash.scaleY}) translate(${-goatHopPos.x}, ${-goatHopPos.y})`}
              >
                <KalachanGoat
                  x={goatHopPos.x}
                  y={goatHopPos.y}
                  scale={1.08}
                  pose={goatSprungBack ? "stand" : "pokeHead"}
                  expression={goatSprungBack ? "annoyed" : "sniffing"}
                  headTilt={goatSprungBack ? -8 : -34}
                  mouthOpen={kalachanMouth}
                />
              </g>
            </g>
          )}

          {/* S33: Montu walks in carrying tea tray; Kashem & Habib duck/mock */}
          {isS33 && (
            <g>
              <MontuCharacter
                x={montuS33X}
                y={montuGroundY}
                scale={1.0}
                lookX={3}
                pose={montuS33Walking ? "sideWalk" : "front"}
                walkPhase={montuS33Walking ? frame * 0.28 : 0}
                expression="sad"
                gesture="plead"
                headTilt={6}
                mouthOpen={montuMouth}
              />

              {/* Wooden tea tray with two glass TeaCupProps held at Montu's chest/hands */}
              <g
                transform={`translate(${montuS33Walking ? montuS33X + 34 : montuS33X}, ${montuGroundY + 12})`}
              >
                <rect
                  x={-34}
                  y={0}
                  width={68}
                  height={9}
                  rx={3}
                  fill="#92400e"
                  stroke="#0f172a"
                  strokeWidth={3.2}
                />
                <TeaCupProp
                  x={-16}
                  y={-15}
                  scale={0.72}
                  hasTea={true}
                  steam={true}
                />
                <TeaCupProp
                  x={16}
                  y={-15}
                  scale={0.72}
                  hasTea={true}
                  steam={true}
                />
              </g>

              <KashemCharacter
                x={1080}
                y={kashemGroundY}
                scale={1.0}
                flip={true}
                lookX={3}
                pose="kneel"
                gesture="handsOnHead"
                expression="relieved"
                bodyLean={6}
                mouthOpen={kashemMouth}
              />
              <HabibCharacter
                x={1270}
                y={habibGroundY}
                scale={1.0}
                flip={true}
                lookX={3}
                gamchaMode="inHand"
                pocketPapers={1}
                expression="relieved"
                gesture="coverFace"
                bodyLean={-10}
                headTilt={-6}
                mouthOpen={habibMouth}
              />
            </g>
          )}

          {/* S34: Evening — Dadu offers HurricaneLanternProp; Montu pulls back */}
          {isS34 && (
            <g>
              <DaduCharacter
                x={520}
                y={daduGroundY}
                scale={1.0}
                lookX={3}
                withCane={false}
                expression="gentle"
                gesture="comfortReach"
                bodyLean={5}
                headTilt={4}
                rimLightColor="#fb923c"
                rimLightOpacity={0.42}
                mouthOpen={daduMouth}
              />
              <HurricaneLanternProp
                x={620}
                y={558}
                scale={0.78}
                lit={true}
                swingDeg={Math.sin(frame * 0.12) * 3}
              />
              <MontuCharacter
                x={710}
                y={montuGroundY}
                scale={1.0}
                flip={false}
                lookX={-3}
                expression="sad"
                gesture="idle"
                headTilt={10}
                bodyLean={8}
                rimLightColor="#fb923c"
                rimLightOpacity={0.42}
                mouthOpen={montuMouth}
              />
            </g>
          )}

          {/* S35–S36: Master sitting with open wooden radio in lap; Montu turns away in tears */}
          {(isS35 || isS36) && (
            <g>
              <MasterCharacter
                x={540}
                y={masterGroundY}
                scale={1.0}
                lookX={3}
                pose="kneel"
                gesture="plead"
                expression="gentle"
                headTilt={8}
                followThroughLag={masterNodLag}
                rimLightColor="#fb923c"
                rimLightOpacity={0.42}
                mouthOpen={masterMouth}
              />
              <MasterWoodenRadioProp
                x={582}
                y={masterGroundY + 66}
                scale={0.72}
                openShell={true}
                springState="missing"
                playing={false}
              />
              <MontuCharacter
                x={780}
                y={montuGroundY}
                scale={1.0}
                flip={isS35}
                lookX={3}
                expression={isS36 ? "crying" : "sad"}
                gesture={isS35 ? "plead" : "idle"}
                headTilt={isS36 ? 10 : 8}
                bodyLean={isS36 ? 4 : -3}
                tears={isS36}
                rimLightColor="#fb923c"
                rimLightOpacity={0.42}
                mouthOpen={isS36 ? 0 : montuMouth}
              />
            </g>
          )}
        </svg>

        {isS32 && (
          <SpeedLines
            startFrame={S32_BOING_FRAME}
            durationFrames={5}
            direction="left"
            color="#fef08a"
            opacity={0.78}
          />
        )}

        <DustMotes
          count={isEvening ? 20 : 12}
          color={isEvening ? "#fde68a" : "#fef9c3"}
        />
      </CameraShotRig>

      {isEvening && <FirelightPulse intensity={0.14} />}

      {(isS34 || isS36) && (
        <DramaticSpotlight
          xPct={isS36 ? 50 : 46}
          yPct={46}
          color="rgba(254, 240, 138, 0.1)"
          darkness={isS36 ? 0.5 : 0.36}
        />
      )}

      <CinematicVignette strength={isS36 ? 0.5 : isEvening ? 0.36 : 0.22} />

      <LocationPillOverlay
        globalSec={globalSec}
        sceneStartSec={SCENE_TIMES.s6Start}
      />
    </div>
  );
};
