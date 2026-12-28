import urllib.request,sys,io,re,json
from ls import ls
from concurrent.futures import ThreadPoolExecutor as T
U='https://stpubdata.s3.us-east-1.amazonaws.com/'
def rng(k,a,b):
    for i in range(4):
        try:return urllib.request.urlopen(urllib.request.Request(U+k,headers={'Range':f'bytes={a}-{b}'}),timeout=120).read()
        except Exception as e:
            if i==3:raise
def hdr(k):
    from astropy.io import fits
    b=rng(k,0,2880*60-1);out=[];p=0
    for i in range(2):
        e=p
        while 1:
            blk=b[e:e+2880]
            if len(blk)<2880:raise Exception('hdr long')
            e+=2880
            if any(blk[j:j+80].rstrip()==b'END' for j in range(0,2880,80)):break
        h=fits.Header.fromstring(b[p:e].decode('ascii','replace'));out.append((h,e));p=e+(h.get('NAXIS1',0)*h.get('NAXIS2',0)*abs(h.get('BITPIX',8))//8 if h.get('NAXIS',0) else 0)
    return out
def products(ip):
    r=[]
    for v in [x for x in ls(f'hst/public/{ip}/hst_') if isinstance(x,str)]:
        for a,b in ls(v,''):
            if re.search(r'_(wfc|uvis)_f[a-z0-9]+_[ij][a-z0-9]{5}_dr[cz]\.fits$',a) :r.append(a)
    return r
def info(k):
    try:
        (h,_),(s,o)=hdr(k)
        return dict(k=k,t=h.get('TARGNAME'),f=re.search(r'_(f[a-z0-9]+)_[ij]',k)[1],exp=h.get('EXPTIME',s.get('EXPTIME')),n=h.get('NDRIZIM',s.get('NDRIZIM')),nc=s.get('NCOMBINE'),date=h.get('DATE-OBS',s.get('DATE-OBS')),ra=s['CRVAL1'],dec=s['CRVAL2'],nx=s['NAXIS1'],ny=s['NAXIS2'],cd=[round(s.get(c,0)*3600,4) for c in('CD1_1','CD1_2','CD2_1','CD2_2')],bu=s.get('BUNIT'),off=o,w=s.get('WCSNAME'),pi=h.get('PR_INV_L'),ph=s.get('PHOTFLAM',h.get('PHOTFLAM')))
    except Exception as e:return dict(k=k,err=str(e))
if __name__=='__main__':
    ks=sum((products(p) for p in sys.argv[1:]),[])
    with T(16) as t:R=list(t.map(info,ks))
    json.dump(R,open('info_'+'_'.join(sys.argv[1:])[:20]+'.json','w'))
    for r in R:print({k:v for k,v in r.items() if k!='k'} if 'err' in r else (r['k'].split('/')[-1][4:],r['t'],r['exp'],r['n'],r['date'],round(r['ra'],4),round(r['dec'],4),r['nx'],r['ny'],r['cd'],r['bu'],r['w'],r['pi']))
