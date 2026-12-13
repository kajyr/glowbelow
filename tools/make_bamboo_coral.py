"""Bamboo coral: branching scenery for the abyss, pale joints and dark knots.

    python3 tools/make_bamboo_coral.py

Writes models/bamboo-coral.glb. About 2 world units tall, never solid.
"""

import math

from lowpoly import Model, add, gem, mul, ridge, unit, write_glb

JOINT = ("#B9AFC9", "#9389A8", "#6C6383")
KNOT = ("#5B4A6E", "#463857", "#322840")


def branch(model, start, angle, length, size, depth):
    """One jointed branch; knots where it bends, smaller branches off the knots."""
    at = start
    for joint in range(3 if depth else 4):
        angle += 0.14 * (-1) ** joint
        step = length * (0.9 ** joint)
        end = add(at, mul(unit((math.sin(angle), 0.1 * (-1) ** (joint + depth), math.cos(angle))), step))
        parts, _ = ridge([at, end], (0.0, 1.0, 0.0), (size, size * 0.8), tip_length=0.01)
        for v, f in parts:
            model.add(v, f, JOINT)
        model.add(*gem(end, size * 1.35), KNOT)
        if depth < 1 and joint in (0, 1, 2):
            branch(model, end, angle + (0.75 if joint % 2 else -0.75), length * 0.5, size * 0.65, depth + 1)
        at = end


def build():
    model = Model("bamboo-coral")
    branch(model, (0.0, 0.0, -0.1), 0.05, 0.58, 0.075, 0)
    return model


if __name__ == "__main__":
    coral = build()
    coral.check()
    write_glb(coral)
