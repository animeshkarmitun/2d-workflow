import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
Config.setConcurrency(12);
Config.setBrowserExecutable(
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
);
