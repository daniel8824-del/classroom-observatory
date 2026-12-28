import numpy as np,base64
from scipy.ndimage import map_coordinates,gaussian_filter
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
OUT='/tmp/obs/out/sky/';W,H=3600,3240
a=np.load('/tmp/dl/moon/half.npy');h2,w2=a.shape;p=w2/360
# 새 화소(18/도)는 줄인 원본(64/도)의 3.6배라 먼저 조금 흐려 앨리어싱을 막는다. 원본 경도는 -180(왼쪽)에서 시작해 가운데가 0도인지 아래에서 확인한다
a=gaussian_filter(a,1.35,mode=('nearest','wrap'))
lon=-100+(np.arange(W)+.5)/W*200;lat=90-(np.arange(H)+.5)/H*180
def smp(shift):
    x=((lon-shift)%360)*p-.5;y=(90-lat)*p-.5
    return map_coordinates(a,np.meshgrid(y,x,indexing='ij'),order=1,mode='wrap').astype(np.float32)
import sys;s=float(sys.argv[1]);h=smp(s)
def at(lo,la):return h[int((90-la)/180*H),int((lo+100)/200*W)]
print('위난의 바다(59E,17N)',at(59,17),'비의 바다(-15,33)',at(-15,33),'코페르니쿠스 바닥(-20.1,9.6)',at(-20.1,9.6),'테두리(-18.4,9.6)',at(-18.4,9.6),'티코(-11.2,-43.3)',at(-11.2,-43.3),'뉴턴(-17,-76.7)',at(-17,-76.7))
# 넓은 기복 200x180 (B-스플라인), 남쪽 줄부터
b=h.reshape(180,18,200,18).mean((1,3));bi=np.round(b).astype('<i2')
def up(b):
    B=b[::-1].astype(np.float64);H2,W2=B.shape
    def ax(n,N):
        q=(np.arange(N)+.5)/N*n-.5;i=np.floor(q).astype(int);f=q-i;w=np.stack([(1-3*f+3*f**2-f**3)/6,(4-6*f**2+3*f**3)/6,(1+3*f+3*f**2-3*f**3)/6,f**3/6]);return np.clip(i+np.arange(-1,3)[:,None],0,n-1),w
    iy,wy=ax(H2,H);ix,wx=ax(W2,W);t=sum(B[iy[k]]*wy[k][:,None] for k in range(4));return sum(t[:,ix[k]]*wx[k][None] for k in range(4))[::-1]
d=(h-up(bi))/1000;print('잔 기복 km',np.percentile(d,[0,.1,50,99.9,100]))
v=np.sign(d)*np.minimum(1,abs(d)/4.5)**.6*127+128;im=Image.fromarray(np.uint8(np.clip(np.round(v),0,255)));im.save(OUT+'moonH.jpg',quality=88)
r=np.asarray(Image.open(OUT+'moonH.jpg'),np.float64);dd=(r-128)/127;rec=up(bi)+np.sign(dd)*abs(dd)**(1/.6)*4500;e=rec-h
print('되살린 높이 오차 m: rms',np.sqrt((e**2).mean()),'바다',np.sqrt((e[1000:1200,1450:1650]**2).mean()))
g=lambda z:np.degrees(np.arctan(np.gradient(z,1684.,axis=1)));print('기울기 오차(도) rms 전체',np.sqrt(((g(rec)-g(h))**2)[600:-600].mean()),'바다',np.sqrt(((g(rec)-g(h))**2)[1000:1200,1450:1650].mean()))
open(OUT+'moonB.txt','w').write(base64.b64encode(bi[::-1].tobytes()).decode())
c=Image.open('/tmp/dl/moon/col8.jpg').convert('RGB');k=8192/360;c.crop((round(80*k),0,round(280*k),4096)).resize((3072,2765),Image.LANCZOS).save(OUT+'moonC.jpg',quality=84)
np.save('/tmp/dl/moon/h.npy',h)
