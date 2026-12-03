import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";

/**
 * Root wrapper that guarantees offline local Hind Siliguri Bangla fonts are loaded before frame capture.
 */
export const StoryShell: React.FC<{
  backgroundColor?: string;
  children: React.ReactNode;
}> = ({ backgroundColor = "#020617", children }) => {
  const [fontHandle] = useState(() => delayRender("Load Hind Siliguri font"));

  useEffect(() => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        continueRender(fontHandle);
      }
    };
    const timer = setTimeout(done, 3000);
    if (typeof document !== "undefined" && document.fonts) {
      Promise.race([
        document.fonts.load('700 40px "Hind Siliguri"'),
        document.fonts.ready,
      ])
        .then(done)
        .catch(done);
    } else {
      done();
    }
    return () => clearTimeout(timer);
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <style>
        {`
          @font-face {
            font-family: "Hind Siliguri";
            src: url("${staticFile("fonts/HindSiliguri-Regular.ttf")}") format("truetype");
            font-weight: 400 500;
            font-style: normal;
            font-display: swap;
          }
          @font-face {
            font-family: "Hind Siliguri";
            src: url("${staticFile("fonts/HindSiliguri-SemiBold.ttf")}") format("truetype");
            font-weight: 600;
            font-style: normal;
            font-display: swap;
          }
          @font-face {
            font-family: "Hind Siliguri";
            src: url("${staticFile("fonts/HindSiliguri-Bold.ttf")}") format("truetype");
            font-weight: 700;
            font-style: normal;
            font-display: swap;
          }
        `}
      </style>
      {children}
    </AbsoluteFill>
  );
};
