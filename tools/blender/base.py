"""Outils communs aux rendus Blender : matières, volumes, villa, végétation, lumière."""
import bpy, math, random
from mathutils import Vector, Matrix

# ------------------------------------------------------------------ scène
def reset(w, h, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 7; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 10
    c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    s.render.threads_mode = 'FIXED'; s.render.threads = 7      # laisse un fil libre pour l'ordinateur
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.image_settings.file_format = 'PNG'
    return s

def link(o):
    bpy.context.scene.collection.objects.link(o); return o

def camera(pos, target, lens=50, focus=None, fstop=None, shift_y=0):
    d = bpy.data.cameras.new('cam'); d.lens = lens; d.shift_y = shift_y
    o = link(bpy.data.objects.new('cam', d)); o.location = pos
    o.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    if fstop:
        d.dof.use_dof = True; d.dof.aperture_fstop = fstop
        d.dof.focus_distance = (Vector(focus or target) - Vector(pos)).length
    bpy.context.scene.camera = o; return o

def area(pos, target, size, power, color=(1, 1, 1), size_y=None):
    d = bpy.data.lights.new('area', 'AREA'); d.energy = power; d.color = color; d.size = size
    if size_y: d.shape = 'RECTANGLE'; d.size_y = size_y
    o = link(bpy.data.objects.new('area', d)); o.location = pos
    o.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    return o

def point(pos, power, color=(1, .72, .42), r=.08):
    d = bpy.data.lights.new('pt', 'POINT'); d.energy = power; d.color = color; d.shadow_soft_size = r
    o = link(bpy.data.objects.new('pt', d)); o.location = pos; return o

def sun(elev, azim, power, color=(1, 1, 1), angle=.6):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = power; d.color = color; d.angle = math.radians(angle)
    o = link(bpy.data.objects.new('sun', d))
    e, a = math.radians(elev), math.radians(azim)
    v = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
    o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); return o

def world_image(path, strength=1.0, rot=0):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    env = n.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(path)
    mp = n.new('ShaderNodeMapping'); tc = n.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value[2] = math.radians(rot)
    l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], env.inputs[0]); l.new(env.outputs[0], n['Background'].inputs[0])
    n['Background'].inputs[1].default_value = strength

def world_sky(top, horizon, cloud, strength=1.0, cover=.52, glow=None, glow_dir=(1, 0, 0)):
    """Ciel dégradé avec nuages procéduraux et lueur du soleil à l'horizon."""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    G = Graph(w.node_tree); n = w.node_tree.nodes
    d = G.add('ShaderNodeTexCoord').outputs['Generated']
    sep = G.add('ShaderNodeSeparateXYZ', d)
    z = G.math('MAXIMUM', sep.outputs[2], 0.0)
    col = G.mix(G.ramp(z, [(0, 0), (.12, .45), (.55, 1)]), horizon, top)
    if glow:
        g = Vector(glow_dir).normalized()
        dp = G.add('ShaderNodeVectorMath', d, tuple(g)); dp.operation = 'DOT_PRODUCT'
        f = G.math('POWER', G.math('MAXIMUM', dp.outputs['Value'], 0.0), 7.0)
        col = G.mix(f, col, glow)
    zz = G.math('ADD', z, .12)
    comb = G.add('ShaderNodeCombineXYZ', G.math('DIVIDE', sep.outputs[0], zz), G.math('DIVIDE', sep.outputs[1], zz), 0.0)
    no = G.noise(comb.outputs[0], 1.1, 9, .58, distortion=.35)
    m = G.math('MULTIPLY', G.ramp(no, [(cover, 0), (cover + .2, .85)]), G.ramp(z, [(0, .25), (.12, 1)]))
    col = G.mix(m, col, cloud)
    G.t.links.new(col, n['Background'].inputs[0]); n['Background'].inputs[1].default_value = strength

