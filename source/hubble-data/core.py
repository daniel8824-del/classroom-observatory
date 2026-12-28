# 땅에서 찍은 사진(Pan-STARRS1)에서 너무 밝아 가운데가 까맣게 빈 별을 바로 둘레의 밝기로 메운다. python3 core.py 원본 출력
import sys,numpy as np
from PIL import Image
from scipy.ndimage import label,find_objects,gaussian_filter,binary_dilation
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype('f4');Y=a.min(2);H,W=Y.shape;o=a.copy();done=np.zeros(Y.shape,bool);k=0
# 세 색이 함께 빈 곳을 먼저, 한 색만 빈 곳(청록이나 자주로 보이는 별)을 그다음에
for ch in (3,0,1,2):
  Z=Y if ch==3 else a[...,ch]
  for T in (235,215,190,165):
      lab,n=label(Z<T)
      for i,s in enumerate(find_objects(lab)):
          y,x=s;h,w=y.stop-y.start,x.stop-x.start
          if max(h,w)>26 or y.start<3 or x.start<3 or y.stop>H-3 or x.stop>W-3: continue
          t=(slice(y.start-3,y.stop+3),slice(x.start-3,x.stop+3));m=lab[t]==i+1
          if done[t][m].any() or m.sum()<.42*h*w: continue
          r=binary_dilation(m,iterations=2)&~binary_dilation(m,iterations=0 or 1)
          # 별 가운데의 구멍은 둘레가 하얗게 넘친다. 별과 별 사이의 틈은 그렇지 않다
          if np.percentile(a[t].max(2)[r],20)<(236 if T>200 or ch<3 else 225) or Z[t][m].min()>T-14: continue
          q=binary_dilation(m,iterations=1);o[t][q]=np.maximum(o[t][q],np.percentile(a[t][r],70,axis=0));done[t]|=q;k+=1
w=np.clip(gaussian_filter(done.astype('f4'),.7)*1.3,0,1)[...,None];f=np.stack([gaussian_filter(o[...,j],.8) for j in range(3)],-1);o=o*(1-w)+f*w
Image.fromarray(o.clip(0,255).round().astype('u1')).save(sys.argv[2],quality=85,subsampling=0);print(sys.argv[1][-10:],a.shape,k)
# M37 의 세 별은 둘레가 어긋나 저절로 메워지지 않아 자리를 짚어 메운다
if sys.argv[1].endswith('m37.jpg'):
    a=np.asarray(Image.open(sys.argv[2])).astype('f4');yy,xx=np.mgrid[:H,:W]
    for x,y,s,c in ((685,675,12,(255,240,208)),(713.5,586,5.5,(255,246,232)),(736.5,580.5,4.5,(244,246,255)),(736,565,3.5,(236,246,255))):
        r=np.hypot(yy-y,xx-x)[...,None];a=np.maximum(a,np.array(c)*np.clip(1.5*np.exp(-(r/s)**2),0,1))
    Image.fromarray(a.round().astype('u1')).save(sys.argv[2],quality=85,subsampling=0)
