"""
Nagrywa frazy z .tts/phrases.json głosem Piper (de_DE-thorsten-high) do public/audio/<klucz>.mp3
i zapisuje listę dostępnych nagrań do src/data/audio-manifest.json.

Wymaga: venv z `pip install piper-tts`, modelu w .tts/voices/ i ffmpeg w PATH.
Uruchomienie: npm run audio
"""
import json
import subprocess
import sys
import time
import wave
from pathlib import Path

from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / ".tts" / "voices" / "de_DE-thorsten-high.onnx"
OUT = ROOT / "public" / "audio"
TMP = ROOT / ".tts" / "tmp.wav"
MANIFEST = ROOT / "src" / "data" / "audio-manifest.json"

# trochę wolniej i spokojniej niż domyślnie – lepiej dla początkujących
CONFIG = SynthesisConfig(length_scale=1.08, noise_scale=0.6, noise_w_scale=0.7)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    phrases = json.loads((ROOT / ".tts" / "phrases.json").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    keys = {p["key"] for p in phrases}

    # usuń nagrania, których aplikacja już nie używa
    for f in OUT.glob("*.mp3"):
        if f.stem not in keys:
            f.unlink()

    todo = [p for p in phrases if not (OUT / f"{p['key']}.mp3").exists()]
    print(f"Fraz: {len(phrases)}, do nagrania: {len(todo)}")
    if todo:
        voice = PiperVoice.load(str(MODEL))
        t0 = time.time()
        for i, p in enumerate(todo, 1):
            with wave.open(str(TMP), "wb") as wf:
                voice.synthesize_wav(p["text"], wf, syn_config=CONFIG)
            subprocess.run(
                [
                    "ffmpeg", "-y", "-loglevel", "error", "-i", str(TMP),
                    # przytnij ciszę na początku, mono, MP3 ~48 kb/s
                    "-af", "silenceremove=start_periods=1:start_threshold=-50dB,apad=pad_dur=0.15",
                    "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-b:a", "48k",
                    str(OUT / f"{p['key']}.mp3"),
                ],
                check=True,
            )
            if i % 50 == 0 or i == len(todo):
                print(f"  {i}/{len(todo)}  ({time.time() - t0:.0f} s)")
        TMP.unlink(missing_ok=True)

    MANIFEST.write_text(json.dumps(sorted(keys)), encoding="utf-8")
    size = sum(f.stat().st_size for f in OUT.glob("*.mp3")) / 1024 / 1024
    print(f"Gotowe: {len(keys)} nagrań, {size:.1f} MB → public/audio/, manifest → {MANIFEST.relative_to(ROOT)}")


if __name__ == "__main__":
    sys.exit(main())
