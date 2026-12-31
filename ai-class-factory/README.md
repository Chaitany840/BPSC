# AI Class Factory (`ai-class-factory/`)

Modular, CPU-friendly Python video-production engine for **BPSC PrepZone + Bihar Daroga Academy**, tuned for **Windows 11 • Intel Core i5-1235U • 8 GB RAM (no GPU/CUDA required)**.

## Setup (Windows 11)
```powershell
cd ai-class-factory
pip install -r requirements.txt
Copy-Item .env.example .env   # Add GEMINI_API_KEY and optional Cloudflare R2 keys
python app.py --check-env
```

## Generate a Lesson Video (Awaits Admin Approval)
```powershell
python app.py --lesson dar-les-001 --exam BIHAR_DAROGA --subject "History" --chapter "Freedom Struggle" --topic "Champaran Satyagraha 1917" --lang hi
```
Output is saved under `ai-class-factory/exports/dar-les-001/` (`_720p.mp4`, `_480p.mp4`, `thumbnail.jpg`, `.vtt`/`.srt`, `notes.pdf`, `script.json`, `manifest.json`) with **`status: "awaiting_approval"`** and temp files automatically removed.

## Approve & Upload to Cloudflare R2
After reviewing the rendered video locally:
```powershell
python app.py --lesson dar-les-001 --approve-upload
```

## Hardware & Service Notes
- **Edge TTS** uses Microsoft's online speech service (internet required; not offline).
- **Whisper** runs with `--fp16 False` using `tiny` model by default for 8 GB RAM laptops.
- **Blender** is optional for selected 3D intros (`--blender`); set `BLENDER_PATH` if not on `PATH`.
- **Never** commit `.env`, `R2_*` credentials, or `GEMINI_API_KEY` to Git.
