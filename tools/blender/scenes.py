"""Rendus des sections « Six temps » et « Équipe ».

blender --background --python tools/blender/scenes.py -- <scène> <dossier textures> <sortie.png> <échelle %> <échantillons>
Scènes : ecouter, concevoir, calculer, autoriser, construire, livrer, equipe, equipe-mobile
"""
import bpy, sys, os, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *

name, TEX, OUT, PCT, SPP = sys.argv[sys.argv.index('--') + 1:][:5]
PCT, SPP = int(PCT), int(SPP)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HDR = os.path.join(bpy.utils.resource_path('LOCAL'), 'datafiles', 'studiolights', 'world')
size = {'equipe': (2400, 760), 'equipe-mobile': (1080, 860)}.get(name, (1440, 1080))
S = reset(*size, SPP); S.render.resolution_percentage = PCT
tex = lambda f: os.path.join(TEX, f)
rnd = random.Random(4)

# ------------------------------------------------------------------ bureau d'étude
def desk(warm=1.0):
    world_image(os.path.join(HDR, 'interior.exr'), .35, 40)
    plane(3, wood('table', (.20, .105, .05), (.47, .29, .155), (1.1, 13, 13), 3.2, .4, plank=.16))
    area((-1.5, 1.3, 1.25), (0, 0, 0), .9, 42, (1, .90 * warm, .76 * warm), 1.3)       # fenêtre, fond gauche
    area((1.6, -.9, 1.5), (0, 0, 0), 1.6, 7, (.78, .88, 1))                             # reflet froid

def pencil(loc, rot, col=(.75, .42, .06), L=.175):
    body = mat('crayon', col, .3, Coat_Weight=.6); bois = mat('b', (.72, .5, .3), .7); mine = mat('m', (.03, .03, .035), .4); alu = mat('alu', (.7, .7, .72), .3, 1); gom = mat('g', (.65, .22, .2), .8)
    a = math.radians(rot); d = Vector((math.cos(a), math.sin(a), 0)); p = Vector(loc) + Vector((0, 0, .0037)); at = lambda t: tuple(p + d * L * t)
    M_ = d.to_track_quat('Z', 'Y').to_euler()
    for pr, m, sg in (([(0, .11), (.0036, .11), (.0036, .9), (0, .9)], body, 6), ([(.0008, .015), (.0036, .11)], bois, 24), ([(0, 0), (.0009, .016)], mine, 16), ([(.0038, .9), (.0038, .96)], alu, 24), ([(.0035, .96), (.0034, .995), (0, 1)], gom, 24)):
        lathe([(r, z * L) for r, z in pr], m, p, sg, M_)

def steel_ruler(loc, rot, L=.32):
    m = mat('regle', (.72, .73, .75), .28, 1); M = Mesh(); M.box(m, 0, L, 0, .028, 0, .001); ink = mat('i', (.03, .03, .03), .6)
    for i in range(int(L * 1000) // 2 - 3): M.box(ink, .005 + i * .002, .0053 + i * .002, .0, .012 if i % 5 == 0 else .006, .001, .00106)
    M.done(Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rot), 4, 'Z'), 0)

def roll(loc, rot, L=.6, r=.024, seed=0):
    p = mat('papier', (.86, .85, .81), .85); pts = []; v, f = [], []; N = 110
    for i in range(N):
        a = i * .21; q = r * (.62 + .38 * i / N); v += [(0, math.cos(a) * q, math.sin(a) * q), (L, math.cos(a) * q, math.sin(a) * q)]
        if i: b = 2 * i; f.append((b - 2, b - 1, b + 1, b))
    o = mesh('rouleau', v, f, p, True); o.location = (loc[0], loc[1], loc[2] + r); o.rotation_euler[2] = math.radians(rot); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0004
    band = mat('bague', (.72, .47, .13), .5); a = math.radians(rot)
    b = lathe([(r * 1.012, -.008), (r * 1.02, -.007), (r * 1.02, .007), (r * 1.012, .008)], band, (loc[0] + math.cos(a) * L * .5, loc[1] + math.sin(a) * L * .5, loc[2] + r)); b.rotation_euler = (0, math.pi / 2, a)

def cup(loc):
    c = mat('ceramique', (.86, .85, .82), .18, Coat_Weight=.5); cafe = mat('cafe', (.035, .014, .006), .06)
    x, y, z = loc
    lathe([(0, .004), (.03, .004), (.045, .007), (.068, .014), (.07, .016), (.046, .010), (0, .009)], c, loc)
    lathe([(0, .010), (.022, .010), (.026, .014), (.036, .040), (.0405, .066), (.0415, .067), (.0385, .066), (.034, .040), (.022, .018), (0, .016)], c, loc); lathe([(0, .056), (.0375, .056)], cafe, loc)
    tube([(x + .038 + .021 * math.sin(t * math.pi / 12), y, z + .058 - .034 * t / 12) for t in range(13)], .0036, c, res=6)

def tape(loc, rot):
    """Mètre ruban, lame sortie."""
    M = Mesh(); jaune = mat('coque', (.80, .46, .03), .38, Coat_Weight=.2); noir = mat('caout', (.025, .025, .028), .6); lame = mat('lame', (.85, .72, .12), .35); ink = mat('i', (.02, .02, .02), .5); acier = mat('ac', (.7, .7, .72), .3, 1)
    mt = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rot), 4, 'Z')
    M.box(noir, -.037, .037, -.017, .017, 0, .062); M.done(mt, .011, True)
    M = Mesh(); M.box(jaune, -.030, .030, -.0185, .0185, .008, .055); M.done(mt, .010, True)
    M = Mesh(); M.box(lame, .034, .25, -.0125, .0125, .0025, .003); M.box(acier, .249, .2505, -.012, .012, -.0, .010)
    for i in range(105): M.box(ink, .04 + i * .002, .0404 + i * .002, .004 if i % 5 else -.002, .0125, .003, .00306)
    M.done(mt, 0)

