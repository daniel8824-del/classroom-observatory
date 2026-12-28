import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
import sys
a=np.fromfile('/tmp/tree/o.bin','f4').reshape(3,4,512,512,5)
al=np.zeros((1536,2048),'f4');li=np.zeros((768,1024,3),'f4')
for r in range(3):
  for c in range(4):
    t=a[r,c];A=t[...,0].copy();A[:3]=0;A[:,:3]=0;A[:,-3:]=0
    al[r*512:r*512+512,c*512:c*512+512]=A
    w=A.reshape(256,2,256,2).sum((1,3));out=np.zeros((256,256,3),'f4')
    for k in range(3):
      v=np.maximum(t[...,1+k]*.8+t[...,4]*.12,0)*A;s=v.reshape(256,2,256,2).sum((1,3));L=s/np.maximum(w,1e-6)
      # 잎 바깥으로 빛을 번지게 해 둔다(가장자리가 검게 물들지 않게)
      acc=s.copy();ww=w.copy()
      for g in (1,3,9,40):
        m=ww<.15;acc=np.where(m,acc+gaussian_filter(s,g),acc);ww=np.where(m,ww+gaussian_filter(w,g),ww)
      out[...,k]=acc/np.maximum(ww,1e-6)
    li[r*256:r*256+256,c*256:c*256+256]=out
O=sys.argv[1]
Image.fromarray((al*255).round().astype('u1')).save(O+'/treeA.jpg',quality=80,optimize=True)
Image.fromarray((np.sqrt(np.clip(li/1.4,0,1))*255).round().astype('u1')).save(O+'/treeL.jpg',quality=78,subsampling=0,optimize=True)
