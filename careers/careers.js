// Cyber Response: Try a Shift in Cybersecurity.
// Four everyday situations from entry-level and mid-level security jobs, for people with no tech background.
// All names and situations are made up. "How a pro thinks" notes describe common practice, not a specific source.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
function label(text) { return el('p', 'illus', text); }

function choiceGroup(options, st, onPick, cls = 'choice') {
  const wrap = el('div', 'choices');
  options.forEach((text, i) => {
    const b = el('button', cls, text);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(st.answer === i));
    b.disabled = !!st.revealed;
    b.addEventListener('click', () => {
      wrap.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      st.answer = i; onPick();
    });
    wrap.append(b);
  });
  return wrap;
}

const ROLES = [
  { key: 'helpdesk', name: 'Help desk / IT support', does: 'Helps people with computer problems, resets accounts safely and keeps good notes. One of the most common first jobs in tech.' },
  { key: 'analyst', name: 'Security analyst', does: 'Watches alerts, spots the ones that aren’t normal and looks into them. Often works in a security operations center (SOC).' },
  { key: 'iam', name: 'Access control (IAM)', does: 'Sets up accounts, decides who can open what and removes access when people leave.' },
  { key: 'responder', name: 'Incident responder', does: 'Leads the response when something goes wrong: stops the spread, figures out what happened and makes sure it’s fixed.' },
];

