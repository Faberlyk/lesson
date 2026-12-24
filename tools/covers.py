# Обложки пьес: своя 3D-сцена, рендер Cycles. pip install bpy (Python 3.13)
# python covers.py shchedryk 1200 32 4 .3 /полный/путь/shchedryk.png
import bpy,bmesh,sys,math
from mathutils import Vector
name,res,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mat(n,c,rough,coat=0,metal=0,bump=0,rvar=0,sss=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];i=b.inputs;i['Base Color'].default_value=(*c,1);i['Roughness'].default_value=rough;i['Metallic'].default_value=metal;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.04
    if sss:i['Subsurface Weight'].default_value=sss;i['Subsurface Radius'].default_value=(.3,.2,.12);i['Subsurface Scale'].default_value=.3
    if bump or rvar:
        x=t.nodes.new('ShaderNodeTexCoord');z=t.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=1.4;z.inputs['Detail'].default_value=9;t.links.new(x.outputs['Object'],z.inputs['Vector'])
        if rvar:
            r=t.nodes.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.35;r.inputs['From Max'].default_value=.7;r.inputs['To Min'].default_value=rough;r.inputs['To Max'].default_value=rough+rvar;t.links.new(z.outputs['Fac'],r.inputs['Value']);t.links.new(r.outputs['Result'],i['Roughness'])
        if bump:
            f=t.nodes.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=60;f.inputs['Detail'].default_value=4;t.links.new(x.outputs['Object'],f.inputs['Vector']);u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.02;t.links.new(f.outputs['Fac'],u.inputs['Height']);t.links.new(u.outputs['Normal'],i['Normal'])
    return m
IV=mat('ivory',(.83,.79,.70),.17,.5,rvar=.03,sss=.12);EB=mat('ebony',(.006,.006,.007),.22,.35,bump=.02,rvar=.04);LQ=mat('lacquer',(.004,.004,.005),.03,1);FE=mat('felt',(.32,.006,.012),.95);GO=mat('gold',(.72,.42,.13),.32,.3,1,rvar=.12);ST=mat('steel',(.62,.61,.6),.2,0,1);CO=mat('copper',(.75,.3,.13),.28,0,1);WO=mat('wood',(.26,.1,.035),.3,.6,rvar=.1);MB=mat('matte',(.006,.006,.007),.75);FW=mat('wfelt',(.75,.72,.64),.95)
def poly(pts,z0,z1,m,bev=.08,seg=4):
    b=bmesh.new();v=[b.verts.new((x,y,z0)) for x,y in pts];f=b.faces.new(v);r=bmesh.ops.extrude_face_region(b,geom=[f]);bmesh.ops.translate(b,verts=[q for q in r['geom'] if isinstance(q,bmesh.types.BMVert)],vec=(0,0,z1-z0));bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('m');b.to_mesh(me);b.free();o=bpy.data.objects.new('o',me);S.collection.objects.link(o);me.materials.append(m)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=seg;q.limit_method='ANGLE';w=o.modifiers.new('n','WEIGHTED_NORMAL')
        for p in me.polygons:p.use_smooth=True
    return o
box=lambda x0,x1,y0,y1,z0,z1,m,bev=.08:poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z0,z1,m,bev)
def keyboard(n=42,down=()):
    W=2.35;g=.055;off={0:None};bl={0:-.28+0,1:.28,3:-.33,4:0,5:.33}  # после до, ре, фа, соль, ля
    x0=-n*W/2;c=.62
    def bx(i):return x0+(i+1)*W+bl[i%7]
    for i in range(n):
        a,b=x0+i*W+g/2,x0+(i+1)*W-g/2;l=bx(i-1)+c if i and (i-1)%7 in bl else a;r=bx(i)-c if i%7 in bl else b
        k=poly([(a,0),(b,0),(b,5.05),(r,5.05),(r,15),(l,15),(l,5.05),(a,5.05)] if True else [],-2,0,IV,.07,4)
        import random;random.seed(i);k.location.z=random.uniform(-.012,.012)
        if i in down:k.rotation_euler.x=math.radians(-0);k.location.z=-.8
        if i%7 in bl and i<n-1:
            x=bx(i);h=1.15;v=[(x-.55,5.15,-.3),(x+.55,5.15,-.3),(x+.55,15,-.3),(x-.55,15,-.3),(x-.44,5.75,h),(x+.44,5.75,h),(x+.44,15,h),(x-.44,15,h)]
            me=bpy.data.meshes.new('b');me.from_pydata(v,[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);me.materials.append(EB);o=bpy.data.objects.new('b',me);S.collection.objects.link(o);q=o.modifiers.new('b','BEVEL');q.width=.13;q.segments=5;o.modifiers.new('n','WEIGHTED_NORMAL')
            for p in me.polygons:p.use_smooth=True
    X=n*W/2;box(-X-9,X+9,-3.2,-.25,-6,-.75,MB,.25);box(-X,X,14.55,15.3,-.5,1.25,FE,.15);f=box(-X-9,X+9,15.2,17,-1,13,LQ,.3);f.rotation_euler.x=math.radians(-7);box(-X,X,-.2,15,-4,-2.2,EB,0)
    box(-X-9,-X-.1,-.4,15.5,-3,2.6,LQ,.4);box(X+.1,X+9,-.4,15.5,-3,2.6,LQ,.4)
def area(loc,to,size,power,col=(1,1,1),sy=None,gl=True):
    l=bpy.data.lights.new('l','AREA');l.energy=power;l.color=col;l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.visible_glossy=gl;o.visible_camera=False;o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,to,lens,fs,focus,roll=0,sh=0):
    c=bpy.data.cameras.new('c');c.lens=lens;c.sensor_width=36;c.shift_y=sh;c.dof.use_dof=True;c.dof.aperture_fstop=fs;c.dof.aperture_blades=9;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=loc;q=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y');o.rotation_euler=q.to_euler();o.rotation_euler.rotate_axis('Z',math.radians(roll));c.dof.focus_distance=(Vector(focus)-Vector(loc)).length;S.camera=o
