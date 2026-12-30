# Génère le fond de carte de la Côte d'Ivoire (accueil, section chiffres clés).
import json, math
from shapely.geometry import shape, box, Point, mapping
from shapely.ops import unary_union
from shapely.prepared import prep
import os, sys
# Données Natural Earth (domaine public) : télécharger ne_10m_admin_0_countries, ne_10m_rivers_lake_centerlines
# et ne_10m_lakes (.geojson) depuis github.com/nvkelso/natural-earth-vector dans NE_DIR. Nécessite shapely.
# Usage : NE_DIR=./ne/ python3 tools/civ-map.py map.json  (puis recopier le JSON dans src/data/civ-map.ts)
G=os.environ.get('NE_DIR','./ne/')
LON0,LON1,LAT0,LAT1=-9.0,-2.1,3.7,11.0
C=math.cos(math.radians(7.4))
W=1000
K=W/((LON1-LON0)*C)
H=round((LAT1-LAT0)*K)
def P(lon,lat): return ((lon-LON0)*C*K,(LAT1-lat)*K)
def ring(coords):
    pts=[P(*c[:2]) for c in coords]
    out=[];last=None
    for x,y in pts:
        t=(round(x,1),round(y,1))
        if t!=last: out.append(t); last=t
    return 'M'+'L'.join(f'{x:g} {y:g}' for x,y in out)
def polyd(g):
    polys=[g] if g.geom_type=='Polygon' else list(g.geoms)
    s=''
    for p in polys:
        s+=ring(p.exterior.coords)+'Z'
        for i in p.interiors: s+=ring(i.coords)+'Z'
    return s
def lined(g):
    ls=[g] if g.geom_type=='LineString' else [x for x in getattr(g,'geoms',[]) if x.geom_type=='LineString']
    return ''.join(ring(l.coords) for l in ls)
fr=box(LON0-.3,LAT0-.3,LON1+.3,LAT1+.3)
co=json.load(open(G+'ne_10m_admin_0_countries.geojson'))
civ=None;nb=[]
names={'LBR':'Liberia','GIN':'Guinée','MLI':'Mali','BFA':'Burkina Faso','GHA':'Ghana'}
for f in co['features']:
    a=f['properties']['ADM0_A3']
    g=shape(f['geometry'])
    if a=='CIV': civ=g
    elif a in names: nb.append((names[a],g.intersection(fr).simplify(0.012)))
civs=civ.simplify(0.008)
riv=[]
for f in json.load(open(G+'ne_10m_rivers_lake_centerlines.geojson'))['features']:
    g=shape(f['geometry'])
    if g.intersects(civ.buffer(0.05)):
        n=f['properties'].get('name')
        if n in ('Cess','Mouhoun','St. Paul'): continue
        riv.append((n,g.intersection(civ.buffer(0.02)).simplify(0.01)))
lakes=[]
for f in json.load(open(G+'ne_10m_lakes.geojson'))['features']:
    g=shape(f['geometry'])
    if g.intersects(civ) and g.area>0.03: lakes.append((f['properties'].get('name'),g.simplify(0.005)))
# dots (hex grid) inside CIV
pc=prep(civ.buffer(-0.02))
S=12.5
dots=[]
inv=lambda x,y:(x/(C*K)+LON0, LAT1-y/K)
row=0;y=S/2
while y<H:
    x=S/2+(S/2 if row%2 else 0)
    while x<W:
        if pc.contains(Point(*inv(x,y))): dots.append(f'{round(x)},{round(y)}')
        x+=S
    y+=S*0.866;row+=1
out={'w':W,'h':H,'lon0':LON0,'lat1':LAT1,'k':round(K,4),'c':round(C,6),
 'civ':polyd(civs),
 'neighbors':[{'name':n,'d':polyd(g)} for n,g in nb if not g.is_empty],
 'rivers':[{'name':n,'d':lined(g)} for n,g in riv if not g.is_empty],
 'lakes':[{'name':n,'d':polyd(g)} for n,g in lakes],
 'dots':';'.join(dots)}
print(len(dots), H, {k:len(v) if isinstance(v,str) else 0 for k,v in out.items()})
open(sys.argv[1] if len(sys.argv)>1 else 'map.json','w').write(json.dumps(out,ensure_ascii=False))
