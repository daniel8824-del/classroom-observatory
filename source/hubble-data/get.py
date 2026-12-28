import json,io,sys,numpy as np,urllib.request,pyarrow.parquet as pq
from astropy_healpix import HEALPix
from astropy.coordinates import SkyCoord
import astropy.units as u
from concurrent.futures import ThreadPoolExecutor
B='https://stpubdata.s3.amazonaws.com/gaia/gaia_dr3/public/hats/gaia/'
P={tuple(map(int,l.split(',')[:2])) for l in open('p.csv').read().split()[1:]} if 0 else None
class H(io.RawIOBase):
    def __init__(s,url):s.u=url;s.p=0;s.n=int(urllib.request.urlopen(urllib.request.Request(url,method='HEAD')).headers['Content-Length'])
    def seekable(s):return True
    def readable(s):return True
    def seek(s,o,w=0):s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def tell(s):return s.p
    def read(s,n=-1):
        n=s.n-s.p if n<0 else min(n,s.n-s.p)
        if n<=0:return b''
        r=urllib.request.Request(s.u,headers={'Range':f'bytes={s.p}-{s.p+n-1}'})
        for k in range(4):
            try:d=urllib.request.urlopen(r,timeout=60).read();break
            except Exception:
                if k==3:raise
        s.p+=len(d);return d
    def readinto(s,b):d=s.read(len(b));b[:len(d)]=d;return len(d)
rows=[l.split(',') for l in urllib.request.urlopen(B+'partition_info.csv').read().decode().split()];hd=rows[0];parts={(int(r[hd.index('Norder')]),int(r[hd.index('Npix')])) for r in rows[1:]}
def field(it):
    k,(ra,dec)=it;c=SkyCoord(ra*u.deg,dec*u.deg);rad=.66
    hp=HEALPix(nside=2**10,order='nested',frame='icrs');cells=np.sort(hp.cone_search_skycoord(c,(rad+.08)*u.deg));files={}
    for x in cells:
        for o in range(0,10):
            if (o,int(x)>>(2*(10-o))) in parts:files.setdefault((o,int(x)>>(2*(10-o))),[]).append(int(x));break
    out=[];cols=None
    for (o,p),xs in files.items():
        url=B+f'dataset/Norder={o}/Dir={p//10000*10000}/Npix={p}.parquet';f=pq.ParquetFile(io.BufferedReader(H(url),1<<18));md=f.metadata;names=f.schema_arrow.names;ci=names.index('_healpix_29');xs=np.array(xs,dtype=object)
        lo=[int(x)<<38 for x in xs];hi=[(int(x)+1)<<38 for x in xs];rg=[]
        for i in range(md.num_row_groups):
            s=md.row_group(i).column(ci).statistics
            if s is None or any(a<=s.max and b>s.min for a,b in zip(lo,hi)):rg.append(i)
        t=f.read_row_groups(rg,columns=['ra','dec','phot_g_mean_mag','bp_rp','pmra','pmdec']).to_pandas() if 0 else f.read_row_groups(rg,columns=['ra','dec','phot_g_mean_mag','bp_rp'])
        a=np.stack([np.asarray(t[c].to_numpy(zero_copy_only=False),float) for c in ('ra','dec','phot_g_mean_mag','bp_rp')],1);s=SkyCoord(a[:,0]*u.deg,a[:,1]*u.deg).separation(c).deg;out.append(a[(s<rad)&(a[:,2]<16.5)]);print(k,o,p,len(rg),'/',md.num_row_groups,len(out[-1]),flush=True)
    np.save(k+'.npy',np.concatenate(out));return k
F=json.load(open('f.json'));F={k:v for k,v in F.items() if len(sys.argv)<2 or k in sys.argv[1:]}
with ThreadPoolExecutor(5) as ex:
    for k in ex.map(field,F.items()):print('끝',k)
