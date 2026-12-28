# 허블 ACS 관측 10452(소용돌이은하 전체 여섯 자리)를 0.3초 간격 한 장으로 잇는다
import numpy as np,io,sys,subprocess,os,warnings;from astropy.io import fits;from astropy.wcs import WCS;from concurrent.futures import ProcessPoolExecutor;warnings.simplefilter('ignore')
R0,D0,N,PX=202.4760,47.2115,2000,.3;B='https://stpubdata.s3.us-east-1.amazonaws.com/hst/public/j97c/'
def one(a):
    f,e=a;out=f'h_{f}_{e}.npz'
    if os.path.exists(out):return out
    n=f'hst_10452_{e}_acs_wfc_{f}_j97c{e}';p=f'/tmp/m51/x_{f}_{e}.fits'
    for _ in range(3):
        if subprocess.run(['curl','-s','-r','0-82000000','-o',p,f'{B}hst_10452_{e}/{n}_drc.fits']).returncode==0:break
    h=fits.open(p,ignore_missing_end=True);d=h[1].data.astype('f4');H=h[1].header;w=WCS(H);ok=np.isfinite(d)&(d!=0)
    ny,nx=d.shape;yy=np.arange(0,ny);S=np.zeros(N*N);S2=np.zeros(N*N,'i4')
    # 0.05초 화소를 0.3초 칸에 모은다: 네 모서리 근사가 아니라 성긴 격자의 좌표를 보간
    gy,gx=np.meshgrid(np.arange(0,ny+64,64),np.arange(0,nx+64,64),indexing='ij');ra,de=w.wcs_pix2world(gx.ravel(),gy.ravel(),0);X=(-(ra-R0)*np.cos(np.radians(de))*3600/PX+N/2).reshape(gx.shape);Y=(-(de-D0)*3600/PX+N/2).reshape(gx.shape)
    from scipy.ndimage import map_coordinates
    for i in range(0,ny,512):
        a=np.arange(i,min(ny,i+512));c=np.meshgrid(a/64,np.arange(nx)/64,indexing='ij');x=map_coordinates(X,c,order=1).astype(int);y=map_coordinates(Y,c,order=1).astype(int);m=ok[a]&(x>=0)&(y>=0)&(x<N)&(y<N);k=(y[m]*N+x[m]);S+=np.bincount(k,d[a][m],N*N);S2+=np.bincount(k,minlength=N*N).astype('i4')
    im=np.where(S2>=20,S/np.maximum(S2,1),np.nan).reshape(N,N).astype('f4')*400 # 초²당(0.05초 화소 400개), 전자/초
    g=lambda k:h[0].header.get(k,H.get(k));np.savez(out,im=im,fl=g('PHOTFLAM'),pl=g('PHOTPLAM'),sky=H.get('MDRIZSKY',0) or 0);os.remove(p);return out
L=[(f,f'{a}{b}') for f in('f555w','f435w','f814w') for a in range(1,7) for b in range(1,5)]
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(one,L):print(r,flush=True)
