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
    </>
  );
};
