import { existsSync, readFileSync } from "node:fs";

const blocked = [
  "AGPL",
  "GPL",
  "SSPL",
  "BUSL",
  "Elastic License",
  "Commons Clause",
  "Non-Commercial",
];

if (!existsSync("license-report.json")) {
  console.error("license-report.json is missing");
  process.exit(1);
}

const raw = JSON.parse(readFileSync("license-report.json", "utf8"));
const entries = Object.values(raw);

for (const entry of entries) {
  const licenses = String(entry.licenses || "UNKNOWN");
  const found = blocked.find((k) => licenses.includes(k));
  if (found) {
    console.error(`blocked license detected: ${licenses}`);
    process.exit(1);
  }
}

console.log("license policy check passed");
