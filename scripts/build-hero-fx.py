"""Cut the hero artwork into the layers its animations use.

Writes public/hero-variation-smart/fx/ (see components/hero-art-fx.tsx):
  <slide>-base.png        the artwork with its vehicles taken out and its
                          middle redrawn. Shipping gets the brand's "it"
                          badge on the two parcels being carried (the
                          courier's and the scooter's), as its stacked
                          parcels have, and the pad its plane lands on
                          drawn whole, as the plane hid half of it, with
                          the bright part of its rim in metallic blue
                          (hero_landing_pad.py). Freight gets a projector
                          for the page's globe in place of the ring and
                          dotted globe (hero_projector.py), and its truck
                          the wall of its box over the cab, which the
                          artwork leaves open (wall_truck), Returns and
                          Fulfillment a circuit board in place of the cog
                          (hero_circuit_board.py). Returns' stations
                          are changed round: the desk goes top left (with
                          a box fewer: the stack of two from its right
                          corner stands where the lone box at its near
                          corner did, and its screen is as big as
                          Fulfillment's: the whole length of the pad's
                          edge, with the brand's logo across it), the
                          warehouse floor top right, Fulfillment's
                          warehouse bottom right (with this brand's logo
                          on it), and bottom left Fulfillment's man at
                          his phone takes the scanner's place; its truck
                          goes, for a van that is a picture of its own
                          (hero_stations.py). Fulfillment
                          also gets the
                          man placing an order on a phone from its card
                          picture, in place of the worker and the tall phone
                          on its bottom right station (hero_order_phone.py),
                          and a packing station in place of the man at a
                          desk on its bottom left one
                          (hero_packing_station.py), and on its top left one
                          the warehouse alone, with an orange forklift from
                          the card picture in place of the yard in front of
                          it (hero_warehouse.py). Its truck and that
                          phone are not in it: they are pictures of their
                          own, below
  fulfil-<part>.png       the moving parts of Fulfillment's delivery
                          (hero_delivery.py): the truck, the trolley that
                          stands in front of it, the phone saying ORDER
                          PLACED (phone-order) and PARCEL DELIVERED
                          (phone-delivered), the hand in front of it, and
                          the parcel
  return-<part>.png       the phone on Returns' bottom left station
                          (hero_stations.py): saying RETURN BOOKED
                          (phone-booked) and RETURN CONFIRMED
                          (phone-received), and the hand in front of it.
                          Then the van that waits beside it (truck) and
                          the parcel it throws to the warehouse
  <slide>-<vehicle>.png   each vehicle on its own, cropped to its box
                          (Shipping's plane with the pad it stood on taken
                          out of its edges: hero_landing_pad.py)
  <slide>-lines.webp      only the artwork's network / circuit lines, with a
                          soft halo, as a mask for the waves of light
  <slide>-silhouette.webp the artwork's outline (half size), as a mask for
                          the gloss sweep
  <slide>-cover.webp      everything but what a vehicle arrives from behind
                          (the projector and the globe over it), as a mask
                          for that vehicle

Run it again whenever a hero picture changes, then update the sprite boxes it
prints into the slide configs in components/hero-section.tsx.

    python3 scripts/build-hero-fx.py      (needs numpy and Pillow)

With slides named after it, only their files are written (the others are
still worked out, as Returns is made from Fulfillment's parts):

    python3 scripts/build-hero-fx.py return fulfil
"""

import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from hero_circuit_board import find_traces, swap_cog
from hero_delivery import take_delivery
from hero_iso import ISO_X
from hero_landing_pad import RIM, lift_plane
from hero_order_phone import swap_worker
from hero_packing_station import swap_desk
from hero_projector import swap_hub
from hero_stations import arrange
from hero_warehouse import swap_yard

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "hero-variation-smart")
OUT = os.path.join(ROOT, "fx")
CARDS = os.path.join(ROOT, "..", "card-thumbnails")

# The slides to write the files of (ship, freight, return, fulfil): all, if
# none is named
ONLY = tuple(sys.argv[1:])

