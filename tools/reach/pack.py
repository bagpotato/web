# python pack.py <folder>: joins the frames into paw.webp and hand.webp (needs numpy and Pillow).
import numpy as np, sys, os
from PIL import Image, ImageFilter
out=sys.argv[1]
for n in ('paw','hand'):
    P=[]
    for i in range(9):
        a=np.asarray(Image.open(f'{n}{i}.png').convert('RGBA')).astype(float)/255; m=a[...,3]
        c=a[...,:3].copy()
        # spread the colours a few dots past the edge so filtering never mixes in the background
        k=(m>.5).astype(float); col=c*k[...,None]
        for _ in range(10):
            s=sum(np.roll(col*k[...,None],d,ax) for ax in(0,1) for d in(1,-1)); w=sum(np.roll(k,d,ax) for ax in(0,1) for d in(1,-1))
            new=(k==0)&(w>0); col[new]=(s[new]/w[new][:,None]); k=np.where(new,1,k)
        col[k==0]=.5
        ink=np.where(m>.5,.2+.8*np.clip(c[...,2],0,1),0)*1.
        P.append((col[...,0],col[...,1],ink))
    planes=[np.vstack([np.hstack([P[r*3+q][k] for q in range(3)]) for r in range(3)]) for k in range(3)]
    im=Image.fromarray((np.vstack(planes)*255).round().astype('uint8'))
    f=f'{out}/{n}.webp'; im.save(f,quality=82,method=6); print(f,im.size,os.path.getsize(f)//1024,'KB')
