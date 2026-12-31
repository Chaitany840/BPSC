"""Voice profiles for Microsoft Edge TTS (online service — requires internet)."""

VOICE_PROFILES = {
    "hi": {
        "male": "hi-IN-MadhurNeural",
        "female": "hi-IN-SwaraNeural",
    },
    "en": {
        "male": "en-IN-PrabhatNeural",
        "female": "en-IN-NeerjaNeural",
    },
}


def get_voice(language: str = "hi", gender: str = "male") -> str:
    lang_group = VOICE_PROFILES.get(language, VOICE_PROFILES["hi"])
    return lang_group.get(gender, lang_group["male"])
