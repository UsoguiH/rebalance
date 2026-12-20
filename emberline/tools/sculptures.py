"""Rebuild each of the six original service sculptures with Blender 4.3 / Cycles.
blender -b -t 2 -P sculptures.py -- 512 24 product website branding video development ai
"""
import bpy as b, sys, os, math as m
from mathutils import Vector, Euler
from math import sin,cos,pi,radians as rad
args=sys.argv[sys.argv.index('--')+1:]
size,spp=int(args[0]),int(args[1])
home=os.path.dirname(os.path.realpath(__file__))
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene.render.engine='CYCLES'
scene.cycles.device='CPU'
scene.cycles.max_bounces=10
scene.cycles.glossy_bounces=5
scene.cycles.diffuse_bounces=2
scene.cycles.transmission_bounces=7
scene.cycles.samples=spp
scene.cycles.use_denoising=False
scene.cycles.sample_clamp_indirect=3
scene.render.resolution_x=scene.render.resolution_y=size
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.quality=96
scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-0.35
world=scene.world=b.data.worlds.new('Stage')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.092,.17,1)
camdata=b.data.cameras.new('Camera')
cam=b.data.objects.new('Lens',camdata)
scene.collection.objects.link(cam)
cam.location=(0,0,12)
camdata.type='ORTHO';camdata.ortho_scale=5.0
scene.camera=cam
def light(p,color,power,w,h):
    data=b.data.lights.new('Softbox','AREA');data.energy=power;data.color=color
    data.shape='RECTANGLE';data.size=w;data.size_y=h
    ob=b.data.objects.new('Strip',data);scene.collection.objects.link(ob)
    ob.location=p;ob.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
    return ob
light((-4,5,4),(1,.92,.88),680,5.3,2)
light((5,1,3),(.8,.88,1),435,1.2,5.6)
light((1.5,5,-2),(.99,.99,1),1020,3.9,2)
light((-4,-2,-2),(.84,.86,1),760,2.3,3.8)
light((-3,2,1),(1,.95,.86),118,.32,6.2)
light((0,-4.5,3.5),(.83,.74,1),130,4.8,.52)
back=light((2,-2,-4),(1,.2,.05),960,3.2,4.3)
def mat(rgb,metal=.45,rough=.18,glass=.0,emit=.0,coat=.6):
    mat=b.data.materials.new('Finish');mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF')
    for k,v in {'Base Color':(*rgb,1),'Coat Weight':coat,'Coat Roughness':.1,'Roughness':rough,'Metallic':metal,'Transmission Weight':glass,'IOR':1.48,'Emission Color':(*rgb,1),'Emission Strength':emit}.items():bs.inputs[k].default_value=v
    return mat
def mesh(v,f):
    data=b.data.meshes.new('Surface');data.from_pydata(v,[],f);data.update()
    ob=b.data.objects.new('Object',data);scene.collection.objects.link(ob)
    return ob
def finish(o,M,bevel=0,rot=None,p=None,loc=None):
    if p is not None:o.parent=p
    if loc is not None:o.location=loc
    if rot:o.rotation_euler=tuple(map(rad,rot))
    if M:o.data.materials.append(M)
    if o.type=='MESH':
        for poly in o.data.polygons:poly.use_smooth=True
        if bevel:
            mod=o.modifiers.new('Rounded edge','BEVEL');mod.width=bevel;mod.segments=9;mod.harden_normals=True;mod.use_clamp_overlap=False
            o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return o
def group(rot=(0,0,0),p=None,loc=None):
    o=b.data.objects.new('Assembly',None);scene.collection.objects.link(o)
    return finish(o,None,0,rot,p,loc)
def prism(pts,depth,M,loc,p=None,bev=0,rot=None):
    n=len(pts)
    v=[(x,y,d) for d in (-depth/2,depth/2) for x,y in pts]
    f=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    for i in range(n):
        j=(i+1)%n;f.append((i,j,n+j,n+i))
    return finish(mesh(v,f),M,bev,rot,p,loc)
def squircle(w,h,d,r,M,loc,p,bev=.055,rot=None):
    pts=[]
    for i in range(4):
        a=(1 if i in (0,3) else -1)*(w/2-r)
        c=(1 if i in (0,1) else -1)*(h/2-r)
        for j in range(25):
            angle=(i+j/24)*pi/2;pts.append((a+cos(angle)*r,c+sin(angle)*r))
    return prism(pts,d,M,loc,p,bev,rot)
def ball(loc,r,M,p=None,scale=None):
    b.ops.mesh.primitive_uv_sphere_add(segments=80,ring_count=48,radius=r)
    o=finish(b.context.object,M,p=p,loc=loc)
    if scale:o.scale=scale
    return o
def ring(r,d,loc,M,p=None,rot=None):
    b.ops.mesh.primitive_torus_add(major_segments=128,minor_segments=24,major_radius=r,minor_radius=d)
    return finish(b.context.object,M,p=p,loc=loc,rot=rot)
