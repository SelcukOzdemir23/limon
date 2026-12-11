"""Draw the app icon and splash mark (DESIGN.md: Ledger neutrals, no name motifs).

The mark is a column of figures reduced to three right-aligned rules, the last one
short and closed by a gold dot: a ledger line that ends in a holding. Colors are the
theme tokens of src/shared/theme/tokens.ts.

    python3 scripts/build-icon.py      # writes assets/*.png (needs Pillow)
"""

from pathlib import Path

from PIL import Image, ImageDraw

INK_DARK = "#15171A"  # light theme ink: icon background
PAPER = "#F6F6F3"  # light theme bg: the rules
GOLD = "#D6A642"  # dark theme assetGold: readable on graphite
SIZE = 1024
SCALE = 4  # supersampling for smooth edges

OUT = Path(__file__).resolve().parent.parent / "assets"


def mark(draw: ImageDraw.ImageDraw, box: float, origin: float, rule: str, dot: str) -> None:
    """Draw the mark inside a square of side `box` starting at `origin` (both scaled)."""
    height = box * 0.11
    gap = box * 0.13
    widths = (0.72, 0.52, 0.30)
    d = height * 1.35
    # The widest part is either the first rule or the dot plus the last rule; centre it.
    extent = max(widths[0] * box, widths[2] * box + gap * 0.55 + d)
    right = origin + (box + extent) / 2
    top = origin + (box - (3 * height + 2 * gap)) / 2
    for i, w in enumerate(widths):
        y = top + i * (height + gap)
        draw.rounded_rectangle(
            (right - box * w, y, right, y + height), radius=height / 2, fill=rule
        )
    # The gold dot closes the short last rule on its left.
    y = top + 2 * (height + gap)
    x = right - box * widths[2] - gap * 0.55 - d
    draw.ellipse((x, y + height / 2 - d / 2, x + d, y + height / 2 + d / 2), fill=dot)


def render(background: str | None, box: float, rule: str, dot: str) -> Image.Image:
    big = SIZE * SCALE
    image = Image.new("RGBA", (big, big), background or (0, 0, 0, 0))
    origin = (big - box * big) / 2
    mark(ImageDraw.Draw(image), box * big, origin, rule, dot)
    return image.resize((SIZE, SIZE), Image.LANCZOS)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    # Legacy icon: full square; the launcher applies its own mask.
    render(INK_DARK, 0.62, PAPER, GOLD).save(OUT / "icon.png")
    # Adaptive foreground: the mark inside the 66% safe zone on transparency.
    render(None, 0.46, PAPER, GOLD).save(OUT / "adaptive-icon.png")
    # Themed (monochrome) icon: the launcher tints it, so one color only.
    render(None, 0.46, "#FFFFFF", "#FFFFFF").save(OUT / "adaptive-monochrome.png")
    # Splash mark, drawn on the theme background by expo-splash-screen.
    render(None, 0.80, INK_DARK, "#8A5E0C").save(OUT / "splash-light.png")
    render(None, 0.80, "#EDEFF1", GOLD).save(OUT / "splash-dark.png")


if __name__ == "__main__":
    main()
