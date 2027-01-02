"""Build two Hindi pages (Jan 2 2027): /hindi/home-tutor-delhi-ncr (parents) and
/hindi/become-a-home-tutor-delhi-ncr (tutors). Facts only from the site's own FAQ and
Hrishant's rules: demo always free, no fee list, New Delhi only, no founding year."""
import json, re, html, os
ROOT = '/home/claude/tutorservices-website/'
BASE = 'https://www.tutorservices.in'
TPL = open(ROOT + 'cities/gurugram/golf-course-road-home-tuition.html', encoding='utf-8').read()
DATE = '2027-01-02'
e = lambda t: html.escape(t, quote=False)
plain = lambda h: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', h))).strip()

head_start = TPL[:TPL.index('<title>')].replace('<html lang="en"', '<html lang="hi"')
assert '<html lang="hi"' in head_start
org = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', TPL, re.S).group(1))['@graph'][0]
head_mid = TPL[TPL.index('<link rel="preconnect"'):TPL.index('<script type="application/ld+json">')]
after_ld = TPL[TPL.index('</script>', TPL.index('application/ld+json')) + 9:TPL.index('<main>')]
after_ld = after_ld.replace('class="nav-link active" aria-current="page" href="/cities"', 'class="nav-link" href="/cities"')
tail = TPL[TPL.index('</main>'):]

TRUST = '''    <!-- Business trust signals -->
    <section class="business-trust" aria-labelledby="business-trust-title">
      <div class="container">
        <h2 id="business-trust-title" class="visually-hidden">TutorServices की जानकारी</h2>
        <div class="business-trust-grid">
          <div><i class="fa-solid fa-user-shield" aria-hidden="true"></i><span><strong>संस्थापक<span class="visually-hidden">:</span></strong> Meenakshi Sharma</span></div>
          <a href="tel:+917011090796"><i class="fa-solid fa-phone" aria-hidden="true"></i><span><strong>कॉल या WhatsApp<span class="visually-hidden">:</span></strong> +91 7011090796</span></a>
          <a href="mailto:tutorservices.in@gmail.com"><i class="fa-solid fa-envelope" aria-hidden="true"></i><span><strong>ईमेल<span class="visually-hidden">:</span></strong> tutorservices.in@gmail.com</span></a>
          <div><i class="fa-solid fa-location-dot" aria-hidden="true"></i><span><strong>सेवा क्षेत्र<span class="visually-hidden">:</span></strong> दिल्ली NCR, और पूरे भारत में ऑनलाइन</span></div>
        </div>
        <p class="business-trust-note"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> हर अनुरोध के लिए ट्यूटर की योग्यता, विषय, पढ़ाने का तरीका और उपलब्धता नियमित क्लास तय होने से पहले देखी जाती है।</p>
      </div>
    </section>
    <!-- /Business trust signals -->
'''

def card(icon, h, p, cols='col-md-6 col-lg-4'):
    return f'        <div class="{cols}"><article class="location-card h-100"><i class="fa-solid {icon}"></i><h3>{h}</h3><p>{p}</p></article></div>'

def step(n, h, p):
    return f'        <div class="col-md-6 col-lg-3"><article class="step-card h-100"><span>{n}</span><h3>{h}</h3><p>{p}</p></article></div>'

def faq_block(pid, faqs):
    out = []
    for i, (q, a) in enumerate(faqs):
        cid = f'{pid}Faq{i+1}'
        out.append(f'        <div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button{"" if i == 0 else " collapsed"}" type="button" data-bs-toggle="collapse" data-bs-target="#{cid}" aria-expanded="{"true" if i == 0 else "false"}" aria-controls="{cid}">{e(q)}</button></h3><div id="{cid}" class="accordion-collapse collapse{" show" if i == 0 else ""}" data-bs-parent="#{pid}Faq"><div class="accordion-body">{a}</div></div></div>')
    return '\n'.join(out)

def related(links):
    return '\n'.join(f'        <a class="topic-cluster-link" href="{h}"><span>{t}</span><small>{s}</small></a>' for h, t, s in links)