def notebook(loc, rot):
    mt = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rot), 4, 'Z'); W, H = .15, .2125
    M = Mesh(); M.box(mat('cuir', (.045, .06, .095), .55), -W - .004, W + .004, -H / 2 - .003, H / 2 + .003, 0, .003); M.done(mt, .0012)
    page = image_mat('page', tex('carnet.png')); blank = mat('page2', (.88, .86, .80), .85)
    for s, m in ((1, page), (-1, blank)):
        v, f, uv = [], [], []; N = 40
        for i in range(N + 1):
            t = i / N; z = .003 + .0085 * (1 - (1 - min(1, t * 5)) ** 2) * (1 - .18 * t)
            for y in (0, 1): v.append((s * t * W, (y - .5) * H, z)); uv.append((t, y))
        for i in range(N): f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        n = len(v); v += [(x, y, .003) for x, y, z in v]; edge = []
        for i in range(N): edge += [(2 * i, 2 * i + 2, n + 2 * i + 2, n + 2 * i), (2 * i + 1, 2 * i + 3, n + 2 * i + 3, n + 2 * i + 1)]
        edge.append((2 * N, 2 * N + 1, n + 2 * N + 1, n + 2 * N))
        o = mesh('pages', v, f, m, True, uv + uv); o.matrix_world = mt; e = mesh('tranche', v, edge, blank); e.matrix_world = mt
    tube([(.001, H / 2, .006), (.002, .03, .0075), (.003, -.06, .008), (.005, -H / 2, .0075), (.012, -H / 2 - .012, .002), (.018, -H / 2 - .034, .0012)], .0012, mat('signet', (.62, .38, .08), .7), mt)

def keys(loc):
    a = mat('laiton', (.78, .55, .22), .28, 1); st = mat('ac', (.72, .72, .74), .25, 1); x, y, z = loc
    tube([(x + .013 * math.cos(t / 24 * 6.283), y + .013 * math.sin(t / 24 * 6.283), z + .003) for t in range(25)], .0009, st)
    for ang, m in ((-35, a), (-80, st)):
        mt = Matrix.Translation((x + .012 * math.cos(math.radians(ang)), y + .012 * math.sin(math.radians(ang)), z)) @ Matrix.Rotation(math.radians(ang), 4, 'Z'); M = Mesh()
        M.box(m, .0, .020, -.011, .011, .001, .003); M.box(m, .02, .052, -.0035, .0035, .001, .003)
        for i in range(5): M.box(m, .026 + i * .005, .029 + i * .005, -.0055 - .001 * (i % 2), -.003, .001, .003)
        M.done(mt, .0008)

def mini_tree(loc, h=.07, seed=0):
    r = random.Random(seed); m = mat('mousse', (.44, .47, .33), .95); t = mat('tige', (.35, .25, .16), .8); x, y, z = loc
    tube([(x, y, z), (x, y, z + h * .6)], .0011, t); shrub(m, (x, y, z + h * .36), h * .34, 900, seed, .0065, 1.25)

def scale_model(state, scale=1 / 50, loc=(0, 0, 0), rot=0):
    """Maquette posée sur son socle."""
    x, y, z = loc; mt = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(scale, 4) @ Matrix.Translation((-7, -4.5, 0))
    B = Mesh(); base = mat('carton', (.80, .78, .73), .9) if state == 'blanc' else mat('socle', (.62, .60, .55), .9)
    B.box(wood('chant', (.35, .2, .1), (.6, .4, .22), (1, 9, 9), .4), -4, 18, -8, 12.5, -.9, -.35); B.box(base, -4, 18, -8, 12.5, -.35, -.05); B.done(mt, .03)
    M = Mesh()
    if state == 'blanc':
        w = mat('carton plume', (.84, .83, .80), .85); bois = wood('placage', (.30, .15, .07), (.50, .29, .15), (9, 9, 1), .8); v = glass('rhodoid', (.80, .90, .93)); fr = mat('cadre', (.10, .11, .12), .5)
        shell(M, w, w); slabs(M, w); M.box(w, 0, 14, 0, 9, -.05, .02); windows(M, fr, v)
        for i in range(17): M.box(bois, 4.35 + i * .12, 4.42 + i * .12, -.09, 0, 3.5, 6.4)
        M.box(bois, 5.25, 6.25, .08, .14, 0, 2.55); M.box(v, 9, 14.3, -.32, -.28, 3.5, 4.5); M.box(v, 14.28, 14.32, -.3, 9, 3.5, 4.5)
        M.box(mat('deck', (.46, .27, .14), .7), .0, 9, -3, -.0, -.05, .1); M.box(mat('eau', (.18, .42, .50), .08), 1, 8.4, -6.8, -3.8, -.05, .0)
        M.box(w, .8, 8.6, -7, -6.8, -.05, .1); M.box(w, .8, 8.6, -3.8, -3.6, -.05, .1); M.box(w, .8, 1, -6.8, -3.8, -.05, .1); M.box(w, 8.4, 8.6, -6.8, -3.8, -.05, .1)
        for i in range(4): M.box(w, 10.4, 12.4, -7.8 + i * 1.9, -6.3 + i * 1.9, -.05, .03)
        for i, (tx, ty, th) in enumerate(((-2.4, -5.5, .085), (-2.6, 2, .10), (16, -5.8, .075), (16.4, 3, .095), (-2, 9.5, .08), (12.8, 11, .09))): mini_tree(mt @ Vector((tx, ty, -.05)), th, i)
    M.done(mt, .02); return mt

