"""Renders the scrunchie pictures with Blender (pip install "bpy==4.5.4" pillow, Python 3.11).
usage: python render.py OUT_DIR [name ...]     names: see JOBS at the end"""
import bpy, sys, math, os, random
import numpy as np
from PIL import Image, ImageDraw
from mathutils import Vector
OUT=os.path.abspath(sys.argv[1]); ONLY=sys.argv[2:]; os.makedirs(OUT,exist_ok=True); TMP='/tmp/shosho-tex'; os.makedirs(TMP,exist_ok=True)
HEX=dict(red='#c4101c',yellow='#f5b301',orange='#ee6212',green='#0c6b3c',mint='#8bd8bb',blue='#1746b8',sky='#86c4ee',lilac='#a985e0',black='#121114',white='#f4f1ec',beige='#d9b98d',brown='#5d3018',fuchsia='#e6126f')
rgb=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
lin=lambda h:tuple((c/255/12.92 if c/255<.04045 else ((c/255+.055)/1.055)**2.4) for c in rgb(h))+(1,)

def reset(w,h,smp):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    s.render.engine='CYCLES'; c=s.cycles; c.samples=smp; c.use_denoising=True; c.max_bounces=6
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.image_settings.file_format='PNG'
    s.view_settings.view_transform='Filmic'; s.view_settings.look='High Contrast'; s.view_settings.exposure=.1
    s.world=bpy.data.worlds.new('w'); s.world.use_nodes=True; b=s.world.node_tree.nodes['Background']; b.inputs[0].default_value=(1,.93,.96,1); b.inputs[1].default_value=.32
