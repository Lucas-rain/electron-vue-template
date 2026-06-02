import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pidFile = path.join(__dirname, ".debug.pid");

if (!fs.existsSync(pidFile)) {
  process.exit(0);
}

const pidText = fs.readFileSync(pidFile, "utf8").trim();
const pid = Number.parseInt(pidText, 10);

if (Number.isInteger(pid) && pid > 0) {
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    try {
      process.kill(pid, "SIGTERM");
    } catch {
      // Process already exited.
    }
  }
}

fs.unlinkSync(pidFile);
