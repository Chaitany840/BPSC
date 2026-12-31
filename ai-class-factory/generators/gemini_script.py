"""Structured Gemini lecture script generator with offline safe fallback."""
import json
from typing import Dict, Any
import requests


def build_prompt(exam_id: str, subject: str, chapter: str, topic: str, language: str) -> str:
    lang_name = "Hindi (Devanagari)" if language == "hi" else "English"
    return (
        f"You are an expert Bihar competitive exam teacher for {exam_id}.\n"
        f"Generate a factually verified, structured video lecture script ONLY for {exam_id}.\n"
        f"Subject: {subject}\nChapter: {chapter}\nTopic: {topic}\nLanguage: {lang_name}\n\n"
        "Return strict JSON with keys: title, subject, chapter, topic, language, exam_id, "
        "introduction, learning_objectives (array), sections (array of {heading, narration, visual_hint, bullets}), "
        "examples (array), summary, revision_questions (array of {question, options, answer, explanation}), needs_admin_review (bool)."
    )


def generate_lesson_script(
    exam_id: str,
    subject: str,
    chapter: str,
    topic: str,
    language: str,
    api_key: str,
    model: str = "gemini-2.0-flash",
) -> Dict[str, Any]:
    if not api_key:
        return {
            "title": f"{topic} — {subject}",
            "exam_id": exam_id,
            "subject": subject,
            "chapter": chapter,
            "topic": topic,
            "language": language,
            "introduction": (
                f"{topic} का संपूर्ण परीक्षा-केंद्रित अध्ययन ({exam_id})।"
                if language == "hi"
                else f"Complete exam-focused visual lecture on {topic} for {exam_id}."
            ),
            "learning_objectives": [
                f"Understand core facts and syllabus relevance of {topic}",
                "Memorize high-yield exam takeaways and revision points",
            ],
            "sections": [
                {
                    "heading": f"Core Concepts: {topic}",
                    "narration": (
                        f"नमस्ते विद्यार्थियों। आज हम {exam_id} परीक्षा के लिए {subject} का महत्वपूर्ण विषय {topic} पढ़ेंगे। "
                        "कृपया नोट्स बनाएँ और अंत में दिए गए प्रश्नों को हल करें।"
                        if language == "hi"
                        else f"Welcome students. Today we cover {topic} under {subject} strictly for {exam_id}. "
                        "Take concise notes and solve the revision questions at the end."
                    ),
                    "visual_hint": "title_and_bullets",
                    "bullets": [
                        f"Exam: {exam_id}",
                        f"Chapter: {chapter}",
                        "Verify dates & facts with official syllabus",
                    ],
                },
                {
                    "heading": "Revision Summary",
                    "narration": (
                        "अब इस अध्याय के मुख्य बिंदुओं की त्वरित पुनरावृत्ति करें और पोर्टल पर MCQ अभ्यास पूरा करें।"
                        if language == "hi"
                        else "Let us quickly recap the key takeaways before attempting the topic MCQ drill on the portal."
                    ),
                    "visual_hint": "summary_card",
                    "bullets": [
                        "Revise within 24 hours for retention",
                        "Attempt 10+ timed MCQs after watching",
                    ],
                },
            ],
            "examples": [],
            "summary": f"Structured fallback draft for {topic}. Add GEMINI_API_KEY for full AI script generation.",
            "revision_questions": [],
            "needs_admin_review": True,
            "source_engine": "offline_template",
        }

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "contents": [{"parts": [{"text": build_prompt(exam_id, subject, chapter, topic, language)}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.25},
    }
    import re
    import time

    last_err = None
    for attempt in range(3):
        try:
            resp = requests.post(url, headers={"x-goog-api-key": api_key}, json=payload, timeout=120)
            if resp.status_code in (429, 500, 502, 503, 504):
                last_err = RuntimeError(f"HTTP {resp.status_code}: {resp.text[:160]}")
                time.sleep(3 * (attempt + 1))
                continue
            resp.raise_for_status()
            data = resp.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            # Clean occasional markdown fences or trailing commas from Gemini JSON output
            text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text)
            text = re.sub(r",\s*([}\]])", r"\1", text)
            parsed = json.loads(text)
            parsed["needs_admin_review"] = True  # Enforce editorial review before publishing
            parsed["source_engine"] = model
            return parsed
        except (json.JSONDecodeError, requests.RequestException, KeyError, IndexError) as exc:
            last_err = exc
            time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"Gemini script generation failed after 3 attempts: {last_err}")
