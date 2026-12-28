import json,base64,numpy as np
z=np.load('sc.npz');s=float(z['s']);b=lambda a:base64.b64encode((np.clip(np.sqrt(np.clip(a*s,0,1)),0,1)*255+.5).astype('u1').tobytes()).decode()
J=json.load(open('jc.json'));K={f:float(np.load(f'sm_{f}.npz')['k']) for f in('F467M','F502N','F631N')}
rad=z['rad'];r=z['r'];tau=np.interp(rad,[74657,74658,92000,92001,99000,99001,104500,104501,117500,117501,122050,122051,136775,136776],[0,.1,.12,1.2,1.2,2,2,3,2.5,.1,.12,.7,.5,0])
o=dict(jup=dict(k=[J['K']['F631N'],J['K']['F502N'],J['K']['F467M']],d0=9476.0),sat=dict(k=[K['F631N'],K['F502N'],K['F467M']],g=b(z['g'][::1]),n=361,ring=b(z['r']),r0=float(rad[0]),dr=100,nr=len(rad),tau=base64.b64encode((np.clip(tau/4,0,1)*255+.5).astype('u1').tobytes()).decode()))
t='// 허블 OPAL 관측에서 뽑은 값. 만든 순서는 hubble-data/pl.py, jm.py, jc.py, sm.py, sc.py, pgen.py\nexport const PLANET = '+json.dumps(o)+';\n'
open('/tmp/obs/work/source/src/planet.data.js','w').write(t);print(len(t),o['jup'],o['sat']['k'])
