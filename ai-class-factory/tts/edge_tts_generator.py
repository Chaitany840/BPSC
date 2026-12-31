"""Edge TTS narration generator (uses Microsoft online speech service; not offline)."""
import asyncio
from pathlib import Path
from tts.voice_config import get_voice


async def _synthesize(text: str, out_mp3: Path, voice: str, rate: str, pitch: str) -> None:
    import edge_tts

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    await communicate.save(str(out_mp3))


def generate_narration_mp3(
    text: str,
    out_mp3: Path,
    language: str = "hi",
    gender: str = "male",
    rate: str = "+0%",
    pitch: str = "+0Hz",
) -> Path:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    voice = get_voice(language, gender)
    asyncio.run(_synthesize(text, out_mp3, voice, rate, pitch))
    if not out_mp3.exists() or out_mp3.stat().st_size == 0:
        raise RuntimeError(f"Edge TTS produced empty audio file: {out_mp3}")
    return out_mp3
