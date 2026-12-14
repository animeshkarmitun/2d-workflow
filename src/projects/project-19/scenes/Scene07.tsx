import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { AmbientSceneLayer } from "../../../components/AmbientLife";
import {
  CinematicVignette,
  DramaticSpotlight,
  DustMotes,
  FirelightPulse,
} from "../../../components/Atmosphere";
import { CameraShotRig, type CameraShot } from "../../../components/CameraRig";
import { PROJECT19_AMBIENT, PROJECT19_COORDINATES, RubelSmallHut, SohelDhakaLiving, VillageClinicBackdrop } from "../components/Backdrops";
import {
  Doctor,
  Rafiq,
  Rahima,
  Rubel,
  Sohel,
  groundYFor,
  seatedYFor,
} from "../components/Cast";
import {
  FPS,
  SCENE_TIMES,
  SHOT_TIMES,
  getCharacterMouth,
  isSpeakerActive,
  seg,
} from "../storyData";

const OUTLINE = "#0f172a";

const s7Shot = (
  key: string,
  extra: Omit<CameraShot, "startSec" | "endSec">
): CameraShot => ({
  startSec: Number((SHOT_TIMES[key].startSec - SCENE_TIMES.s7Start).toFixed(3)),
  endSec: Number((SHOT_TIMES[key].endSec - SCENE_TIMES.s7Start).toFixed(3)),
  ...extra,
});

const localSecOf = (globalSec: number): number =>
  Number((globalSec - SCENE_TIMES.s7Start).toFixed(3));

// Mutually exclusive sub-phase boundaries aligned to exact shot cuts
const PHASE_B_RUBEL_START = localSecOf(SHOT_TIMES["S085"].startSec); // 17.36s
const PHASE_B_RAFIQ_START = localSecOf(SHOT_TIMES["S087"].startSec); // 24.295s
const PHASE_B_SOHEL_START = localSecOf(SHOT_TIMES["S089"].startSec); // 31.87s
const PHASE_C_START = localSecOf(SHOT_TIMES["S091"].startSec); // 39.575s

// Dialogue & acting beat anchors (relative to s7Start)
const DOC_WRITE_START = localSecOf(seg(43).endSec) - 1.9;
const RUBEL_CLINIC_REPLY_START = localSecOf(seg(44).startSec);
const RAHIMA_FIRST_SPEAK_END = localSecOf(seg(48).endSec);
const RUBEL_REASSURE_START = localSecOf(seg(49).startSec);
const RUBEL_REASSURE_END = localSecOf(seg(49).endSec);
const RAHIMA_WISH_START = localSecOf(seg(50).startSec);
const RAHIMA_WISH_END = localSecOf(seg(50).endSec);
const RUBEL_PROMISE_START = localSecOf(seg(51).startSec);

