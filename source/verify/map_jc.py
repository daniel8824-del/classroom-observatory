from col import *
from pl import geom,datetime,timezone,eph,ts
from PIL import Image
import json
t=ts.utc(2025,12,11,12);r=np.linalg.norm((eph['jupiter barycenter']-eph['sun']).at(t).position.au);print('r',r)
B={};K={}
for f in L:
    z=np.load(f'jm_{f}.npz');m=iof(f,z['m'],r);lat=np.nanmedian(m,1);K[f]=float(z['k'])
    good=np.where(np.isfinite(m).mean(1)>.98)[0];a,b=good[0]+6,good[-1]-6
    m[:a]=np.nanmean(m[a:a+6]);m[b+1:]=np.nanmean(m[b-6:b+1])
    for i in range(30):  # 끝을 부드럽게
        w=i/30;m[a+i]=m[a+i]*w+m[a-1]*(1-w);m[b-i]=m[b-i]*w+m[b+1]*(1-w)
    B[f]=np.nan_to_num(m,nan=np.nanmedian(m));print(f,'I/F 가운데값',np.nanmedian(m),'극 채움',a,b)
rgb=srgb(B);print('lin',np.percentile(rgb,[.5,50,99.5]),rgb.mean((0,1)))
s=1/np.percentile(rgb,99.9);print('scale',s)
im=(np.clip(enc(np.clip(rgb*s,0,1)),0,1)*255+.5).astype('u1');Image.fromarray(im).save('jupmap.png');Image.fromarray(im).resize((1400,700)).save('jupv.png');Image.fromarray(im).save('jup.jpg',quality=90,subsampling=0)
json.dump(dict(K=K,scale=s),open('jc.json','w'))
