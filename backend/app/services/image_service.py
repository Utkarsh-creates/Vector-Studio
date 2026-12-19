
from pathlib import PurePosixPath
from urllib.parse import quote


class ImageService:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip("/")

    def resolve(self, image_file: str) -> str:
        path = PurePosixPath(image_file)

        if (
            not image_file
            or path.is_absolute()
            or ".." in path.parts
            or "\\" in image_file
        ):
            raise ValueError("Invalid image path")

        # Metadata contains paths like:
        # images/flickr8k_007934.jpg

        if path.parts[0] == "images":
            path = PurePosixPath(*path.parts[1:])

        if len(path.parts) != 1:
            raise ValueError("Invalid image filename")

        filename = quote(path.name, safe="")

        return (
            f"{self.base_url}/api/images/{filename}"
        )
