"""Generate the cache-busted 1200x630 Open Graph / X image for EVERY
TownHall Marketplace page (2026-12-25 round).

Catalog truth: 90 products = 45 templates + 45 plugins across 9 verticals.
Every image is written as <slug>-20261225d.jpg so Facebook/X fetch the new
artwork instead of a cached copy of the old (stale "45 premium plugins")
images. Bump SUFFIX here, in lib/og.ts, in the demo og imports and in
build-static.py page_specs whenever this artwork changes again.

Coverage: home, shop (+ templates/plugins, + 9 verticals x all/templates/
plugins), all 90 products, cart, checkout, checkout confirmation, seller,
login, register, forgot/reset password, account, my downloads,
documentation, admin + every admin section + documentation tabs,
not-found and how-it-works.
"""
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageEnhance
import json, os, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/assets/og')
os.makedirs(OUT, exist_ok=True)
SUFFIX = '-20261225d'
W, H = 1200, 630

_f = lambda n: os.path.expanduser('~/.local/share/fonts/' + n) \
    if os.path.exists(os.path.expanduser('~/.local/share/fonts/' + n)) \
    else '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FB = _f('Poppins-ExtraBold.ttf'); FBD = _f('Poppins-Bold.ttf'); FS = _f('Poppins-SemiBold.ttf')
reg = glob.glob(os.path.expanduser('~/.local/share/fonts/Poppins-Regular.ttf'))
FR = reg[0] if reg else FS

def font(p, s): return ImageFont.truetype(p, s)
def hexrgb(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def wrap(draw, text, f, maxw, maxlines):
    words = text.split(); lines = []; cur = ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=f) <= maxw:
            cur = t
        else:
            if cur: lines.append(cur)
            cur = w
            if len(lines) == maxlines: break
    if cur and len(lines) < maxlines: lines.append(cur)
    joined = ' '.join(lines)
    if len(joined) < len(text) and lines:
        while lines[-1] and draw.textlength(lines[-1] + '…', font=f) > maxw:
            lines[-1] = lines[-1][:-1]
        lines[-1] += '…'
    return lines

def rounded_mask(size, r):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0]-1, size[1]-1], r, fill=255)
    return m

