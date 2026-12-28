# 1610년 7월 30일 파도바 남쪽 하늘의 바탕(은하수, 땅). 별은 화면에서 그린다. 가운데는 방위 172, 높이 24도인 평사도법
import json,numpy as np;from PIL import Image;P=json.load(open('pose.json'))
C=(172,30);H=58;n=1500;k=2*np.tan(np.radians(H/2));t=((np.arange(n)+.5)/n*2-1)*k;x,y=np.meshgrid(t,-t);r=np.hypot(x,y)+1e-9;c=2*np.arctan(r/2);a0=np.radians(C[1])
al=np.arcsin(np.clip(np.cos(c)*np.sin(a0)+y*np.sin(c)*np.cos(a0)/r,-1,1));az=np.radians(C[0])+np.arctan2(x*np.sin(c),r*np.cos(a0)*np.cos(c)-y*np.sin(a0)*np.sin(c))
# 지평 벡터(북, 서, 위) → J2000
R=np.array(P['rot']);v=np.stack([np.cos(al)*np.cos(az),-np.cos(al)*np.sin(az),np.sin(al)],-1) # 되돌릴 때는 전치
Image.MAX_IMAGE_PIXELS=None;M=np.asarray(Image.open('/tmp/obs/out/sky/milky.jpg').convert('RGB')).astype(float)/255
def samp(e):
    ra=np.arctan2(e[...,1],e[...,0]);de=np.arcsin(np.clip(e[...,2],-1,1));u=((.5-ra/2/np.pi)%1)*M.shape[1];w=(.5-de/np.pi)*M.shape[0];return M[np.clip(w.astype(int),0,M.shape[0]-1),u.astype(int)%M.shape[1]]**2
g=samp(v@R.T)
X=1/np.maximum(np.sin(al)+.02,.04);g=g*.5*10**(-.4*np.array([.10,.16,.27])*(X[...,None]-1))+np.array([.0030,.0036,.0056])+np.array([.006,.0055,.005])*np.exp(-np.degrees(np.maximum(al,0))/9)[...,None]
gr=1/(1+np.exp(np.clip(np.degrees(al)*14,-50,50)));g=g*(1-gr[...,None])+np.array([.0012,.0012,.0014])*gr[...,None]
from sat import srgb;a=srgb(g)*255+np.random.default_rng(2).uniform(0,1.6,g.shape);Image.fromarray(np.clip(a,0,255).astype('u1')).save('/tmp/sat/out/sky.jpg',quality=86)
d=P['d']['a'];json.dump({'C':C,'H':H,'sat':[round(d['az'],2),round(d['alt'],2)],'stars':P['stars']},open('/tmp/sat/out/stars.json','w'),separators=(',',':'))
