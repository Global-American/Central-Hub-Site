"""The warehouse on the top left pad of the Fulfillment hero picture.

The artwork has the warehouse along the pad's top right edge and a yard in
front of it: stacks of boxes, a robot arm, a table of parcels and a grey
forklift. swap_yard clears the pad and leaves on it:
  - the warehouse alone, along the pad's top left edge. That is the
    drawing's mirror image, except for the lettering on its side, which
    would read backwards: the lettering is lifted off first and put back
    leaning the other way. The two slopes of its roof change colours, so it
    is still lit from the left like the rest of the picture. It is then
    painted the metallic blue of the trucks' boxes (METALLIC): blue walls,
    and a paler blue roof with a streak of light across it
  - an orange forklift from the Fulfill itSmart card picture
    (public/card-thumbnails/fulfill-itsmart.png), taking its load in at the
    warehouse's door
Used by build-hero-fx.py.
"""

import numpy as np
from PIL import Image

import hero_order_phone as order
from hero_iso import ISO_X, ISO_Y, grow, label_from, wall_logo

# The pad: the box it is in, and the box all that stands on it is in
PAD = (148, 190, 520, 425)
STATION = (148, 140, 520, 425)
# The columns nothing stands in at either end of the pad, which are left as
# they are, and how many of them the pad's rounded corners bend its edges in
KEPT, CORNER = 10, 8
# The pad is 359 columns wide, from 154: column x goes to MIRROR - x
MIRROR = 666

# --- the warehouse in the artwork ----------------------------------------

# The columns it is in (its roof reaches a little past its walls)
COLUMNS = (272, 503)
# Its flat colours: the walls, and the roof's slope towards the light and
# the one away from it
WALL = (146, 173, 194)
ROOF_LIT, ROOF_SHADE = (219, 235, 249), (207, 220, 235)
# The wall with the door in it. Its left edge: the column that is part wall
# and part pad, the first row of the wall there, and where the edge is at
# that row and how far it leans left for each row down
EDGE, EDGE_TOP = 274, 224
EDGE_AT, EDGE_LEAN = (274.82, 228), 0.0197
# The foot of that wall, y = FOOT[0] * x + FOOT[1]: the yard's table and the
# parcels on it stand in front of it up to the column HIDDEN
FOOT = (0.613, 102.144)
HIDDEN = 304
# ... with the last of the three windows left of the door, which are the
# same as the three right of it: the box the left ones are in, and about how
# far along the wall the right ones are
WINDOWS = (278, 232, 303, 284)
WINDOW_STEP = (90, 55)
# The other wall ends at this column: right of it there is pad again from
# this row down
END, END_PAD = 499, 282
# The lettering on that wall: the columns it is in, how far above the wall's
# foot it reaches, how much it climbs for each pixel across, and its inks
LETTERS_X = (408, 498)
LETTERS_UP = (8, 50)
LETTERS_CLIMB = 0.58
NAVY, ORANGE = (6, 74, 144), (254, 167, 48)

# --- the warehouse in metallic blue ---------------------------------------

# Paint it the blue of the trucks' boxes (False leaves it the artwork's grey)
METALLIC = True
# Its walls: the one facing the light, and the one with the door in it
WALL_BLUE, WALL_BLUE_SHADE = (48, 184, 240), (33, 156, 222)
# Each slope of its roof: its colour, and the colour of the streak of light
ROOF_BLUE_LIT = ((118, 220, 250), (238, 252, 255))
ROOF_BLUE_SHADE = ((70, 200, 247), (164, 232, 252))
# The streak: how far along the roof it is (as a share of its length) and
# how wide (pixels), and the way each slope runs down from the ridge as the
# picture shows it, which the streak follows
STREAK_AT, STREAK_WIDE = 0.4, 15
FALL_LIT, FALL_SHADE = (-0.735, 0.678), (0.91, -0.41)

# --- the forklift in the card picture ------------------------------------

