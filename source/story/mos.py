import numpy as np,glob;from PIL import Image;from scipy.ndimage import uniform_filter
N=2000;PX=.3;out={}
for f in('f555w','f435w','f814w'):
    F=sorted(glob.glob(f'h_{f}_*.npz'));A=[];Z=[]
    for p in F:q=np.load(p);A.append(q['im'][::1,::1]);fl,pl=float(q['fl']),float(q['pl'])
    A=np.stack(A);n=len(A);s=A[:,::8,::8];M=np.zeros((n,n));b=np.zeros(n) # 겹친 곳의 밝기가 같도록 하늘 값을 맞춘다
    for i in range(n):
        for j in range(i):
            d=s[i]-s[j];d=d[np.isfinite(d)]
            if d.size>40:m=np.median(d);w=d.size;M[i,i]+=w;M[j,j]+=w;M[i,j]-=w;M[j,i]-=w;b[i]+=w*m;b[j]-=w*m
    off=np.linalg.lstsq(M,b,rcond=None)[0];A-=off[:,None,None].astype('f4');print(f,n,'맞춘 하늘 값의 폭',np.ptp(off),'영점',-2.5*np.log10(fl)-21.10-5*np.log10(pl)+18.6921)
    med=np.nanmedian(A,0);k=np.isfinite(A).sum(0);im=np.where(k>0,med,np.nan)
    zp=-2.5*np.log10(fl)-5*np.log10(pl)-2.408;lo=np.nanpercentile(uniform_filter(np.nan_to_num(im,nan=1e3),41),.3);print(' 가장 어두운 곳을 0으로',lo,'영점AB',zp,'빈 곳',np.isnan(im).mean())
    out[f]=(im-lo);out[f+'z']=zp
    if f=='f555w':
        g=np.nan_to_num(out[f]);print('전체 V',zp-2.5*np.log10(g.sum()*PX*PX));mu=zp-2.5*np.log10(np.maximum(uniform_filter(g,9),1e-6))
        yy,xx=np.indices(g.shape);
        c=np.unravel_index(uniform_filter(g,9).argmax(),g.shape);print(c);X=(202.476-202.4696)*np.cos(np.radians(47.2))*3600/PX+N/2;Y=(47.2115-47.1952)*3600/PX+N/2;print('중심',X,Y);r=np.hypot(xx-X,yy-Y)*PX
        for a in(5,20,40,60,90,120,150,180,210,240):m=(abs(r-a)<3)&(yy>Y);print(a,round(float(np.median(mu[m])),2),np.round(np.percentile(mu[m],[10,90]),2))
np.savez('mos.npz',**out)
g=np.nan_to_num(out['f555w']);Image.fromarray((np.clip(np.arcsinh(np.maximum(g,0)/2)/6,0,1)*255).astype('u1')).save('v.png')