# The parcels being carried in the Shipping picture, the courier's and the
# one on the back of the scooter: the middle of the side of each that faces
# us and has no tape on it, and how far that side rises for each pixel
# across. Then the badge on it: how far it reaches up and down from there
# (the side is seen at a slant, so it is ISO_X as wide), and the brand's
# roundel it is made from
SHIP_PARCELS = [((985, 826.5), -0.57), ((1044.5, 571), 0.54)]
BADGE = 14
BADGE_ICON = os.path.join(ROOT, "..", "shipItSmartIcon.png")

# The Freight picture's truck: the wall of its box that faces us over the
# cab. The artwork draws only a strip of it under the edge of the roof and a
# piece beside the cab, and leaves the rest empty, so the page shows through
# between the roof and the cab. Its corners, clockwise from the top left
# (the top ones are under the roof, the bottom ones behind the cab), and a
# place where the artwork has that wall, to take its colour from
TRUCK_WALL = [(575, 712), (639, 748), (639, 788), (575, 752)]
TRUCK_WALL_DRAWN = (600, 732)


def load(name):
    return np.array(Image.open(os.path.join(ROOT, name)).convert("RGBA"))


def dilate(m, r):
    out = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            out |= np.roll(np.roll(m, dy, 0), dx, 1)
    return out


def erode(m, r):
    return ~dilate(~m, r)


def label(mask, ds):
    """Connected regions of mask, found on a ds-times smaller grid."""
    H, W = mask.shape
    h, w = H // ds, W // ds
    m = mask[: h * ds, : w * ds].reshape(h, ds, w, ds).any(axis=(1, 3))
    lab = np.zeros((h, w), np.int32)
    sizes = {}
    n = 0
    for y in range(h):
        for x in range(w):
            if m[y, x] and not lab[y, x]:
                n += 1
                lab[y, x] = n
                q = deque([(y, x)])
                count = 0
                while q:
                    cy, cx = q.popleft()
                    count += 1
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not lab[ny, nx]:
                                lab[ny, nx] = n
                                q.append((ny, nx))
                sizes[n] = count
    full = np.zeros((H, W), np.int32)
    full[: h * ds, : w * ds] = np.repeat(np.repeat(lab, ds, 0), ds, 1)
    return full, sizes


def white(alpha):
    img = Image.new("RGBA", (alpha.shape[1], alpha.shape[0]), (255, 255, 255, 255))
    img.putalpha(Image.fromarray(alpha.astype(np.uint8)))
    return img


def save(img, name, kind="PNG", **options):
    """Write the file whole or not at all: the site imports these pictures,
    and a dev server that is running reads them as soon as they change."""
    if ONLY and not name.startswith(ONLY):
        return
    path = os.path.join(OUT, name)
    img.save(path + ".part", kind, **options)
    os.replace(path + ".part", path)


def save_png(a, name):
    save(Image.fromarray(a), name, optimize=True)


def save_webp(img, name):
    save(img, name, "WEBP", lossless=True, method=6)


def save_lines(mask, a, name):
    """The lines, plus a soft halo so a passing wave glows around them."""
    lines = np.where(dilate(mask, 1), a[..., 3], 0).astype(float)
    blurred = white(lines).getchannel("A").filter(ImageFilter.GaussianBlur(5))
    halo = np.minimum(np.array(blurred).astype(float) * 2.2, 200)
    save_webp(white(np.maximum(lines, halo)), name)