def strings():
    box(-60,60,-60,60,-6,-5,GO,0);import random
    for i in range(70):
        x=-24.5+i*.7;b=i<28;bpy.ops.mesh.primitive_cylinder_add(radius=.13 if b else .055,depth=130,location=(x,0,0),rotation=(math.pi/2,0,0),vertices=20);o=bpy.context.object;o.data.materials.append(CO if b else ST);bpy.ops.object.shade_smooth()
    for i in range(24):
        x=-24.15+i*2.1;box(x-.62,x+.62,-3,3.4,.2,.75,FW,.1);box(x-.65,x+.65,-3.1,3.5,.75,2.6,LQ,.12)
    for k,x in enumerate((-15,9)):box(x-1,x+1,-60,60,1.8,4,GO,.5)
    box(-60,60,16,21,-3,.6,GO,.5);box(-60,60,-15,-12.5,-5,-.15,WO,.2)
    for i in range(35):
        x=-24.2+i*1.4
        for j in(0,1.6):bpy.ops.mesh.primitive_cylinder_add(radius=.34,depth=3,location=(x+j*.4,17.6+j,1.4),vertices=24);o=bpy.context.object;o.data.materials.append(ST);q=o.modifiers.new('b','BEVEL');q.width=.07;bpy.ops.object.shade_smooth()