def rebars(mt, scale=1.0):
    """Aciers : attentes en tête de poteaux et nappe de dalle en cours de pose."""
    st = mat('acier', (.30, .15, .08), .62, .75); L = []
    for x in (0, 4.4, 8.75):
        for y in (0, 4.4, 8.75):
            for a in (.05, .2):
                for b in (.05, .2): L.append([(x + a, y + b, 6.3), (x + a, y + b, 7.35 + rnd.random() * .06)])
            for k in range(3): z = 6.55 + k * .25; L.append([(x + .04, y + .04, z), (x + .21, y + .04, z), (x + .21, y + .21, z), (x + .04, y + .21, z), (x + .04, y + .04, z)])
    for x in (13.75,):
        for y in (0, 4.4, 8.75):
            for a in (.05, .2):
                for b in (.05, .2): L.append([(x + a, y + b, 3.4), (x + a, y + b, 4.45)])
    tube(L, .014, st, mt, 1); g = []
    for i in range(24): g.append([(9.3 + i * .2, .1, 3.57), (9.3 + i * .2, 8.9, 3.57)])
    for i in range(44): g.append([(9.1, .2 + i * .2, 3.585), (14, .2 + i * .2, 3.585)])
    tube(g, .011, st, mt, 1)

# ------------------------------------------------------------------ scènes
def ecouter():
    desk()
    sheet(.594, .42, image_mat('plan', tex('plan.png')), (.12, .20, .0006), 14, .0015, 2)
    notebook((-.02, 0, .002), -8); pencil((.045, -.075, .0125), 38); tape((.205, -.02, .001), 118); cup((-.225, .13, 0)); keys((.165, -.125, .0005))
    camera((.05, -.50, .40), (.012, .018, 0), 47, (.05, .0, .01), 4.5)

def concevoir():
    desk()
    sheet(.841, .594, image_mat('facade', tex('facade.png')), (-.16, .06, .0005), 8, .001, 1); sheet(.841, .594, image_mat('plan', tex('plan.png')), (.12, -.06, .0012), -7, .001, 3)
    scale_model('blanc', 1 / 50, (0, .06, .0195), -24)
    pencil((.17, -.27, .002), 25, (.06, .10, .2)); steel_ruler((-.36, -.20, .0018), -14); roll((-.42, .36, 0), 12, .7, .026)
    camera((-.36, -.66, .37), (0, .02, .055), 50, (-.02, -.06, .07), 5.0)

def calculer():
    desk(.97)
    sheet(.841, .594, image_mat('plan', tex('plan.png')), (.04, -.04, .0008), 9, .001, 3)
    mt = scale_model('structure', 1 / 50, (0, .06, .0195), -24); M = Mesh(); c = concrete('beton', (.40, .39, .37), (.56, .545, .52), .9)
    skeleton(M, c); M.box(c, 0, 14, 0, 9, -.05, .05); M.box(c, -.4, 14.4, -.4, 9.1, 3.2, 3.5)
    for i in range(9): M.box(c, 5 + i * .3, 5.3 + i * .3, 4.7, 5.9, i * .355, (i + 1) * .355)
    M.done(mt, .015); rebars(mt)
    # calculatrice
    k = Matrix.Translation((.015, -.262, .001)) @ Matrix.Rotation(math.radians(-38), 4, 'Z'); M = Mesh(); M.box(mat('calc', (.035, .04, .05), .42), -.038, .038, -.075, .075, 0, .012); M.done(k, .004, True)
    M = Mesh(); M.box(mat('ecran', (.30, .36, .30), .12), -.031, .031, .038, .063, .0118, .0125)
    a, b, o = mat('t1', (.62, .62, .60), .5), mat('t2', (.14, .15, .17), .5), mat('t3', (.72, .40, .06), .5)
    for r in range(6):
        for q in range(5): M.box(o if (r, q) == (5, 4) else a if r > 1 and q < 3 else b, -.031 + q * .0128, -.0208 + q * .0128, .022 - r * .0165, .032 - r * .0165, .012, .0152)
    M.done(k, .0012); pencil((.10, -.245, .0015), 20); steel_ruler((-.40, -.17, .0014), -20)
    camera((-.36, -.66, .37), (-.012, -.005, .045), 47, (-.02, -.05, .06), 6.3)

def autoriser():
    desk()
    sheet(.841, .594, image_mat('facade', tex('facade.png')), (.16, .22, .0004), -11, .001, 5)
    k = Matrix.Translation((-.03, 0, .0014)) @ Matrix.Rotation(math.radians(9), 4, 'Z'); M = Mesh(); bleu = mat('chemise', (.045, .085, .16), .6)
    M.box(bleu, -.112, .112, -.157, .157, 0, .002); M.done(k, .0008); M = Mesh(); pa = mat('papier', (.86, .85, .81), .85)
    for i in range(16): d = rnd.uniform(-.0012, .0012); M.box(pa, -.105 + d, .105 + d, -.1485 - d, .1485 - d, .002 + i * .0008, .0027 + i * .0008)
    M.done(k, 0); sheet(.21, .297, image_mat('dossier', tex('dossier.png')), (-.03, 0, .0165), 9, .0008, 4)
    # tampon en bois et encreur
    b = wood('tampon', (.22, .09, .035), (.46, .22, .10), (9, 9, 1.2), 12, .3, coat=.6); x, y = .155, -.055
    lathe([(0, .004), (.021, .004), (.0225, .007), (.0225, .014), (.020, .018), (.0095, .026), (.0075, .036), (.0095, .048), (.0155, .060), (.0165, .070), (.012, .080), (0, .083)], b, (x, y, 0)); lathe([(0, 0), (.0205, 0), (.0205, .004), (0, .004)], mat('gomme', (.35, .05, .04), .7), (x, y, 0))
    M = Mesh(); M.box(mat('boite', (.05, .05, .055), .35, .6), -.05, .05, -.035, .035, 0, .011); q = Matrix.Translation((.215, .055, .001)) @ Matrix.Rotation(math.radians(-14), 4, 'Z'); M.done(q, .003); M = Mesh(); M.box(mat('encre', (.02, .035, .14), .9), -.043, .043, -.028, .028, .008, .0125); M.done(q, .001)
    # stylo
    noir = mat('laque', (.012, .015, .028), .12, Coat_Weight=1); orr = mat('or', (.80, .55, .22), .22, 1); p, e = Vector((.045, -.20, .0062)), (math.pi / 2, 0, math.radians(-68))
    for pr, m in (([(.0014, 0), (.0042, .016)], orr), ([(.0045, .016), (.0058, .04), (.006, .078)], noir), ([(.0063, .078), (.0063, .082)], orr), ([(.0062, .082), (.0058, .128), (.0045, .136), (0, .137)], noir)): lathe(pr, m, p, 48, e)
    roll((-.36, .26, 0), 24, .62, .024); roll((-.33, .20, 0), 21, .60, .021)
    camera((.10, -.50, .36), (.03, .02, .01), 50, (.04, -.03, .02), 4.5)

