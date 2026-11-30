"""The Returns picture's stations, in other places.

The artwork has its truck top left, its returns desk top right, its scanner
bottom left and its warehouse bottom right. On the page the truck is bottom
right, the warehouse top right and the desk top left (the scanner stays):
each is lifted off the picture, its pad and all that stands on it, and set
down where another was. The four pads are the one drawing, so a station fits
the place of any other to the pixel, and the circuit lines that run up to a
pad run up to the one that takes its place.

The lines are drawn under the pads. Where one runs under a pad's near edge,
the pad's outline there has the line's white mixed into it: a station takes
with it a clean outline instead, from the one pad no line runs under the
near edges of. And where a station is lifted off, the lines beside it are
run on a little under where its pad was, so there is no seam along the edge
of the pad that comes.

Two of the lines to the bottom right pad run in behind the warehouse's
racks, and show between their shelves: those bits are the lines', and stay.
The truck does not stand in front of those two lines, so they are run on to
the pad. It would stand in front of half the dot a third ends in, so that
dot is moved back along its line, clear of the truck.

Used by build-hero-fx.py.
"""

import numpy as np
from PIL import Image, ImageDraw

from hero_iso import ISO_X, ISO_Y, SS, grow

# The four pads: the column each starts in, and the row the near corner of
# its top is in. Each is WIDE columns; what stands on one reaches no more
# than HIGH above that row, and its side no more than DEEP below it.
PADS = {
    "top left": (98, 403),
    "top right": (973, 403),
    "bottom left": (97, 890),
    "bottom right": (975, 892),
}
WIDE, HIGH, DEEP = 361, 300, 20
# How thick a pad is, and how far above its near corner the far one is
THICK, ACROSS = 18, 201
# Where each station goes
MOVES = (
    ("top left", "bottom right"),
    ("bottom right", "top right"),
    ("top right", "top left"),
)
# The pad no line runs under the near edges of
CLEAN = "bottom left"
# The lines are pure white, and nothing else beside a pad is
WHITE = 250
# The warehouse's racks: the box they are in. White that shows there, above
# the pad, is the lines behind them.
RACKS = (975, 640, 1090, 800)
# Those two lines: how thick each is, the points it goes through from where
# it is last whole to under the pad's far edge (the first of them straight
# on down the floor's axis; the second along, as far as it showed between
# the shelves, and then down it), and the box what showed of it is in, which
# is drawn afresh
DROP = ISO_Y / ISO_X
HIDDEN = (
    (6, ((1040, 695.5), (1112, 695.5 + 72 * DROP)), (1043, 692, 1070, 712)),
    (4.6, ((980, 726.2), (984.8, 729), (1030, 729), (1076, 729 + 46 * DROP)), (983, 722, 1040, 737)),
)
# The dot the truck's box would half hide (its middle and its radius), and
# how far back along its line it goes
DOT = ((1092.5, 693), 8)
DOT_BACK = 10


def joined(mask, seeds):
    """All of mask that is joined to the seeds."""
    out = seeds & mask
    while True:
        more = grow(out, 1) & mask
        if (more == out).all():
            return out
        out = more


def window(pad):
    x0, near = PADS[pad]
    return x0, near - HIGH, x0 + WIDE, near + DEEP


def near_edge(a):
    """The last row of a pad in each of its columns, counted from the top of
    its window: its outline along the bottom."""
    x0, y0, x1, y1 = window(CLEAN)
    solid = a[y0:y1, x0:x1, 3] > 0
    return solid.shape[0] - 1 - np.argmax(solid[::-1], axis=0)


