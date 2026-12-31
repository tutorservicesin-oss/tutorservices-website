const fs = require('fs');
const path = require('path');

const root = __dirname;
const blogFile = path.join(root, 'blog.html');
const startMarker = '          <!-- Comprehensive Guide Directory: generated -->';
const endMarker = '          <!-- /Comprehensive Guide Directory: generated -->';

const groups = [
  {
    title: 'Choosing and working with a tutor',
    description: 'How to compare tutors, what to ask, fees, demo classes and reviewing progress.',
    routes: [
      'questions-parents-should-ask-before-hiring-tutor', 'demo-class-for-tuition-tutor-fit-guide', 'home-tuition-fees', 'how-parents-track-tuition-progress', 'how-to-know-child-needs-extra-academic-support', 'home-tuition-for-weak-students', 'maths-tutor-class-6-to-8-parent-guide', 'private-tutor-for-better-study-habits', 'regular-tuition-assessments-improve-learning'
    ]
  },
  {
    title: 'Home, online and group tuition',
    description: 'Compare tuition formats and set up online classes properly.',
    routes: [
      'online-tuition-vs-home-tuition', 'home-tuition-vs-offline-coaching-parent-guide',
      'one-to-one-vs-group-tuition', 'academic-coaching-vs-tuition-parent-guide', 'online-tuition-setup-checklist', 'flexible-tuition-timings-for-students', 'after-school-home-tuition-support-students', 'homework-support-tuition-study-discipline', 'online-tuition-for-shy-students'
    ]
  },
  {
    title: 'Study skills, boards and exams',
    description: 'Timetables, revision, NCERT study and board exam preparation.',
    routes: [
      'study-timetable-maker', 'board-percentage-calculator', 'study-timetable-for-school-students', 'revision-planning-for-students-before-exams', 'ncert-study-plan-for-cbse-students',
      'class-10-board-exam-preparation', 'cbse-vs-icse-tuition',
      'class-10-science-revision-private-tutor-plan', 'icse-english-preparation-school-students',
      'cbse-practical-exam-viva-preparation', 'cbse-sample-papers-previous-year-papers-guide', 'cbse-class-10-two-board-exams-2027',
      'board-exam-day-checklist-cbse-icse', 'board-exam-stress-parents-guide'
    ]
  },
  {
    title: 'Subjects and competitive exams',
    description: 'Subject-specific methods for maths, science, English and entrance foundations.',
    routes: [
      'maths-tuition-for-students-who-fear-numbers', 'how-to-choose-class-10-maths-tutor', 'physics-numericals-practice-class-11-students',
      'chemistry-formula-revision-board-students', 'biology-diagram-practice-class-10-12', 'english-grammar-mistakes-students-fix-early',
      'spoken-english-practice-routine-beginners', 'cuet-english-preparation-class-12-students', 'english-tuition-writing-skills-students', 'class-12-commerce-tuition-accounts-economics',
      'profit-and-loss-appropriation-account-class-12', 'cash-flow-statement-classification-class-12', 'economics-diagrams-labelling-class-11-12', 'class-12-accountancy-economics-revision-plan',
      'class-11-accountancy-journal-ledger-trial-balance', 'national-income-numericals-class-12', 'mean-median-mode-class-11-economics',
      'class-12-goodwill-valuation-methods', 'accounting-ratios-class-12-formulas', 'price-elasticity-of-demand-numericals',
      'sacrificing-gaining-ratio-class-12', 'forfeiture-and-reissue-of-shares-class-12', 'money-multiplier-credit-creation-class-12',
      'revaluation-account-class-12', 'issue-of-debentures-class-12', 'investment-multiplier-class-12',
      'comparative-common-size-statements-class-12', 'balance-of-payments-class-12', 'consumer-equilibrium-utility-analysis',
      'dissolution-realisation-account-class-12', 'interest-on-drawings-calculation-class-12', 'government-budget-deficits-class-12', 'depreciation-slm-wdv-class-11',
      'excess-deficient-demand-class-12', 'bank-reconciliation-statement-class-11', 'quadratic-equations-class-10'
    ]
  },
  {
    title: 'Home tuition by location',
    description: 'Local pages for Delhi NCR areas, with practical notes on travel and tutor availability.',
    routes: [
      'cities/delhi', 'cities/delhi/south-delhi-home-tuition', 'cities/delhi/dwarka-home-tuition', 'cities/delhi/rohini-home-tuition',
      'cities/delhi/connaught-place-home-tuition', 'cities/delhi/malviya-nagar-saket-home-tuition', 'cities/delhi/green-park-hauz-khas-home-tuition', 'cities/delhi/chhatarpur-mehrauli-home-tuition', 'cities/delhi/najafgarh-nangli-home-tuition', 'cities/delhi/jahangirpuri-adarsh-nagar-azadpur-home-tuition', 'cities/delhi/tilak-nagar-subhash-nagar-home-tuition', 'cities/delhi/kirti-nagar-moti-nagar-home-tuition', 'cities/delhi/jangpura-nizamuddin-lodhi-home-tuition', 'cities/delhi/sarojini-nagar-ina-kidwai-nagar-home-tuition', 'cities/delhi/pitampura-home-tuition',
      'cities/delhi/janakpuri-home-tuition', 'cities/delhi/laxmi-nagar-preet-vihar-home-tuition', 'cities/delhi/rajouri-garden-punjabi-bagh-home-tuition', 'cities/delhi/paschim-vihar-home-tuition', 'cities/delhi/model-town-mukherjee-nagar-home-tuition', 'cities/delhi/mayur-vihar-patparganj-home-tuition', 'cities/delhi/shahdara-dilshad-garden-home-tuition', 'cities/delhi/vasant-kunj-vasant-vihar-home-tuition', 'cities/delhi/greater-kailash-lajpat-nagar-home-tuition', 'cities/delhi/sarita-vihar-jasola-okhla-home-tuition', 'cities/delhi/karol-bagh-rajinder-nagar-home-tuition', 'cities/noida', 'cities/noida/central-noida-home-tuition', 'cities/noida/noida-expressway-home-tuition', 'cities/noida/noida-extension-home-tuition', 'home-tuition-in-greater-noida-guide', 'cities/gurugram', 'cities/gurugram/golf-course-road-home-tuition', 'cities/gurugram/dwarka-expressway-home-tuition', 'cities/gurugram/dlf-city-mg-road-home-tuition', 'cities/gurugram/old-gurugram-palam-vihar-home-tuition',
      'cities/faridabad', 'cities/faridabad/nit-old-faridabad-home-tuition', 'cities/faridabad/greater-faridabad-home-tuition', 'cities/ghaziabad', 'cities/ghaziabad/indirapuram-home-tuition', 'cities/ghaziabad/raj-nagar-kavi-nagar-home-tuition', 'cities/ghaziabad/raj-nagar-extension-home-tuition'
    ]
  }
];