const SCENE7_SHOTS: CameraShot[] = [
  // Phase A (segs 43–44): Village dispensary interior
  s7Shot("S081", { fromZoom: 1.02, toZoom: 1.12, focusX: 960, focusY: 455 }),
  s7Shot("S082", {
    fromZoom: 1.88,
    toZoom: 1.96,
    focusX: 1350,
    focusY: 440,
    screenTargetX: 980,
    easing: "smooth",
  }),
  s7Shot("S083", {
    fromZoom: 1.44,
    toZoom: 1.56,
    focusX: 650,
    focusY: 465,
    screenTargetX: 840,
  }),
  s7Shot("S084", {
    fromZoom: 1.84,
    toZoom: 1.98,
    focusX: 560,
    focusY: 445,
    screenTargetX: 720,
    easing: "smooth",
  }),

  // Phase B (segs 45–47): Urgent phone calls (Banyan -> Rafiq shop -> Sohel Dhaka)
  s7Shot("S085", {
    fromZoom: 1.44,
    toZoom: 1.54,
    focusX: 780,
    focusY: 455,
    screenTargetX: 740,
  }),
  s7Shot("S086", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 780,
    focusY: 440,
    screenTargetX: 700,
    easing: "smooth",
  }),
  s7Shot("S087", {
    fromZoom: 1.44,
    toZoom: 1.56,
    focusX: 960,
    focusY: 460,
  }),
  s7Shot("S088", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 960,
    focusY: 440,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s7Shot("S089", {
    fromZoom: 1.44,
    toZoom: 1.55,
    focusX: 780,
    focusY: 465,
    screenTargetX: 740,
  }),
  s7Shot("S090", {
    fromZoom: 1.86,
    toZoom: 2.0,
    focusX: 780,
    focusY: 445,
    screenTargetX: 720,
    easing: "smooth",
  }),

  // Phase C (segs 48–51): Night hut cot & Rahima's last wish
  s7Shot("S091", {
    fromZoom: 1.42,
    toZoom: 1.54,
    focusX: 882,
    focusY: 455,
  }),
  s7Shot("S092", {
    fromZoom: 1.85,
    toZoom: 1.96,
    focusX: 960,
    focusY: 445,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s7Shot("S093", {
    fromZoom: 1.84,
    toZoom: 1.96,
    focusX: 805,
    focusY: 445,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s7Shot("S094", {
    fromZoom: 1.5,
    toZoom: 1.6,
    focusX: 882,
    focusY: 460,
  }),
  s7Shot("S095", {
    fromZoom: 1.88,
    toZoom: 2.02,
    focusX: 960,
    focusY: 440,
    screenTargetX: 1180,
    easing: "smooth",
  }),
  s7Shot("S096", {
    fromZoom: 1.56,
    toZoom: 1.48,
    focusX: 882,
    focusY: 458,
  }),
  s7Shot("S097", {
    fromZoom: 1.86,
    toZoom: 1.98,
    focusX: 805,
    focusY: 440,
    screenTargetX: 720,
    easing: "smooth",
  }),
  s7Shot("S098", {
    fromZoom: 1.44,
    toZoom: 1.12,
    focusX: 885,
    focusY: 465,
    easing: "smooth",
  }),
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

/** Crisp village wholesale grain-shop interior for Rafiq's phone cutaway (seg 46). */
const RafiqShopCutaway: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1920} height={695} fill="#fef3c7" />
    <rect x={0} y={520} width={1920} height={175} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
    <rect x={0} y={695} width={1920} height={385} fill="#78716c" stroke={OUTLINE} strokeWidth={4} />
    <rect x={0} y={780} width={1920} height={300} fill="rgba(15, 23, 42, 0.34)" />

    {/* Back wooden shop shelves with spice jars & rice sacks */}
    <g transform="translate(500, 380)">
      <rect x={-190} y={-210} width={380} height={340} rx={5} fill="#78350f" stroke={OUTLINE} strokeWidth={4} />
      {[-120, -20, 80].map((sy) => (
        <g key={sy}>
          <rect x={-176} y={sy} width={352} height={12} fill="#451a03" />
          {[-130, -65, 0, 65, 130].map((jx, idx) => (
            <rect
              key={jx}
              x={jx - 18}
              y={sy - 46}
              width={36}
              height={46}
              rx={5}
              fill={idx % 2 === 0 ? "#fde047" : "#f97316"}
              stroke={OUTLINE}
              strokeWidth={2.5}
            />
          ))}
        </g>
      ))}
    </g>

    {/* Stacked rice/flour burlap sacks on right */}
    <g transform="translate(1410, 695)">
      <ellipse cx={0} cy={4} rx={160} ry={14} fill="rgba(2, 6, 23, 0.32)" />
      {[-65, 35].map((sx, idx) => (
        <g key={sx} transform={`translate(${sx}, 0)`}>
          <rect x={-52} y={-95} width={104} height={95} rx={18} fill="#d6d3d1" stroke={OUTLINE} strokeWidth={4} />
          <line x1={-28} y1={-65} x2={28} y2={-65} stroke="#78350f" strokeWidth={4} />
          <rect x={-44} y={-175 + idx * 14} width={88} height={82} rx={16} fill="#e7e5e4" stroke={OUTLINE} strokeWidth={4} />
        </g>
      ))}
    </g>

    {/* Trader counter desk in front-left */}
    <g transform="translate(1200, 695)">
      <ellipse cx={0} cy={4} rx={145} ry={13} fill="rgba(2, 6, 23, 0.3)" />
      <rect x={-130} y={-110} width={260} height={110} rx={5} fill="#92400e" stroke={OUTLINE} strokeWidth={4.2} />
      <rect x={-142} y={-124} width={284} height={18} rx={4} fill="#b45309" stroke={OUTLINE} strokeWidth={4} />
      <rect x={-64} y={-136} width={76} height={12} rx={2} fill="#ef4444" stroke={OUTLINE} strokeWidth={2.4} />
    </g>
  </g>
);

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / FPS;
  const globalSec = SCENE_TIMES.s7Start + localSec;
  const currentZoom = getCameraZoomAtFrame(SCENE7_SHOTS, localSec);

  const rahimaMouth = getCharacterMouth("rahima", globalSec);
  const rubelMouth = getCharacterMouth("rubel", globalSec);
  const doctorMouth = getCharacterMouth("doctor", globalSec);
  const rafiqMouth = getCharacterMouth("rafiq", globalSec);
  const sohelMouth = getCharacterMouth("sohel", globalSec);

  const isPhaseA = localSec < PHASE_B_RUBEL_START;
  const isPhaseBRubel =
    localSec >= PHASE_B_RUBEL_START && localSec < PHASE_B_RAFIQ_START;
  const isPhaseBRafiq =
    localSec >= PHASE_B_RAFIQ_START && localSec < PHASE_B_SOHEL_START;
  const isPhaseBSohel =
    localSec >= PHASE_B_SOHEL_START && localSec < PHASE_C_START;
  const isPhaseC = localSec >= PHASE_C_START;

  // Phase A acting flags
  const rahimaCoughing = localSec < 3.2;
  const doctorWriting = localSec >= DOC_WRITE_START && localSec < PHASE_B_RUBEL_START;
  const rubelClinicReplying = localSec >= RUBEL_CLINIC_REPLY_START;

  // Phase C acting flags (Rahima on cot x=960, Rubel holding hand at x=805 -> 155px apart)
  const rahimaSpeaking =
    localSec <= RAHIMA_FIRST_SPEAK_END ||
    (localSec >= RAHIMA_WISH_START && localSec <= RAHIMA_WISH_END);
  const rubelReassuring =
    localSec >= RUBEL_REASSURE_START && localSec <= RUBEL_REASSURE_END;
  const rubelPromising = localSec >= RUBEL_PROMISE_START;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", overflow: "hidden" }}>
      <CameraShotRig shots={SCENE7_SHOTS} fps={FPS}>
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ display: "block" }}
        >
          {/* PHASE A: Village Clinic Interior (segs 43–44) */}
          {isPhaseA && (
            <g>
              <VillageClinicBackdrop variant="dispensaryInterior" />

              <Rahima
                x={PROJECT19_COORDINATES.clinicPatientStoolPos.x}
                y={seatedYFor("rahima", PROJECT19_COORDINATES.clinicStoolSeatY)}
                seated={true}
                seatedStyle="chair"
                shawlWrapped={true}
                lookX={3}
                expression="sick"
                gesture={rahimaCoughing ? "cough" : "handOnHeart"}
                headTilt={rahimaCoughing ? 7 : 3}
                bodyLean={rahimaCoughing ? 6 : 3}
                mouthOpen={rahimaMouth}
                showShadow={false}
              />

              <Rubel
                x={560}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                lookX={3}
                expression={rubelClinicReplying ? "scared" : "sad"}
                gesture={rubelClinicReplying ? "plead" : "comfortReach"}
                sweatDrop={rubelClinicReplying}
                headTilt={rubelClinicReplying ? -5 : 2}
                bodyLean={rubelClinicReplying ? 4 : 2}
                mouthOpen={rubelMouth}
              />

              <Doctor
                x={PROJECT19_COORDINATES.clinicDoctorChairPos.x}
                y={seatedYFor("doctor", PROJECT19_COORDINATES.clinicChairSeatY)}
                seated={true}
                seatedStyle="chair"
                flip={true}
                prop="medicineBottle"
                propHand="left"
                lookX={-3}
                lookY={doctorWriting ? 2 : 0}
                stethoscope={true}
                expression={isSpeakerActive("doctor", globalSec) ? "sad" : "gentle"}
                gesture={doctorWriting ? "idle" : "handOnHeart"}
                headTilt={doctorWriting ? 6 : -3}
                bodyLean={doctorWriting ? 5 : -2}
                mouthOpen={doctorMouth}
                showShadow={false}
              />
            </g>
          )}

          {/* PHASE B1: Rubel calling urgently under Banyan outside clinic (seg 45) */}
          {isPhaseBRubel && (
            <g>
              <VillageClinicBackdrop variant="banyanOutside" />
              <AmbientSceneLayer
                setting="village-morning"
                mood="sad"
                wind={0.28}
                cameraZoom={currentZoom}
                fps={FPS}
              />

              <Rubel
                x={780}
                y={groundYFor("rubel", PROJECT19_COORDINATES.groundY)}
                prop="keypadPhone"
                propHand="right"
                lookX={3}
                expression="scared"
                gesture="handOnHeart"
                sweatDrop={true}
                headTilt={-4}
                bodyLean={4}
                mouthOpen={rubelMouth}
              />
            </g>
          )}

          {/* PHASE B2: Rafiq annoyed at wholesale shop on phone (seg 46) */}
          {isPhaseBRafiq && (
            <g>
              <RafiqShopCutaway />

              <Rafiq
                x={960}
                y={groundYFor("rafiq", PROJECT19_COORDINATES.groundY)}
                flip={true}
                prop="keypadPhone"
                propHand="right"
                lookX={-3}
                expression="angry"
                gesture="comfortReach"
                headTilt={4}
                bodyLean={-3}
                mouthOpen={rafiqMouth}
              />
            </g>
          )}

          {/* PHASE B3: Sohel tense in Dhaka living room on phone (seg 47) */}
          {isPhaseBSohel && (
            <g>
              <SohelDhakaLiving />

              <Sohel
                x={780}
                y={seatedYFor("sohel", PROJECT19_COORDINATES.dhakaSofaSeatY)}
                seated={true}
                tieLoose={true}
                prop="keypadPhone"
                propHand="right"
                lookX={3}
                expression="scared"
                gesture="handOnHeart"
                sweatDrop={true}
                headTilt={-5}
                bodyLean={3}
                mouthOpen={sohelMouth}
                showShadow={false}
              />
            </g>
          )}

          {/* PHASE C: Night cot inside Rubel's hut — Rahima's last wish (segs 48–51) */}
          {isPhaseC && (
            <g>
              <RubelSmallHut variant="nightCot" />

              {/* Rahima seated on cot (x=960) holding left hand with Rubel (x=805) */}
              <Rahima
                x={960}
                y={seatedYFor("rahima", PROJECT19_COORDINATES.rubelCotSurfaceY)}
                seated={true}
                seatedStyle="chair"
                shawlWrapped={true}
                lookX={-3}
                expression={rahimaSpeaking ? "sad" : "sick"}
                tears={localSec >= RAHIMA_WISH_START}
                gesture="holdHandLeft"
                headTilt={-4}
                bodyLean={-4}
                mouthOpen={rahimaMouth}
                showShadow={false}
              />

              {/* Rubel seated closely beside her at exact hand-holding spacing (~155px) */}
              <Rubel
                x={805}
                y={seatedYFor("rubel", PROJECT19_COORDINATES.rubelCotSurfaceY)}
                seated={true}
                seatedStyle="chair"
                neckGamcha={true}
                lookX={3}
                expression={
                  rubelPromising
                    ? "gentle"
                    : rubelReassuring
                      ? "relieved"
                      : "sad"
                }
                tears={localSec >= RAHIMA_WISH_START && !rubelPromising}
                gesture="holdHandRight"
                headTilt={4}
                bodyLean={5}
                mouthOpen={rubelMouth}
                showShadow={false}
              />
            </g>
          )}
        </svg>
      </CameraShotRig>

      {/* Mood lighting & atmosphere per mutually exclusive phase */}
      {isPhaseA && (
        <>
          <DustMotes count={14} color="#ecfdf5" />
          <DramaticSpotlight
            xPct={42}
            yPct={48}
            color="rgba(254, 243, 199, 0.12)"
            darkness={0.32}
          />
        </>
      )}

      {(isPhaseBRubel || isPhaseBRafiq) && (
        <CinematicVignette strength={0.24} />
      )}

      {isPhaseBSohel && (
        <>
          <DramaticSpotlight
            xPct={58}
            yPct={42}
            color="rgba(254, 240, 138, 0.14)"
            darkness={0.42}
          />
          <CinematicVignette strength={0.28} />
        </>
      )}

      {isPhaseC && (
        <>
          <FirelightPulse intensity={0.24} />
          <DustMotes count={16} color="#fde68a" />
          <DramaticSpotlight
            xPct={48}
            yPct={50}
            color="rgba(254, 240, 138, 0.14)"
            darkness={0.46}
          />
          <CinematicVignette strength={0.34} />
        </>
      )}
    </AbsoluteFill>
  );
};