def lift(a, pad, edge):
    """A station: where it is in the picture (a mask of the whole picture),
    and the station on its own, the size of its window."""
    x0, y0, x1, y1 = window(pad)
    m = 4  # room round the window, to see what a line is joined to
    part = a[y0 - m : y1 + m, x0 - m : x1 + m]
    rows, cols = np.mgrid[0 : part.shape[0], 0 : part.shape[1]]
    inside = (cols >= m) & (cols < m + WIDE) & (rows >= m)
    inside &= rows <= m + edge[np.clip(cols - m, 0, WIDE - 1)]
    there = part[..., 3] > 0
    white = there & (part[..., :3].min(axis=2) >= WHITE)
    # A line is white that goes on outside the station. White that does not
    # is the station's own (a desk, a screen, the shine on the truck) ...
    lines = joined(white, white & ~inside)
    # ... but for what shows between the racks' shelves
    mine = footprint(a.shape[:2], pad, edge)[y0 - m : y1 + m, x0 - m : x1 + m]
    if pad == "bottom right":
        racks = (cols >= RACKS[0] - x0 + m) & (cols < RACKS[2] - x0 + m)
        racks &= (rows >= RACKS[1] - y0 + m) & (rows < RACKS[3] - y0 + m)
        lines |= white & racks & ~mine
    # A line's edge is the line's too: soft, or white with a little blue in
    # it (the racks' posts are pale too, but warm)
    r, b = part[..., 0].astype(int), part[..., 2].astype(int)
    edge_of = (part[..., 3] < 250) | ((r >= 185) & (b >= 225) & (b >= r) & ~mine)
    lines |= grow(lines, 2) & there & edge_of
    own = there & inside & ~lines
    own = joined(own, own & (cols == m + WIDE // 2) & (rows == m + HIGH - ACROSS // 2))
    where = np.zeros(a.shape[:2], bool)
    where[y0:y1, x0:x1] = own[m:-m, m:-m]
    station = a[y0:y1, x0:x1].copy()
    station[..., 3] = np.where(own[m:-m, m:-m], station[..., 3], 0)
    return where, station


def footprint(shape, pad, edge):
    """Where a pad itself is in a picture of that shape: its top and its
    side. The top is the same upside down, so its far edge is its near edge
    flipped."""
    x0, y0, x1, y1 = window(pad)
    rows = np.arange(y1 - y0)[:, None]
    far = 2 * (HIGH - ACROSS / 2) - (edge - THICK)
    out = np.zeros(shape, bool)
    out[y0:y1, x0:x1] = (rows >= far[None, :] - 1) & (rows <= edge[None, :])
    return out


def mend_lines(a):
    """The lines to the bottom right pad, put right for the truck: the two
    the racks hid run on to the pad, and the dot the truck would half hide
    moved back along its line."""
    x0, y0, x1, y1 = window("bottom right")
    box = (x0 - 20, y0, x1, y1)
    at = lambda x, y: ((x - box[0]) * SS, (y - box[1]) * SS)
    layer = Image.new("L", ((box[2] - box[0]) * SS, (box[3] - box[1]) * SS), 0)
    d = ImageDraw.Draw(layer)
    out = a.copy()
    for thick, points, (gx0, gy0, gx1, gy1) in HIDDEN:
        out[gy0:gy1, gx0:gx1, 3] = 0
        for (xa, ya), (xb, yb) in zip(points, points[1:]):
            shape = [(xa, ya - thick / 2), (xb, yb - thick / 2), (xb, yb + thick / 2), (xa, ya + thick / 2)]
            d.polygon([at(x, y) for x, y in shape], fill=255)
    (cx, cy), r = DOT
    nx, ny = cx - DOT_BACK * ISO_X, cy - DOT_BACK * ISO_Y
    d.ellipse([at(nx - r, ny - r), at(nx + r, ny + r)], fill=255)
    rows, cols = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
    out[(cols - cx) ** 2 + (rows - cy) ** 2 < (r + 2.5) ** 2, 3] = 0
    white = Image.new("RGBA", layer.size, (255, 255, 255, 255))
    white.putalpha(layer)
    img = Image.fromarray(out)
    img.alpha_composite(white.reduce(SS), box[:2])
    return np.array(img)


def move_stations(a):
    """The artwork with its truck, its warehouse and its desk in each
    other's places (see MOVES), and a mask of where they now are."""
    edge = near_edge(a)
    x0, y0, x1, y1 = window(CLEAN)
    clean = a[y0:y1, x0:x1]
    cols = np.arange(WIDE)
    out = a.copy()
    stations = []
    for pad, to in MOVES:
        where, station = lift(a, pad, edge)
        # Its outline along the bottom, as the clean pad has it
        for up in range(3):
            station[edge - up, cols] = clean[edge - up, cols]
        stations.append((station, to))
        out[where, 3] = 0
        # The lines beside it, on a little under where its pad was
        white = (out[..., 3] > 0) & (out[..., :3].min(axis=2) >= WHITE)
        under = grow(white, 2) & where & footprint(a.shape[:2], pad, edge)
        out[under] = 255
    out = mend_lines(out)
    img = Image.fromarray(out)
    now = np.zeros(a.shape[:2], bool)
    for station, to in stations:
        x0, y0, x1, y1 = window(to)
        layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
        layer.paste(Image.fromarray(station), (x0, y0))
        img.alpha_composite(layer)
        now[y0:y1, x0:x1] |= station[..., 3] > 0
    return np.array(img), now
