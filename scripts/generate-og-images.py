from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageEnhance
import json, os, textwrap, math
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'public/assets/og'); os.makedirs(OUT,exist_ok=True)
W,H=1200,630
_f=lambda n: os.path.expanduser('~/.local/share/fonts/'+n) if os.path.exists(os.path.expanduser('~/.local/share/fonts/'+n)) else '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FB=_f('Poppins-ExtraBold.ttf'); FBD=_f('Poppins-Bold.ttf'); FS=_f('Poppins-SemiBold.ttf')
# regular fallback
import glob
reg=glob.glob(os.path.expanduser('~/.local/share/fonts/Poppins-Regular.ttf'))
FR=reg[0] if reg else FS
def font(p,s): return ImageFont.truetype(p,s)
def hexrgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def wrap(draw,text,f,maxw,maxlines):
    words=text.split(); lines=[]; cur=''
    for w in words:
        t=(cur+' '+w).strip()
        if draw.textlength(t,font=f)<=maxw: cur=t
        else:
            if cur: lines.append(cur)
            cur=w
            if len(lines)==maxlines: break
    if cur and len(lines)<maxlines: lines.append(cur)
    # ellipsis if truncated
    joined=' '.join(lines)
    if len(joined)<len(text) and lines:
        while lines[-1] and draw.textlength(lines[-1]+'…',font=f)>maxw: lines[-1]=lines[-1][:-1]
        lines[-1]+='…'
    return lines
def rounded_mask(size,r):
    m=Image.new('L',size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,size[0]-1,size[1]-1],r,fill=255); return m

def make(slug, eyebrow,title,subtitle,imgpath,primary='#2e7cc0',accent='#f59e0b',badge=None):
    pri=hexrgb(primary); acc=hexrgb(accent)
    im=Image.new('RGB',(W,H),(8,25,45)); d=ImageDraw.Draw(im,'RGBA')
    # gradient + diagonal glow + grid dots
    for x in range(W):
        t=x/W; c=tuple(int((8,25,45)[i]*(1-t)+(13,55,94)[i]*t) for i in range(3)); d.line([(x,0),(x,H)],fill=c)
    for cx,cy,r,col,a in [(1030,-80,360,pri,70),(80,650,300,acc,35),(650,80,220,pri,35)]:
        d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=col+(a,))
    for x in range(35,W,42):
        for y in range(30,H,42): d.ellipse([x,y,x+3,y+3],fill=(128,176,220,55))
    d.rectangle([0,0,W,10],fill=acc); d.rectangle([0,H-12,W,H],fill=pri)
    # right image card
    box=(690,78,1132,512); iw,ih=box[2]-box[0],box[3]-box[1]
    try:
        src=Image.open(imgpath).convert('RGB')
    except Exception:
        src=Image.open(os.path.join(ROOT,'public/assets/marketplace-hero.jpg')).convert('RGB')
    src=ImageOps.fit(src,(iw,ih),method=Image.Resampling.LANCZOS)
    src=ImageEnhance.Color(src).enhance(1.05); src=ImageEnhance.Contrast(src).enhance(1.03)
    # shadow/border
    d.rounded_rectangle([box[0]+10,box[1]+14,box[2]+10,box[3]+14],28,fill=(0,0,0,110))
    im.paste(src,box[:2],rounded_mask((iw,ih),28)); d=ImageDraw.Draw(im,'RGBA')
    d.rounded_rectangle(box,28,outline=acc+(255,),width=5)
    if badge:
        bf=font(FBD,24); tw=d.textlength(badge,font=bf); bx=box[2]-tw-48; by=box[1]+24
        d.rounded_rectangle([bx,by,bx+tw+36,by+48],24,fill=acc+(255,)); d.text((bx+18,by+9),badge,font=bf,fill=(13,27,46))
    # brand
    d.rounded_rectangle([58,52,112,106],14,fill=pri); d.text((72,63),'TH',font=font(FB,25),fill='white')
    d.text((128,52),'TownHall',font=font(FB,30),fill='white'); d.text((128,86),'MARKETPLACE',font=font(FBD,17),fill=(128,176,220))
    # eyebrow pill
    ef=font(FBD,20); ew=d.textlength(eyebrow.upper(),font=ef)
    d.rounded_rectangle([58,150,58+ew+34,192],21,fill=acc); d.text((75,159),eyebrow.upper(),font=ef,fill=(13,27,46))
    # title auto size
    size=58
    while size>34:
        tf=font(FB,size); lines=wrap(d,title,tf,585,4)
        if len(lines)<=3 and max(d.textlength(x,font=tf) for x in lines)<=585: break
        size-=4
    y=216
    for line in lines:
        d.text((58,y),line,font=tf,fill='white'); y+=int(size*1.12)
    y+=12; d.rounded_rectangle([58,y,150,y+7],4,fill=acc); y+=28
    sf=font(FR,25); sl=wrap(d,subtitle,sf,575,3)
    for line in sl: d.text((58,y),line,font=sf,fill=(203,225,245)); y+=34
    d.text((58,562),'marketplace.townhall.software',font=font(FBD,22),fill=(128,176,220))
    d.text((690,545),'Premium Plugins',font=font(FBD,22),fill='white')
    im.save(os.path.join(OUT,slug+'.jpg'),quality=88,optimize=True,progressive=True)