# The card picture has two of them, the same drawing: the one on the right
# has a pallet of boxes in front of its load, and the one on the left has
# one in front of its roof. So the forklift is the right one from this
# column on, and left of it the left one, which is this far from it
FORKLIFT = (1301, 705)  # a point on the right one's body
FORKLIFT_SPLIT = 1250
FORKLIFT_TWIN = (-558, 74)
# The foot of the wheel nearest its forks, how much smaller the forklift is
# drawn than there, and where that wheel stands on the pad: how far out
# from the warehouse's door, and how far to the left of the door's middle
WHEEL = (1238, 716)
FORKLIFT_SCALE = 0.75
FORKLIFT_OUT, FORKLIFT_LEFT = 32, 16
# The middle of the foot of the door, in the artwork as it came
DOOR = (338, 309.3)


def share(pixels, of, towards):
    """How far each pixel's colour is from `of` to `towards` (0 to 1)."""
    step = np.array(towards, float) - np.array(of, float)
    part = ((pixels[..., :3].astype(float) - of) * step).sum(axis=-1) / (step**2).sum()
    return np.clip(part, 0, 1)


def is_colour(a, colour, slack=2):
    return np.abs(a[..., :3].astype(int) - np.array(colour)).max(axis=-1) <= slack


# --- the pad --------------------------------------------------------------


def bare_pad(a):
    """The artwork with everything taken off the pad: its top drawn all the
    way to its far edge, with the thin line along that edge, and nothing
    beyond.

    The pad's top is the same shape upside down, so its far edge is its near
    edge flipped: far + near comes to the same in every column, but for a
    drift of a pixel or two across the pad. The near edge is in view all the
    way along; the sum is taken from the columns the far edge is in view in
    too, and a line is run through them."""
    x0, y0, x1, y1 = PAD
    far, near = order.pad_edges(a, PAD)
    there = np.where(~np.isnan(near))[0]
    first, last = there.min(), there.max()
    seen = np.zeros(x1 - x0, bool)
    for i in range(first + CORNER, last - CORNER + 1):
        seen[i] = not np.isnan(far[i]) and a[int(far[i]) - 3, x0 + i, 3] == 0
    cols, total = np.where(seen)[0], (far + near)[seen]
    for _ in range(3):  # (less the odd column where something stands in the way)
        line = np.polyfit(cols, total, 1)
        fits = np.abs(np.polyval(line, cols) - total) < 1
        cols, total = cols[fits], total[fits]
    ys, xs = np.mgrid[STATION[1] : y1, first + KEPT : last - KEPT + 1]
    edge = np.polyval(line, xs) - near[xs]
    on_pad = ys + 1 < near[xs]  # never touch the pad's side
    ys, xs, edge = ys[on_pad], xs[on_pad] + x0, edge[on_pad]
    on_top = np.clip(ys + 1 - edge, 0, 1)
    on_rim = np.clip(ys + 2 - edge, 0, 1) - on_top
    cover = on_top + on_rim
    colour = (np.outer(on_top, order.TOP) + np.outer(on_rim, order.RIM)) / np.maximum(cover, 1e-6)[:, None]
    out = a.copy()
    out[ys, xs, :3] = np.round(colour).astype(np.uint8)
    out[ys, xs, 3] = np.round(cover * 255).astype(np.uint8)
    return out


# --- the warehouse --------------------------------------------------------


def foot(x):
    """The foot of the door's wall in column x."""
    return FOOT[0] * (x + 0.5) + FOOT[1]


def find_warehouse(a):
    """The rows the warehouse is in, in each of its columns: from the first
    row there is anything in down to where the pad's top begins (or nothing
    does: the roof's ends stand clear of the pad). Returns the mask and, by
    column, the row after its last."""
    mask = np.zeros(a.shape[:2], bool)
    ends = {}
    pad = is_colour(a, order.TOP) & (a[..., 3] == 255)
    for x in range(*COLUMNS):
        rows = np.where(a[STATION[1] : STATION[3], x, 3] > 0)[0]
        if not len(rows):
            continue
        top = y = STATION[1] + rows[0]
        if EDGE <= x <= HIDDEN:
            # Behind the yard's table its foot is not in view: it is where
            # the wall's line says
            y = int(foot(x)) + 2
        else:
            while a[y, x, 3] > 0 and not pad[y, x]:
                y += 1
            if x > END:
                y = min(y, END_PAD)
        mask[top:y, x] = True
        ends[x] = y
    return mask, ends


def hidden(a, mask):
    """What of the warehouse the table and its parcels are in front of: card
    and the table's purple, and a pixel or two round them."""
    r, g, b = (a[..., i].astype(int) for i in range(3))
    card = (r > 180) & (r - b > 40)
    purple = (r < 110) & (g < r) & (b > r)
    yard = np.zeros_like(mask)
    yard[STATION[1] :, : HIDDEN + 3] = True
    return mask & grow((card | purple) & yard, 2) & yard


