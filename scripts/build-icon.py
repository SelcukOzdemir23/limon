"""Draw the app icon and splash mark (DESIGN.md tokens; DECISIONS D14).

A mihenk taşı (touchstone) is the dark stone a jeweller streaks gold on to see what it is
really worth. The mark is that stone, a soft pebble, with three gold streaks side by side,
as gold is compared on it. Colors come from src/shared/theme/tokens.ts.

    python3 scripts/build-icon.py      # writes assets/*.png (needs Pillow)
"""

from pathlib import Path

from PIL import Image, ImageDraw

INK = "#151515"  # light theme ink: icon background
STONE = "#3A3A36"  # the touchstone, a step above the background
STONE_LIGHT = "#E4E4DE"  # light theme line: the stone on a white splash
LEMON = "#E8CB34"  # dark theme lemon: the streak
GOLD_DEEP = "#8A6A00"  # the streak on a white splash, readable on light
SIZE = 1024
SCALE = 4  # supersampling for smooth edges

OUT = Path(__file__).resolve().parent.parent / "assets"


def pebble(cx: float, cy: float, rx: float, ry: float) -> list[tuple[float, float]]:
    """A soft, slightly uneven stone: a superellipse, a little fuller at the bottom."""
    import math

    points = []
    for i in range(360):
        t = math.radians(i)
        c, s = math.cos(t), math.sin(t)
        x = abs(c) ** 0.62 * (1 if c >= 0 else -1)
        y = abs(s) ** 0.62 * (1 if s >= 0 else -1)
        bulge = 1.0 + 0.05 * s  # fuller below
        points.append((cx + rx * x * bulge, cy + ry * y))
    return points


def streak(
    draw: ImageDraw.ImageDraw, x0: float, x1: float, y0: float, rise: float, w: float, fill: str
) -> None:
    """A rubbed streak: round where the gold met the stone, thinning as it leaves."""
    steps = 80
    for i in range(steps + 1):
        f = i / steps
        r = (w / 2) * (1.0 - 0.35 * f)
        x = x0 + (x1 - x0) * f
        y = y0 - rise * f
        draw.ellipse((x - r, y - r, x + r, y + r), fill=fill)


def mark(
    size: int, box: float, stone: str | None, gold: str, outline: str | None = None
) -> Image.Image:
    """The stone (or its outline) with three streaks, inside a square `box` of the canvas."""
    big = size * SCALE
    image = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    side = box * big
    cx = cy = big / 2
    rx, ry = side / 2, side * 0.41
    shape = pebble(cx, cy, rx, ry)
    if stone:
        draw.polygon(shape, fill=stone)
    if outline:
        draw.line(shape + [shape[0]], fill=outline, width=int(side * 0.065), joint="curve")
    # Three streaks side by side, as gold is compared on a touchstone; slightly rising.
    w = side * 0.085
    for dy, length in ((-0.36, 0.70), (0.0, 0.92), (0.36, 0.50)):
        span = rx * 1.1 * length
        x0 = cx - rx * 0.55
        streak(draw, x0, x0 + span, cy + dy * ry + span * 0.06, span * 0.12, w, gold)
    return image.resize((size, size), Image.LANCZOS)


def on(background: str, layer: Image.Image) -> Image.Image:
    base = Image.new("RGBA", layer.size, background)
    base.alpha_composite(layer)
    return base


def main() -> None:
    OUT.mkdir(exist_ok=True)
    # Legacy icon: full square; the launcher applies its own mask.
    on(INK, mark(SIZE, 0.66, STONE, LEMON)).save(OUT / "icon.png")
    # Adaptive foreground: inside the 66% safe zone on transparency; background is INK.
    mark(SIZE, 0.50, STONE, LEMON).save(OUT / "adaptive-icon.png")
    # Themed (monochrome) icon: the launcher tints it, so one color: outline and streak.
    mark(SIZE, 0.50, None, "#FFFFFF", outline="#FFFFFF").save(OUT / "adaptive-monochrome.png")
    # Splash mark, drawn on the theme background by expo-splash-screen.
    mark(SIZE, 0.80, STONE_LIGHT, GOLD_DEEP).save(OUT / "splash-light.png")
    mark(SIZE, 0.80, STONE, LEMON).save(OUT / "splash-dark.png")


if __name__ == "__main__":
    main()
