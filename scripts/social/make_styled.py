"""Social graphics in six distinct visual styles (feed 1080x1350, story 1080x1920).

usage: python make_styled.py <out_dir> <logo_path> <batch>
batch: dec11 (4 feed posts + 30 stories for 11-20 Dec 2026)
Render each HTML with headless Chrome (see README notes in make_posts.py).
"""
import pathlib
import re
import sys

out = pathlib.Path(sys.argv[1])
logo = pathlib.Path(sys.argv[2]).resolve().as_uri()
batch = sys.argv[3] if len(sys.argv) > 3 else "dec11"
out.mkdir(parents=True, exist_ok=True)

FONTS = ("https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Patrick+Hand&family=Archivo+Black"
         "&family=Space+Grotesk:wght@500;700&family=Cabin+Sketch:wght@700&family=Architects+Daughter"
         "&family=Fraunces:ital,opsz,wght@0,9..144,800;1,9..144,800&family=DM+Sans:wght@500;700"
         "&family=Permanent+Marker&family=Nunito:wght@700;800&family=Anton&family=Inter:wght@500;700&display=block")

BASE = """
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:%(H)spx;overflow:hidden}
.page{position:relative;width:1080px;height:%(H)spx;overflow:hidden;display:flex;flex-direction:column;padding:76px 84px 0}
.deco{position:absolute;pointer-events:none;z-index:1}
.brand{display:flex;align-items:center;gap:16px;position:relative;z-index:3}
.brand img{width:68px;height:68px;border-radius:16px;background:#fff;padding:6px}
.brand b{font-size:30px}
.content{position:relative;z-index:3;display:flex;flex-direction:column;flex:1;min-height:0}
.story .content{justify-content:center;padding-bottom:150px}
.kicker{font-size:26px;margin-top:56px}
.story .kicker{margin-top:0}
h1{margin-top:22px}
.sub{margin-top:26px;max-width:900px}
.items{list-style:none;display:grid;gap:22px;margin:42px 0 30px}
.items li{display:flex;align-items:center;gap:24px}
.items li b{display:block}
.items{width:100%%}
.items li>div{flex:1;min-width:0}
.num{flex:none;display:grid;place-items:center}
.opts{display:flex;flex-wrap:wrap;gap:18px;margin-top:50px}
.cta{align-self:flex-start;margin-top:auto;margin-bottom:34px;position:relative;z-index:3}
.story .cta{margin-top:70px;margin-bottom:0}
footer{position:relative;z-index:3;height:96px;flex:none;display:flex;align-items:center;justify-content:space-between;font-size:27px}
"""

THEMES = {}

# 1. Notebook paper, handwriting, highlighter
THEMES["notebook"] = """
.page{background:#FFFDF5 repeating-linear-gradient(#FFFDF5 0 52px,#C7D7F2 52px 54px);color:#1E293B;font-family:'Patrick Hand',cursive;padding-left:150px}
.page:before{content:"";position:absolute;left:112px;top:0;bottom:0;width:3px;background:#F87171;z-index:1}
.holes{left:34px;top:0;bottom:0;width:40px;display:flex;flex-direction:column;justify-content:space-around}
.holes i{display:block;width:38px;height:38px;border-radius:50%;background:#E7E2D3;box-shadow:inset 3px 3px 6px rgba(0,0,0,.18)}
.brand b{font-family:Caveat;font-size:40px;color:#1D4ED8}
.kicker{font-family:'Patrick Hand';font-size:34px;color:#DC2626;transform:rotate(-2deg);align-self:flex-start}
.kicker:before{content:"\\2605  "}
h1{font-family:Caveat;font-weight:700;font-size:112px;line-height:.98;color:#0F172A}
.story h1{font-size:150px}
h1 mark{background:linear-gradient(100deg,transparent 2%,#FDE047 4%,#FDE047 94%,transparent 97%) 0 72%/100% 46% no-repeat;color:inherit;padding:0 8px}
.sub{font-size:40px;color:#334155}
.story .sub{font-size:50px}
.items li{font-size:40px;line-height:1.15}
.items li small{display:block;font-size:30px;color:#475569}
.num{width:62px;height:62px;border:4px solid #2563EB;border-radius:50% 45% 55% 48%;font-family:Caveat;font-size:40px;color:#2563EB;transform:rotate(-6deg)}
.k-tick .num{border-radius:8px;font-size:44px;color:#16A34A;border-color:#16A34A}
.opts span{font-size:42px;border:3px solid #1E293B;border-radius:255px 15px 225px 15px/15px 225px 15px 255px;padding:12px 30px;background:#fff}
.cta{font-family:Caveat;font-size:54px;color:#fff;background:#2563EB;padding:14px 44px;border-radius:255px 25px 225px 25px/25px 225px 25px 255px;transform:rotate(-1.5deg);box-shadow:6px 8px 0 #1E3A8A}
.tape{width:200px;height:56px;background:rgba(253,224,71,.55);transform:rotate(-8deg);top:30px;right:60px}
.doodle{right:70px;bottom:150px;width:170px;opacity:.85}
footer{color:#475569;font-size:32px;border-top:3px dashed #94A3B8}
"""

