"""Decode every finished PNG and compare its payload to its published template."""
import json
import sys
from pathlib import Path
from PIL import Image
import zxingcpp

folder = Path(sys.argv[1])
images = sorted(folder.glob("*.png"))
assert len(images) == 200
bad = []
for png in images:
    html = png.with_suffix(".html").read_text(encoding="utf8")
    model = json.loads(html.split('id="model">', 1)[1].split("</script>", 1)[0])
    with Image.open(png) as image:
        crop = image.crop((800, 600, 995, 730)).convert("L")
        hits = zxingcpp.read_barcodes(crop)
    if not any(hit.text == model["link"] for hit in hits):
        bad.append(png.name)
if bad:
    raise ValueError(f"{len(bad)} undecodable QR images: {bad[:8]}")
print(f"Decoded {len(images)} QR codes and matched their complete public destinations.")
