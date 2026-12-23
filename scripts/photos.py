"""Makes the photo files in public/photos/ and their blurred stand-ins from src/photos.json.

Needs Pillow 11.3 or later. The originals are read from this repo's history, where the first version kept them.
Only photos marked "cleared" are made: see docs/adr/0001-what-the-site-may-show.md.
"""
import base64
import io
import json
import subprocess
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).parent.parent
FIRST_VERSION = "d33aa0eed1238eb17a7aa7861d701907e0932038"
MANIFEST = ROOT / "src/photos.json"


def original(name):
    if name.startswith("scripts/"):  # The schoolyard, cropped, with a roof corner and one cone painted out.
        return Image.open(ROOT / name)
    blob = subprocess.run(["git", "show", f"{FIRST_VERSION}:assets/{name if '/' in name else 'images/' + name}"], cwd=ROOT, check=True, capture_output=True)
    return Image.open(io.BytesIO(blob.stdout))


def sized(image, width):
    return image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)


photos = json.loads(MANIFEST.read_text())
for name, photo in photos.items():
    if not photo["cleared"]:
        continue
    image = original(photo["from"]).convert("RGB")
    if "crop" in photo:
        image = image.crop(photo["crop"])
    for width in photo["widths"]:
        path = ROOT / f"public/photos/{name}-{width}"
        sized(image, width).save(f"{path}.webp", quality=74, method=6)
        sized(image, width).save(f"{path}.avif", quality=54, speed=3)
    photo["height"] = round(image.height * photo["widths"][-1] / image.width)
    small = io.BytesIO()
    sized(image, 20).save(small, "WEBP", quality=40, method=6)
    photo["blur"] = base64.b64encode(small.getvalue()).decode()

lines = [f"  {json.dumps(name)}: {json.dumps(photo)}" for name, photo in photos.items()]
MANIFEST.write_text("{\n" + ",\n".join(lines) + "\n}\n")

original("logos/facebook.png").convert("RGBA").resize((96, 96), Image.LANCZOS).save(ROOT / "public/drawings/facebook.webp", quality=90, method=6)