# 2. Pop-art / neo-brutalist
THEMES["pop"] = """
.page{background:#FFD23F radial-gradient(#00000022 2.5px,transparent 3px) 0 0/34px 34px;color:#111;font-family:'Space Grotesk',sans-serif}
.brand img{border:4px solid #111;box-shadow:5px 5px 0 #111}
.brand b{font-family:'Archivo Black';font-size:34px}
.kicker{align-self:flex-start;font-family:'Archivo Black';font-size:26px;letter-spacing:2px;text-transform:uppercase;background:#111;color:#FFD23F;padding:10px 22px;transform:rotate(-2deg)}
h1{font-family:'Archivo Black';font-size:96px;line-height:1.02;text-transform:uppercase;letter-spacing:-1px}
.story h1{font-size:104px}
h1 mark{display:inline-block;background:#FF5DA2;color:#111;border:5px solid #111;box-shadow:8px 8px 0 #111;padding:0 16px;transform:rotate(-2deg);margin-top:10px}
.sub{font-size:36px;font-weight:700;background:#fff;border:4px solid #111;box-shadow:8px 8px 0 #111;padding:22px 28px}
.story .sub{font-size:44px}
.items li{background:#fff;border:4px solid #111;box-shadow:8px 8px 0 #111;padding:18px 24px;font-size:34px;font-weight:700}
.items li:nth-child(2n){transform:translateX(26px)}
.items li small{display:block;font-size:26px;font-weight:500;color:#333}
.num{width:60px;height:60px;background:#3A86FF;border:4px solid #111;font-family:'Archivo Black';font-size:30px;color:#fff;border-radius:50%}
.k-tick .num{background:#06D6A0;border-radius:12px;color:#111}
.opts span{font-size:38px;font-weight:700;background:#fff;border:4px solid #111;box-shadow:6px 6px 0 #111;padding:12px 26px}
.opts span:nth-child(3n+1){background:#8ECAE6}.opts span:nth-child(3n+2){background:#FFAFCC}
.cta{font-family:'Archivo Black';font-size:38px;background:#3A86FF;color:#fff;border:5px solid #111;box-shadow:10px 10px 0 #111;padding:22px 38px;text-transform:uppercase}
.burst{width:260px;height:260px;right:-40px;top:150px;background:#FF5DA2;border:5px solid #111;clip-path:polygon(50% 0,61% 32%,95% 20%,72% 48%,100% 70%,64% 68%,58% 100%,45% 70%,10% 88%,30% 58%,0 35%,36% 34%)}
.ring{width:220px;height:220px;border:22px solid #111;border-radius:50%;left:-90px;bottom:200px}
footer{font-weight:700;border-top:5px solid #111;font-size:30px}
"""

