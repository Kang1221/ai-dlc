"""Image storage service with validation, resizing, and re-encoding."""

import io
import logging
import os
import uuid
from pathlib import Path

from PIL import Image

from app.config import settings
from app.middleware.exceptions import ValidationException

logger = logging.getLogger(__name__)

ALLOWED_EXTENSIONS = {"jpeg", "jpg", "png", "webp"}
ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAGIC_BYTES = {
    b"\xff\xd8\xff": "jpeg",
    b"\x89PNG": "png",
    b"RIFF": "webp",  # WebP starts with RIFF...WEBP
}


class ImageStorageService:
    """Handles image upload with validation, resizing, and storage."""

    def __init__(self) -> None:
        self.storage_type = settings.image_storage_type
        self.upload_dir = settings.image_upload_dir
        self.max_size = settings.image_max_size_bytes
        self.max_dimension = settings.image_max_dimension

    async def upload_image(
        self, store_id: int, file_content: bytes, filename: str, content_type: str
    ) -> str:
        """Upload an image with full validation pipeline."""
        # 1. File size check
        if len(file_content) > self.max_size:
            raise ValidationException(
                f"파일 크기가 {self.max_size // 1_048_576}MB를 초과합니다"
            )

        # 2. Extension check
        ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
        if ext not in ALLOWED_EXTENSIONS:
            raise ValidationException(
                f"허용되지 않는 파일 형식입니다: {ext}"
            )

        # 3. MIME type check
        if content_type not in ALLOWED_MIME_TYPES:
            raise ValidationException(
                f"허용되지 않는 MIME 타입입니다: {content_type}"
            )

        # 4. Magic bytes check
        if not self._validate_magic_bytes(file_content):
            raise ValidationException("파일 헤더가 이미지 형식과 일치하지 않습니다")

        # 5-6. Open with Pillow, resize, re-encode
        try:
            img = Image.open(io.BytesIO(file_content))
            img.verify()
            img = Image.open(io.BytesIO(file_content))  # Re-open after verify

            # Resize if needed (maintain aspect ratio)
            if img.width > self.max_dimension or img.height > self.max_dimension:
                img.thumbnail(
                    (self.max_dimension, self.max_dimension), Image.LANCZOS
                )

            # Re-encode to strip metadata and potential malicious content
            output = io.BytesIO()
            img_format = "JPEG" if ext in ("jpeg", "jpg") else ext.upper()
            if img_format == "WEBP":
                img.save(output, format="WEBP", quality=85)
            else:
                img.save(output, format=img_format, quality=85)
            clean_content = output.getvalue()
        except Exception as e:
            raise ValidationException(f"이미지 처리 중 오류가 발생했습니다: {e}")

        # 7-8. Generate filename and save
        file_uuid = str(uuid.uuid4())
        save_ext = "jpg" if ext in ("jpeg", "jpg") else ext
        relative_path = f"{store_id}/{file_uuid}.{save_ext}"

        if self.storage_type == "s3":
            return await self._upload_to_s3(relative_path, clean_content, content_type)
        else:
            return self._save_to_local(relative_path, clean_content)

    def _validate_magic_bytes(self, content: bytes) -> bool:
        """Validate file magic bytes."""
        for magic, _ in MAGIC_BYTES.items():
            if content[:len(magic)] == magic:
                return True
        return False

    def _save_to_local(self, relative_path: str, content: bytes) -> str:
        """Save image to local filesystem."""
        full_path = Path(self.upload_dir) / relative_path
        full_path.parent.mkdir(parents=True, exist_ok=True)
        full_path.write_bytes(content)
        logger.info("Image saved locally: %s", relative_path)
        return f"/uploads/{relative_path}"

    async def _upload_to_s3(
        self, relative_path: str, content: bytes, content_type: str
    ) -> str:
        """Upload image to S3."""
        import boto3

        s3 = boto3.client("s3", region_name=settings.aws_region)
        bucket = settings.aws_s3_bucket
        s3.put_object(
            Bucket=bucket,
            Key=relative_path,
            Body=content,
            ContentType=content_type,
        )
        url = f"https://{bucket}.s3.{settings.aws_region}.amazonaws.com/{relative_path}"
        logger.info("Image uploaded to S3: %s", url)
        return url

    async def delete_image(self, image_url: str) -> None:
        """Delete an image from storage."""
        if not image_url:
            return
        if self.storage_type == "s3" and "s3" in image_url:
            # Extract key from S3 URL and delete
            try:
                import boto3
                key = image_url.split(".amazonaws.com/")[-1]
                s3 = boto3.client("s3", region_name=settings.aws_region)
                s3.delete_object(Bucket=settings.aws_s3_bucket, Key=key)
                logger.info("Image deleted from S3: %s", key)
            except Exception as e:
                logger.error("Failed to delete S3 image: %s", e)
        elif image_url.startswith("/uploads/"):
            local_path = Path(self.upload_dir) / image_url.replace("/uploads/", "")
            if local_path.exists():
                os.remove(local_path)
                logger.info("Image deleted locally: %s", local_path)


image_storage_service = ImageStorageService()
