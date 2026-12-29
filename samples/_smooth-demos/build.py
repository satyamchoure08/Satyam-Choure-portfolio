#!/usr/bin/env python3
"""Builds the smooth demos. Run: python3 build.py [folder ...]   Output: ../<folder>/ (plain HTML, one small script)"""
import sys,os,re,base64,io,html,shutil,hashlib,urllib.parse as U
from PIL import Image,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.environ.get('OUT',os.path.join(HERE,'..'))
SITE='https://satyamchoure08.github.io/Satyam-Choure-portfolio/samples/'
e=html.escape
WID=(420,760,1120,1600,2000)

class Site:
    def __init__(s,c): s.c=c; s.dir=os.path.join(OUT,c['slug']); s.cache={}
    def pic(s,name):
        if name in s.cache: return s.cache[name]
        f=next(os.path.join(HERE,'src',name+x) for x in('.jpg','.png','.webp') if os.path.exists(os.path.join(HERE,'src',name+x)))
        im=Image.open(f).convert('RGB'); W,H=im.size; os.makedirs(s.dir+'/img',exist_ok=True)
        h=hashlib.md5(open(f,'rb').read()).hexdigest()[:6]; got=[]
        for w in [x for x in WID if x<W*.96]+[min(W,2000)]:
            n=f'{name}-{w}.{h}.webp'; got.append((w,n)); p=f'{s.dir}/img/{n}'
            if not os.path.exists(p):
                r=im.resize((w,round(H*w/W)),Image.LANCZOS)
                if w<W*.9: r=r.filter(ImageFilter.UnsharpMask(.6,45,2))
                r.save(p,'WEBP',quality=80 if w<1500 else 78,method=6)
        t=im.resize((24,max(8,round(24*H/W))),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)); b=io.BytesIO(); t.save(b,'WEBP',quality=40)
        s.cache[name]=dict(set=got,W=W,H=H,lq='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()); return s.cache[name]
    def im(s,name,alt,sizes='100vw',cls='',first=False,tag=''):
        p=s.pic(name); d=p['set'][min(1,len(p['set'])-1)][1]
        t='<span class="tag">Sample photo</span>' if tag=='s' else (f'<span class="tag">{e(tag)}</span>' if tag else '')
        return (f'<span class="im {cls}" style="background-image:url({p["lq"]})"><img src="img/{d}" srcset="{", ".join(f"img/{n} {w}w" for w,n in p["set"])}" sizes="{sizes}" width="{p["W"]}" height="{p["H"]}" alt="{e(alt)}" '
                +('fetchpriority="high" ' if first else 'loading="lazy" ')+f'decoding="async"></span>{t}')
    def full(s,name): return 'img/'+s.pic(name)['set'][-1][1]
    def ar(s,name): p=s.pic(name); return round(p['W']/p['H'],4)

def words(t,start=0): return ' '.join(f'<span class="w"><span style="--i:{i+start}">{e(w)}</span></span>' for i,w in enumerate(t.split()))
def fill(t):
    o=[];em=False
    for w in t.split():
        if w.startswith('*'): em=True;w=w[1:]
        end=w.endswith('*'); w=w[:-1] if end else w
        o.append(f'<span>{"<em>" if em else ""}{e(w)}{"</em>" if em else ""}</span>'); em=False if end else em
    return ' '.join(o)
def rich0(t):
    a=t.split('*'); return ''.join(f'<em>{e(x)}</em>' if i%2 else e(x) for i,x in enumerate(a))
def rich(t):
    """heading text, one span per word, so each word can rise on its own. *stars* = italic"""
    o=[];n=0
    for i,x in enumerate(t.split('*')):
        for w in x.split():
            o.append(f'<span class="hw"><span style="--i:{n}">{"<em>"+e(w)+"</em>" if i%2 else e(w)}</span></span>'); n+=1
    return ' '.join(o)
def quote(t): return ' '.join(f'<span class="qw" style="--i:{i}">{e(w)}</span>' for i,w in enumerate(t.split()))
def letters(t):
    o='';i=0
    for ch in t:
        if ch==' ': o+=' '
        else: o+=f'<span class="lt-r" style="--i:{i}">{e(ch)}</span>'; i+=1
    return o
def head(k,h,p='',two=True): return f'<div class="head {"two" if two and p else ""}"><div><p class="k">{e(k)}</p><h2 style="margin-top:14px">{rich(h)}</h2></div>'+(f'<p class="lead">{e(p)}</p>' if p else '')+'</div>'
def wa(c,t): return f'https://wa.me/{c["wa"]}?text={U.quote(t)}'

def hero(s,h):
    c=s.c; ln=''.join(f'<span style="display:block">{words(l,i)}</span>' for i,l in enumerate(h['lines']))
    return f'''<section class="hero {h.get("cls","")}" id="top" style="{h.get("style","")}"><div class="bg">{s.im(h["img"],h["alt"],h.get("sizes","100vw"),first=True,tag=h.get("tag",""))}</div>
<p class="dm"><span class="wrap" style="display:block;background:none;padding:0"><span>Demo, not the official website</span></span></p>
<div class="in"><div class="wrap"><p class="hi" style="font-size:16px;font-weight:560;margin-bottom:6px">{e(h["over"])}</p><h1 style="{h.get("h1","")}">{ln}</h1><div class="row" style="margin-top:{h.get("gap","22px")}"><p class="hi" style="--i:1">{e(h["tag_line"])}</p><div class="bt"><a class="btn lt hi" style="--i:2" href="#visit">{e(c["cta"])}</a><a class="btn ln hi" style="--i:3" href="{wa(c,c["hi"])}">WhatsApp</a></div></div></div></div></section>'''
def facts(f): return '<section class="wrap fx">'+''.join(f'<div><b class="{"sm" if len(a)>16 else ""}">{e(a)}</b><span>{e(b)}</span></div>' for a,b in f)+'</section>'
def marquee(l): x=''.join(f'<span>{e(t)}</span>' for t in l); return f'<div class="mq" aria-hidden="true"><div>{x*3}{x*3}</div></div>'
def manifesto(k,t,p='',pic=''): return f'<section class="sec"><div class="wrap"><p class="k" style="margin-bottom:22px">{e(k)}</p><p class="wd">{fill(t)}</p>'+(f'<p class="lead rv" style="margin-top:40px">{e(p)}</p>' if p else '')+pic+'</div></section>'
def spread(s,title,T):
    o=''
    for i,t in enumerate(T):
        n,alt,x,y,sz,mx,my,ms,r=t[:9]; a=s.ar(n)
        o+=f'<div class="t mv {"lg" if ms==0 else ""}" data-r="{r}" style="--x:{x};--y:{y};--s:{sz};--mx:{mx};--my:{my};--ms:{ms or 20};--a:{a};--n:{a};z-index:{3 if i==0 else 2 if i%2 else 1}">{s.im(n,alt,f"(min-width:900px) {sz}vw, {ms or 20}vw")}</div>'
    return f'<section class="sc sp-s"><div class="st"><div class="cap"><h2>{rich0(title)}</h2></div>{o}</div></section>'
def chapter(s,n,alt,t,p='',tag='',pos=''): return f'<section class="ch" style="{"--op:"+pos if pos else ""}">{s.im(n,alt,"(max-width:700px) 190vw, 100vw",tag="")}<div class="in"><div class="wrap"><h2>{rich(t)}</h2>'+(f'<p>{e(p)}</p>' if p else '')+('<p class="k" style="color:#fff">Sample photo</p>' if tag=='s' else '')+'</div></div></section>'
def flight(s,F,per=105):
    fr=cs=tg=''
    for q in F:
        n,alt,h,p,kind=q[:5]; foc=q[5] if len(q)>5 else '.62,.4'
        fit='f' in kind; a=s.ar(n)
        fr+=f'<div class="fr mv {"fit" if fit else ""}" data-f="{foc}" style="--ar:{a}{";background-image:url("+s.pic(n)["lq"]+")" if fit else ""}">{s.im(n,alt,"86vw" if fit else "(max-width:700px) 230vw, 120vw",cls="mv")}</div>'
        cs+=f'<div class="c"><h3>{e(h)}</h3><p>{e(p)}</p></div>'; tg+=f'<span class="tg" style="{"" if "s" in kind else "visibility:hidden"}">Sample photo</span>'
    return f'<section class="sc fl" style="height:{100+per*(len(F)-1)}svh"><div class="st">{fr}<div class="sh"></div><div class="cs"><div class="wrap">{cs}</div></div>{tg}<div class="bar"><i></i></div></div></section>'
def rail(s,k,h,P,ph='46svh',p=''):
    o=''.join(f'<article class="pn" style="--ar:{q.get("ar",s.ar(q["img"]))};--ph:{q.get("ph",ph)}"><div style="position:relative">{s.im(q["img"],q["alt"],"(min-width:900px) 60vw, 80vw",tag=q.get("tag",""))}</div>'
        +(f'<p class="yr" style="color:var(--acc)">{e(q["yr"])}</p>' if q.get('yr') else '')+f'<h3>{e(q["t"])}</h3>'+(f'<p>{e(q["p"])}</p>' if q.get('p') else '')+('<ul>'+''.join(f'<li>{e(x)}</li>' for x in q['li'])+'</ul>' if q.get('li') else '')+'</article>' for q in P)
    return f'<section class="sc rl"><div class="st"><div class="wrap">{head(k,h,p)}</div><div class="tk mv">{o}</div></div></section>'
def places(k,h,L,addr,maps,p=''):
    return f'<section class="sec" id="place"><div class="wrap g2"><div><p class="k">{e(k)}</p><h2 style="margin:14px 0 26px">{rich(h)}</h2><p class="lead">{e(addr)}</p><p style="margin-top:26px"><a class="btn" href="{maps}">Open in Google Maps</a></p></div><div><ul class="pc-l">'+''.join(f'<li>{e(a)}<span>{e(b)}</span></li>' for a,b in L)+f'</ul>'+(f'<p class="k" style="margin-top:18px">{e(p)}</p>' if p else '')+'</div></div></section>'
def emi(lo,hi,v): return f'''<section class="sec dk" id="emi"><div class="wrap em"><div><p class="k">Home loan</p><h2 style="margin:14px 0 30px">{rich("What it costs *a month.*")}</h2>
<label><span>Home price <b></b></span><input type="range" min="{lo}" max="{hi}" value="{v}" step="1" aria-label="Home price in lakh"></label><label><span>You pay first <b></b></span><input type="range" min="10" max="60" value="20" step="5" aria-label="Down payment percent"></label><label><span>Loan time <b></b></span><input type="range" min="5" max="30" value="20" step="1" aria-label="Loan years"></label><label><span>Bank interest <b></b></span><input type="range" min="6" max="12" value="8.5" step="0.1" aria-label="Interest rate"></label></div>
<div><p class="k">Monthly payment</p><output aria-live="polite">₹0</output><p class="lead" style="margin-top:20px">An example only. Move the sliders to your bank's numbers.</p></div></div></section>'''
def gallery(s,k,h,G,p=''):
    b=''.join(f'<button type="button" data-g="g" data-full="{s.full(n)}" data-t="{e(t)}" aria-label="Open picture: {e(t)}" style="--ar:{s.ar(n)}">{s.im(n,t,"(min-width:900px) 34vw, 60vw",tag="s" if x else "")}</button>' for n,t,x in G)
    return f'<section class="sec" id="photos"><div class="wrap">{head(k,h,p)}<div class="gl">{b}</div></div></section>'
def form(c,k,h,p,F):
    o=''.join(f'<fieldset data-l="{e(l)}"><legend>{e(l)}</legend><div class="ops">'+''.join(f'<button type="button" class="chip" aria-pressed="false">{e(x)}</button>' for x in xs)+'</div></fieldset>' for l,xs in F)
    return f'''<section class="sec" id="visit" style="background:var(--band)"><div class="wrap fm" data-wa="{c["wa"]}" data-hi="{e(c["hi"])}"><div><p class="k">{e(k)}</p><h2 style="margin:14px 0 24px">{rich(h)}</h2><p class="lead">{e(p)}</p></div>
<div class="box">{o}<fieldset><legend><label for="nm">Your name</label></legend><input type="text" id="nm" autocomplete="name"></fieldset><p style="font-weight:560;margin-bottom:10px">Your message</p><p class="msg" aria-live="polite"></p><a class="btn" href="#">Send on WhatsApp</a></div></div></section>'''
def faq(k,h,Q): return f'<section class="sec"><div class="wrap g2"><div><p class="k">{e(k)}</p><h2 style="margin-top:14px">{rich(h)}</h2></div><div>'+''.join(f'<details{" open" if i==0 else ""}><summary>{e(a)}</summary><p>{e(b)}</p></details>' for i,(a,b) in enumerate(Q))+'</div></div></section>'
def names(k,h,L,p=''): return f'<section class="sec dk"><div class="wrap">{head(k,h,p)}<ul class="nm">'+''.join(f'<li>{e(a)}<span>{e(b)}</span></li>' for a,b in L)+'</ul></div></section>'
def foot(c):
    f=c['foot']; n=''.join(f'<p class="n">{e(x)}</p>' for x in [f'This is a demo website made by Satyam Choure for {c["biz"]}. It is not their official website. Facts come from public pages read on 28 December 2026 and are for {c["biz"]} to confirm.']+f['notes'])
    return f'''<footer class="ft dk"><div class="wrap"><h2>{rich(f["h"])}</h2><p style="margin-top:28px;display:flex;flex-wrap:wrap;gap:12px"><a class="btn lt" href="#visit">{e(c["cta"])}</a><a class="btn ln" href="tel:+{c["tel"]}">Call {e(c["tel_t"])}</a></p>
<div class="cl"><div><span class="k">{e(f["a"][0])}</span>{"".join(f"<p>{e(x)}</p>" for x in f["a"][1:])}</div><div><span class="k">Talk to us</span>{"".join(f'<p><a class="tl" href="{u}">{e(t)}</a></p>' for t,u in f["c"])}</div><div><span class="k">{e(f["d"][0])}</span>{"".join(f"<p>{e(x)}</p>" for x in f["d"][1:])}</div></div>{n}<p class="big" aria-hidden="true" style="--fb:{f["fb"]}">{letters(f["big"])}</p></div></footer>'''

def page(s,body):
    c=s.c; css=open(HERE+'/style.css',encoding='utf-8').read()+open(HERE+'/micro.css',encoding='utf-8').read(); js=open(HERE+'/micro.js',encoding='utf-8').read()+open(HERE+'/app.js',encoding='utf-8').read(); v=c['vars']
    root=':root{'+';'.join(f'--{k}:{x}' for k,x in v.items())+'}'
    nav=''.join(f'<a href="#{i}">{e(t)}</a>' for t,i in c['nav'])
    ico='data:image/svg+xml,'+U.quote(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="{v["dark"]}"/><text x="32" y="46" font-family="Georgia,serif" font-size="42" fill="{v["gold"]}" text-anchor="middle">{c["short"][0]}</text></svg>')
    h=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(c["title"])}</title><meta name="description" content="{e(c["desc"])}"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="{v["dark"]}">
<meta property="og:type" content="website"><meta property="og:title" content="{e(c["title"])}"><meta property="og:description" content="{e(c["desc"])}"><meta property="og:image" content="{SITE}{c["slug"]}/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{ico}"><script>document.documentElement.classList.add('js')</script><link rel="preload" href="fonts/serif.woff2" as="font" type="font/woff2" crossorigin>
<style>{root}{css}</style></head><body>
<div class="cur" aria-hidden="true"><span class="sf">{rich(c["short"])}</span><i></i><span class="k" style="color:var(--dsoft)">{e(c["cur"])}</span></div>
<header class="hd"><div class="wrap"><a class="br" href="#top">{e(c["brand"])}</a><nav aria-label="Main">{nav}</nav><a class="btn" href="#visit">{e(c["cta_s"])}</a></div><i class="pg"></i></header>
<main>{body}</main>{foot(c)}
<div class="dk2"><a class="btn ln" href="{wa(c,c["hi"])}">WhatsApp</a><a class="btn" href="#visit">{e(c["cta_s"])}</a></div>
<dialog aria-label="Picture"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><div class="c"><button type="button" data-go="-1" aria-label="Previous">←</button><p></p><button type="button" data-go="1" aria-label="Next">→</button><button type="button" data-x aria-label="Close">✕</button></div></dialog>
<script src="app.js?{hashlib.md5(js.encode()).hexdigest()[:6]}" defer></script></body></html>'''
    h=re.sub(r'(<a class="btn[^>]*>)([^<]+)(</a>)',lambda m:f'{m[1]}<span class="bl"><span data-t="{m[2]}">{m[2]}</span></span>{m[3]}',h)
    os.makedirs(s.dir+'/fonts',exist_ok=True)
    for f in os.listdir(HERE+'/fonts'): shutil.copy(HERE+'/fonts/'+f,s.dir+'/fonts/'+f)
    open(s.dir+'/app.js','w',encoding='utf-8').write(js); open(s.dir+'/index.html','w',encoding='utf-8').write(h)
    im=Image.open(next(os.path.join(HERE,'src',c['share']+x) for x in('.jpg','.png','.webp') if os.path.exists(os.path.join(HERE,'src',c['share']+x)))).convert('RGB'); W,H=im.size; k=max(1200/W,630/H); im=im.resize((round(W*k),round(H*k)),Image.LANCZOS); y=int((im.size[1]-630)*c.get('share_y',.5)); im.crop(((im.size[0]-1200)//2,y,(im.size[0]-1200)//2+1200,y+630)).save(s.dir+'/share.jpg',quality=84,optimize=True)
    print(c['slug'],len(h)//1024,'KB html',round(sum(os.path.getsize(s.dir+'/img/'+f) for f in os.listdir(s.dir+'/img'))/1e6,1),'MB pictures')

if __name__=='__main__':
    import sites
    for k,f in sites.ALL.items():
        if len(sys.argv)<2 or k in sys.argv[1:]: f()
