"""Gulper eel: a long soft ribbon with a head that puffs up like a balloon.

    python3 tools/make_gulper_eel.py

Writes models/gulper-eel.glb and artwork/gulper-eel-model-preview.svg.
In profile facing +X; the head is at the origin, the tail trails to -X, about
3.6 world units long. Parts: `head` (with eyes and smile), `pouch` (the soft
throat, pivoted at the jaw: the game grows it into a balloon), `tail-1` …
`tail-4` (each pivoted where it joins the one before, to ripple), the last
with a small pink light.
"""

import math

from lowpoly import Model, add_eye, circle, flat, gem, lathe, ridge, write_glb, write_preview

BODY = ("#6E86C8", "#5268A8", "#394A7E")
POUCH = ("#9FB4EA", "#8096D0", "#5E72A8")
EYE = ("#FFFFFF", "#EEF2FA", "#D8E0F0")
PUPIL = ("#1E2A4C", "#162038", "#162038")
SHINE = flat("#FFFFFF")
SMILE = flat("#2A3660")
LIGHT = ("#FFD0EC", "#FF8CCB", "#FF8CCB")


def along(rings):
    """Lay a lathe built along +Z along +X."""
    v, f = lathe(rings)
    return [(z, y, -x) for x, y, z in v], f


def build():
    model = Model("gulper-eel")
    turn = math.pi / 8
    model.add(*along([[(0.0, 0.0, 0.62)], circle(8, 0.14, 0.52, turn), circle(8, 0.27, 0.25, turn), circle(8, 0.27, -0.1, turn), circle(8, 0.2, -0.4, turn), [(0.0, 0.0, -0.46)]]), BODY, part="head")
    for side in (-1, 1):
        add_eye(model, (0.3, side * 0.22, 0.12), (0.25, side * 1.0, 0.25), -1, 0.11, EYE, PUPIL, SHINE, pupil_size=0.62, part="head")
        pts = [(0.12, side * 0.275, -0.02), (0.26, side * 0.265, -0.08), (0.4, side * 0.215, -0.07), (0.5, side * 0.155, -0.02)]
        parts, _ = ridge(pts, (0.0, 1.0, 0.0), (0.012, 0.02, 0.02, 0.012), tip_length=0.01)
        for v, f in parts:
            model.add(v, f, SMILE, part="head")
    model.pivot("head", (0.0, 0.0, 0.0))

    # The pouch: a soft bag under the jaw, small until it puffs up.
    rings = [[(0.0, 0.0, 0.06)], circle(9, 0.2, 0.0), circle(9, 0.28, -0.14), circle(9, 0.2, -0.28), [(0.0, 0.0, -0.33)]]
    v, f = lathe(rings)
    model.add([(x * 1.35 + 0.05, y, z - 0.08) for x, y, z in v], f, POUCH, part="pouch")
    model.pivot("pouch", (0.05, 0.0, -0.08))

    joints = [(-0.36, 0.2), (-1.1, 0.16), (-1.9, 0.11), (-2.6, 0.065), (-3.2, 0.03)]
    for k in range(4):
        (xa, ra), (xb, rb) = joints[k], joints[k + 1]
        # Taller than thick, like a ribbon.
        v, f = along([[(0.0, 0.0, xa + ra * 0.5)], circle(6, ra, xa), circle(6, rb, xb), [(0.0, 0.0, xb - rb * 0.5)]])
        model.add([(x, y * 0.6, z * 1.1) for x, y, z in v], f, BODY, part=f"tail-{k + 1}")
        model.pivot(f"tail-{k + 1}", (xa, 0.0, 0.0))
    model.add(*gem((-3.25, 0.0, 0.0), 0.08), LIGHT, glow=True, part="tail-4")
    return model


if __name__ == "__main__":
    eel = build()
    eel.check()
    write_glb(eel, glow_color=LIGHT[1])
    write_preview(eel, scale=40, lift=0.0)
