import numpy as np,warnings;warnings.filterwarnings('ignore')
import pvlib,colour
g=pvlib.spectrum.get_reference_spectra(standard='ASTM G173-03')['extraterrestrial'] # W/m2/nm
L=dict(F395N=(395.5,8.5),F467M=(468.3,20.1),F502N=(501.0,6.5),F631N=(630.4,6.1),F658N=(656.1,1.8))
def iof(f,flux,r_au):  # flux erg/cm2/s/A/arcsec2
    c,w=L[f];F=g[(g.index>c-w/2-.3)&(g.index<c+w/2+.3)].mean()*1000/10*1.0  # 1 W/m2 = 1000 erg/s/cm2, 1 nm = 10 A
    return np.pi*flux*4.25452e10/(F/r_au**2)
wl=np.arange(380,781,5.);cm=colour.MSDS_CMFS['CIE 1931 2 Degree Standard Observer'].copy().align(colour.SpectralShape(380,780,5)).values
D65=colour.SDS_ILLUMINANTS['D65'].copy().align(colour.SpectralShape(380,780,5)).values
def srgb(bands):  # dict filter-> I/F 배열, 반환 linear sRGB (Y=1 이 완전 반사)
    fs=sorted(bands,key=lambda f:L[f][0]);xs=np.array([L[f][0] for f in fs]);T=np.zeros((len(fs),3))
    for i in range(len(fs)):
        e=np.zeros(len(fs));e[i]=1;b=np.interp(wl,xs,e);T[i]=(b[:,None]*cm*D65[:,None]).sum(0)
    T/=(cm[:,1]*D65).sum();M=np.array([[3.2404542,-1.5371385,-.4985314],[-.969266,1.8760108,.041556],[.0556434,-.2040259,1.0572252]])
    return np.stack([bands[f] for f in fs],-1)@T@M.T
enc=lambda x:np.where(x<=.0031308,12.92*x,1.055*np.clip(x,1e-9,None)**(1/2.4)-.055)
