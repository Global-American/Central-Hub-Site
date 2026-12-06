"""The Returns picture's stations.

The artwork has its truck top left, its returns desk top right, its scanner
bottom left and its warehouse floor bottom right. On the page it has:
  top left      the returns desk
  top right     the warehouse floor (racks, a forklift, people sorting)
  bottom right  a warehouse, seen from outside: Fulfillment's
                (hero_warehouse.py), with this brand's logo on its side and
                the same forklift at its door. Returned parcels are thrown
                to it from the van
  bottom left   a man booking a return on his phone, in place of the
                scanner: the Fulfillment picture's man placing an order
                (hero_order_phone.py), without his trolley and roller table,
                and turned round, left to right: the phone stands along the
                pad's top left edge and he stands to the right of it, so
                the rest of the pad is clear for the van. The phone says
                RETURN BOOKED, and is a picture of its own, with another
                that says RETURN CONFIRMED: on the page it turns over
                (components/hero-art-loop.tsx)

The truck is a van that waits on that pad, behind the man, and on the page
drives off with what he is sending back and throws it to the warehouse
(hero-art-loop.tsx). It is a picture of its own, and it is Fulfillment's
truck (hero_delivery.py: whole, with the wheel a box hid put back and a
shadow of its own) with this brand's logo on its side: reletter. The man is
a picture of his own too, as he stands in front of the van, so the pad is
bare in the artwork. The artwork's own truck goes, with the trolley and the
boxes beside it.

The pads in both pictures are the one drawing, so a station fits the place
of any other to the pixel, and the circuit lines that run up to a pad run up
to whatever takes its place. A station is lifted off with its pad and all
that stands on it. What stands on it is what is not the bare pad, which is
put together from all the pads: Fulfillment has one with nothing on it, and
its far edges are checked against the others'.

The lines are drawn under the pads. Where one runs under a pad's near edge,
the pad's outline there has the line's white mixed into it: a station takes
with it a clean outline instead, from a pad no line runs under the near
edges of. And where a station is lifted off, the lines beside it are run on
a little under where its pad was, so there is no seam along the edge of the
pad that comes.

Two lines ran in behind the warehouse floor's racks and showed between their
shelves. Now they run in behind the warehouse that stands there instead: see
LINES.

The desk's station has a box fewer: the lone one at its near corner is gone,
and the stack of two that stood at its right corner stands there instead
(restack).

The screen behind the desk is made like the one on Fulfillment's packing
station: it ran a little over half way along the pad's far right edge, and
now runs the whole of it, nearly twice as high, with the brand's logo large
across it in place of its small lettering (big_screen). The logo is above
the middle of it: under it the page writes how far the return has got, over
a bar that fills (hero-art-loop.tsx).

Used by build-hero-fx.py.
"""

import os

import numpy as np
from PIL import Image, ImageDraw

import hero_order_phone as order
from hero_delivery import fill_holes, tick
from hero_iso import ISO_X, ISO_Y, SS, grow, label_from, wall_logo
from hero_warehouse import lift_warehouse, stand_forklift

# The four pads, in this picture and in Fulfillment's: the column each
# starts in, and the row the near corner of its top is in. Each is WIDE
# columns; what stands on one reaches no more than HIGH above that row, and
# its side no more than DEEP below it.
PADS = {
    "top left": (98, 403),
    "top right": (973, 403),
    "bottom left": (97, 890),
    "bottom right": (975, 892),
}
ORDER_PADS = {
    "top left": (153, 405),
    "top right": (963, 381),
    "bottom left": (85, 861),
    "bottom right": (963, 885),
}
WIDE, HIGH, DEEP = 361, 300, 20
# How thick a pad is, and how far above its near corner the far one is
THICK, ACROSS = 18, 201
# Where each station goes (the truck's goes nowhere)
MOVES = (
    ("top left", None),
    ("bottom right", "top right"),
    ("top right", "top left"),
)
PHONE, DESK = "bottom left", "top right"
# Where the warehouse goes, and the pad it stands on in Fulfillment's picture
WAREHOUSE, WAREHOUSE_FROM = "bottom right", "top left"
# The van as it waits on the phone's pad: the corner of its picture. It
# stands along the pad as Fulfillment's truck does along its own, and as far
# back on it as it can, so that the man hides little of its logo
VAN = (231, 590)
# A pad no line runs under the near edges of, and Fulfillment's bare one
CLEAN, BARE = "bottom left", "top right"
# The lines are pure white, and nothing else beside a pad is
WHITE = 250
# The warehouse's racks: the box they are in. White that shows there, above
# the pad, is the lines behind them.
RACKS = (975, 640, 1090, 800)
DROP = ISO_Y / ISO_X