def window_step(a, seen):
    """How far the windows right of the door are from the ones left of it:
    wherever the left ones' part in view matches best."""
    x0, y0, x1, y1 = WINDOWS
    mine = a[y0:y1, x0:x1, :3].astype(int)
    best = None
    for dx in range(WINDOW_STEP[0] - 4, WINDOW_STEP[0] + 5):
        for dy in range(WINDOW_STEP[1] - 4, WINDOW_STEP[1] + 5):
            other = a[y0 + dy : y1 + dy, x0 + dx : x1 + dx, :3].astype(int)
            off = np.abs(mine - other).sum(axis=2)[seen[y0:y1, x0:x1]].mean()
            if best is None or off < best[0]:
                best = (off, dx, dy)
    return best[1:]


def mend_wall(a, out, gone):
    """The wall where the table stood in front of it: its own colour, down
    to its foot and out to its left edge, and the rest of its last window."""
    dx, dy = window_step(a, out[..., 3] > 0)
    ys, xs = np.where(gone)
    out[ys, xs, :3] = WALL
    # The window: wherever the same place by the other three is window (or
    # window running into wall), and not the door's frame beside them
    twin = a[ys + dy, xs + dx].astype(int)
    glass = (twin[:, 0] >= 95) & (twin[:, 2] - twin[:, 0] > 55) & (twin[:, 2] > 180) & (twin[:, 3] == 255)
    out[ys[glass], xs[glass], :3] = twin[glass, :3]
    edge = EDGE_AT[0] - (ys - EDGE_AT[1]) * EDGE_LEAN
    cover = np.clip(foot(xs) - ys, 0, 1) * np.clip(xs + 1 - edge, 0, 1)
    out[ys, xs, 3] = np.round(cover * 255).astype(np.uint8)


def off_the_pad(a, out, ends, gone):
    """The warehouse's pixels along its foot are part wall and part pad.
    They are made the wall's colour, as solid as their share of it, so that
    it can stand anywhere."""
    top = np.array(order.TOP)

    def unmix(y, x, colour):
        if gone[y, x] or out[y, x, 3] < 255:
            return
        if ((np.array(colour, int) - top) ** 2).sum() < 400:
            return  # (the roof is all but the pad's colour: leave it be)
        part = share(a[y, x], top, colour)
        out[y, x, :3] = colour
        out[y, x, 3] = round(float(part) * 255)

    for x, end in ends.items():
        if x <= HIDDEN or x > END:
            continue
        for y in (end - 1, end - 2):
            unmix(y, x, a[end - 4, x, :3] if x < END else WALL)
    for y in range(EDGE_TOP + 1, ends[EDGE]):
        unmix(y, EDGE, WALL)
    for y in range(END_PAD, ends[END]):
        unmix(y, END, WALL)


def lettering(a, ends):
    """The lettering on its own: where it is (its inks, and a pixel or two
    round them), and for each pixel there how much navy or orange ink it
    takes to get from the wall's colour to the picture's."""
    r, g, b = (a[..., i].astype(int) for i in range(3))
    rows, cols = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
    floor = np.zeros(a.shape[1])
    for x, end in ends.items():
        floor[x] = end
    band = (cols >= LETTERS_X[0]) & (cols < LETTERS_X[1])
    band &= (rows > floor[cols] - LETTERS_UP[1]) & (rows < floor[cols] - LETTERS_UP[0])
    ink = ((r < 125) & (b - r > 55)) | ((r > 190) & (b < 170))
    hole = grow(ink & band, 2) & band
    layer = np.zeros(a.shape, np.uint8)
    for colour in (NAVY, ORANGE):
        part = share(a, WALL, colour)
        mine = hole & (part > 0.08) & (part * 255 > layer[..., 3])
        layer[mine, :3] = colour
        layer[mine, 3] = np.round(part[mine] * 255)
    return hole, layer


