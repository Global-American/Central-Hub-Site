"""The Shipping picture's plane, lifted off the pad it stands on.

The artwork draws the plane parked on a round pad: a blue rim, part of it
cyan, round a darker floor. On the page that part is not cyan but the
metallic blue of the trucks' boxes, with a streak of light across it, as it
is on the Ship itSmart and Freight itSmart cards (.delivery-quarter in
app/globals.css). On the page the plane flies in and lands there
(components/hero-art-fx.tsx), so it has to be a picture of its own, and the
pad has to be whole without it. The plane hides a good half of the pad, a
gap in its rim, and a stretch of the line that runs past it; what it hid is
drawn in here, the pad as a full ring.

Along its edge the artwork has the plane's colour mixed into the pad's. The
plane's own picture gets those pixels with the pad taken back out of them
(see-through by as much as the pad showed), so it has no rim of pad colour
when it is in the air over something else. The soft shadow the artwork gives
it on the pad is left out of both pictures: the page draws its shadow, which
comes down to the pad with it.

Used by build-hero-fx.py.
"""

import numpy as np
from PIL import Image, ImageDraw

from hero_iso import SS, grow, label_from

# A point on the plane's body
PLANE = (450, 750)
# The pad: its rim and the floor inside it, each an ellipse (middle x and y,
# half its width, half its height), and their colours. The rim is cyan to the
# right of and below CYAN_FROM.
RIM = (429.4, 780.0, 167.9, 93.0)
FLOOR = (428.7, 771.7, 134.7, 73.4)
BLUE, CYAN, DARK = (8, 151, 253), (4, 254, 254), (11, 86, 150)
CYAN_FROM = (424.5, 757.5)
# The metallic blue that part is on the page: its colours round the quarter
# turn it takes up, from pointing right (0 degrees) to pointing down (90),
# seen from above (the pad lies on the ground, so the turn is squashed)
METAL = (
    (0, (40, 168, 236)),
    (22, (63, 200, 250)),
    (44, (214, 247, 255)),
    (60, (92, 214, 252)),
    (90, (44, 178, 242)),
)
# The line the plane's left wing crosses, between these columns: what is
# under the wing is the same line LINE_STEP along it (a whole number of
# pixels each way), where nothing is in front of it
LINE = (-0.586, 865.25)  # how far down it goes for each pixel across, and where it starts
LINE_X = (330, 410)
LINE_STEP = (-75, 44)
# The box all of this happens in
AREA = (230, 590, 640, 900)


def metal(size, origin):
    """The metallic blue, on a layer of that many pixels whose top left
    corner is at origin in the artwork (SS pixels to one of the artwork's):
    each pixel by the way it lies from the corner of the rim's bright part."""
    ys, xs = np.mgrid[0 : size[1], 0 : size[0]]
    across = xs / SS + origin[0] - CYAN_FROM[0]
    down = (ys / SS + origin[1] - CYAN_FROM[1]) * RIM[2] / RIM[3]
    turn = np.clip(np.degrees(np.arctan2(down, across)), 0, 90)
    stops = [at for at, _ in METAL]
    rgb = [np.interp(turn, stops, [colour[c] for _, colour in METAL]) for c in range(3)]
    full = np.full(turn.shape, 255.0)
    return Image.fromarray(np.stack(rgb + [full], axis=2).round().astype(np.uint8))