# The desk's boxes, as the artwork has them: a point on the lone box at the
# pad's near corner, which goes, and one on the stack of two at its right
# corner, which takes its place. The stack stands a little along the pad's
# edge from where the box did (across, down), so that its top is in front of
# the side of the desk and not of the desk's corner.
LONE_BOX, STACK = (1167, 371), (1301, 273)
STACK_NUDGE = (10, -6)

# The screen behind the desk, as the artwork has it: a point on it, the
# colour of its face, the columns its lettering is in, and a column between
# them to copy (without its lettering) for the screen's new length. Then how
# much longer the screen gets (across, down: along the pad's edge, and a
# whole number of pixels down, so that its end stays as sharp as it was) and
# how much higher, and the logo that goes on it: how much of the face's
# length it takes, and how far above the middle of the face it is.
SCREEN, FACE = (1203, 173), (10, 146, 188)
SCREEN_LETTERS, SCREEN_COLUMN = (1160, 1237), 1199
SCREEN_LONGER, SCREEN_HIGHER = (70, 41), 70
LOGO = os.path.join(os.path.dirname(__file__), "..", "public", "logos", "return-itsmart.png")
LOGO_SHARE = 0.9
LOGO_UP = 24

# The colour of the side of a truck's box
SIDE = (48, 189, 245)

# The phone's words (bottom line first, as hero_order_phone.py has them)
BOOKED = (("BOOKED", 10.5), ("RETURN", 30.5))
CONFIRMED = (("CONFIRMED", 10.5), ("RETURN", 30.5))

# Lines to put right, once the stations are off (see mend_lines): how thick
# each is, the points it goes through from where it is last whole, and the
# box what is left of it beyond there is in, which is drawn afresh. They are
# the two that ran in behind the warehouse floor's racks and showed between
# their shelves: now each runs straight on down the floor's axis, in behind
# the warehouse (the first behind its roof, the second behind its wall).
LINES = (
    (6, ((1040, 695.5), (1064, 695.5 + 24 * DROP)), (1043, 692, 1070, 712)),
    (4.6, ((972, 721.7), (1042, 721.7 + 70 * DROP)), (983, 722, 1040, 737)),
)


def joined(mask, seeds):
    """All of mask that is joined to the seeds."""
    out = seeds & mask
    while True:
        more = grow(out, 1) & mask
        if (more == out).all():
            return out
        out = more


def window(spot):
    x0, near = spot
    return x0, near - HIGH, x0 + WIDE, near + DEEP


def crop(a, spot):
    x0, y0, x1, y1 = window(spot)
    return a[y0:y1, x0:x1]


def near_edge(a):
    """The last row of a pad in each of its columns, counted from the top of
    its window: its outline along the bottom."""
    solid = crop(a, PADS[CLEAN])[..., 3] > 0
    return solid.shape[0] - 1 - np.argmax(solid[::-1], axis=0)


def footprint(edge, inset=0):
    """Where a pad itself is in its window: its top and its side. The top is
    the same upside down, so its far edge is its near edge flipped."""
    rows = np.arange(HIGH + DEEP)[:, None]
    return (rows >= far_edge(edge)[None, :] - 1 + inset) & (rows <= edge[None, :])


def lift(a, pad, edge):
    """A station: where it is in the picture (a mask of the whole picture),
    and the station on its own, the size of its window."""
    x0, y0, x1, y1 = window(PADS[pad])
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
    mine = np.zeros(part.shape[:2], bool)
    mine[m:-m, m:-m] = footprint(edge)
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


# --- the bare pad, and what stands on one ---------------------------------