# 3. Chalkboard
THEMES["chalk"] = """
.page{background:radial-gradient(ellipse at 50% 40%,#2F5A46,#1B3328 75%);color:#F8FAFC;font-family:'Architects Daughter',cursive;border:30px solid #8B5A2B;box-shadow:inset 0 0 0 6px #5C3A1A,inset 0 0 80px rgba(0,0,0,.5);padding:56px 64px 0}
.noise{inset:0;opacity:.22;mix-blend-mode:screen}
.brand b{font-family:'Cabin Sketch';font-size:38px}
.brand img{opacity:.95}
.kicker{font-size:32px;color:#FDE68A;letter-spacing:2px;text-transform:uppercase;text-decoration:underline wavy #FDE68A 2px;text-underline-offset:10px;align-self:flex-start}
h1{font-family:'Cabin Sketch';font-weight:700;font-size:90px;line-height:1.04;text-shadow:0 0 3px rgba(255,255,255,.55)}
.story h1{font-size:128px}
h1 mark{background:none;color:#FDE68A;border-bottom:6px solid rgba(253,230,138,.8);border-radius:0 0 40% 30%}
.sub{font-size:38px;color:#E2E8F0}
.story .sub{font-size:48px}
.items li{font-size:34px;padding:12px 22px!important;border:3px dashed rgba(255,255,255,.55);border-radius:18px;padding:16px 24px;background:rgba(255,255,255,.04)}
.items li small{display:block;font-size:28px;color:#CBD5E1}
.num{width:60px;height:60px;border:3px solid #FDE68A;border-radius:50%;font-family:'Cabin Sketch';font-size:38px;color:#FDE68A}
.k-tick .num{border-color:#86EFAC;color:#86EFAC}
.opts span{font-size:40px;border:3px solid rgba(255,255,255,.75);border-radius:40px;padding:12px 30px}
.cta{font-family:'Cabin Sketch';font-size:48px;color:#1B3328;background:#FDE68A;padding:16px 40px;border-radius:12px;box-shadow:0 0 0 4px rgba(253,230,138,.35)}
.formula{font-family:'Architects Daughter';color:rgba(255,255,255,.18);font-size:44px;white-space:nowrap}
.f1{right:40px;top:150px;transform:rotate(8deg)}.f2{right:60px;bottom:170px;transform:rotate(-6deg)}.f3{left:600px;top:40px;transform:rotate(-4deg)}
.atom{right:30px;top:260px;width:200px;opacity:.35}
footer{font-size:30px;color:#E2E8F0;border-top:3px solid rgba(255,255,255,.25)}
"""

# 4. Soft pastel
THEMES["pastel"] = """
.page{background:linear-gradient(160deg,#FFE4EC 0%,#EDE9FE 55%,#DCFCE7 100%);color:#1E1B4B;font-family:'DM Sans',sans-serif}
.blob{border-radius:58% 42% 63% 37%/45% 55% 45% 55%;filter:blur(2px)}
.b1{width:520px;height:520px;background:#C4B5FD;opacity:.45;right:-180px;top:-140px}
.b2{width:420px;height:420px;background:#FBCFE8;opacity:.6;left:-160px;bottom:120px}
.b3{width:180px;height:180px;background:#A7F3D0;opacity:.8;right:90px;bottom:260px}
.brand b{font-family:Fraunces;font-size:34px}
.kicker{align-self:flex-start;font-size:24px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#7C3AED;background:#fff;border-radius:40px;padding:10px 24px;box-shadow:0 8px 24px rgba(124,58,237,.15)}
h1{font-family:Fraunces;font-weight:800;font-size:96px;line-height:1.02;letter-spacing:-2px}
.story h1{font-size:122px}
h1 mark{background:none;font-style:italic;color:#DB2777}
.sub{font-size:36px;color:#4C4A73}
.story .sub{font-size:46px}
.items li{background:rgba(255,255,255,.85);border-radius:32px;padding:20px 26px;font-size:34px;font-weight:700;box-shadow:0 14px 40px rgba(76,29,149,.12)}
.items li small{display:block;font-size:26px;font-weight:500;color:#5B5880;margin-top:4px}
.num{width:64px;height:64px;border-radius:22px;background:linear-gradient(135deg,#F472B6,#8B5CF6);color:#fff;font-family:Fraunces;font-size:32px}
.k-tick .num{background:linear-gradient(135deg,#34D399,#3B82F6)}
.opts span{font-size:38px;font-weight:700;background:#fff;border-radius:40px;padding:14px 32px;box-shadow:0 10px 30px rgba(76,29,149,.14)}
.cta{font-size:36px;font-weight:700;color:#fff;background:#1E1B4B;border-radius:60px;padding:24px 44px;box-shadow:0 16px 40px rgba(30,27,75,.3)}
.spark{color:#F472B6;font-size:60px}.s1{right:120px;top:330px}.s2{left:60px;top:560px;color:#8B5CF6;font-size:44px}
footer{font-weight:700;color:#4C4A73}
"""

