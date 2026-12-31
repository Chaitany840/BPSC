"""Cloudflare R2 uploader (S3-compatible API). Never expose credentials in frontend code."""
from pathlib import Path
from typing import Dict
from config import FactoryConfig


def upload_asset_to_r2(local_path: Path, object_key: str, content_type: str, cfg: FactoryConfig) -> Dict[str, str]:
    if not (cfg.r2_account_id and cfg.r2_access_key_id and cfg.r2_secret_access_key):
        raise RuntimeError(
            "Cloudflare R2 credentials missing. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY in ai-class-factory/.env."
        )
    if not local_path.exists() or local_path.stat().st_size == 0:
        raise ValueError(f"Refusing to upload missing or empty file: {local_path}")

    import boto3

    endpoint = f"https://{cfg.r2_account_id}.r2.cloudflarestorage.com"
    s3 = boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=cfg.r2_access_key_id,
        aws_secret_access_key=cfg.r2_secret_access_key,
        region_name="auto",
    )
    s3.upload_file(
        str(local_path),
        cfg.r2_bucket,
        object_key,
        ExtraArgs={"ContentType": content_type},
    )
    public_url = f"{cfg.r2_public_base_url.rstrip('/')}/{object_key}" if cfg.r2_public_base_url else ""
    return {"bucket": cfg.r2_bucket, "key": object_key, "url": public_url}