def pad_like(part):
    """Nothing at all, or a colour between the pad's top and the line along
    its far edges: what a bare pad's far edge is made of."""
    top, rim = np.array(order.TOP, float), np.array(order.RIM, float)
    rgb = part[..., :3].astype(float)
    share = ((rgb - rim) * (top - rim)).sum(axis=2) / ((top - rim) ** 2).sum()
    off = np.abs(rgb - (rim + np.clip(share, 0, 1)[..., None] * (top - rim))).max(axis=2)
    return (part[..., 3] == 0) | (off <= 6)


def far_edge(edge):
    """The first row of a pad's top in each column, more or less: the top is
    the same upside down, so it is its near edge flipped."""
    return 2 * (HIGH - ACROSS / 2) - (edge - THICK)


def bare_pad(a, order_art, edge):
    """A pad with nothing on it, the size of a window: Fulfillment's bare
    one (which is drawn, along its far edges), with a clean outline along
    the bottom, and with its far edges as the artwork has them wherever one
    of the other seven pads has nothing standing there."""
    rows = np.arange(HIGH + DEEP)[:, None]
    cols = np.arange(WIDE)
    bare = crop(order_art, ORDER_PADS[BARE]).copy()
    bare[~np.broadcast_to(rows <= edge[None, :], bare.shape[:2])] = 0
    clean = crop(a, PADS[CLEAN])
    for up in range(3):
        bare[edge - up, cols] = clean[edge - up, cols]
    others = [crop(a, spot) for spot in PADS.values()]
    others += [crop(order_art, spot) for name, spot in ORDER_PADS.items() if name != BARE]
    far = far_edge(edge)
    for part in others:
        fits = pad_like(part)
        top = order.flat(part, order.TOP, 2)
        for col in cols:
            r0, r1 = int(far[col]) - 5, int(far[col]) + 6
            # Nothing above the edge there, the pad's top below it, and
            # nothing but the pad between
            if (part[r0 - 5 : r0, col, 3] == 0).all() and top[r1 : r1 + 5, col].all() and fits[r0:r1, col].all():
                bare[r0:r1, col] = part[r0:r1, col]
    return bare


def on(station, bare, edge):
    """What stands on a station's pad, shadows and all: what is not the bare
    pad (a stray pixel or two along the pad's edges aside)."""
    differs = np.abs(station.astype(int) - bare.astype(int)).max(axis=2) > 3
    rows = np.arange(HIGH + DEEP)[:, None]
    differs &= ~((abs(rows - far_edge(edge)[None, :]) < 6) & pad_like(station))
    solid = ~grow(~differs, 1)
    return joined(differs, solid)


def over(under, layer):
    img = Image.fromarray(under)
    img.alpha_composite(Image.fromarray(layer))
    return np.array(img)


# --- the van ----------------------------------------------------------------


def reletter(truck):
    """Fulfillment's truck, on its own, with this brand's logo on its side
    in place of that brand's lettering: as long as the lettering was, in the
    middle of where it was, and leaning with the side."""
    rgb = truck[..., :3].astype(int)
    flat = (np.abs(rgb - SIDE).max(axis=2) < 14) & (truck[..., 3] > 250)
    # The side is the biggest piece of its colour (the roof is paler)
    side, todo = None, flat.copy()
    while todo.any():
        y, x = np.argwhere(todo)[0]
        part = label_from(flat, (int(x), int(y)))
        todo &= ~part
        if side is None or part.sum() > side.sum():
            side = part
    # The lettering is what the side encloses
    whole = fill_holes(side)
    ink = whole & ~side
    out = truck.copy()
    out[grow(ink, 2) & whole, :3] = SIDE
    ys, xs = np.where(ink)
    # How much the side drops a pixel across: its top edge says
    cols = np.arange(xs.min(), xs.max() + 1)
    drop = np.polyfit(cols, np.argmax(side[:, cols], axis=0), 1)[0]
    cx = (xs.min() + xs.max() + 1) / 2
    level = ys - drop * (xs - cx)
    cy = (level.min() + level.max() + 1) / 2
    layer, (dx, dy) = wall_logo(LOGO, xs.max() + 1 - xs.min(), drop)
    img = Image.fromarray(out)
    img.alpha_composite(Image.fromarray(layer), (round(cx + dx), round(cy + dy)))
    return np.array(img)


# --- the desk's boxes -----------------------------------------------------