A=lambda p: os.path.join(ROOT,'public',p)
core=[
('home','Premium Plugins','TownHall Marketplace','45 premium plugins for TownHall communities and member organizations everywhere.','assets/hero-bg-1.jpg','#2e7cc0','#f59e0b','SHOP NOW'),
('shop','Browse the Marketplace','Shop Premium Plugins','Browse 45 premium TownHall plugins by vertical, price and rating.','assets/hero-bg-1.jpg','#155282','#f59e0b','45 PLUGINS'),
('cart','Your Marketplace Cart','Shopping Cart','Review your TownHall Marketplace cart before checkout.','assets/hero-bg-3.jpg','#1b6ca8','#f6b73c','REVIEW & BUY'),
('checkout','Secure Marketplace Checkout','Checkout','Complete your TownHall Marketplace purchase and get instant access to premium plugins.','assets/hero-bg-4.jpg','#0f7a94','#f59e0b','INSTANT ACCESS'),
('seller','For Designers & Developers','Build It. Upload It. Sell It.','Build TownHall templates and plugins, upload them to the Marketplace, and keep 70% of every sale.','assets/marketplace-explainer-poster.jpg','#2e7cc0','#f59e0b','70% REVENUE'),
('login','Welcome Back','Log In to TownHall Marketplace','Build and Sell TownHall Templates and Earn Income!','assets/hero-bg-4.jpg','#155282','#f6b73c','MEMBER LOGIN'),
('register','Join the Marketplace','Build and Sell TownHall Templates and Earn Income!','Create your account to buy premium plugins — and sell your own templates and plugins to TownHall organizations.','assets/hero-bg-4.jpg','#665c99','#f59e0b','JOIN NOW'),
('forgot-password','Account Recovery','Forgot Your Password?','Reset your TownHall Marketplace password with a secure e-mail link.','assets/login-hero.jpg','#114a73','#b57e10','RESET PASSWORD'),
('reset-password','Account Security','Set a New Password','Choose a new password for your TownHall Marketplace account.','assets/login-hero.jpg','#5b5bd6','#22b8cf','SECURE ACCOUNT'),
('admin','Marketplace Administration','Marketplace Admin','Manage plugins, templates, reviews, orders, users, settings and Marketplace earnings.','assets/marketplace-featured.jpg','#0d1b2e','#2e7cc0','ADMIN PANEL'),
('not-found','TownHall Marketplace','Page Not Found','The Marketplace page you requested could not be found. Return to browse premium plugins.','assets/hero-bg-2.jpg','#8a3b2e','#d6b25e','404'),
('how-it-works','How TownHall Works','Propose, Discuss, Meet and Vote','Members submit petitions, discuss them in forums, meet online, vote securely and track projects from idea to decision.','assets/marketplace-explainer-poster.jpg','#1b5e43','#b9975b','HOW IT WORKS'),
]
for slug,e,t,s,img,p,a,b in core: make(slug,e,t,s,A(img),p,a,b)
products=json.load(open(os.path.join(ROOT,'lib/products.json')))
# vertical shop pages
seen={}
for p in products: seen.setdefault(p['vertical'],p)
for v,p in seen.items():
    make('shop-'+v,p['vertical_name'],f"{p['vertical_name']} Plugins",f"Premium TownHall plugins built for {p['vertical_name'].lower()}.",A(p['img']),p['primary'],p['accent'],'SHOP NOW')
for p in products:
    make('product-'+p['slug'],f"{p['type']} · {p['vertical_name']}",p['name'],p['tagline'],A(p['img']),p['primary'],p['accent'],f"${p['price']} · {p['rating']}/5")
print('generated',len(os.listdir(OUT)))

# Cache-busted home featured share image (full-bleed photo right, copy
# left). Bump the suffix in lib/og.ts whenever this artwork changes so
# Facebook/X fetch the new image instead of a cached one.
def make_featured_home():
    im=Image.new('RGB',(W,H),(8,32,58)); d=ImageDraw.Draw(im,'RGBA')
    photo=Image.open(A('assets/hero-bg-1.jpg')).convert('RGB')
    photo=ImageOps.fit(photo,(640,H),method=Image.Resampling.LANCZOS)
    im.paste(photo,(W-640,0))
    # fade the photo's left edge into the navy panel
    fade=Image.new('L',(360,H),0); fd=ImageDraw.Draw(fade)
    for x in range(360): fd.line([(x,0),(x,H)],fill=int(255*x/360))
    navy=Image.new('RGB',(360,H),(8,32,58))
    im.paste(navy,(W-640,0),ImageOps.invert(fade))
    d=ImageDraw.Draw(im,'RGBA')
    d.rectangle([0,0,W,10],fill=(245,158,11)); d.rectangle([0,H-12,W,H],fill=(46,124,192))
    d.rounded_rectangle([58,52,112,106],14,fill=(46,124,192)); d.text((72,63),'TH',font=font(FB,25),fill='white')
    d.text((128,52),'TownHall',font=font(FB,30),fill='white'); d.text((128,86),'MARKETPLACE',font=font(FBD,17),fill=(128,176,220))
    ef=font(FBD,20); label='PREMIUM PLUGINS'; ew=d.textlength(label,font=ef)
    d.rounded_rectangle([58,150,58+ew+34,192],21,fill=(245,158,11)); d.text((75,159),label,font=ef,fill=(13,27,46))
    tf=font(FB,58); y=216
    for line in ['TownHall','Marketplace']:
        d.text((58,y),line,font=tf,fill='white'); y+=65
    y+=12; d.rounded_rectangle([58,y,150,y+7],4,fill=(245,158,11)); y+=28
    sf=font(FR,25)
    for line in wrap(d,'45 premium plugins for member organizations everywhere.',sf,575,3):
        d.text((58,y),line,font=sf,fill=(203,225,245)); y+=34
    d.text((58,562),'marketplace.townhall.software',font=font(FBD,22),fill=(128,176,220))
    im.save(os.path.join(OUT,'featured-home-x-share-20261225c.jpg'),quality=88,optimize=True,progressive=True)
make_featured_home()
print('featured home regenerated')
