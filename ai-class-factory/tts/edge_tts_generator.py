"""Resilient neural TTS narration generator:
1. Tries Microsoft Edge TTS (online service) with retries & voice fallback.
2. Falls back to Gemini TTS (gemini-2.5-flash-preview-tts via x-goog-api-key) when
   GEMINI_API_KEY is configured and Edge TTS returns WebSocket 1006 / rate-limit errors.
"""
import asyncio
import base64
import os
import shutil
import subprocess
import time
from pathlib import Path
from tts.voice_config import VOICE_PROFILES, get_voice


async def _edge_synthesize(text: str, out_mp3: Path, voice: str, rate: str, pitch: str) -> None:
    import edge_tts

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    await communicate.save(str(out_mp3))


def _gemini_tts_fallback(text: str, out_mp3: Path, language: str) -> bool:
    import requests

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return False
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return False

    print("      [TTS Fallback] Edge TTS unavailable -> using Gemini 2.5 Flash Preview TTS...")
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent"
    voice_name = "Kore" if language == "hi" else "Charon"
    style = (
        "Speak clearly and warmly as an expert Bihar Daroga teacher in Hindi:\n\n"
        if language == "hi"
        else "Speak clearly and warmly as an expert Bihar Daroga teacher in Indian English:\n\n"
    )
    payload = {
        "contents": [{"parts": [{"text": style + text[:3500]}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice_name}
                }
            },
        },
    }
    resp = requests.post(url, headers={"x-goog-api-key": api_key}, json=payload, timeout=120)
    if not resp.ok:
        print(f"      [TTS Fallback] Gemini TTS HTTP {resp.status_code}: {resp.text[:160]}")
        return False

    data = resp.json()
    part = data["candidates"][0]["content"]["parts"][0]
    inline = part.get("inlineData", {})
    raw_b64 = inline.get("data", "")
    if not raw_b64:
        return False
    pcm_bytes = base64.b64decode(raw_b64)
    raw_pcm = out_mp3.with_suffix(".pcm")
    raw_pcm.write_bytes(pcm_bytes)
    subprocess.run(
        [
            ffmpeg, "-y", "-f", "s16le", "-ar", "24000", "-ac", "1",
            "-i", str(raw_pcm),
            "-c:a", "libmp3lame", "-b:a", "128k",
            str(out_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    raw_pcm.unlink(missing_ok=True)
    return out_mp3.exists() and out_mp3.stat().st_size > 1000


def generate_narration_mp3(
    text: str,
    out_mp3: Path,
    language: str = "hi",
    gender: str = "male",
    rate: str = "+0%",
    pitch: str = "+0Hz",
) -> Path:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    primary = get_voice(language, gender)
    alt_gender = "female" if gender == "male" else "male"
    alt_voice = VOICE_PROFILES.get(language, VOICE_PROFILES["hi"]).get(alt_gender, primary)

    last_err = None
    for voice in (primary, alt_voice):
        for attempt in range(2):
            try:
                if out_mp3.exists():
                    out_mp3.unlink(missing_ok=True)
                asyncio.run(_edge_synthesize(text, out_mp3, voice, rate, pitch))
                if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                    print(f"      [Edge TTS] Generated {out_mp3.stat().st_size} bytes using {voice}")
                    return out_mp3
            except Exception as exc:
                last_err = exc
                print(f"      [Edge TTS retry {attempt + 1}] {voice}: {exc}")
                time.sleep(1.5)

    if _gemini_tts_fallback(text, out_mp3, language):
        print(f"      [Gemini TTS] Generated {out_mp3.stat().st_size} bytes successfully")
        return out_mp3

    raise RuntimeError(f"Both Edge TTS and Gemini TTS failed. Last Edge TTS error: {last_err}")