// ---------- Steps ----------
const STEPS = [
  {
    role: 0, when: '9:05 a.m.', title: 'A rushed phone call',
    lede: 'Your first job of the day: answering the help desk phone.',
    build(box, st, ready) {
      const phone = el('div', 'phone');
      phone.innerHTML = '<div class="ph-top">Incoming call</div><div class="ph-avatar" aria-hidden="true">D</div>' +
        '<div class="ph-name">“Dana, Accounting”</div><div class="ph-sub">Number not in the staff directory</div>' +
        '<p class="ph-quote">“I’m locked out and my boss needs this report in 10 minutes! Can you reset my password and just read me the new one?”</p>';
      box.append(label('Made-up example'), phone, el('h3', 'ask', 'What do you do?'));
      box.append(choiceGroup([
        'Reset it and read her the new password. She sounds stressed.',
        'Check it’s really Dana first, like calling her back at the number in the staff directory. Then reset it.',
        'Say you can’t help and hang up.',
      ], st, ready));
    },
    check: st => st.answer === 1,
    verdict: {
      good: 'Right. Check first, then help. Being rushed is a common trick.',
      bad: ['A real coworker and a scammer sound the same on the phone. Hurry-up pressure is a classic trick.', '', 'Security still has to help people. Check who it is, then fix the problem.'],
    },
    pro: [
      'Hurry and pressure are a signal to slow down, not speed up.',
      'Check identity with information you already have, not information the caller gives you.',
      'Then actually fix the problem. The job is helping people safely.',
    ],
    term: ['Social engineering', 'Tricking a person into giving up access, instead of hacking a computer.'],
  },
  {
    role: 1, when: '11:30 a.m.', title: 'Which alert matters?',
    lede: 'You’re on the security team now. Three alerts pop up. Mark each one.',
    build(box, st, ready) {
      const alerts = [
        ['Sign-in · 8:02 a.m.', 'Maria signed in from Boise, like she does every morning.'],
        ['Sign-in · 8:22 a.m.', 'Maria signed in from another country, 20 minutes after her Boise sign-in.'],
        ['Device · 9:40 a.m.', 'The printer on floor 2 is low on toner.'],
      ];
      const opts = [['look', 'Look now'], ['fine', 'Probably fine']];
      st.answer = st.answer || [null, null, null];
      const list = el('div', 'sorter');
      alerts.forEach(([meta, text], i) => {
        const row = el('div', 'sort-row alert-row');
        const t = el('span', 'sort-text');
        t.append(el('span', 'alert-meta', meta), text);
        row.append(t);
        const seg = el('div', 'seg wide');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', text);
        opts.forEach(([k, name]) => {
          const b = el('button', 'seg-btn', name);
          b.type = 'button';
          b.setAttribute('aria-pressed', String(st.answer[i] === k));
          b.disabled = !!st.revealed;
          b.addEventListener('click', () => {
            seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            st.answer[i] = k;
            if (st.answer.every(Boolean)) ready();
          });
          seg.append(b);
        });
        row.append(seg);
        list.append(row);
      });
      box.append(label('Made-up example'), list);
    },
    ready: st => Array.isArray(st.answer) && st.answer.every(Boolean),
    check: st => st.answer.join() === 'fine,look,fine',
    after(box, st) {
      const want = ['fine', 'look', 'fine'];
      box.querySelectorAll('.sort-row').forEach((r, i) => r.classList.add(st.answer[i] === want[i] ? 'ok' : 'no'));
    },
    verdict: {
      good: 'Exactly. Most alerts are normal. The skill is spotting the one that isn’t.',
      bad: 'Close. Only the second one needs a look. Nobody gets to another country in 20 minutes.',
    },
    pro: [
      'Compare it to what’s normal for that person.',
      'One person can’t be in two places 20 minutes apart, so someone else may have Maria’s password.',
      'Check before you panic: look at the sign-in details and ask Maria.',
    ],
    term: ['Alert triage', 'Sorting alerts so the ones that matter get looked at first.'],
  },
  {
    role: 2, when: '1:15 p.m.', title: 'Set up a new hire',
    lede: 'Sam starts in Marketing tomorrow. What should Sam get access to? Pick all that apply.',
    build(box, st, ready) {
      const opts = ['Company email', 'The Marketing team folder', 'Everyone’s payroll records', 'Admin control of every company computer', 'The company calendar'];
      st.answer = st.answer || [];
      const list = el('div', 'checks');
      opts.forEach((t, i) => {
        const b = el('button', 'check', t);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(st.answer.includes(i)));
        b.disabled = !!st.revealed;
        b.addEventListener('click', () => {
          const on = st.answer.includes(i);
          st.answer = on ? st.answer.filter(x => x !== i) : [...st.answer, i];
          b.setAttribute('aria-pressed', String(!on));
          ready(st.answer.length > 0);
        });
        list.append(b);
      });
      box.append(label('Made-up example'), list);
    },
    ready: st => Array.isArray(st.answer) && st.answer.length > 0,
    check: st => [...st.answer].sort().join() === '0,1,4',
    after(box, st) {
      const right = [0, 1, 4];
      box.querySelectorAll('.check').forEach((b, i) => {
        const should = right.includes(i), picked = st.answer.includes(i);
        b.classList.add(should ? 'ok' : picked ? 'no' : 'dim');
        b.append(el('span', 'check-note', should ? 'Sam needs this' : 'Not needed for the job'));
      });
    },
    verdict: {
      good: 'That’s it: what Sam needs for the job, nothing extra.',
      bad: 'Close. Sam needs email, the Marketing folder and the calendar. Payroll and admin control aren’t part of the job.',
    },
    pro: [
      'If Sam’s password ever gets stolen, the thief only gets what Sam could reach.',
      'Extra access piles up quietly over the years if nobody checks.',
      'Need more later? Ask, get it approved and write it down.',
    ],
    term: ['Least privilege', 'Giving each person only the access their job needs.'],
  },
  {
    role: 3, when: '3:50 p.m.', title: 'Five people clicked',
    lede: 'This fake email went to the whole company. Five coworkers clicked the link and typed in their password.',
    build(box, st, ready) {
      const mail = el('div', 'mail');
      mail.innerHTML = '<div class="mail-head"><b>From:</b> Delivery Notice &lt;notice@parcel-update.example&gt;<br><b>Subject:</b> Your package couldn’t be delivered</div>' +
        '<p>We tried to deliver your package. Sign in within 24 hours to reschedule or it will be returned.</p><span class="mail-btn">Sign in to reschedule</span>';
      box.append(label('Made-up example'), mail, el('p', 'counter', '5 people clicked and signed in'), el('h3', 'ask', 'What do you do first?'));
      box.append(choiceGroup([
        'Wait and see if anything bad happens.',
        'Reset those five passwords and block the email for everyone.',
        'Post the five people’s names so everyone learns a lesson.',
        'Delete it from your own inbox and move on.',
      ], st, ready));
    },
    check: st => st.answer === 1,
    verdict: {
      good: 'Right. Stop the damage first, then figure out what happened.',
      bad: ['Waiting gives whoever has those passwords more time.', '', 'Blaming people makes the next person afraid to report. Stop the damage first.', 'Everyone else still has it in their inbox. Stop the damage first.'],
    },
    pro: [
      'The order is: stop it from spreading, figure out what happened, fix it, learn from it.',
      'Write down what you did and when. The timeline matters later.',
      'People report problems faster when they won’t get in trouble for it.',
    ],
    term: ['Phishing', 'A fake message that tries to get you to click a link or type in a password.'],
  },
  {
    pick: true, when: '5:00 p.m. · end of shift', title: 'Which part did you like most?',
    lede: 'There’s no wrong answer. This one is about you.',
    build(box, st, ready) {
      box.append(choiceGroup([
        'Helping someone on the phone and fixing their problem',
        'Spotting the one alert that didn’t look right',
        'Deciding who gets access to what',
        'Taking charge when something went wrong',
      ], st, ready));
      box.append(el('p', 'pick-note', 'Your pick decides the role you see next.'));
    },
  },
];