def pipe(pts,d,M,p):
    cu=b.data.curves.new('Tube','CURVE');cu.dimensions='3D';cu.bevel_depth=d;cu.bevel_resolution=5
    sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
    for v,point in zip(pts,sp.points):point.co=(*v,1)
    sp.use_cyclic_u=True
    o=b.data.objects.new('Curve',cu);scene.collection.objects.link(o)
    return finish(o,M,p=p)
def star(loc,r,d,M,p,rot=None):
    pts=[]
    for k in range(4):
        for j in range(32):
            a=-pi/2-j*pi/64
            x=1+(1-.065)*cos(a);y=1+(1-.065)*sin(a)
            ang=k*pi/2;pts.append((r*(x*cos(ang)-y*sin(ang)),r*(y*cos(ang)+x*sin(ang))))
    return prism(pts,d,M,loc,p,.018,rot)
pearl=mat((.94,.95,1),.54,.16,0,.34)
silver=mat((.66,.67,.8),.95,.145)
ice=mat((.68,.9,1),.35,.14,.32,.19)
for name in args[2:]:
    for obj in list(scene.objects):
        if obj.type not in ('LIGHT','CAMERA'):b.data.objects.remove(obj,do_unlink=True)
    if name=='product':
        back.data.color=(1,.18,.035)
        p=group((-46,-4,-35))
        tangerine=mat((1,.095,.006),.18,.19,.38,.09)
        apricot=mat((1,.258,.035),.27,.23,.04,.06)
        marmalade=mat((1,.075,.018),.14,.122,.82,.07)
        squircle(2.95,2.95,.36,.698,marmalade,(0,0,-.87),p,.135)
        squircle(2.95,2.95,.31,.698,apricot,(0,0,-.14),p,.119)
        squircle(2.95,2.95,.42,.698,tangerine,(0,0,.69),p,.146)
        squircle(2.44,2.44,.042,.529,mat((1,.125,.008),.44,.2,.18,.06),(0,0,.89),p,.015)
        # Four miniature app tiles
        for x in (-.46,.46):
            for y in (-.46,.46):
                squircle(.759,.759,.174,.212,pearl,(x,y,1),p,.073)
    if name=='website':
        back.data.color=(.23,.36,1)
        p=group((14,8,-25),loc=(-.08,.08,0))
        cobalt=mat((.041,.11,.9),.20,.158,.46,.115)
        frost=mat((.32,.7,1),.56,.2,.12,.08)
        ball((0,0,0),1.686,cobalt,p)
        for i in range(5):ring(1.71,.046,(0,0,0),frost,p,(0,36*i,0))
        for a in [-56,-28,0,28,56]:
            ring(1.71*cos(rad(a)),.048,(0,1.71*sin(rad(a)),0),frost,p,(90,0,0))
        arrow=[(-.66,.897),(-.54,-.57),(-.16,-.306),(.249,-.87),(.554,-.643),(.155,-.092),(.584,.085)]
        prism(arrow,.31,pearl,(1.06,-.839,1.699),None,.071,(9,-19,-9))
    if name=='branding':
        back.data.color=(.52,.24,1)
        p=group((-19,25,7))
        lilac=mat((.481,.168,.93),.67,.184,0,.08)
        lilac2=mat((.745,.517,1),.64,.174,.12,.08)
        for i in range(14):
            part=group((0,0,360*i/14),p)
            squircle(1.685,.35,.78,.172,lilac if i%2 else lilac2,(1.199,0,0),part,.139,(36,0,0))
    if name=='video':
        back.data.color=(1,.045,.088)
        p=group((6,-25,-10))
        pink=mat((1,.034,.117),.28,.19,.51,.111)
        play=[(-.54,-.904),(.89,0),(-.54,.904)]
        squircle(4.1,2.967,.705,.827,pink,(0,0,-.25),p,.277)
        prism(play,.342,pearl,(.093,0,.226),p,.144)
    if name=='development':
        back.data.color=(.06,1,.61)
        p=group((-21,-24,8))
        aqua=mat((.008,.56,.365),.55,.17,.25,.07)
        for n in (0,180):
            part=group((0,0,n),p)
            prism([(.515,.678),(1.24,0),(.515,-.678),(.994,-1.114),(2.205,0),(.994,1.114)],.691,aqua,(0,0,0),part,.114)
        squircle(.414,3.52,.594,.186,pearl,(0,0,.11),p,.137,(0,0,-13))
    if name=='ai':
        back.data.color=(1,.49,.048)
        p=group((-3,-10,30))
        gold=mat((1,.42,.027),.65,.152,.126,.11)
        pipe([(.59*(sin(t)+2*sin(2*t)),.59*(cos(t)-2*cos(2*t)),-.753*sin(3*t)) for t in (i*pi/256 for i in range(512))],.386,gold,p)
        ball((0,0,0),.655,pearl,p)
    scene.render.filepath=os.path.join(home,name+'.webp')
    b.ops.render.render(write_still=True)