def draw_pad(size, origin, metallic=False):
    """The whole pad, on a see-through layer of that size whose top left
    corner is at origin in the artwork: as the artwork has it, or with the
    bright part of its rim in metallic blue."""
    big = Image.new("RGBA", (size[0] * SS, size[1] * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    at = lambda x, y: ((x - origin[0]) * SS, (y - origin[1]) * SS)
    oval = lambda e: [at(e[0] - e[2], e[1] - e[3]), at(e[0] + e[2], e[1] + e[3])]
    d.ellipse(oval(RIM), fill=BLUE + (255,))
    cyan = metal(big.size, origin) if metallic else Image.new("RGBA", big.size, CYAN + (255,))
    part = Image.new("L", big.size, 0)
    ImageDraw.Draw(part).rectangle([at(*CYAN_FROM), big.size], fill=255)
    rim = Image.new("L", big.size, 0)
    ImageDraw.Draw(rim).ellipse(oval(RIM), fill=255)
    big.paste(cyan, (0, 0), Image.fromarray(np.minimum(np.array(part), np.array(rim))))
    ImageDraw.Draw(big).ellipse(oval(FLOOR), fill=DARK + (255,))
    return big.resize(size, Image.LANCZOS)


def find_plane(a, seed):
    """The pixels that are all plane: its pale body and wings and its navy
    nose and windows, joined up from the seed, and whatever they enclose
    (its lettering)."""
    R, G, B, A = [a[..., i].astype(int) for i in range(4)]
    solid = A > 250
    pale = solid & (np.minimum(np.minimum(R, G), B) > 175) & (np.maximum(np.maximum(R, G), B) - np.minimum(np.minimum(R, G), B) < 30)
    navy = solid & (R < 60) & (G < 60) & (B > 80) & (B < 200)
    body = label_from(pale | navy, seed)
    # What the plane encloses: everything the outside cannot reach (through
    # gaps wider than a few pixels: the badge on its tail is at its very edge)
    shut = body | ~grow(~grow(body, 2), 2)
    padded = np.pad(~shut, 1, constant_values=True)
    outside = label_from(padded, (0, 0))[1:-1, 1:-1]
    return body | ~outside


def lift_plane(art):
    """The artwork without its plane, the plane on its own, and where the
    plane's picture goes (x, y)."""
    x0, y0, x1, y1 = AREA
    a = art[y0:y1, x0:x1].copy()
    seed = (PLANE[0] - x0, PLANE[1] - y0)
    plane = find_plane(a, seed)
    near = grow(plane, 3)  # ... and its edge, where it is mixed with what is behind it
    rows, cols = np.mgrid[y0:y1, x0:x1]

    # The picture without the plane. Where it stood there is nothing, or the
    # line under its wing; then the pad goes over that, drawn again whole (so
    # it is one flat colour all over, without the plane's shadow on it)
    base = a.copy()
    line = (cols >= LINE_X[0]) & (cols < LINE_X[1]) & (np.abs(rows - (LINE[0] * cols + LINE[1])) < 10)
    base[near | (grow(plane, 9) & ~line)] = 0  # (the plane, and its shadow off the pad)
    step_x, step_y = LINE_STEP
    along = np.roll(np.roll(a, -step_y, 0), -step_x, 1)  # along[y, x] = a[y + step_y, x + step_x]
    base[near & line] = along[near & line]
    cx, cy, rx, ry = RIM
    base[((cols - cx) / (rx + 2)) ** 2 + ((rows - cy) / (ry + 2)) ** 2 <= 1] = 0
    # (The plane's edge is worked out below against the pad as the artwork
    # has it, which is what is mixed into it there; the picture gets the pad
    # with its metallic blue)
    whole, shown = Image.fromarray(base), Image.fromarray(base)
    whole.alpha_composite(draw_pad((x1 - x0, y1 - y0), (x0, y0)))
    shown.alpha_composite(draw_pad((x1 - x0, y1 - y0), (x0, y0), metallic=True))
    whole, base = np.array(whole), np.array(shown)

    # The plane: all of it where it is all plane, which goes for whatever
    # else is solid there with nothing behind it (the badge on its tail).
    # Along its edge, where the artwork has the pad behind it, as much of
    # each pixel as is not pad; where it has nothing behind it, the artwork's
    # pixel as it is (if it is the plane's colour: not its shadow)
    plane = label_from(plane | ((a[..., 3] > 250) & (whole[..., 3] < 128)), seed)
    rgb = a[..., :3].astype(float)
    back = whole[..., :3].astype(float)
    total, weight = np.zeros(rgb.shape), np.zeros(plane.shape)
    for down in range(-3, 4):
        for across in range(-3, 4):
            total += np.roll(np.roll(rgb * plane[..., None], down, 0), across, 1)
            weight += np.roll(np.roll(plane.astype(float), down, 0), across, 1)
    mine = total / np.maximum(weight, 1)[..., None]  # the plane's colour nearby
    span = mine - back
    share = ((rgb - back) * span).sum(axis=2) / np.maximum((span * span).sum(axis=2), 1)
    share = np.clip((share - 0.12) / 0.88, 0, 1)
    pure = (rgb - (1 - share[..., None]) * back) / np.maximum(share[..., None], 0.3)
    colour = np.where(share[..., None] > 0.3, np.clip(pure, 0, 255), mine)
    edge = grow(plane, 3) & ~plane
    on_pad = edge & (a[..., 3] > 250)
    in_air = edge & ~on_pad & (rgb.min(axis=2) > 120)
    sprite = np.zeros_like(a)
    sprite[plane | in_air] = a[plane | in_air]
    sprite[plane, 3] = 255
    sprite[on_pad, :3] = np.round(colour)[on_pad]
    sprite[on_pad, 3] = np.round(share * 255)[on_pad]
    ys, xs = np.where(sprite[..., 3] > 0)
    left, top, right, bottom = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

    out = art.copy()
    out[y0:y1, x0:x1] = base
    return out, sprite[top:bottom, left:right], (int(x0 + left), int(y0 + top))
