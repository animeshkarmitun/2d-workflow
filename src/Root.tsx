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
  FPS as P8_FPS,
  TOTAL_FRAMES as P8_TOTAL_FRAMES,
} from "./projects/project-8/storyData";
import { Project9Video } from "./projects/project-9/Project9Video";
import {
  FPS as P9_FPS,
  TOTAL_FRAMES as P9_TOTAL_FRAMES,
} from "./projects/project-9/storyData";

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
        id="Project9"
        component={Project9Video}
        durationInFrames={P9_TOTAL_FRAMES}
        fps={P9_FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
