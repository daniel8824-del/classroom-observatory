from pl import *
import glob
S=json.load(open('op_ifcu.json'));V=['09','10','11','12','13','14','15','16'];F=['F395N','F467M','F502N','F631N','F658N']
W,H=2048,1024;lon=(np.arange(W)+.5)/W*2*np.pi;be=np.pi/2-(np.arange(H)+.5)/H*np.pi  # 동경 0..360, 매개 위도
q=P['J'];ax=np.array([q['a'],q['a'],q['c']]);cb,sb=np.cos(be)[:,None],np.sin(be)[:,None]
X=np.stack([cb*np.cos(lon)*q['a'],cb*np.sin(lon)*q['a'],np.broadcast_to(sb*q['c'],(H,W))],-1);N=X/ax**2;N/=np.linalg.norm(N,axis=-1,keepdims=True)
from scipy.ndimage import map_coordinates
def one(r):
    a,cd,t,h=img(r['k']);
    (hh,_),(s,_)=hdr(r['k']);pf=s.get('PHOTFLAM',h.get('PHOTFLAM'));bu=s.get('BUNIT')
    g=geom('J',t);c=center('J',a,cd,g);k=206264.806/g['dist'];e=X@g['E']*k;n=X@g['N']*k;ic=np.linalg.inv(cd)
    x=ic[0,0]*e+ic[0,1]*n+c[0];y=ic[1,0]*e+ic[1,1]*n+c[1];mu=N@g['obs'];m0=N@g['sun'];ok=(mu>.2)&(m0>.15)
    v=map_coordinates(a,[y,x],order=1)*ok;return dict(v=v.astype('f4'),mu=mu.astype('f4'),m0=m0.astype('f4'),ok=ok,pf=pf,bu=bu,t=t.isoformat(),cml=g['cml'],k=r['k'],exp=h['EXPTIME'],c=c,px=abs(np.linalg.det(cd)))
f=sys.argv[1];R=[r for v in V for r in S if r['k'].split('/')[-1][4:6]==v and r['f']==f and r['t']=='JUPITER-MAPS'];seen=set();R=[r for r in R if not(r['k'].split('/')[-1][4:6] in seen or seen.add(r['k'].split('/')[-1][4:6]))]
D=[one(r) for r in R]
print(f,len(D),D[0]['bu'],D[0]['pf'],[ (round(float(d['c'][0]),1),round(float(d['c'][1]),1)) for d in D])
best=None
for kk in np.arange(.6,1.15,.02):
    es=[]
    for i in range(len(D)):
        for j in range(i+1,len(D)):
            A,B=D[i],D[j];o=A['ok']&B['ok'];o[:150]=0;o[-150:]=0
            if o.sum()<20000:continue
            c=lambda d:d['v'][o]/(d['m0'][o]**kk*d['mu'][o]**(kk-1));es.append(np.std(np.log(np.maximum(c(A),1)/np.maximum(c(B),1))))
    e=np.mean(es)
    if best is None or e<best[0]:best=(e,kk)
kk=best[1];num=np.zeros((H,W));den=np.zeros((H,W))
for d in D:
    w=np.where(d['ok'],np.clip(d['mu']-.2,0,1)**3+1e-6,0);num+=w*np.where(d['ok'],d['v']/(np.maximum(d['m0'],.1)**kk*np.maximum(d['mu'],.1)**(kk-1)),0);den+=w
m=num/np.maximum(den,1e-12);m[den<=0]=np.nan
# 단위 e-/s (BUNIT 확인) -> 플럭스/arcsec2
fac=D[0]['pf']/D[0]['px']/(1 if 'S' in str(D[0]['bu']).upper().split('/')[-1:][0] else D[0]['exp'])
np.savez_compressed(f'jm_{f}.npz',m=(m*fac).astype('f4'),k=kk,e=best[0]);json.dump([{x:d[x] for x in('k','t','cml')} for d in D],open(f'jm_{f}.json','w'));print(f,'k',kk,'겹침 차이',best[0],'빈칸',np.isnan(m).mean(),np.nanmedian(m*fac))
