# 갈릴레오의 망원경과 학교 망원경으로 본 토성을 셈한다. 자세와 무늬는 pose.json(허블 OPAL 자료에서 뽑은 띠와 고리)
import json,base64,numpy as np,sys
from scipy.special import j0,j1
from scipy.signal import fftconvolve
from PIL import Image
P=json.load(open('pose.json'));S=P['sat'];AS=206264.806
u8=lambda s:np.frombuffer(base64.b64decode(s),'u1').astype(float)/255
g=(u8(S['g']).reshape(-1,3))**2;ring=(u8(S['ring']).reshape(-1,3))**2;tau=u8(S['tau'])*4
rr=S['r0']+S['dr']*np.arange(S['nr']);K=np.array(P['k']);ax=np.array([60268,60268,54364.])
FOV,PX=80.,.1;n=int(FOV/PX)
def ringat(r):
    c=np.stack([np.interp(r,rr,ring[:,i],0,0) for i in range(3)],-1);return c,np.interp(r,rr,tau,0,0)
def scene(d,ss=4):
    q=P['d'][d];O,Su,E,N=[np.array(q[k]) for k in('obs','sun','E','N')];sc=q['dist']/AS
    m=n*ss;x=((np.arange(m)+.5)/m-.5)*FOV*sc;X,Y=np.meshgrid(x,-x) # 북쪽이 위, 동쪽이 왼쪽
    B=E*(-X[...,None])+N*Y[...,None];o=O/ax;b=B/ax;a=o@o;h=b@o;D=h*h-a*((b*b).sum(-1)-1);hit=D>0
    c=np.zeros((m,m,3));zf=np.full((m,m),-1e9);zf[hit]=(-h[hit]+np.sqrt(D[hit]))/a;V=B+O*zf[...,None];un=V/ax
    nn=un/ax;nn/=np.linalg.norm(nn,axis=-1,keepdims=True);mu=nn@O;m0=nn@Su
    lat=np.arcsin(np.clip(un[...,2],-1,1));al=np.stack([np.interp((lat/np.pi+.5)*(S['n']-1),np.arange(S['n']),g[:,i]) for i in range(3)],-1)
    t=-V[...,2]/Su[2];H=V+Su*t[...,None];_,tt=ringat(np.hypot(H[...,0],H[...,1]));sh=np.where(t>0,np.exp(-tt/abs(Su[2])),1)
    lit=hit&(m0>0);c[lit]=(al*np.maximum(m0,.001)[...,None]**K*np.maximum(mu,.03)[...,None]**(K-1)*sh[...,None])[lit]
    t=-B[...,2]/O[2];H=B+O*t[...,None];gg,tt=ringat(np.hypot(H[...,0],H[...,1]));f=(tt>0)&(~hit|(t>zf))
    hb=H/ax;hs=Su/ax;b2=hb@hs;d2=b2*b2-(hs@hs)*((hb*hb).sum(-1)-1);gg[(d2>0)&(b2<0)]=0
    # 고리의 밝기: 해가 고리를 비스듬히 비추면 어두워진다. 자료를 얻은 날(ref)에 견준 단일 산란의 비
    mu,mu0=abs(O[2]),abs(Su[2]);ls=lambda a,b,t:b/(a+b)*(1-np.exp(-t*(1/a+1/b)))
    if REF:
        R=P['d'][REF];ra,rb=abs(R['obs'][2]),abs(R['sun'][2]);gg=gg*(ls(mu,mu0,np.maximum(tt,1e-4))/ls(ra,rb,np.maximum(tt,1e-4)))[...,None]
    if O[2]*Su[2]<0:gg=gg*.12
    c[f]=(gg+c*np.exp(-tt/mu)[...,None])[f]
    return c.reshape(n,ss,n,ss,3).mean((1,3))