def light(loc,size,power,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def camera(loc,target,lens,f=None,focus=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
def grid(name,P,UV,mat,cu=False,cv=False):
    n,m=P.shape[:2]; nu=n if cu else n-1; nv=m if cv else m-1
    i,j=np.meshgrid(np.arange(nu),np.arange(nv),indexing='ij'); i2,j2=(i+1)%n,(j+1)%m
    F=np.stack([i*m+j,i2*m+j,i2*m+j2,i*m+j2],-1).reshape(-1,4)
    uv=np.stack([np.stack([a,b],-1) for a,b in((i,j),(i+1,j),(i+1,j+1),(i,j+1))],2).reshape(-1,2)
    me=bpy.data.meshes.new(name); me.vertices.add(n*m); me.vertices.foreach_set('co',P.reshape(-1).astype('f')); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.reshape(-1).astype('i')); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i')); me.update(calc_edges=True)
    l=me.uv_layers.new(); l.data.foreach_set('uv',(uv/np.array([nu,nv])*np.array(UV)).astype('f').ravel())
    me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.materials.append(mat); me.update()
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o

def tex(kind,c):
    S=512; q=3; im=Image.new('RGB',(S*q,S*q),rgb(HEX[c])); d=ImageDraw.Draw(im); N=S*q
    if kind=='dots':
        for x in range(-1,5):
            for y in range(-1,5):
                for o in(0,.5):
                    X,Y,r=(x+o)*N/4,(y+o)*N/4,N*.043; d.ellipse([X-r,Y-r,X+r,Y+r],fill='#fbf8f4')
    if kind=='vichy':
        a=np.array(im).astype(float); k=((np.arange(N)//(N//8))%2)[:,None]; w=(k+k.T)/2; a=a*(1-w[...,None])+np.array([250,246,242])*w[...,None]; im=Image.fromarray(a.astype('uint8'))
    if kind=='leo':
        R=random.Random(4); pts=[]
        for _ in range(4000):
            x,y=R.random()*N,R.random()*N
            if all(min(abs(x-a),N-abs(x-a))**2+min(abs(y-b),N-abs(y-b))**2>(N*.135)**2 for a,b in pts): pts.append((x,y))
        dk=tuple(int(v*.55) for v in rgb(HEX[c]))
        for x,y in pts:
            r=N*R.uniform(.036,.05); t0=R.random()*6.28; w=R.uniform(.8,1.25)
            for ox in(-N,0,N):
                for oy in(-N,0,N):
                    X,Y=x+ox,y+oy; d.ellipse([X-r*.8,Y-r*.8*w,X+r*.8,Y+r*.8*w],fill=dk)
                    for k in range(46):
                        t=t0+k/46*6.28
                        if k in range(14,20) or k in range(34,38): continue
                        s=N*.0125*(1+.4*math.sin(k*1.3+t0)); a,b=X+r*math.cos(t),Y+r*w*math.sin(t); d.ellipse([a-s,b-s,a+s,b+s],fill='#22120c')
    p=f'{TMP}/{kind}-{c}.png'; im.resize((S*2,S*2),Image.LANCZOS).save(p); return p

def fabric(kind,c):
    m=bpy.data.materials.new(kind+c); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; I=b.inputs; I['Base Color'].default_value=lin(HEX[c])
    satin=kind in('satin','bow','pack','leo','pearl')
    I['Roughness'].default_value=.42 if satin else .85
    I['Specular IOR Level'].default_value=.6 if satin else .25
    if satin: I['Anisotropic'].default_value=.6; I['Sheen Weight'].default_value=.15
    if kind=='velvet': I['Sheen Weight'].default_value=.9; I['Sheen Roughness'].default_value=.35; I['Sheen Tint'].default_value=tuple(min(1,v*1.5+.12) for v in lin(HEX[c])[:3])+(1,)
    uv=nt.nodes.new('ShaderNodeTexCoord')
    if kind in('dots','vichy','leo'):
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex(kind,c)); nt.links.new(uv.outputs['UV'],t.inputs[0]); nt.links.new(t.outputs[0],I['Base Color'])
    # fine thread / pile
    mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(90,90,90) if kind!='velvet' else (45,45,45); nt.links.new(uv.outputs['UV'],mp.inputs[0])
    if kind=='velvet': w=nt.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=2
    else: w=nt.nodes.new('ShaderNodeTexChecker'); w.inputs['Scale'].default_value=1
    nt.links.new(mp.outputs[0],w.inputs[0]); bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.05 if satin else .22; bp.inputs['Distance'].default_value=.01
    nt.links.new(w.outputs['Fac' if 'Fac' in w.outputs else 1],bp.inputs['Height']); nt.links.new(bp.outputs[0],I['Normal']); return m
def plain(c,rough=.6,**k):
    m=bpy.data.materials.new('p'); m.use_nodes=True; I=m.node_tree.nodes['Principled BSDF'].inputs; I['Base Color'].default_value=lin(c); I['Roughness'].default_value=rough
    for a,v in k.items(): I[a.replace('_',' ')].default_value=v
    return m

def pnoise(t,seed,ks):
    r=np.random.RandomState(seed); return sum(r.normal()*np.cos(k*t+r.uniform(0,6.28)) for k in ks)/math.sqrt(len(ks))
def scrunchie(kind,c,seed=1,loc=(0,0,0),rot=(0,0,0),k=1,mat=None):
    n,m=1500,200; u=np.linspace(0,2*np.pi,n,endpoint=False)[:,None]; v=np.linspace(0,2*np.pi,m,endpoint=False)[None,:]
    puff=.062; N=31 if kind!='velvet' else 25
    out=(1+np.cos(v))/2                                   # 1 outside, 0 at the hole
    drift=.35*pnoise(u,seed,range(2,7))+.16*np.sin(v+pnoise(u,seed+1,range(1,5))*2)*pnoise(u,seed+2,range(3,9))
    ph=N*u/2+drift*3
    big=np.abs(np.sin(ph))**.62                             # round pleats, sharp valleys
    small=np.abs(np.sin(ph*2.0+1.1+pnoise(u,seed+3,range(4,12))*.9+.5*np.sin(v)))**.8
    d=puff*2.1*(big-.6)*(.65+.6*out)+puff*.75*(small-.6)*(1.1-.5*out)
    d+=.02*pnoise(u,seed+5,range(3,14))
    wr=0
    for q in range(9):                                      # small slanted creases
        rr=np.random.RandomState(seed*50+q); a,b=rr.randint(14,60),rr.randint(1,5)*rr.choice([-1,1]); wr=wr+np.sin(a*u+b*v+rr.uniform(0,6.28)+1.5*np.sin(rr.randint(2,7)*u+v))*rr.uniform(.3,1)
    d+=.0065*np.sign(wr)*np.abs(wr)**.8
    r=.40+d; r=r*(1+.13*pnoise(u,seed+6,range(2,11))*out)
    R=1.0+.02*pnoise(u,seed+7,range(2,5))
    x=(R+r*np.cos(v)*1.08); z=r*np.sin(v)*.80+.05*out*pnoise(u,seed+8,range(4,13))
    P=np.stack([x*np.cos(u),x*np.sin(u),z+.36],-1)
    o=grid('s',P,(12,5),mat or fabric(kind,c),True,True); e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); o.parent=e; e.location=loc; e.rotation_euler=rot; e.scale=(k,)*3
    if kind=='pearl':
        pm=plain('#fff6f0',.12,Specular_IOR_Level=.8,Coat_Weight=1,Sheen_Weight=.3); rr=random.Random(seed)
        for ring_v,cnt,off in((1.25,13,0),(.45,15,.2)):
            for i in range(cnt):
                a=(i+off+rr.uniform(-.15,.15))/cnt*2*math.pi; iu=int(a/2/math.pi*n)%n; iv=int(ring_v/2/math.pi*m); p=P[iu,iv]
                bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=.062,location=p+np.array([math.cos(a)*math.cos(ring_v),math.sin(a)*math.cos(ring_v),math.sin(ring_v)])*.035); s=bpy.context.object; s.data.materials.append(pm); bpy.ops.object.shade_smooth(); s.parent=e
    if kind=='bow': bow(o.data.materials[0],e,seed)
    return e