# 5. Sticky notes on a corkboard
THEMES["sticky"] = """
.page{background:#C9A26B radial-gradient(#A8814D 1.5px,transparent 2px) 0 0/16px 16px;color:#1F2937;font-family:Nunito,sans-serif;box-shadow:inset 0 0 0 22px #7A5230}
.brand{background:#fff;align-self:flex-start;padding:10px 22px 10px 12px;border-radius:6px;box-shadow:0 8px 18px rgba(0,0,0,.25);transform:rotate(-1.5deg)}
.brand b{font-family:'Permanent Marker';font-size:30px}
.paper{background:#fff;padding:34px 38px 38px;box-shadow:0 14px 30px rgba(0,0,0,.3);transform:rotate(1deg);margin-top:40px;position:relative}
.story .paper{margin-top:0}
.paper:before{content:"";position:absolute;top:-18px;left:50%;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FCA5A5,#DC2626 60%,#7F1D1D);box-shadow:0 6px 8px rgba(0,0,0,.35)}
.kicker{margin-top:0;font-family:'Permanent Marker';font-size:30px;color:#DC2626}
h1{font-family:'Permanent Marker';font-size:84px;line-height:1.08}
.story h1{font-size:104px}
h1 mark{background:#FDE047;color:inherit;padding:0 10px}
.sub{font-size:34px;font-weight:700;color:#374151;margin-top:18px}
.story .sub{font-size:42px}
.items{grid-template-columns:1fr 1fr;gap:28px}
.items li{flex-direction:column;align-items:flex-start;gap:10px;background:#FEF08A;padding:26px 26px 30px;font-size:31px;font-weight:800;line-height:1.2;box-shadow:0 12px 20px rgba(0,0,0,.28);min-height:200px;position:relative}
.items li:nth-child(4n+1){transform:rotate(-2.5deg)}.items li:nth-child(4n+2){background:#FBCFE8;transform:rotate(2deg)}
.items li:nth-child(4n+3){background:#BAE6FD;transform:rotate(1.5deg)}.items li:nth-child(4n+4){background:#BBF7D0;transform:rotate(-1.5deg)}
.items li:before{content:"";position:absolute;top:-14px;left:46%;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#93C5FD,#2563EB 60%,#1E3A8A)}
.items li small{font-size:25px;font-weight:700;color:#4B5563}
.items.three{grid-template-columns:1fr}
.items.three li{min-height:0;flex-direction:row;align-items:center}
.num{width:54px;height:54px;border-radius:50%;background:#1F2937;color:#fff;font-family:'Permanent Marker';font-size:28px}
.k-tick .num{background:#16A34A}
.opts span{font-family:'Permanent Marker';font-size:36px;background:#FEF08A;padding:14px 26px;box-shadow:0 8px 14px rgba(0,0,0,.25)}
.opts span:nth-child(2n){background:#BAE6FD;transform:rotate(2deg)}.opts span:nth-child(3n){background:#FBCFE8;transform:rotate(-2deg)}
.cta{font-family:'Permanent Marker';font-size:40px;background:#F97316;color:#fff;padding:20px 38px;transform:rotate(-2deg);box-shadow:0 12px 22px rgba(0,0,0,.3)}
footer{font-weight:800;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.4);font-size:30px;margin:0 -10px}
"""

