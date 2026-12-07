// Cyber Response: Twitter, July 2020. Card-by-card case walkthrough.
// Facts cite public sources (S1 NYDFS, S2 Twitter, S3 DOJ). Interpretation is labeled "Analysis".
// Illustrations and recreations are labeled and never show real people's accounts.

const SOURCES = {
  S1: { who: 'New York State Department of Financial Services', date: 'October 14, 2020', title: 'Twitter Investigation Report',
        url: 'https://www.dfs.ny.gov/reports-and-publications/other-reports/Twitter_Report' },
  S2: { who: 'Twitter', date: 'July 30, 2020', title: 'An Update on Our Security Incident',
        url: 'https://blog.x.com/en/company/an-update-on-our-security-incident' },
  S3: { who: 'U.S. Attorney’s Office, Northern District of California', date: 'June 23, 2023', title: 'U.K. Citizen Sentenced to Five Years for Cybercrime Offenses',
        url: 'https://www.justice.gov/usao-ndca/pr/uk-citizen-sentenced-five-years-cybercrime-offenses' },
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
function chip(id) {
  const b = el('button', 'src', id);
  b.type = 'button';
  b.setAttribute('aria-label', 'Source ' + id + ': ' + SOURCES[id].title);
  b.addEventListener('click', () => openSheet(id));
  return b;
}
function fact(text, ids = [], kind = 'Record') {
  const li = el('li', kind === 'Analysis' ? 'fact analysis' : 'fact');
  li.append(el('span', 'kind', kind), el('span', 'ftext', text + ' '));
  ids.forEach(id => li.append(chip(id)));
  return li;
}
function label(text) { return el('p', 'illus', text); }

// ---------- Source sheet ----------
const sheet = $('#sheet');
function openSheet(id) {
  const s = SOURCES[id];
  $('#sheetTitle').textContent = 'Source ' + id;
  $('#sheetBody').textContent = `${s.who} (${s.date}). ${s.title}.`;
  $('#sheetLink').href = s.url;
  sheet.hidden = false;
  $('#sheetClose').focus();
}
function closeSheet() { sheet.hidden = true; }
$('#sheetClose').addEventListener('click', closeSheet);
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });


// ---------- Choice helpers ----------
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
function countUp(node, to, prefix = '', suffix = '') {
  if (reduceMotion) { node.textContent = prefix + to.toLocaleString() + suffix; return; }
  const t0 = performance.now(), dur = 900;
  const tick = t => {
    const k = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
    node.textContent = prefix + v.toLocaleString() + suffix;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- Steps ----------
const STEPS = [
  {
    nav: 'The call', when: 'July 14, 2020 · afternoon', title: 'The call',
    lede: 'You work at Twitter. Your phone rings.',
    build(box, st, ready) {
      const phone = el('div', 'phone');
      phone.innerHTML = '<div class="ph-top">Incoming call</div><div class="ph-avatar" aria-hidden="true">IT</div>' +
        '<div class="ph-name">IT Help Desk</div><div class="ph-sub">Internal</div>' +
        '<p class="ph-quote">“We’re seeing a problem with your VPN. Can you log in at a link we send you?”</p>';
      box.append(label('Illustration based on the NYDFS account'), phone);
      box.append(el('h3', 'ask', 'What do you do?'));
      box.append(choiceGroup(['Follow their steps. They know my name and team.', 'Hang up and call the help desk number from the company directory.'], st, ready));
    },
    check: st => st.answer === 1,
    verdict: { good: 'Good call. A callback on a number you already trust breaks the trick.', bad: 'That’s how the callers got in. They used personal details to sound legitimate.' },
    facts: [
      ['Callers phoned several Twitter employees, claiming to be the Help Desk in Twitter’s IT department.', ['S1']],
      ['Their story was a reported VPN problem. Staff had recently moved to remote work, where VPN problems were common.', ['S1']],
      ['Some employees reported the calls. At least one believed them.', ['S1']],
    ],
    term: ['Vishing', 'Voice phishing: a phone call that tricks someone into giving up access.'],
  },
  {
    nav: 'Fake page', when: 'July 14–15, 2020', title: 'Spot the fake login page',
    lede: 'The caller sends a link. One of these pages is fake.',
    build(box, st, ready) {
      box.append(label('Illustration. The sources don’t show the real pages or addresses.'));
      const grid = el('div', 'browsers');
      [['A', 'https://vpn.company.example/login'], ['B', 'https://vpn-company-helpdesk.example/login']].forEach(([id, url], i) => {
        const b = el('button', 'browser');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(st.answer === i));
        b.setAttribute('aria-label', `Page ${id}, address ${url}`);
        b.disabled = !!st.revealed;
        b.innerHTML = `<span class="br-bar"><span class="br-lock" aria-hidden="true">🔒</span><span class="br-url">${url}</span></span>` +
          `<span class="br-body"><span class="br-logo" aria-hidden="true">◆</span><span class="br-h">Sign in to VPN</span>` +
          `<span class="br-field">Username</span><span class="br-field">Password</span><span class="br-btn">Sign in</span></span>` +
          `<span class="br-tag">Page ${id}</span>`;
        b.addEventListener('click', () => {
          grid.querySelectorAll('.browser').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          st.answer = i; ready();
        });
        grid.append(b);
      });
      box.append(grid);
      box.append(el('p', 'hint', 'Tap the page you think is fake.'));
    },
    check: st => st.answer === 1,
    verdict: { good: 'Right. Page B lives on a different address.', bad: 'Look at the address bar. Page B isn’t on the company’s own address.' },
    after(box) {
      const cards = box.querySelectorAll('.browser');
      if (cards[0]) {
        cards[0].classList.add('clue-real');
        const u0 = cards[0].querySelector('.br-url');
        if (u0) u0.innerHTML = 'https://vpn.<span class="dom-real">company.example</span>/login';
        const b0 = cards[0].querySelector('.br-body');
        if (b0 && !b0.querySelector('.br-clue')) {
          const t0 = el('span', 'br-clue real', 'Real company domain ✓');
          b0.append(t0);
        }
      }
      if (cards[1]) {
        cards[1].classList.add('clue-fake');
        const u1 = cards[1].querySelector('.br-url');
        if (u1) u1.innerHTML = 'https://<span class="dom-fake">vpn-company-helpdesk.example</span>/login';
        const b1 = cards[1].querySelector('.br-body');
        if (b1 && !b1.querySelector('.br-clue')) {
          const t1 = el('span', 'br-clue fake', 'Look-alike domain ✕');
          b1.append(t1);
        }
      }
    },
    facts: [
      ['Employees were sent to a phishing site that looked identical to Twitter’s real VPN login page.', ['S1']],
      ['As employees typed their passwords, the attackers entered the same details on the real site at the same moment.', ['S1']],
      ['The real login sent an MFA prompt to the employee, and some employees approved it.', ['S1']],
      ['NYDFS says a hardware security key would have stopped this attack.', ['S1']],
    ],
    analysis: 'A security key checks which website is asking before it answers, so a look-alike page gets nothing it can reuse.',
    term: ['MFA', 'Multi-factor authentication: a second check beyond the password, like a phone prompt or a physical security key.'],
  },
  {
    nav: 'Access', when: 'July 15, 2020', title: 'How many people held the keys?',
    lede: 'The first stolen account couldn’t take over user accounts. The attackers went looking for someone who could.',
    build(box, st, ready) {
      box.append(el('h3', 'ask', 'Guess: how many Twitter employees could use the internal account tools?'));
      box.append(choiceGroup(['~10', '~100', '1,000+'], st, ready, 'choice pill'));
    },
    check: st => st.answer === 2,
    verdict: { good: 'Yes. Over 1,000 employees still had access.', bad: 'Higher. Over 1,000 employees still had access.' },
    reveal(box) {
      const dots = el('div', 'dots');
      dots.setAttribute('role', 'img');
      dots.setAttribute('aria-label', 'A grid of 1,000 dots, one per employee with access to the internal tools');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 1000; i++) { const d = el('i'); if (!reduceMotion) d.style.animationDelay = (i % 40) * 8 + Math.floor(i / 40) * 12 + 'ms'; frag.append(d); }
      dots.append(frag);
      box.append(dots, el('p', 'caption', 'Each dot is one employee. The attackers only needed one of them.'));
    },
    facts: [
      ['The attackers used the first account to browse internal sites and learn how to reach other tools.', ['S1']],
      ['On July 15 they targeted employees with access to the internal account tools. Over 1,000 employees had that access.', ['S1']],
      ['NYDFS recommends least-privilege access and a second employee’s approval for high-risk actions.', ['S1']],
    ],
    term: ['Least privilege', 'Give each person only the access their job needs, and review it regularly.'],
  },
  {
    nav: 'Takeover', when: 'July 15, 2020 · about 2:16–6:05 p.m. EDT', title: 'The takeover',
    lede: 'Trusted accounts start posting a bitcoin scam. Sort what happened by which security property it broke.',
    build(box, st, ready) {
      const items = ['Scam posts appeared under trusted names', 'Private messages were read', 'Real accounts couldn’t post during the fix'];
      st.answer = st.answer || [null, null, null];
      const props = [['C', 'Confidentiality'], ['I', 'Integrity'], ['A', 'Availability']];
      const legend = el('p', 'legend');
      legend.innerHTML = '<b>C</b> Confidentiality: who can see it · <b>I</b> Integrity: can you trust it · <b>A</b> Availability: can you use it';
      box.append(legend);
      const list = el('div', 'sorter');
      items.forEach((text, i) => {
        const row = el('div', 'sort-row');
        row.append(el('span', 'sort-text', text));
        const seg = el('div', 'seg');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', text);
        props.forEach(([k, name]) => {
          const b = el('button', 'seg-btn', k);
          b.type = 'button';
          b.setAttribute('aria-label', name);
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
      box.append(list);
    },
    check: st => st.answer.join('') === 'ICA',
    verdict: { good: 'All three right.', bad: 'Not quite. Fake posts are integrity, read messages are confidentiality, blocked accounts are availability.' },
    after(box, st) {
      const want = ['I', 'C', 'A'];
      box.querySelectorAll('.sort-row').forEach((r, i) => r.classList.add(st.answer[i] === want[i] ? 'ok' : 'no'));
    },
    reveal(box) {
      const stats = el('div', 'stats');
      [[130, 'accounts targeted'], [45, 'used to post'], [36, 'DM inboxes accessed'], [7, 'account data downloaded']].forEach(([n, t]) => {
        const s = el('div', 'stat'); const num = el('span', 'stat-n', '0'); s.append(num, el('span', 'stat-t', t)); stats.append(s); countUp(num, n);
      });
      box.append(stats);
      const money = el('p', 'money'); const m = el('b', '', '$0'); money.append('About ', m, ' in bitcoin stolen '); money.append(chip('S1'));
      countUp(m, 118000, '$'); box.append(money);
      const post = el('div', 'post');
      post.innerHTML = '<div class="post-head"><span class="post-av" aria-hidden="true"></span><span><b>Verified account</b> <span class="post-check" aria-hidden="true">✓</span><br><small>@trusted_account</small></span></div>' +
        '<p>Giving back to the community! Send bitcoin to the address below and I’ll send back double. 30 minutes only.</p>';
      box.append(label('Recreation of the scam style. Not a real account or post.'), post);
    },
    facts: [
      ['Twitter reported 130 accounts targeted: 45 used to post, 36 DM inboxes accessed, 7 accounts’ data downloaded.', ['S2']],
      ['The posts ran from crypto companies to high-profile accounts between about 2:16 and 6:05 p.m.', ['S1']],
    ],
    caution: 'The counts overlap, so don’t add them. NYDFS calls the 130 “compromised”; Twitter says “targeted.”',
    term: ['CIA triad', 'The three things security protects: confidentiality, integrity and availability.'],
  },
  {
    nav: 'Response', when: 'July 15, 2020 · evening', title: 'Your call: stop the posting?',
    lede: 'You’re the incident lead. The scam is still spreading from verified accounts. How hard do you clamp down?',
    build(box, st, ready) {
      if (st.answer === undefined) st.answer = 50;
      const wrap = el('div', 'slider');
      const lab = el('label', 'slider-label', 'Posting restrictions on verified accounts');
      lab.htmlFor = 'clamp';
      const input = el('input');
      Object.assign(input, { type: 'range', id: 'clamp', min: 0, max: 100, step: 1, value: st.answer });
      input.disabled = !!st.revealed;
      const ends = el('div', 'slider-ends');
      ends.append(el('span', '', 'Leave posting on'), el('span', '', 'Block all verified'));
      const meters = el('div', 'meters');
      const m1 = meter('Scam keeps spreading', 'warn'), m2 = meter('Legit warnings blocked', 'cost');
      meters.append(m1.node, m2.node);
      const update = () => {
        const v = Number(input.value); st.answer = v;
        m1.set(100 - v); m2.set(v);
        input.setAttribute('aria-valuetext', v < 34 ? 'Light restrictions' : v < 67 ? 'Partial restrictions' : 'Heavy restrictions');
      };
      input.addEventListener('input', () => { update(); ready(); });
      update();
      wrap.append(lab, input, ends);
      box.append(wrap, meters, label('Meters are illustrative, not measured.'));
      if (!st.revealed) ready(); // any position is a valid call
    },
    check: () => true,
    tradeoff: true,
    verdictFor(st) {
      const v = st.answer;
      if (v >= 67) return 'Close to Twitter’s call. It stopped the scam’s biggest megaphones, but legitimate warnings went silent too.';
      if (v >= 34) return 'A middle path: fewer scam posts, fewer blocked warnings. Whether a safe partial restriction was possible isn’t established in the sources.';
      return 'Light touch: public-safety accounts keep posting, but more scam posts go out while you hunt for the access.';
    },
    reveal(box) {
      const tl = el('ol', 'timeline');
      [['5:45 p.m.', 'Twitter says it’s aware of a security incident'], ['6:18 p.m.', 'Many verified accounts can’t tweet. Accounts with a recent password change are locked'], ['Meanwhile', 'The National Weather Service can’t tweet a tornado advisory']].forEach(([t, d]) => {
        const li = el('li'); li.append(el('b', '', t), el('span', '', d)); tl.append(li);
      });
      box.append(tl);
    },
    facts: [
      ['Twitter restricted many verified accounts at 6:18 p.m. and locked accounts with a recent password change.', ['S1']],
      ['During the restriction, the National Weather Service could not tweet a tornado advisory.', ['S1']],
    ],
    term: ['Containment', 'Actions that stop an incident spreading, even when they disrupt normal service.'],
  },
  {
    nav: 'Recovery', when: 'July 15, 2020 · 8:41 p.m. EDT', title: 'Is it really over?',
    lede: 'Most accounts can post again. Which checks would actually prove the attackers are out? Pick all that apply.',
    build(box, st, ready) {
      const opts = ['Accounts can post again', 'An old stolen session is rejected', 'No new scam posts for 10 minutes', 'A sign-in without a security key fails', 'An authorized worker can still reset a test account'];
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
      box.append(list);
    },
    check: st => [...st.answer].sort().join() === '1,3,4',
    verdictFor(st) {
      const ans = [...st.answer].sort();
      if (ans.join() === '1,3,4') return 'Spot on. Old access fails, no-key logins fail, and real support work still works.';
      if (ans.includes(1) && ans.includes(3) && !ans.includes(4) && !ans.includes(0) && !ans.includes(2)) {
        return 'Almost—you proved the attacker is locked out (DENY / DENY), but missed the ALLOW check proving staff can still help real customers.';
      }
      if (ans.includes(0) || ans.includes(2)) {
        return 'Careful—posting again or a quiet 10 minutes only shows the site is back up, not that stolen staff sessions are actually cut off.';
      }
      return 'Close. You need all three: old stolen session rejected, sign-in without a security key rejected, and an authorized test reset succeeding.';
    },
    after(box, st) {
      const right = [1, 3, 4];
      box.querySelectorAll('.check').forEach((b, i) => {
        const should = right.includes(i), picked = st.answer.includes(i);
        b.classList.add(should ? 'ok' : picked ? 'no' : 'dim');
        b.append(el('span', 'check-note', should ? 'Proves it' : 'Doesn’t prove it'));
      });
    },
    facts: [
      ['At 8:41 p.m. Twitter said most accounts could tweet again, though things might be inconsistent.', ['S1']],
      ['Twitter cut employee access to internal systems and had every employee change their password on a supervised video call.', ['S1']],
    ],
    analysis: 'Recovery means proving the old access is denied and authorized staff can still do their jobs.',
    term: ['Recovery check', 'A test that proves stolen access no longer works and normal work still does.'],
  },
];

const ROLES = {
  responder: ['Incident responder', 'You weighed the tradeoffs and asked for proof. Responders contain the damage, preserve evidence and confirm recovery.'],
  soc: ['SOC analyst', 'You read the impact clearly. SOC analysts watch for unusual activity and sort out what was hit.'],
  iam: ['Identity and access engineer', 'You spotted the access problem. IAM engineers roll out security keys and trim who can do what.'],
  helpdesk: ['Help desk and security awareness', 'This breach started with one phone call. Help desk and awareness teams are trained to catch calls like that, and it’s a common first job in security.'],
};

// ---------- State and rendering ----------
// Unified flow: 0 = Intro, 1 = Animated Briefing, 2..7 = Steps 1..6, 8 = Debrief
const stage = $('#stage'), nextBtn = $('#nextBtn'), backBtn = $('#backBtn'), explainerNavBtn = $('#explainerNavBtn');
const TOTAL = STEPS.length + 2; // briefing + 6 steps + result
let screen = 0;
const state = STEPS.map(() => ({}));

function setProgress() {
  const p = $('#progress');
  p.setAttribute('aria-valuemax', String(TOTAL));
  p.setAttribute('aria-valuenow', String(screen));
  $('#progressFill').style.width = (screen / TOTAL) * 100 + '%';
  $('#stepLabel').textContent =
    screen === 0 ? 'Case file' :
    screen === 1 ? 'Briefing' :
    screen <= STEPS.length + 1 ? `Step ${screen - 1} of ${STEPS.length}` :
    'Debrief';
  if (explainerNavBtn) {
    explainerNavBtn.hidden = screen === 1;
    explainerNavBtn.textContent = screen === 0 ? '▶ Briefing' : '↺ Briefing';
  }
}

function transition(fn) {
  if (reduceMotion) { fn(); return; }
  stage.classList.remove('glitch'); void stage.offsetWidth; fn(); stage.classList.add('glitch');
}

function render(focus = true) {
  stage.classList.toggle('wide-stage', screen === 1);
  transition(() => {
    stage.innerHTML = '';
    if (screen === 0) renderIntro();
    else if (screen === 1) renderBriefing();
    else if (screen <= STEPS.length + 1) renderStep(screen - 2);
    else renderResult();
  });
  setProgress();
  backBtn.hidden = screen === 0;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  if (focus) { const h = stage.querySelector('h1, h2'); if (h) h.focus({ preventScroll: true }); }
}

function renderIntro() {
  const c = el('section', 'card intro');
  const hero = el('div', 'intro-schematic');
  hero.innerHTML =
    '<div class="intro-schematic-head"><span>CASE BRIEF · CSEC 111</span><span class="live-pill">SOCIAL ENGINEERING → INTERNAL TOOLS</span></div>' +
    '<svg viewBox="0 0 640 138" width="100%" role="img" aria-label="Incident flow: fake IT phone call to 1,000+ staff with support tools to 130 targeted customer accounts">' +
      '<line x1="176" y1="68" x2="232" y2="68" stroke="#7fe3c6" stroke-width="1.8" stroke-dasharray="5 4"/>' +
      '<line x1="414" y1="68" x2="468" y2="68" stroke="#f2a093" stroke-width="1.8" stroke-dasharray="5 4"/>' +
      '<rect x="8" y="20" width="168" height="96" rx="10" fill="#122230" stroke="#7fe3c6" stroke-width="1.6"/>' +
      '<text x="92" y="47" text-anchor="middle" fill="#7fe3c6" font-size="10.5" font-weight="700" font-family="Consolas, monospace">01 · ENTRY</text>' +
      '<text x="92" y="72" text-anchor="middle" fill="#eaf3f3" font-size="15" font-weight="700" font-family="Segoe UI, system-ui, sans-serif">Fake IT Call</text>' +
      '<text x="92" y="94" text-anchor="middle" fill="#a9bec6" font-size="11.5" font-family="Segoe UI, system-ui, sans-serif">Spoofed VPN + MFA</text>' +
      '<rect x="234" y="20" width="180" height="96" rx="10" fill="#122230" stroke="#f0c674" stroke-width="1.6"/>' +
      '<text x="324" y="47" text-anchor="middle" fill="#f0c674" font-size="10.5" font-weight="700" font-family="Consolas, monospace">02 · REACH</text>' +
      '<text x="324" y="72" text-anchor="middle" fill="#eaf3f3" font-size="15" font-weight="700" font-family="Segoe UI, system-ui, sans-serif">1,000+ Staff Keys</text>' +
      '<text x="324" y="94" text-anchor="middle" fill="#a9bec6" font-size="11.5" font-family="Segoe UI, system-ui, sans-serif">Internal support tools</text>' +
      '<rect x="470" y="20" width="162" height="96" rx="10" fill="#122230" stroke="#f2a093" stroke-width="1.6"/>' +
      '<text x="551" y="47" text-anchor="middle" fill="#f2a093" font-size="10.5" font-weight="700" font-family="Consolas, monospace">03 · IMPACT</text>' +
      '<text x="551" y="72" text-anchor="middle" fill="#eaf3f3" font-size="15" font-weight="700" font-family="Segoe UI, system-ui, sans-serif">130 Accounts</text>' +
      '<text x="551" y="94" text-anchor="middle" fill="#a9bec6" font-size="11.5" font-family="Segoe UI, system-ui, sans-serif">~$118K scam + DMs</text>' +
    '</svg>';

  const h = el('h1', '', 'One phone call. 130 accounts.'); h.tabIndex = -1;
  const note = el('div', 'author-note');
  note.append(
    el('span', 'author-note-label', 'What stood out to me researching this'),
    el('p', '', 'Attackers didn’t have to crack a single user’s password. A convincing phone call and overly broad internal support access were enough to override normal account protections.')
  );
  c.append(hero, el('p', 'eyebrow', 'Twitter · July 14–15, 2020 · real incident'), h,
    el('p', 'lede', 'Start with a 3-minute plain-English animated briefing, then step into the incident and make the calls responders faced.'), note);
  const meta = el('ul', 'meta');
  ['3-min animated briefing', '6 responder decisions', 'Every fact links to its source'].forEach(t => meta.append(el('li', '', t)));
  c.append(meta);
  stage.append(c);
  nextBtn.textContent = 'Start the briefing'; nextBtn.disabled = false;
}

function renderBriefing() {
  const c = el('section', 'card briefing-card');
  const head = el('div', 'briefing-head');
  const left = el('div');
  left.append(el('p', 'eyebrow', 'Part 1 · Animated Briefing'));
  const h = el('h2', '', 'How the breach happened'); h.tabIndex = -1;
  left.append(h);
  head.append(left, el('p', 'briefing-sub', 'Press Play for the narrated overview, or continue whenever you’re ready.'));

  const wrap = el('div', 'inline-explainer-wrap');
  const frame = el('iframe', 'inline-explainer-frame');
  frame.title = 'Plain-English Animated Briefing';
  frame.allow = 'autoplay';
  if (window.__CYBER_EXPLAINER_SRCDOC__) frame.srcdoc = window.__CYBER_EXPLAINER_SRCDOC__;
  else frame.src = 'explainer/index.html';
  wrap.append(frame);

  c.append(head, wrap);
  stage.append(c);
  nextBtn.textContent = 'Start the interactive →'; nextBtn.disabled = false;
}

function renderStep(i) {
  const s = STEPS[i], st = state[i];
  const c = el('section', 'card');
  c.append(el('p', 'eyebrow', s.when));
  const h = el('h2', '', s.title); h.tabIndex = -1;
  c.append(h, el('p', 'lede', s.lede));
  const box = el('div', 'interact');
  c.append(box);
  const revealBox = el('div', 'reveal');
  c.append(revealBox);
  stage.append(c);

  const ready = (ok = true) => { if (!st.revealed) { nextBtn.disabled = !ok; } };
  s.build(box, st, ready);
  if (st.revealed) showReveal(i, box, revealBox, false);
  else { nextBtn.textContent = s.tradeoff ? 'Lock in my call' : 'Lock it in'; nextBtn.disabled = s.tradeoff ? false : !hasAnswer(i); }
}

function hasAnswer(i) {
  const a = state[i].answer;
  if (Array.isArray(a)) return i === 3 ? a.every(Boolean) : a.length > 0;
  return a !== undefined;
}

function showReveal(i, box, revealBox, animate = true) {
  const s = STEPS[i], st = state[i];
  if (st.correct === undefined) st.correct = s.check(st);
  box.querySelectorAll('button, input').forEach(x => { x.disabled = true; });
  if (s.after) s.after(box, st);
  revealBox.innerHTML = '';
  const v = el('div', 'verdict ' + (s.tradeoff ? 'neutral' : st.correct ? 'good' : 'bad'));
  v.append(el('strong', '', s.tradeoff ? 'Your call' : st.correct ? 'Nice' : 'Not quite'),
    el('span', '', s.verdictFor ? s.verdictFor(st) : st.correct ? s.verdict.good : s.verdict.bad));
  revealBox.append(v);
  if (s.reveal) s.reveal(revealBox);
  revealBox.append(el('h3', 'shows', 'What the record shows'));
  const ul = el('ul', 'facts');
  s.facts.forEach(([t, ids]) => ul.append(fact(t, ids)));
  if (s.analysis) ul.append(fact(s.analysis, [], 'Analysis'));
  revealBox.append(ul);
  if (s.caution) revealBox.append(el('p', 'caution', s.caution));
  const term = el('details', 'term');
  term.append(el('summary', '', 'Term: ' + s.term[0]), el('p', '', s.term[1]));
  revealBox.append(term);
  if (animate && !reduceMotion) revealBox.classList.add('rise');
  nextBtn.textContent = i === STEPS.length - 1 ? 'See your result' : 'Next step';
  nextBtn.disabled = false;
}

function renderResult() {
  const scoredSteps = STEPS.map((s, i) => ({ s, st: state[i] })).filter(x => !x.s.tradeoff);
  const score = scoredSteps.filter(x => x.st.correct).length;
  const totalScored = scoredSteps.length;
  const vSlider = state[4].answer !== undefined ? state[4].answer : 50;
  const stance = vSlider < 34 ? 'Light touch' : vSlider < 67 ? 'Balanced' : 'Strict lockdown';

  const c = el('section', 'card result');
  const h = el('h2', '', 'Case closed'); h.tabIndex = -1;
  c.append(el('p', 'eyebrow', 'Debrief'), h);

  const ok = state.map(s => !!s.correct);
  const tally = { responder: ok[5] * 1.5 + 0.25, soc: ok[3] + ok[2] * 0.5, iam: ok[1] + ok[2], helpdesk: ok[0] + ok[1] * 0.5 };
  const best = score <= 2 ? 'helpdesk' : Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0];

  const badge = el('div', 'badge-card');
  const metrics = el('div', 'badge-metrics');
  const mScore = el('div', 'badge-metric');
  mScore.append(el('span', '', 'Factual calls'), el('strong', '', `${score} / ${totalScored}`));
  const mStance = el('div', 'badge-metric');
  mStance.append(el('span', '', 'Containment stance'), el('strong', 'amber', stance));
  metrics.append(mScore, mStance);
  const role = el('div', 'badge-role');
  role.append(el('p', 'eyebrow', 'Your calls line up with'), el('h3', '', ROLES[best][0]), el('p', '', ROLES[best][1]));
  badge.append(metrics, role);
  c.append(badge);

  if (window.CRTrack) {
    const mark = (i, t) => (state[i].correct ? '✓ ' : '✗ ') + t;
    const v = vSlider;
    c.append(window.CRTrack.attach({
      activity: 'twitter', score, total: totalScored, role: ROLES[best][0],
      answers: [
        mark(0, ['Followed their steps', 'Hung up, called back'][state[0].answer] || ''),
        mark(1, ['Page A', 'Page B'][state[1].answer] || ''),
        mark(2, ['~10', '~100', '1,000+'][state[2].answer] || ''),
        mark(3, (state[3].answer || []).join('')),
        'Lockdown slider ' + v + ' (' + (v < 34 ? 'light' : v < 67 ? 'balanced' : 'strict') + ')',
        mark(5, (state[5].answer || []).slice().sort().map(i => ['Can post', 'Old session rejected', 'No posts 10 min', 'No-key sign-in fails', 'Test reset works'][i]).join(' + ')),
      ],
    }));
  }

  c.append(makeBonusVideoCard());

  c.append(el('h3', 'shows', 'What the record shows'));
  const chain = el('ol', 'chain');
  [['A phone call posing as IT', ['S1']], ['A fake VPN page captured passwords and MFA approvals', ['S1']], ['Employees with account-tool access were reached', ['S1']], ['130 accounts targeted; about $118,000 in bitcoin stolen', ['S2', 'S1']]]
    .forEach(([t, ids]) => { const li = el('li', '', t + ' '); ids.forEach(id => li.append(chip(id))); chain.append(li); });
  c.append(chain);
  const legal = el('p', 'small');
  legal.append('In 2023, U.K. citizen Joseph O’Connor was sentenced to five years for his role in this hack and other cybercrimes. ', chip('S3'));
  c.append(legal);

  const rec = el('div', 'panel amber');
  rec.append(el('span', 'kind', 'Analysis'), el('h3', '', 'Jacob’s recommendation'),
    el('p', '', 'Require hardware security keys for staff who use the account tools. Restore their access only after three checks pass: an old session is rejected, a sign-in without a key fails, and an authorized worker can still reset a test account.'),
    el('p', 'small', 'A course recommendation, not a description of what Twitter did.'));
  c.append(rec);

  const home = el('div', 'panel');
  home.append(el('h3', '', 'Use it yourself'),
    el('p', '', 'If someone calls or texts claiming to be support, hang up and contact them through a number or app you already trust. Where an important account offers a passkey or security key, turn it on.'));
  c.append(home);

  const src = el('div', 'sources');
  src.append(el('h3', '', 'Sources'));
  const ol = el('ol');
  Object.entries(SOURCES).forEach(([id, s]) => {
    const li = el('li'); li.append(el('b', '', id + ' '), `${s.who} (${s.date}). `, el('em', '', s.title + '. '));
    const a = el('a', '', 'Open ↗'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; li.append(a); ol.append(li);
  });
  src.append(ol);
  c.append(src);
  c.append(el('p', 'foot', 'An educational project by Jacob Smith · CSEC 111, College of Western Idaho. Illustrations are labeled. Not affiliated with Twitter or X.'));
  stage.append(c);
  nextBtn.textContent = 'Start over'; nextBtn.disabled = false;
}

if (explainerNavBtn) {
  explainerNavBtn.addEventListener('click', () => { screen = 1; render(); });
}

nextBtn.addEventListener('click', () => {
  if (screen === 0) { screen = 1; render(); return; }
  if (screen === 1) { screen = 2; render(); return; }
  if (screen > STEPS.length + 1) {
    if (window.CRTrack) window.CRTrack.flush();
    screen = 0;
    state.forEach((_, i) => { state[i] = {}; });
    render();
    return;
  }
  const i = screen - 2, st = state[i];
  if (!st.revealed) {
    st.revealed = true;
    showReveal(i, stage.querySelector('.interact'), stage.querySelector('.reveal'));
    const r = stage.querySelector('.reveal');
    if (r) r.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    return;
  }
  screen++; render();
});
backBtn.addEventListener('click', () => { if (screen > 0) { screen--; render(); } });

function meter(name, cls) {
  const node = el('div', 'meter ' + cls);
  const top = el('div', 'meter-top'); const val = el('b', '', '');
  top.append(el('span', '', name), val);
  const bar = el('div', 'meter-bar'); const fill = el('span'); bar.append(fill);
  node.append(top, bar);
  return { node, set(v) { fill.style.width = v + '%'; val.textContent = v < 34 ? 'Low' : v < 67 ? 'Medium' : 'High'; } };
}

render(false);