def bow(mat,e,seed):
    base=np.array([0,-1.0,.80]); O=[]
    s=np.linspace(0,1,160)[:,None]; t=np.linspace(-1,1,120)[None,:]
    for sx in(-1,1):
        g=np.sin(np.pi*s)**.75; w=.13+.36*g**1.3
        th=2*np.pi*s; x=.92*np.sin(np.pi*s)**.9
        z=.24*np.sin(th)*(.55+.45*g)+.05*np.cos(t*7+sx)*(1-g)**1.2+.025*np.sin(t*4+s*5)*g
        O.append(grid('b',np.stack(np.broadcast_arrays(sx*x,t*w+.10*x,z+.03+.06*x),-1),(4,2),mat))
        L=1.0; q=s*L; xx=sx*(.05+.50*q)+t*(.07+.17*q**.8); notch=.17*(1-np.abs(t))*np.clip((s-.55)/.45,0,1)
        yy=-(.06+.98*q)+notch+sx*t*.05*s; zz=-.05-.52*s**1.1+.05*np.sin(s*8+sx)+.035*np.cos(t*5)*(1-s*.6)
        O.append(grid('t',np.stack(np.broadcast_arrays(xx,yy,zz),-1),(4,2),mat))
    a=np.linspace(0,2*np.pi,160,endpoint=False)[:,None]; h=np.linspace(-1,1,80)[None,:]
    rr=1+.07*np.cos(h*9); O.append(grid('k',np.stack(np.broadcast_arrays(.15*(1-.18*(1-h**2))*np.cos(a)*rr*1.0,h*.185,.14*np.sin(a)*rr*(1-.25*h**2)+.05),-1),(2,1),mat,True))
    for o in O:
        so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012; o.location=base; o.parent=e
def floor(c): 
    bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(plain(c,.75))
def studio(): light((-3.5,2.5,5),2.2,520); light((4.5,-1,3.5),3.5,130,(1,.9,.95)); light((0,5,2),3,120)
def shoot(name): bpy.context.scene.render.filepath=f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
def want(n): return not ONLY or n in ONLY