# тёплый и холодный свет задают настроение
C=dict(blue=((.55,.72,1),(.2,.4,1)),warm=((1,.78,.55),(1,.36,.1)),gold=((1,.86,.66),(1,.6,.2)),violet=((.86,.78,1),(.5,.2,1)),green=((.8,1,.88),(.1,.8,.4)),red=((1,.86,.8),(1,.06,.05)),neutral=((1,.97,.93),(.65,.8,1)),rose=((1,.88,.84),(1,.3,.35)))
V=dict(splash=('low','blue'),clair=('low','blue'),elise=('top','rose'),entertainer=('front','gold'),gymnopedie=('strings','violet'),king=('low','green'),minuet=('top','neutral'),moonlight=('along','blue'),nocturne=('macro','blue'),ode=('along','warm'),prelude=('front','neutral'),shchedryk=('macro','red'),turca=('strings','gold'),jingle=('macro','warm'),swan=('front','blue'),largo=('along','rose'),french=('front','violet'),doll=('macro','rose'),musette=('low','gold'),march=('strings','red'),burlesque=('along','green'))
shot,tone=V[name];k,a=C[tone];E=1
if shot!='strings':keyboard()
else:strings()
T=(0,6,0)
if name=='clair':cam((-19,-13,7.5),(4,8,.2),56,.26,(-6.5,4.6,.8),0,-.1);area((26,34,30),T,14,42000,k,30);area((-34,2,16),(-6,8,0),10,9000,a)
elif name=='king':cam((20,-14,9),(-3,8,.2),54,.26,(7,4.8,.8),0,-.1);area((-26,34,30),T,14,40000,k,30);area((34,4,16),(6,8,0),10,14000,a)
elif name=='elise':cam((-3,-9,33),(1.5,6,0),50,.6,(1,6.5,.6),24,-.06);area((-34,24,22),T,12,34000,k,24);area((30,-8,20),(4,6,0),8,6000,a,gl=False)
elif name=='minuet':cam((5,-13,30),(-1,6.5,0),46,.6,(-1,6.5,.6),-20,-.08);area((34,26,20),T,12,34000,k,24);area((-30,-8,20),(-4,6,0),8,4500,a,gl=False)
elif name=='entertainer':cam((-3,-30,15),(-1,9,1),58,.4,(-1,5.6,.6),0,-.05);area((-26,16,34),T,12,26000,k,26);area((26,-4,15),(6,8,2),6,7000,a,gl=False);area((0,-24,34),(0,16,7),2,1500,k,34)
elif name=='prelude':cam((9,-24,19),(0,8.5,.5),60,.36,(1,5.6,.6),0,-.06);area((26,20,34),T,12,30000,k,26);area((-26,-4,15),(-6,8,2),6,5000,a,gl=False)
elif name=='moonlight':cam((-30,3.2,8.8),(0,7.4,0),58,.3,(-12,5.8,.9),0,-.06);area((22,36,26),(-2,8,0),12,60000,k,32);area((-18,-24,18),(-8,6,0),10,14000,a,gl=False);area((-34,20,30),(-8,8,0),8,12000,k)
elif name=='ode':cam((29,-1.5,10.5),(0,8,0),60,.3,(12,5.8,.9),0,-.06);area((-22,36,26),(2,8,0),12,60000,k,32);area((18,-24,18),(8,6,0),10,14000,a,gl=False);area((34,20,30),(8,8,0),8,14000,k)
elif name=='nocturne':cam((-9,-7.5,6.2),(1,7.8,.3),62,.42,(-1.8,5.3,.7),0,-.08);area((16,32,22),T,10,34000,k,28);area((-26,10,12),(-2,8,0),8,9000,a)
elif name=='shchedryk':cam((8.5,-9,8.2),(-1,7.4,.2),62,.42,(1.8,5.3,.7),0,-.08);area((-16,32,22),T,10,36000,k,28);area((26,12,12),(2,8,0),8,14000,a)
elif name=='jingle':cam((-20,-10,13),(2,8.5,.2),60,.4,(-6,5.6,.8),-8,-.06);area((28,28,28),T,12,40000,k,30);area((-26,16,12),(-2,8,0),8,16000,(1,.08,.05))
elif name=='swan':cam((2,-20,25),(-2,7.2,0),62,.5,(-1,6,.6),-34,-.06);area((-30,26,16),T,8,34000,k,30);area((26,2,18),(4,6,0),8,2500,(1,1,1),gl=False)
elif name=='largo':cam((-26,-4,12),(0,8,0),58,.3,(-9,5.8,.9),6,-.06);area((22,34,24),(-2,8,0),12,52000,C['gold'][0],32);area((-20,-20,18),(-6,6,0),10,9000,a,gl=False)
elif name=='gymnopedie':cam((20,-21,17),(1,4,0),50,.5,(5,-.5,1.6),0,-.05);area((-26,30,34),(0,2,0),14,42000,k,26);area((32,14,16),(4,2,0),9,16000,a)
elif name=='french':cam((-24,-15,20),(2,7.5,0),64,.32,(-3,5.7,.7),10,-.06);area((28,30,20),T,10,42000,k,30);area((-28,14,12),(-4,8,0),8,11000,a)
elif name=='doll':cam((-3,-8.5,11),(2.2,7,.2),64,.45,(.2,5.4,.7),16,-.06);area((26,30,18),T,9,30000,k,28);area((-24,8,12),(-2,7,0),8,9000,a)
elif name=='splash':cam((23,-13,12),(-2,8,.2),60,.3,(6,5.4,.8),14,-.06);area((-28,32,20),T,9,46000,(.45,.75,1),30);area((30,10,12),(4,8,0),9,17000,(.05,.45,1))
elif name=='musette':cam((27,-9,6.5),(-2,8.4,.3),58,.24,(8,5.2,.8),-5,-.08);area((-28,30,26),T,12,42000,k,30);area((30,16,12),(4,8,0),8,9000,a)
elif name=='march':cam((2,-25,24),(0,2,0),50,.5,(0,-.5,1.6),16,-.05);area((-28,28,30),(0,2,0),12,38000,k,26);area((30,8,14),(4,2,0),8,20000,a)
elif name=='burlesque':cam((25,-9,17),(0,7.6,0),62,.34,(5,5.6,.8),-12,-.06);area((-24,32,24),T,11,46000,k,30);area((22,-18,16),(6,6,0),9,9000,a,gl=False)
else:cam((-23,-20,15),(-1,4,0),52,.5,(-6.5,-.5,1.6),0,-.05);area((26,30,34),(0,2,0),14,34000,k,26);area((-32,14,16),(-4,2,0),9,9000,a)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(*[x*.012 for x in k],1)
S.render.engine='CYCLES';y=S.cycles;y.samples=spp;y.use_denoising=True;y.denoiser='OPENIMAGEDENOISE';y.max_bounces=5;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.sample_clamp_indirect=6;S.render.threads_mode='FIXED';S.render.threads=int(sys.argv[4]) if len(sys.argv)>4 else 4
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(sys.argv[5]) if len(sys.argv)>5 else 0
S.render.resolution_x=S.render.resolution_y=res;S.render.filepath=sys.argv[6];bpy.ops.render.render(write_still=True)
