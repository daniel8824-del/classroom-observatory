# 지도를 만들 때 쓰지 않은 허블 사진과 셰이더가 그린 그림을 견준다
from pl import *
from col import *
from PIL import Image
from scipy.ndimage import map_coordinates,shift,gaussian_filter
import subprocess
HALF={'J':30.,'S':26.}
def hub(n,PP,v,F,pl):
    S=[r for r in json.load(open(f'op_{PP}.json')) if ('JUP' if pl=='J' else 'SAT') in r['t']];B={};c0=None
    for f in F:
        r=[r for r in S if r['k'].split('/')[-1][4:6]==v and r['f']==f][0];a,cd,t,h=img(r['k']);(hh,_),(s,_)=hdr(r['k']);g=geom(pl,t);c=center(pl,a,cd,g);rs=np.linalg.norm((eph[globals()['P'][pl]['b'] if 0 else ('jupiter barycenter' if pl=='J' else 'saturn barycenter')]-eph['sun']).at(ts.from_datetime(t)).position.au)
        N=900;x=(np.arange(N)+.5-450)/450*HALF[pl];e=-x[None,:].repeat(N,0);nn=-x[:,None].repeat(N,1);ic=np.linalg.inv(cd)
        B[f]=iof(f,map_coordinates(a,[ic[1,0]*e+ic[1,1]*nn+c[1],ic[0,0]*e+ic[0,1]*nn+c[0]],order=1)*s.get('PHOTFLAM',h.get('PHOTFLAM'))/abs(np.linalg.det(cd)),rs)
        if t0.get(n) is None:t0[n]=t;G[n]=g
    return B
t0={};G={}
n,PP,v,pl=sys.argv[1:5];F=['F631N'] if pl=='J' else ['F631N','F502N','F467M'];B=hub(n,PP,v,F,pl);np.savez(f'/tmp/val/v/{n}.npz',**B)
ar=math.degrees(math.atan((142984 if pl=='J' else 273550)/G[n]['dist']))*3600;json.dump([n,t0[n].isoformat().replace('+00:00','Z'),ar,HALF[pl],G[n]['cml'],G[n]['De']],open(f'/tmp/val/v/{n}.json','w'));print(n,t0[n],ar,G[n]['cml'])