REF='r' # 띠와 고리의 밝기를 얻은 허블 관측(17995)의 날
# 색 맞춤 함수(Wyman 등 2013 의 어림), 해빛은 고르다고 봄
G=lambda l,m,a,b:np.exp(-.5*((l-m)*np.where(l<m,a,b))**2)
def cmf(l):return np.stack([1.056*G(l,599.8,.0264,.0323)+.362*G(l,442,.0624,.0374)-.065*G(l,501.1,.049,.0382),.821*G(l,568.8,.0213,.0247)+.286*G(l,530.9,.0613,.0322),1.217*G(l,437,.0845,.0278)+.681*G(l,459,.0385,.0725)],-1)
LAM=np.arange(420,681,10.);M2=np.array([[3.2406,-1.5372,-.4986],[-.9689,1.8758,.0415],[.0557,-.204,1.057]])
W=cmf(LAM);RGBW=W@M2.T;RGBW/=RGBW.sum(0)
bk7=lambda l:np.sqrt(1+1.03961212*(l*l)/(l*l-.00600069867)+.231792344*(l*l)/(l*l-.0200179144)+1.01046945*(l*l)/(l*l-103.560653)) # 유리는 BK7 로 가정
def otf(D,eps,nm,W20,fr): # 광학 전달 함수: 동공의 자기상관. W20 은 가장자리의 초점 어긋남(파장 수)
    N=1024;r=N//4;y,x=np.mgrid[-N//2:N//2,-N//2:N//2]/r;q=np.hypot(x,y);p=((q<=1)&(q>=eps))*np.exp(2j*np.pi*W20*q*q)
    h=np.fft.ifft2(abs(np.fft.fft2(p))**2).real;h=h[0,:2*r+1]/h[0,0];return np.interp(fr*nm*1e-6*AS/D*2*r,np.arange(2*r+1)/1.,h,right=0)
def view(c,D,eps,M,seeing,f=None):
    pad=n;Z=np.fft.rfft2(np.pad(c,((0,pad),(0,pad),(0,0))),axes=(0,1));fx=np.fft.rfftfreq(2*n,PX);fy=np.fft.fftfreq(2*n,PX);F=np.hypot(*np.meshgrid(fx,fy));fr=np.linspace(0,D/(420e-6*AS)*1.01,600);T=np.zeros(F.shape+(3,))
    for i,l in enumerate(LAM):
        w=0
        if f:n0,nl=bk7(.555),bk7(l/1000);dz=f*((n0-1)/(nl-1)-1);w=dz*(D/f)**2/8/(l*1e-6)
        o=otf(D,eps,l,w,fr);T+=np.interp(F,fr,o,right=0)[...,None]*RGBW[i]
    if seeing:r0=.976*550e-6*AS/seeing;T*=np.exp(-3.44*(550e-6*F*AS/r0)**(5/3))[...,None]
    T*=np.exp(-((np.pi*F*36/M)**2)/(4*np.log(2)))[...,None]
    print('  T0',T[0,0]);return np.fft.irfft2(Z*T,axes=(0,1))[:n,:n]
srgb=lambda x:np.where(x<.0031308,12.92*x,1.055*np.clip(x,1e-9,None)**(1/2.4)-.055)
save=lambda a,f:Image.fromarray((np.clip(srgb(np.clip(a,0,1)),0,1)*255+.5).astype('u1')).save(f)
if __name__=='__main__':
    jit=lambda D,s:np.sqrt(.18*(550e-6*AS/D)**(1/3)*(s/.976)**(5/3))
    for d in 'abc':
        s=2*(1/np.sin(np.radians(P['d'][d]['alt'])))**.6;c=scene(d);np.save(f'/tmp/sat/{d}.npy',c)
        X=1/np.sin(np.radians(P['d'][d]['alt']));c=c*10**(-.4*np.array([.10,.16,.27])*X) # 공기에 가려 잃는 빛(빨강, 초록, 파랑)
        G1=view(c,15,0,21,0,980);st=np.sqrt(max(.09,s*s-(2.3548*jit(200,s))**2));G2=view(c,200,.34,132,st)
        print(d,'공기',s,'still',st,'떨림',jit(200,s),jit(15,s),'최대',G1.max(0).max(0),G2.max((0,1)));np.save(f'/tmp/sat/{d}1.npy',G1);np.save(f'/tmp/sat/{d}2.npy',G2)
        save(np.hstack([c/c.max(),G1/G1.max(),G2/G2.max()]),f'/tmp/sat/t_{d}.png')
