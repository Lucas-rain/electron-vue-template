import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { spawn, spawnSync } from "node:child_process";

const pkg = createRequire(import.meta.url)("../package.json");
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pidFile = path.join(__dirname, ".debug.pid");

// write .debug.env
const envContent = Object.entries(pkg.debug.env).map(([key, val]) => `${key}=${val}`);
fs.writeFileSync(path.join(__dirname, ".debug.env"), envContent.join("\n"));

const devEnv = {
  ...process.env,
  VSCODE_DEBUG: "true",
};

const spawnDevServer = () => {
  if (process.platform === "win32") {
    // 在 Windows 下通过 cmd 包裹 npm 命令，规避直接 spawn npm.cmd 偶发 EINVAL。
    return spawn("cmd.exe", ["/d", "/s", "/c", "npm run dev"], {
      stdio: "inherit",
      env: devEnv,
    });
  }

  return spawn("npm", ["run", "dev"], {
    stdio: "inherit",
    env: devEnv,
  });
};

// bootstrap
const devProc = spawnDevServer();

fs.writeFileSync(pidFile, String(devProc.pid));

let cleaned = false;

function cleanupDevProc() {
  if (cleaned) {
    return;
  }

  cleaned = true;

  if (devProc.pid && !devProc.killed) {
    if (process.platform === "win32") {
      spawnSync("taskkill", ["/PID", String(devProc.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      try {
        process.kill(devProc.pid, "SIGTERM");
      } catch {
        // Process already exited.
      }
    }
  }

  if (fs.existsSync(pidFile)) {
    fs.unlinkSync(pidFile);
  }
}

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(signal, () => {
    cleanupDevProc();
    process.exit(0);
  });
}

process.on("exit", cleanupDevProc);

devProc.on("exit", (code) => {
  cleanupDevProc();
  process.exit(code ?? 0);
});