def save_silhouette(a, name):
    img = white(a[..., 3])
    save_webp(img.resize((img.width // 2, img.height // 2), Image.LANCZOS), name)


def split(a, points, pad=4):
    """Lift the objects under each point out of the artwork into sprites."""
    lab, _ = label(a[..., 3] > 40, 4)
    base = a.copy()
    taken = np.zeros(lab.shape, bool)
    for name, (px, py) in points.items():
        own = lab == lab[py, px]
        region = dilate(own, pad) & ((lab == 0) | own)
        ys, xs = np.where(region)
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        sprite = a[y0:y1, x0:x1].copy()
        sprite[..., 3] = np.where(region[y0:y1, x0:x1], sprite[..., 3], 0)
        save_png(sprite, name + ".png")
        base[..., 3] = np.where(region, 0, base[..., 3])
        taken |= region
        print(f"  {name}: x {x0}, y {y0}, w {x1 - x0}, h {y1 - y0}")
    return base, taken


def stick_badges(a, parcels):
    """The brand's "it" in its blue roundel on the side of each parcel, lying
    on that side the way the artwork's stacked parcels have it on their tops."""
    ss = 4  # drawn oversized and scaled down, so its edge comes out smooth
    n = round(2 * BADGE * ss)
    icon = Image.open(BADGE_ICON).convert("RGBA").resize((n, n), Image.LANCZOS)
    img = Image.fromarray(a)
    wide, high = BADGE * ISO_X, BADGE
    for (cx, cy), rise in parcels:
        lean = abs(rise) * wide
        x0, y0 = int(cx - wide - 2), int(cy - high - lean - 2)
        x1, y1 = int(cx + wide + 3), int(cy + high + lean + 3)
        # Where in the roundel each pixel of the layer comes from
        across, down = n / (2 * ss * wide), n / (2 * ss * high)
        layer = icon.transform(
            ((x1 - x0) * ss, (y1 - y0) * ss),
            Image.AFFINE,
            (
                across, 0, ((x0 - cx) / wide + 1) * n / 2,
                -rise * down, down, ((y0 - cy - rise * (x0 - cx)) / high + 1) * n / 2,
            ),
            Image.BICUBIC,
        )
        img.alpha_composite(layer.reduce(ss), (x0, y0))
    return np.array(img)


def wall_truck(a):
    """The Freight truck's box with the whole of the wall over its cab, in
    the colour the artwork has the rest of that wall: put in behind what is
    drawn, so the roof, the cab and the strip of it that is there stay as
    they are."""
    ss = 4  # drawn oversized and scaled down, so its edge comes out smooth
    xs, ys = zip(*TRUCK_WALL)
    x0, y0, x1, y1 = min(xs) - 2, min(ys) - 2, max(xs) + 2, max(ys) + 2
    shape = Image.new("L", ((x1 - x0) * ss, (y1 - y0) * ss), 0)
    ImageDraw.Draw(shape).polygon([((x - x0) * ss, (y - y0) * ss) for x, y in TRUCK_WALL], fill=255)
    wall = Image.new("RGBA", (x1 - x0, y1 - y0), tuple(a[TRUCK_WALL_DRAWN[1], TRUCK_WALL_DRAWN[0], :3]) + (255,))
    wall.putalpha(shape.reduce(ss))
    wall.alpha_composite(Image.fromarray(a[y0:y1, x0:x1]))
    out = a.copy()
    out[y0:y1, x0:x1] = np.array(wall)
    return out


def channels(a):
    return [a[..., i].astype(int) for i in range(4)]


def main():
    os.makedirs(OUT, exist_ok=True)

    print("Shipping")
    a = stick_badges(load("ship-it-smart.png"), SHIP_PARCELS)
    # The plane flies in and lands on its pad, so it is a picture of its own
    # and the pad is whole without it (hero_landing_pad.py)
    a, plane, (x, y) = lift_plane(a)
    save_png(plane, "ship-plane.png")
    print(f"  ship-plane: x {x}, y {y}, w {plane.shape[1]}, h {plane.shape[0]}")
    whole = Image.fromarray(a)  # with the plane back in its place
    whole.alpha_composite(Image.fromarray(plane), (x, y))
    save_silhouette(np.array(whole), "ship-silhouette.webp")
    base, taken = split(a, {"ship-ship": (300, 450)})
    save_png(base, "ship-base.png")
    R, G, B, A = channels(a)
    cyan = (A > 80) & (G > 170) & (B > 200) & (R < 160) & (G - R > 90) & ~dilate(taken, 2)
    cyan[550:815, 655:940] = False  # truck box and its lettering
    cyan[150:372, 420:600] = False  # cloud body (keeps the four lines under it)
    # The plane's pad: the bright part of its rim is metallic blue, and
    # stays that colour (no light passes over it)
    rows, cols = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
    cyan[((cols - RIM[0]) / (RIM[2] + 3)) ** 2 + ((rows - RIM[1]) / (RIM[3] + 3)) ** 2 <= 1] = False
    save_lines(cyan, a, "ship-lines.webp")

    print("Freight")
    a = wall_truck(load("freight-it-smart.png"))
    base, taken = split(
        a,
        {"freight-ship": (300, 700), "freight-truck": (680, 720), "freight-plane": (1000, 760)},
    )
    # The ring in the middle and the dotted globe standing in it, swapped for
    # a projector for the page's own globe
    lab, _ = label(base[..., 3] > 40, 4)
    ring = lab == lab[500, 900]
    base, blocked = swap_hub(base, dilate(ring, 4) & ((lab == 0) | ring))
    save_png(base, "freight-base.png")
    save_webp(white(255 - blocked), "freight-cover.webp")
    whole = base.copy()  # with the vehicles back in their places
    whole[taken] = a[taken]
    save_silhouette(whole, "freight-silhouette.webp")
    R, G, B, A = channels(base)
    teal = (A > 80) & (G > 150) & (R < 120) & (G - R > 80) & ~dilate(taken, 2)
    save_lines(teal, base, "freight-lines.webp")

    # Returns / Fulfillment: the cog in the middle swapped for a circuit
    # board, then the thin circuit traces, without the stations and the board
    # but with the board's own traces. The two pictures have the same traces
    # round the middle (a few pixels apart), and only Fulfillment draws them
    # in a colour that tells them from the cog, so it finds them for both.
    hubs = {"return": (743, 570), "fulfil": (731, 570)}  # middle of the diamonds
    real, keep = find_traces(load("fulfil-it-smart-no-globe.png"), hubs["fulfil"])
    # Fulfillment's truck and its phone are pictures of their own, for the
    # delivery (hero_delivery.py), and its artwork is left without them. That
    # is worked out before either picture: Returns has the station the phone
    # stands on too (hero_stations.py)
    ordered = load("fulfil-it-smart-no-globe.png")
    card = np.array(Image.open(os.path.join(CARDS, "fulfill-itsmart.png")).convert("RGBA"))
    delivery = take_delivery(
        swap_worker(ordered, card, phone=False), ordered, swap_worker(ordered, card)
    )
    for key, centre in hubs.items():
        print(key)
        shift = centre[0] - hubs["fulfil"][0]
        art = load(f"{key}-it-smart-no-globe.png")
        station = np.zeros(art.shape[:2], bool)
        parts = {}
        if key == "return":
            # Its stations are changed round, Fulfillment's warehouse and
            # its man at his phone take the places of two of them, and its
            # truck goes: the phone is a picture of its own here too, and so
            # are the van (Fulfillment's truck) and the parcel it throws
            moving = delivery[1]
            art, station, parts = arrange(
                art, ordered, delivery[0], moving["hand"], moving["truck"][0], card
            )
            parts["parcel"] = moving["parcel"]
        if key == "fulfil":
            bare, parts = delivery
            art, station = swap_desk(bare)
            art, yard = swap_yard(art, card)
            station |= yard
        a, board = swap_cog(
            art,
            centre,
            np.roll(real, shift, 1),
            np.roll(keep, shift, 1),
        )
        save_png(a, f"{key}-base.png")
        whole = Image.fromarray(a)
        for name, (part, (x, y)) in parts.items():
            save_png(part, f"{key}-{name}.png")
            print(f"  {name}: x {x}, y {y}, w {part.shape[1]}, h {part.shape[0]}")
            if name in ("phone-order", "phone-booked", "trolley", "man"):  # always there: the gloss is for them too
                whole.alpha_composite(Image.fromarray(part), (x, y))
        save_silhouette(np.array(whole), f"{key}-silhouette.webp")
        solid = a[..., 3] > 40
        opened = dilate(erode(solid, 4), 4)
        lab, sizes = label(opened, 2)
        big = np.isin(lab, [k for k, v in sizes.items() if v > 3000])
        thin = solid & ~dilate(big, 3) & ~dilate(station, 2)
        save_lines(thin | (board > 128), a, f"{key}-lines.webp")


if __name__ == "__main__":
    main()
