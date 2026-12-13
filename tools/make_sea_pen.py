"""Sea pen for the abyss garden: a feather-shaped coral that stands in the mud.

    python3 tools/make_sea_pen.py

Writes models/sea-pen.glb with the same parts as the glow plant, so the game
lights it the same way:
- stem: a soft stalk, pivot at the base
- bud: the folded feather, pivot at the stem top (shown while unlit)
- petals: the open feather with a glowing tip on every plume, pivot at the
  stem top (shown once lit)
About 1.7 world units tall when open.
"""

import math

from lowpoly import Model, add, gem, ridge, unit, write_glb

STEM = ("#8A5A7E", "#6E4566", "#51324C")
FOLDED = ("#7E5A94", "#65477A", "#4B345C")
FEATHER = ("#E59ACB", "#C878AE", "#A45A8E")
GLOW = ("#FFC2E8", "#FF9AD6", "#FF9AD6")
TOP = (0.04, 0.0, 0.5)


def spine(t):
    """The feather's middle, leaning a little."""
    return add(TOP, (0.12 * math.sin(t * 2.2), 0.0, 1.1 * t))


def build():
    model = Model("sea-pen")
    parts, _ = ridge([(0.0, 0.0, -0.1), (-0.03, 0.0, 0.2), TOP], (1.0, 0.0, 0.0), (0.1, 0.08, 0.07), tip_length=0.02)
    for v, f in parts:
        model.add(v, f, STEM, part="stem")
    model.pivot("stem", (0.0, 0.0, 0.0))

    # Folded: one slim spindle.
    parts, _ = ridge([TOP, add(TOP, (0.03, 0.0, 0.3)), add(TOP, (0.06, 0.0, 0.62))], (1.0, 0.0, 0.0), (0.07, 0.13, 0.06), tip_length=0.14)
    for v, f in parts:
        model.add(v, f, FOLDED, part="bud")
    model.pivot("bud", TOP)

    # Open: a spine with plumes on both sides, longest in the middle.
    parts, tip = ridge([spine(t) for t in (0.0, 0.33, 0.66, 0.95)], (1.0, 0.0, 0.0), (0.07, 0.06, 0.05, 0.03), tip_length=0.06)
    for v, f in parts:
        model.add(v, f, FEATHER, part="petals")
    model.add(*gem(tip, 0.06), GLOW, glow=True, part="petals")
    for k in range(5):
        t = 0.12 + 0.18 * k
        length = 0.5 * math.sin(math.pi * (0.22 + 0.7 * t))
        for side in (-1, 1):
            out = unit((side, -0.15, 0.55))
            a = spine(t)
            b = add(a, tuple(length * 0.55 * c for c in out))
            c = add(a, (side * length * 0.95, -0.12, length * 0.72))
            parts, tip = ridge([a, b, c], (0.0, 0.5, 0.86), (0.035, 0.07, 0.04), tip_length=0.04)
            for v, f in parts:
                model.add(v, f, FEATHER, part="petals")
            model.add(*gem(tip, 0.05), GLOW, glow=True, part="petals")
    model.pivot("petals", TOP)
    return model


if __name__ == "__main__":
    pen = build()
    pen.check()
    write_glb(pen, glow_color=GLOW[1])
