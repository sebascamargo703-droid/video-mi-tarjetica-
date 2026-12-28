"""Escena 3D del post de NØMAAD (Blender 4.5, Cycles): una pared de baldosa verde con la frase hecha en neón y el
celular servido en un plato.   uso: python escena.py salida.png [escala] [muestras]      (pip install bpy==4.5.18)"""
import math, os, random, sys
import bpy
import bmesh  # va después de bpy
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.abspath(sys.argv[1])
ESCALA = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
MUESTRAS = int(sys.argv[3]) if len(sys.argv) > 3 else 300
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ── cámara nivelada con descentrado: la pared queda sin deformar y todo se ubica en píxeles del post ──
ANCHO, ALTO, F = 1080, 1350, 2090.0       # F = distancia focal en píxeles
OJO, HOR, PARED = 0.241, 424.0, 1.5       # altura de la cámara, línea del horizonte (px) y distancia a la pared (m)
cam = bpy.data.cameras.new("cam")
cam.sensor_fit = "VERTICAL"
cam.sensor_height = 36
cam.lens = 36 * F / ALTO
cam.shift_y = -(ALTO / 2 - HOR) / ALTO
co = bpy.data.objects.new("cam", cam)
co.location = (0, 0, OJO)
co.rotation_euler = (math.pi / 2, 0, 0)
sc.collection.objects.link(co)
sc.camera = co
cam.dof.use_dof = True
cam.dof.focus_distance = 0.66
cam.dof.aperture_fstop = 22


def pared(px, py, d=PARED):
    """Píxel del post → punto (x, z) sobre un plano a distancia d."""
    return (px - ANCHO / 2) * d / F, OJO + (HOR - py) * d / F


# ── materiales ──
def mat(nombre, color, rough=0.5, metal=0.0, coat=0.0, emis=None, fuerza=0.0, trans=0.0, ior=1.5):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Transmission Weight"].default_value = trans
    b.inputs["IOR"].default_value = ior
    if emis:
        b.inputs["Emission Color"].default_value = (*emis, 1)
        b.inputs["Emission Strength"].default_value = fuerza
    return m