# 6. Magazine editorial
THEMES["editorial"] = """
.page{background:#F4F0E8;color:#111;font-family:Inter,sans-serif}
.bigbg{font-family:Anton;font-size:520px;line-height:.8;color:transparent;-webkit-text-stroke:3px rgba(17,17,17,.08);right:-30px;bottom:110px}
.rule{left:84px;right:84px;top:170px;height:3px;background:#111}
.brand b{font-family:Anton;font-size:36px;letter-spacing:1px;text-transform:uppercase}
.brand:after{content:"ISSUE \\00B7 DEC 2026";margin-left:auto;font-size:22px;font-weight:700;letter-spacing:3px}
.brand{width:100%}
.kicker{margin-top:64px;font-size:26px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:#FF4D00}
h1{font-family:Anton;font-size:124px;line-height:.98;text-transform:uppercase;letter-spacing:.5px}
.story h1{font-size:150px}
h1 mark{background:none;color:#FF4D00}
.sub{font-size:36px;line-height:1.4;color:#333;border-left:8px solid #FF4D00;padding-left:26px}
.story .sub{font-size:44px}
.items{gap:0}
.items li{font-size:34px;font-weight:700;border-top:2px solid #111;padding:20px 0;gap:30px}
.items li:last-child{border-bottom:2px solid #111}
.items li small{display:block;font-size:26px;font-weight:500;color:#444;margin-top:4px}
.num{font-family:Anton;font-size:64px;color:#FF4D00;width:84px}
.k-tick .num{font-size:50px}
.opts{gap:0;flex-direction:column}
.opts span{font-family:Anton;font-size:60px;text-transform:uppercase;border-top:2px solid #111;padding:14px 0}
.opts span:last-child{border-bottom:2px solid #111}
.opts span:before{content:"\\2192  ";color:#FF4D00}
.cta{font-size:34px;font-weight:700;color:#F4F0E8;background:#111;padding:24px 40px;letter-spacing:1px}
.cta:after{content:"";display:inline-block;width:14px;height:14px;background:#FF4D00;margin-left:18px;border-radius:50%}
footer{font-weight:700;border-top:3px solid #111;letter-spacing:1px}
"""

ATOM = """<svg viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="5"><ellipse cx="100" cy="100" rx="90" ry="34"/><ellipse cx="100" cy="100" rx="90" ry="34" transform="rotate(60 100 100)"/><ellipse cx="100" cy="100" rx="90" ry="34" transform="rotate(120 100 100)"/><circle cx="100" cy="100" r="12" fill="#fff"/></svg>"""
STAR = """<svg viewBox="0 0 100 100" fill="none" stroke="#F59E0B" stroke-width="5" stroke-linejoin="round"><path d="M50 8 61 38 93 39 68 59 77 91 50 72 23 91 32 59 7 39 39 38Z"/><path d="M8 96c20-8 40-8 60 0" stroke="#2563EB"/></svg>"""
NOISE = """<svg width="100%" height="100%"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .5 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>"""

DECO = {
    "notebook": '<div class="deco holes"><i></i><i></i><i></i><i></i><i></i></div><div class="deco tape"></div>'
                f'<div class="deco doodle">{STAR}</div>',
    "pop": '<div class="deco burst"></div><div class="deco ring"></div>',
    "chalk": f'<div class="deco noise">{NOISE}</div><div class="deco formula f1">a&sup2; + b&sup2; = c&sup2;</div>'
             '<div class="deco formula f2">H&#8322;O &nbsp; E = mc&sup2;</div><div class="deco formula f3">&pi; &asymp; 3.14</div>',
    "pastel": '<div class="deco blob b1"></div><div class="deco blob b2"></div><div class="deco blob b3"></div>'
              '<div class="deco spark s1">&#10022;</div><div class="deco spark s2">&#10022;</div>',
    "sticky": "",
    "editorial": '<div class="deco rule"></div>',
}


def hl(s):
    return re.sub(r"\*(.+?)\*", r"<mark>\1</mark>", s)


