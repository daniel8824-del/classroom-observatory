from pl import *
from col import *
from scipy.ndimage import map_coordinates
S=[r for r in json.load(open('op_ifmk.json')) if r['t']=='SATURN-MAPS']
f=sys.argv[1];q=P['S'];R=[]
for v in ('31','33','35'):
    c=[r for r in S if r['k'].split('/')[-1][4:6]==v and r['f']==f];R.append(c[0]) if c else None
nl=361;be=np.linspace(-90,90,nl)*R_ if (R_:=math.pi/180) else 0
G=[];RG=[]
rad=np.arange(66000,142000,100.)
for r in R:
    a,cd,t,h=img(r['k']);(hh,_),(s,_)=hdr(r['k']);px=abs(np.linalg.det(cd));fac=s.get('PHOTFLAM',h.get('PHOTFLAM'))/px;g=geom('S',t);c=center('S',a,cd,g);k=206264.806/g['dist'];ic=np.linalg.inv(cd)
    rs=np.linalg.norm((eph['saturn barycenter']-eph['sun']).at(ts.from_datetime(t)).position.au)
    def samp(X):
        e=X@g['E']*k;n=X@g['N']*k;return map_coordinates(a,[ic[1,0]*e+ic[1,1]*n+c[1],ic[0,0]*e+ic[0,1]*n+c[0]],order=1)
    Bs=math.degrees(math.asin(g['sun'][2]))
    lon0=math.atan2(g['obs'][1],g['obs'][0]);dl=np.radians(np.linspace(-50,50,41))
    X=np.stack([np.cos(be)[:,None]*np.cos(lon0+dl)*q['a'],np.cos(be)[:,None]*np.sin(lon0+dl)*q['a'],np.broadcast_to(np.sin(be)[:,None]*q['c'],(nl,41))],-1)
    N=X/np.array([q['a'],q['a'],q['c']])**2;N/=np.linalg.norm(N,axis=-1,keepdims=True);mu=N@g['obs'];m0=N@g['sun']
    # 고리에 가리거나 고리 그림자가 진 곳을 뺀다
    def hitr(d):
        T=-X[...,2]/d[2];Pp=X+T[...,None]*d;rr=np.hypot(Pp[...,0],Pp[...,1]);return (T>0)&(rr>72000)&(rr<142000)
    ok=(mu>.15)&(m0>.15)&~hitr(g['obs'])&~hitr(g['sun']);v=iof(f,samp(X)*fac,rs)
    G.append((v,mu,m0,ok))
    # 고리: 양쪽 귀 +-12도, 앞쪽
    pr=[]
    for sd in (90,-90):
        ph=lon0+np.radians(sd+np.linspace(-12,12,25));Xr=np.stack([rad[:,None]*np.cos(ph),rad[:,None]*np.sin(ph),np.zeros((len(rad),25))],-1);pr.append(np.median(iof(f,samp(Xr)*fac,rs),1))
    RG.append(np.mean(pr,0))
    print(f,t.isoformat()[:16],'B',round(g['De'],3),"B'",round(Bs,3),'가운데',[round(float(x),1) for x in c],'고리 양쪽 차이',round(float(np.std(pr[0]-pr[1])),4),h['EXPTIME'],s.get('BUNIT'))
    if f=='F631N' and r is R[0]:
        from PIL import Image
        th=np.linspace(0,2*np.pi,1500);v=np.clip(a/np.percentile(a,99.5),0,1);im=(np.stack([v]*3,-1)*255).astype('u1')
        hit,_=ell('S',g);yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];qq=np.einsum('ij,jyx->iyx',cd,np.stack([xx-c[0],yy-c[1]]));D,_,_=hit(qq[0],qq[1]);im[(D>0)^(np.roll(D,2,0)>0)]=[255,0,0]
        for rr in (74658,91975,117507,122340,136780):
            Xr=np.stack([rr*np.cos(th),rr*np.sin(th),0*th],-1);e=Xr@g['E']*k;n=Xr@g['N']*k;ix=np.round(ic[0,0]*e+ic[0,1]*n+c[0]).astype(int);iy=np.round(ic[1,0]*e+ic[1,1]*n+c[1]).astype(int);im[iy,ix]=[0,255,0]
        cx,cy=map(int,c);Image.fromarray(im[max(0,cy-560):cy+560,max(0,cx-650):cx+650][::-1]).save('s.png')
best=None
for kk in np.arange(.2,1.2,.02):
    es=[]
    for v,mu,m0,ok in G:
        z=np.where(ok,v/(np.maximum(m0,.1)**kk*np.maximum(mu,.1)**(kk-1)),np.nan);es.append(np.nanmedian(np.nanstd(z,1)/np.nanmean(z,1)))
    e=np.mean(es)
    if best is None or e<best[0]:best=(e,kk)
kk=best[1];pf=np.nanmean([np.nanmean(np.where(ok,v/(np.maximum(m0,.1)**kk*np.maximum(mu,.1)**(kk-1)),np.nan),1) for v,mu,m0,ok in G],0)
np.savez(f'sm_{f}.npz',lat=np.degrees(be),p=pf,k=kk,r=rad,ring=np.mean(RG,0));print(f,'k',kk,'차이',best[0],'빈 위도',np.degrees(be)[np.isnan(pf)][[0,-1]] if np.isnan(pf).any() else None)
