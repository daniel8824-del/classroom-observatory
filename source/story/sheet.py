import json,sys,numpy as np;import sat;from sat import *;from multiprocessing import Pool;from PIL import Image
sat.P=json.load(open('posen.json'));sat.PX=.2;sat.n=int(sat.FOV/sat.PX)
def f(i):
    d=f'n{i}';s=2*(1/np.sin(np.radians(45)))**.6;c=scene(d,3)*10**(-.4*np.array([.10,.16,.27])*1.41);jit=np.sqrt(.18*(550e-6*AS/200)**(1/3)*(s/.976)**(5/3));st=np.sqrt(max(.09,s*s-(2.3548*jit)**2));r=[]
    for a,pk in((view(c,15,0,21,0,980),.86),(view(c,200,.34,132,st),.95)):
        a=a[40:360,40:360];a=srgb(np.clip(a/a.max()*pk,0,1));r.append((np.clip(a,0,1)*255).astype('u1'))
    return r
if __name__=='__main__':
    with Pool(4) as p:R=p.map(f,range(64),chunksize=2)
    for k in(0,1):
        im=Image.new('RGB',(2048,2048))
        for i,r in enumerate(R):im.paste(Image.fromarray(r[k]).resize((256,256),Image.LANCZOS),(256*(i%8),256*(i//8)))
        im.save(f'/tmp/story/n{k+1}.jpg',quality=91)