def hexa(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def nuevo(malla, nombre, m=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new(nombre, malla)
    o.location, o.rotation_euler = loc, rot
    if m:
        o.data.materials.append(m)
    sc.collection.objects.link(o)
    return o


def caja(nombre, tam, m, loc=(0, 0, 0), rot=(0, 0, 0), r=0.0, seg=4):
    x, y, z = (v / 2 for v in tam)
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    o = nuevo(me, nombre, m, loc, rot)
    if r:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = r, seg, "NONE"
        for p in me.polygons:
            p.use_smooth = True
        o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o


def torno(nombre, perfil, m, loc=(0, 0, 0), rot=(0, 0, 0), n=160):
    """Sólido de revolución a partir de un perfil (radio, altura)."""
    v, f = [], []
    k = len(perfil)
    for i in range(n):
        a = 2 * math.pi * i / n
        v += [(r * math.cos(a), r * math.sin(a), z) for r, z in perfil]
    for i in range(n):
        for j in range(k - 1):
            a, b = i * k + j, ((i + 1) % n) * k + j
            f.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(v, [], f)
    for p in me.polygons:
        p.use_smooth = True
    me.validate()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = nuevo(me, nombre, m, loc, rot)
    return o


# ── pared de baldosa verde de la marca, vidriada ──
base = hexa("#0E5244")
junta = mat("junta", hexa("#0A2E27"), 0.9)
caja("fondo", (3.2, 0.02, 2.4), junta, (0, PARED + 0.016, 0.4))
tonos = []
for i in range(7):
    k = 0.95 + 0.13 * i
    m = mat(f"baldosa{i}", tuple(min(1, c * k) for c in base), 0.16 + 0.03 * (i % 3), 0, 0.6)
    nt = m.node_tree
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 26
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = 0.16
    b.inputs["Distance"].default_value = 0.004
    g = nt.nodes.new("ShaderNodeNewGeometry")
    nt.links.new(g.outputs["Position"], n.inputs["Vector"])
    nt.links.new(n.outputs["Fac"], b.inputs["Height"])
    nt.links.new(b.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Normal"])
    nt.links.new(b.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Coat Normal"])
    tonos.append(m)
TW, TH, GAP = 0.052, 0.17, 0.0028
proto = [caja(f"p{i}", (TW - GAP, 0.012, TH - GAP), m, (0, 50, 0), r=0.0026, seg=3) for i, m in enumerate(tonos)]
for c in range(-16, 17):
    for f in range(-3, 7):
        p = random.choice(proto)
        o = p.copy()
        o.location = (c * TW, PARED + 0.004 + random.uniform(-0.0006, 0.0006), f * TH + 0.02)
        o.rotation_euler = (random.gauss(0, 0.007), 0, random.gauss(0, 0.007))
        sc.collection.objects.link(o)


# ── letreros ──
def letrero_imagen(archivo, px, py, ancho_px, fuerza):
    """Logo del cliente tal cual, encendido: el negro es transparente y la luz se suma a la pared."""
    img = bpy.data.images.load(os.path.join(AQUI, archivo))
    w = ancho_px * PARED / F
    h = w * img.size[1] / img.size[0]
    x, z = pared(px, py)
    me = bpy.data.meshes.new("logo")
    me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = c
    m = bpy.data.materials.new("logo")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = img
    t.extension = "CLIP"
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Strength"].default_value = fuerza
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    ad = nt.nodes.new("ShaderNodeAddShader")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(t.outputs["Color"], e.inputs["Color"])
    nt.links.new(e.outputs[0], ad.inputs[0])
    nt.links.new(tr.outputs[0], ad.inputs[1])
    nt.links.new(ad.outputs[0], out.inputs["Surface"])
    m.cycles.emission_sampling = "FRONT_BACK"
    nuevo(me, "logo", m, (x, PARED - 0.016, z))


def texto(cad, fuente, px_izq, py_base, px_alto, m, prof=0.006, d=PARED - 0.016, centro=False):
    cu = bpy.data.curves.new(cad, "FONT")
    cu.body = cad
    cu.font = bpy.data.fonts.load(os.path.join(AQUI, fuente))
    cu.size = px_alto * d / F
    cu.extrude = prof
    cu.bevel_depth = 0.0006
    cu.bevel_resolution = 2
    cu.align_x = "CENTER" if centro else "LEFT"
    x, z = pared(px_izq, py_base, d)
    o = bpy.data.objects.new(cad, cu)
    o.location, o.rotation_euler = (x, d, z), (math.pi / 2, 0, 0)
    cu.materials.append(m)
    sc.collection.objects.link(o)
    bpy.context.view_layer.update()
    return o


letrero_imagen("nomaad-neon.png", 540, 246, 610, 4.6)
crema = mat("neon-crema", (0.9, 0.85, 0.75), 0.4, emis=hexa("#FFF1D6"), fuerza=2.3)
menta = mat("neon-menta", (0.5, 0.9, 0.75), 0.4, emis=hexa("#45EBAA"), fuerza=2.4)
texto("ahora usa", "fraunces-600i.ttf", 540, 527, 108, crema, centro=True)

# logo de Mi Tarjetica: isotipo + nombre, centrados como conjunto
D = PARED - 0.016
ALTO_L, BASE_L = 136, 655
t = texto("Mi Tarjetica", "fraunces-700.ttf", 0, BASE_L, ALTO_L, menta)
ancho_t = t.dimensions.x * F / D
alto_m = ALTO_L * 0.62
ancho_m = alto_m * 860 / 487
sep = 30
izq = (ANCHO - (ancho_m + sep + ancho_t)) / 2
t.location.x = pared(izq + ancho_m + sep, 0, D)[0]
u = alto_m / 487 * D / F  # una unidad del SVG en metros
cx, cz = pared(izq + ancho_m / 2, BASE_L - ALTO_L * 0.335, D)
cu = bpy.data.curves.new("marco", "CURVE")
cu.dimensions = "2D"
cu.fill_mode = "BOTH"


def rect(rx, ry, r, n=20):
    pts = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((sx * (rx - r) + r * math.cos(a), sy * (ry - r) + r * math.sin(a)))
    return pts


for pts in (rect(430, 243.5, 171.5), rect(343, 156.5, 84.5)):
    s = cu.splines.new("POLY")
    s.points.add(len(pts) - 1)
    for p, (a, b) in zip(s.points, pts):
        p.co = (a * u, b * u, 0, 1)
    s.use_cyclic_u = True
for px_c, r in ((237, 58), (448, 79), (677, 95)):
    s = cu.splines.new("POLY")
    s.points.add(63)
    for i, p in enumerate(s.points):
        a = 2 * math.pi * i / 64
        p.co = ((px_c - 430 + r * math.cos(a)) * u, r * math.sin(a) * u, 0, 1)
    s.use_cyclic_u = True
cu.extrude = 0.006
cu.materials.append(menta)
o = bpy.data.objects.new("marco", cu)
o.location, o.rotation_euler = (cx, D, cz), (math.pi / 2, 0, 0)
sc.collection.objects.link(o)

# ── mesa oscura y pulida ──
mesa = mat("mesa", (0.018, 0.012, 0.009), 0.3, 0, 0.35)
nt = mesa.node_tree
co_ = nt.nodes.new("ShaderNodeTexCoord")
mp = nt.nodes.new("ShaderNodeMapping")
mp.inputs["Scale"].default_value = (2.2, 26, 1)
no = nt.nodes.new("ShaderNodeTexNoise")
no.inputs["Scale"].default_value = 3
no.inputs["Detail"].default_value = 8
no.inputs["Distortion"].default_value = 1.2
ra = nt.nodes.new("ShaderNodeValToRGB")
ra.color_ramp.elements[0].position, ra.color_ramp.elements[1].position = 0.35, 0.7
ra.color_ramp.elements[0].color, ra.color_ramp.elements[1].color = (0.012, 0.007, 0.005, 1), (0.06, 0.03, 0.017, 1)
nt.links.new(co_.outputs["Object"], mp.inputs["Vector"])
nt.links.new(mp.outputs["Vector"], no.inputs["Vector"])
nt.links.new(no.outputs["Fac"], ra.inputs["Fac"])
nt.links.new(ra.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])
caja("mesa", (2.6, 1.32, 0.04), mesa, (0, 0.72, -0.02), r=0.004)

# ── plato, celular, campana, cubiertos y vela ──
PX, PY = 0.0, 0.62
loza = mat("loza", hexa("#EFE6D6"), 0.28, 0, 0.5)
torno("plato", [(0, 0.004), (0.055, 0.004), (0.06, 0.0), (0.064, 0.0), (0.074, 0.006), (0.104, 0.0135), (0.107, 0.0155), (0.106, 0.0172), (0.1, 0.0165), (0.074, 0.0098), (0.066, 0.0076), (0, 0.0076)], loza, (PX, PY, 0))
oro = mat("oro", hexa("#D9A441"), 0.2, 1)
torno("filete", [(0.1036, 0.0166), (0.1066, 0.0176), (0.1074, 0.0162), (0.1066, 0.015)], oro, (PX, PY, 0.0002))

AW, AH, AE = 0.0676, 0.1426, 0.0078
INCL = math.radians(11)
piv = Vector((PX, PY + 0.004, 0.0126))
eje = bpy.data.objects.new("celular", None)
eje.location, eje.rotation_euler = piv, (-INCL, 0, math.radians(-7))
sc.collection.objects.link(eje)
titanio = mat("titanio", (0.05, 0.05, 0.05), 0.28, 1)
vidrio = mat("vidrio", (0.004, 0.004, 0.004), 0.06, 0, 1)


def placa(nombre, w, h, e, r, m, y):
    cu = bpy.data.curves.new(nombre, "CURVE")
    cu.dimensions, cu.fill_mode = "2D", "BOTH"
    s = cu.splines.new("POLY")
    pts = rect(w / 2, h / 2, r, 24)
    s.points.add(len(pts) - 1)
    for p, (a, b) in zip(s.points, pts):
        p.co = (a, b, 0, 1)
    s.use_cyclic_u = True
    cu.extrude = e / 2
    cu.bevel_depth, cu.bevel_resolution = 0.0009, 4
    cu.offset = -0.0009
    cu.materials.append(m)
    o = bpy.data.objects.new(nombre, cu)
    o.parent = eje
    o.location, o.rotation_euler = (0, y, AH / 2), (math.pi / 2, 0, 0)
    sc.collection.objects.link(o)
    return o


placa("cuerpo", AW, AH, AE - 0.0018, 0.0125, titanio, 0)
placa("frente", AW - 0.0022, AH - 0.0022, 0.0006, 0.0115, vidrio, -AE / 2 + 0.0004)
img = bpy.data.images.load(os.path.join(AQUI, "pantalla.png"))
sw = AW - 0.0052
sh = sw * img.size[1] / img.size[0]
me = bpy.data.meshes.new("pantalla")
me.from_pydata([(-sw / 2, 0, -sh / 2), (sw / 2, 0, -sh / 2), (sw / 2, 0, sh / 2), (-sw / 2, 0, sh / 2)], [], [(0, 1, 2, 3)])
uv = me.uv_layers.new()
for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
    uv.data[i].uv = c
m = bpy.data.materials.new("pantalla")
m.use_nodes = True
nt = m.node_tree
nt.nodes.clear()
ti = nt.nodes.new("ShaderNodeTexImage")
ti.image = img
em = nt.nodes.new("ShaderNodeEmission")
em.inputs["Strength"].default_value = 1.25
tr = nt.nodes.new("ShaderNodeBsdfTransparent")
mx = nt.nodes.new("ShaderNodeMixShader")
ou = nt.nodes.new("ShaderNodeOutputMaterial")
nt.links.new(ti.outputs["Color"], em.inputs["Color"])
nt.links.new(ti.outputs["Alpha"], mx.inputs[0])
nt.links.new(tr.outputs[0], mx.inputs[1])
nt.links.new(em.outputs[0], mx.inputs[2])
nt.links.new(mx.outputs[0], ou.inputs["Surface"])
p = nuevo(me, "pantalla", m, (0, -AE / 2 - 0.0012, AH / 2))
p.parent = eje
# soporte dorado: una pestaña al frente y el respaldo que no se ve
s = caja("pestaña", (0.03, 0.0022, 0.0075), oro, (0, -AE / 2 - 0.0032, 0.0012), r=0.0008)
s.parent = eje
s = caja("respaldo", (0.03, 0.002, 0.07), oro, (0, AE / 2 + 0.014, 0.03), (math.radians(26), 0, 0), r=0.0008)
s.parent = eje

plata = mat("plata", (0.86, 0.84, 0.8), 0.09, 1)
R = 0.098
perf = [(R + 0.007, 0.0), (R + 0.0075, 0.002), (R + 0.004, 0.004), (R, 0.0045)]
perf += [(R * math.cos(a), 0.0045 + 0.092 * math.sin(a)) for a in [math.radians(3 + 87 * i / 40) for i in range(41)]]
perf[-1] = (0, perf[-1][1])
CX, CY = 0.2, 0.86
torno("campana", perf, plata, (CX, CY, 0))
torno("perilla", [(0, 0.094), (0.006, 0.095), (0.0045, 0.101), (0.006, 0.106), (0.0115, 0.112), (0.0125, 0.118), (0.0095, 0.124), (0, 0.126)], oro, (CX, CY, 0))

# vela
cristal = bpy.data.materials.new("cristal")  # vidrio delgado: deja ver la vela y solo brilla en los bordes
cristal.use_nodes = True
nt = cristal.node_tree
nt.nodes.clear()
fr = nt.nodes.new("ShaderNodeLayerWeight")
fr.inputs["Blend"].default_value = 0.5
po = nt.nodes.new("ShaderNodeMath")
po.operation = "POWER"
po.inputs[1].default_value = 3.5
mu = nt.nodes.new("ShaderNodeMath")
mu.operation = "MULTIPLY_ADD"
mu.inputs[1].default_value, mu.inputs[2].default_value = 0.7, 0.05
nt.links.new(fr.outputs["Facing"], po.inputs[0])
nt.links.new(po.outputs[0], mu.inputs[0])
tr = nt.nodes.new("ShaderNodeBsdfTransparent")
tr.inputs["Color"].default_value = (0.9, 0.96, 0.93, 1)
br = nt.nodes.new("ShaderNodeBsdfGlossy")
br.inputs["Roughness"].default_value = 0.04
mx = nt.nodes.new("ShaderNodeMixShader")
ou = nt.nodes.new("ShaderNodeOutputMaterial")
nt.links.new(mu.outputs[0], mx.inputs[0])
nt.links.new(tr.outputs[0], mx.inputs[1])
nt.links.new(br.outputs[0], mx.inputs[2])
nt.links.new(mx.outputs[0], ou.inputs["Surface"])
VX, VY = -0.196, 0.9
torno("vaso", [(0, 0.0), (0.03, 0.0), (0.036, 0.004), (0.039, 0.07), (0.0365, 0.0705), (0.0335, 0.008), (0, 0.007)], cristal, (VX, VY, 0))
cera = mat("cera", hexa("#F6E3BE"), 0.5, emis=hexa("#FFB45A"), fuerza=0.55)
torno("cera", [(0, 0.0085), (0.032, 0.0085), (0.0338, 0.034), (0.03, 0.0335), (0, 0.032)], cera, (VX, VY, 0))
llama = mat("llama", (1, 0.7, 0.3), 0.5, emis=hexa("#FFC069"), fuerza=38)
torno("llama", [(0, 0.037), (0.0026, 0.041), (0.0034, 0.046), (0.0022, 0.053), (0, 0.061)], llama, (VX, VY, 0), n=32)

# servilleta y cubiertos a la izquierda, cuchillo a la derecha
tela = mat("tela", hexa("#0E5244"), 0.95)
caja("servilleta", (0.062, 0.2, 0.004), tela, (-0.158, 0.6, 0.002), (0, 0, math.radians(3)), r=0.0016)


def cubierto(tipo, x, y, z, giro):
    cu = bpy.data.curves.new(tipo, "CURVE")
    cu.dimensions, cu.fill_mode = "2D", "BOTH"

    def poly(pts):
        s = cu.splines.new("POLY")
        s.points.add(len(pts) - 1)
        for p, (a, b) in zip(s.points, pts):
            p.co = (a, b, 0, 1)
        s.use_cyclic_u = True
    if tipo == "tenedor":
        izq_ = [(-0.0045, -0.095), (-0.0052, -0.06), (-0.0026, -0.01), (-0.0026, 0.02), (-0.0105, 0.038), (-0.0118, 0.09)]
        dientes = [(-0.0092, 0.09), (-0.0086, 0.056), (-0.0062, 0.056), (-0.0056, 0.09), (-0.003, 0.09), (-0.0024, 0.056)]
        poly(izq_ + dientes + [(-a, b) for a, b in reversed(dientes)] + [(-a, b) for a, b in reversed(izq_)])
    else:
        poly([(-0.0045, -0.1), (-0.005, -0.03), (-0.0035, -0.005), (-0.0075, 0.0), (-0.009, 0.05), (-0.006, 0.09), (0.0025, 0.108), (0.0035, 0.0), (0.005, -0.03), (0.0045, -0.1)])
    cu.extrude, cu.bevel_depth, cu.bevel_resolution = 0.0004, 0.0009, 3
    cu.materials.append(plata)
    o = bpy.data.objects.new(tipo, cu)
    o.location, o.rotation_euler = (x, y, z), (0, 0, giro)
    sc.collection.objects.link(o)


cubierto("tenedor", -0.156, 0.602, 0.0056, math.radians(3))
cubierto("cuchillo", 0.148, 0.6, 0.0016, math.radians(-3))


# ── luces de apoyo: el neón manda ──
def area(nombre, loc, mira, tam, w, color):
    l = bpy.data.lights.new(nombre, "AREA")
    l.size, l.energy, l.color = tam, w, color
    o = bpy.data.objects.new(nombre, l)
    o.location = loc
    o.rotation_euler = (Vector(mira) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False
    sc.collection.objects.link(o)


area("clave", (-0.55, 0.05, 0.95), (0, 0.64, 0.03), 0.35, 5.5, (1, 0.86, 0.68))
area("bañador", (-0.2, 0.75, 1.25), (0.0, PARED, 0.3), 0.7, 5.0, (0.8, 1, 0.92))
area("contra", (0.75, 1.25, 0.75), (0, 0.62, 0.05), 0.3, 3.0, (0.62, 1, 0.86))
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.02, 0.05, 0.045, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.5

# ── render ──
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.render.threads_mode = "FIXED"
sc.render.threads = int(os.environ.get("HILOS", os.cpu_count()))
sc.cycles.samples = MUESTRAS
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True
sc.cycles.denoiser = "OPENIMAGEDENOISE"
sc.cycles.sample_clamp_indirect = 6
sc.cycles.max_bounces = 8
sc.cycles.caustics_reflective = False
sc.cycles.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y = ANCHO, ALTO
sc.render.resolution_percentage = int(round(ESCALA * 100))
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.view_settings.exposure = 0.25

# halo del neón
sc.use_nodes = True
nt = sc.node_tree
nt.nodes.clear()
rl = nt.nodes.new("CompositorNodeRLayers")
gl = nt.nodes.new("CompositorNodeGlare")
gl.glare_type = "BLOOM"
gl.quality = "HIGH"
gl.inputs["Threshold"].default_value = 1.4
gl.inputs["Strength"].default_value = 0.2
gl.inputs["Size"].default_value = 0.55
cp = nt.nodes.new("CompositorNodeComposite")
nt.links.new(rl.outputs["Image"], gl.inputs["Image"])
nt.links.new(gl.outputs["Image"], cp.inputs["Image"])

sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_depth = "16"
sc.render.filepath = SALIDA
if len(sys.argv) > 4:  # recorte de prueba en píxeles del post: x0,y0,x1,y1
    x0, y0, x1, y1 = (float(v) for v in sys.argv[4].split(","))
    sc.render.use_border = sc.render.use_crop_to_border = True
    sc.render.border_min_x, sc.render.border_max_x = x0 / ANCHO, x1 / ANCHO
    sc.render.border_min_y, sc.render.border_max_y = 1 - y1 / ALTO, 1 - y0 / ALTO
bpy.ops.render.render(write_still=True)