def make(slug, eyebrow, title, subtitle, imgpath, primary='#2e7cc0',
         accent='#f59e0b', badge=None, footer='Premium Templates & Plugins',
         contain=False):
    pri = hexrgb(primary); acc = hexrgb(accent)
    im = Image.new('RGB', (W, H), (8, 25, 45)); d = ImageDraw.Draw(im, 'RGBA')
    for x in range(W):
        t = x / W
        c = tuple(int((8, 25, 45)[i] * (1 - t) + (13, 55, 94)[i] * t) for i in range(3))
        d.line([(x, 0), (x, H)], fill=c)
    for cx, cy, r, col, a in [(1030, -80, 360, pri, 70), (80, 650, 300, acc, 35), (650, 80, 220, pri, 35)]:
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=col + (a,))
    for x in range(35, W, 42):
        for y in range(30, H, 42):
            d.ellipse([x, y, x+3, y+3], fill=(128, 176, 220, 55))
    d.rectangle([0, 0, W, 10], fill=acc); d.rectangle([0, H-12, W, H], fill=pri)
    # right image card (clean photo, never a text screenshot that crops)
    box = (690, 78, 1132, 512); iw, ih = box[2]-box[0], box[3]-box[1]
    try:
        src = Image.open(imgpath).convert('RGB')
    except Exception:
        src = Image.open(os.path.join(ROOT, 'public/assets/hero-bg-1.jpg')).convert('RGB')
    if contain:
        # Template homepage screenshot: letterbox it whole inside the card
        # so no headline text is cropped mid-word.
        canvas = Image.new('RGB', (iw, ih), (13, 27, 46))
        shot = ImageOps.contain(src, (iw, ih), method=Image.Resampling.LANCZOS)
        canvas.paste(shot, ((iw - shot.width) // 2, (ih - shot.height) // 2))
        src = canvas
    else:
        src = ImageOps.fit(src, (iw, ih), method=Image.Resampling.LANCZOS)
    src = ImageEnhance.Color(src).enhance(1.05)
    src = ImageEnhance.Contrast(src).enhance(1.03)
    d.rounded_rectangle([box[0]+10, box[1]+14, box[2]+10, box[3]+14], 28, fill=(0, 0, 0, 110))
    im.paste(src, box[:2], rounded_mask((iw, ih), 28)); d = ImageDraw.Draw(im, 'RGBA')
    d.rounded_rectangle(box, 28, outline=acc + (255,), width=5)
    if badge:
        bf = font(FBD, 24); tw = d.textlength(badge, font=bf)
        bx = box[2] - tw - 48; by = box[1] + 24
        d.rounded_rectangle([bx, by, bx+tw+36, by+48], 24, fill=acc + (255,))
        d.text((bx+18, by+9), badge, font=bf, fill=(13, 27, 46))
    # brand
    d.rounded_rectangle([58, 52, 112, 106], 14, fill=pri)
    d.text((72, 63), 'TH', font=font(FB, 25), fill='white')
    d.text((128, 52), 'TownHall', font=font(FB, 30), fill='white')
    d.text((128, 86), 'MARKETPLACE', font=font(FBD, 17), fill=(128, 176, 220))
    # eyebrow pill (shrink to fit the left panel)
    esize = 20
    while esize > 13 and d.textlength(eyebrow.upper(), font=font(FBD, esize)) > 540:
        esize -= 1
    ef = font(FBD, esize); ew = d.textlength(eyebrow.upper(), font=ef)
    d.rounded_rectangle([58, 150, 58+ew+34, 192], 21, fill=acc)
    d.text((75, 150 + (42 - esize) // 2 - 2), eyebrow.upper(), font=ef, fill=(13, 27, 46))
    # title auto size
    size = 58
    while size > 32:
        tf = font(FB, size); lines = wrap(d, title, tf, 585, 4)
        if len(lines) <= 3 and max(d.textlength(x, font=tf) for x in lines) <= 585:
            break
        size -= 4
    y = 216
    for line in lines:
        d.text((58, y), line, font=tf, fill='white'); y += int(size * 1.12)
    y += 12; d.rounded_rectangle([58, y, 150, y+7], 4, fill=acc); y += 28
    sf = font(FR, 25)
    for line in wrap(d, subtitle, sf, 575, 3):
        d.text((58, y), line, font=sf, fill=(203, 225, 245)); y += 34
    d.text((58, 562), 'marketplace.townhall.software', font=font(FBD, 22), fill=(128, 176, 220))
    d.text((690, 545), footer, font=font(FBD, 22), fill='white')
    im.save(os.path.join(OUT, slug + SUFFIX + '.jpg'),
            quality=88, optimize=True, progressive=True)

A = lambda p: os.path.join(ROOT, 'public', p)
HERO = ['assets/hero-bg-1.jpg', 'assets/hero-bg-2.jpg', 'assets/hero-bg-3.jpg',
        'assets/hero-bg-4.jpg', 'assets/gen-audience-meeting.jpg',
        'assets/gen-meetings-laptop.jpg', 'assets/gen-features-laptop.jpg',
        'assets/gen-projects-sprints.jpg', 'assets/gen-ballot-box.jpg']

core = [
    ('home', 'Premium Templates & Plugins', 'TownHall Marketplace',
     '90 premium products — 45 templates and 45 plugins — for member organizations everywhere.',
     'assets/hero-bg-1.jpg', '#2e7cc0', '#f59e0b', 'SHOP NOW'),
    ('shop', 'Browse the Marketplace', 'Shop Templates & Plugins',
     'Browse all 90 premium TownHall templates and plugins by vertical, price and rating.',
     'assets/hero-bg-1.jpg', '#155282', '#f59e0b', '90 PRODUCTS'),
    ('shop-templates', 'Premium Templates', 'Shop Premium Templates',
     '45 premium TownHall templates across 9 verticals, ready to install on your own domain.',
     'assets/hero-bg-2.jpg', '#155282', '#f59e0b', '45 TEMPLATES'),
    ('shop-plugins', 'Premium Plugins', 'Shop Premium Plugins',
     '45 premium TownHall plugins across 9 verticals, ready to install on your own domain.',
     'assets/hero-bg-3.jpg', '#155282', '#f59e0b', '45 PLUGINS'),
    ('cart', 'Your Marketplace Cart', 'Shopping Cart',
     'Review your TownHall Marketplace cart before checkout.',
     'assets/hero-bg-3.jpg', '#1b6ca8', '#f6b73c', 'REVIEW & BUY'),
    ('checkout', 'Secure Marketplace Checkout', 'Checkout',
     'Complete your TownHall Marketplace purchase and download your template or plugin package.',
     'assets/hero-bg-4.jpg', '#0f7a94', '#f59e0b', 'INSTANT ACCESS'),
    ('checkout-confirmation', 'Order Confirmed', 'Thank You for Your Order',
     'Copy your API key and download your package from My Downloads, then activate it in your TownHall admin.',
     'assets/gen-audience-meeting.jpg', '#1b6ca8', '#f6b73c', 'ORDER CONFIRMED'),
    ('seller', 'For Designers & Developers', 'Build It. Upload It. Sell It.',
     'Build TownHall templates and plugins, upload them to the Marketplace, and keep 70% of every sale.',
     'assets/marketplace-explainer-poster.jpg', '#2e7cc0', '#f59e0b', '70% REVENUE'),
    ('login', 'Welcome Back', 'Log In to TownHall Marketplace',
     'Build and Sell TownHall Templates and Earn Income!',
     'assets/hero-bg-4.jpg', '#155282', '#f6b73c', 'MEMBER LOGIN'),
    ('register', 'Join the Marketplace', 'Build and Sell TownHall Templates and Earn Income!',
     'Create your account to buy premium templates and plugins — and sell your own to TownHall organizations.',
     'assets/hero-bg-4.jpg', '#665c99', '#f59e0b', 'JOIN NOW'),
    ('forgot-password', 'Account Recovery', 'Forgot Your Password?',
     'Reset your TownHall Marketplace password with a secure e-mail link.',
     'assets/login-hero.jpg', '#114a73', '#b57e10', 'RESET PASSWORD'),
    ('reset-password', 'Account Security', 'Set a New Password',
     'Choose a new password for your TownHall Marketplace account.',
     'assets/login-hero.jpg', '#5b5bd6', '#22b8cf', 'SECURE ACCOUNT'),
    ('account', 'Your Marketplace Account', 'User Settings — My API Keys',
     'Your purchased TownHall templates and plugins and their API keys, saved at purchase.',
     'assets/gen-features-laptop.jpg', '#155282', '#f6b73c', 'MY API KEYS'),
    ('my-downloads', 'Your Purchases', 'My Downloads',
     'Copy your API key, download the package ZIP, and install it in your TownHall admin.',
     'assets/gen-projects-sprints.jpg', '#1b6ca8', '#f59e0b', 'DOWNLOAD'),
    ('documentation', 'Marketplace Documentation', 'Documentation & Tutorials',
     'How buying, API keys, installation and activation work — guides and tutorial videos.',
     'assets/gen-meetings-laptop.jpg', '#0f7a94', '#f6b73c', 'GUIDES & VIDEOS'),
    ('admin', 'Marketplace Administration', 'Marketplace Admin',
     'Manage templates, plugins, reviews, orders, users, settings and Marketplace earnings.',
     'assets/hero-bg-2.jpg', '#0d1b2e', '#2e7cc0', 'ADMIN PANEL'),
    ('not-found', 'TownHall Marketplace', 'Page Not Found',
     'The Marketplace page you requested could not be found. Return to browse templates and plugins.',
     'assets/hero-bg-2.jpg', '#8a3b2e', '#d6b25e', '404'),
    ('how-it-works', 'How TownHall Works', 'Propose, Discuss, Meet and Vote',
     'Members submit petitions, discuss them in forums, meet online, vote securely and track projects from idea to decision.',
     'assets/marketplace-explainer-poster.jpg', '#1b5e43', '#b9975b', 'HOW IT WORKS'),
]
for slug, e, t, s, img, p, a, b in core:
    footer = ('Premium Templates' if slug == 'shop-templates'
              else 'Premium Plugins' if slug == 'shop-plugins'
              else 'Premium Templates & Plugins')
    make(slug, e, t, s, A(img), p, a, b, footer)

# Every admin section gets its own relevant card (static admin-<section>.html).
admin_pages = [
    ('overview', 'Overview', 'Marketplace totals, sales and activity at a glance.'),
    ('reports', 'Reports & Analytics', 'Sales, orders and Marketplace earnings reports.'),
    ('templates', 'All Templates', 'Every premium template in the Marketplace catalog.'),
    ('add-template', 'Add Template', 'Add a new premium template to the Marketplace.'),
    ('plugins', 'All Plugins', 'Every premium plugin in the Marketplace catalog.'),
    ('add-plugin', 'Add Plugin', 'Add a new premium plugin to the Marketplace.'),
    ('categories', 'Categories (Verticals)', 'The 9 Marketplace verticals and their products.'),
    ('add-category', 'Add Category', 'Add a new Marketplace vertical category.'),
    ('reviews', 'Reviews & Approval', 'Approve and manage Marketplace product reviews.'),
    ('listing', 'Product Listing Settings', 'How Marketplace product listings are presented.'),
    ('purchases', 'Purchases & API Keys', 'Orders, purchases and buyer API keys.'),
    ('cart-settings', 'Cart Settings', 'Marketplace cart and checkout settings.'),
    ('stripe', 'Stripe Configuration', 'Stripe payments, test mode and webhooks.'),
    ('tax', 'Tax Options', 'Marketplace tax calculation options.'),
    ('integration', 'Cart Integration', 'Connect the Marketplace cart and licensing.'),
    ('users', 'User Management', 'Marketplace buyers, sellers and administrators.'),
    ('permissions', 'Roles & Permissions', 'Who can do what in the Marketplace admin.'),
    ('documentation', 'Documentation', 'Marketplace guides, tutorials and API docs.'),
    ('settings', 'Marketplace Settings', 'Store, licensing and Marketplace settings.'),
]
for i, (page, label, sub) in enumerate(admin_pages):
    make(f'admin-{page}', 'Marketplace Admin', label, sub,
         A(HERO[i % len(HERO)]), '#0d1b2e', '#2e7cc0', 'ADMIN')
for i, (tab, label, sub) in enumerate([
        ('instructions', 'Purchase & Installation Instructions',
         'Buy, copy your API key, download the ZIP and activate in your TownHall admin.'),
        ('tutorials', 'Video Tutorials',
         'Captioned Marketplace tutorial videos for buyers, sellers and admins.'),
        ('api-docs', 'Template & Plugin API',
         'Build templates and plugins for the TownHall Marketplace.')]):
    make(f'admin-documentation-{tab}', 'Documentation', label, sub,
         A(HERO[(i + 3) % len(HERO)]), '#0f7a94', '#f6b73c', 'DOCUMENTATION')

products = json.load(open(os.path.join(ROOT, 'lib/products.json')))
assert len(products) == 90, len(products)
# Shop by vertical: all / templates / plugins, each with its own card.
seen = {}
for p in products:
    seen.setdefault(p['vertical'], p)
for v, p in seen.items():
    name = p['vertical_name']
    make(f'shop-{v}', name, f'{name} Templates & Plugins',
         f'Premium TownHall templates and plugins built for {name.lower()}.',
         A(p['img']), p['primary'], p['accent'], 'SHOP NOW')
    make(f'shop-{v}-templates', f'{name} Templates', f'{name} Templates',
         f'Premium TownHall templates built for {name.lower()}.',
         A(p['img']), p['primary'], p['accent'], 'TEMPLATES',
         footer='Premium Templates')
    make(f'shop-{v}-plugins', f'{name} Plugins', f'{name} Plugins',
         f'Premium TownHall plugins built for {name.lower()}.',
         A(p['img']), p['primary'], p['accent'], 'PLUGINS',
         footer='Premium Plugins')
# All 90 products: type-correct eyebrow/footer, name, tagline, price/rating.
for p in products:
    if p['type'] == 'Template':
        # p['img'] is a designed card with baked-in text; cropping it into
        # the inset cuts words in half. Use the template homepage
        # screenshot, letterboxed whole, instead.
        make('product-' + p['slug'], f"{p['type']} · {p['vertical_name']}",
             p['name'], p['tagline'],
             A(f"assets/products/{p['slug']}-home.jpg"),
             p['primary'], p['accent'],
             f"${p['price']} · {p['rating']}/5",
             footer=f"Premium {p['type']}s", contain=True)
    else:
        make('product-' + p['slug'], f"{p['type']} · {p['vertical_name']}",
             p['name'], p['tagline'], A(p['img']), p['primary'], p['accent'],
             f"${p['price']} · {p['rating']}/5",
             footer=f"Premium {p['type']}s")

generated = sorted(f for f in os.listdir(OUT) if f.endswith(SUFFIX + '.jpg'))
print(f'generated {len(generated)} cache-busted OG images ({SUFFIX})')
