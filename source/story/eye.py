# 어두운 곳에 익은 눈이 그 망원경으로 가려 볼 수 있는 것만 남긴다. 문턱은 Crumey(2014) 식 47, 망원경은 식 65~80
import numpy as np;from scipy.ndimage import gaussian_filter as G0,distance_transform_edt,median_filter;from PIL import Image
PX=.3;AS=206264.806
G=G0

q=np.load('mos.npz');zp=float(q['f555wz']);S=q['f555w'].copy();nan=np.isnan(S)
i=distance_transform_edt(nan,return_distances=True,return_indices=True);sm=G(np.where(nan,0,S),30)/np.maximum(G((~nan).astype(float),30),1e-3)
ix=distance_transform_edt(nan,return_distances=False,return_indices=True);S=np.where(nan,np.maximum(sm[tuple(ix)],0)*np.exp(-i[0]*PX/35),S);S=np.maximum(S,0) # 사진 밖은 가장자리 밝기에서 스러지게
S=S.reshape(1000,2,1000,2).mean((1,3));PX=.6;B=S*10**((12.58-zp)/2.5) # cd/m²
_f=np.fft.rfftfreq(1500);_g=np.fft.fftfreq(1500);_k=_f[None]**2+_g[:,None]**2
def G(a,s): # 넓은 번짐은 푸리에로
    if s<1.5:return G0(a,s)
    return np.fft.irfft2(np.fft.rfft2(np.pad(a,250,mode='edge'))*np.exp(-2*np.pi**2*s*s*_k),s=(1500,1500))[250:-250,250:-250]
def thr(A,b,phi):
    b=np.maximum(b,1e-5);x=b**-.25;r=(6.505e-4*x-8.461e-4)**2;k=7.633e-3*x-7.174e-3;return ((phi*r/A)**.6+np.maximum(k,1e-4)**.6)**(5/3)
def see(D,M,Ft,sky=21.7,seeing=2.,phi=1.41,p=7.,ret=False):
    d=min(D/M,p);g=(d/p)**2/Ft;L0=(B+10**((12.58-sky)/2.5))*g;s=np.hypot(seeing,116/D)/2.355/PX;L=G(L0,s)
    sc=[s*2**(k*.5) for k in range(0,24)];sc=[x for x in sc if x<130];P=[L]+[G(L,np.sqrt(x*x-s*s)) for x in sc[1:]];O=np.full_like(L,10**((12.58-sky)/2.5)*g);base=P[-1]
    sk=O.copy();c=(base-sk)/sk;th=thr(np.pi/4*(2.355*sc[-1]*PX*M/AS)**2,sk,phi);O=sk+(base-sk)*np.clip((c/th-.6)/.8,0,1);seen=[];TH=[]
    for a,b,x in zip(P[-2::-1],P[:0:-1],sc[-2::-1]):
        band=a-b;bb=G(L,x*2.6);c=abs(G(L,x*.8)-bb)/bb;A=np.pi/4*(2.355*x*1.2*PX*M/AS)**2;t=c/thr(A,bb,phi);w=np.clip((G(t,x*1.2)*1.3-.6)/.8,0,1);O+=band*w;seen.append((round(2.355*x*PX,1),round(float((w>.5).mean()),3)))
    print(D,M,'나가는 빛의 지름',d,'하늘 등급',round(12.58-2.5*np.log10(10**((12.58-sky)/2.5)*g),1),seen[::4]);return O
T=dict(m=(89,40,1/.8),h=(464,157,1/.6),r=(1829,560,1/.36))
if __name__=='__main__':
    R=[]
    for k,a in dict(m=(89,40,1/.8),t=(300,110,1.25),h=(464,157,1/.6),r=(1829,560,1/.36),r3=(1829,360,1/.36)).items():O=see(*a);np.save(f'e_{k}.npy',O.astype('f4'));R.append(O)
    v=np.hstack([np.clip((O/2.2e-3)**.5,0,1) for O in R[:3]]);w=np.hstack([np.clip((O/2.2e-3)**.5,0,1) for O in (R[2],R[3],R[4])]);Image.fromarray((np.vstack([v,w])**.8*255).astype('u1')).resize((1950,1300)).save('t.png')
