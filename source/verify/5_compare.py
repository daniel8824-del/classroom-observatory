import numpy as np,json,sys
sys.path.insert(0,'/tmp/hst');from PIL import Image;from col import srgb,L
from scipy.ndimage import gaussian_filter,shift
from scipy.optimize import minimize
dec=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
out=[]
for n in('j18','j20','s32'):
    z=np.load(n+'.npz');a=dec(np.asarray(Image.open(n+'.png').convert('RGB')).astype(float)/255)-np.array([.0016,.002,.0032]);m=a.max(-1,keepdims=True);a=a/(1-.12*m)
    if n[0]=='j': h=z['F631N'];r=a[...,0]
    else: B={k:z[k] for k in z};h=srgb(B)[...,1];r=a[...,1]
    h=gaussian_filter(h,1);ok=(r>.12*np.percentile(r,99));k=(h*r)[ok].sum()/(r*r)[ok].sum();r=r*k
    # 무늬만: 넓은 번짐을 뺀 뒤 상관과 어긋남
    hp=lambda x:(gaussian_filter(x,1)-gaussian_filter(x,12))/(gaussian_filter(x,12)+.02)
    from scipy.ndimage import binary_erosion
    core=binary_erosion(ok,iterations=25);H,R=hp(h),hp(r)
    f=lambda p:-np.corrcoef(H[core],shift(R,p,order=1)[core])[0,1]
    b=min(((f((i,j)),i,j) for i in range(-6,7,2) for j in range(-6,7,2)));s=minimize(f,b[1:],method='Nelder-Mead',options=dict(xatol=.05,fatol=1e-5,initial_simplex=[b[1:],(b[1]+1,b[2]),(b[1],b[2]+1)]))
    J=json.load(open(n+'.json'));px=J[3]/450;e=(r-h)[ok];print(n,J[1],'밝기 rms',(e.std()/h[ok].mean()).round(4),'가운데(핵심) rms',((r-h)[core].std()/h[core].mean()).round(4),'무늬 상관 전',-f((0,0)).__float__(),'후',-s.fun,'어긋남 초',s.x*px,'km',s.x*px*(142984 if n[0]=='j' else 273550)/J[2]);out.append(dict(n=n,t=J[1],rms=float(e.std()/h[ok].mean()),core=float((r-h)[core].std()/h[core].mean()),corr=float(-s.fun),d=[float(s.x[0]*px),float(s.x[1]*px)]));print('  안쪽 10% 이하 비율',(np.abs(r-h)[ok]<.05*h[ok]).mean(),(np.abs(r-h)[ok]<.1*h[ok]).mean())
    w=np.concatenate([np.clip(h/np.percentile(h,99.8),0,1),np.clip(r/np.percentile(h,99.8),0,1),np.clip(.5+(r-h)*2/np.percentile(h,99.8),0,1)],1);Image.fromarray((w**.7*255).astype('u1')).resize((1350,450)).save(n+'_c.png')
Image.fromarray(np.concatenate([np.asarray(Image.open(n+'_c.png')) for n in('j18','j20','s32')])).save('c.png')

json.dump(out,open('cmp.json','w'))