def lift_warehouse(a, logo=None):
    """The warehouse on its own, turned to stand along the pad's other far
    edge: a picture the size of the artwork. With `logo` (a picture's path),
    that goes on its side in place of the artwork's lettering: the Returns
    picture has this warehouse too, under its own brand (hero_stations.py)."""
    mask, ends = find_warehouse(a)
    gone = hidden(a, mask)
    out = np.where(mask[..., None], a, 0).astype(np.uint8)
    out[gone] = 0
    mend_wall(a, out, gone)
    off_the_pad(a, out, ends, gone)
    hole, letters = lettering(a, ends)
    out[hole, :3] = WALL
    # The roof, lit from the other side once it is turned over: its two
    # slopes change colours, and so does each pixel along the ridge between
    # them, which is part one and part the other
    lit, shade = np.array(ROOF_LIT, float), np.array(ROOF_SHADE, float)
    rgb = out[..., :3].astype(float)
    part = share(out, lit, shade)[..., None]
    roof = (np.abs(rgb - (lit + part * (shade - lit))).max(axis=2) <= 1.5) & (out[..., 3] > 0)
    out[roof, :3] = np.round(lit + shade - rgb[roof]).astype(np.uint8)

    def turned(layer):
        return np.roll(layer[:, ::-1], MIRROR - (layer.shape[1] - 1), axis=1)

    there = turned(out)
    img = Image.fromarray(metallic(there) if METALLIC else there)
    # The lettering, moved to where its wall now is and sheared to run down
    # it (its uprights stay upright)
    xs = np.where(hole.any(axis=0))[0]
    middle = (xs.min() + xs.max() + 1) / 2
    there = MIRROR + 1 - middle
    if logo:
        # Where the lettering was: as long as it, and half way up its band
        up = (LETTERS_UP[0] + LETTERS_UP[1]) / 2
        layer, (dx, dy) = wall_logo(logo, xs.max() + 1 - xs.min(), LETTERS_CLIMB)
        img.alpha_composite(
            Image.fromarray(layer),
            (round(there + dx), round(ends[int(middle)] - up + dy)),
        )
        return img
    lean = 2 * LETTERS_CLIMB
    img.alpha_composite(
        Image.fromarray(letters).transform(
            img.size,
            Image.AFFINE,
            (1, 0, middle - there, -lean, 1, lean * there),
            Image.BICUBIC,
        )
    )
    return img


# --- in metallic blue ------------------------------------------------------


