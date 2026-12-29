from pathlib import Path
import math
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops


PROJECT_ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = PROJECT_ROOT / "assets"

FONT_CANDIDATES = [
    Path("C:/Windows/Fonts/arialbd.ttf"),
    Path("/System/Library/Fonts/Supplemental/Arial Bold.ttf"),
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
    Path("/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"),
]

MINT = (0, 255, 200)
VIOLET = (122, 140, 255)
ORANGE = (255, 159, 67)
GOLD = (255, 216, 74)
RED = (255, 61, 90)
CYAN = (120, 220, 255)


def load_font(size: int) -> ImageFont.ImageFont:
    """Load a bold system font, with a Pillow fallback on unsupported systems."""
    for font_path in FONT_CANDIDATES:
        if font_path.exists():
            try:
                return ImageFont.truetype(str(font_path), size)
            except OSError:
                continue

    try:
        return ImageFont.truetype("DejaVuSans-Bold.ttf", size)
    except OSError:
        return ImageFont.load_default()


def make_cover(width: int, height: int, filename: str) -> None:
    random.seed(7)
    scale = min(width, height) / 800
    image = Image.new("RGB", (width, height))
    draw = ImageDraw.Draw(image)

    for y in range(height):
        ratio = y / height
        draw.line(
            [(0, y), (width, y)],
            fill=(int(11 + 22 * ratio), int(11 + 8 * ratio), int(30 + 50 * ratio)),
        )

    for _ in range(int(width * height / 6000)):
        x, y = random.randrange(width), random.randrange(height)
        radius = random.choice([1, 1, 2]) * scale
        draw.ellipse(
            [x - radius, y - radius, x + radius, y + radius],
            fill=(150, 160, 215),
        )

    if width > height * 1.5:
        positions = [(0.20, 0.56), (0.50, 0.30), (0.80, 0.52)]
        text_y = 0.80
    elif height > width * 1.3:
        positions = [(0.36, 0.62), (0.68, 0.42), (0.34, 0.24)]
        text_y = 0.80
    else:
        positions = [(0.28, 0.52), (0.70, 0.36), (0.40, 0.17)]
        text_y = 0.78

    anchors = [(width * x, height * y) for x, y in positions]
    orbit_radius = 78 * scale

    def draw_art(target: ImageDraw.ImageDraw, stroke_scale: float) -> None:
        for index, (x, y) in enumerate(anchors):
            color = MINT if index == 0 else (ORANGE if index == 2 else VIOLET)
            target.ellipse(
                [x - orbit_radius, y - orbit_radius, x + orbit_radius, y + orbit_radius],
                outline=color,
                width=max(1, int(3 * scale * stroke_scale)),
            )
            radius = 15 * scale
            target.ellipse(
                [x - radius, y - radius, x + radius, y + radius],
                fill=color,
            )

        for index in range(2):
            (x1, y1), (x2, y2) = anchors[index], anchors[index + 1]
            length = math.hypot(x2 - x1, y2 - y1)
            ux, uy = (x2 - x1) / length, (y2 - y1) / length
            start, end = orbit_radius, length - orbit_radius * 0.9
            segment_count = int((end - start) / (26 * scale))

            for segment in range(segment_count):
                if segment % 2 == 0:
                    point = start + segment * 26 * scale
                    target.line(
                        [
                            (x1 + ux * point, y1 + uy * point),
                            (x1 + ux * (point + 14 * scale), y1 + uy * (point + 14 * scale)),
                        ],
                        fill=GOLD,
                        width=max(1, int(5 * scale * stroke_scale)),
                    )

            if index == 0:
                mine_x = (x1 + x2) / 2 - uy * 120 * scale
                mine_y = (y1 + y2) / 2 + ux * 120 * scale
                mine_radius = 22 * scale
                mine_points = []
                for point_index in range(8):
                    radius = mine_radius * (1.25 if point_index % 2 == 0 else 0.6)
                    angle = point_index * math.pi / 4 + 0.3
                    mine_points.append(
                        (mine_x + math.cos(angle) * radius, mine_y + math.sin(angle) * radius)
                    )
                target.polygon(mine_points, fill=RED)

                gem_x = (x1 + x2) / 2 + uy * 70 * scale
                gem_y = (y1 + y2) / 2 - ux * 70 * scale
                gem_radius = 14 * scale
                target.polygon(
                    [
                        (gem_x, gem_y - gem_radius),
                        (gem_x + gem_radius, gem_y),
                        (gem_x, gem_y + gem_radius),
                        (gem_x - gem_radius, gem_y),
                    ],
                    fill=CYAN,
                )

        x, y = anchors[0]
        orbit_angle = -2.2
        for trail_index in range(1, 14):
            angle = orbit_angle - trail_index * 0.11
            radius = (10 - trail_index * 0.6) * scale
            if radius > 1:
                center_x = x + math.cos(angle) * orbit_radius
                center_y = y + math.sin(angle) * orbit_radius
                target.ellipse(
                    [
                        center_x - radius,
                        center_y - radius,
                        center_x + radius,
                        center_y + radius,
                    ],
                    fill=GOLD,
                )

        player_x = x + math.cos(orbit_angle) * orbit_radius
        player_y = y + math.sin(orbit_angle) * orbit_radius
        player_radius = 20 * scale
        target.ellipse(
            [
                player_x - player_radius,
                player_y - player_radius,
                player_x + player_radius,
                player_y + player_radius,
            ],
            fill=GOLD,
        )

        shield_x = anchors[2][0] + orbit_radius * 1.5
        shield_y = anchors[2][1] - orbit_radius * 1.1
        if shield_x < width - 60 * scale:
            target.ellipse(
                [
                    shield_x - 20 * scale,
                    shield_y - 20 * scale,
                    shield_x + 20 * scale,
                    shield_y + 20 * scale,
                ],
                outline=(90, 200, 255),
                width=max(1, int(4 * scale * stroke_scale)),
            )

    title_size = max(12, int(height * 0.2))
    title_font = load_font(title_size)
    while title_size > 12 and title_font.getlength("ORBIT HOPPER") >= width * 0.8:
        title_size -= 4
        title_font = load_font(title_size)

    subtitle_font = load_font(max(10, int(title_size * 0.32)))

    def draw_text(target: ImageDraw.ImageDraw, stroke_width: int) -> None:
        target.text(
            (width / 2, height * text_y),
            "ORBIT HOPPER",
            font=title_font,
            fill=MINT,
            anchor="mm",
            stroke_width=stroke_width,
        )
        target.text(
            (width / 2, height * text_y + title_size * 0.78),
            "ONE TAP. ENDLESS ORBITS.",
            font=subtitle_font,
            fill=GOLD,
            anchor="mm",
        )

    glow = Image.new("RGB", (width, height))
    glow_draw = ImageDraw.Draw(glow)
    draw_art(glow_draw, 2.2)
    draw_text(glow_draw, 6)
    glow = glow.filter(ImageFilter.GaussianBlur(14 * scale))

    image = ImageChops.screen(image, glow)
    draw = ImageDraw.Draw(image)
    draw_art(draw, 1)
    draw_text(draw, 0)

    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    image.save(ASSET_DIR / filename, optimize=True)


if __name__ == "__main__":
    make_cover(1920, 1080, "cover-landscape-1920x1080.png")
    make_cover(800, 1200, "cover-portrait-800x1200.png")
    make_cover(800, 800, "cover-square-800x800.png")