# ------------------------------------------------------------------ matières
class Graph:
    def __init__(s, tree): s.t = tree
    def put(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        elif v is not None:
            if hasattr(sock, 'default_value') and hasattr(sock.default_value, '__len__') and len(sock.default_value) == 4 and hasattr(v, '__len__') and len(v) == 3: v = (*v, 1)
            sock.default_value = v
    def add(s, kind, *ins, **props):
        n = s.t.nodes.new(kind)
        for k, v in props.items(): setattr(n, k, v)
        for i, v in enumerate(ins): s.put(n.inputs[i], v)
        return n
    def math(s, op, a, b=0.0):
        n = s.t.nodes.new('ShaderNodeMath'); n.operation = op; s.put(n.inputs[0], a); s.put(n.inputs[1], b); return n.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode
        s.put(n.inputs[0], f); s.put(n.inputs[6], a); s.put(n.inputs[7], b); return n.outputs[2]
    def ramp(s, f, stops):
        n = s.t.nodes.new('ShaderNodeValToRGB'); s.put(n.inputs[0], f); e = n.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for el, (p, v) in zip(e, stops): el.position = p; el.color = (v, v, v, 1) if not hasattr(v, '__len__') else (*v, 1)
        return n.outputs[0]
    def noise(s, vec, scale, detail=6, rough=.55, distortion=0.0):
        n = s.t.nodes.new('ShaderNodeTexNoise'); s.put(n.inputs['Vector'], vec)
        n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
        n.inputs['Roughness'].default_value = rough; n.inputs['Distortion'].default_value = distortion
        return n.outputs[0]
    def coord(s, scale=(1, 1, 1), kind='Object', rot=(0, 0, 0)):
        tc = s.t.nodes.new('ShaderNodeTexCoord'); mp = s.t.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = scale; mp.inputs['Rotation'].default_value = rot
        s.t.links.new(tc.outputs[kind], mp.inputs[0]); return mp.outputs[0]
    def bump(s, h, strength=.3, dist=.01):
        n = s.t.nodes.new('ShaderNodeBump'); s.put(n.inputs['Height'], h)
        n.inputs['Strength'].default_value = strength; n.inputs['Distance'].default_value = dist; return n.outputs[0]

def mat(name, color=(.8, .8, .8), rough=.5, metal=0, build=None, **inp):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; G = Graph(m.node_tree)
    G.put(b.inputs['Base Color'], color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for k, v in inp.items(): G.put(b.inputs[k.replace('_', ' ')], v)
    if build: build(G, b)
    return m

def concrete(name='beton', a=(.36, .35, .33), b=(.52, .50, .47), scale=1.0, joints=False):
    def f(G, p):
        v = G.coord()
        big = G.noise(v, .9 * scale, 8, .62); fine = G.noise(v, 14 * scale, 8, .7)
        c = G.mix(G.ramp(big, [(.32, 0), (.68, 1)]), a, b); c = G.mix(.35, c, G.ramp(fine, [(.3, .3), (.7, .62)]), 'OVERLAY')
        pores = G.ramp(G.noise(v, 45 * scale, 2, .5), [(.27, 0), (.33, 1)])
        c = G.mix(pores, tuple(x * .55 for x in a), c)
        G.put(p.inputs['Base Color'], c); G.put(p.inputs['Roughness'], G.ramp(fine, [(.2, .7), (.8, .95)]))
        G.put(p.inputs['Normal'], G.bump(G.math('ADD', G.math('MULTIPLY', fine, .5), pores), .35, .012 / scale))
    return mat(name, build=f)

def blocks(name='agglos'):
    """Agglos de 40 x 20 cm avec joints, repérés en mètres dans l'objet."""
    def f(G, p):
        v = G.coord(); s = G.add('ShaderNodeSeparateXYZ', v)
        u = G.add('ShaderNodeCombineXYZ', G.math('ADD', s.outputs[0], s.outputs[1]), s.outputs[2], 0.0).outputs[0]
        br = G.t.nodes.new('ShaderNodeTexBrick'); G.put(br.inputs['Vector'], u); br.inputs['Scale'].default_value = 1
        br.inputs['Brick Width'].default_value = .4; br.inputs['Row Height'].default_value = .2; br.inputs['Mortar Size'].default_value = .009; br.inputs['Mortar Smooth'].default_value = .3
        br.inputs['Color1'].default_value = (.36, .35, .335, 1); br.inputs['Color2'].default_value = (.47, .455, .43, 1); br.inputs['Mortar'].default_value = (.56, .54, .5, 1)
        fine = G.noise(v, 38, 6, .75); big = G.noise(v, .7, 5, .6)
        c = G.mix(.55, br.outputs[0], G.ramp(fine, [(.3, .25), (.7, .7)]), 'OVERLAY'); c = G.mix(G.ramp(big, [(.45, 0), (.75, .3)]), c, (.30, .25, .2))
        G.put(p.inputs['Base Color'], c); p.inputs['Roughness'].default_value = .95
        h = G.math('ADD', G.math('MULTIPLY', br.outputs[1], -1.0), G.math('MULTIPLY', fine, .45))
        G.put(p.inputs['Normal'], G.bump(h, .8, .012))
    return mat(name, build=f)

def wood(name='bois', dark=(.16, .075, .032), light=(.42, .23, .11), stretch=(1.2, 14, 14), scale=3.0, rough=.42, plank=None, coat=.15):
    def f(G, p):
        v = G.coord(stretch)
        if plank:                                   # lames : chaque lame a son propre veinage
            s = G.add('ShaderNodeSeparateXYZ', G.coord()); k = G.math('FLOOR', G.math('DIVIDE', s.outputs[1], plank))
            rnd = G.t.nodes.new('ShaderNodeTexWhiteNoise'); rnd.noise_dimensions = '1D'; G.put(rnd.inputs['W'], k)
            off = G.add('ShaderNodeVectorMath', v, rnd.outputs['Color']); sc = G.add('ShaderNodeVectorMath', rnd.outputs['Color']); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = 20
            G.put(off.inputs[1], sc.outputs[0]); v = off.outputs[0]
        g = G.noise(v, scale, 9, .62, 1.1); fib = G.noise(v, scale * 9, 4, .6)
        c = G.mix(G.ramp(g, [(.3, 0), (.7, 1)]), dark, light); c = G.mix(.3, c, G.ramp(fib, [(.3, .25), (.7, .7)]), 'OVERLAY')
        h = G.math('MULTIPLY', fib, .3)
        if plank:
            c = G.mix(.22, c, rnd.outputs['Value'], 'SOFT_LIGHT')
            fr = G.math('FRACT', G.math('DIVIDE', s.outputs[1], plank)); e = G.ramp(G.math('MINIMUM', fr, G.math('SUBTRACT', 1.0, fr)), [(0, 0), (.012, 1)])
            c = G.mix(e, (.02, .012, .008), c); h = G.math('ADD', h, e)
        G.put(p.inputs['Base Color'], c); G.put(p.inputs['Roughness'], G.ramp(fib, [(.2, rough - .08), (.8, rough + .14)]))
        G.put(p.inputs['Normal'], G.bump(h, .25, .002)); p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .3
    return mat(name, build=f)

def plaster(name='enduit', color=(.80, .78, .74), scale=1.0):
    def f(G, p):
        v = G.coord(); fine = G.noise(v, 60 * scale, 5, .7); big = G.noise(v, .8 * scale, 5, .6)
        G.put(p.inputs['Base Color'], G.mix(G.ramp(big, [(.35, 0), (.75, .35)]), color, tuple(c * .86 for c in color)))
        G.put(p.inputs['Normal'], G.bump(fine, .14, .004 / scale))
    return mat(name, color, .82, build=f)

def ground(name, a, b, scale=1.0, bump=.6):
    def f(G, p):
        v = G.coord(); n = G.noise(v, .35 * scale, 9, .65); g = G.noise(v, 9 * scale, 9, .75)
        c = G.mix(G.ramp(n, [(.35, 0), (.65, 1)]), a, b); c = G.mix(.5, c, G.ramp(g, [(.3, .25), (.7, .72)]), 'OVERLAY')
        G.put(p.inputs['Base Color'], c); G.put(p.inputs['Normal'], G.bump(G.math('ADD', g, n), bump, .06))
    return mat(name, a, .96, build=f)

def glass(name='vitre', tint=(.86, .93, .95), rough=.0):
    """Vitrage fin : reflète le ciel et laisse passer la lumière sans bruit."""
    m = bpy.data.materials.new(name); m.use_nodes = True; G = Graph(m.node_tree); n = m.node_tree.nodes; n.remove(n['Principled BSDF'])
    bf = G.t.nodes.new('ShaderNodeNewGeometry').outputs['Backfacing']      # sinon la face arrière devient un miroir
    fr = G.add('ShaderNodeFresnel', G.math('SUBTRACT', 1.55, G.math('MULTIPLY', bf, 1.55 - 1 / 1.55))); t = G.add('ShaderNodeBsdfTransparent', tint); g = G.add('ShaderNodeBsdfGlossy', (1, 1, 1)); g.inputs['Roughness'].default_value = rough
    mx = G.add('ShaderNodeMixShader', G.math('ADD', G.math('MULTIPLY', fr.outputs[0], 1.4), .04), t.outputs[0], g.outputs[0]); G.t.links.new(mx.outputs[0], n['Material Output'].inputs[0])
    return m

def image_mat(name, path, rough=.8, sheen=0):
    def f(G, p):
        t = G.t.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); G.put(p.inputs['Base Color'], G.mix(1.0, t.outputs[0], (.93, .92, .9), 'MULTIPLY'))
        G.put(p.inputs['Normal'], G.bump(G.noise(G.coord(), 900, 3), .05, .0004))
    return mat(name, rough=rough, build=f)

# ------------------------------------------------------------------ volumes
class Mesh:
    """Accumule des pavés par matière puis crée un objet par matière (coordonnées en mètres)."""
    def __init__(s): s.d = {}
    def box(s, m, x0, x1, y0, y1, z0, z1):
        v, f = s.d.setdefault(m, ([], [])); b = len(v)
        v += [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
        f += [tuple(b + i for i in q) for q in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]
    def wall(s, m, axis, at, a, b, z0, z1, t, holes=()):
        """Mur le long de x ou y, percé d'ouvertures (a0, a1, z0, z1)."""
        cuts = sorted({a, b, *[h[0] for h in holes], *[h[1] for h in holes]})
        for u0, u1 in zip(cuts, cuts[1:]):
            z = z0
            for h in sorted([h for h in holes if h[0] <= u0 and h[1] >= u1], key=lambda h: h[2]):
                if h[2] > z: s._w(m, axis, at, u0, u1, z, h[2], t)
                z = h[3]
            if z < z1: s._w(m, axis, at, u0, u1, z, z1, t)
    def _w(s, m, ax, at, u0, u1, z0, z1, t):
        s.box(m, u0, u1, at, at + t, z0, z1) if ax == 'x' else s.box(m, at, at + t, u0, u1, z0, z1)
    def done(s, matrix=None, bevel=.008, rounded=False):
        out = []
        for m, (v, f) in s.d.items():
            me = bpy.data.meshes.new('v'); me.from_pydata(v, [], f); me.materials.append(m)
            o = link(bpy.data.objects.new('v', me))
            if matrix: o.matrix_world = matrix
            if bevel:
                b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
                if rounded: b.segments = 8; me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); b.harden_normals = True
            out.append(o)
        return out

def mesh(name, v, f, m, smooth=False, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m)
    if uv:
        l = me.uv_layers.new()
        for i, lp in enumerate(me.loops): l.data[i].uv = uv[lp.vertex_index]
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return link(bpy.data.objects.new(name, me))

def tube(pts, r, m, matrix=None, res=3):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True
    for line in (pts if isinstance(pts[0][0], (tuple, list, Vector)) else [pts]):
        s = c.splines.new('POLY'); s.points.add(len(line) - 1)
        for p, q in zip(s.points, line): p.co = (*q, 1)
        s.use_smooth = True
    c.materials.append(m); o = link(bpy.data.objects.new('t', c))
    if matrix: o.matrix_world = matrix
    return o

def lathe(profile, m, loc=(0, 0, 0), seg=72, rot=(0, 0, 0)):
    v, f = [], []; n = len(profile)
    for i in range(seg):
        a = 2 * math.pi * i / seg; v += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for i in range(seg):
        for j in range(n - 1): a, b = i * n + j, ((i + 1) % seg) * n + j; f.append((a, b, b + 1, a + 1))
    o = mesh('tour', v, f, m, True); o.location = loc; o.rotation_euler = rot
    e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(40); return o

def sheet(w, h, m, loc, rot=0, curl=.0, seed=0, th=.0004):
    """Feuille légèrement ondulée, coins un peu relevés."""
    nx, ny = 40, 30; v, f, uv = [], [], []; rnd = random.Random(seed); a, b = rnd.random() * 6, rnd.random() * 6
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = i / nx - .5, j / ny - .5; r = max(0, abs(x) + abs(y) - .62) / .38
            v.append((x * w, y * h, curl * (r ** 2 * 5 + .25 * (1 + math.sin(x * 5 + a) * math.cos(y * 4 + b))))); uv.append((i / nx, j / ny))
    for j in range(ny):
        for i in range(nx): q = j * (nx + 1) + i; f.append((q, q + 1, q + nx + 2, q + nx + 1))
    o = mesh('feuille', v, f, m, True, uv); o.location = loc; o.rotation_euler[2] = math.radians(rot)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = th; return o

def plane(size, m, z=0):
    return mesh('sol', [(-size, -size, z), (size, -size, z), (size, size, z), (-size, size, z)], [(0, 1, 2, 3)], m)

# ------------------------------------------------------------------ villa (14 x 9 m, R+1)
# Façade principale côté y = 0. Ouvertures communes à tous les états.
RDC_F = [(.8, 4.4, 0, 2.6), (5.2, 6.3, 0, 2.6), (10, 12.8, .9, 2.6)]
ET_F = [(.8, 3.8, 3.5, 6.0), (6.6, 8.4, 4.4, 6.0)]
RDC_D = [(1.2, 3.4, .9, 2.6), (5.6, 7.8, 0, 2.6)]          # pignon droit (x = 14)
ET_D = [(1.0, 4.2, 3.5, 6.0), (6, 7.4, 4.4, 6.0)]          # étage, côté terrasse (x = 9)
T = .2

def shell(M, m, slab, t=T, upper=6.4, e=0.0):
    """Murs extérieurs. e : retrait par rapport au nu des poteaux."""
    M.wall(m, 'x', e, e, 14 - e, 0, 3.2, t, RDC_F); M.wall(m, 'x', 9 - t - e, e, 14 - e, 0, 3.2, t)
    M.wall(m, 'y', e, t + e, 9 - t - e, 0, 3.2, t, [(4.8, 7.4, .9, 2.6)]); M.wall(m, 'y', 14 - t - e, t + e, 9 - t - e, 0, 3.2, t, RDC_D)
    if upper > 3.5:
        cut = lambda hs: [(a, b, c, min(d, upper)) for a, b, c, d in hs if c < upper]
        M.wall(m, 'x', e, e, 9 - e, 3.5, upper, t, cut(ET_F)); M.wall(m, 'x', 9 - t - e, e, 9 - e, 3.5, upper, t)
        M.wall(m, 'y', e, t + e, 9 - t - e, 3.5, upper, t, cut([(1.5, 3.5, 4.4, 6)])); M.wall(m, 'y', 9 - t - e, t + e, 9 - t - e, 3.5, upper, t, cut(ET_D))

def windows(M, frame, pane, d=.09):
    """Menuiseries : cadres, montants et vitres."""
    def w(ax, at, a, b, z0, z1, n):
        f = .055; q = (lambda u0, u1, c0, c1, m, k: M._w(m, ax, at + k, u0, u1, c0, c1, d - 2 * k))
        q(a, b, z0, z0 + f, frame, 0); q(a, b, z1 - f, z1, frame, 0); q(a, a + f, z0, z1, frame, 0); q(b - f, b, z0, z1, frame, 0)
        for i in range(1, n): u = a + (b - a) * i / n; q(u - f / 2, u + f / 2, z0, z1, frame, .01)
        q(a + f, b - f, z0 + f, z1 - f, pane, d / 2 - .004)
    for (a, b, c, e), n in zip(RDC_F, (3, 0, 2)):
        if n: w('x', .06, a, b, c, e, n)
    for (a, b, c, e), n in zip(ET_F, (2, 1)): w('x', .06, a, b, c, e, n)
    for (a, b, c, e), n in zip(RDC_D, (2, 2)): w('y', 13.86, a, b, c, e, n)
    for (a, b, c, e), n in zip(ET_D, (3, 1)): w('y', 8.86, a, b, c, e, n)

def skeleton(M, m, levels=2):
    """Poteaux, poutres et dalles."""
    for z0, z1, xs in ((0, 3.2, (0, 4.4, 8.75, 13.75)), (3.5, 6.4, (0, 4.4, 8.75)))[:levels]:
        x1 = xs[-1] + .25
        for x in xs:
            for y in (0, 4.4, 8.75): M.box(m, x, x + .25, y, y + .25, z0, z1)
            M.box(m, x + .012, x + .238, .012, 8.988, z1 - .4, z1 - .006)
        for y in (0, 4.4, 8.75): M.box(m, .008, x1 - .008, y + .008, y + .242, z1 - .404, z1 - .003)

def slabs(M, m, over=.4, roof=True):
    M.box(m, -over, 14 + over, -over, 9 + .1, 3.2, 3.5)
    if roof: M.box(m, -.6, 9.6, -.8, 9.2, 6.4, 6.7)

# ------------------------------------------------------------------ végétation
def leafmat(name, a, b, trans=.35):
    def f(G, p):
        i = G.t.nodes.new('ShaderNodeObjectInfo'); g = G.t.nodes.new('ShaderNodeNewGeometry')
        c = G.mix(g.outputs['Random Per Island'], a, b); G.put(p.inputs['Base Color'], c)
        n = G.t.nodes; tr = G.add('ShaderNodeBsdfTranslucent', G.mix(.5, c, (.35, .5, .05)))
        mx = G.add('ShaderNodeMixShader', trans, p.outputs[0], tr.outputs[0]); G.t.links.new(mx.outputs[0], n['Material Output'].inputs[0])
    return mat(name, a, .5, build=f)

def lawn(m, x0, x1, y0, y1, skip=lambda x, y: False, blades=2600, h=.055, seed=1):
    rnd = random.Random(seed); vs = []
    for k in range(3):
        v, f = [], []
        for _ in range(blades):
            x, y, a = rnd.random(), rnd.random(), rnd.random() * 6.28; hh = h * (.6 + rnd.random() * .8); w = .0035; b = rnd.random() * h * .8
            c, s = math.cos(a), math.sin(a); i = len(v)
            v += [(x - c * w, y - s * w, 0), (x + c * w, y + s * w, 0), (x - s * b * .4, y + c * b * .4, hh * .65), (x - s * b, y + c * b, hh)]
            f += [(i, i + 1, i + 2), (i + 2, i + 3, i)]
        me = bpy.data.meshes.new('gazon'); me.from_pydata(v, [], f); me.materials.append(m); vs.append(me)
    y = y0
    while y < y1:
        x = x0
        while x < x1:
            if not skip(x + .5, y + .5):
                o = link(bpy.data.objects.new('g', rnd.choice(vs))); r = rnd.randrange(4)
                o.location = (x + (r in (1, 2)), y + (r in (2, 3)), 0); o.rotation_euler[2] = r * math.pi / 2
            x += 1
        y += 1

def palm(m_trunk, m_leaf, loc, h=7, seed=0, fronds=24, size=1.0):
    rnd = random.Random(seed); lean = rnd.uniform(-.5, .5); lx, ly, lz = loc
    pts = [(lx + lean * (i / 24) ** 2, ly + lean * .5 * (i / 24) ** 2, lz + h * i / 24) for i in range(25)]
    c = tube(pts, .15 * size, m_trunk, res=6)
    for i, p in enumerate(c.data.splines[0].points): p.radius = 1.25 - .5 * i / 24 + (.09 if i % 2 else 0) + (.4 if i == 0 else 0)
    top = Vector(pts[-1]); v, f = [], []
    for k in range(fronds):
        az = k * 2.399 + rnd.random() * .3; up = 1.25 - 1.55 * k / fronds + rnd.uniform(-.1, .1); L = size * rnd.uniform(2.3, 3.0)
        d = Vector((math.cos(az), math.sin(az), 0)); side = Vector((-d.y, d.x, 0)); p = top.copy(); ang = up; N = 34
        for i in range(N):
            t = i / N; st = d * math.cos(ang) + Vector((0, 0, math.sin(ang))); q = p + st * (L / N); ang -= (2.0 / N) * (.35 + t * 1.3)
            b = len(v); wr = .022 * (1 - t) + .004; v += [p - side * wr, p + side * wr, q + side * wr, q - side * wr]; f.append((b, b + 1, b + 2, b + 3))
            if i > 3:
                ll = size * .62 * math.sin(math.pi * min(1, .16 + t * .86)) + .05
                for s in (-1, 1):
                    e = p + (side * s * .8 + st * .62 + Vector((0, 0, -.38 - rnd.random() * .22))) * ll; w = st * .021 * size; b = len(v)
                    mid = p.lerp(e, .5) + Vector((0, 0, .06 * ll)); v += [p - w, p + w, mid + w * .9, mid - w * .9, e]; f += [(b, b + 1, b + 2, b + 3), (b + 3, b + 2, b + 4)]
            p = q
    mesh('palmes', v, f, m_leaf)

def shrub(m, loc, r=.6, n=1500, seed=0, leaf=.075, flat=.8):
    rnd = random.Random(seed); v, f = [], []
    for _ in range(n):
        d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), abs(rnd.gauss(0, 1)))).normalized(); rr = r * (.55 + .45 * rnd.random()) * (1 + .18 * math.sin(d.x * 7 + seed) * math.cos(d.y * 6))
        p = Vector((d.x * rr, d.y * rr, d.z * rr * flat + .02)); o = (d + Vector((rnd.gauss(0, .5), rnd.gauss(0, .5), rnd.gauss(.3, .4)))).normalized()
        s = o.cross(Vector((0, 0, 1)) if abs(o.z) < .95 else Vector((1, 0, 0))).normalized() * leaf * .32; b = len(v)
        L = o * leaf * (.7 + rnd.random() * .6); v += [p, p + L * .5 + s, p + L, p + L * .5 - s]; f.append((b, b + 1, b + 2, b + 3))
    o = mesh('arbuste', v, f, m); o.location = loc; return o

def agave(m, loc, r=.7, n=26, seed=0):
    rnd = random.Random(seed); v, f = [], []
    for k in range(n):
        az = k * 2.399; up = .25 + 1.15 * k / n; d = Vector((math.cos(az), math.sin(az), 0)); s = Vector((-d.y, d.x, 0)); p = Vector((0, 0, .04)); ang = up; prev = None
        for i in range(9):
            t = i / 8; w = r * .075 * math.sin(math.pi * min(1, .3 + t * .7)) + .002; b = len(v); v += [p - s * w, p + Vector((0, 0, -w * .5)), p + s * w]
            if i: f += [(b - 3, b - 2, b + 1, b), (b - 2, b - 1, b + 2, b + 1)]
            p = p + (d * math.cos(ang) + Vector((0, 0, math.sin(ang)))) * r / 8; ang -= .07
    o = mesh('agave', v, f, m, True); o.location = loc; return o
