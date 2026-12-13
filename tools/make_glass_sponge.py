"""Glass sponge for the abyss garden: a pale vase that lights up from inside.

    python3 tools/make_glass_sponge.py

Writes models/glass-sponge.glb with the same parts as the glow plant, so the
game lights it the same way:
- stem: the root and the vase itself, pivot at the base
- bud: a dark lid over the opening, pivot at the rim (shown while unlit)
- petals: the glowing heart, windows and rim, pivot at the rim (shown once lit)
About 1.4 world units tall.
"""

import math

from lowpoly import Model, add, circle, face_out, gem, lathe, write_glb

GLASS = ("#9FC6D8", "#7CA6BE", "#587F98")
ROOT_TONE = ("#6A7C94", "#52627A", "#3C485C")
DARK = ("#33465E", "#27374C", "#1C293A")
GLOW = ("#D6FFF2", "#8CF5DC", "#8CF5DC")
SIDES = 8
# (radius, height) from the rim down.
VASE = [(0.42, 1.25), (0.35, 1.08), (0.4, 0.75), (0.3, 0.38), (0.16, 0.12)]
TOP = (0.0, 0.0, 1.2)


def build():
    model = Model("glass-sponge")
    rings = [circle(SIDES, r, z, 0.2) for r, z in VASE] + [[(0.0, 0.0, 0.0)]]
    model.add(*lathe(rings), GLASS, part="stem")
    # The inside of the rim, so the vase reads as hollow.
    inner = [circle(SIDES, 0.42, 1.25, 0.2), circle(SIDES, 0.28, 1.12, 0.2)]
    v, f = lathe(inner)
    model.add(v, [tuple(reversed(x)) for x in f], GLASS, part="stem")
    for k in range(4):
        a = 2 * math.pi * k / 4 + 0.5
        foot = (0.28 * math.cos(a), 0.28 * math.sin(a), -0.08)
        base = circle(3, 0.06, 0.16, a)
        verts = list(base) + [foot]
        model.add(*face_out(verts, [(0, 1, 3), (1, 2, 3), (2, 0, 3)], (0.1 * math.cos(a), 0.1 * math.sin(a), 0.06)), ROOT_TONE, part="stem")
    model.pivot("stem", (0.0, 0.0, 0.0))

    lid = [[(0.0, 0.0, 1.19)], circle(SIDES, 0.3, 1.13, 0.2)]
    model.add(*lathe(lid), DARK, part="bud")
    model.pivot("bud", TOP)

    # Lit: a heart in the opening, a ring of beads on the rim, windows down the side.
    model.add(*gem((0.0, 0.0, 1.16), 0.2), GLOW, glow=True, part="petals")
    for k in range(SIDES):
        a = 0.2 + 2 * math.pi * k / SIDES
        model.add(*gem((0.43 * math.cos(a), 0.43 * math.sin(a), 1.26), 0.05), GLOW, glow=True, part="petals")
        if k % 2 == 0:
            for r, z in ((0.385, 0.9), (0.365, 0.58)):
                b = a + math.pi / SIDES * (1 if z > 0.7 else 3)
                model.add(*gem((r * math.cos(b), r * math.sin(b), z), 0.055), GLOW, glow=True, part="petals")
    model.pivot("petals", TOP)
    return model


if __name__ == "__main__":
    sponge = build()
    sponge.check()
    write_glb(sponge, glow_color=GLOW[1])