// ---------- State and rendering ----------
const stage = $('#stage'), nextBtn = $('#nextBtn'), backBtn = $('#backBtn');
const SCORED = STEPS.filter(s => !s.pick).length;
const TOTAL = STEPS.length + 1;
let screen = 0;
let state = STEPS.map(() => ({}));

function setProgress() {
  $('#progress').setAttribute('aria-valuenow', String(screen));
  $('#progressFill').style.width = (screen / TOTAL) * 100 + '%';
  $('#stepLabel').textContent = screen === 0 ? 'Start' : screen <= STEPS.length ? `Step ${screen} of ${STEPS.length}` : 'Your result';
}

function transition(fn) {
  if (reduceMotion) { fn(); return; }
  stage.classList.remove('glitch'); void stage.offsetWidth; fn(); stage.classList.add('glitch');
}

function render(focus = true) {
  transition(() => {
    stage.innerHTML = '';
    if (screen === 0) renderIntro();
    else if (screen <= STEPS.length) renderStep(screen - 1);
    else renderResult();
  });
  setProgress();
  backBtn.hidden = screen === 0;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  if (focus) { const h = stage.querySelector('h1, h2'); if (h) h.focus({ preventScroll: true }); }
}

function renderIntro() {
  const c = el('section', 'card intro');
  const img = el('img', 'hero');
  Object.assign(img, { src: '../transmission.webp', width: 1400, height: 781, alt: 'A masked figure at a desk in front of glowing monitors. This character is fictional.' });
  const h = el('h1', '', 'Try a shift in cybersecurity'); h.tabIndex = -1;
  c.append(img, el('p', 'eyebrow', 'No experience needed'), h,
    el('p', 'lede', 'Cybersecurity is mostly people making good calls. Here are four situations these jobs handle on a normal day. Make the call, then see how a pro thinks about it.'));
  const meta = el('ul', 'meta');
  ['4 quick situations', 'About 3 minutes', 'No tech background needed'].forEach(t => meta.append(el('li', '', t)));
  c.append(meta);
  stage.append(c);
  nextBtn.textContent = 'Start my shift'; nextBtn.disabled = false;
}

function renderStep(i) {
  const s = STEPS[i], st = state[i];
  const c = el('section', 'card');
  if (!s.pick) {
    const badge = el('span', 'badge'); badge.append(el('span', 'dot'), ROLES[s.role].name);
    c.append(badge);
  }
  c.append(el('p', 'eyebrow', s.when));
  const h = el('h2', '', s.title); h.tabIndex = -1;
  c.append(h, el('p', 'lede', s.lede));
  const box = el('div', 'interact');
  const revealBox = el('div', 'reveal');
  c.append(box, revealBox);
  stage.append(c);

  const ready = (ok = true) => { if (!st.revealed) nextBtn.disabled = !ok; };
  s.build(box, st, ready);
  if (st.revealed) showReveal(i, box, revealBox, false);
  else {
    nextBtn.textContent = s.pick ? 'See my result' : 'Lock it in';
    nextBtn.disabled = !(s.ready ? s.ready(st) : st.answer !== undefined);
  }
}

function showReveal(i, box, revealBox, animate = true) {
  const s = STEPS[i], st = state[i];
  if (st.correct === undefined) st.correct = s.check(st);
  box.querySelectorAll('button').forEach(x => { x.disabled = true; });
  if (s.after) s.after(box, st);
  revealBox.innerHTML = '';
  const bad = Array.isArray(s.verdict.bad) ? (s.verdict.bad[st.answer] || s.verdict.bad[0]) : s.verdict.bad;
  const v = el('div', 'verdict ' + (st.correct ? 'good' : 'bad'));
  v.append(el('strong', '', st.correct ? 'Nice' : 'Not quite'), el('span', '', st.correct ? s.verdict.good : bad));
  revealBox.append(v, el('h3', 'shows', 'How a pro thinks'));
  const ul = el('ul', 'facts');
  s.pro.forEach(t => { const li = el('li', 'fact'); li.append(el('span', 'kind', 'Tip'), el('span', 'ftext', t)); ul.append(li); });
  revealBox.append(ul);
  const job = el('div', 'job');
  job.append(el('span', 'kind', 'This job'), el('p', '', ROLES[s.role].name + ': ' + ROLES[s.role].does));
  revealBox.append(job);
  const term = el('details', 'term');
  term.append(el('summary', '', 'Plain English: ' + s.term[0]), el('p', '', s.term[1]));
  revealBox.append(term);
  if (animate && !reduceMotion) revealBox.classList.add('rise');
  nextBtn.textContent = 'Next';
  nextBtn.disabled = false;
}

