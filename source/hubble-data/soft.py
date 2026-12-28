# 눈으로 볼 때 쓰는 자료: 별을 지운 흐린 빛(sky/*E.jpg, *EW.jpg)과 별 목록(sky/eye.json)
import json,base64,struct,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,grey_opening,zoom,median_filter
from al import tp,F
O='/tmp/obs/out/sky/';RAD=dict(orion=14,m57=.7,m27=3.4,m1=2.8,m97=1.7,m13=7,m2=5,m37=11,n869=9,m51=4.5,m101=9,m81=8,m82=4.5,m104=3.8,m33=18,n4565=6);GAL=('m51','m101','m81','m82','m104','m33','n4565');OPEN=('m37','n869')
disc=lambda r:(lambda y,x:x*x+y*y<=r*r+.5)(*np.mgrid[-r:r+1,-r:r+1])
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);S={}
for k in F:
    a=np.load(k+'.npy');x,y=tp(a,k);r=np.hypot(x,y)*60;G=a[:,2];c=np.where(np.isfinite(a[:,3]),a[:,3],.8)
    drop=np.zeros(len(a),bool)
    if k in GAL:drop|=(r<.12)|((G>14.2)&(r<RAD[k]*.75)&~((k=='m33')&(r>9)))
    V=G+.02704-.01424*c+.2156*c*c-.01426*c**3;bv=np.clip(.83*c-.02,-.4,2.05);H=.25 if k=='orion' else .45
    ok=~drop&(abs(x)<H)&(abs(y)<H)&(V<16.2);i=np.argsort(V[ok]);b=b''.join(struct.pack('<hhBB',int(round(X/.5*32767)),int(round(Y/.5*32767)),int(np.clip(round((v+0)*15),0,255)),int(np.clip(round((q+.5)*90),0,255))) for X,Y,v,q in zip(x[ok][i],y[ok][i],V[ok][i],bv[ok][i]));S[k]=base64.b64encode(b).decode();print(k,ok.sum(),'가장 밝은',V[ok].min().round(2),end=' ')
    if k in OPEN:print();continue
    base=None
    for suf,deg,n2 in ((('',.5,900),) if k=='orion' else (('W',.9,450),('',.42,700))):
        im=np.asarray(Image.open(O+k+suf+'.jpg').convert('RGB'),float)/255;L=lin(im)@[.25,.6,.15];n=L.shape[0];s=n/deg
        px,py=n/2-x*s,n/2-y*s;w=np.ones((n,n));yy,xx=np.mgrid[:n,:n]
        for X,Y,g,d in zip(px,py,G,drop):
            if d or not(-20<X<n+20 and -20<Y<n+20):continue
            R=max(2.2,(17.5-g)*1.3*(1.6 if suf==''else 1))+1.5+(max(0,11-g)*3);x0,x1,y0,y1=int(max(0,X-R)),int(min(n,X+R+2)),int(max(0,Y-R)),int(min(n,Y+R+2))
            if k=='orion':R=min(R,9 if g>6 else 21)
            w[y0:y1,x0:x1][np.hypot(xx[y0:y1,x0:x1]-X,yy[y0:y1,x0:x1]-Y)<R]=0
        if k in('m13','m2'):w[np.hypot(xx-n/2,yy-n/2)/s*60<3.2]=1
        f=grey_opening(L,footprint=disc(3 if suf=='W' else 4 if k!='m57' else 6));q=5 if suf=='W' else 7;m=gaussian_filter(f*w,q)/np.maximum(gaussian_filter(w,q),1e-3);f=np.where(w>0,f,m);f=gaussian_filter(f,(4 if suf=='W' else 3.2)/3600*s)
        if k=='m57' and suf=='':
            # 고리성운은 눈이 가장 잘 느끼는 산소 빛(허블 F502N)으로 바꾼다. 조사 사진은 가운데 구멍까지 하얗게 넘쳤다
            h=np.asarray(Image.open('/tmp/obs/out/hst/m57_f502n.jpg').convert('L'),float)/255;q0=dict(lo=-.00303654,soft=.0124949,hi=2.56666);h=q0['lo']+q0['soft']*np.sinh(h*np.arcsinh((q0['hi']-q0['lo'])/q0['soft']));h=np.clip(h,0,None);h=np.minimum(h,np.percentile(h,99.8));h=gaussian_filter(h,1.6/.0792);m=int(round(1200*.0792/3600*s));h=zoom(h,m/h.shape[0],order=1);a0=n//2-m//2;yy2,xx2=np.mgrid[:m,:m];wt=np.clip((m/2-np.hypot(xx2-m/2,yy2-m/2))/(m*.1),0,1);g0=f[a0:a0+m,a0:a0+m];h=h/h.max()*.75;f[:]=0;f[a0:a0+m,a0:a0+m]=h*wt
        if base is None:base=np.percentile(f,15) if k!='orion' else np.percentile(f,1)*.5
        f=np.clip(f-base*1.05,0,1)
        if k in('m13','m2'):f=gaussian_filter(f,14/3600*s)
        if k!='orion':d=np.hypot(xx-n/2,yy-n/2)/s*60;t=np.clip((d/RAD[k]-1.25)/.6,0,1);f=f*(1-t*t*(3-2*t))
        z=zoom(f,n2/n,order=1);top=z.max() if suf!='' or k=='orion' else None
        Image.fromarray(np.clip(np.sqrt(np.clip(z,0,1))*255+.5,0,255).astype(np.uint8)).save(O+k+('EW' if suf else 'E')+'.jpg',quality=88);print(suf or 'E',z.max().round(3),end=' ')
    print()
json.dump(S,open(O+'eye.json','w'));import os;print(os.path.getsize(O+'eye.json'),sum(os.path.getsize(O+k+e+'.jpg') for k in F for e in('E','EW') if os.path.exists(O+k+e+'.jpg')))
ks=[k for k in F if k not in OPEN];o=Image.new('L',(7*280,4*280))
for i,k in enumerate(ks):
    o.paste(Image.open(O+k+'E.jpg').resize((280,280)),(i%7*280,i//7*560))
    if k!='orion':o.paste(Image.open(O+k+'EW.jpg').resize((280,280)),(i%7*280,i//7*560+280))
o.save('s.png')
