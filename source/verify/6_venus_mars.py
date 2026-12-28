import json,numpy as np,skyfield_data
from skyfield.api import Loader
from datetime import datetime,timezone
L=Loader(skyfield_data.get_skyfield_data_path());ts=L.timescale(builtin=True);e=L('de421.bsp');AU=149597870.7;C=173.1446327
r=np.radians;u=lambda a:a/np.linalg.norm(a);R={'Mars':[],'Venus':[]}
for b,ms,lit,limb,lat,lon,tilt in json.load(open('pl.json')):
    t=ts.from_datetime(datetime.fromtimestamp(ms/1000,timezone.utc));E=e['earth'].at(t).position.au
    tau=0
    for _ in range(4):
        tb=ts.tdb_jd(t.tdb-tau);P=e['mars' if b=='Mars' else 'venus'].at(tb).position.au;tau=np.linalg.norm(P-E)/C
    S=e['sun'].at(tb).position.au;d=tb.tdb-2451545;T=d/36525
    a0,d0,W=(317.68143-.1061*T,52.8865-.0609*T,176.630+350.89198226*d) if b=='Mars' else (272.76,67.16,160.20-1.4813688*d)
    a,q=r(a0),r(d0);p=np.array([np.cos(q)*np.cos(a),np.cos(q)*np.sin(a),np.sin(q)]);N=np.array([-np.sin(a),np.cos(a),0]);M=np.cross(p,N)
    o=u(E-P);s=u(S-P);k=(1+o@s)/2;la=np.degrees(np.arcsin(p@o));lo=np.degrees(np.arctan2(o@M,o@N))-W
    Mx=t.M;g=Mx@-o;east=u(np.cross([0,0,1],g));n=np.cross(g,east);pa=lambda v:np.degrees(np.arctan2(Mx@v@east,Mx@v@n))
    w=lambda x:(x+180)%360-180
    R[b].append([(lit-k)*100,w(limb-pa(s)) if k<.995 else 0,lat-la,w(lon-lo),w(tilt-pa(p))])
for b,x in R.items():print(b,len(x),'최대: 빛나는 부분 %, 밝은 쪽 방향각, 위도, 경도, 축 방향각',np.abs(x).max(0).round(4))