def restack(station, bare, edge):
    """The desk's station without the lone box at its near corner, and with
    the stack of two from its right corner standing there instead."""
    x0, y0 = window(PADS[DESK])[:2]
    things = on(station, bare, edge)

    def one(at):
        seed = np.zeros(things.shape, bool)
        seed[at[1] - y0, at[0] - x0] = True
        return joined(things, seed)

    box, stack = one(LONE_BOX), one(STACK)
    out = station.copy()
    gone = grow(box | stack, 1)
    out[gone] = bare[gone]
    # The stack stood out over the pad's far edge, and the artwork has a
    # thin grey line round it there, which would show against the pad: its
    # outermost pixels go with it, where they are not the box's own warm
    # colours (or the navy of its badge)
    r, b = station[..., 0].astype(int), station[..., 2].astype(int)
    fringe = grow(~stack, 2) & (r - b < 30) & (r > 90)
    layer = station.copy()
    layer[~stack | fringe, 3] = 0
    # Foot to foot, and the middle of one over the middle of the other
    ys, xs = np.where(box)
    sys_, sxs = np.where(stack)
    dx = round((xs.min() + xs.max()) / 2 - (sxs.min() + sxs.max()) / 2) + STACK_NUDGE[0]
    dy = ys.max() - sys_.max() + STACK_NUDGE[1]
    return over(out, slide(layer, (dx, dy)))


def slide(part, by):
    """A picture moved (across, down)."""
    return np.roll(np.roll(part, by[1], 0), by[0], 1)


def big_screen(station, bare, edge):
    """The desk's station with its screen run on to the pad's right corner
    and made higher, and the brand's logo across it. The station comes back
    SCREEN_HIGHER rows taller than its window, at the top.

    The screen is the same all the way along but for its two ends and its
    lettering: its left end stays, its right end moves along, and what is
    between them is one column of it (without its lettering) drawn again and
    again, each a little lower than the last. It is the same all the way up
    too, but for its top and its foot: every column gets its middle row
    again and again."""
    x0, y0 = window(PADS[DESK])[:2]
    seed = np.zeros(station.shape[:2], bool)
    seed[SCREEN[1] - y0, SCREEN[0] - x0] = True
    screen = joined(on(station, bare, edge), seed)
    high, wide = station.shape[:2]
    rows, cols = np.mgrid[0:high, 0:wide]
    first, last = SCREEN_LETTERS[0] - x0, SCREEN_LETTERS[1] - x0
    # The face, well inside its frame and the shading along its edges: all
    # one colour there, but for the lettering
    top = np.argmax(screen, axis=0)
    foot = high - 1 - np.argmax(screen[::-1], axis=0)
    face = screen & (rows >= top[None, :] + 8) & (rows <= foot[None, :] - 9)
    own = station.copy()
    own[~screen, 3] = 0
    # The column to copy, with its colours weighted by how solid they are,
    # so that it can be drawn part of a pixel lower
    at = SCREEN_COLUMN - x0
    column = own[:, at].astype(float)
    column[face[:, at], :3] = FACE
    column[:, :3] *= column[:, 3:] / 255
    longer = np.zeros_like(station)
    for col in range(first, last + SCREEN_LONGER[0] + 1):
        up = np.arange(high) - (col - at) * DROP
        drawn = np.stack([np.interp(up, np.arange(high), column[:, c], left=0, right=0) for c in range(4)], axis=1)
        solid = drawn[:, 3:]
        drawn[:, :3] = np.where(solid > 0, drawn[:, :3] * 255 / np.maximum(solid, 1e-6), 0)
        longer[:, col] = np.clip(np.round(drawn), 0, 255)
    left = screen & (cols < first)
    longer[left] = station[left]
    right = own.copy()
    right[:, : last + 1, 3] = 0
    right = slide(right, SCREEN_LONGER)
    longer[right[..., 3] > 0] = right[right[..., 3] > 0]
    # Higher: the top of each column stays where it is in a taller picture,
    # and its foot goes down with the pad
    more = SCREEN_HIGHER
    higher = np.zeros((high + more, wide, 4), np.uint8)
    middle = {}
    for col in range(wide):
        there = np.where(longer[:, col, 3] > 0)[0]
        if len(there):
            cut = (there.min() + there.max()) // 2
            middle[col] = cut + more / 2
            higher[: cut + 1, col] = longer[: cut + 1, col]
            higher[cut + 1 : cut + 1 + more, col] = longer[cut, col]
            higher[cut + 1 + more :, col] = longer[cut + 1 :, col]
    out = np.zeros_like(higher)
    out[more:] = station
    gone = grow(screen, 1)
    out[more:][gone] = bare[gone]
    out = over(out, higher)
    # The logo, across the face above its middle and leaning with it: as long as
    # LOGO_SHARE of the face, and as high as that makes it on a wall (which
    # is seen at a slant, so its length is ISO_X as wide)
    f0, f1 = np.where(face.any(axis=0))[0][[0, -1]]
    f1 += SCREEN_LONGER[0]
    cx = (f0 + f1) / 2
    cy = middle[int(cx)] + (cx - int(cx)) * DROP - LOGO_UP
    logo = Image.open(LOGO).convert("RGBA")
    logo = logo.crop(logo.getbbox())
    across = LOGO_SHARE * (f1 - f0 + 1)
    tall = logo.height * across / logo.width / ISO_X
    logo = logo.resize((round(across * SS), round(tall * SS)), Image.LANCZOS)
    ox, oy = (cx - across / 2) * SS, (cy - tall / 2) * SS
    leaning = logo.transform(
        (wide * SS, (high + more) * SS),
        Image.AFFINE,
        (1, 0, -ox, -DROP, 1, DROP * (ox + logo.width / 2) - oy),
        Image.BICUBIC,
    )
    return over(out, np.array(leaning.reduce(SS)))