def render(theme, fmt, d, bigbg=""):
    H = 1350 if fmt == "feed" else 1920
    css = BASE % {"H": H} + THEMES[theme]
    deco = DECO[theme]
    if theme == "editorial":
        deco += f'<div class="deco bigbg">{bigbg}</div>'
    body = f'<p class="kicker">{d["kicker"]}</p><h1>{hl(d["title"])}</h1>'
    if d.get("sub"):
        body += f'<p class="sub">{d["sub"]}</p>'
    if theme == "sticky":
        body = f'<div class="paper">{body}</div>'
    items = d.get("items")
    if items:
        kind = d.get("mark", "num")
        lis = ""
        for k, it in enumerate(items, 1):
            head, desc = (it if isinstance(it, tuple) else (it, None))
            badge = "&#10003;" if kind == "tick" else str(k)
            txt = f"<b>{head}</b>" + (f"<small>{desc}</small>" if desc else "")
            lis += f'<li><span class="num">{badge}</span><div>{txt}</div></li>'
        extra = " three" if (len(items) == 3 and theme == "sticky") else ""
        body += f'<ul class="items k-{kind}{extra}">{lis}</ul>'
    if d.get("opts"):
        body += '<div class="opts">' + "".join(f"<span>{o}</span>" for o in d["opts"]) + "</div>"
    body += f'<div class="cta">{d["cta"]}</div>'
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><link href="{FONTS}" rel="stylesheet"><style>{css}</style></head>
<body><div class="page {theme} {fmt}">{deco}
<div class="brand"><img src="{logo}" alt=""><b>tutorservices</b></div>
<div class="content">{body}</div>
<footer><span>tutorservices.in</span><span>+91 70110 90796</span></footer></div></body></html>"""


FEED = {
    "14-science-understand": ("chalk", "?", {
        "kicker": "Science help", "title": "Science: understand it, don&rsquo;t just *memorise.*", "mark": "tick",
        "items": ["Draw the diagram first", "Explain the process in your own words", "Link it to something in daily life",
                  "Practise numericals every week"],
        "cta": "Get a Science tutor &rarr;"}),
    "15-english-answers": ("notebook", "", {
        "kicker": "English writing", "title": "Better English answers in *3 steps.*",
        "items": [("Plan before you write", "Note 3 points in the margin. It takes one minute."),
                  ("Short, clear sentences", "One idea per sentence. Examiners love clarity."),
                  ("Check and correct", "Save 2 minutes for spelling and grammar.")],
        "cta": "Get an English tutor &rarr;"}),
    "16-ptm-questions": ("sticky", "", {
        "kicker": "Parent-teacher meeting", "title": "Ask these at the *next PTM.*", "mark": "tick",
        "items": ["Where is my child losing marks?", "Which topics need more practice?", "How is class participation?",
                  "What can we do at home to help?"],
        "cta": "Save this for the PTM &#128204;"}),
    "17-winter-break": ("pastel", "", {
        "kicker": "Winter break", "title": "Make the winter break *count.*",
        "items": [("Fix one weak subject", "One hour a day on the subject that worries you most."),
                  ("One sample paper a week", "Timed, at the table, then go through every mistake."),
                  ("Rest and play too", "A fresh mind learns faster after the break.")],
        "cta": "Book winter-break classes &rarr;"}),
}

REPLY = "Reply to this story &#128172;"
# (tip, ask, cta) per day 11..20
DAYS = {
    11: ({"kicker": "Study tip", "title": "Colour-code your *notes.*", "sub": "One colour for formulas, one for definitions. Revision gets faster.", "cta": "Try it tonight &#9989;"},
         {"kicker": "Parents, tell us", "title": "Your child&rsquo;s favourite *subject?*", "opts": ["Maths", "Science", "English", "Art", "Other"], "cta": REPLY},
         {"kicker": "Free demo class", "title": "Home or online. *Your choice.*", "sub": "Verified tutors for Class 1&ndash;12.", "cta": "tutorservices.in &rarr;"}),
    12: ({"kicker": "English tip", "title": "Read aloud for *10 minutes.*", "sub": "Every day. It builds vocabulary, fluency and confidence.", "cta": "Save this &#128204;"},
         {"kicker": "Quick question", "title": "How does your child learn *best?*", "opts": ["Watching", "Reading", "Doing", "Talking it through"], "cta": REPLY},
         {"kicker": "Need a tutor?", "title": "Tell us the class &amp; *subject.*", "sub": "We shortlist a verified tutor and set up a free demo.", "cta": "Call +91 70110 90796"}),
    13: ({"kicker": "Memory tip", "title": "Revise within *24 hours.*", "sub": "A quick look at today&rsquo;s lesson tonight makes it stick.", "cta": "Try it tonight &#9989;"},
         {"kicker": "Parents, tell us", "title": "Biggest homework *struggle?*", "opts": ["Starting", "Focus", "Understanding", "Time"], "cta": REPLY},
         {"kicker": "For teachers &amp; tutors", "title": "Get student enquiries *near you.*", "sub": "Home, online or group classes. Your own timings.", "cta": "Register free &rarr;"}),
    14: ({"kicker": "Maths tip", "title": "Formulas on a *sticky note.*", "sub": "Stick it near the desk. You&rsquo;ll read it 20 times a day without trying.", "cta": "Save this &#128204;"},
         {"kicker": "Parents, tell us", "title": "Do you help with *homework?*", "opts": ["Every day", "Sometimes", "Rarely"], "cta": REPLY},
         {"kicker": "Home &amp; online tuition", "title": "The right tutor, *matched for you.*", "sub": "Free demo class before you pay anything.", "cta": "tutorservices.in &rarr;"}),
    15: ({"kicker": "Study tip", "title": "Split big chapters into *3 parts.*", "sub": "Finish one part a day. Big chapters stop feeling scary.", "cta": "Try it tonight &#9989;"},
         {"kicker": "Quick question", "title": "Bedtime on school *nights?*", "opts": ["Before 10", "10&ndash;11 PM", "After 11"], "cta": REPLY},
         {"kicker": "Board exams coming", "title": "Need a *revision tutor?*", "sub": "Home or online. Plan, practice papers and doubt-clearing.", "cta": "tutorservices.in &rarr;"}),
    16: ({"kicker": "Parent tip", "title": "Ask &ldquo;what did you *learn today?*&rdquo;", "sub": "Not &ldquo;how was school?&rdquo; You&rsquo;ll get a real answer.", "cta": "Try it tonight &#9989;"},
         {"kicker": "Quick question", "title": "Which class is your child *in?*", "opts": ["Class 1&ndash;5", "6&ndash;8", "9&ndash;10", "11&ndash;12"], "cta": REPLY},
         {"kicker": "Tutors wanted", "title": "Teach with *TutorServices.*", "sub": "Genuine enquiries matched to your subjects and area.", "cta": "Register free &rarr;"}),
    17: ({"kicker": "Exam tip", "title": "Start with *last year&rsquo;s paper.*", "sub": "Past papers show what the exam really asks.", "cta": "Save this &#128204;"},
         {"kicker": "Parents, tell us", "title": "Online classes for your *child?*", "opts": ["Yes, love them", "Not sure", "Prefer home tuition"], "cta": REPLY},
         {"kicker": "Free demo class", "title": "Try before you *pay.*", "sub": "Not the right fit? We suggest another tutor.", "cta": "Call +91 70110 90796"}),
    18: ({"kicker": "Parent tip", "title": "Praise effort, not just *marks.*", "sub": "It raises a child who keeps trying when it gets hard.", "cta": "Share with a parent &#128172;"},
         {"kicker": "Teachers, tell us", "title": "Which subject do you *teach?*", "opts": ["Maths", "Science", "English", "Languages", "Other"], "cta": REPLY},
         {"kicker": "For teachers &amp; tutors", "title": "More students, *your timings.*", "sub": "Home, online or group classes.", "cta": "Register free &rarr;"}),
    19: ({"kicker": "Winter break tip", "title": "One hour a day keeps the *rhythm.*", "sub": "A short daily habit beats a long cram after the holidays.", "cta": "Save this &#128204;"},
         {"kicker": "Parents, tell us", "title": "Winter break *plans?*", "opts": ["Revision", "Travel", "Hobby class", "Rest"], "cta": REPLY},
         {"kicker": "Winter break classes", "title": "Catch up while school&rsquo;s *out.*", "sub": "Home or online tutors, flexible timings.", "cta": "tutorservices.in &rarr;"}),
    20: ({"kicker": "Sunday tip", "title": "Pack the bag the *night before.*", "sub": "Check the timetable on Sunday night. Calmer Monday mornings.", "cta": "Try it tonight &#9989;"},
         {"kicker": "You choose", "title": "What should we cover *next week?*", "sub": "Send us a topic you want tips on.", "cta": REPLY},
         {"kicker": "Home &amp; online tuition", "title": "Free demo class. *Verified tutors.*", "sub": "Class 1&ndash;12 &middot; CBSE, ICSE &amp; State boards", "cta": "tutorservices.in &rarr;"}),
}
ORDER = ["notebook", "pop", "chalk", "pastel", "sticky", "editorial"]
BIG = {0: "TIP", 1: "?", 2: "GO"}

if batch == "dec11":
    for name, (theme, big, d) in FEED.items():
        (out / f"{name}.html").write_text(render(theme, "feed", d, big or "&#9998;"), encoding="utf-8")
    for i, (day, trio) in enumerate(DAYS.items()):
        for k, (suffix, d) in enumerate(zip(("1-tip", "2-ask", "3-cta"), trio)):
            theme = ORDER[(i + 2 * k) % 6]
            (out / f"s{day}-{suffix}.html").write_text(render(theme, "story", d, BIG[k]), encoding="utf-8")
    print("ok", len(list(out.glob("*.html"))))
