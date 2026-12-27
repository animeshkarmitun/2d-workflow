import React from "react";
import { Composition } from "remotion";
import { Project1Video } from "./projects/project-1/Project1Video";
import {
  FPS as P1_FPS,
  TOTAL_FRAMES as P1_TOTAL_FRAMES,
} from "./projects/project-1/storyData";
import { Project2Video } from "./projects/project-2/Project2Video";
import {
  FPS as P2_FPS,
  TOTAL_FRAMES as P2_TOTAL_FRAMES,
} from "./projects/project-2/storyData";
import { Project3Video } from "./projects/project-3/Project3Video";
import {
  FPS as P3_FPS,
  TOTAL_FRAMES as P3_TOTAL_FRAMES,
} from "./projects/project-3/storyData";
import { Project4Video } from "./projects/project-4/Project4Video";
import {
  FPS as P4_FPS,
  TOTAL_FRAMES as P4_TOTAL_FRAMES,
} from "./projects/project-4/storyData";
import { Project5Video } from "./projects/project-5/Project5Video";
import {
  FPS as P5_FPS,
  TOTAL_FRAMES as P5_TOTAL_FRAMES,
} from "./projects/project-5/storyData";
import { Project6Video } from "./projects/project-6/Project6Video";
import {
  FPS as P6_FPS,
  TOTAL_FRAMES as P6_TOTAL_FRAMES,
} from "./projects/project-6/storyData";
import { Project7Video } from "./projects/project-7/Project7Video";
import {
  FPS as P7_FPS,
  TOTAL_FRAMES as P7_TOTAL_FRAMES,
} from "./projects/project-7/storyData";
import { Project8Video } from "./projects/project-8/Project8Video";
import {
  PROJECT8_SHORTS,
  Project8Short1,
  Project8Short2,
  Project8Short3,
} from "./projects/project-8/shorts/Project8Shorts";
import {
  FPS as P8_FPS,
  TOTAL_FRAMES as P8_TOTAL_FRAMES,
} from "./projects/project-8/storyData";
import { Project9Video } from "./projects/project-9/Project9Video";
import {
  FPS as P9_FPS,
  TOTAL_FRAMES as P9_TOTAL_FRAMES,
} from "./projects/project-9/storyData";
import { Project10Video } from "./projects/project-10/Project10Video";
import {
  PROJECT10_SHORTS,
  Project10Short1,
  Project10Short2,
  Project10Short3,
} from "./projects/project-10/shorts/Project10Shorts";
import {
  FPS as P10_FPS,
  TOTAL_FRAMES as P10_TOTAL_FRAMES,
} from "./projects/project-10/storyData";
import { Project11Video } from "./projects/project-11/Project11Video";
import {
  FPS as P11_FPS,
  TOTAL_FRAMES as P11_TOTAL_FRAMES,
} from "./projects/project-11/storyData";
import { Project12Video } from "./projects/project-12/Project12Video";
import {
  FPS as P12_FPS,
  TOTAL_FRAMES as P12_TOTAL_FRAMES,
} from "./projects/project-12/storyData";
import { Project13Video } from "./projects/project-13/Project13Video";
import {
  PROJECT13_SHORTS,
  Project13Short1,
  Project13Short2,
} from "./projects/project-13/shorts/Project13Shorts";
import {
  FPS as P13_FPS,
  TOTAL_FRAMES as P13_TOTAL_FRAMES,
} from "./projects/project-13/storyData";
import { Project14Video } from "./projects/project-14/Project14Video";
import {
  FPS as P14_FPS,
  TOTAL_FRAMES as P14_TOTAL_FRAMES,
} from "./projects/project-14/storyData";
import { Project15Video } from "./projects/project-15/Project15Video";
import {
  FPS as P15_FPS,
  TOTAL_FRAMES as P15_TOTAL_FRAMES,
} from "./projects/project-15/storyData";
import { Project16Video } from "./projects/project-16/Project16Video";
import { Project16Wf2Sample } from "./projects/project-16/Project16Wf2Sample";
import { WF2_SAMPLE_FRAMES } from "./projects/project-16/scenes/Scene01Wf2";
import {
  FPS as P16_FPS,
  TOTAL_FRAMES as P16_TOTAL_FRAMES,
} from "./projects/project-16/storyData";
import { Project17Video } from "./projects/project-17/Project17Video";
import {
  FPS as P17_FPS,
  TOTAL_FRAMES as P17_TOTAL_FRAMES,
} from "./projects/project-17/storyData";
import { Project18Video } from "./projects/project-18/Project18Video";
import {
  FPS as P18_FPS,
  TOTAL_FRAMES as P18_TOTAL_FRAMES,
} from "./projects/project-18/storyData";
import { Project19Video } from "./projects/project-19/Project19Video";
import {
  FPS as P19_FPS,
  TOTAL_FRAMES as P19_TOTAL_FRAMES,
} from "./projects/project-19/storyData";
import { Project20Video } from "./projects/project-20/Project20Video";
import {
  FPS as P20_FPS,
  TOTAL_FRAMES as P20_TOTAL_FRAMES,
} from "./projects/project-20/storyData";
import { Project21Video } from "./projects/project-21/Project21Video";
import {
  FPS as P21_FPS,
  TOTAL_FRAMES as P21_TOTAL_FRAMES,
} from "./projects/project-21/storyData";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainStory"
        component={Project1Video}
        durationInFrames={P1_TOTAL_FRAMES}
        fps={P1_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project1"
        component={Project1Video}
        durationInFrames={P1_TOTAL_FRAMES}
        fps={P1_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project2"
        component={Project2Video}
        durationInFrames={P2_TOTAL_FRAMES}
        fps={P2_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project3"
        component={Project3Video}
        durationInFrames={P3_TOTAL_FRAMES}
        fps={P3_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project4"
        component={Project4Video}
        durationInFrames={P4_TOTAL_FRAMES}
        fps={P4_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project5"
        component={Project5Video}
        durationInFrames={P5_TOTAL_FRAMES}
        fps={P5_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project6"
        component={Project6Video}
        durationInFrames={P6_TOTAL_FRAMES}
        fps={P6_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project7"
        component={Project7Video}
        durationInFrames={P7_TOTAL_FRAMES}
        fps={P7_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project8"
        component={Project8Video}
        durationInFrames={P8_TOTAL_FRAMES}
        fps={P8_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project8Short1"
        component={Project8Short1}
        durationInFrames={PROJECT8_SHORTS.Project8Short1.durationInFrames}
        fps={P8_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Project8Short2"
        component={Project8Short2}
        durationInFrames={PROJECT8_SHORTS.Project8Short2.durationInFrames}
        fps={P8_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Project8Short3"
        component={Project8Short3}
        durationInFrames={PROJECT8_SHORTS.Project8Short3.durationInFrames}
        fps={P8_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Project9"
        component={Project9Video}
        durationInFrames={P9_TOTAL_FRAMES}
        fps={P9_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project10"
        component={Project10Video}
        durationInFrames={P10_TOTAL_FRAMES}
        fps={P10_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project10Short1"
        component={Project10Short1}
        durationInFrames={PROJECT10_SHORTS.Project10Short1.durationInFrames}
        fps={P10_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Project10Short2"
        component={Project10Short2}
        durationInFrames={PROJECT10_SHORTS.Project10Short2.durationInFrames}
        fps={P10_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Project10Short3"
        component={Project10Short3}
        durationInFrames={PROJECT10_SHORTS.Project10Short3.durationInFrames}
        fps={P10_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Project11"
        component={Project11Video}
        durationInFrames={P11_TOTAL_FRAMES}
        fps={P11_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project12"
        component={Project12Video}
        durationInFrames={P12_TOTAL_FRAMES}
        fps={P12_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project13"
        component={Project13Video}
        durationInFrames={P13_TOTAL_FRAMES}
        fps={P13_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project13Short1"
        component={Project13Short1}
        durationInFrames={PROJECT13_SHORTS.Project13Short1.durationInFrames}
        fps={P13_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Project13Short2"
        component={Project13Short2}
        durationInFrames={PROJECT13_SHORTS.Project13Short2.durationInFrames}
        fps={P13_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Project14"
        component={Project14Video}
        durationInFrames={P14_TOTAL_FRAMES}
        fps={P14_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project15"
        component={Project15Video}
        durationInFrames={P15_TOTAL_FRAMES}
        fps={P15_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project16"
        component={Project16Video}
        durationInFrames={P16_TOTAL_FRAMES}
        fps={P16_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project16Wf2Sample"
        component={Project16Wf2Sample}
        durationInFrames={WF2_SAMPLE_FRAMES}
        fps={P16_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project17"
        component={Project17Video}
        durationInFrames={P17_TOTAL_FRAMES}
        fps={P17_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project18"
        component={Project18Video}
        durationInFrames={P18_TOTAL_FRAMES}
        fps={P18_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project19"
        component={Project19Video}
        durationInFrames={P19_TOTAL_FRAMES}
        fps={P19_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project20"
        component={Project20Video}
        durationInFrames={P20_TOTAL_FRAMES}
        fps={P20_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Project21"
        component={Project21Video}
        durationInFrames={P21_TOTAL_FRAMES}
        fps={P21_FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
