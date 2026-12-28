import json,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
F=json.load(open('f.json'))
def tp(a,k):
    ra0,de0=np.radians(F[k]);ra,de=np.radians(a[:,0]),np.radians(a[:,1]);c=np.sin(de0)*np.sin(de)+np.cos(de0)*np.cos(de)*np.cos(ra-ra0);return np.degrees(np.cos(de)*np.sin(ra-ra0)/c),np.degrees((np.cos(de0)*np.sin(de)-np.sin(de0)*np.cos(de)*np.cos(ra-ra0))/c)
if __name__=='__main__':
  for k in F:
    a=np.load(k+'.npy');x,y=tp(a,k)
    for suf,deg in (('',.5),) if k=='orion' else (('',.42),('W',.9)):
        im=np.asarray(Image.open(f'/tmp/obs/out/sky/{k}{suf}.jpg').convert('L'),float)/255;n=im.shape[0];h=im-gaussian_filter(im,8);res=[]
        for fx in(-1,1):
          for fy in(-1,1):
            m=np.zeros((n,n));px=(n/2+fx*x/deg*n).astype(int);py=(n/2+fy*y/deg*n).astype(int);ok=(px>=0)&(px<n)&(py>=0)&(py<n)&(a[:,2]<15);m[py[ok],px[ok]]=1;m=gaussian_filter(m,1.5)
            C=np.fft.irfft2(np.fft.rfft2(h)*np.conj(np.fft.rfft2(m)),(n,n));p=np.unravel_index(C.argmax(),C.shape);res.append((C.max()/C.std(),fx,fy,[(q+n//2)%n-n//2 for q in p]))
        print(k+suf,n,len(a),int(ok.sum()),max(res),a[:,2].min().round(1))
