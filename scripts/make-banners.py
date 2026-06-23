#!/usr/bin/env python3
# Build README/social assets: social-preview banner (1280x640) + a style gallery grid.
import os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TPL = os.path.join(ROOT, "public", "templates")
OUT = os.path.join(ROOT, "assets")
os.makedirs(OUT, exist_ok=True)

BG = (8, 8, 11)
GRAD1 = (224, 26, 34)
GRAD2 = (255, 122, 69)
WHITE = (243, 243, 246)
MUT = (154, 154, 168)

def font(path, size):
    return ImageFont.truetype(path, size)
HV = "/System/Library/Fonts/Helvetica.ttc"
ARB = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
AR = "/System/Library/Fonts/Supplemental/Arial.ttf"
ARBLK = "/System/Library/Fonts/Supplemental/Arial Black.ttf"

def glow_bg(w, h):
    im = Image.new("RGB", (w, h), BG)
    glow = Image.new("RGB", (w, h), BG)
    gd = ImageDraw.Draw(glow)
    # two radial-ish blobs
    for (cx, cy, r, col, a) in [(int(w*0.16), int(h*0.2), int(h*0.7), GRAD1, 90),
                                 (int(w*0.05), int(h*0.9), int(h*0.7), GRAD2, 60),
                                 (int(w*0.9), int(h*0.1), int(h*0.6), (150,30,90), 55)]:
        blob = Image.new("RGB", (w, h), BG)
        bd = ImageDraw.Draw(blob)
        bd.ellipse([cx-r, cy-r, cx+r, cy+r], fill=col)
        glow = Image.blend(glow, blob, a/255)
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    return Image.blend(im, glow, 0.55)

def grad_text(draw, xy, text, fnt, x_extent):
    # draw text then mask a gradient over it
    x, y = xy
    bbox = draw.textbbox((0,0), text, font=fnt)
    tw, th = bbox[2]-bbox[0], bbox[3]-bbox[1]
    mask = Image.new("L", (tw+8, th+16), 0)
    md = ImageDraw.Draw(mask)
    md.text((0,0), text, font=fnt, fill=255)
    grad = Image.new("RGB", (tw+8, th+16))
    for i in range(tw+8):
        t = i/(tw+8)
        c = tuple(int(GRAD2[k] + (GRAD1[k]-GRAD2[k])*t) for k in range(3))
        for j in range(th+16):
            grad.putpixel((i,j), c)
    return grad, mask, (x, y), (tw, th)