def relief(m):
    """Terrain de chantier : bosses, cailloux et touffes d'herbe."""
    from mathutils import noise as nz
    plane(200, m, -.16); v, f, N = [], [], 260; x0, y0, d = -22, -20, .21
    for j in range(N + 1):
        for i in range(N + 1):
            x, y = x0 + i * d, y0 + j * d; q = Vector((x, y, 0)); near = min(1, max(0, max(-x - .6, x - 14.6, -y - .6, y - 9.6)) / 2)
            edge = min(1, min(i, j, N - i, N - j) / 14); h = .13 * nz.fractal(q * .33, 1, 2, 5) + .035 * nz.fractal(q * 2.1, 1, 2, 3)
            rut = -.07 * sum(math.exp(-((x - 9.2 - c - .8 * math.sin(y * .25)) / .17) ** 2) for c in (0, 1.75)) * (y < -1.5)
            v.append((x, y, (h * near + rut) * edge - .17 * (1 - edge)))
    for j in range(N):
        for i in range(N): b = j * (N + 1) + i; f.append((b, b + 1, b + N + 2, b + N + 1))
    mesh('terrain', v, f, m, True); st = concrete('cailloux', (.34, .27, .22), (.52, .44, .37), 4); herbe = leafmat('touffe', (.07, .12, .02), (.20, .24, .06)); r = random.Random(9)
    ms = []
    for k in range(4):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); o = bpy.context.object
        for p in o.data.vertices: p.co *= 1 + .5 * nz.noise(p.co * 1.3 + Vector((k * 9, 0, 0)))
        o.data.materials.append(st); ms.append(o.data); bpy.data.objects.remove(o)
    for _ in range(1500):
        x, y = r.uniform(-14, 24), r.uniform(-14, -.6); o = link(bpy.data.objects.new('c', r.choice(ms))); s = .012 + .055 * r.random() ** 4
        o.location = (x, y, .12 * (nz.fractal(Vector((x, y, 0)) * .33, 1, 2, 5))); o.scale = (s, s * r.uniform(.7, 1.2), s * .6); o.rotation_euler[2] = r.random() * 6
    for k in range(70):
        x, y = r.choice([(r.uniform(-13, -4), r.uniform(-9, 8)), (r.uniform(15, 25), r.uniform(-8, 9))]); shrub(herbe, (x, y, -.02), r.uniform(.12, .32), 130, k, .22, 1.0)

def scaffold(M_, x0, x1, y0, y1, zs, m, deck):
    L, xs = [], [x0 + i * (x1 - x0) / 4 for i in range(5)]
    for x in xs:
        for y in (y0, y1): L.append([(x, y, 0), (x, y, zs[-1] + 1.1)])
        for z in zs: L.append([(x, y0 - .1, z), (x, y1 + .1, z)])
    for z in zs:
        for y in (y0, y1): L.append([(x0 - .15, y, z), (x1 + .15, y, z)])
        for d in (.5, 1.0): L.append([(x0 - .1, y0, z + d), (x1 + .1, y0, z + d)])
        for k in range(3): M_.box(deck, x0 - .1, x1 + .1, y0 + .06 + k * .26, y0 + .29 + k * .26, z + .03, z + .07)
    for a, b in zip(xs[::2], xs[1::2]): L.append([(a, y0 - .03, 0), (b, y0 - .03, zs[0])]); L.append([(b, y0 - .03, zs[0]), (a, y0 - .03, zs[-1])])
    tube(L, .024, m, res=3)

def pile(m, loc, r, h, seed):
    v, f, N, K = [], [], 72, 26; q = random.Random(seed); ph = [q.random() * 6 for _ in range(6)]
    for i in range(K + 1):
        for j in range(N):
            a = j / N * 6.283; t = i / K; rr = r * t * (1 + .10 * math.sin(3 * a + ph[0]) + .05 * math.sin(7 * a + ph[1])); z = h * (1 - t) ** 1.0 * (1 - .25 * math.exp(-t * 9)) + .02 * math.sin(9 * a + t * 20 + ph[2]) * (1 - t) - .02
            v.append((rr * math.cos(a), rr * math.sin(a), z))
    for i in range(K):
        for j in range(N): f.append((i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N))
    o = mesh('tas', v, f, m, True); o.location = loc

