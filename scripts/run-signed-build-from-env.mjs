import { existsSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { resolve } from "node:path";

const [, , targetScript, ...requiredEnvKeys] = process.argv;

if (!targetScript) {
  console.error("Usage: node scripts/run-signed-build-from-env.mjs <npm-script> [REQUIRED_ENV_KEY ...]");
  process.exit(1);
}

const envFilePath = resolve(process.cwd(), ".env.signing");

if (!existsSync(envFilePath)) {
  console.error("Missing .env.signing. Copy .env.signing.example and fill signing values first.");
  process.exit(1);
}

const content = readFileSync(envFilePath, "utf8");
for (const rawLine of content.split(/\r?\n/)) {
  const line = rawLine.trim();
  if (!line || line.startsWith("#")) continue;

  const eqIndex = line.indexOf("=");
  if (eqIndex <= 0) continue;

  const key = line.slice(0, eqIndex).trim();
  let value = line.slice(eqIndex + 1).trim();

  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }

  if (!(key in process.env)) {
    process.env[key] = value;
  }
}

const missingEnvKeys = requiredEnvKeys.filter((key) => !process.env[key]);
if (missingEnvKeys.length > 0) {
  console.error(`Missing required env keys in .env.signing: ${missingEnvKeys.join(", ")}`);
  process.exit(1);
}

const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
const child = spawn(npmCmd, ["run", targetScript], {
  stdio: "inherit",
  shell: false,
  env: process.env,
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});
