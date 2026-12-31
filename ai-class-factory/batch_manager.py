"""Automated sequential batch-production manager for Bihar Daroga AI Video & PDF Library.
Tuned for Windows 11 / Intel Core i5-1235U / 8 GB RAM (single-threaded sequential queue).
Refuses to fabricate fake Gemini content if GEMINI_API_KEY is missing.
"""
import argparse
import json
import sys
import time
from pathlib import Path
from typing import Dict, Any, List

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
SYLLABUS_JSON = PROJECT_ROOT / "DAROGA_COMPLETE_SYLLABUS.json"
STATE_FILE = BASE_DIR / "exports" / "production_state.json"

if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

try:
    from dotenv import load_dotenv
    load_dotenv(BASE_DIR / ".env")
except ImportError:
    pass

from config import FactoryConfig


def load_jobs() -> List[Dict[str, Any]]:
    data = json.loads(SYLLABUS_JSON.read_text(encoding="utf-8"))
    jobs: List[Dict[str, Any]] = []
    for sub in data["subjects"]:
        for ch in sub["chapters"]:
            for t in ch["topics"]:
                jobs.append({
                    "key": f"{sub['id']}/{ch['id']}/{t['id']}",
                    "exam_id": "BIHAR_DAROGA",
                    "batch": sub["batch"],
                    "subject_id": sub["id"],
                    "subject_name": sub["name_en"],
                    "chapter_id": ch["id"],
                    "chapter_name": ch["name_en"],
                    "topic_id": t["id"],
                    "topic_name": t["name_en"],
                    "is_pilot": bool(t.get("is_pilot", False)),
                })
    return jobs


def load_state() -> Dict[str, Any]:
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text(encoding="utf-8"))
    return {"jobs": {}, "updated_at": None}


def save_state(state: Dict[str, Any]) -> None:
    STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    state["updated_at"] = time.strftime("%Y-%m-%dT%H:%M:%S")
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def print_status(jobs: List[Dict[str, Any]], state: Dict[str, Any]) -> None:
    counts: Dict[str, int] = {}
    for j in jobs:
        st = state["jobs"].get(j["key"], {}).get("status", "pending")
        counts[st] = counts.get(st, 0) + 1
    print(f"=== Bihar Daroga AI Production Queue ({len(jobs)} total topics) ===")
    for k, v in sorted(counts.items()):
        print(f"  {k:22s}: {v}")
    by_batch: Dict[int, int] = {}
    for j in jobs:
        by_batch[j["batch"]] = by_batch.get(j["batch"], 0) + 1
    print("  By batch priority     :", ", ".join(f"Batch {b}: {c}" for b, c in sorted(by_batch.items())))


