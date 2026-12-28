import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
from scipy.optimize import minimize
from concurrent.futures import ProcessPoolExecutor as P
def go(n):
    a=np.asarray(Image.open(f'/tmp/obs/out/sky/r_moon_{n}.jpg').convert('L'),float);a=gaussian_filter(a,1.5)[::3,::3];yy,xx=np.mgrid[:a.shape[0],:a.shape[1]];out=[];x0=None
    for h in range(3,20):
        b=np.asarray(Image.open(f'f{n}_{h}.png').convert('L'),float);b=gaussian_filter(b,1.2)
        def s(p):
            cx,cy,r,t=p;c,q=np.cos(t),np.sin(t);X=(xx-cx)/r;Y=(yy-cy)/r;u=(c*X-q*Y)/1.002*350+349.5;v=(q*X+c*Y)/1.002*350+349.5
            return map_coordinates(b,[v,u],order=1,mode='constant')
        f=lambda p:-np.corrcoef(s(p).ravel(),a.ravel())[0,1]
        best=None
        for t in((-.2,0,.2) if x0 is None else (x0[3],)):
            r=minimize(f,[160,120,98,t] if x0 is None else x0,method='Nelder-Mead',options=dict(maxiter=260,initial_simplex=None,xatol=1e-3,fatol=1e-6))
            if best is None or r.fun<best.fun:best=r
        x0=best.x;out.append((h,-best.fun,*best.x))
    return n,out
if __name__=='__main__':
    for n,o in P(4).map(go,range(4)):
        k=max(o,key=lambda r:r[1]);print(n,'가장 잘 맞는 때 UT',k[0],'상관 %.4f'%k[1],'회전 %.2f도'%np.degrees(k[5]),'반지름 %.1f'%k[4],[round(r[1],4) for r in o])
        np.save(f'fit{n}.npy',np.array(k))
