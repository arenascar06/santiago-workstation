"""Render translated voice packs locally. Only the resulting MP3s are needed to play.

Producer environment: Python 3.12, kokoro-onnx==0.6.1, lameenc==1.9.0 and scipy.
Download the two files in MODELS from RELEASE to a separate directory first.
Example: python scripts/render-voices.py --models /path/to/models en-US pt-BR
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
import re
import subprocess
from pathlib import Path

import lameenc
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly


ROOT = Path(__file__).resolve().parents[1]
RELEASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0"
MODELS = {
    "kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}
# Each character keeps the same voice blend, pitch and pace throughout the game.
# The Portuguese model supplies only three native voices. Keep a Brazilian voice
# dominant in each blend and use the pt-br phonemizer for the entire script.
CAST = {
    "en-US": {
        "Howard": ("am_puck", "am_fenrir", .18, 110, .99),
        "Amanda": ("af_bella", "af_heart", .32, 119, 1.01),
        "Carmen": ("af_sarah", "af_heart", .25, 95, .92),
        "Vanessa": ("af_heart", "af_sarah", .15, 99, .97),
        "Carlos": ("am_michael", "am_onyx", .28, 91, .96),
        "Germán": ("am_fenrir", "am_puck", .24, 104, 1.01),
        "Alí": ("am_michael", "am_echo", .35, 100, .98),
        "Verónica": ("af_kore", "af_heart", .18, 99, .99),
        "Gabriela": ("af_aoede", "af_bella", .27, 105, 1.00),
    },
    "pt-BR": {
        "Howard": ("pm_alex", "am_puck", .20, 110, .99),
        "Amanda": ("pf_dora", "af_bella", .25, 121, 1.02),
        "Carmen": ("pf_dora", "af_sarah", .32, 92, .93),
        "Vanessa": ("pf_dora", "af_heart", .16, 100, .98),
        "Carlos": ("pm_santa", "pm_alex", .24, 90, .95),
        "Germán": ("pm_alex", "am_fenrir", .25, 101, 1.01),
        "Alí": ("pm_alex", "pm_santa", .40, 95, .98),
        "Verónica": ("pf_dora", "af_kore", .35, 96, .99),
        "Gabriela": ("pf_dora", "af_heart", .36, 108, 1.01),
    },
}
# Keep each line inside its existing cut in the three story introductions.
WINDOWS = {
    "amanda-sobre": 7.29, "amanda-carta": 9.99,
    "gabriela": 7.60, "gabriela-voz-ci01-4": 6.00, "ali": 7.55,
    "vanessa": 7.25, "german": 5.76, "carlos": 6.94, "vanessa-voz-tr01-4": 7.81,
}
BITRATE = 40
RATE = 24000


def load_model(folder):
    for filename, digest in MODELS.items():
        if sha256((folder / filename).read_bytes()).hexdigest() != digest:
            raise ValueError(f"Unexpected model file {filename}. Check {RELEASE}")
    options = ort.SessionOptions()
    options.intra_op_num_threads = options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(folder / "kokoro-v1.0.onnx"), options, providers=["CPUExecutionProvider"])
    return Kokoro.from_session(session, str(folder / "voices-v1.0.bin"))


def speakers():
    # Read actors from the canonical cue catalog to keep the scene assignments intact.
    query = """
    const records = Object.entries(require('./src/laboratory/voice-catalog.cjs'));
    console.log(JSON.stringify(Object.fromEntries(records.map(([k,v])=>[k,v.speaker||'Howard']))))
    """
    result = subprocess.run(["node", "-e", query], cwd=ROOT, capture_output=True, check=True,
                            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    cast = json.loads(result.stdout)
    cast.update({f"howard.{i}": "Howard" for i in range(13)})
    return cast


def encode(samples, pitch):
    if pitch != 100:
        samples = resample_poly(samples, 100, pitch)
    rms = np.sqrt(np.mean(samples ** 2))
    if not np.isfinite(rms) or rms < .001 or samples.size < RATE * .15:
        raise ValueError("Invalid or silent speech")
    samples *= min(.102 / rms, .91 / np.max(np.abs(samples)))
    pcm = (samples * 32767).astype("<i2")
    encoder = lameenc.Encoder()
    encoder.set_channels(1)
    encoder.set_in_sample_rate(RATE)
    encoder.set_out_sample_rate(RATE)
    encoder.set_bit_rate(BITRATE)
    encoder.set_quality(2)
    return bytes(encoder.encode(pcm.tobytes()) + encoder.flush())


def render(model, locale, jobs):
    lines = json.loads((ROOT / "locales" / locale / "voices.json").read_text("utf-8"))
    actors = speakers()
    if lines.keys() != actors.keys():
        raise ValueError(f"{locale} cue IDs differ: {actors.keys() ^ lines.keys()}")
    folder = ROOT / "assets" / "audio" / locale
    folder.mkdir(parents=True, exist_ok=True)
    styles = {actor: model.voices[a] * (1 - w) + model.voices[b] * w
              for actor, (a, b, w, _, _) in CAST[locale].items()}
    manifest = {
        "locale": locale,
        "model": "Kokoro-82M v1.0 by hexgrad",
        "modelSource": "https://huggingface.co/hexgrad/Kokoro-82M",
        "modelLicense": "Apache-2.0",
        "modelFiles": RELEASE,
        "synthesis": "Local speech synthesis using kokoro-onnx 0.6.1. No model weights included.",
        "format": {"codec": "mp3", "channels": 1, "sampleRate": RATE, "kbps": BITRATE},
        "castFields": ["voice", "blend", "blendWeight", "pitchPercent", "pace"],
        "cast": CAST[locale],
        "clips": {},
    }
    index = folder / "manifest.json"
    previous = json.loads(index.read_text("utf-8")) if index.exists() else {}
    previous_cast = previous.get("cast", {})
    manifest["guideStarts"] = previous.get("guideStarts", [])

    def speak(item):
        key, segments = item
        actor = actors[key]
        _, _, _, pitch, pace = CAST[locale][actor]
        speed = pace * 100 / pitch
        if key == "bienvenida-inicio":
            # Let the player find each button before Howard introduces another.
            samples = []
            starts = []
            for segment in segments:
                if samples:
                    samples.append(np.zeros(round(.52 * RATE * pitch / 100), dtype=np.float32))
                starts.append(round(sum(map(len, samples)) / RATE * 100 / pitch, 3))
                line, _ = model.create(segment, voice=styles[actor], speed=speed * .88, is_phonemes=True)
                samples.append(line)
            return key, encode(np.concatenate(samples), pitch), starts

        for attempt in range(4):
            samples, rate = model.create(segments[0], voice=styles[actor], speed=speed, is_phonemes=True)
            if rate != RATE:
                raise ValueError(f"Unexpected sample rate {rate}")
            duration = len(samples) * 100 / (RATE * pitch)
            # Short, word-dense dialogue can sound rushed even at a normal pace.
            if key not in WINDOWS:
                target = len(lines[key].split()) * 60 / 195
                if attempt == 0 and duration < .94 * target:
                    speed *= max(.76, duration / target)
                    continue
                return key, encode(samples, pitch), None
            if duration <= WINDOWS[key] - .14:
                return key, encode(samples, pitch), None
            speed *= duration / (WINDOWS[key] - .25)
        raise ValueError(f"Line too long for intro: {locale}/{key}")

    # Phonemize on one thread. eSpeak shares a single language setting.
    tasks = []
    for key in dict.fromkeys([*WINDOWS, *actors]):
        text = lines[key]
        if not isinstance(text, str) or not text.strip():
            raise ValueError(f"Missing translation for {locale}/{key}")
        actor = actors[key]
        clip = {"speaker": actor, "textHash": sha256(text.encode()).hexdigest()}
        manifest["clips"][key] = clip
        old = previous.get("clips", {}).get(key, {})
        target = folder / f"{key}.mp3"
        if (previous.get("format") == manifest["format"]
                and previous_cast.get(actor) == list(CAST[locale][actor])
                and (key != "bienvenida-inicio" or len(manifest["guideStarts"]) == 11)
                and all(old.get(k) == v for k, v in clip.items())
                and target.exists() and sha256(target.read_bytes()).hexdigest() == old.get("audioHash")):
            clip.update(old)
            continue
        text = re.sub(r"[«»“”]", '"', text).replace("…", "...")
        segments = [text]
        if key == "bienvenida-inicio":
            phrases = re.split(r"(?<=[.!?])\s+", text)
            if len(phrases) != 13:
                raise ValueError("Use three greeting sentences, then one instruction per guide step")
            segments = [" ".join(phrases[:3]), *phrases[3:]]
        tasks.append((key, [model.tokenizer.phonemize(s, locale.lower()) for s in segments]))

    with ThreadPoolExecutor(jobs) as pool:
        for number, (key, audio, starts) in enumerate(pool.map(speak, tasks), 1):
            if starts:
                manifest["guideStarts"] = starts
            (folder / f"{key}.mp3").write_bytes(audio)
            clip = manifest["clips"][key]
            clip.update(audioHash=sha256(audio).hexdigest(), milliseconds=round(len(audio) * 8 / BITRATE))
            if number % 50 == 0 or number == len(tasks) or key in WINDOWS:
                print(f"{locale} {number}/{len(tasks)} · {key} · {clip['milliseconds']} ms", flush=True)
                index.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", "utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--models", type=Path, required=True)
    parser.add_argument("--jobs", type=int, default=1, help="Number of parallel CPU inferences")
    parser.add_argument("languages", choices=tuple(CAST), nargs="+")
    args = parser.parse_args()
    engine = load_model(args.models)
    for language in args.languages:
        render(engine, language, args.jobs)
