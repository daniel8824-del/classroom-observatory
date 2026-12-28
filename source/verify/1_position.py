import json,sys,numpy as np,warnings;warnings.filterwarnings('ignore')
from skyfield.api import Loader,wgs84,Star
import skyfield_data
L=Loader(skyfield_data.get_skyfield_data_path());ts=L.timescale(builtin=True);e=L('de421.bsp')
D=json.load(open(f'dump_{sys.argv[1]}.json'));R=D['R'];res={}
from datetime import datetime,timezone
import collections
G=collections.defaultdict(list)
for r in R:G[r['n']].append(r)
sep=lambda a1,z1,a2,z2:np.degrees(2*np.arcsin(np.sqrt(np.sin(np.radians(a1-a2)/2)**2+np.cos(np.radians(a1))*np.cos(np.radians(a2))*np.sin(np.radians(z1-z2)/2)**2)))*3600
for n,rs in G.items():
    t=ts.from_datetimes([datetime.fromtimestamp(r['t']/1000,timezone.utc) for r in rs]);o=e['earth']+wgs84.latlon(rs[0]['lat'],rs[0]['lon'],elevation_m=40)
    for k,(ra,dec,b,km) in D['T'].items():
        tg=Star(ra_hours=ra/15,dec_degrees=dec) if not b else e[{'Saturn':'saturn barycenter','Jupiter':'jupiter barycenter','Moon':'moon'}[b]]
        ap=o.at(t).observe(tg).apparent();alt,az,d=ap.altaz();al,_,_=ap.altaz(temperature_C=10,pressure_mbar=1010)
        A=np.array([r['b'][k] for r in rs]);m=al.degrees>15
        s=sep(A[m,0],A[m,1],al.degrees[m],az.degrees[m]);x=res.setdefault(k,[[],[],[]]);x[0]+=list(s);x[2]+=[2000+(r["t"]/864e5-10957)/365.25 for r,q in zip(rs,m) if q]
        if b:x[1]+=list((A[m,2]/(np.degrees(np.arctan(km/d.km[m]))*3600)-1)*1e6)
P=[]
for k,x in res.items():
    s=np.array(x[0]);print(f'{k:6s} n={len(s)} 중앙 {np.median(s):9.2f}" 95% {np.percentile(s,95):9.2f}" 최대 {s.max():9.2f}"',('각지름 ppm 최대 %.1f'%np.abs(x[1]).max()) if x[1] else '')
json.dump({k:[round(float(v),3) for v in x[0]] for k,x in res.items()},open(f'res_{sys.argv[1]}.json','w'))
def st(q):q=np.array(q);return [len(q),round(float(np.median(q)),1),round(float(np.percentile(q,95)),1),round(float(q.max()),1)]
T={}
for nm,ks in (('별과 먼 천체 16개',[k for k in res if k not in('sat','jup','moon')]),('토성',['sat']),('목성',['jup']),('달',['moon'])):
    s=np.concatenate([res[k][0] for k in ks]);y=np.concatenate([res[k][2] for k in ks]);T[nm]=dict(all=st(s),now=st(s[y<2027]),later=st(s[y>=2027]));print(nm,T[nm])
json.dump(T,open(f'tab_{sys.argv[1]}.json','w'),ensure_ascii=False)