function pageHeading(route) {
  const file = path.join(root, `${route}.html`);
  if (!fs.existsSync(file)) throw new Error(`Missing guide page: ${route}.html`);
  const html = fs.readFileSync(file, 'utf8');
  return html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim() || route.replace(/-/g, ' ');
}

const cards = groups.map((group) => {
  const links = group.routes.map((route) => `                    <li><a href="/${route}">${pageHeading(route)}</a></li>`).join('\n');
  return `            <div class="col-lg-6">
              <article class="feature-card h-100">
                <h3>${group.title}</h3>
                <p>${group.description}</p>
                <ul class="mb-0">
${links}
                </ul>
              </article>
            </div>`;
}).join('\n');

const section = `${startMarker}
          <section class="section-padding" aria-labelledby="complete-guide-directory">
            <div class="container">
              <div class="text-center mb-5">
                <span class="section-kicker">Complete Learning Library</span>
                <h2 id="complete-guide-directory">Browse all tuition and study guides</h2>
                <p class="mx-auto" style="max-width: 760px;">Explore practical resources by learning format, class, board, subject and service area. Each guide answers one distinct parent or student question.</p>
              </div>
              <div class="row g-4">
${cards}
              </div>
            </div>
          </section>
${endMarker}`;

let blog = fs.readFileSync(blogFile, 'utf8');
const existing = new RegExp(`${startMarker}[\\s\\S]*?${endMarker}`);
if (existing.test(blog)) blog = blog.replace(existing, section);
else blog = blog.replace('    <!-- Search-friendly topic cluster -->', `${section}\n\n    <!-- Search-friendly topic cluster -->`);
fs.writeFileSync(blogFile, blog, 'utf8');
console.log(`Added ${groups.reduce((total, group) => total + group.routes.length, 0)} guide links to blog.html.`);
