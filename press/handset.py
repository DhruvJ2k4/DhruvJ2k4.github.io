import bpy, math, os, sys
from math import cos, sin, pi, sqrt
from mathutils import Vector, Matrix, Euler

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def material(label, color, rough=0.29, metal=0, coat=0.3):
    m = bpy.data.materials.new(label)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = 0.16
    return m


case = material("Poppy", (1, 0.045, 0.005), 0.23, 0.08, 0.42)
rim = material("Lip", (1, 0.086, 0.009), 0.24, 0.1)
ring = material("Rubber", (0.17, 0.011, 0.003), 0.3)
dark = material("holes", (0.014, 0.002, 0.001), 0.6, 0, 0)
cord = material("spiral", (0.7, 0.027, 0.003), 0.24, 0.15)
ivory = material("Silk screen", (1, 0.79, 0.45), 0.32)


def mesh(name, verts, faces, mat, parent=None):
    m = bpy.data.meshes.new(name)
    m.from_pydata(verts, [], faces)
    m.update()
    obj = bpy.data.objects.new(name, m)
    scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    for f in m.polygons:
        f.use_smooth = True
    obj.parent = parent
    return obj


def group(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    x = bpy.data.objects.new(name, None)
    scene.collection.objects.link(x)
    x.parent = parent
    x.location = loc
    x.rotation_euler = rot
    return x


root = group("classic receiver", (0.21, 0.27, 0), (-0.86, -0.14, 0.67))
# Form the shoulders and neck as one piece.
sections = [
    (0, 0.35, -0.55, -0.07),
    (0.34, 0.35, -0.55, -0.07),
    (1.2, 0.356, -0.46, 0.02),
    (1.55, 0.373, -0.29, 0.2),
    (1.68, 0.4, -0.27, 0.26),
    (1.89, 0.535, -0.244, 0.453),
    (2.1, 0.701, -0.18, 0.642),
    (2.32, 0.785, -0.104, 0.672),
    (2.55, 0.777, 0.005, 0.715),
    (2.75, 0.712, 0.094, 0.79),
    (2.965, 0.548, 0.243, 0.821),
    (3.10, 0.36, 0.37, 0.84),
    (3.15, 0.267, 0.46, 0.82),
    (3.195, 0.115, 0.57, 0.78),
    (3.206, 0.043, 0.64, 0.74),
]
sections = [(-a, *r) for a, *r in reversed(sections[1:])] + sections
N = 64


def sp(x, k):
    return math.copysign(abs(x) ** k, x)


vs = []
for x, w, b, t in sections:
    for i in range(N):
        a = i / N * 2 * pi
        k = 0.44 + 0.42 * min(1, max(0, (abs(x) - 1.52) / 0.92))
        y = w * sp(cos(a), k)
        z = (b + t) / 2 + sp(sin(a), k) * (t - b) / 2
        vs.append((x, y, z))


def faces(r, n=N, end=True):
    fs = [
        (j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)
        for j in range(r - 1)
        for i in range(n)
    ]
    if end:
        fs += [tuple(reversed(range(n))), tuple(range((r - 1) * n, r * n))]
    return fs


body = mesh("Body", vs, faces(len(sections)), case, root)
mod = body.modifiers.new("Continuous casing", "SUBSURF")
mod.levels = 2
mod.render_levels = 2


def revol(name, profile, m, parent, n=100, xx=0, yy=0):
    v = [
        (r * cos(i / n * 2 * pi) + xx, r * sin(i / n * 2 * pi) + yy, z)
        for z, r in profile
        for i in range(n)
    ]
    item = mesh(name, v, faces(len(profile), n), m, parent)
    item.data.polygons[-1].use_smooth = False
    item.data.polygons[-2].use_smooth = False
    return item


def torus(name, parent, r, t, z, m):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=r,
        minor_radius=t,
        major_segments=112,
        minor_segments=12,
        location=(0, 0, z),
    )
    o = bpy.context.object
    o.name = name
    o.parent = parent
    o.data.materials.append(m)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