# --- the phone's station --------------------------------------------------


def turned(part):
    """A picture the width of a pad's window, turned round left to right."""
    return np.ascontiguousarray(part[:, ::-1])


def the_man(card, shape):
    """The man at his phone, turned round: the man out of the card picture,
    where hero_order_phone.py stands him on Fulfillment's bottom right pad.
    Returns his picture, cropped to its box, and that box's corner on this
    picture's pad."""
    img = Image.new("RGBA", (shape[1], shape[0]), (0, 0, 0, 0))
    tap = (order.PHONE[0] + order.TAP[0], order.PHONE[1] + order.TAP[0] * order.DROP - order.TAP[1])
    order.stand(img, *order.lift(card, order.the_man(card)), order.MAN_SCALE, order.HAND, tap)
    man = turned(crop(np.array(img), ORDER_PADS["bottom right"]))
    ys, xs = np.where(man[..., 3] > 0)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    wx, wy = window(PADS[PHONE])[:2]
    return man[y0:y1, x0:x1], (int(wx + x0), int(wy + y0))


def turn_back(face):
    """A mask of an arrow turning back on itself: the sign over the words
    RETURN BOOKED (where Fulfillment's phone has a trolley)."""
    bend = [(54.5 + 6.5 * np.sin(t), 66.5 + 6.5 * np.cos(t)) for t in np.linspace(0, np.pi, 13)]
    hook = [(44.5, 73)] + bend + [(38, 60)]
    head = [(43.5, 65.5), (38, 60), (43.5, 54.5)]
    return face.strokes([hook, head], 2.6)


def draw_phones(original):
    """The phone saying RETURN BOOKED and saying RETURN CONFIRMED, each
    cropped to its box: Fulfillment's phone (drawn where that picture would
    have it with its station turned round, with its "it"), with other
    words."""
    x0, y0, x1, y1 = order.phone_area(turned=True)
    out = []
    for words, sign in ((BOOKED, turn_back), (CONFIRMED, tick)):
        img = Image.new("RGBA", (original.shape[1], original.shape[0]), (0, 0, 0, 0))
        order.draw_phone(img, original, words, sign, turned=True)
        out.append(np.array(img)[y0:y1, x0:x1])
    return out


# --- the lines ------------------------------------------------------------