def knit(c,pat=None,c2='#ffffff'):
    """sock wool: UV u = around, v = along"""
    W,H=1024,2048; im=Image.new('RGB',(W,H),rgb(HEX[c])); d=ImageDraw.Draw(im); w=rgb(c2)
    if pat=='stripes':
        for k in range(16): d.rectangle([0,H*.16+k*H*.056,W,H*.16+k*H*.056+H*.026],fill=w)
    if pat=='hearts':
        for y in range(12):
            for x in range(6):
                X,Y,q=(x+.5*(y%2))*W/6+40,H*(.2+y*.066),30
                for ox in(-W,0): d.ellipse([X+ox-q,Y-q,X+ox+2,Y+2],fill=w); d.ellipse([X+ox-2,Y-q,X+ox+q,Y+2],fill=w); d.polygon([(X+ox-q+2,Y-q*.28),(X+ox+q-2,Y-q*.28),(X+ox,Y+q*1.05)],fill=w)
    if pat=='two': d.rectangle([0,0,W,H*.15],fill=w); d.rectangle([0,H*.86,W,H],fill=w)
    p=f'{TMP}/knit-{c}-{pat}.png'; im.save(p)
    m=bpy.data.materials.new('knit'); m.use_nodes=True; nt=m.node_tree; I=nt.nodes['Principled BSDF'].inputs; I['Roughness'].default_value=.95; I['Specular IOR Level'].default_value=.12; I['Sheen Weight'].default_value=.35
    uv=nt.nodes.new('ShaderNodeTexCoord'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(p); nt.links.new(uv.outputs['UV'],t.inputs[0]); nt.links.new(t.outputs[0],I['Base Color'])
    # knitted V stitches as a height map
    S=64; y,x=np.mgrid[0:S,0:S]/S; dx=np.abs(x-.5); a=np.abs(((y+dx*1.1)%1)-.5)*2; hgt=(1-a**2)*np.sin(np.pi*np.clip(dx*2,0,1))**.5
    q=f'{TMP}/stitch.png'; Image.fromarray((hgt*255).astype('uint8')).save(q); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(90,150,1); nt.links.new(uv.outputs['UV'],mp.inputs[0]); st=nt.nodes.new('ShaderNodeTexImage'); st.image=bpy.data.images.load(q); st.image.colorspace_settings.name='Non-Color'; nt.links.new(mp.outputs[0],st.inputs[0])
    bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.55; bp.inputs['Distance'].default_value=.012; nt.links.new(st.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],I['Normal']); return m
def empty(loc,rz,k=1,flip=1):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=loc; e.rotation_euler=(0,0,rz); e.scale=(k*flip,k,k); return e
def sock(mat,loc,rz,flip=1,k=1,frill=None,seed=1,tall=1.0):
    n,m=700,240; s=np.linspace(0,1,n)[:,None]; a=np.linspace(0,2*np.pi,m,endpoint=False)[None,:]
    # centre line: down the leg, round the heel, along the foot
    leg=1.5*tall; bend=.78; foot=1.15; L=leg+bend+foot; q=s*L; th=np.clip((q-leg)/bend,0,1); th=th*th*(3-2*th)*(np.pi/2*.92)
    dq=L/(n-1); cx=np.cumsum(np.sin(th),0)*dq; cy=-np.cumsum(np.cos(th),0)*dq
    hb=np.exp(-((q-leg-bend*.5)/.34)**2)                    # heel
    w=.40-.05*np.exp(-((q-leg*.8)/.5)**2)+.10*hb
    toe=np.clip((q-(L-.40))/.40,0,1); w=w*np.sqrt(np.clip(1-toe**2.4,0,1))+.004
    cuff=np.clip((.42-q)/.03,0,1); w=w*(1+.035*cuff)
    c,si=np.cos(a),np.sin(a); side=np.sign(c)*np.abs(c)**.9*w
    side=side-.12*hb*(c<0)*np.abs(c)                        # push the heel out
    h=.115*np.sqrt(np.clip(w/.4,0,1)); z=np.sign(si)*np.abs(si)**.75*h
    z=z+(.007*np.sin(a*46))*(cuff*.9+.25)*(np.abs(si)**.5)*np.sign(si)
    z=z+.018*pnoise(q*2.2+side*2,seed,range(1,5))*(si>0)*si+.02*hb*np.sin(q*16+side*5)*(si>0)*si
    nx,ny=np.cos(th),np.sin(th); P=np.stack([cx+side*nx,cy+side*ny,z+.13],-1)
    e=empty(loc,rz,k,flip); o=grid('sock',P,(1,1),mat,False,True)
    uvl=o.data.uv_layers[0]; b=np.zeros(len(uvl.data)*2,'f'); uvl.data.foreach_get('uv',b); b=b.reshape(-1,2); b=np.stack([b[:,1],1-b[:,0]],-1).astype('f'); uvl.data.foreach_set('uv',b.ravel()); o.parent=e
    if frill:
        t=np.linspace(0,1,40)[:,None]; A=np.linspace(0,2*np.pi,900,endpoint=False)[None,:]
        for lay in(0,1):
            wv=np.sin(A*(17+lay*4)+lay*2+np.sin(A*3)*1.5); R=.42*(1+.20*t); sc=.02*np.abs(np.sin(A*42))*t**6
            X=R*np.cos(A)*(1+.07*t*wv); Y=.02-lay*.10-(t*.30+sc)+0*A; Z=.13+(.12+.07*t+.055*t*wv)*np.sin(A)*1.05
            f=grid('fr',np.stack(np.broadcast_arrays(X,Y,Z),-1),(3,1),frill,False,True); f.modifiers.new('s','SOLIDIFY').thickness=.008; f.parent=e
    return e