def build(p):
    url = BASE + '/' + p['slug']
    assert 30 <= len(p['title']) <= 65, (p['slug'], len(p['title']))
    assert 120 <= len(p['desc']) <= 158, (p['slug'], len(p['desc']))
    img = p['img']
    crumbs = [('Home', BASE + '/')] + p['crumbs'] + [(p['crumb'], url)]
    graph = [org, {
        '@type': 'WebPage', '@id': url + '#webpage', 'url': url, 'name': p['h1'], 'description': p['desc'],
        'inLanguage': 'hi-IN', 'about': {'@id': url + '#service'}, 'breadcrumb': {'@id': url + '#breadcrumb'}, 'hasPart': {'@id': url + '#faq'},
        'primaryImageOfPage': {'@type': 'ImageObject', 'url': f"{BASE}/assets/images/{img['file']}.jpg"},
        'datePublished': DATE, 'dateModified': DATE,
    }, {
        '@type': 'BreadcrumbList', '@id': url + '#breadcrumb',
        'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(crumbs)],
    }, dict(p['service'], **{'@type': 'Service', '@id': url + '#service', 'provider': {'@id': BASE + '/#business'},
        'areaServed': [{'@type': 'City', 'name': c} for c in ['New Delhi', 'Noida', 'Greater Noida', 'Gurugram', 'Ghaziabad', 'Faridabad']]}),
    {
        '@type': 'Person', '@id': BASE + '/#founder', 'name': 'Meenakshi Sharma', 'jobTitle': 'Founder', 'worksFor': {'@id': BASE + '/#business'}, 'url': BASE + '/about',
    }, {
        '@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': 'hi-IN',
        'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': plain(a)}} for q, a in p['faqs']],
    }]
    ld = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, indent=2)
    t, d = e(p['title']), e(p['desc'])
    meta = f'''<title>{t}</title>
  <meta name="description" content="{d}">
  <meta name="author" content="TutorServices Editorial Team">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="{url}">
  <meta property="og:title" content="{t}">
  <meta property="og:description" content="{d}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="{url}">
  <meta property="og:site_name" content="TutorServices">
  <meta property="og:locale" content="hi_IN">
  <meta property="og:image" content="{BASE}/assets/images/{img['file']}.jpg">
  <meta property="og:image:alt" content="{e(img['alt'])}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{t}">
  <meta name="twitter:description" content="{d}">
  <meta name="twitter:image" content="{BASE}/assets/images/{img['file']}.jpg">
  <meta name="twitter:image:alt" content="{e(img['alt'])}">
  '''
    pid = p['pid']
    crumb_html = ''.join(f'<li class="breadcrumb-item"><a href="{u.replace(BASE, "") or "/"}">{n}</a></li>' for n, u in crumbs[:-1])
    main = f'''<main>
    <section class="page-hero"><div class="container">
      <span class="section-kicker">{p['kicker']}</span>
      <h1>{p['h1']}</h1>
      <p>{p['hero']}</p>
      <div class="d-flex flex-wrap gap-3">{p['hero_btns']}</div>
    </div></section>

    <nav class="container" aria-label="Breadcrumb"><ol class="breadcrumb">{crumb_html}<li class="breadcrumb-item active" aria-current="page">{p['crumb']}</li></ol></nav>

    <section class="ai-answer-section section-padding" aria-labelledby="{pid}-answer"><div class="container">
      <div class="ai-summary-box"><span class="section-kicker">त्वरित उत्तर</span><h2 id="{pid}-answer">{p['qa_q']}</h2><p>{p['qa']}</p><p class="ai-summary-line"><strong>{p['sum_label']}</strong> {p['sum']}</p></div>
      <div class="ai-guide-grid"><section aria-labelledby="{pid}-key-points"><h2 id="{pid}-key-points">ध्यान देने वाली बातें</h2><ul class="ai-takeaways">{''.join(f'<li>{x}</li>' for x in p['keys'])}</ul></section><section aria-labelledby="{pid}-steps-short"><h2 id="{pid}-steps-short">छोटे कदम</h2><ol class="ai-steps">{''.join(f'<li>{x}</li>' for x in p['short_steps'])}</ol></section></div>
    </div></section>

{TRUST}
{p['body']}

    <section class="section-padding bg-cream" id="faq" aria-labelledby="{pid}-faq"><div class="container">
      <div class="section-title"><span class="section-kicker">अक्सर पूछे जाने वाले सवाल</span><h2 id="{pid}-faq">{p['faq_h']}</h2></div>
      <div class="accordion" id="{pid}Faq">
{faq_block(pid, p['faqs'])}
      </div>
    </div></section>

    <section class="cta-band"><div class="container"><div><span class="section-kicker">{p['cta_k']}</span><h2>{p['cta_h']}</h2><p>{p['cta_p']}</p></div>{p['cta_btn']}</div></section>

    <section class="topic-cluster-section" aria-labelledby="{pid}-related"><div class="container">
      <div class="topic-cluster-heading"><span class="section-kicker">संबंधित पेज</span><h2 id="{pid}-related">{p['rel_h']}</h2><p>{p['rel_p']}</p></div>
      <div class="topic-cluster-links">
{related(p['related'])}
      </div>
    </div></section>
  '''
    out = head_start + meta + head_mid + '<script type="application/ld+json">\n' + ld + '\n  </script>' + after_ld + main + tail
    os.makedirs(os.path.dirname(ROOT + p['slug'] + '.html'), exist_ok=True)
    open(ROOT + p['slug'] + '.html', 'w', encoding='utf-8').write(out)
    print('wrote', p['slug'], len(p['title']), len(p['desc']), len(plain(p['qa']).split()))

PIC = lambda img: f'''<picture><source srcset="/assets/images/{img['file']}.webp" type="image/webp"><img class="img-fluid rounded-4 shadow" src="/assets/images/{img['file']}.webp" alt="{e(img['alt'])}" width="{img['w']}" height="{img['h']}" loading="lazy" decoding="async"></picture>'''

