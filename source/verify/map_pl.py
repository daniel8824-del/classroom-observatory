import json,re,sys,math,numpy as np,warnings;warnings.filterwarnings('ignore')
from concurrent.futures import ThreadPoolExecutor as T
from datetime import datetime,timedelta,timezone
from hd import hdr,rng
from skyfield.api import Loader
import skyfield_data
L=Loader(skyfield_data.get_skyfield_data_path());ts=L.timescale(builtin=True);eph=L('de421.bsp');R=math.pi/180
P={'J':dict(b='jupiter barycenter',pole=lambda T:(268.056595-.006499*T,64.495303+.002413*T),W=lambda d:284.95+870.536*d,a=71492.,c=66854.),
   'S':dict(b='saturn barycenter',pole=lambda T:(40.589-.036*T,83.537-.004*T),W=lambda d:38.90+810.7939024*d,a=60268.,c=54364.)}
def geom(pl,t):
    q=P[pl];tt=ts.from_datetime(t);e=eph['earth'].at(tt).observe(eph[q['b']]);ra,dec,dist=e.radec();v=e.position.km;lt=np.linalg.norm(v)/299792.458
    te=ts.from_datetime(t-timedelta(seconds=lt));JD=te.tdb;T=(JD-2451545)/36525;a0,d0=[x*R for x in q['pole'](T)];W=(q['W'](JD-2451545))*R
    z=np.array([math.cos(d0)*math.cos(a0),math.cos(d0)*math.sin(a0),math.sin(d0)]);n=np.array([-math.sin(a0),math.cos(a0),0]);m=np.cross(z,n)
    x=n*math.cos(W)+m*math.sin(W);y=np.cross(z,x);M=np.stack([x,y,z])  # J2000 -> 몸체
    obs=-v/np.linalg.norm(v);sv=(eph['sun'].at(te).position.km-eph[q['b']].at(te).position.km);s=sv/np.linalg.norm(sv)
    r=ra.radians;d=dec.radians;E=np.array([-math.sin(r),math.cos(r),0]);N=np.array([-math.sin(d)*math.cos(r),-math.sin(d)*math.sin(r),math.cos(d)])
    return dict(M=M,obs=M@obs,sun=M@s,E=M@E,N=M@N,dist=np.linalg.norm(v),alpha=math.degrees(math.acos(obs@s)),De=math.degrees(math.asin((M@obs)[2])),cml=(-math.degrees(math.atan2((M@obs)[1],(M@obs)[0])))%360)
def img(k,o=None):
    (h,_),(s,off)=hdr(k);nx,ny=s['NAXIS1'],s['NAXIS2'];n=nx*ny*4;c=np.linspace(0,n,5).astype(int)//4*4
    with T(4) as e:b=b''.join(e.map(lambda i:rng(k,off+int(c[i]),off+int(c[i+1])-1),range(4)))
    a=np.frombuffer(b,'>f4').reshape(ny,nx).astype('f4');a=np.nan_to_num(a);cd=np.array([[s['CD1_1'],s['CD1_2']],[s['CD2_1'],s['CD2_2']]])*3600
    t=datetime.fromisoformat(h['DATE-OBS']+'T'+h['TIME-OBS']).replace(tzinfo=timezone.utc)+timedelta(seconds=h['EXPTIME']/2);return a,cd,t,h
def ell(pl,g):  # 하늘에 비친 타원: 자리 (동,북) 초 -> 안이면 z^2>=0
    q=P[pl];k=206264.806/g['dist'];ax=np.array([q['a'],q['a'],q['c']])
    def hit(xe,yn):
        B=(xe[...,None]*g['E']+yn[...,None]*g['N'])/k; o=g['obs'];A=((o/ax)**2).sum();b=((B/ax)*(o/ax)).sum(-1);C=((B/ax)**2).sum(-1)-1;D=b*b-A*C;s=(-b+np.sqrt(np.maximum(D,0)))/A;pt=B+s[...,None]*o;nr=pt/ax**2;nr/=np.linalg.norm(nr,axis=-1,keepdims=True);return D,pt,nr
    return hit,k
