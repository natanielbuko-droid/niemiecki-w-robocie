// Uruchamia scripts/generate-audio.py w venv z .tts/venv (Windows lub Linux/macOS).
const { spawnSync } = require("node:child_process");
const { existsSync } = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const py = [".tts/venv/Scripts/python.exe", ".tts/venv/bin/python"].map((p) => path.join(root, p)).find(existsSync);
if (!py) {
  console.error("Brak środowiska .tts/venv – zobacz README, sekcja „Nagrania lektora”.");
  process.exit(1);
}
const r = spawnSync(py, ["-I", path.join(__dirname, "generate-audio.py")], { stdio: "inherit" });
process.exit(r.status ?? 1);