def socks(mat,frill=None,tall=1.0): sock(mat,(-.95,1.55,0),.10,1,1,frill,1,tall); sock(mat,(.28,1.38,.10),-.02,1,1,frill,2,tall)
def headband(c,kind='satin'):
    m=fabric(kind,c); n,k=1100,120; u=np.linspace(-2.18,2.18,n)[:,None]; v=np.linspace(0,2*np.pi,k,endpoint=False)[None,:]
    tip=np.clip((2.18-np.abs(u))/.10,0,1); e=1-.36*(np.abs(u)/2.18)**2; r=.235*e*np.sqrt(np.clip(1-(1-tip)**2,0,1))+.002; wr=.006*pnoise(u,9,range(3,12))
    r=r+wr; R=1.28+0*u; X=(R+r*np.cos(v)*.75)*np.sin(u)*.94; Y=(R+r*np.cos(v)*.75)*np.cos(u)*1.08; Z=r*np.sin(v)*1.25+.33
    grid('hb',np.stack([X,Y,Z],-1),(9,2),m,False,True)
def bowclip(c,kind='satin',loc=(0,0,0),rz=0,k=1.45):
    m=fabric(kind,c); e=empty(loc,rz,k); bow(m,e,1)
    for o in e.children: o.location=(0,.22,.42)
def barrette(loc=(0,0,0),rz=.5):
    e=empty(loc,rz); g=plain('#d9a441',.22,Metallic=1); pm=plain('#fff6f0',.12,Specular_IOR_Level=.8,Coat_Weight=1)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.12)); b=bpy.context.object; b.scale=(2.5,.2,.05); b.data.materials.append(g); b.modifiers.new('b','BEVEL').width=.02; b.parent=e
    for i in range(9):
        R=.10+.055*math.sin(math.pi*(i+.5)/9)**1.2+.02*(i%2==0)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=R,location=((i-4)*.285,0,.14+R)); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(pm); o.parent=e
    return e
def one(kind,c): scrunchie(kind,c,5,rot=(0,0,0 if kind=='bow' else .6))
TOP=dict(loc=(0,-4.4,6.9),target=(0,-.05,.25),lens=62)
JOBS={}
def job(name,fn,w=640,h=800,cam=TOP,floorc='#f7c6da',smp=28): JOBS[name]=(fn,w,h,cam,floorc,smp)
BOWC=dict(loc=(0,-4.4,6.9),target=(0,-.30,.25),lens=62)
for k,cs in dict(satin='red black beige fuchsia',velvet='green brown black',bow='yellow white lilac',dots='blue red',vichy='sky red',leo='beige',pearl='white black').items():
    for c in cs.split(): job(f'{k}-{c}',lambda k=k,c=c:one(k,c),cam=BOWC if k=='bow' else TOP)