# ---------------- parents ----------------
P_IMG = dict(file='parent-student-tutor-study-plan', w=900, h=600, alt='माता-पिता, विद्यार्थी और ट्यूटर साथ बैठकर पढ़ाई की योजना बनाते हुए')
parents = dict(
    slug='hindi/home-tutor-delhi-ncr', pid='hin',
    title='दिल्ली NCR में होम ट्यूटर और घर पर ट्यूशन | TutorServices',
    desc='दिल्ली, नोएडा, गुरुग्राम, गाजियाबाद और फरीदाबाद में नर्सरी से कक्षा 12 तक होम ट्यूटर या ऑनलाइन ट्यूशन पाएँ। डेमो क्लास हमेशा मुफ़्त है।',
    h1='दिल्ली NCR में होम ट्यूटर: घर पर ट्यूशन कैसे पाएँ',
    kicker='हिंदी में जानकारी', crumbs=[('Home Tuition', BASE + '/home-tuition')], crumb='हिंदी: होम ट्यूटर',
    img=P_IMG,
    hero='TutorServices दिल्ली, नोएडा, ग्रेटर नोएडा, गुरुग्राम, गाजियाबाद और फरीदाबाद में परिवारों को होम ट्यूटर से जोड़ता है, और पूरे भारत में ऑनलाइन ट्यूशन की व्यवस्था करता है। बच्चे की कक्षा, बोर्ड, विषय, इलाका और समय बताइए, फिर सुझाए गए ट्यूटर के साथ मुफ़्त डेमो क्लास लेकर फ़ैसला कीजिए।',
    hero_btns='<a class="btn btn-brand btn-lg" href="/student-registration"><i class="fa-solid fa-user-check me-2"></i>ट्यूटर का अनुरोध करें</a><a class="btn btn-outline-brand btn-lg" href="tel:+917011090796"><i class="fa-solid fa-phone me-2"></i>कॉल करें</a>',
    qa_q='दिल्ली NCR में होम ट्यूटर कैसे मिलेगा?',
    qa='TutorServices के अनुरोध फ़ॉर्म में, या कॉल और WhatsApp (+91 7011090796) पर, बच्चे की कक्षा, बोर्ड, विषय, इलाका और पढ़ाई का समय बताइए। टीम आपकी ज़रूरत के हिसाब से उपयुक्त ट्यूटर ढूँढ़ती है। नियमित क्लास तय करने से पहले डेमो क्लास हमेशा मुफ़्त होती है, और फ़ीस पहले ही आपसे बात करके तय की जाती है।',
    sum_label='संक्षेप में:', sum='नर्सरी से कक्षा 12 तक, CBSE, ICSE और स्टेट बोर्ड, घर पर या ऑनलाइन। ट्यूटर कितनी जल्दी मिलेगा, यह विषय, इलाके और समय पर निर्भर करता है।',
    keys=['अनुरोध भेजने का कोई शुल्क नहीं है।', 'डेमो क्लास हमेशा मुफ़्त है।', 'महिला ट्यूटर का अनुरोध भी किया जा सकता है।'],
    short_steps=['फ़ॉर्म भरें या कॉल करें।', 'कक्षा, बोर्ड, विषय और इलाका बताएँ।', 'सुझाए गए ट्यूटर से बात करें।', 'मुफ़्त डेमो के बाद नियमित क्लास तय करें।'],
    service={'name': 'दिल्ली NCR में होम ट्यूटर और ऑनलाइन ट्यूशन', 'serviceType': 'Home and online tutor matching', 'inLanguage': 'hi-IN',
             'description': 'नर्सरी से कक्षा 12 तक के विद्यार्थियों के लिए कक्षा, बोर्ड, विषय, इलाके और समय के अनुसार होम या ऑनलाइन ट्यूटर से मिलान।'},
    faq_h='होम ट्यूशन के बारे में सवाल',
    faqs=[
        ('क्या डेमो क्लास के पैसे लगते हैं?', 'नहीं। TutorServices के ज़रिए तय की गई डेमो क्लास हमेशा मुफ़्त होती है। फ़ीस सिर्फ़ नियमित क्लास के लिए लगती है, जो पहले से आपसे बात करके तय होती है।'),
        ('क्या महिला ट्यूटर मिल सकती हैं?', 'हाँ, आप अनुरोध में महिला ट्यूटर लिख सकते हैं। कक्षा, विषय, इलाके और समय के अनुसार उपलब्धता देखकर मिलान किया जाता है। ज़्यादा जानकारी <a href="/female-home-tutor">महिला होम ट्यूटर</a> वाले पेज पर है।'),
        ('होम ट्यूटर की फ़ीस कितनी होती है?', 'कोई एक तय फ़ीस नहीं है। फ़ीस कक्षा, विषय, बोर्ड, घर या ऑनलाइन पढ़ाई, सत्र की लंबाई और हफ़्ते की क्लास की संख्या पर निर्भर करती है, और नियमित क्लास से पहले आपसे बात करके तय होती है।'),
        ('किन इलाकों में होम ट्यूशन मिलती है?', 'दिल्ली, नोएडा, ग्रेटर नोएडा, गुरुग्राम, गाजियाबाद और फरीदाबाद में, ट्यूटर की उपलब्धता के अनुसार। ऑनलाइन ट्यूशन पूरे भारत में उपलब्ध है। सभी इलाकों की सूची <a href="/cities">लोकेशन</a> पेज पर है।'),
        ('किन कक्षाओं के लिए ट्यूटर मिलते हैं?', 'नर्सरी, LKG और UKG से लेकर कक्षा 12 तक, CBSE, ICSE और स्टेट बोर्ड के लिए। JEE, NEET और CUET की बुनियादी तैयारी, स्पोकन इंग्लिश और कंप्यूटर कोर्स के लिए भी अनुरोध कर सकते हैं।'),
        ('क्या अनुरोध भेजने का कोई शुल्क है?', 'नहीं। अनुरोध फ़ॉर्म भरने, कॉल करने या WhatsApp करने का कोई शुल्क नहीं है।'),
        ('क्या TutorServices अच्छे नंबरों की गारंटी देता है?', 'नहीं। TutorServices परिवारों को उपयुक्त ट्यूटर से जोड़ता है। नतीजे बच्चे की नियमित पढ़ाई, अभ्यास और ट्यूटर के साथ मिलकर की गई मेहनत पर निर्भर करते हैं।'),
    ],
    cta_k='ट्यूटर का अनुरोध', cta_h='अपनी ज़रूरत बताइए', cta_p='कक्षा, बोर्ड, विषय, इलाका और समय भेजिए। डेमो क्लास हमेशा मुफ़्त है।',
    cta_btn='<a class="btn btn-brand btn-lg" href="/student-registration">ट्यूटर का अनुरोध करें</a>',
    rel_h='अंग्रेज़ी में और जानकारी', rel_p='ये पेज अंग्रेज़ी में हैं और हर विषय पर विस्तार से बताते हैं।',
    related=[
        ('/home-tuition', 'Home tuition', 'घर पर एक-से-एक ट्यूशन कैसे होती है।'),
        ('/online-tuition', 'Online tuition', 'पूरे भारत में लाइव ऑनलाइन क्लास।'),
        ('/female-home-tutor', 'Female home tutor', 'महिला ट्यूटर का अनुरोध कैसे करें।'),
        ('/cities', 'All locations', 'दिल्ली NCR के सभी इलाकों के पेज।'),
        ('/home-tuition-fees', 'Home tuition fees', 'फ़ीस किन बातों पर निर्भर करती है।'),
        ('/how-we-verify-tutors', 'How tutors are checked', 'ट्यूटर सुझाने से पहले क्या देखा जाता है।'),
        ('/demo-class-for-tuition-tutor-fit-guide', 'Demo class guide', 'डेमो क्लास में क्या देखें।'),
        ('/hindi/become-a-home-tutor-delhi-ncr', 'होम ट्यूटर बनें', 'ट्यूटर के लिए हिंदी में जानकारी।'),
    ],
)
parents['body'] = f'''    <section class="section-padding" aria-labelledby="hin-classes"><div class="container">
      <div class="section-title"><span class="section-kicker">कक्षाएँ, बोर्ड और विषय</span><h2 id="hin-classes">किन कक्षाओं और विषयों के लिए ट्यूटर मिलते हैं</h2><p>नर्सरी से कक्षा 12 तक, स्कूल के सभी मुख्य विषयों के लिए अनुरोध किया जा सकता है।</p></div>
      <div class="row g-4">
{card('fa-child-reaching', '<a href="/classes/class-1-to-5-tuition">नर्सरी से कक्षा 5</a>', 'पढ़ना, लिखना, गिनती और रोज़ के होमवर्क में मदद। छोटे बच्चों के लिए छोटे और नियमित सत्र अच्छे रहते हैं।')}
{card('fa-book-open', '<a href="/classes/class-6-to-8-tuition">कक्षा 6 से 8</a>', 'गणित और विज्ञान की नींव मज़बूत करना, अंग्रेज़ी और हिंदी लेखन, और स्कूल टेस्ट की तैयारी।')}
{card('fa-pen-to-square', '<a href="/classes/class-10-tuition">कक्षा 9 और 10</a>', 'बोर्ड परीक्षा की तैयारी, पिछले वर्षों के प्रश्नपत्रों का अभ्यास और कमज़ोर अध्यायों पर अलग से ध्यान।')}
{card('fa-user-graduate', '<a href="/classes/class-12-tuition">कक्षा 11 और 12</a>', 'साइंस, कॉमर्स और ह्यूमैनिटीज़ के विषय, जैसे फ़िज़िक्स, केमिस्ट्री, गणित, अकाउंटेंसी और इकोनॉमिक्स।')}
{card('fa-school', '<a href="/boards">बोर्ड</a>', 'CBSE, ICSE और स्टेट बोर्ड। IGCSE, IB और NIOS के लिए ट्यूटर उपलब्धता के अनुसार।')}
{card('fa-graduation-cap', '<a href="/competitive-exams">प्रतियोगी परीक्षाएँ और कोर्स</a>', 'JEE, NEET और CUET की बुनियादी तैयारी, ओलंपियाड, स्पोकन इंग्लिश और कंप्यूटर कोर्स।')}
      </div>
    </div></section>

    <section class="section-padding bg-cream" aria-labelledby="hin-where"><div class="container"><div class="row align-items-center g-5">
      <div class="col-lg-7"><span class="section-kicker">इलाके</span><h2 id="hin-where">होम ट्यूशन कहाँ मिलती है</h2>
        <p>घर पर ट्यूशन <a href="/cities/delhi">दिल्ली</a>, <a href="/cities/noida">नोएडा</a>, <a href="/home-tuition-in-greater-noida-guide">ग्रेटर नोएडा</a>, <a href="/cities/gurugram">गुरुग्राम</a>, <a href="/cities/ghaziabad">गाजियाबाद</a> और <a href="/cities/faridabad">फरीदाबाद</a> में उपलब्ध है। मिलान इस पर निर्भर करता है कि आपके इलाके के पास उस कक्षा और विषय के लिए कोई उपयुक्त ट्यूटर उस समय पर आ सकता है या नहीं।</p>
        <p>अपने इलाके का अलग पेज देखने के लिए <a href="/cities">सभी लोकेशन</a> खोलिए। अगर पास में कोई ट्यूटर नहीं मिलता, तो <a href="/online-tuition">ऑनलाइन ट्यूशन</a> एक अच्छा विकल्प है, क्योंकि उसमें ट्यूटर का आपके पास रहना ज़रूरी नहीं होता।</p>
      </div>
      <div class="col-lg-5">{PIC(P_IMG)}</div>
    </div></div></section>

    <section class="section-padding" aria-labelledby="hin-mode"><div class="container">
      <div class="section-title"><span class="section-kicker">घर पर या ऑनलाइन</span><h2 id="hin-mode">आपके बच्चे के लिए कौन-सा तरीका ठीक है</h2></div>
      <div class="row g-4">
        <div class="col-md-6"><article class="course-card h-100"><h3>घर पर ट्यूशन</h3><p>ट्यूटर आपके घर आकर पढ़ाते हैं। यह छोटे बच्चों और उन विद्यार्थियों के लिए अच्छा है जिन्हें आमने-सामने बैठकर समझना आसान लगता है। आपके घर की दूरी और ट्यूटर के आने-जाने का समय मिलान पर असर डालता है।</p></article></div>
        <div class="col-md-6"><article class="course-card h-100"><h3>ऑनलाइन ट्यूशन</h3><p>लाइव वीडियो क्लास, पूरे भारत में। इलाका मायने नहीं रखता, इसलिए विकल्प ज़्यादा मिलते हैं। इसके लिए स्थिर इंटरनेट, लैपटॉप या टैबलेट और घर में एक शांत कोना चाहिए।</p></article></div>
      </div>
    </div></section>

    <section class="section-padding bg-cream" aria-labelledby="hin-how"><div class="container">
      <div class="section-title"><span class="section-kicker">अनुरोध कैसे करें</span><h2 id="hin-how">ट्यूटर पाने के चार कदम</h2></div>
      <div class="row g-4">
{step('01', 'अपनी ज़रूरत लिखें', '<a href="/student-registration">स्टूडेंट रजिस्ट्रेशन फ़ॉर्म</a> में कक्षा, बोर्ड, विषय, इलाका और समय भरें। फ़ॉर्म अंग्रेज़ी में है; चाहें तो यही बातें सीधे कॉल या WhatsApp पर भी बता सकते हैं।')}
{step('02', 'खास बातें बताएँ', 'महिला ट्यूटर, किसी कमज़ोर अध्याय पर ध्यान या तय समय जैसी कोई भी ज़रूरत फ़ॉर्म के Additional Requirement बॉक्स में लिखें।')}
{step('03', 'ट्यूटर से बात करें', 'सुझाए गए ट्यूटर से उनकी पढ़ाई, अनुभव और पढ़ाने के तरीके के बारे में पूछें, और बच्चे की मुश्किलें साफ़ बताएँ।')}
{step('04', 'मुफ़्त डेमो, फिर फ़ैसला', 'डेमो क्लास हमेशा मुफ़्त है। डेमो के बाद समय, फ़ीस और छूटी क्लास के नियम तय करके नियमित क्लास शुरू करें।')}
      </div>
    </div></section>

    <section class="section-padding" aria-labelledby="hin-fees"><div class="container"><div class="row g-5">
      <div class="col-lg-6"><span class="section-kicker">फ़ीस</span><h2 id="hin-fees">फ़ीस कैसे तय होती है</h2><p>TutorServices कोई तय फ़ीस सूची नहीं छापता, क्योंकि फ़ीस कक्षा, विषय, बोर्ड, घर या ऑनलाइन पढ़ाई, सत्र की लंबाई और हफ़्ते में क्लास की संख्या पर निर्भर करती है। नियमित क्लास शुरू होने से पहले फ़ीस, भुगतान का समय और छूटी क्लास के नियम लिखित में तय कर लें, जैसे WhatsApp पर। ज़्यादा जानकारी <a href="/home-tuition-fees">home tuition fees</a> पेज पर है।</p></div>
      <div class="col-lg-6"><span class="section-kicker">ट्यूटर की जाँच</span><h2 id="hin-checks">सुझाने से पहले क्या देखा जाता है</h2><p>ट्यूटर की दी गई जानकारी, जैसे योग्यता, अनुभव, विषय, बोर्ड और उपलब्धता, आपकी ज़रूरत से मिलाकर देखी जाती है। यह पुलिस वेरिफ़िकेशन नहीं है, इसलिए पहली क्लास से पहले ट्यूटर से मिलें, उनकी पहचान की जानकारी अपने पास रखें और छोटे बच्चों की क्लास के समय घर पर कोई बड़ा मौजूद रहे। पूरी प्रक्रिया <a href="/how-we-verify-tutors">how tutors are checked</a> पेज पर है।</p></div>
    </div></div></section>
'''

