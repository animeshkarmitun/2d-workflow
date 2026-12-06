import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

if (process.platform === "win32") {
  Config.setChromiumOpenGlRenderer("angle");
  Config.setConcurrency(12);
  Config.setBrowserExecutable(
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
  );
} else {
  Config.setChromiumOpenGlRenderer("swangle");
  Config.setConcurrency(3);
}
