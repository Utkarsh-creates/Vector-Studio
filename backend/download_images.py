
import os
import shutil
import urllib.request
import zipfile
from pathlib import Path

IMAGE_DIR = Path(os.getenv("IMAGE_DIR", "/app/img/images"))
ARCHIVE_URL = os.getenv("IMAGE_ARCHIVE_URL")

EXPECTED_IMAGES = 8000


def main():
    if not ARCHIVE_URL:
        raise RuntimeError("IMAGE_ARCHIVE_URL environment variable is missing")

    IMAGE_DIR.mkdir(parents=True, exist_ok=True)

    existing = list(IMAGE_DIR.glob("*.jpg"))

    if len(existing) == EXPECTED_IMAGES:
        print(f"Image dataset already available: {len(existing)} images")
        return

    archive = Path("/tmp/flickr8k-images.zip")
    temporary_dir = Path("/tmp/flickr8k-extracted")

    print("Downloading Flickr8k image archive...")

    try:
        urllib.request.urlretrieve(ARCHIVE_URL, archive)

        if temporary_dir.exists():
            shutil.rmtree(temporary_dir)

        temporary_dir.mkdir(parents=True)

        with zipfile.ZipFile(archive) as zf:
            for member in zf.infolist():
                path = Path(member.filename)

                if path.is_absolute() or ".." in path.parts:
                    raise RuntimeError("Unsafe path in image archive")

                if member.is_dir():
                    continue

                if len(path.parts) != 1 or path.suffix.lower() != ".jpg":
                    raise RuntimeError(
                        f"Unexpected archive entry: {member.filename}"
                    )

            zf.extractall(temporary_dir)

        extracted = list(temporary_dir.glob("*.jpg"))

        if len(extracted) != EXPECTED_IMAGES:
            raise RuntimeError(
                f"Expected {EXPECTED_IMAGES} images, found {len(extracted)}"
            )

        IMAGE_DIR.mkdir(parents=True, exist_ok=True)

        for image in extracted:
            shutil.copy2(image, IMAGE_DIR / image.name)

        print(f"Installed {len(extracted)} Flickr8k images")

    finally:
        archive.unlink(missing_ok=True)
        if temporary_dir.exists():
            shutil.rmtree(temporary_dir)


if __name__ == "__main__":
    main()
