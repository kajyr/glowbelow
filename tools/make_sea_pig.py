"""Sea pig: a chubby pink sea cucumber that plods along the abyss seabed.

    python3 tools/make_sea_pig.py

Writes models/sea-pig.glb and artwork/sea-pig-model-preview.svg.
In profile facing +X, standing on z = 0, about 1.5 world units long.
Parts: `body` (with face), `feelers-up` (the two long ones on its back,
pivoted there), `feelers` (round the mouth), `legs-a`, `legs-b` (every other
leg, pivoted at the belly, to walk with).
"""

import math

from lowpoly import Model, add_eye, circle, flat, gem, lathe, ridge, write_glb, write_preview

BODY = ("#F7B6C4", "#E596A9", "#BC7088")
LEG = ("#F0A4B6", "#D6859B", "#AA6079")
FEELER = ("#FFD0DA", "#F0ACBC", "#C88296")
EYE = ("#FFFFFF", "#FAF0F2", "#EADCE0")
PUPIL = ("#4A2434", "#361826", "#361826")
SHINE = flat("#FFFFFF")
SMILE = flat("#A04A66")


def build():
    model = Model("sea-pig")
    # A fat sausage along X: (radius, x).
    prof = [(0.2, 0.72), (0.33, 0.52), (0.39, 0.15), (0.38, -0.25), (0.28, -0.58)]
    rings = [[(0.0, 0.0, 0.8)]] + [circle(8, r, x, math.pi / 8) for r, x in prof] + [[(0.0, 0.0, -0.74)]]
    v, f = lathe(rings)
    model.add([(z, y, -x * 0.92 + 0.6) for x, y, z in v], f, BODY, part="body")
    for side in (-1, 1):
        add_eye(model, (0.56, side * 0.24, 0.74), (0.45, side * 1.0, 0.3), -1, 0.1, EYE, PUPIL, SHINE, pupil_size=0.62, part="body")
        # A little curved smile on each cheek.
        pts = [(0.5, side * 0.315, 0.55), (0.57, side * 0.295, 0.515), (0.65, side * 0.25, 0.53), (0.7, side * 0.21, 0.57)]
        parts, _ = ridge(pts, (0.0, 1.0, 0.0), (0.012, 0.018, 0.018, 0.012), tip_length=0.01)
        for pv, pf in parts:
            model.add(pv, pf, SMILE, part="body")
        # Long feelers on the back.
        for x, lean in ((0.3, 0.3), (-0.32, -0.25)):
            parts, tip = ridge([(x, side * 0.14, 0.9), (x + lean * 0.5, side * 0.2, 1.15), (x + lean, side * 0.22, 1.36)], (0.0, 1.0, 0.0), (0.05, 0.035, 0.025), tip_length=0.05)
            for pv, pf in parts:
                model.add(pv, pf, FEELER, part="feelers-up")
            model.add(*gem(tip, 0.045), FEELER, part="feelers-up")
        for k in range(2):
            parts, _ = ridge([(0.72, side * (0.06 + 0.08 * k), 0.5), (0.86, side * (0.09 + 0.1 * k), 0.4 - 0.06 * k)], (0.0, 1.0, 0.0), (0.04, 0.05), tip_length=0.05)
            for pv, pf in parts:
                model.add(pv, pf, FEELER, part="feelers")
        for k, x in enumerate((0.45, 0.17, -0.11, -0.39)):
            parts, _ = ridge([(x, side * 0.2, 0.36), (x + 0.02, side * 0.27, 0.16), (x + 0.03, side * 0.28, 0.06)], (0.0, 1.0, 0.0), (0.085, 0.07, 0.075), tip_length=0.05)
            for pv, pf in parts:
                model.add(pv, pf, LEG, part="legs-a" if (k + (side > 0)) % 2 else "legs-b")
    model.pivot("body", (0.0, 0.0, 0.0))
    model.pivot("feelers-up", (0.0, 0.0, 0.9))
    model.pivot("feelers", (0.72, 0.0, 0.5))
    for name in ("legs-a", "legs-b"):
        model.pivot(name, (0.0, 0.0, 0.36))
    return model


if __name__ == "__main__":
    pig = build()
    pig.check()
    write_glb(pig)
    write_preview(pig, scale=100, lift=0.7)
