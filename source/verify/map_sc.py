from col import *
import json,base64
Z={f:np.load(f'sm_{f}.npz') for f in ('F395N','F467M','F502N','F631N')}
print({f:float(z['k']) for f,z in Z.items()})
lat=Z['F631N']['lat'].ravel();G={}
for f,z in Z.items():
    p=z['p'].ravel().copy();o=np.isfinite(p);print(f,'빈칸',[(lat[i]) for i in range(1,len(lat)) if o[i]!=o[i-1]]);p=np.interp(lat,lat[o],p[o]);G[f]=p
g=srgb(G);r=srgb({f:z['ring'] for f,z in Z.items()});rad=Z['F631N']['r']
print('본체 최대',g.max(0),'중앙',np.median(g,0));
for a,b,n in((76000,90000,'C'),(94000,99000,'B안'),(105000,116000,'B밖'),(118000,121500,'카시니'),(123000,133000,'A')):
    m=(rad>a)&(rad<b);print(n,r[m].mean(0).round(3),Z['F631N']['ring'][m].mean().round(3))
s=1/max(np.percentile(g,99.9),r.max());print('s',s)
np.savez('sc.npz',g=g,r=r,rad=rad,lat=lat,s=s)
