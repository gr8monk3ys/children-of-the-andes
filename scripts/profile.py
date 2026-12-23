"""Ground height along the straight line from the sea at Lima to just past San Pedro de Cajas.
Source: Terrain Tiles on AWS Open Data (terrarium encoding), zoom 11."""
import math, io, json, urllib.request
from pathlib import Path
from PIL import Image
Z=11; cache={}
def h(lat,lon):
    n=2**Z; x=(lon+180)/360*n; r=math.radians(lat); y=(1-math.asinh(math.tan(r))/math.pi)/2*n
    k=(int(x),int(y))
    if k not in cache:
        cache[k]=Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{k[0]}/{k[1]}.png').read())).convert('RGB')
    a,b,c=cache[k].getpixel((int((x-k[0])*256),int((y-k[1])*256)))
    return a*256+b+c/256-32768
L=(-12.0464,-77.0428); S=(-11.250634,-75.861861)
def km(p,q):
    a,b,c,d=map(math.radians,(*p,*q)); return 6371*2*math.asin(math.sqrt(math.sin((c-a)/2)**2+math.cos(a)*math.cos(c)*math.sin((d-b)/2)**2))
D=km(L,S); print('distance',D, 'heights',h(*L),h(*S),h(-11.4192,-75.6892))
N=240; t0,t1=-0.12,1.08; pts=[]
for i in range(N+1):
    t=t0+(t1-t0)*i/N; lat=L[0]+(S[0]-L[0])*t; lon=L[1]+(S[1]-L[1])*t
    pts.append([round(t*D,1),max(0,round(h(lat,lon)))])
print(max(pts,key=lambda p:p[1])); print(pts[:30:3]); json.dump(pts, open(Path(__file__).parents[1] / 'src/profile.json', 'w'))