def construire():
    world_sky((.10, .25, .60), (.52, .66, .84), (.95, .95, .96), 1.0, .50); sun(42, -128, 4.2, (1, .93, .82), .8)
    terre = ground('laterite', (.36, .17, .085), (.50, .29, .17), 1.0, .9); relief(terre); M = Mesh(); bet = concrete(); ag = blocks(); gris = concrete('agglo', (.36, .35, .33), (.50, .485, .455), 2.5); bois = wood('coffrage', (.33, .20, .10), (.60, .42, .24), (1, 8, 8), 1.5, .7, coat=0)
    skeleton(M, bet); M.box(bet, -.4, 14.4, -.4, 9.1, 3.2, 3.5); M.box(bet, -.15, 14.15, -.15, 9.15, -.3, .06)
    shell(M, ag, bet, .15, 5.3, .025); M.box(ag, 5, 5.15, .2, 5, 0, 3.2); M.box(ag, 9, 9.15, .2, 8.8, 0, 3.2)
    for a, b, c, d in RDC_F: M.box(bet, a - .2, b + .2, .015, .18, d, d + .2)
    # étais sous la dalle de l'étage et coffrage de rive
    et = mat('etai', (.62, .16, .05), .5, .3); E = []
    for x in (10, 11.2, 12.4, 13.2):
        for y in (1.2, 3): E += [[(x, y, 0), (x, y, 3.2)]]
    for x in (1.4, 2.6, 3.8): E += [[(x, 1.4, 0), (x, 1.4, 3.2)], [(x, 5.6, 3.5), (x, 5.6, 6.0)]]
    tube(E, .03, et); rebars(Matrix.Identity(4))
    scaffold(M, -.2, 7.6, -1.55, -.55, (1.9, 3.75), mat('tubes', (.50, .51, .52), .42, .85), bois)
    # approvisionnement : agglos, planches, sacs, aciers
    for px, py, n in ((10.2, -4.6, 5), (12.3, -4.2, 4), (12.0, -6.2, 2)):
        M.box(bois, px - .05, px + 1.25, py - .05, py + 1.05, 0, .12)
        for i in range(3):
            for j in range(5):
                for k in range(n): q = rnd.uniform(-.004, .004); M.box(gris, px + i * .41 + q, px + i * .41 + .398 + q, py + j * .205, py + j * .205 + .198, .12 + k * .203, .12 + k * .203 + .198)
    for i in range(9): M.box(bois, 3.4 + rnd.uniform(-.1, .1), 7.2 + rnd.uniform(-.1, .1), -5.6 + (i % 3) * .24, -5.38 + (i % 3) * .24, .05 + (i // 3) * .05, .09 + (i // 3) * .05)
    for x in (-1.6, .5, 2.8): M.box(bois, x, x + .09, -6.7, -5.7, -.14, .035)
    M.done(None, .008)
    tube([[(-2 + rnd.uniform(-.1, .1), -6.45 + (i % 13) * .021, .047 + .02 * (i // 13)), (3.2 + rnd.uniform(-.1, .1), -6.42 + (i % 13) * .021, .047 + .02 * (i // 13))] for i in range(52)], .0095, mat('ha', (.20, .17, .15), .55, .7), res=1)
    sable = ground('sable', (.60, .44, .27), (.72, .57, .38), 3, .5); pile(sable, (-2.6, -3.6, 0), 1.9, 1.15, 1); grav = ground('gravier', (.30, .29, .28), (.48, .47, .45), 6, 1.0); pile(grav, (16.8, -2.4, 0), 1.7, .95, 2)
    # bétonnière simple, brouette
    org = mat('betonniere', (.78, .30, .03), .45); acn = mat('acn', (.08, .08, .085), .5, .5)
    lathe([(.0, 0), (.30, .02), (.42, .25), (.42, .50), (.22, .86), (.20, .86), (.40, .50), (.40, .26), (0, .05)], org, (.2, -4.4, .62), 48, (math.radians(38), 0, math.radians(25)))
    tube([[(-.35, -4.9, 0), (-.25, -4.4, 1.0), (.65, -4.2, 1.0), (.75, -4.7, 0)], [(-.35, -3.9, 0), (-.25, -4.4, 1.0)], [(.75, -3.7, 0), (.65, -4.2, 1.0)]], .035, acn)
    vege = leafmat('veg', (.035, .085, .018), (.10, .17, .035)); tr = mat('tronc', (.24, .18, .13), .9)
    palm(tr, vege, (-7.5, 14, 0), 8.5, 1, 26, 1.15); palm(tr, vege, (19.5, 15, 0), 9.5, 2, 26, 1.15); palm(tr, vege, (23, 11, 0), 7.5, 5, 24, 1.05)
    for i in range(74): x = -46 + i * 1.9; shrub(vege, (x, 24 + 3 * math.sin(i * 2.1), 0), 2.1 + 1.1 * abs(math.sin(i * 1.7)), 1500, i, .30, 1.15)
    camera((-4.6, -15.6, 2.2), (6.5, 1.0, 2.75), 29)

def transats():
    M = Mesh(); b = wood('teck', (.24, .12, .055), (.46, .28, .15), (9, 9, 2), 1, .5); c = mat('coussin', (.80, .78, .73), .95)
    for x in (2.2, 4.4):
        M.box(b, x, x + .68, -2.9, -1.0, .28, .33); M.box(c, x + .03, x + .65, -2.88, -1.65, .33, .42)
        for lx in (x + .02, x + .60):
            for ly in (-2.85, -1.1): M.box(b, lx, lx + .06, ly, ly + .06, .05, .28)
        for i in range(8): M.box(c, x + .03, x + .65, -1.66 + i * .075, -1.56 + i * .075, .33 + i * .062, .43 + i * .062)
    M.box(b, 3.35, 3.8, -2.0, -1.55, .05, .45); M.done(None, .015)

def livrer():
    world_sky((.10, .20, .46), (.86, .56, .34), (.86, .56, .44), 1.15, .50, (1.7, .80, .28), (-.85, .7, .06)); sun(9, 205, 1.6, (1, .66, .38), 3)
    terre = ground('terre', (.06, .085, .025), (.09, .12, .04), 1); plane(160, terre)
    blanc = plaster(); fonce = mat('acrotere', (.035, .038, .044), .5); bois = wood('bardage', (.17, .07, .028), (.38, .18, .08), (9, 9, .9), .9, .42); alu = mat('alu noir', (.022, .024, .028), .35, .5); v = glass()
    M = Mesh(); shell(M, blanc, blanc); M.box(blanc, 0, 14, 0, 9, -.3, .05); M.box(blanc, -.4, 14.4, -.6, 9.1, 3.2, 3.5); M.box(blanc, -.6, 9.6, -.8, 9.2, 6.4, 6.62); M.box(fonce, -.66, 9.66, -.86, 9.26, 6.62, 6.78)
    M.done(None, .012); M = Mesh(); windows(M, alu, v)
    for i in range(17): M.box(bois, 4.35 + i * .12, 4.42 + i * .12, -.07, 0, 3.5, 6.4)
    M.box(fonce, 4.3, 6.4, -.012, .0, 3.5, 6.4)
    for i in range(20): M.box(bois, 6.5 + i * .12, 6.57 + i * .12, -.07, 0, .05, 3.2)
    M.box(fonce, 6.46, 8.9, -.012, 0, .05, 3.2)
    M.box(bois, 5.25, 6.25, .07, .13, .05, 2.55); M.box(mat('poignee', (.7, .7, .7), .25, 1), 5.38, 5.41, .0, .03, .6, 2.0)
    M.box(v, 9.1, 14.35, -.50, -.48, 3.55, 4.5); M.box(v, 14.30, 14.32, -.5, 9, 3.55, 4.5); M.box(alu, 9.1, 14.35, -.51, -.47, 4.5, 4.54); M.box(alu, 14.29, 14.33, -.5, 9, 4.5, 4.54)
    # intérieurs simples, visibles à travers les vitres
    mur = mat('mur int', (.72, .62, .50), .9); sol = wood('parquet', (.25, .13, .06), (.45, .27, .14), (1, 8, 8), 1, .35); tissu = mat('tissu', (.55, .50, .43), .95); ride = mat('rideau', (.85, .80, .70), .9, Transmission_Weight=0)
    M.box(sol, .2, 13.8, .2, 8.8, .05, .07); M.box(sol, .2, 8.8, .2, 8.8, 3.5, 3.52); M.box(mur, .2, 9, 5, 5.1, .05, 3.2); M.box(mur, 9, 9.1, .2, 8.8, .05, 3.2); M.box(mur, 5, 5.1, .4, 5, .05, 3.2); M.box(mur, .2, 8.8, 4.6, 4.7, 3.5, 6.4); M.box(mur, 4.3, 4.4, .3, 4.6, 3.5, 6.4); M.box(mur, 9.1, 13.8, 5, 5.1, .05, 3.2)
    M.box(tissu, 1.2, 3.8, 3.2, 4.0, .07, .5); M.box(tissu, 1.2, 3.8, 3.8, 4.05, .3, .95); M.box(bois, 1.7, 3.1, 1.9, 2.5, .3, .36); M.box(bois, 10.2, 12.6, 2, 3, .75, .8); M.box(tissu, 1.0, 3.2, 2.4, 4.4, 3.6, 4.1)
    M.box(fonce, 1.4, 3.4, 4.96, 5.0, 1.3, 2.4); M.box(tissu, 10.8, 11.8, 4.96, 5, 1.5, 2.2)
    M.done(None, .006); vr, fr = [], []
    for x0, x1, z0, z1 in ((.85, 1.5, .08, 2.6), (3.75, 4.35, .08, 2.6), (.85, 1.35, 3.53, 6.0), (3.25, 3.75, 3.53, 6.0)):
        for i in range(41): x = x0 + (x1 - x0) * i / 40; y = .42 + .05 * math.sin(i * 1.15); vr += [(x, y, z0), (x, y, z1)]
        b = len(vr) - 82; fr += [(b + 2 * i, b + 2 * i + 2, b + 2 * i + 3, b + 2 * i + 1) for i in range(40)]
    mesh('rideaux', vr, fr, ride, True)
    W = (1, .67, .36); transats()
    for p, e in (((2.6, 2.6, 2.9), 170), ((6.8, 2.5, 2.9), 60), ((11.5, 2.6, 2.9), 150), ((2.4, 2.4, 6.1), 130), ((7, 2.4, 6.1), 90)): point(p, e, W, .15)
    # spots en sous-face et appliques
    led = mat('led', (1, .8, .55), Emission_Color=(1, .72, .42), Emission_Strength=14)
    for x in (1.2, 3.4, 5.6, 7.8, 10.2, 12.8): lathe([(0, 0), (.045, 0)], led, (x, -.3, 3.194), 24); point((x, -.3, 3.12), 9, W, .03)
    for x in (1, 3.2, 5.4, 7.6): lathe([(0, 0), (.045, 0)], led, (x, -.45, 6.394), 24); point((x, -.45, 6.32), 8, W, .03)
    # terrasse, piscine, allée
    X0, X1, Y0, Y1 = .6, 8.8, -7.6, -4.2; M = Mesh(); deck = wood('deck', (.17, .085, .042), (.36, .20, .11), (1.2, 12, 12), 1, .5, .14)
    pierre = concrete('margelle', (.52, .49, .44), (.66, .63, .57), 2); M.box(deck, -.4, 9.4, -3.5, 0, -.2, .05)
    for a, b, c, d in ((X0 - .45, X1 + .45, Y0 - .45, Y0), (X0 - .45, X1 + .45, Y1, Y1 + .45), (X0 - .45, X0, Y0, Y1), (X1, X1 + .45, Y0, Y1)): M.box(pierre, a, b, c, d, -.3, .04)
    for i in range(8): M.box(pierre, 10.2, 13.2, -10.6 + i * 1.32, -9.4 + i * 1.32, -.1, .035)
    M.done(None, .012)
    def carreau(G, p):
        br = G.t.nodes.new('ShaderNodeTexBrick'); G.put(br.inputs['Vector'], G.coord()); br.offset = 0; br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = .15; br.inputs['Row Height'].default_value = .15; br.inputs['Mortar Size'].default_value = .004
        br.inputs['Color1'].default_value = (.05, .30, .40, 1); br.inputs['Color2'].default_value = (.09, .40, .50, 1); br.inputs['Mortar'].default_value = (.4, .55, .6, 1); G.put(p.inputs['Base Color'], br.outputs[0]); G.put(p.inputs['Emission Color'], br.outputs[0]); p.inputs['Emission Strength'].default_value = .55
    car = mat('carreaux', rough=.3, build=carreau); M = Mesh(); M.box(car, X0, X1, Y0, Y1, -1.5, -1.4)
    for a, b, c, d in ((X0 - .1, X1 + .1, Y0 - .1, Y0), (X0 - .1, X1 + .1, Y1, Y1 + .1), (X0 - .1, X0, Y0, Y1), (X1, X1 + .1, Y0, Y1)): M.box(car, a, b, c, d, -1.5, -.02)
    M.done(None, 0)
    eau = glass('eau', (.78, .95, .97)); G = Graph(eau.node_tree); nb = G.bump(G.noise(G.coord(), 2.6, 4, .5, .6), .22, .05)
    for n in eau.node_tree.nodes:
        if n.type in ('BSDF_GLOSSY', 'FRESNEL'): G.put(n.inputs['Normal'], nb)
    mesh('eau', [(X0, Y0, -.09), (X1, Y0, -.09), (X1, Y1, -.09), (X0, Y1, -.09)], [(0, 1, 2, 3)], eau)
    # le sol est percé sous le bassin
    bpy.data.objects['sol'].hide_render = True; a = 160
    mesh('terrain', [(-a, -a, -.02), (a, -a, -.02), (a, a, -.02), (-a, a, -.02), (X0 - .3, Y0 - .3, -.02), (X1 + .3, Y0 - .3, -.02), (X1 + .3, Y1 + .3, -.02), (X0 - .3, Y1 + .3, -.02)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], terre)
    herbe = leafmat('herbe', (.07, .16, .022), (.16, .28, .05), .4)
    lawn(herbe, -12, 38, -14, 14, lambda x, y: (x > 24 and y < -4) or (-1.0 < x < 14.6 and y > 0) or (-.5 < x < 9.5 and y > -3.6) or (X0 - .5 < x < X1 + .5 and Y0 - .5 < y < Y1 + .5) or (10.1 < x < 13.3 and -10.7 < y < 0 and False), 3000)
    vege = leafmat('veg', (.03, .075, .016), (.085, .15, .03)); ag = leafmat('agave', (.07, .15, .07), (.13, .23, .10), .15); tr = mat('tronc', (.22, .16, .11), .9)
    palm(tr, vege, (-4.6, .5, 0), 7.2, 1, 26, 1.1); palm(tr, vege, (-7.8, 5.5, 0), 8.6, 2, 26, 1.1); palm(tr, vege, (17.6, 1.5, 0), 7.8, 5, 26, 1.15); palm(tr, vege, (20.5, 8, 0), 9, 7, 24, 1.1)
    for i, (x, y, r) in enumerate(((-1.6, -4.4, .7), (-1.9, -6.2, .55), (9.75, -1.0, .5), (14.9, -1.5, .75), (15.4, .6, .6), (-1.3, -1.5, .6))): agave(ag, (x, y, 0), r, 28, i)
    for i, (x, y, r) in enumerate(((9.9, -2.4, .42), (13.6, -.7, .4), (9.8, -.2, .35), (-2.8, -2.6, .7), (15.8, -3.2, .6), (-3.2, -7.4, .6))): shrub(vege, (x, y, 0), r, 1900, i, .07, .85)
    for i in range(66): shrub(vege, (-40 + i * 1.7, 15 + 1.4 * math.sin(i * 1.9), 0), 1.7 + .8 * abs(math.sin(i * 1.3)), 1600, i + 50, .24, 1.1)
    for x, y in ((-1.9, -5.3), (9.75, -1.7), (14.7, -2.4), (-3.2, -3.4)): point((x, y, .12), 5, W, .03)
    camera((-4.6, -15.4, 2.15), (6.1, 0, 2.55), 28); S.view_settings.exposure = .5

# ------------------------------------------------------------------ onze casques
ROLES = [0, 1, 2, 2, 2, 3, 4, 4, 5, 6, 7]
OR, BL, BE = (.80, .44, .045), (.86, .86, .84), (.035, .10, .26)
COL = [BL, BL, OR, OR, BE, BE, BL, OR]

def helmet_mesh():
    """Coque : calotte avec trois nervures, visière à l'avant (-y), rebord."""
    v, f = [], []; N, K = 160, 60
    for i in range(K + 1):
        for j in range(N):
            a = j / N * 6.28318; ca, sa = math.cos(a), math.sin(a); front = max(0, -sa)
            if i <= 48:
                t = i / 48 * 1.5; r = math.sin(t) ** .94; z = .142 * math.cos(t) ** .86 if t < 1.5 else 0
                x, y = .108 * r * ca, .137 * r * sa
                w = lambda c, s: math.exp(-((x - c) / s) ** 4); fade = max(0, min(1, (z - .035) / .035)); fade = fade * fade * (3 - 2 * fade)
                z += fade * (.0085 * w(0, .017) + .0045 * (w(.047, .009) + w(-.047, .009)))
            else:
                t = (i - 48) / 12; q = .009 + .036 * front ** 2.2; base = math.sin(1.5) ** .94
                x, y = (.108 * base + q * t) * ca, (.137 * base + q * t) * sa
                z = .142 * math.cos(1.5) ** .86 * (1 - t) ** 2 - .010 * t ** 1.4 - .010 * front * t
            v.append((x, y, z))
    for i in range(K):
        for j in range(N): f.append((i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N))
    me = bpy.data.meshes.new('casque'); me.from_pydata(v, [], f); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.validate(); return me

def helmet(me, color, loc, rot, k):
    def f(G, p):
        v = G.coord(); im = G.t.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(ROOT, 'public', 'logo', 'am-mark.png'), check_existing=True); im.extension = 'CLIP'
        ar = im.image.size[0] / im.image.size[1]; h = .036; s = G.add('ShaderNodeSeparateXYZ', v)
        uv = G.add('ShaderNodeCombineXYZ', G.math('ADD', G.math('DIVIDE', s.outputs[0], h * ar), .5), G.math('DIVIDE', G.math('SUBTRACT', s.outputs[2], .042), h), 0.0); G.put(im.inputs[0], uv.outputs[0])
        mask = G.math('MULTIPLY', im.outputs[1], G.math('LESS_THAN', s.outputs[1], 0.0))
        usure = G.ramp(G.noise(G.coord((1, 1, 1)), 26, 8, .7), [(.45, 0), (.75, .16)]); c = G.mix(usure, color, tuple(x * .55 + .06 for x in color))
        G.put(p.inputs['Base Color'], G.mix(mask, c, (.62, .36, .06) if color == BL else (.93, .92, .88)))
        G.put(p.inputs['Roughness'], G.ramp(G.noise(v, 60, 8, .75), [(.35, .24), (.75, .42)])); G.put(p.inputs['Normal'], G.bump(G.noise(v, 420, 2), .03, .0006))
    m = mat('abs', color, .3, build=f, Coat_Weight=.35, Coat_Roughness=.12, Subsurface_Weight=.05, Subsurface_Radius=(.01, .01, .01))
    d = me.copy(); d.materials.append(m); o = link(bpy.data.objects.new('casque', d)); o.location = loc; o.rotation_euler = (0, 0, math.radians(rot)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .003
    noir = mat('sangle', (.03, .03, .033), .7); x, y, z = loc; mt = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rot), 4, 'Z')
    b = tube([(.098 * math.cos(t / 60 * 6.283), .124 * math.sin(t / 60 * 6.283), -.010) for t in range(61)], .010, noir, mt);

def equipe(mobile=False):
    world_image(os.path.join(HDR, 'interior.exr'), .42, 200)
    def mur(G, p):
        v = G.coord(); a = G.noise(v, 1.6, 9, .62); b = G.noise(v, 26, 8, .7); c = G.mix(G.ramp(a, [(.3, 0), (.72, 1)]), (.30, .305, .31), (.45, .45, .445)); c = G.mix(.3, c, G.ramp(b, [(.3, .3), (.7, .65)]), 'OVERLAY')
        G.put(p.inputs['Base Color'], c); G.put(p.inputs['Normal'], G.bump(G.math('ADD', b, a), .22, .008))
    M = Mesh(); M.box(mat('mur', rough=.9, build=mur), -4, 4, .20, .3, -2, 3); bois = wood('etagere', (.20, .10, .045), (.47, .28, .14), (1, 12, 12), 3, .4)
    rows = [(0, 6), (6, 11)] if mobile else [(0, 11)]; pas = .285 if not mobile else .29; me = helmet_mesh(); pos = []
    for r, (a, b) in enumerate(rows):
        z = -r * .44; w = 3; M.box(bois, -w, w, -.19, .2, z - .062, z - .022)
        for k in range(a, b):
            x = (k - (a + b - 1) / 2) * pas; helmet(me, COL[ROLES[k]], (x, 0, z), 14 * math.sin(k * 2.3) + (6 if x < 0 else -6), k); pos.append((k, x, z))
    M.done(None, .003)
    if mobile: area((-1.3, -1.5, 1.6), (0, 0, -.15), .9, 46, (1, .92, .80)); area((1.7, -1.2, .3), (0, 0, -.2), 1.2, 9, (.75, .86, 1)); cam = camera((0, -5.2, .42), (0, 0, -.165), 98)
    else: area((-2.2, -1.7, 1.7), (-.1, 0, 0), 1.3, 95, (1, .92, .80)); area((2.4, -1.4, .7), (.3, 0, 0), 1.3, 22, (.75, .86, 1)); cam = camera((0, -6.4, .66), (0, 0, .135), 70)
    # emplacement de chaque casque dans l'image, en %, pour l'éclairage par fonction
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.view_layer.update(); res = []
    for k, x, z in pos: c = wv(S, cam, Vector((x, 0, z + .055))); res.append({'r': ROLES[k], 'x': round(c.x * 100, 1), 'y': round((1 - c.y) * 100, 1)})
    print('POSITIONS', json.dumps(res))

{'ecouter': ecouter, 'concevoir': concevoir, 'calculer': calculer, 'autoriser': autoriser, 'construire': construire, 'livrer': livrer, 'equipe': equipe, 'equipe-mobile': lambda: equipe(True)}[name]()
S.render.filepath = OUT; bpy.ops.render.render(write_still=True)
