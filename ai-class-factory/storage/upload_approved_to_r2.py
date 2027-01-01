"""Bulk Cloudflare R2 uploader for approved Bihar Daroga AI lessons & Cinematic v2 3D classes.
Defaults to --dry-run so nothing uploads without explicit admin confirmation (--confirm-upload).
Never prints or commits R2 credentials.
"""
import argparse
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from config import FactoryConfig
from storage.r2_uploader import upload_asset_to_r2

CONTENT_TYPES = {
    ".mp4": "video/mp4",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".vtt": "text/vtt; charset=utf-8",
    ".srt": "text/plain; charset=utf-8",
    ".pdf": "application/pdf",
    ".mp3": "audio/mpeg",
    ".json": "application/json",
}

UPLOAD_SUFFIXES = (".mp4", ".jpg", ".vtt", ".pdf")


def main() -> int:
    parser = argparse.ArgumentParser(description="Bulk upload approved Bihar Daroga media to Cloudflare R2")
    parser.add_argument("--confirm-upload", action="store_true", help="Actually upload to Cloudflare R2 (default is dry-run)")
    parser.add_argument("--include-3d-only", action="store_true", help="Upload only *-3d-* MP4s and Champaran PDFs/subtitles")
    parser.add_argument("--prefix", default="bihar-daroga", help="R2 object key prefix")
    args = parser.parse_args()

    cfg = FactoryConfig()
    root = cfg.exports_dir / "BIHAR_DAROGA"
    if not root.exists():
        print(f"ERROR: Exports root not found: {root}")
        return 1

    files = []
    for p in sorted(root.rglob("*")):
        if not p.is_file():
            continue
        if "_tmp" in p.parts or "_3d_build" in p.parts or "_3d_cinematic_v2" in p.parts or "_v1_compare" in p.parts:
            continue
        if p.suffix.lower() not in UPLOAD_SUFFIXES:
            continue
        if args.include_3d_only and "CHAMPARAN_SATYAGRAHA_1917" not in p.parts:
            continue
        files.append(p)

    total_mb = sum(p.stat().st_size for p in files) / 1048576
    print(f"Found {len(files)} publishable assets ({total_mb:.2f} MB) under {root}")

    if not args.confirm_upload:
        print("DRY RUN ONLY. Re-run with --confirm-upload after configuring R2_* in ai-class-factory/.env.")
        for p in files[:8]:
            print(f"  [would upload] {args.prefix}/{p.relative_to(root).as_posix()}")
        if len(files) > 8:
            print(f"  ... and {len(files) - 8} more files.")
        return 0

    uploaded = 0
    for p in files:
        rel = p.relative_to(root).as_posix()
        key = f"{args.prefix.rstrip('/')}/{rel}"
        ctype = CONTENT_TYPES.get(p.suffix.lower(), "application/octet-stream")
        res = upload_asset_to_r2(p, key, ctype, cfg)
        uploaded += 1
        if uploaded % 25 == 0 or uploaded == len(files):
            print(f"  Uploaded {uploaded}/{len(files)}: {res['key']}")

    print(f"Done! Uploaded {uploaded} assets to bucket '{cfg.r2_bucket}'.")
    if cfg.r2_public_base_url:
        print(f"Set in Vercel / root .env: VITE_MEDIA_BASE_URL={cfg.r2_public_base_url.rstrip('/')}/{args.prefix.rstrip('/')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
