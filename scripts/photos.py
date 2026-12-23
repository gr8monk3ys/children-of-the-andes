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

# The first version's drawing of Machu Picchu, in two layers so that they can move apart.
drawing = original("logos/Machu-Picchu-logo.png").convert("RGBA")
near, far = drawing.copy(), drawing.copy()
pixels, n, f = drawing.load(), near.load(), far.load()
HILL = (68, 87, 102, 255)
for x in range(drawing.width):
    column = [pixels[x, y] for y in range(drawing.height)]
    blue = [a > 200 and b - r >= 18 for r, g, b, a in column]
    top = next(y for y, p in enumerate(column) if p[3] > 0)
    # A thin dark line on top of a blue hill is that hill's outline, except along the peak.
    line = next((y for y in range(top, top + 16) if blue[y]), None)
    outline = range(top, line + 2) if line is not None and not 440 < x < 690 else range(0)
    # Where the peak hid the hills, they run on behind it.
    behind = 142 - (x - 440) * 8 / 260 if 430 < x < 705 else 246 if x < 107 else 0
    for y, p in enumerate(column):
        if blue[y] or y in outline:
            n[x, y] = (0, 0, 0, 0)
        elif p[3] > 0:
            f[x, y] = (0, 0, 0, 0) if y < behind else (13, 20, 18, 255) if y < behind + 6 else HILL
            # Cover the soft edge the peak left on the hills.
            for i, j in ((-2, 0), (2, 0), (0, -2), (0, -1)):
                if y > behind + 8 and 0 <= x + i < drawing.width and pixels[x + i, y + j][2] - pixels[x + i, y + j][0] >= 10:
                    f[x + i, y + j] = HILL
for name, layer in (("near", near), ("far", far)):
    layer.save(ROOT / f"public/drawings/machu-picchu-{name}.webp", lossless=True, method=6, exact=False)
original("logos/facebook.png").convert("RGBA").resize((96, 96), Image.LANCZOS).save(ROOT / "public/drawings/facebook.webp", quality=90, method=6)
