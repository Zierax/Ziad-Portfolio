#!/usr/bin/env python3
"""Generate per-route Open Graph cards (1200x630).

Dev-time only: run via `npm run og:build`, which writes the PNGs into
public/og/ so they are committed and CI never needs Pillow.

Design notes, since these are judged by eye and I cannot see them here:
  - flat dark field, no gradient or glow: the site is already a CRT and the
    reviews rejected amplifying that;
  - one accent rule and one amber eyebrow, so the hierarchy is
    eyebrow -> title -> footer;
  - the title wraps by measured width, never by character count, and the
    script fails loudly if any line would overflow.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
PAD = 72

BG = (6, 10, 7)
FG = (230, 225, 210)
MUTED = (140, 155, 143)
GREEN = (120, 220, 150)
AMBER = (250, 183, 66)
LINE = (30, 70, 45)

MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
MONO_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def wrap(draw: ImageDraw.ImageDraw, text: str, fnt, max_w: int) -> list[str]:
    words, lines, cur = text.split(), [], ""
    for word in words:
        trial = f"{cur} {word}".strip()
        if draw.textlength(trial, font=fnt) <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def build(entry: dict, out_dir: Path) -> Path:
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    # frame
    d.rectangle([PAD - 24, PAD - 24, W - (PAD - 24), H - (PAD - 24)], outline=LINE, width=2)

    # masthead
    d.text((PAD, PAD), "ZIAD SALAH / ZIERAX", font=font(MONO_BOLD, 30), fill=FG)
    handle = "@Zierax_X"
    d.text((W - PAD - d.textlength(handle, font=font(MONO, 20)), PAD + 6), handle, font=font(MONO, 20), fill=MUTED)

    # eyebrow
    eyebrow = entry["eyebrow"].upper()
    d.text((PAD, PAD + 78), eyebrow, font=font(MONO_BOLD, 22), fill=AMBER)
    d.line([PAD, PAD + 116, PAD + d.textlength(eyebrow, font=font(MONO_BOLD, 22)), PAD + 116], fill=AMBER, width=2)

    # title, largest size that fits in at most 3 lines
    max_w = W - PAD * 2
    title = entry["title"]
    chosen, lines = None, []
    for size in (62, 56, 50, 44, 38, 32):
        fnt = font(MONO_BOLD, size)
        lines = wrap(d, title, fnt, max_w)
        if len(lines) <= 3:
            chosen = fnt
            break
    if chosen is None:
        raise SystemExit(f"title will not fit: {title!r}")

    y = 230
    for line in lines:
        if d.textlength(line, font=chosen) > max_w:
            raise SystemExit(f"line overflows: {line!r}")
        d.text((PAD, y), line, font=chosen, fill=FG)
        y += int(chosen.size * 1.32)

    # footer
    d.line([PAD, H - PAD - 26, W - PAD, H - PAD - 26], fill=LINE, width=1)
    d.text((PAD, H - PAD - 8), "ziad-portfolio-six.vercel.app", font=font(MONO_BOLD, 20), fill=GREEN)
    tagline = "EVIDENCE BEFORE MYTH"
    d.text((W - PAD - d.textlength(tagline, font=font(MONO, 18)), H - PAD - 6), tagline, font=font(MONO, 18), fill=MUTED)

    out = out_dir / f"{entry['slug']}.png"
    img.save(out, optimize=True)
    return out


def main() -> None:
    manifest = json.loads(Path(sys.argv[1]).read_text())
    out_dir = Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)
    total = 0
    for entry in manifest:
        path = build(entry, out_dir)
        total += path.stat().st_size
        print(f"  {path.name:36s} {path.stat().st_size/1024:6.1f} KB  {entry['title'][:44]}")
    print(f"{len(manifest)} cards, {total/1024:.1f} KB total")


if __name__ == "__main__":
    main()