function renderResult() {
  const score = state.filter(s => s.correct).length;
  const pick = state[STEPS.length - 1].answer ?? 0;
  const role = ROLES[pick];
  const c = el('section', 'card result');
  const h = el('h2', '', 'Shift complete'); h.tabIndex = -1;
  c.append(el('p', 'eyebrow', 'Your result'), h);
  const ring = el('div', 'score');
  ring.style.setProperty('--pct', (score / SCORED) * 100);
  ring.append(el('b', '', `${score}/${SCORED}`), el('span', '', 'good calls'));
  c.append(ring);

  const r = el('div', 'role');
  r.append(el('p', 'eyebrow', 'A role you might like'), el('h3', '', role.name), el('p', '', role.does));
  c.append(r);

  if (window.CRTrack) {
    const mark = (i, t) => (state[i].correct ? '✓ ' : '✗ ') + t;
    c.append(window.CRTrack.attach({
      activity: 'careers', score, total: SCORED, role: role.name,
      answers: [
        mark(0, ['Reset and read it', 'Checked first', 'Hung up'][state[0].answer] || ''),
        mark(1, (state[1].answer || []).join(' / ')),
        mark(2, (state[2].answer || []).slice().sort().map(i => ['Email', 'Marketing folder', 'Payroll', 'Admin control', 'Calendar'][i]).join(' + ')),
        mark(3, ['Wait', 'Reset and block', 'Post names', 'Delete own copy'][state[3].answer] || ''),
        'Liked most: ' + role.name,
      ],
    }));
  }

  c.append(el('h3', 'shows', 'One common path'));
  const ladder = el('ol', 'ladder');
  [[0, 'Start here', 'Learn how computers, networks and people actually work.'],
    [1, 'Next', 'Watch for problems and look into the strange ones.'],
    [2, 'Alongside', 'Many people branch into access control along the way.'],
    [3, 'Later', 'Lead the response when something big goes wrong.']].forEach(([k, when, why]) => {
    const li = el('li', k === pick ? 'you' : '');
    const txt = el('span'); txt.append(el('strong', '', ROLES[k].name.split(' (')[0] + ' '), el('small', '', when + ' · ' + why));
    li.append(el('b', '', String(k + 1)), txt);
    ladder.append(li);
  });
  c.append(ladder);
  c.append(el('p', 'small', 'Not everyone follows this order. My own plan: start in IT support while I finish school, then build toward incident response. (Jacob)'));

  const home = el('div', 'panel');
  home.append(el('h3', '', 'Three habits anyone can use today'));
  const ul = el('ul', 'habits');
  ['Use a password manager so every account gets its own password.',
    'Turn on two-step sign-in (a code or app prompt) for your email and bank.',
    'If someone calls or texts asking for a password or code, hang up and contact them yourself using a number you already trust.']
    .forEach(t => ul.append(el('li', '', t)));
  home.append(ul);
  c.append(home);

  const more = el('div', 'panel');
  more.append(el('h3', '', 'Want a harder one?'),
    el('p', '', 'Step through a real case: the 2020 Twitter breach, where one phone call led to 130 hacked accounts.'));
  const a = el('a', 'more', 'Open the real case →'); a.href = '../';
  more.append(a);
  c.append(more);

  c.append(el('p', 'foot', 'An educational project by Jacob Smith · CWI 101 Pathways, College of Western Idaho. All names and situations are made up. The masked character is fictional.'));
  stage.append(c);
  nextBtn.textContent = 'Start over'; nextBtn.disabled = false;
}

nextBtn.addEventListener('click', () => {
  if (screen === 0) { screen = 1; render(); return; }
  if (screen > STEPS.length) { if (window.CRTrack) window.CRTrack.flush(); screen = 0; state = STEPS.map(() => ({})); render(); return; }
  const i = screen - 1, s = STEPS[i], st = state[i];
  if (!s.pick && !st.revealed) {
    st.revealed = true;
    showReveal(i, stage.querySelector('.interact'), stage.querySelector('.reveal'));
    const r = stage.querySelector('.reveal');
    if (r) r.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    return;
  }
  screen++; render();
});
backBtn.addEventListener('click', () => { if (screen > 0) { screen--; render(); } });

render(false);
