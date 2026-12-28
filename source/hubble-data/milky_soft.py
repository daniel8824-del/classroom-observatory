# 은하수 사진의 격자 압축 자국을 지운다. 하늘 위에서 어느 방향으로나 같은 크기로 편다. python3 milky_soft.py 원본 출력
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d as g1
a=(np.asarray(Image.open(sys.argv[1]).convert('RGB'),'f4')/255)**2;H,W,_=a.shape
def g(x,s):
    y=g1(x,s,axis=0,mode='nearest');o=np.empty_like(y);c=np.maximum(np.cos((np.arange(H)+.5)/H*np.pi-np.pi/2),.004);b=np.round(np.log(1/c)*8).astype(int)
    for k in np.unique(b):
        m=b==k;o[m]=g1(y[m],min(s*np.exp(k/8),W/8),axis=1,mode='wrap')
    return o
S=float(sys.argv[3]) if len(sys.argv)>3 else .95
out=g(a,S)
Image.fromarray(np.clip(np.sqrt(out)*255,0,255).round().astype('u1')).save(sys.argv[2],quality=90,subsampling=0,optimize=True)