def mend_lines(a):
    """The lines, put right for what now stands on the pads (LINES)."""
    out = a.copy()
    layer = Image.new("L", (a.shape[1] * SS, a.shape[0] * SS), 0)
    d = ImageDraw.Draw(layer)
    at = lambda x, y: (x * SS, y * SS)
    for thick, points, gone in LINES:
        if gone:
            out[gone[1] : gone[3], gone[0] : gone[2], 3] = 0
        for (xa, ya), (xb, yb) in zip(points, points[1:]):
            shape = [(xa, ya - thick / 2), (xb, yb - thick / 2), (xb, yb + thick / 2), (xa, ya + thick / 2)]
            d.polygon([at(x, y) for x, y in shape], fill=255)
    white = Image.new("RGBA", layer.size, (255, 255, 255, 255))
    white.putalpha(layer)
    img = Image.fromarray(out)
    img.alpha_composite(white.reduce(SS))
    return np.array(img)


# --- all of it ------------------------------------------------------------


def arrange(a, original, order_art, hand, truck, card):
    """a: the Returns artwork. original: the Fulfillment artwork as it came
    (the "it" on its phone goes on this one, and its warehouse is this one's
    too). order_art: that artwork with its truck's pad bare and the man at
    his phone, hand: his hand, which goes in front of the phone (its
    picture, and its corner there), and truck: its truck on its own, all
    from hero_delivery.take_delivery. card: the Fulfill itSmart card picture
    (for the forklift at the warehouse's door).

    Returns the artwork with its stations as the top of this file has them,
    a mask of where they are, and the pictures of the phone and the van:
    name -> (picture, the corner of its box in the artwork)."""
    edge = near_edge(a)
    bare = bare_pad(a, order_art, edge)
    clean = crop(a, PADS[CLEAN])
    cols = np.arange(WIDE)
    out = a.copy()
    # The phone's pad is bare: all that is on it are pictures of their own
    put = [(bare, PHONE)]
    # The warehouse and its forklift, as they stand on Fulfillment's pad
    warehouse = lift_warehouse(original, LOGO)
    stand_forklift(warehouse, card)
    put.append((over(bare, crop(np.array(warehouse), ORDER_PADS[WAREHOUSE_FROM])), WAREHOUSE))
    for pad, to in MOVES + ((PHONE, None),):
        where, station = lift(a, pad, edge)
        # Its outline along the bottom, as the clean pad has it
        for up in range(3):
            station[edge - up, cols] = clean[edge - up, cols]
        if pad == DESK:
            # (the stack stood where the screen now runs, so it moves first)
            station = big_screen(restack(station, bare, edge), bare, edge)
        if to:
            put.append((station, to))
        out[where, 3] = 0
        # The lines beside it, on a little under where its pad was
        x0, y0, x1, y1 = window(PADS[pad])
        part = out[y0:y1, x0:x1]
        white = (part[..., 3] > 0) & (part[..., :3].min(axis=2) >= WHITE)
        part[grow(white, 2) & where[y0:y1, x0:x1] & footprint(edge)] = 255
    out = mend_lines(out)
    img = Image.fromarray(out)
    now = np.zeros(a.shape[:2], bool)
    for station, to in put:
        x0, y0, x1, y1 = window(PADS[to])
        y0 = y1 - station.shape[0]  # (the desk's is taller than its window)
        layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
        layer.paste(Image.fromarray(station), (x0, y0))
        img.alpha_composite(layer)
        now[y0:y1, x0:x1] |= station[..., 3] > 0
    # The phone and the hand, where they are on this picture's pad: turned
    # round with the man (the hand's corner is its other one, then)
    dx = PADS[PHONE][0] - ORDER_PADS["bottom right"][0]
    dy = PADS[PHONE][1] - ORDER_PADS["bottom right"][1]
    there = lambda corner: (int(corner[0] + dx), int(corner[1] + dy))
    booked, received = draw_phones(original)
    area = order.phone_area(turned=True)
    hand_corner = (order.TURN - hand[1][0] - hand[0].shape[1], hand[1][1])
    # (under his sleeve the hand's picture has a little of the pad he stood
    # on, which would show in front of the phone's screen)
    his = hand[0].copy()
    his[grow(order.flat(his, order.TOP, 12), 1), 3] = 0
    parts = {
        "phone-booked": (booked, there(area[:2])),
        "phone-received": (received, there(area[:2])),
        "hand": (turned(his), there(hand_corner)),
        "man": the_man(card, a.shape),
        "truck": (reletter(truck), VAN),
    }
    return np.array(img), now, parts