def tilt_paste(base, img_path, center, h, angle, ratio=0.8):
    im = Image.open(img_path).convert("RGBA")
    w = int(h*ratio)
    im = im.resize((w, h))
    # rounded corners + border
    rad = 22
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle([0,0,w,h], radius=rad, fill=255)
    im.putalpha(m)
    border = Image.new("RGBA", (w, h), (0,0,0,0))
    ImageDraw.Draw(border).rounded_rectangle([0,0,w-1,h-1], radius=rad, outline=(255,255,255,40), width=2)
    im = Image.alpha_composite(im, border)
    im = im.rotate(angle, expand=True, resample=Image.BICUBIC)
    # shadow
    sh = Image.new("RGBA", im.size, (0,0,0,0))
    sh.paste((0,0,0,150), (0,0), im.split()[3])
    sh = sh.filter(ImageFilter.GaussianBlur(18))
    cx, cy = center
    base.alpha_composite(sh, (cx-im.width//2+10, cy-im.height//2+16))
    base.alpha_composite(im, (cx-im.width//2, cy-im.height//2))

# ---------- social preview 1280x640 ----------
W, H = 1280, 640
base = glow_bg(W, H).convert("RGBA")
# fanned carousels on the right
picks = ["duotone-poster", "magazine-cover", "cinematic", "dark-luxe"]
angles = [-13, -4, 5, 14]
xs = [W-470, W-330, W-200, W-80]
for p, a, x in zip(picks, angles, xs):
    fp = os.path.join(TPL, p+".jpg")
    if os.path.exists(fp): tilt_paste(base, fp, (x, H//2+10), 380, a)
d = ImageDraw.Draw(base)
# pill
pill = "23 PREMIUM STYLES  ·  BRING YOUR OWN AI KEY"
pf = font(ARB, 19)
d.rounded_rectangle([64, 92, 64+d.textlength(pill, font=pf)+36, 134], radius=21, outline=(255,122,69,160), width=2, fill=(224,26,34,30))
d.text((82, 104), pill, font=pf, fill=(255,210,200))
# wordmark
wf = font(ARBLK, 96)
d.text((60, 150), "Scroll", font=wf, fill=WHITE)
sw = d.textlength("Scroll", font=wf)
grad, mask, pos, sz = grad_text(d, (60+sw, 150), "Stop", wf, W)
base.paste(grad, (int(60+sw), 150+8), mask)
# tagline
tf = font(font_path := HV, 30)
d.text((64, 290), "Scroll-stopping carousels &", font=font(HV, 34), fill=WHITE)
d.text((64, 332), "single posts, perfectly on brand.", font=font(HV, 34), fill=WHITE)
# sub
d.text((64, 392), "Pick a style. Add your topic. Generate in your brand colors,", font=font(HV, 20), fill=MUT)
d.text((64, 420), "sized for every platform. Local, free, your AI key.", font=font(HV, 20), fill=MUT)
# footer credit
d.text((64, H-52), "free & open source  ·  built by Closing More Cases", font=font(ARB, 18), fill=(180,180,196))
base.convert("RGB").save(os.path.join(OUT, "social-preview.png"), quality=92)
print("social-preview.png")

# ---------- README hero banner (wider, same vibe, 1600x720) ----------
W2, H2 = 1600, 760
b2 = glow_bg(W2, H2).convert("RGBA")
picks2 = ["cinematic","duotone-poster","magazine-cover","dark-luxe","aurora-mesh"]
ang2 = [-14,-7,0,7,14]
for i,(p,a) in enumerate(zip(picks2, ang2)):
    fp = os.path.join(TPL, p+".jpg")
    x = 1240 + (i-2)*120
    if os.path.exists(fp): tilt_paste(b2, fp, (x, int(H2*0.52)), 350, a)
d2 = ImageDraw.Draw(b2)
d2.text((70, 150), "Scroll", font=font(ARBLK, 120), fill=WHITE)
sw2 = d2.textlength("Scroll", font=font(ARBLK,120))
g2, m2, _, _ = grad_text(d2, (0,0), "Stop", font(ARBLK,120), W2)
b2.paste(g2, (int(70+sw2), 150+10), m2)
d2.text((74, 312), "23 premium styles.", font=font(HV, 40), fill=WHITE)
d2.text((74, 366), "Your brand. Every platform.", font=font(HV, 40), fill=WHITE)
d2.text((74, 440), "Bring your own AI key. Runs 100% locally.", font=font(HV, 25), fill=MUT)
d2.text((74, 474), "Free & open source.", font=font(HV, 25), fill=MUT)
b2.convert("RGB").save(os.path.join(OUT, "hero.png"), quality=92)
print("hero.png")

# ---------- gallery grid (12 highlight styles) ----------
labels = {
 "cinematic":"Cinematic","duotone-poster":"Duotone Poster","magazine-cover":"Magazine Cover",
 "dark-luxe":"Dark Luxe","memphis-pop":"Memphis Pop","bw-collage":"B&W Collage",
 "retro-70s":"Retro 70s","aurora-mesh":"Aurora Mesh","swiss-modern":"Swiss Modern",
 "neo-brutalist":"Neo Brutalist","risograph":"Risograph","statement-quote":"Statement Quote"}
keys = list(labels.keys())
cols, rows = 4, 3
cw, ch, pad = 300, 375, 16
lab_h = 34
GW = cols*cw + pad*(cols+1)
GH = rows*(ch+lab_h) + pad*(rows+1)
grid = Image.new("RGB", (GW, GH), (12,12,17))
gd = ImageDraw.Draw(grid)
for i, k in enumerate(keys):
    fp = os.path.join(TPL, k+".jpg")
    if not os.path.exists(fp): continue
    im = Image.open(fp).convert("RGB").resize((cw, ch))
    x = pad + (i%cols)*(cw+pad); y = pad + (i//cols)*(ch+lab_h+pad)
    grid.paste(im, (x, y))
    gd.text((x+4, y+ch+8), labels[k], font=font(ARB, 18), fill=(210,210,220))
grid.save(os.path.join(OUT, "gallery.png"), quality=90)
print("gallery.png  (%dx%d)" % (GW, GH))
