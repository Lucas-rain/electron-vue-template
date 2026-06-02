import { existsSync } from "node:fs";
import { resolve } from "node:path";

const version = process.argv[2] || "0.1.0";
const env = process.argv[3] || "test";
const platform = process.argv[4] || "win";
const productName = process.argv[5] || "NewElectronBaseTest";

const getResourceRoot = () => {
  if (platform === "win") {
    return `release/${env}/${version}/win-unpacked/resources`;
  }

  if (platform === "linux") {
    return `release/${env}/${version}/linux-unpacked/resources`;
  }

  if (platform === "mac") {
    return `release/${env}/${version}/mac/${productName}.app/Contents/Resources`;
  }

  console.error(`Unsupported platform: ${platform}`);
  process.exit(1);
};

const root = getResourceRoot();

const required = [
  `${root}/icons/app.png`,
  `${root}/icons/tray.png`,
  `${root}/fonts/README.txt`,
];

const missing = required.filter((file) => !existsSync(resolve(file)));

if (missing.length > 0) {
  console.error("Missing packaged assets:");
  for (const file of missing) {
    console.error(`- ${file}`);
  }
  process.exit(1);
}

console.log(`Packaged assets verified for ${platform}.`);
