import { Config } from "@remotion/cli/config";

// Renders with the Chrome installed on the machine when REMOTION_BROWSER is
// set (no browser download); otherwise Remotion fetches its own headless shell.
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(90);
Config.setConcurrency(4);
