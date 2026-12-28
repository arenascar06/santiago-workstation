"""Produce only Howard's localized recordings. Requires FFmpeg and ElevenLabs credits.

Run with --render to spend credits. A dry run just counts outstanding lines.
Set ELEVENLABS_API_KEY in the producer's environment, never in the game.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess
import time
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
VOICE = "TX3LPaxmHKxFdv7VOQHJ"
MODEL = "eleven_v4"
PROFILE = {"provider": "ElevenLabs", "voice": "Liam", "voiceId": VOICE,
           "model": MODEL, "pitchPercent": 108}
URL = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128"


def digest(data):
    return sha256(data).hexdigest()


def direction(key, text):
    if key.startswith("adventure-"):
        return "curious" if "?" in text else "encouraging"
    if key.startswith("discovery-"):
        return "curious" if "?" in text else "excited" if "!" in text else "warm"
    if key.startswith("space-"):
        if key in {"space-complete", "space-home"}:
            return "excited"
        if key == "space-welcome":
            return "cheerful"
        return "curious" if key in {"space-mercury", "space-jupiter", "space-venus"} else "encouraging"
    if key.startswith("final-") or key in {"howard.12", "ap-bien", "howard-voz-carta-4-9",
                                           "tren-12", "howard-voz-inicio-tr12", "cielo-encender"}:
        return "excited"
    if key.startswith("bienvenida") or key in {"observatorio", "howard.0", "howard.1"}:
        return "cheerful"
    if key in {"ap-fallo", "av-falta", "av-peso", "mq-ahorro", "howard.2", "feria-luz"}:
        return "reassuring"
    if "?" in text or key.startswith("howard-voz-inicio"):
        return "curious"
    return "encouraging"


def request_audio(text, lang, emotion, cache):
    body = json.dumps(dict(text="["+emotion+"] "+text, model_id=MODEL, language_code=lang[:2],
                          voice_settings={"stability": 0.5, "similarity_boost": 0.8})).encode()
    path = cache / (digest(VOICE.encode() + body) + ".mp3")
    if not path.exists():
        request = urllib.request.Request(URL, data=body, headers={
            "xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
        for attempt in range(4):
            try:
                with urllib.request.urlopen(request, timeout=75) as response:
                    data = response.read()
                break
            except urllib.error.HTTPError as error:
                if error.code != 429 or attempt == 3:
                    raise
                time.sleep(2 ** (attempt + 1))
        if len(data) < 1500 or not data.startswith((b"ID3", b"\xff")):
            raise ValueError("Missing audio from synthesis service")
        path.write_bytes(data)
    return path


def ffmpeg(*args, data=None):
    return subprocess.run([os.getenv("FFMPEG", "ffmpeg"), "-loglevel", "error", *args, "pipe:1"],
                          input=data, stdout=subprocess.PIPE, check=True,
                          creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0)).stdout


def synthesize(entry, locale, cache):
    key, text, tone = entry
    parts = [text]
    if key == "bienvenida-inicio":
        phrases = re.split(r"(?<=[.!?])\s+", text)
        if len(phrases) != 13:
            raise ValueError("Expected three greeting sentences and ten instructions.")
        parts = [" ".join(phrases[:3]), *phrases[3:]]
    samples = bytearray()
    starts = []
    for part in parts:
        if samples:
            samples.extend(bytes(24000))  # Half a second to find the next button.
        starts.append(round(len(samples) / 48000, 3))
        raw = request_audio(part, locale, tone, cache)
        samples.extend(ffmpeg("-i", str(raw), "-af", "aresample=24000,asetrate=25920,aresample=24000,atempo=0.95",
                              "-ac", "1", "-ar", "24000", "-f", "s16le"))
    audio = ffmpeg("-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "pipe:0",
                   "-c:a", "libmp3lame", "-b:a", "40k", "-write_xing", "0",
                   "-id3v2_version", "0", "-map_metadata", "-1", "-f", "mp3", data=samples)
    if len(audio) % 120 or len(audio) < 2400:
        raise ValueError(f"Invalid MP3 for {locale}/{key}")
    return key, tone, audio, starts


def produce(locale, args):
    folder = ROOT / "assets" / "audio" / locale
    index = folder / "manifest.json"
    manifest = json.loads(index.read_text("utf8"))
    lines = json.loads((ROOT / "locales" / locale / "voices.json").read_text("utf8"))
    jobs = []
    for key, clip in manifest["clips"].items():
        if clip["speaker"] != "Howard":
            continue
        text = lines[key]
        tone = direction(key, text)
        target = folder / (key + ".mp3")
        if (manifest["cast"]["Howard"] == PROFILE and clip.get("emotion") == tone
                and clip["textHash"] == digest(text.encode()) and target.is_file()
                and clip["audioHash"] == digest(target.read_bytes())):
            continue
        jobs.append((key, text, tone))
    print(locale, len(jobs), "lines to produce,", sum(len(e[1]) for e in jobs), "characters", flush=True)
    if not jobs or not args.render:
        return
    args.cache.mkdir(parents=True, exist_ok=True)
    manifest["cast"]["Howard"] = PROFILE
    manifest["synthesis"] = "Howard by ElevenLabs. Guest dialogue rendered locally using kokoro-onnx 0.6.1."
    with ThreadPoolExecutor(2) as pool:
        futures = [pool.submit(synthesize, entry, locale, args.cache) for entry in jobs]
        try:
            for number, future in enumerate(futures, 1):
                key, tone, audio, starts = future.result()
                target = folder / (key + ".mp3")
                target.write_bytes(audio)
                if len(starts) > 1:
                    manifest["guideStarts"] = starts
                manifest["clips"][key].update(textHash=digest(lines[key].encode()),
                    audioHash=digest(audio), milliseconds=len(audio)//120*24, emotion=tone)
                if number % 10 == 0 or number == len(jobs):
                    print(locale, number, key, flush=True)
        finally:
            for future in futures:
                future.cancel()
            index.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", "utf8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render", action="store_true")
    parser.add_argument("--cache", type=Path, default=Path.home() / ".cache" / "santiago-howard")
    options = parser.parse_args()
    for language in ["en-US", "pt-BR"]:
        produce(language, options)
