"""Render the public, crawlable example graphics."""
import sys
from pathlib import Path
import cairosvg

folder = Path(sys.argv[1])
for svg in sorted(folder.glob("*.svg")):
    cairosvg.svg2png(url=str(svg), write_to=str(svg.with_suffix(".png")))
