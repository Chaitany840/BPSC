"""Structured Gemini lecture script generator with offline safe fallback."""
import json
import re
import time
from typing import Dict, Any, List
import requests


LESSON_RESPONSE_SCHEMA: Dict[str, Any] = {
    "type": "OBJECT",
    "properties": {
        "title": {"type": "STRING"},
        "subject": {"type": "STRING"},
        "chapter": {"type": "STRING"},
        "topic": {"type": "STRING"},
        "language": {"type": "STRING"},
        "exam_id": {"type": "STRING"},
        "introduction": {"type": "STRING"},
        "learning_objectives": {"type": "ARRAY", "items": {"type": "STRING"}},
        "sections": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "heading": {"type": "STRING"},
                    "narration": {"type": "STRING"},
                    "visual_hint": {"type": "STRING"},
                    "bullets": {"type": "ARRAY", "items": {"type": "STRING"}},
                },
                "required": ["heading", "narration", "visual_hint", "bullets"],
            },
        },
        "examples": {"type": "ARRAY", "items": {"type": "STRING"}},
        "summary": {"type": "STRING"},
        "revision_questions": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "question": {"type": "STRING"},
                    "options": {"type": "ARRAY", "items": {"type": "STRING"}},
                    "answer": {"type": "STRING"},
                    "explanation": {"type": "STRING"},
                },
                "required": ["question", "options", "answer", "explanation"],
            },
        },
        "needs_admin_review": {"type": "BOOLEAN"},
    },
    "required": [
        "title",
        "subject",
        "chapter",
        "topic",
        "language",
        "exam_id",
        "introduction",
        "learning_objectives",
        "sections",
        "examples",
        "summary",
        "revision_questions",
        "needs_admin_review",
    ],
}


def _parse_json_lenient(raw_text: str) -> Dict[str, Any]:
    text = raw_text.strip()
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text)
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end > start:
        text = text[start : end + 1]
    text = re.sub(r",\s*([}\]])", r"\1", text)
    try:
        return json.loads(text, strict=False)
    except json.JSONDecodeError:
        # Fallback repair: quote bare property names at line starts
        repaired = re.sub(
            r'(?m)^(\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:',
            r'\1"\2":',
            text,
        )
        repaired = re.sub(r",\s*([}\]])", r"\1", repaired)
        return json.loads(repaired, strict=False)


def build_prompt(exam_id: str, subject: str, chapter: str, topic: str, language: str) -> str:
    lang_name = "Hindi (Devanagari)" if language == "hi" else "English"
    return (
        f"You are an expert Bihar competitive exam teacher for {exam_id}.\n"
        f"Generate a factually verified, structured video lecture script ONLY for {exam_id}.\n"
        f"Subject: {subject}\nChapter: {chapter}\nTopic: {topic}\nLanguage: {lang_name}\n\n"
        "Return strict JSON with keys: title, subject, chapter, topic, language, exam_id, "
        "introduction, learning_objectives (array), sections (array of {heading, narration, visual_hint, bullets}), "
        "examples (array), summary, revision_questions (array of {question, options, answer, explanation}), needs_admin_review (bool). "
        "Ensure all JSON keys and string values use valid double quotes and escape any internal double quotes."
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

    prompt_text = build_prompt(exam_id, subject, chapter, topic, language)
    attempts: List[tuple[str, float, bool]] = [
        (model, 0.25, True),
        (model, 0.1, True),
    ]
    for fb_model in ("gemini-flash-latest", "gemini-pro-latest"):
        if fb_model != model:
            attempts.append((fb_model, 0.1, True))

    last_err = None
    for idx, (cur_model, temp, use_schema) in enumerate(attempts):
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{cur_model}:generateContent"
        gen_cfg: Dict[str, Any] = {
            "responseMimeType": "application/json",
            "temperature": temp,
            "maxOutputTokens": 8192,
        }
        if use_schema:
            gen_cfg["responseSchema"] = LESSON_RESPONSE_SCHEMA
        payload = {
            "contents": [{"parts": [{"text": prompt_text}]}],
            "generationConfig": gen_cfg,
        }
        try:
            resp = requests.post(url, headers={"x-goog-api-key": api_key}, json=payload, timeout=120)
            if resp.status_code == 400 and use_schema:
                # Retry immediately without responseSchema if a model rejects the schema constraint
                payload["generationConfig"].pop("responseSchema", None)
                resp = requests.post(url, headers={"x-goog-api-key": api_key}, json=payload, timeout=120)
            if resp.status_code == 404:
                print(f"    [warn] model {cur_model} returned 404, trying next fallback...")
                if last_err is None:
                    last_err = RuntimeError(f"[{cur_model}] HTTP 404: model not found")
                continue
            if resp.status_code in (429, 500, 502, 503, 504):
                last_err = RuntimeError(f"[{cur_model}] HTTP {resp.status_code}: {resp.text[:160]}")
                print(f"    [warn] {last_err}")
                time.sleep(3 * (idx + 1))
                continue
            resp.raise_for_status()
            data = resp.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            parsed = _parse_json_lenient(text)
            parsed["needs_admin_review"] = True  # Enforce editorial review before publishing
            parsed["source_engine"] = cur_model
            return parsed
        except (json.JSONDecodeError, requests.RequestException, KeyError, IndexError) as exc:
            last_err = f"[{cur_model}] {exc}"
            print(f"    [warn] {last_err}")
            time.sleep(2 * (idx + 1))
    raise RuntimeError(f"Gemini script generation failed after {len(attempts)} attempts: {last_err}")
