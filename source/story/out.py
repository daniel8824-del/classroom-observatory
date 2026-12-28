import numpy as np;from PIL import Image;from scipy.ndimage import median_filter,gaussian_filter,binary_dilation,distance_transform_edt
rng=np.random.default_rng(3);sv=lambda v,f,q:Image.fromarray(np.clip(v*255+rng.uniform(0,1,v.shape),0,255).astype('u1')).save(f,quality=q)
sky=10**((12.58-21.7)/2.5);tint=np.array([.93,1.,.99])
for k,n,g in(('m','m1',(89/40/7)**2*.8),('h','m2',(464/157/7)**2*.6),('r3','m3',(1829/360/7)**2*.36)):
    O=np.load(f'e_{k}.npy').astype(float);s=sky*g;d=np.maximum(O-s,0) # 하늘보다 밝은 만큼을 눈의 감각(지수 0.5쯤)으로. 기준은 세 도구에 같다
    v=.05+1.0*np.clip(d/1.35e-3,0,None)**.62;v=v/(1+np.maximum(v-.75,0)*.8);im=Image.fromarray((np.clip(v,0,1)*65535).astype('i4')).resize((1000,1000));sv(np.clip(v,0,1)[...,None]*tint,f'/tmp/story/{n}.jpg',93)
q=np.load('mos.npz');C=[]
for f in('f814w','f555w','f435w'):
    a=q[f];nan=~np.isfinite(a);a=np.where(nan,0,a);m=median_filter(a,3);hot=(a>m*1.8+3)&~(gaussian_filter(m,2)>1e9);C.append(a);C.append(m);C.append(nan)
hot=sum(((C[3*i]>C[3*i+1]*1.7+4).astype(int)) for i in range(3))==1 # 한 필터에만 있는 점은 우주선 자국
nan=C[2]|C[5]|C[8];im=[]
for i,(zz,w) in enumerate(((25.95038,1.0),(25.72201,1.0),(25.67704,1.0))):
    a=np.where(hot|(C[3*i]<C[3*i+1]*.6),C[3*i+1],C[3*i]);im.append(np.maximum(a,0)*10**(-.4*(zz-25.72))*(.62,1.0,1.42)[i])
im=np.stack(im,-1);L=im.mean(-1);S=np.arcsinh(L/5)/np.arcsinh(620/5);im=(L[...,None]+(im-L[...,None])*.72)*(S/np.maximum(L,1e-6))[...,None];edge=np.clip(distance_transform_edt(~nan)/10-.4,0,1)[...,None]
mx=im.max(-1,keepdims=True);im=np.where(mx>1,im/np.maximum(mx,1e-6),im);im=np.clip(im,0,1)**1.12*edge;sv(im,'/tmp/story/m4.jpg',86)
import os;print([(f,os.path.getsize('/tmp/story/'+f)) for f in sorted(os.listdir('/tmp/story'))])
v=Image.new('RGB',(2000,2000))
for i,n in enumerate(('m1','m2','m3','m4')):v.paste(Image.open(f'/tmp/story/{n}.jpg').resize((1000,1000)),(1000*(i%2),1000*(i//2)))
v.resize((1500,1500)).save('t.png')