def center(pl,a,cd,g,x0=None):
    from scipy.ndimage import gaussian_filter,map_coordinates
    hit,k=ell(pl,g);q=P[pl];inv=np.linalg.inv(cd);s=gaussian_filter(a,1.5)
    if x0 is None:
        b=gaussian_filter(a[::4,::4],2);m=b>.35*np.percentile(b,97);yy,xx=np.mgrid[0:b.shape[0],0:b.shape[1]];x0=(np.median(xx[m])*4,np.median(yy[m])*4)
    # 테두리 자리
    th=np.radians(np.arange(0,360,.5));lo=np.zeros(len(th));hi=np.full(len(th),q['a']*k*1.1)
    for _ in range(30):
        mid=(lo+hi)/2;D,_,_=hit(mid*np.sin(th),mid*np.cos(th));ins=D>0;lo=np.where(ins,mid,lo);hi=np.where(ins,hi,mid)
    rim=lo;def_=lambda f:inv@np.stack([f*rim*np.sin(th),f*rim*np.cos(th)]);I,O=def_(.985),def_(1.015);keep=np.ones(len(th),bool)
    if pl=='S':
        # 고리와 겹치지 않는 테두리만
        B=(np.stack([rim*np.sin(th),rim*np.cos(th)],1)@np.stack([g['E'],g['N']])/k);o=g['obs'];rr=np.abs((B@np.array([0,0,1.])));keep=rr>q['c']*.45
    def sc(x,y):
        z=map_coordinates(s,[np.r_[I[1],O[1]]+y,np.r_[I[0],O[0]]+x],order=1);n=len(th);return (z[:n]-z[n:])[keep].mean()
    x,y=x0;st=64.
    while st>.12:
        c=[(sc(x+i*st,y+j*st),i,j) for i in(-1,0,1) for j in(-1,0,1)];b=max(c)
        if b[1]==b[2]==0:st/=2
        else:x+=b[1]*st;y+=b[2]*st
    return x,y
_c0=center
def center(pl,a,cd,g,x0=None):
    """거친 맞춤 뒤에, 해를 받는 테두리에서 밝기가 가장 가파르게 꺾이는 자리를 재어 가운데를 다시 맞춘다(반지름 어긋남은 따로 푼다)"""
    from scipy.ndimage import gaussian_filter,map_coordinates
    x,y=_c0(pl,a,cd,g,x0);hit,k=ell(pl,g);q=P[pl];inv=np.linalg.inv(cd);s=gaussian_filter(a,1.)
    th=np.radians(np.arange(0,360,.5));lo=np.zeros(len(th));hi=np.full(len(th),q['a']*k*1.1)
    for _ in range(30):
        m=(lo+hi)/2;D,_,_=hit(m*np.sin(th),m*np.cos(th));i=D>0;lo=np.where(i,m,lo);hi=np.where(i,hi,m)
    rim=lo;D,pt,nr=hit(rim*.9999*np.sin(th),rim*.9999*np.cos(th));keep=(nr@g['sun'])>(.05 if pl=='J' else -.1)
    if pl=='S':
        r3=np.abs(pt[:,2]);keep&=r3>q['c']*.6
    px=math.sqrt(abs(np.linalg.det(cd)));d=np.arange(-9,9.01,.25) if pl=='J' else np.arange(-5,5.01,.25)
    for it in range(3):
        u=inv@np.stack([np.sin(th),np.cos(th)]);R=(rim[:,None]+d*px);z=map_coordinates(s,[y+u[1][:,None]*R,x+u[0][:,None]*R],order=1);gr=-np.gradient(z,axis=1);j=np.argmax(gr[:,2:-2],1)+2;ii=np.arange(len(th));A,B,C=gr[ii,j-1],gr[ii,j],gr[ii,j+1];o=d[j]+.25*.5*(A-C)/(A-2*B+C-1e-9)
        ok=keep&(np.abs(o)<d[-1]-1)&np.isfinite(o)
        for _ in range(3):
            M=np.stack([u[0]*px,u[1]*px,np.full(len(th),1. if pl=='J' else 1e-9)],1);f=np.linalg.lstsq(M[ok],o[ok],rcond=None)[0];e=o-M@f;ok=keep&(np.abs(e)<2.5*max(np.std(e[ok]),.05))
        # 단위벡터(화소): u*px 가 화소 길이 1 인 방향
        x+=f[0];y+=f[1]
        if abs(f[0])+abs(f[1])<.02:break
    center.info=(float(f[2]),float(np.std(e[ok])),int(ok.sum()));return x,y
