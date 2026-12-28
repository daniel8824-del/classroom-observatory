import sys;sys.path.insert(0,'/tmp/hst')
import json,os;os.chdir('/tmp/hst');sys.argv=['x']
from pl import *
R=[]
for i,d,ti,st,c3,c2,E,N,o,dist in json.load(open('/tmp/val/geo.json')):
    g=geom('J' if i=='jup' else 'S',datetime.fromisoformat(d.replace('Z','+00:00')))
    pa=lambda e,n:math.degrees(math.atan2(e,n))
    R.append((i,d,ti-g['De'],st-math.degrees(math.asin(g['sun'][2])),(c3-g['cml']+180)%360-180,((pa(E[2],N[2])-pa(g['E'][2],g['N'][2])+180)%360-180),dist/g['dist']-1))
for r in R[:4]:print(r)
for b in('jup','sat'):
    q=np.array([r[2:] for r in R if r[0]==b]);print(b,len(q),'최대 |차이|: 기울기, 해 기울기, 가운데 경도, 축 방향각, 거리비',np.abs(q).max(0),'중앙',np.median(np.abs(q),0))
