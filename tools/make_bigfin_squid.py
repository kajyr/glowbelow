"""Bigfin squid (Magnapinna), the abyss's gentle floating lamp.

    python3 tools/make_bigfin_squid.py

Writes models/bigfin-squid.glb and artwork/bigfin-squid-model-preview.svg.

Built facing the camera (-Y), origin in the middle of the body. World units:
the body is about 2 tall, the arms reach 7 below it. The ten arms go out,
bend at an elbow and hang straight down, in five pairs (one in front, one
behind), so the game has few parts to move.

Parts: `body` (with the smile), `eye-l`, `eye-r` (pivoted at their base, to
blink), `fin-l`, `fin-r` (pivoted at the body), `arm-1` … `arm-5` (shoulder
to elbow, pivoted at the shoulder) and `hang-1` … `hang-5` (elbow down, with
the little lights, pivoted at the elbow; the game hangs each on its arm).
"""

import math

from lowpoly import Model, add_eye, add_smile, circle, face_out, flat, gem, lathe, ridge, write_glb, write_preview

BODY = ("#F2B8D8", "#D992C0", "#A86C9C")
FIN = ("#D9B8F5", "#B892E0", "#8C6AB8")
ARM = ("#E8B4DC", "#C48CBE", "#94648F")
EYE = ("#FFFFFF", "#F6ECF8", "#E4D6EA")
PUPIL = ("#3A2452", "#2A183E", "#2A183E")
SHINE = flat("#FFFFFF")
SMILE = flat("#7A3A66")
CHEEK = flat("#F58AB8")
LIGHT = ("#F3E2FF", "#D9B8FF", "#D9B8FF")

# Elbow of each pair: how far out, and how high.
ELBOWS = [(-2.3, -0.35), (-1.25, -0.6), (0.0, -1.3), (1.25, -0.6), (2.3, -0.35)]
HANG = [6.2, 6.8, 6.0, 6.6, 6.4]


def build():
    model = Model("bigfin-squid")
    rings = [[(0.0, 0.0, 1.15)], circle(9, 0.36, 1.0), circle(9, 0.66, 0.62), circle(9, 0.8, 0.12), circle(9, 0.72, -0.35), circle(9, 0.42, -0.72), [(0.0, 0.0, -0.8)]]
    model.add(*lathe(rings), BODY, part="body")
    add_smile(model, -0.77, -0.3, 0.17, SMILE, thickness=0.05, part="body")
    for side in (-1, 1):
        model.add(*gem((side * 0.48, -0.6, -0.24), 0.08), CHEEK, part="body")
        add_eye(model, (side * 0.33, -0.66, 0.1), (side * 0.22, -1.0, 0.05), side, 0.27, EYE, PUPIL, SHINE, pupil_size=0.6, part="eye-l" if side < 0 else "eye-r")

    # Two wing-like fins, wider than the body is tall.
    for side in (-1, 1):
        name = "fin-l" if side < 0 else "fin-r"
        root_top, root_low = (side * 0.45, 0.1, 0.95), (side * 0.72, 0.1, 0.3)
        outline = [root_top, (side * 1.15, 0.1, 1.55), (side * 1.95, 0.12, 1.4), (side * 2.15, 0.14, 0.85), (side * 1.55, 0.12, 0.4), root_low]
        middle = (side * 1.2, -0.08, 0.9)
        back = (side * 1.2, 0.26, 0.9)
        n = len(outline)
        verts = outline + [middle, back]
        faces = [(i, (i + 1) % n, n) for i in range(n)] + [(i, (i + 1) % n, n + 1) for i in range(n)]
        model.add(*face_out(verts, faces, (side * 1.2, 0.1, 0.9)), FIN, part=name)
        model.pivot(name, (side * 0.6, 0.1, 0.65))

    for k, ((ex, ez), hang) in enumerate(zip(ELBOWS, HANG), start=1):
        shoulder = (ex * 0.14, 0.0, -0.66)
        model.pivot(f"arm-{k}", shoulder)
        model.pivot(f"hang-{k}", (ex, 0.0, ez))
        for side in (-1, 1):
            y = side * 0.3
            nudge = side * 0.16
            elbow = (ex + nudge, y, ez)
            up = (ex * 0.6 + nudge, y * 0.8, ez + (0.22 if ex else -0.0))
            path = [(shoulder[0] + nudge * 0.5, y * 0.5, shoulder[2]), up, elbow] if ex else [(nudge * 0.5, y * 0.5, shoulder[2]), elbow]
            parts, _ = ridge(path, (0.0, 1.0, 0.0), (0.07, 0.055, 0.045)[: len(path)], tip_length=0.02)
            for v, f in parts:
                model.add(v, f, ARM, part=f"arm-{k}")
            length = hang - (0.7 if side > 0 else 0.0)
            down = [elbow, (elbow[0] + 0.05, y, ez - length * 0.5), (elbow[0], y, ez - length)]
            parts, tip = ridge(down, (0.0, 1.0, 0.0), (0.045, 0.034, 0.022), tip_length=0.1)
            for v, f in parts:
                model.add(v, f, ARM, part=f"hang-{k}")
            for at, size in ((down[1], 0.06), (tip, 0.085)):
                model.add(*gem(at, size), LIGHT, glow=True, part=f"hang-{k}")
    return model


if __name__ == "__main__":
    squid = build()
    squid.check()
    write_glb(squid, glow_color=LIGHT[1])
    write_preview(squid, scale=26, lift=-2.7)
