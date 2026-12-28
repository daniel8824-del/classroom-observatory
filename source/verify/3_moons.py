from pl import *
N=['이오','유로파','가니메데','칼리스토'];out=[]
def go(o):
    c0=(777,1342);cd0=np.array([[.03224,.02303],[.02303,-.03224]]);ic=np.linalg.inv(cd0);c=[]
    for i,e,n,fr,dk,r in o['m']:
        x,y=ic@[e,n]+c0
        if 30<x<2010 and 30<y<2130 and math.hypot(e,n)>24.5 and not dk:c.append((i,e,n,r,math.hypot(e,n)))
    if not c:return []
    a,cd,t,h=img(o['k']);g=geom('J',t);ct=center('J',a,cd,g);R=[]
    for i,e,n,r,d in c:
        x,y=np.linalg.inv(cd)@[e,n]+ct;x0,y0=int(round(x)),int(round(y));w=26;b=a[y0-w:y0+w+1,x0-w:x0+w+1].copy()
        if b.shape!=(53,53):continue
        bg=np.median(b);v=b-bg;v[v<.35*np.percentile(v,99)]=0;yy,xx=np.mgrid[-w:w+1,-w:w+1]
        dxy=np.array([(v*xx).sum()/v.sum()+x0-x,(v*yy).sum()/v.sum()+y0-y]);de=cd@dxy;R.append((o['t'][:16],N[i],round(d,1),bool(d<23),np.round(de,3).tolist(),float(np.percentile(v,99)),float(bg)))
    return R
from concurrent.futures import ThreadPoolExecutor as TT
D=[r for q in TT(4).map(go,json.load(open("/tmp/val/mo.json"))) for r in q]
for r in D:print(*r)
d=np.array([r[4] for r in D]);print(len(d),"평균",d.mean(0),"rms",np.sqrt((d**2).sum(1).mean()),"최대",np.hypot(*d.T).max());json.dump(D,open("/tmp/val/mo_res.json","w"))
