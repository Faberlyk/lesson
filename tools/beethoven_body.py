import numpy as np
from scipy.ndimage import gaussian_filter as G, map_coordinates
from PIL import Image
rng=np.random.default_rng(7)
SS=6; OUT=3   # px per unit when drawing / in the file
L=np.array([-.5,-.62,.6]);L/=np.linalg.norm(L)
def grid(w,h):
    y,x=np.mgrid[0:h*SS,0:w*SS]/SS; return x+.5/SS,y+.5/SS
def noise(shape,s,ax=1.):
    n=G(rng.standard_normal(shape),(s*SS*ax,s*SS)); return n/n.std()
def smax(a,b,k):
    h=np.clip(.5+.5*(a-b)/k,0,1); return b+(a-b)*h+k*h*(1-h)
def cap(x,y,p,q,r1,r2,flat=1.):
    """height of a tapered limb p->q (x,y,z)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;l=(d[:2]**2).sum()+1e-9
    t=np.clip(((x-p[0])*d[0]+(y-p[1])*d[1])/l,0,1);r=r1+(r2-r1)*t
    e=np.hypot(x-p[0]-d[0]*t,y-p[1]-d[1]*t)
    return np.where(e<r,p[2]+d[2]*t+flat*np.sqrt(np.maximum(r*r-e*e,0)),-50-e),r-e
def shade(z,col,alpha,spec=.1,shin=12,rim=.35,ao=1.,soft=.25):
    zz=G(np.where(alpha>0,z,np.nan_to_num(z.min()if 0 else 0)),soft*SS)
    gy,gx=np.gradient(zz,1/SS);n=np.stack([-gx,-gy,np.ones_like(z)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    dif=np.clip(n@L,0,1);H=L+np.array([0,0,1]);H/=np.linalg.norm(H);sp=np.clip(n@H,0,1)**shin
    fill=np.clip(n@(np.array([.75,.1,.5])/.91),0,1)
    sh=np.zeros_like(z);h,w=z.shape;yy,xx=np.mgrid[0:h,0:w]
    for s in np.linspace(.8,14,14):
        a=map_coordinates(zz,[yy+L[1]*s*SS,xx+L[0]*s*SS],order=1,mode='nearest');sh=np.maximum(sh,np.clip((a-zz-L[2]*s)/(1.2+.12*s),0,1))
    sh=G(sh,.5*SS);occ=np.clip((G(zz,2.2*SS)-zz)/4,0,1)*ao
    k=(.2+.95*dif*(1-.75*sh)+.2*fill)*(1-.6*occ)
    c=col*k[...,None]+spec*(sp*(1-sh))[...,None]
    f=(1-n[...,2])**2.2*rim;c+=f[...,None]*np.array([.42,.5,.68])
    return c
def save(name,c,a,crop=None):
    c=np.clip(c,0,1);c=c*(1+.03*rng.standard_normal(a.shape)[...,None])
    im=np.dstack([np.clip(c,0,1)*a[...,None],a]);h,w=a.shape;f=SS//OUT
    im=im.reshape(h//f,f,w//f,f,4).mean((1,3));al=im[...,3:];im[...,:3]=im[...,:3]/np.maximum(al,1e-4)
    Image.fromarray((np.clip(im,0,1)*255).astype('uint8'),'RGBA').save(name+'.png')
C=lambda h:np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])**1.0
COAT,SKIN=C('2f3849'),C('e0a583')
def cloth(shape):return 1+.05*noise(shape,.25)+.05*noise(shape,3)
smooth=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
# ---------------- torso 200x130, page origin (30,104)
def torso():
    w,h=200,140;x,y=grid(w,h);u=np.abs(x-100);sg=np.sign(x-100)
    top=np.interp(u,[0,18,34,60,80,88,93,100],[4,5,12,21,29,36,48,70])
    side=np.interp(y,[0,30,50,75,100,130],[93,93,91,84,79,78])
    ed=np.minimum(y-top,side-u);ed=np.minimum(ed,40);a=np.clip(ed*SS*.6,0,1)
    rx=side+1;z=34*np.sqrt(np.clip(1-(u/rx)**2.4,0,1))*np.sqrt(np.clip((y-top)/26,0,1).clip(0,1)*.75+.25*(y>top))
    z+=6*np.exp(-((u-38)/26)**2-((y-52)/26)**2)
    # ткань тянется от подмышек и пуговицы
    f=noise(x.shape,4,2.2)*.5
    for (cx,cy,ang,am,wd,ln) in [(78,50,.55,2.2,3.2,20),(74,60,.35,2,3,22),(68,72,.2,1.6,3,22),(60,92,-.15,1.5,3,24),(56,106,-.3,1.7,3,22)]:
        p=(u-cx)*np.cos(ang)+(y-cy)*np.sin(ang);q=-(u-cx)*np.sin(ang)+(y-cy)*np.cos(ang)+1.5*np.sin(p/9)
        f+=am*np.exp(-(q/wd)**2-(p/ln)**2)
    z=z+f
    col=np.ones(x.shape+(3,))*COAT*cloth(x.shape)[...,None]
    # проём: жилет и рубашка
    op=np.interp(y,[0,30,60,88,100,130],[34,30,20,9,7,10]);inn=u<op
    vest=C('d9cbb0')*(1+.03*noise(x.shape,.3)[...,None])
    zi=z-5-.55*f
    seam=np.exp(-((x-100)/.6)**2);zi=zi-.9*seam
    col=np.where(inn[...,None],vest,col);z=np.where(inn,zi,z)
    # отвороты: слой выше сюртука с вырезом
    lo=np.interp(y,[0,20,34,38,41,70,100,104],[46,50,58,61,50,40,11,9]);lap=(u>=op-1.5)&(u<lo)&(y<103)
    dd=np.minimum(u-op+1.5,lo-u);t=3.2*smooth(0,1.6,dd)+1.6*np.exp(-((u-op-1.5)/3)**2)
    z=np.where(lap,z+t,z);col=np.where(lap[...,None],C('384257')*cloth(x.shape)[...,None],col)
    # строчка по краю
    st=(np.abs(lo-u-2)<.35)&(np.sin(y*3.4)>-.2)&lap;col=np.where(st[...,None],col*.72,col)
    # воротник
    cl=np.interp(y,[0,10,20,30,40],[40,46,50,44,30]);k=(u<cl)&(u>op-4)&(y>top-2)&(y<34)
    z=np.where(k,z+3.4*smooth(0,2.5,np.minimum(cl-u,34-y)),z);col=np.where(k[...,None],C('1f2633')*cloth(x.shape)[...,None],col)
    # пуговицы
    def btn(cx,cy,r,c):
        nonlocal z,col
        d=np.hypot(x-cx,y-cy);m=d<r;z=np.where(m,z+2.2*np.sqrt(np.clip(1-(d/r)**2,0,1))**.5+.5*((d>r*.72)),z);col=np.where(m[...,None],C(c),col)
    for i in range(3):btn(100+3.2,60+i*13,1.9,'c9a256')
    for s in(-1,1):
        for i,(bx,by) in enumerate([(38,88),(31,107),(29,126)]):btn(100+s*bx,by,3.5,'c79a48')
    c=shade(z,col,a,spec=.09,rim=.38);c=np.where((col[...,0]>col[...,2]*1.6)[...,None],c*1.15,c)
    save('torso',c,a)
# ---------------- рукава: ось вниз, начало в точке (22,20) / (18,14)
def sleeve(name,L1,r0,r1,cuff):
    global L
    L=np.array([-.42,-.12,.9]);L/=np.linalg.norm(L)
    w,h=48,int(L1)+(36 if not cuff else 30);h+=h%2;x,y=grid(w,h);cx=24;y0=20
    zz,e=cap(x,y,(cx,y0,0),(cx,y0+L1,0),r0,r1)
    e+=.5*noise(x.shape,5,1.6)*smooth(0,8,y-y0+10);r=np.interp(y,[y0,y0+L1],[r0,r1])
    z=np.sqrt(np.clip(r*r-(np.clip(r-e,0,None))**2,0,None))
    f=.45*noise(x.shape,3,1.3)
    cs=[(L1*.93,2.2),(L1*.78,1.7),(L1*.6,1.2),(6,1.4),(17,1.)]if not cuff else[(4,2.2),(13,1.8),(23,1.2),(L1*.72,1.)]
    for i,(yy,am) in enumerate(cs):
        s=1 if i%2 else -1;q=y-y0-yy+s*(x-cx)*.42+1.6*np.sin(x*.35+i*2);f+=.75*am*np.exp(-(q/2.8)**2)-.45*am*np.exp(-((q-4.2)/2.6)**2)
    z=z+f*smooth(0,5,e);a=np.clip(e*SS*.6,0,1);col=np.ones(x.shape+(3,))*COAT*cloth(x.shape)[...,None]
    if cuff:
        ed=y0+L1-9;wt=y>y0+L1+1;m=(y>ed)
        rc=np.where(wt,r1-1.8,r1+1.5);d=np.abs(x-cx);bow=(d/r1)**2*2;yb=y+bow
        e2=rc-d;z2=np.sqrt(np.clip(rc**2-d**2,0,None))+np.where(wt,.5*np.sin(x*2.1)-1,.2)
        lim=y0+L1+8;m=yb>ed;z=np.where(m,z2,z);a=np.where(m,np.clip(e2*SS*.6,0,1)*np.clip((lim-yb)*SS*.6,0,1),a)
        wt=yb>y0+L1+1;col=np.where((m&~wt)[...,None],C('384257')*cloth(x.shape)[...,None],col);col=np.where(wt[...,None],C('f2ece0'),col)
        z=np.where(wt,z-1.6,z)
        for by in(ed+4.5,):
            q=np.hypot(x-cx-r1*.5,yb-by);k=q<1.6;z=np.where(k,z+1.4,z);col=np.where(k[...,None],C('c79a48'),col)
    c=shade(z,col,a,spec=.09,rim=.42)
    if not cuff:a=a*smooth(y0-17,y0-7,y)
    save(name,c,a)
# ---------------- кисти: запястье вверху (24,8), пальцы вниз
def hand(name,kind):
    global L
    L=np.array({'open':[.4,.62,.68],'fist':[.4,.62,.68],'flat':[-.6,-.5,.62]}[kind]);L/=np.linalg.norm(L)
    w,h=48,56;x,y=grid(w,h);z=np.full(x.shape,-60.);e=np.full(x.shape,-60.);tip=np.zeros_like(x);cr=np.zeros_like(x)
    def add(p,q,a,b,k=1.6,fl=.9):
        nonlocal z,e
        zz,d=cap(x,y,p,q,a,b,fl);z=np.where((z>-20)&(zz>-20),smax(z,zz,k),np.maximum(z,zz));e=smax(e,d,k*.8)
    def pt(cx,cy,r):
        nonlocal tip;tip=np.maximum(tip,np.exp(-((x-cx)**2+(y-cy)**2)/(r*r)))
    def line(p,q,wd,am):
        nonlocal cr
        d=cap(x,y,(*p,0),(*q,0),0,0)[1];cr-=am*np.exp(-(d/wd)**2)
    add((24,2,0),(24,12,0),6.6,7.2,3,.75)
    if kind in('open','flat'):
        sp=1. if kind=='open' else .32
        add((21,14,0),(18.5,26,0),7,5.4,3,.7);add((27,14,0),(29,25.5,0),7,5,3,.7);add((24,15,0),(24,27,0),7,5.5,3,.7)
        F=[(16.2,27,-.24,[8.4,5.6,4.6],2.75),(21.4,28.6,-.07,[9.4,6.3,4.8],2.9),(26.6,28.2,.1,[8.8,5.8,4.6],2.75),(31.4,25.6,.3,[6.8,4.4,4.],2.35)]
        for i,(fx,fy,an,ls,r) in enumerate(F):
            an*=sp;px,py,pz=fx,fy,0.;
            for j,l in enumerate(ls):
                b=an+(.05*(i-1.5)*j*sp);l2=l*(1 if kind=='open' else [.98,.9,.8][j]);qx,qy=px+np.sin(b)*l2,py+np.cos(b)*l2;qz=pz+([.5,.9,1.2][j] if kind=='open' else [0,-.7,-1.2][j])
                add((px,py,pz),(qx,qy,qz),r*(1-.05*j),r*(.95-.06*j),.9,.95)
                if j:
                    dx,dy=np.cos(b)*r*.8,-np.sin(b)*r*.8;line((px-dx,py-dy),(px+dx,py+dy),.4,.55 if kind=='open' else .3)
                    if kind=='flat':pt(px,py,2.4)
                px,py,pz=qx,qy,qz
            pt(px,py,3.4)
            if kind=='flat':
                q=((x-px)/1.55)**2+((y-py-.2)/2.1)**2;cr+=.22*smooth(0,.35,1-q)
                line((fx,fy-3),(24+(fx-24)*.5,14),1.1,-.3);pt(fx,fy-1,3.2)
        if kind=='open':
            add((17,14,2),(11.5,21,3),5.4,4,3,.8);add((11.5,21,3),(6.5,27.5,3.5),3.5,3,1.2);add((6.5,27.5,3.5),(4.2,33,4),3,2.4,1.);pt(4.4,33,4)
            line((13.5,25.5),(20,20),.55,.8);line((20,20),(22,12),.55,.7);line((15,26),(28,21.5),.5,.6);line((20,26.5),(32,23),.5,.6);pt(15,17,6);pt(29,17,5)
        else:
            add((16,13,-1),(12.5,21,0),4.6,3.6,3,.8);add((12.5,21,0),(12,28.5,0),3.3,2.9,1.2);add((12,28.5,0),(13,33,0),2.9,2.3,1.);pt(13,33,3)
    else:   # кулак, держит палочку
        add((22,13,0),(20,27,0),8,8,3,.7);add((27,14,0),(28,26,0),7,7,3,.7)
        for i,(fy,l,r) in enumerate([(16.5,17,3.1),(22,18.5,3.4),(27.8,18.5,3.4),(33.4,16.5,3.2)]):
            add((33-.4*abs(i-1.5),fy+.5,2),(25,fy,7),r,r,.7);add((25,fy,7),(33-l,fy+.6,5.5),r,r*.88,.7);pt(33,fy,3.6);pt(33-l,fy,2.6);line((25.5,fy-2.6),(25.5,fy+2.6),.5,.35)
        add((13,20,3),(12.5,30,7),4.2,3.7,2.);add((12.5,30,7),(17.5,38.5,9.5),3.5,3.1,1.);add((17.5,38.5,9.5),(23,40.5,9.5),3.1,2.5,1.);pt(23,40.5,3.5);pt(17.5,38.5,3)
        q=((x-22.6)/2.3)**2+((y-40.2)/1.6)**2;cr+=.25*smooth(0,.35,1-q)
    a=np.clip((e+.0)*SS*.6,0,1);z=np.where(z<-20,0,z)+3;z=np.where(a>0,z+cr+.035*noise(x.shape,.5),0)
    # край мягко уходит вниз
    col=np.ones(x.shape+(3,))*SKIN;col=col*(1-tip[...,None]*np.array([.02,.17,.2]));col*=(1+.03*noise(x.shape,3))[...,None]*np.array([1,1,1]);col=col*(1+np.minimum(cr,0)[...,None]*np.array([.16,.3,.34]))
    c=shade(z,col,a,spec=.12,shin=22,rim=.12,ao=.9,soft=.22);c*=np.array([1.04,.97,.94])
    save(name,c,a)
if __name__=='__main__':
    torso();sleeve('upper',56,17,13.5,0);sleeve('fore',46,13.5,9.5,1)
    for k in('open','flat','fist'):hand(k,k)
    for n in('torso','upper','fore','open','flat','fist'):Image.open(n+'.png').save('beet_'+n+'.webp',quality=86,method=6)