def metallic(layer):
    """The warehouse (alone on its layer, already turned, before its
    lettering goes back on) painted the blue of the trucks' boxes.

    Its walls and the two slopes of its roof are flat colours, and each gets
    a new one: for the roof one that changes across it, with a streak of
    light. A pixel on an edge between two flat colours is part one and part
    the other, and stays the same parts of whatever those two are now. Its
    windows, door and vents are left as they are."""
    rgb = layer[..., :3].astype(float)
    there = layer[..., 3] > 0
    h, w = there.shape
    ys, xs = np.mgrid[0:h, 0:w]

    # The flat colours in it, most common first
    found, counts = np.unique(layer[there][:, :3], axis=0, return_counts=True)
    flat = [tuple(int(v) for v in c) for c in found[counts >= 12]]
    which = np.full((h, w), -1)
    for i, colour in enumerate(flat):
        which[there & (layer[..., :3] == colour).all(axis=-1)] = i

    # The ridge: where the roof's two slopes meet. The streak is measured
    # along it, from its far end.
    lit, shade = flat.index(ROOF_LIT), flat.index(ROOF_SHADE)
    ridge = (which == lit) & (
        np.roll(which, 1, 0) == shade
    ) | (which == lit) & (np.roll(which, 2, 0) == shade)
    ry, rx = np.where(ridge)
    along = np.array([ISO_X, ISO_Y]) / np.hypot(ISO_X, ISO_Y)
    start = np.array([rx.min(), ry[rx.argmin()]], float)
    length = (np.array([rx.max(), ry[rx.argmax()]]) - start) @ along

    def streaked(colours, fall):
        """A slope's new colour at every pixel: how far along the ridge the
        pixel is, going back up the slope to it, decides how much of the
        streak it has."""
        base, streak = np.array(colours[0], float), np.array(colours[1], float)
        # (x, y) = start + u * along + v * fall
        det = along[0] * fall[1] - along[1] * fall[0]
        u = ((xs - start[0]) * fall[1] - (ys - start[1]) * fall[0]) / det
        off = u - STREAK_AT * length
        glow = np.exp(-((off / STREAK_WIDE) ** 2)) + 0.3 * np.exp(-(((off - 2.4 * STREAK_WIDE) / (1.7 * STREAK_WIDE)) ** 2))
        return base + (streak - base) * np.clip(glow, 0, 1)[..., None]

    # The corner the two walls meet at: the lowest point of them
    walls = which == flat.index(WALL)
    wy, wx = np.where(walls)
    corner = wx[wy.argmax()]
    wall = np.where((xs < corner)[..., None], WALL_BLUE, WALL_BLUE_SHADE).astype(float)

    # How much each flat colour changes by, at every pixel (most don't)
    changes = {
        flat.index(WALL): wall - WALL,
        lit: streaked(ROOF_BLUE_LIT, np.array(FALL_LIT)) - ROOF_LIT,
        shade: streaked(ROOF_BLUE_SHADE, np.array(FALL_SHADE)) - ROOF_SHADE,
    }

    def change(i, y, x):
        return changes[i][y, x] if i in changes else 0.0

    out = rgb.copy()
    for i in changes:
        out[which == i] += changes[i][which == i]
    # The edges: each pixel as the two flat colours near it that it lies
    # between, in the parts it is of each
    for y, x in zip(*np.where(there & (which < 0))):
        near = which[max(0, y - 2) : y + 3, max(0, x - 2) : x + 3]
        near = [i for i in np.unique(near) if i >= 0]
        if not near:
            continue
        best = None
        for a in near:
            for b in near:
                if a == b:
                    continue
                step = np.array(flat[b], float) - flat[a]
                part = np.clip(((rgb[y, x] - flat[a]) * step).sum() / (step**2).sum(), 0, 1)
                miss = np.abs(rgb[y, x] - (flat[a] + part * step)).max()
                if best is None or miss < best[0]:
                    best = (miss, a, b, part)
        if best is None:
            out[y, x] = rgb[y, x] + change(near[0], y, x)
        else:
            _, a, b, part = best
            out[y, x] = rgb[y, x] + (1 - part) * change(a, y, x) + part * change(b, y, x)
    painted = layer.copy()
    painted[..., :3] = np.clip(np.round(out), 0, 255).astype(np.uint8)
    return painted


# --- the forklift ---------------------------------------------------------


def lift_forklift(card):
    """The orange forklift out of the card picture, whole: the picture,
    cropped to its box, and that box's corner."""
    solid = card[..., 3] > 40
    dx, dy = FORKLIFT_TWIN
    right = label_from(solid, FORKLIFT)
    left = label_from(solid, (FORKLIFT[0] + dx, FORKLIFT[1] + dy))
    # The left one, moved over the right one
    twin = np.roll(np.roll(card, -dy, 0), -dx, 1)
    left = np.roll(np.roll(left, -dy, 0), -dx, 1)
    cols = np.arange(card.shape[1])[None, :]
    whole = np.where(cols < FORKLIFT_SPLIT, left, right)
    source = np.where((cols < FORKLIFT_SPLIT)[..., None], twin, card)
    return order.lift(source, whole)


def stand_forklift(img, card):
    """The forklift on the pad, in front of the warehouse's door and facing
    it. Returns the box it is in."""
    # The door's foot, now the warehouse is turned, and from there out along
    # the floor (down to the right) and across it (down to the left)
    x, y = MIRROR + 1 - DOOR[0], DOOR[1]
    at = (
        x + (FORKLIFT_OUT - FORKLIFT_LEFT) * ISO_X,
        y + (FORKLIFT_OUT + FORKLIFT_LEFT) * ISO_Y,
    )
    return order.stand(img, *lift_forklift(card), FORKLIFT_SCALE, WHEEL, at)


def swap_yard(art, card):
    """The artwork (RGBA array) with the yard cleared: see the top of this
    file. Also returns a mask of the forklift (so that its thin parts are not
    taken for circuit traces)."""
    warehouse = lift_warehouse(art)
    img = Image.fromarray(bare_pad(art))
    img.alpha_composite(warehouse)
    x, y, w, h = stand_forklift(img, card)
    print(f"  forklift: x {x}, y {y}, w {w}, h {h}")
    drawn = np.zeros(art.shape[:2], bool)
    drawn[y : y + h, x : x + w] = True
    return np.array(img), drawn