# ---------------- tutors ----------------
T_IMG = dict(file='professional-home-tutor-registration', w=700, h=438, alt='होम ट्यूटर रजिस्ट्रेशन के लिए अपनी प्रोफ़ाइल तैयार करता हुआ शिक्षक')
tutors = dict(
    slug='hindi/become-a-home-tutor-delhi-ncr', pid='hit',
    title='दिल्ली NCR में होम ट्यूटर बनें: रजिस्ट्रेशन | TutorServices',
    desc='दिल्ली NCR में घर पर या ऑनलाइन ट्यूशन पढ़ाना चाहते हैं? जानिए TutorServices पर ट्यूटर रजिस्ट्रेशन कैसे करें, क्या जानकारी चाहिए और मिलान कैसे होता है।',
    h1='दिल्ली NCR में होम ट्यूटर कैसे बनें',
    kicker='ट्यूटर के लिए हिंदी में जानकारी', crumbs=[('Tutor Registration', BASE + '/tutor-registration')], crumb='हिंदी: होम ट्यूटर बनें',
    img=T_IMG,
    hero='अगर आप दिल्ली, नोएडा, गुरुग्राम, गाजियाबाद या फरीदाबाद में विद्यार्थियों के घर जाकर या ऑनलाइन पढ़ाना चाहते हैं, तो TutorServices पर अपनी प्रोफ़ाइल जमा कर सकते हैं। यहाँ बताया गया है कि रजिस्ट्रेशन कैसे होता है, क्या जानकारी चाहिए और परिवारों से मिलान कैसे होता है।',
    hero_btns='<a class="btn btn-brand btn-lg" href="/tutor-registration"><i class="fa-solid fa-chalkboard-user me-2"></i>ट्यूटर रजिस्ट्रेशन</a><a class="btn btn-outline-brand btn-lg" href="/tutor-code-of-conduct"><i class="fa-solid fa-scale-balanced me-2"></i>ट्यूटर के नियम</a>',
    qa_q='TutorServices पर ट्यूटर के रूप में रजिस्टर कैसे करें?',
    qa='ट्यूटर रजिस्ट्रेशन फ़ॉर्म में अपनी सही जानकारी भरें: योग्यता, अनुभव, विषय, बोर्ड, कक्षाएँ, घर या ऑनलाइन, इलाका, पसंदीदा फ़ीस और उपलब्ध समय, और अपना रिज़्यूमे अपलोड करें। प्रोफ़ाइल की समीक्षा होती है, और जब किसी परिवार की ज़रूरत आपके विषय, इलाके और समय से मेल खाती है, तब आपसे संपर्क किया जाता है।',
    sum_label='ध्यान रहे:', sum='रजिस्ट्रेशन कोई नौकरी या पक्की आमदनी नहीं है। यह परिवारों की असली ज़रूरतों से मिलान का मौका है।',
    keys=['कई लोग इसे “होम ट्यूटर जॉब” कहकर खोजते हैं, पर यह नौकरी नहीं है।', 'सिर्फ़ वही विषय और कक्षाएँ चुनें जो आप भरोसे से पढ़ा सकें।', 'अपना मोबाइल नंबर चालू रखें।'],
    short_steps=['फ़ॉर्म में सही जानकारी भरें।', 'रिज़्यूमे अपलोड करें।', 'प्रोफ़ाइल की समीक्षा होती है।', 'मेल खाती ज़रूरत पर संपर्क होता है।'],
    service={'name': 'दिल्ली NCR में ट्यूटर रजिस्ट्रेशन', 'serviceType': 'Tutor registration and matching with student enquiries', 'inLanguage': 'hi-IN',
             'description': 'घर पर या ऑनलाइन पढ़ाने वाले ट्यूटर अपनी प्रोफ़ाइल जमा करते हैं, जिसे विषय, कक्षा, बोर्ड, इलाके और समय के अनुसार परिवारों की ज़रूरतों से मिलाया जाता है।'},
    faq_h='ट्यूटर रजिस्ट्रेशन के बारे में सवाल',
    faqs=[
        ('क्या रजिस्ट्रेशन से नौकरी या पक्के स्टूडेंट मिलते हैं?', 'नहीं। रजिस्ट्रेशन या प्रोफ़ाइल की मंज़ूरी से स्टूडेंट, आमदनी या नौकरी की गारंटी नहीं मिलती। संपर्क तभी होता है जब किसी परिवार की ज़रूरत आपके विषय, कक्षा, बोर्ड, इलाके, समय और फ़ीस से मेल खाती है।'),
        ('क्या बिना अनुभव के रजिस्टर कर सकते हैं?', 'हाँ, आप सही जानकारी के साथ प्रोफ़ाइल जमा कर सकते हैं। मिलान ज़रूरत और आपकी कुल उपयुक्तता पर निर्भर करता है, इसलिए अपने विषय की मज़बूती और जो भी असली अनुभव हो, वह साफ़ लिखें।'),
        ('फ़ॉर्म में फ़ीस कैसे लिखें?', 'प्रति घंटा, मासिक या प्रति कोर्स में से तरीका चुनें और एक वास्तविक रकम लिखें। अंतिम फ़ीस कक्षा, आने-जाने, सत्र की लंबाई और हफ़्ते की क्लास पर निर्भर करती है, और पढ़ाना शुरू करने से पहले परिवार के साथ तय होती है।'),
        ('प्रोफ़ाइल की मंज़ूरी में कितना समय लगता है?', 'कोई तय समय नहीं है। यह प्रोफ़ाइल की पूरी जानकारी, दस्तावेज़ों की स्पष्टता और उस समय की ज़रूरतों पर निर्भर करता है। अपना नंबर चालू रखें और पूछे जाने पर सही जानकारी दें।'),
        ('क्या घर और ऑनलाइन दोनों तरह से पढ़ा सकते हैं?', 'हाँ, फ़ॉर्म में वही तरीका और इलाका चुनें जिसे आप भरोसे से निभा सकें। घर की ट्यूशन के लिए आने-जाने की सही दूरी और ऑनलाइन के लिए स्थिर इंटरनेट ज़रूरी है।'),
        ('क्या हर ट्यूटर का पुलिस वेरिफ़िकेशन होता है?', 'नहीं, हर ट्यूटर के लिए पुलिस या पते की जाँच का दावा नहीं किया जाता। ज़रूरत के अनुसार अतिरिक्त दस्तावेज़ माँगे जा सकते हैं। पूरी जानकारी <a href="/how-we-verify-tutors">how tutors are checked</a> पेज पर है।'),
    ],
    cta_k='ट्यूटर रजिस्ट्रेशन', cta_h='अपनी प्रोफ़ाइल जमा करें', cta_p='सही विषय, कक्षाएँ, इलाका और समय भरें, और अपना रिज़्यूमे अपलोड करें।',
    cta_btn='<a class="btn btn-brand btn-lg" href="/tutor-registration">ट्यूटर रजिस्ट्रेशन</a>',
    rel_h='अंग्रेज़ी में और जानकारी', rel_p='ये पेज अंग्रेज़ी में हैं और ट्यूटर के लिए विस्तार से बताते हैं।',
    related=[
        ('/tutor-registration', 'Tutor registration', 'प्रोफ़ाइल जमा करने का फ़ॉर्म।'),
        ('/tutor-code-of-conduct', 'Tutor code of conduct', 'TutorServices के ज़रिए पढ़ाने के नियम।'),
        ('/how-we-verify-tutors', 'How tutors are checked', 'प्रोफ़ाइल में क्या देखा जाता है।'),
        ('/frequently-asked-questions', 'FAQ', 'ट्यूटर और परिवारों के आम सवाल।'),
        ('/online-tuition', 'Online tuition', 'ऑनलाइन क्लास कैसे होती है।'),
        ('/hindi/home-tutor-delhi-ncr', 'होम ट्यूटर पाएँ', 'परिवारों के लिए हिंदी में जानकारी।'),
    ],
)
fields = [
    ('fa-id-card', 'संपर्क जानकारी', 'पूरा नाम, मोबाइल नंबर और ईमेल। नंबर वही दें जिस पर आप सच में उपलब्ध रहते हैं।'),
    ('fa-graduation-cap', 'योग्यता और अनुभव', 'अपनी असली शैक्षिक योग्यता और पढ़ाने का अनुभव। अनुभव बढ़ा-चढ़ाकर न लिखें।'),
    ('fa-book-open', 'विषय, बोर्ड और कक्षाएँ', '“सभी विषय” जैसे बड़े दावों से बेहतर है कि आप ठीक-ठीक विषय, बोर्ड और कक्षाएँ लिखें।'),
    ('fa-location-dot', 'तरीका और इलाका', 'घर पर, ऑनलाइन या दोनों, और वे इलाके जहाँ आप समय पर पहुँच सकते हैं।'),
    ('fa-indian-rupee-sign', 'फ़ीस का तरीका', 'प्रति घंटा, मासिक या प्रति कोर्स, और एक वास्तविक पसंदीदा फ़ीस।'),
    ('fa-file-lines', 'समय और रिज़्यूमे', 'जिन दिनों और घंटों में आप पढ़ा सकते हैं, और एक ताज़ा रिज़्यूमे।'),
]
tutors['body'] = f'''    <section class="section-padding" aria-labelledby="hit-who"><div class="container"><div class="row align-items-center g-5">
      <div class="col-lg-7"><span class="section-kicker">कौन रजिस्टर कर सकता है</span><h2 id="hit-who">योग्यता और अनुभव</h2>
        <p>हर विषय के लिए एक तय डिग्री नहीं माँगी जाती। विषय और कक्षा के अनुसार आपकी योग्यता, विषय पर पकड़ और साफ़ समझाने की क्षमता देखी जाती है।</p>
        <p>कम अनुभव वाले ट्यूटर भी सही जानकारी के साथ प्रोफ़ाइल जमा कर सकते हैं। अपने विषय की मज़बूती, और ट्यूशन, मेंटरिंग या पढ़ाने का जो भी असली अनुभव हो, उसे साफ़ लिखें। सिर्फ़ वही कक्षाएँ और विषय चुनें जो आप भरोसे से पढ़ा सकें, क्योंकि गलत मिलान से परिवार और ट्यूटर दोनों का समय जाता है।</p>
      </div>
      <div class="col-lg-5">{PIC(T_IMG)}</div>
    </div></div></section>

    <section class="section-padding bg-cream" aria-labelledby="hit-fields"><div class="container">
      <div class="section-title"><span class="section-kicker">फ़ॉर्म</span><h2 id="hit-fields">रजिस्ट्रेशन फ़ॉर्म में क्या जानकारी चाहिए</h2><p><a href="/tutor-registration">ट्यूटर रजिस्ट्रेशन फ़ॉर्म</a> अंग्रेज़ी में है। ये हैं वे बातें जो उसमें पूछी जाती हैं।</p></div>
      <div class="row g-4">
{chr(10).join(card(*f) for f in fields)}
      </div>
    </div></section>

    <section class="section-padding" aria-labelledby="hit-mode"><div class="container">
      <div class="section-title"><span class="section-kicker">घर पर या ऑनलाइन</span><h2 id="hit-mode">पढ़ाने का तरीका कैसे चुनें</h2></div>
      <div class="row g-4">
        <div class="col-md-6"><article class="course-card h-100"><h3>घर जाकर पढ़ाना</h3><p>आने-जाने की ऐसी दूरी चुनें जिसे आप हर हफ़्ते निभा सकें, और समय की पाबंदी रखें। देर से पहुँचना या बार-बार क्लास रद्द करना परिवार का भरोसा कम करता है।</p></article></div>
        <div class="col-md-6"><article class="course-card h-100"><h3>ऑनलाइन पढ़ाना</h3><p>स्थिर इंटरनेट, लैपटॉप या टैबलेट, साफ़ आवाज़ वाला माइक और डिजिटल व्हाइटबोर्ड जैसे टूल चलाने की समझ ज़रूरी है। इसमें पूरे भारत के विद्यार्थियों से मिलान हो सकता है।</p></article></div>
      </div>
    </div></section>

    <section class="section-padding bg-cream" aria-labelledby="hit-demo"><div class="container"><div class="row g-5">
      <div class="col-lg-6"><span class="section-kicker">डेमो क्लास</span><h2 id="hit-demo">डेमो या पहली बातचीत की तैयारी</h2><p>डेमो से पहले कक्षा, बोर्ड, विषय और जिस अध्याय में मदद चाहिए, उसे देख लें। एक छोटा स्पष्टीकरण, विद्यार्थी का स्तर समझने के लिए एक सवाल और एक अभ्यास उदाहरण तैयार रखें। TutorServices के ज़रिए तय की गई डेमो क्लास परिवार के लिए मुफ़्त होती है, इसलिए पहले सिर्फ़ समय और अवधि तय कर लें। अंक या नतीजे की गारंटी का वादा न करें।</p></div>
      <div class="col-lg-6"><span class="section-kicker">ज़िम्मेदारी</span><h2 id="hit-conduct">परिवार की जानकारी और व्यवहार</h2><p>परिवार की संपर्क और पढ़ाई से जुड़ी जानकारी सिर्फ़ उसी ट्यूशन के लिए इस्तेमाल करें, और उसे कहीं साझा न करें। नाबालिग विद्यार्थियों को पढ़ाते समय माता-पिता को शामिल रखें। अगर कोई अनुरोध गलत या असुरक्षित लगे, तो TutorServices को बताएँ। पूरे नियम <a href="/tutor-code-of-conduct">tutor code of conduct</a> में हैं।</p></div>
    </div></div></section>
'''

for p in (parents, tutors):
    build(p)