def main() -> int:
    parser = argparse.ArgumentParser(description="Bihar Daroga AI Batch Production Manager")
    parser.add_argument("--status", action="store_true", help="Show queue counts and progress")
    parser.add_argument("--pilot", action="store_true", help="Run Champaran Satyagraha 1917 pilot lesson")
    parser.add_argument("--batch", type=int, help="Generate all topics in batch 1..5")
    parser.add_argument("--subject", help="Generate all topics for one subject_id")
    parser.add_argument("--chapter", help="Generate all topics for one chapter_id")
    parser.add_argument("--topic", help="Generate a single topic_id")
    parser.add_argument("--all", action="store_true", help="Queue all 48 syllabus topics sequentially")
    parser.add_argument("--lang", default="both", choices=["hi", "en", "both"])
    parser.add_argument("--notes-only", action="store_true")
    parser.add_argument("--videos-only", action="store_true")
    parser.add_argument("--retry-failed", action="store_true")
    args = parser.parse_args()

    jobs = load_jobs()
    state = load_state()
    if args.status or not any([args.pilot, args.batch, args.subject, args.chapter, args.topic, args.all, args.retry_failed]):
        print_status(jobs, state)
        return 0

    cfg = FactoryConfig()
    if not cfg.gemini_api_key:
        print(
            "BLOCKED: GEMINI_API_KEY is not configured.\n"
            "Per project quality policy, no fake AI scripts/PDFs/videos will be generated.\n"
            "Configure it securely:\n"
            "  1. Copy-Item ai-class-factory\\.env.example ai-class-factory\\.env\n"
            "  2. Add GEMINI_API_KEY=<your_key> inside ai-class-factory\\.env\n"
            "  3. pip install -r ai-class-factory\\requirements.txt\n"
            "  4. Re-run: python ai-class-factory/batch_manager.py --pilot"
        )
        return 2

    selected = [
        j for j in jobs
        if (args.pilot and j["is_pilot"])
        or (args.batch and j["batch"] == args.batch)
        or (args.subject and j["subject_id"] == args.subject)
        or (args.chapter and j["chapter_id"] == args.chapter)
        or (args.topic and j["topic_id"] == args.topic)
        or args.all
        or (args.retry_failed and state["jobs"].get(j["key"], {}).get("status") == "failed")
    ]
    if not selected:
        print("No matching jobs selected.")
        return 1

    langs = ["hi", "en"] if args.lang == "both" else [args.lang]
    from app import run_pipeline as run_single_video  # noqa: E402
    from generators.gemini_script import generate_lesson_script
    from generators.pdf_notes import generate_study_pdfs

    for idx, job in enumerate(selected, start=1):
        existing = state["jobs"].get(job["key"], {})
        if existing.get("status") in ("awaiting_review", "approved", "published") and not args.retry_failed:
            print(f"[SKIP {idx}/{len(selected)}] Already done: {job['key']}")
            continue

        out_dir = (
            cfg.exports_dir
            / "BIHAR_DAROGA"
            / job["subject_id"].upper().replace("-", "_")
            / job["chapter_id"].upper().replace("-", "_")
            / job["topic_id"].upper().replace("-", "_")
        )
        out_dir.mkdir(parents=True, exist_ok=True)
        print(f"\n=== [{idx}/{len(selected)}] {job['subject_name']} → {job['topic_name']} ===")
        try:
            for lg in langs:
                script_file = out_dir / f"script-{lg}.json"
                if script_file.exists() and script_file.stat().st_size > 200:
                    print(f"      [CACHE] Reusing existing {script_file.name}")
                    script = json.loads(script_file.read_text(encoding="utf-8"))
                else:
                    script = generate_lesson_script(
                        exam_id="BIHAR_DAROGA",
                        subject=job["subject_name"],
                        chapter=job["chapter_name"],
                        topic=job["topic_name"],
                        language=lg,
                        api_key=cfg.gemini_api_key,
                        model=cfg.gemini_model,
                    )
                    script_file.write_text(json.dumps(script, ensure_ascii=False, indent=2), encoding="utf-8")
                if not args.videos_only:
                    generate_study_pdfs(script, out_dir, lang=lg)
                if not args.notes_only:
                    ns = argparse.Namespace(
                        lesson=f"{job['topic_id']}-{lg}",
                        exam="BIHAR_DAROGA",
                        subject=job["subject_name"],
                        chapter=job["chapter_name"],
                        topic=job["topic_name"],
                        lang=lg,
                        voice_gender="male",
                        skip_whisper=False,
                        blender=False,
                        approve_upload=False,
                    )
                    run_single_video(ns, cfg, preloaded_script=script, custom_out_dir=out_dir)

            state["jobs"][job["key"]] = {
                "status": "awaiting_review",
                "output_dir": str(out_dir),
                "languages": langs,
                "updated_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
            }
        except Exception as exc:
            state["jobs"][job["key"]] = {
                "status": "failed",
                "error": str(exc),
                "updated_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
            }
            print(f"[FAILED] {job['key']}: {exc}")
        save_state(state)

    print_status(jobs, state)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
