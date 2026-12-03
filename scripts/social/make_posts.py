"""Build 1080x1350 branded post graphics as HTML files.

usage: python make_posts.py <out_dir> <logo_path>
"""
import pathlib
import sys

out = pathlib.Path(sys.argv[1])
logo = pathlib.Path(sys.argv[2]).resolve().as_uri()
out.mkdir(parents=True, exist_ok=True)

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Poppins:wght@400;500;600&display=block');
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:Poppins,sans-serif;color:#fff;background:#050816;position:relative}
.bg{position:absolute;inset:0;background:
 radial-gradient(700px 520px at 92% 6%,rgba(123,47,247,.55),transparent 70%),
 radial-gradient(620px 520px at 0% 100%,rgba(0,229,255,.30),transparent 70%),
 radial-gradient(500px 380px at 100% 100%,rgba(255,0,128,.22),transparent 70%),#050816}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:54px 54px}
.wrap{position:relative;height:100%;padding:84px 84px 0;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:18px}
.brand img{width:76px;height:76px;border-radius:18px;background:#fff;padding:6px}
.brand b{font-family:Montserrat;font-size:34px;font-weight:800;letter-spacing:.5px}
.brand small{display:block;font-size:19px;color:#94A3B8;font-weight:500}
.kicker{margin-top:70px;display:inline-flex;align-items:center;gap:14px;font-family:Montserrat;font-weight:800;font-size:24px;letter-spacing:3px;color:#00E5FF;text-transform:uppercase}
.kicker:before{content:"";width:54px;height:5px;border-radius:3px;background:#FF0080}
h1{font-family:Montserrat;font-weight:900;font-size:84px;line-height:1.04;margin-top:26px;letter-spacing:-1px}
h1 .g{background:linear-gradient(90deg,#00E5FF,#7B2FF7 55%,#FF0080);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{font-size:31px;line-height:1.45;color:#CBD5E1;margin-top:26px;max-width:880px}
.list{list-style:none;margin-top:44px;display:grid;gap:20px}
.list li{display:flex;align-items:center;gap:24px;font-size:33px;font-weight:500;background:rgba(16,26,53,.78);border:1.5px solid rgba(255,255,255,.12);border-radius:22px;padding:22px 28px}
.n{flex:none;display:grid;place-items:center;width:60px;height:60px;border-radius:50%;font-family:Montserrat;font-weight:900;font-size:28px;color:#050816;background:linear-gradient(135deg,#00E5FF,#7B2FF7)}
.tick{flex:none;display:grid;place-items:center;width:52px;height:52px;border-radius:14px;font-size:30px;font-weight:900;color:#050816;background:#00E5FF}
.steps{margin-top:46px;display:grid;gap:22px}
.step{background:rgba(16,26,53,.82);border:1.5px solid rgba(0,229,255,.28);border-radius:24px;padding:28px 32px;display:flex;gap:26px;align-items:flex-start}
.step h3{font-family:Montserrat;font-weight:800;font-size:36px}
.step p{font-size:27px;color:#CBD5E1;margin-top:8px;line-height:1.4}
.chips{margin-top:54px;display:grid;grid-template-columns:1fr 1fr;gap:24px}
.chip{border-radius:26px;padding:40px 34px;font-family:Montserrat;font-weight:800;font-size:44px;background:rgba(16,26,53,.82);border:2px solid rgba(255,255,255,.14)}
.chip span{display:block;font-size:64px;margin-bottom:12px}
.cta{margin-top:auto;margin-bottom:40px;align-self:flex-start;font-family:Montserrat;font-weight:800;font-size:36px;color:#fff;background:#FF6B00;border-radius:20px;padding:24px 40px;box-shadow:0 18px 50px rgba(255,107,0,.35)}
.foot{position:absolute;left:0;right:0;bottom:0;height:96px;display:flex;align-items:center;justify-content:space-between;padding:0 84px;background:rgba(11,18,40,.92);border-top:2px solid rgba(0,229,255,.35);font-size:27px;font-weight:600}
.foot .u{color:#00E5FF}
.wrap.pad{padding-bottom:96px}
.list,.chips,.steps{margin-bottom:34px}
.list li{padding:18px 28px}
.chip{padding:32px 34px}
.vs{margin:46px 0 34px;display:grid;grid-template-columns:1fr 1fr;gap:24px}
.col{background:rgba(16,26,53,.82);border:1.5px solid rgba(0,229,255,.28);border-radius:24px;padding:30px 30px}
.col h3{font-family:Montserrat;font-weight:800;font-size:38px;margin-bottom:18px}
.col ul{list-style:none;display:grid;gap:16px}
.col li{font-size:28px;color:#CBD5E1;line-height:1.3;padding-left:30px;position:relative}
.col li:before{content:"";position:absolute;left:0;top:13px;width:14px;height:14px;border-radius:50%;background:#00E5FF}
"""

HEAD = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>
<div class="bg"></div><div class="grid"></div><div class="wrap pad">
<div class="brand"><img src="{logo}" alt=""><div><b>tutorservices</b><small>Learn Smarter, Achieve Faster</small></div></div>"""
FOOT = """</div><div class="foot"><span class="u">tutorservices.in</span><span>+91 70110 90796</span></div></body></html>"""


def tick_list(items):
    return '<ul class="list">' + "".join(f'<li><span class="tick">&#10003;</span>{i}</li>' for i in items) + "</ul>"


def num_list(items):
    return '<ul class="list">' + "".join(f'<li><span class="n">{k}</span>{i}</li>' for k, i in enumerate(items, 1)) + "</ul>"


W1 = {
    "01-right-tutor": f"""<p class="kicker">Home &amp; online tuition</p>
<h1>The right tutor for your child, <span class="g">matched for you.</span></h1>
{tick_list(["Verified, interviewed tutors", "Free demo class before you pay", "CBSE, ICSE &amp; State boards, Class 1&ndash;12", "At home or live online"])}
<div class="cta">Book a free demo &rarr;</div>""",
    "02-revision-habits": f"""<p class="kicker">Board exam tips</p>
<h1>5 revision habits that <span class="g">actually work.</span></h1>
{num_list(["Study in 40-minute blocks", "Revise yesterday's topic first", "Practise previous years' papers", "Write answers, don't just read", "Sleep 7+ hours every night"])}
<div class="cta">Save this for exam season &#128204;</div>""",
    "03-how-it-works": """<p class="kicker">How it works</p>
<h1>First call to first class in <span class="g">3 steps.</span></h1>
<div class="steps">
<div class="step"><span class="n">1</span><div><h3>Share your requirement</h3><p>Class, board, subject, area, timing and budget.</p></div></div>
<div class="step"><span class="n">2</span><div><h3>Meet a matched tutor</h3><p>We shortlist a verified tutor and arrange a free demo.</p></div></div>
<div class="step"><span class="n">3</span><div><h3>Start &amp; track progress</h3><p>Not the right fit? We suggest another tutor.</p></div></div>
</div>
<div class="cta">Request a tutor &rarr;</div>""",
    "04-teachers-wanted": f"""<p class="kicker">For teachers &amp; tutors</p>
<h1>Teach with <span class="g">TutorServices.</span></h1>
<p class="sub">Genuine student enquiries matched to your subjects and area.</p>
{tick_list(["Home, online or small-group classes", "Teach on your own timings", "Clear requirement before every demo", "Free registration"])}
<div class="cta">Register free &rarr;</div>""",
    "05-hardest-subject": """<p class="kicker">Parents, quick question</p>
<h1>Which subject is your child finding <span class="g">hardest?</span></h1>
<div class="chips">
<div class="chip"><span>&#128290;</span>Maths</div>
<div class="chip"><span>&#128300;</span>Science</div>
<div class="chip"><span>&#128214;</span>English</div>
<div class="chip"><span>&#9999;&#65039;</span>Other</div>
</div>
<div class="cta">Comment below &#128071;</div>""",
}

W2 = {
    "06-signs-need-tutor": f"""<p class="kicker">For parents</p>
<h1>5 signs your child may need a <span class="g">tutor.</span></h1>
{num_list(["Marks dropping in one subject", "Homework takes hours, every day", "Avoids a subject or says &ldquo;I hate it&rdquo;", "Knows answers but loses marks in tests", "Board exams near, no clear plan"])}
<div class="cta">Talk to us, it&rsquo;s free &rarr;</div>""",
    "07-home-vs-online": """<p class="kicker">Which one fits your child?</p>
<h1>Home tuition <span class="g">vs</span> online tuition.</h1>
<div class="vs">
<div class="col"><h3>&#127968; At home</h3><ul><li>Face-to-face attention</li><li>Good for younger kids</li><li>Easy to see focus &amp; habits</li><li>Depends on tutors nearby</li></ul></div>
<div class="col"><h3>&#128187; Online</h3><ul><li>Best tutors from anywhere</li><li>No travel, flexible timing</li><li>Great for Class 9&ndash;12</li><li>Needs a quiet setup</li></ul></div>
</div>
<div class="cta">Not sure? We&rsquo;ll help you choose &rarr;</div>""",
    "08-ask-before-hiring": f"""<p class="kicker">Parent checklist</p>
<h1>Ask these before you <span class="g">hire a tutor.</span></h1>
{tick_list(["Which board &amp; classes do you teach?", "How will you track my child&rsquo;s progress?", "Can we try a demo class first?", "What happens if a class is missed?", "How do you prepare for exams?"])}
<div class="cta">Save this checklist &#128204;</div>""",
    "09-great-demo-class": f"""<p class="kicker">For tutors</p>
<h1>How to win a <span class="g">demo class.</span></h1>
{num_list(["Ask about the child&rsquo;s weak areas first", "Teach one topic clearly, don&rsquo;t rush", "Give a small task and check it", "Share a simple 4-week plan", "Be on time, every time"])}
<div class="cta">Get student enquiries &rarr;</div>""",
    "10-board-exam-plan": """<p class="kicker">Board exams 2027</p>
<h1>A simple plan for the <span class="g">final months.</span></h1>
<div class="steps">
<div class="step"><span class="n">1</span><div><h3>Finish the syllabus</h3><p>Close every weak chapter. List doubts, clear them weekly.</p></div></div>
<div class="step"><span class="n">2</span><div><h3>Practise papers</h3><p>Sample papers and past years, timed, then check mistakes.</p></div></div>
<div class="step"><span class="n">3</span><div><h3>Revise &amp; rest</h3><p>Short notes, formulas, and 7+ hours of sleep.</p></div></div>
</div>
<div class="cta">Need a revision tutor? &rarr;</div>""",
}

W3 = {
    "11-maths-fear": f"""<p class="kicker">Maths help</p>
<h1>Scared of Maths? Beat the <span class="g">fear.</span></h1>
{tick_list(["Start with basics, not the hardest sum", "Practise 20 minutes daily, not 3 hours once", "Say &ldquo;I can&rsquo;t do it YET&rdquo;", "Ask doubts the same day"])}
<div class="cta">Get a patient Maths tutor &rarr;</div>""",
    "12-evening-routine": """<p class="kicker">After-school routine</p>
<h1>An evening study routine that <span class="g">works.</span></h1>
<div class="steps">
<div class="step"><span class="n">1</span><div><h3>Rest first</h3><p>30 minutes to eat, relax and talk about the day.</p></div></div>
<div class="step"><span class="n">2</span><div><h3>Homework, then revision</h3><p>Finish today&rsquo;s work, then 20 minutes on one weak topic.</p></div></div>
<div class="step"><span class="n">3</span><div><h3>Screens off before bed</h3><p>Phones away an hour before sleep. Rested brains remember more.</p></div></div>
</div>
<div class="cta">Want a tutor to guide it? &rarr;</div>""",
    "13-online-class-setup": f"""<p class="kicker">Online classes</p>
<h1>The online class <span class="g">checklist.</span></h1>
{tick_list(["A quiet corner, same place daily", "Laptop or tablet, charger nearby", "Earphones with a mic", "Notebook and pen ready", "Wi-Fi tested 5 minutes before"])}
<div class="cta">Book a free online demo &rarr;</div>""",
}

STORY_CSS = """<style>
html,body{height:1920px}
.wrap.pad{padding:110px 84px 0}
.s-kicker{margin-top:400px}
.story h1{font-size:110px;line-height:1.05;margin-top:34px}
.story .sub{font-size:50px;line-height:1.45;margin-top:40px;color:#E2E8F0}
.pill{position:absolute;left:84px;right:84px;bottom:230px;text-align:center;font-family:Montserrat;font-weight:800;font-size:46px;border-radius:30px;padding:36px 30px}
.pill.reply{background:rgba(16,26,53,.9);border:2px solid rgba(0,229,255,.55);color:#00E5FF}
.pill.go{background:#FF6B00;color:#fff;box-shadow:0 18px 60px rgba(255,107,0,.4)}
.foot{height:120px}
</style>"""


def story(kicker, h1, sub, pill, kind):
    return (f'<div class="story"><p class="kicker s-kicker">{kicker}</p><h1>{h1}</h1><p class="sub">{sub}</p></div>'
            f'<div class="pill {kind}">{pill}</div>')


REPLY = "Reply to this story &#128172;"
STORIES = {
    "s04-1-tip": story("Study tip", 'Teach it <span class="g">back.</span>', "If your child can explain a topic to you in 2 minutes, they&rsquo;ve really understood it.", "Try it tonight &#9989;", "reply"),
    "s04-2-ask": story("Parents, tell us", 'How long does homework take at <span class="g">your home?</span>', "Under 1 hour &middot; 1&ndash;2 hours &middot; More than 2 hours", REPLY, "reply"),
    "s04-3-cta": story("Home &amp; online tuition", 'Free demo class. <span class="g">Verified tutors.</span>', "Class 1&ndash;12 &middot; CBSE, ICSE &amp; State boards", "tutorservices.in &rarr;", "go"),
    "s05-1-tip": story("Focus tip", 'Phone in <span class="g">another room.</span>', "Even a silent phone on the desk pulls attention away from study.", "Save this &#128204;", "reply"),
    "s05-2-ask": story("Quick question", 'Which board is your child <span class="g">in?</span>', "CBSE &middot; ICSE &middot; State board &middot; Other", REPLY, "reply"),
    "s05-3-cta": story("Need a tutor?", 'Tell us the class &amp; <span class="g">subject.</span>', "We shortlist a verified tutor and set up a free demo.", "Call +91 70110 90796", "go"),
    "s06-1-tip": story("Sunday plan", '15 minutes, <span class="g">no surprises.</span>', "List next week&rsquo;s tests and homework tonight. Monday feels calmer.", "Try it tonight &#9989;", "reply"),
    "s06-2-ask": story("Parents, tell us", 'When does your child study <span class="g">best?</span>', "Morning &middot; After school &middot; Late evening", REPLY, "reply"),
    "s06-3-cta": story("For teachers &amp; tutors", 'Get student enquiries <span class="g">near you.</span>', "Home, online or group classes. Your own timings.", "Register free &rarr;", "go"),
    "s07-1-tip": story("Exam tip", 'Keep a mistake <span class="g">notebook.</span>', "Write each wrong answer with the right method. Revise it before every test.", "Save this &#128204;", "reply"),
    "s07-2-ask": story("Quick question", 'Home tuition or <span class="g">online?</span>', "Which works better for your child, and why?", REPLY, "reply"),
    "s07-3-cta": story("Home &amp; online tuition", 'The right tutor, <span class="g">matched for you.</span>', "Free demo class before you pay anything.", "tutorservices.in &rarr;", "go"),
    "s08-1-tip": story("Exam tip", 'Read the question <span class="g">twice.</span>', "Many marks are lost answering a slightly different question.", "Share with a student &#128172;", "reply"),
    "s08-2-ask": story("You choose", 'Which subject should our next tips <span class="g">cover?</span>', "Maths &middot; Science &middot; English &middot; Social Studies", REPLY, "reply"),
    "s08-3-cta": story("Board exams coming", 'Need a <span class="g">revision tutor?</span>', "Home or online. Plan, practice papers and doubt-clearing.", "tutorservices.in &rarr;", "go"),
    "s09-1-tip": story("Study tip", 'The 10-minute <span class="g">rule.</span>', "Stuck? Try for 10 minutes, then ask for help. It saves hours.", "Try it tonight &#9989;", "reply"),
    "s09-2-ask": story("Teachers, tell us", 'Home tuition or <span class="g">online classes?</span>', "Which do you enjoy teaching more?", REPLY, "reply"),
    "s09-3-cta": story("Tutors wanted", 'Teach with <span class="g">TutorServices.</span>', "Genuine enquiries matched to your subjects and area.", "Register free &rarr;", "go"),
    "s10-1-tip": story("Before exams", 'Sleep beats <span class="g">cramming.</span>', "7+ hours of sleep helps memory more than one extra late night.", "Save this &#128204;", "reply"),
    "s10-2-ask": story("Quick question", 'Board exams in your family <span class="g">this year?</span>', "Class 10 &middot; Class 12 &middot; Both &middot; Not this year", REPLY, "reply"),
    "s10-3-cta": story("Free demo class", 'Try before you <span class="g">pay.</span>', "Not the right fit? We suggest another tutor.", "Call +91 70110 90796", "go"),
}

mode = sys.argv[3] if len(sys.argv) > 3 else "w1"
if mode == "stories":
    head = HEAD.replace("</head>", STORY_CSS + "</head>")
    for name, body in STORIES.items():
        (out / f"{name}.html").write_text(head + body + FOOT, encoding="utf-8")
        print(out / f"{name}.html")
    sys.exit(0)

posts = {"w1": W1, "w2": W2, "w3": W3}[mode]

for name, body in posts.items():
    (out / f"{name}.html").write_text(HEAD + body + FOOT, encoding="utf-8")
    print(out / f"{name}.html")
