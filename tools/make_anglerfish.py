"""Anglerfish: a plump, shy, smiling fish holding a little lamp.

    python3 tools/make_anglerfish.py

Writes models/anglerfish.glb and artwork/anglerfish-model-preview.svg.
Built facing the camera (-Y), about 1.6 world units across. No teeth.
Parts: `body`, `eye-l`, `eye-r`, `fin-l`, `fin-r`, `tail` (each pivoted where
it joins) and `lamp` (the rod and the glowing lamp, pivoted at the forehead).
"""

from lowpoly import Model, add_eye, add_smile, circle, face_out, flat, gem, lathe, pyramid, ridge, write_glb, write_preview

BODY = ("#9A7BC0", "#7A5EA2", "#57417A")
BELLY = flat("#B79AD4")
FIN = ("#C89AD8", "#A678BC", "#7C568E")
EYE = ("#FFFFFF", "#F4EEF8", "#E2D8EA")
PUPIL = ("#2E1F45", "#21152F", "#21152F")
SHINE = flat("#FFFFFF")
SMILE = flat("#3D2654")
CHEEK = flat("#E88AB0")
LAMP = ("#FFF0B8", "#FFC862", "#FFC862")


def build():
    model = Model("anglerfish")
    # A ball, a little wider than tall.
    rings = [[(0.0, 0.0, 0.66)], circle(9, 0.42, 0.54), circle(9, 0.68, 0.2), circle(9, 0.7, -0.15), circle(9, 0.45, -0.5), [(0.0, 0.0, -0.6)]]
    v, f = lathe(rings)
    model.add([(x * 1.08, y * 0.95, z) for x, y, z in v], f, BODY, part="body")
    add_smile(model, -0.69, -0.24, 0.3, SMILE, thickness=0.06, part="body")
    for side in (-1, 1):
        model.add(*gem((side * 0.47, -0.55, -0.14), 0.085), CHEEK, part="body")
        add_eye(model, (side * 0.29, -0.6, 0.13), (side * 0.2, -1.0, 0.12), side, 0.2, EYE, PUPIL, SHINE, pupil_size=0.62, part="eye-l" if side < 0 else "eye-r")
        root = (side * 0.7, 0.0, -0.1)
        outline = [(side * 0.68, 0.02, 0.08), (side * 1.12, 0.06, 0.22), (side * 1.18, 0.06, -0.12), (side * 0.98, 0.04, -0.34), (side * 0.66, 0.02, -0.26)]
        verts = outline + [(side * 0.92, -0.06, -0.04), (side * 0.92, 0.12, -0.04)]
        n = len(outline)
        faces = [(i, (i + 1) % n, n) for i in range(n)] + [(i, (i + 1) % n, n + 1) for i in range(n)]
        name = "fin-l" if side < 0 else "fin-r"
        model.add(*face_out(verts, faces, (side * 0.92, 0.03, -0.04)), FIN, part=name)
        model.pivot(name, root)
    # Tail, behind; it peeks out as the fish turns.
    base = [(-0.08, 0.6, -0.12), (0.08, 0.6, -0.12), (0.08, 0.6, 0.14), (-0.08, 0.6, 0.14)]
    for tip in ((0.0, 1.15, 0.42), (0.0, 1.15, -0.34)):
        model.add(*pyramid(base, tip), FIN, part="tail")
    model.pivot("tail", (0.0, 0.6, 0.0))

    path = [(0.0, -0.25, 0.58), (0.04, -0.4, 0.98), (0.12, -0.72, 1.2), (0.16, -1.0, 1.08)]
    parts, tip = ridge(path, (1.0, 0.0, 0.0), (0.05, 0.04, 0.032, 0.026), tip_length=0.03)
    for v, f in parts:
        model.add(v, f, FIN, part="lamp")
    model.add(*gem((tip[0], tip[1], tip[2] - 0.1), 0.13), LAMP, glow=True, part="lamp")
    model.pivot("lamp", path[0])
    return model


if __name__ == "__main__":
    fish = build()
    fish.check()
    write_glb(fish, glow_color=LAMP[1])
    write_preview(fish, scale=90, lift=-0.1)