for sign in (-1, 1):
    ear = group("Cup", (sign * 2.389, 0, 0.57), (0, -sign * 0.355, 0), root)
    revol(
        "Cup",
        [
            (-0.39, 0.595),
            (-0.32, 0.686),
            (-0.25, 0.737),
            (-0.185, 0.777),
            (-0.10, 0.799),
            (-0.04, 0.803),
            (0.072, 0.807),
            (0.092, 0.79),
        ],
        case,
        ear,
    )
    revol("Thread", [(0.071, 0.783), (0.129, 0.794)], ring, ear)
    revol(
        "Cap",
        [
            (0.105, 0.795),
            (0.121, 0.837),
            (0.142, 0.848),
            (0.172, 0.85),
            (0.38, 0.852),
            (0.419, 0.848),
            (0.45, 0.827),
            (0.472, 0.793),
            (0.479, 0.73),
            (0.477, 0.69),
            (0.467, 0.68),
            (0.451, 0.66),
            (0.417, 0.61),
            (0.395, 0.52),
            (0.393, 0.41),
            (0.393, 0.20),
            (0.393, 0.03),
        ],
        rim,
        ear,
    )
    torus("Trim", ear, 0.85, 0.008, 0.214, case)
    torus("Trim", ear, 0.85, 0.008, 0.255, case)
    torus("Trim", ear, 0.85, 0.008, 0.296, case)
    torus("Lippe", ear, 0.711, 0.012, 0.48, case)
    for r, count, size in [
        (0, 1, 0.043),
        (0.145, 7, 0.042),
        (0.272, 13, 0.042),
        (0.406, 19, 0.042),
        (0.53, 24, 0.039),
    ]:
        if r > 0.43 and sign < 0:
            continue
        for j in range(count):
            x = r * cos(2 * pi * j / count)
            y = r * sin(2 * pi * j / count)
            z = 0.394 + (0.007 if r > 0.45 else 0)
            revol(
                "drill bevel",
                [
                    (z - 0.006, size * 1.17),
                    (z + 0.004, size * 1.13),
                    (z + 0.009, size * 0.96),
                    (z + 0.012, size * 0.84),
                ],
                ring,
                ear,
                16,
                x,
                y,
            )
            revol(
                "port",
                [(z + 0.012, size * 0.86), (z + 0.014, size * 0.85)],
                dark,
                ear,
                16,
                x,
                y,
            )
# Collar for the spiral cord.
boot = group("Plug", (-2.88, 0, 0.375), (0.0, -2.02, 0), root)
revol("Jack", [(-0.1, 0.172), (0.32, 0.156), (0.6, 0.11)], cord, boot, 48)
for j in range(7):
    torus("ring", boot, 0.17 - 0.008 * j, 0.025, 0.24 + 0.055 * j, cord)
bpy.context.view_layer.update()
pt = boot.matrix_world @ Vector((0, 0, 0.58))


def curve(name, points, r, m, parent=None):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.resolution_u = 3
    data.bevel_depth = r
    data.bevel_resolution = 4
    line = data.splines.new("POLY")
    line.points.add(len(points) - 1)
    for p, v in zip(line.points, points):
        p.co = (*v, 1)
    o = bpy.data.objects.new(name, data)
    scene.collection.objects.link(o)
    data.materials.append(m)
    o.parent = parent
    return o


pts = []


def path(t):
    return pt + Vector(
        (
            -0.46 * sin(t * 1.32) + t * t * 1.08,
            -1.14 * t - 0.28 * sin(t * 2.9),
            0.45 * sin(0.65 * t),
        )
    )


for i in range(2200):
    t = i / 1000
    tangent = (path(t + 0.001) - path(t)).normalized()
    cross = tangent.cross(Vector((0, 0, 1))).normalized()
    phase = 2 * pi * (7.8 * t + 6.4 * t * t)
    width = 0.155 * min(1, max(0, (t - 0.20) * 6))
    pts.append(path(t) + width * (cross * cos(phase) + Vector((0, 0, sin(phase)))))
curve("Coil", pts, 0.042, cord)
# Raised trim demarcates the two halves of the injection-moulded shell.
for side in [-1, 1]:
    curve(
        "Seam",
        [
            (x, side * (w - 0.002), b * 0.55 + t * 0.45)
            for x, w, b, t in sections
            if abs(x) < 1.65
        ],
        0.009,
        cord,
        root,
    )


def light(loc, power, color, size=4, sy=0):
    data = bpy.data.lights.new("Softbox", "AREA")
    data.energy = power
    data.color = color
    data.shape = "RECTANGLE" if sy else "DISK"
    data.size = size
    if sy:
        data.size_y = sy
    o = bpy.data.objects.new("box", data)
    scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()


light((-4, 3, 6), 480, (1, 0.89, 0.79), 5, 1.4)
light((4, 3, -4), 910, (1, 0.68, 0.48), 3, 5)
light((5, -5, 4), 220, (0.74, 0.8, 1), 5, 1)
light((-5, -2, -3), 345, (0.67, 0.65, 1), 4, 2)
scene.world = bpy.data.worlds.new("studio")
scene.world.color = (0.18, 0.19, 0.32)
camera = bpy.data.cameras.new("Camera")
o = bpy.data.objects.new("Camera", camera)
scene.collection.objects.link(o)
o.location = (0, 0, 12)
camera.type = "ORTHO"
camera.ortho_scale = 7.3
scene.camera = o
scene.render.engine = "CYCLES"
scene.cycles.samples = int(os.getenv("SAMPLES", "6"))
scene.cycles.use_denoising = False
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = int(os.getenv("SZ", "780"))
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - High Contrast"
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = os.getcwd() + "/receiver.png"
bpy.ops.render.render(write_still=True)