def pack():
    for c,sd,l,r,q in(('beige',3,(-.93,.78,0),1,.6),('brown',8,(.93,.78,0),2.5,.6),('black',12,(0,-.85,0),4,.6)): scrunchie('satin',c,sd,l,(0,0,r),q)
job('pack',pack)
for c in('fuchsia','black','green'): job(f'headband-{c}',lambda c=c:headband(c,'velvet'),cam=dict(loc=(0,-3.6,7.4),target=(0,.12,.3),lens=60))
for c in('fuchsia','black','white'): job(f'bowclip-{c}',lambda c=c:bowclip(c),cam=dict(loc=(0,-3.4,7.2),target=(0,-.32,.2),lens=60))
job('barrette',lambda:(barrette((-.1,.65,0),.55),barrette((.1,-.45,0),.55)),cam=dict(loc=(0,-3.8,6.6),target=(0,.05,.2),lens=70))
SK=dict(loc=(0,-2.2,8.4),target=(.16,-.05,.1),lens=64)
for c in('white','black','beige'): job(f'rib-{c}',lambda c=c:socks(knit(c)),cam=SK)
for c in('fuchsia','sky'): job(f'stripe-{c}',lambda c=c:socks(knit(c,'stripes')),cam=SK)
for c,c2 in(('white','#e6126f'),('lilac','#ffffff')): job(f'heart-{c}',lambda c=c,c2=c2:socks(knit(c,'hearts',c2)),cam=SK)
for c in('white','black'): job(f'frill-{c}',lambda c=c:socks(knit(c),fabric('cotton',c),.45),cam=dict(loc=(0,-2.4,7.6),target=(.34,.62,.1),lens=60))
ARC=dict(loc=(0,-4.2,8.2),target=(0,0,.3),lens=50)
def a1():
    for x in(('satin','red',2,(-.5,2.25,0),(0,0,1),.85),('vichy','sky',7,(.65,-.02,0),(0,0,2),.85),('velvet','green',4,(-.5,-2.3,0),(0,0,.5),.85)): scrunchie(*x)
def a2(): bowclip('fuchsia',loc=(0,1.55,0),k=1.15); barrette((0,-.18,0),.3); bowclip('white',loc=(0,-1.75,0),k=1.0)
def a3(): sock(knit('fuchsia','stripes'),(-1.0,2.2,0),.08,1,1.05,None,1,1.15); sock(knit('white','hearts','#e6126f'),(-.35,.75,.12),.0,1,1.05,None,2,.9)
for n,f in(('dep-shosho',a1),('dep-acc',a2),('dep-socks',a3)): job(n,f,520,884,ARC,'#ff7db6')
def hero():
    for x in(('bow','yellow',5,(-1.3,.9,0),(0,0,.12),.95),('satin','red',2,(1.3,2.0,0),(0,0,1),.8),('velvet','green',4,(-3.3,-.95,0),(0,0,.5),.8),('dots','blue',7,(-.85,-2.0,0),(0,0,2),.8),('leo','beige',9,(3.7,1.3,0),(0,0,3),.8)): scrunchie(*x)
    sock(knit('white','hearts','#e6126f'),(1.25,.6,0),.12,1,1.0,None,1,.95); barrette((-3.3,1.9,0),1.0)
job('hero',hero,1400,1050,dict(loc=(0,-5.2,9.4),target=(.05,-.05,.2),lens=50),'#ff7db6',48)

for nm,(fn,w,h,cam,fc,smp) in JOBS.items():
    if ONLY and nm not in ONLY or not ONLY and os.path.exists(f'{OUT}/{nm}.png'): continue
    reset(w,h,smp); floor(fc); studio(); fn(); camera(**cam); shoot(nm)
