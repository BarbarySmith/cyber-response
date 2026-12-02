// Cyber Response: Twitter, July 2020 case walkthrough.
// Every "record" cites a public source (S1 NYDFS, S2 Twitter, S3 DOJ). "Analysis" marks interpretation.

const STEPS = [
  {
    nav: 'Call',
    when: 'July 14, 2020 · afternoon',
    title: 'The call',
    records: [
      ['Callers phoned several Twitter employees, claiming to be from the Help Desk in Twitter’s IT department.', 'S1'],
      ['Their cover story: they were responding to a reported problem with Twitter’s VPN. Staff had recently moved to remote work, where VPN problems were common.', 'S1'],
      ['Some employees reported the calls to an internal fraud team. At least one believed the callers.', 'S1'],
    ],
    term: ['Vishing', 'Voice phishing: a phone call that tricks someone into handing over access.'],
    ask: '“IT” calls about your VPN and sends you a login link. What do you do?',
    choices: [
      { text: 'Follow along. They know my name and team, so they must be IT.', ok: false,
        why: 'That is how the callers got in. NYDFS says they used personal details about employees to seem legitimate.', src: 'S1' },
      { text: 'Hang up and call the help desk number from the company directory.', ok: true,
        why: 'A callback through a number you already trust breaks the pretext. Some Twitter employees did report the calls.', src: 'S1' },
    ],
  },
  {
    nav: 'Fake page',
    when: 'July 14–15, 2020',
    title: 'The fake login page',
    records: [
      ['Employees were sent to a phishing site that looked identical to Twitter’s real VPN login page.', 'S1'],
      ['As each employee typed their username and password, the attackers entered the same details on the real site at the same moment.', 'S1'],
      ['That real login sent a multi-factor (MFA) prompt to the employee. Some employees approved it.', 'S1'],
    ],
    term: ['MFA', 'Multi-factor authentication: a second check beyond the password, such as a phone prompt or a physical security key.'],
    ask: 'These employees had MFA turned on. Why didn’t it stop the attack?',
    choices: [
      { text: 'MFA was broken or switched off.', ok: false,
        why: 'The MFA worked as designed. The attackers triggered a real prompt and the employee approved it.', src: 'S1' },
      { text: 'The employee approved a prompt the attackers triggered.', ok: true,
        why: 'Right. NYDFS says app-based MFA can be circumvented this way, and that a hardware security key would have stopped this attack.', src: 'S1' },
    ],
    analysis: 'A security key checks which website is asking before it answers, so a look-alike page gets nothing it can reuse.',
  },
  {
    nav: 'Access',
    when: 'July 15, 2020',
    title: 'Finding the right employee',
    records: [
      ['The first stolen account could not take over user accounts. The attackers used it to browse internal sites and learn how to reach other tools.', 'S1'],
      ['On July 15 they targeted employees who had access to Twitter’s internal account tools.', 'S1'],
      ['Over 1,000 Twitter employees still had access to those tools.', 'S1'],
    ],
    term: ['Least privilege', 'Give each person only the access their job needs, and review it regularly.'],
    ask: 'Which change would have shrunk the attackers’ options the most at this point?',
    choices: [
      { text: 'Fewer people with access to the account tools, plus a second approval for risky actions.', ok: true,
        why: 'This matches NYDFS’s recommendations: least-privilege access, regular reviews of who has it, and a second employee’s approval for high-risk actions.', src: 'S1' },
      { text: 'Longer, more complex passwords.', ok: false,
        why: 'The attackers captured passwords as employees typed them, so password length would not have helped here.', src: 'S1' },
    ],
  },
  {
    nav: 'Takeover',
    when: 'July 15, 2020 · about 2:00–6:05 p.m. EDT',
    title: 'The takeover',
    records: [
      ['Starting around 2:16 p.m., accounts posted a “double your bitcoin” scam: first cryptocurrency companies, then high-profile accounts such as Elon Musk, Bill Gates, Joe Biden and Apple.', 'S1'],
      ['Twitter reported 130 accounts targeted. Attackers posted from 45, accessed the direct-message inboxes of 36, and downloaded account data for 7.', 'S2'],
      ['The attackers stole about $118,000 worth of bitcoin.', 'S1'],
    ],
    caution: 'NYDFS calls the 130 accounts “compromised”; Twitter says “targeted.” The outcomes overlap, so they don’t add up to a total.',
    term: ['CIA triad', 'Confidentiality: who can see it. Integrity: can you trust it. Availability: can you use it.'],
    ask: 'Strangers read 36 people’s private messages. Which part of the CIA triad is that?',
    choices: [
      { text: 'Confidentiality', ok: true,
        why: 'Correct. Private data was exposed to people who should not see it. The fake posts were an integrity problem: messages appeared under names that never wrote them.' },
      { text: 'Integrity', ok: false,
        why: 'Integrity fits the fake posts. Reading private messages is about who can see data, which is confidentiality.' },
      { text: 'Availability', ok: false,
        why: 'Availability comes up next, when the response blocked legitimate accounts. Reading private messages is confidentiality.' },
    ],
  },
  {
    nav: 'Response',
    when: 'July 15, 2020 · evening',
    title: 'Your call: stop the posting?',
    records: [
      ['5:45 p.m.: Twitter said it was aware of a security incident and taking steps to fix it.', 'S1'],
      ['6:18 p.m.: Twitter confirmed many verified accounts could not tweet. Accounts with a password change in the last 30 days were locked.', 'S1'],
      ['During the restriction, the National Weather Service could not tweet a tornado advisory.', 'S1'],
    ],
    tradeoff: true,
    term: ['Containment', 'Actions that stop an incident from spreading, even when they disrupt normal service.'],
    ask: 'You’re the incident lead and the scam is still spreading. Do you block verified accounts from posting?',
    choices: [
      { text: 'Yes. Stop the scam first.', ok: true,
        why: 'That was Twitter’s call. It silenced the scam’s biggest megaphones, but it also blocked legitimate warnings, like the tornado advisory.', src: 'S1' },
      { text: 'No. Keep public-safety accounts posting while we find the access.', ok: true,
        why: 'That keeps warnings flowing, but more scam posts go out while you search. Whether a safe public-safety exception was possible is not established in the sources.', analysis: true },
    ],
  },
  {
    nav: 'Recovery',
    when: 'July 15, 2020 · 8:41 p.m. EDT',
    title: 'Was it over?',
    records: [
      ['8:41 p.m.: Twitter said most accounts could tweet again, though functionality might be inconsistent.', 'S1'],
      ['Twitter cut employee access to internal systems and had every employee, including the CEO, change their password on a supervised video call.', 'S1'],
    ],
    term: ['Recovery check', 'A test that proves stolen access no longer works and normal work still does.'],
    ask: 'Posting is back. Does that prove the attackers are out?',
    choices: [
      { text: 'Yes. If accounts post normally, it’s fixed.', ok: false,
        why: 'Not by itself. A working service says nothing about stolen sessions or passwords. Twitter’s forced password resets targeted exactly that risk.', src: 'S1' },
      { text: 'No. We still need checks that the stolen access fails.', ok: true,
        why: 'Right. Recovery means proving old access is denied and authorized staff can still do their jobs.', analysis: true },
    ],
  },
];

const LABELS = [...STEPS.map(s => s.nav), 'Debrief'];
let step = 0;
const picks = [];
const panel = document.getElementById('case');
const route = document.getElementById('route');

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function srcLink(id) {
  const a = el('a', 'src', id);
  a.href = '#' + id;
  a.setAttribute('aria-label', 'Source ' + id);
  return a;
}

function renderRoute() {
  route.innerHTML = '';
  LABELS.forEach((label, i) => {
    const li = el('li', i < step ? 'done' : '', label);
    if (i === step) li.setAttribute('aria-current', 'step');
    route.append(li);
  });
}

function renderStep() {
  const s = STEPS[step];
  panel.innerHTML = '';
  panel.append(el('p', 'eyebrow', `Step ${step + 1} of ${STEPS.length} · ${s.when}`));
  const h = el('h2', '', s.title);
  h.tabIndex = -1;
  panel.append(h);

  const list = el('ul', 'records');
  s.records.forEach(([text, id]) => {
    const li = el('li');
    li.append(el('span', 'kind', 'Record'), el('span', 'rtext', text + ' '), srcLink(id));
    list.append(li);
  });
  panel.append(list);
  if (s.caution) panel.append(el('p', 'caution', s.caution));

  const term = el('details', 'term');
  term.append(el('summary', '', 'Term: ' + s.term[0]), el('p', '', s.term[1]));
  panel.append(term);

  panel.append(el('h3', 'ask', s.ask));
  if (s.tradeoff) panel.append(el('p', 'tradeoff', 'Tradeoff: there is no single right answer here.'));

  const box = el('div', 'choices');
  const fb = el('div', 'feedback');
  fb.setAttribute('role', 'status');
  const next = el('button', 'next', step === STEPS.length - 1 ? 'See the debrief' : 'Next step');
  next.hidden = true;

  s.choices.forEach((c, i) => {
    const b = el('button', 'choice', c.text);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      box.querySelectorAll('button').forEach(x => {
        x.setAttribute('aria-pressed', String(x === b));
      });
      picks[step] = i;
      fb.innerHTML = '';
      fb.className = 'feedback ' + (s.tradeoff ? 'neutral' : c.ok ? 'good' : 'bad');
      const lead = s.tradeoff ? 'Your call. ' : c.ok ? 'Good call. ' : 'Not quite. ';
      const p = el('p');
      p.append(el('strong', '', lead), document.createTextNode(c.why + ' '));
      if (c.src) p.append(srcLink(c.src));
      if (c.analysis) p.append(el('span', 'kind inline', 'Analysis'));
      fb.append(p);
      if (s.analysis) {
        const a = el('p', 'analysis');
        a.append(el('span', 'kind inline', 'Analysis'), document.createTextNode(' ' + s.analysis));
        fb.append(a);
      }
      next.hidden = false;
    });
    box.append(b);
  });
  panel.append(box, fb, next);
  next.addEventListener('click', () => { step++; render(true); });
}

function renderDebrief() {
  panel.innerHTML = '';
  panel.append(el('p', 'eyebrow', 'Debrief'));
  const h = el('h2', '', 'What the record shows');
  h.tabIndex = -1;
  panel.append(h);

  const chain = el('ol', 'chain');
  [
    ['Phone call posing as IT', ['S1']],
    ['Fake VPN page captured passwords and MFA approvals', ['S1']],
    ['Employees with account-tool access reached', ['S1']],
    ['130 accounts targeted; about $118,000 in bitcoin stolen', ['S2', 'S1']],
  ].forEach(([t, ids]) => {
    const li = el('li', '', t + ' ');
    ids.forEach((id, k) => { if (k) li.append(document.createTextNode(' ')); li.append(srcLink(id)); });
    chain.append(li);
  });
  panel.append(chain);

  const legal = el('p');
  legal.append(document.createTextNode('In 2023, U.K. citizen Joseph O’Connor was sentenced to five years in federal prison for his role in this hack and other cybercrimes. '), srcLink('S3'));
  panel.append(legal);

  panel.append(el('h3', '', 'Your calls'));
  const log = el('ol', 'log');
  STEPS.forEach((s, i) => {
    const c = s.choices[picks[i]];
    const li = el('li');
    li.append(el('strong', '', s.nav + ': '), document.createTextNode(c ? c.text : 'skipped'));
    log.append(li);
  });
  panel.append(log);

  const rec = el('div', 'rec');
  rec.append(el('span', 'kind', 'Analysis'), el('h3', '', 'Jacob’s recommendation'),
    el('p', '', 'Require hardware security keys for staff who use the account tools. Restore their access only after three checks pass: a revoked session is denied, a sign-in without a key is denied, and an authorized worker can still reset a test account.'),
    el('p', 'small', 'This is a course recommendation, not a description of what Twitter did.'));
  panel.append(rec);

  panel.append(el('h3', '', 'Who does this work?'));
  const roles = el('ul', 'roles');
  [
    ['Help desk / IT support', 'takes the report of a strange call'],
    ['SOC analyst', 'spots unusual logins and tool use'],
    ['Incident responder', 'contains the damage and preserves evidence'],
    ['Identity and access engineer', 'rolls out security keys and trims access'],
    ['CISO', 'owns the security program'],
  ].forEach(([r, d]) => { const li = el('li'); li.append(el('strong', '', r), document.createTextNode(' ' + d)); roles.append(li); });
  panel.append(roles);
  const ciso = el('p', 'small');
  ciso.append(document.createTextNode('NYDFS noted Twitter had not had a chief information security officer since December 2019. '), srcLink('S1'));
  panel.append(ciso);

  const home = el('div', 'home');
  home.append(el('h3', '', 'Use it yourself'),
    el('p', '', 'If someone calls or texts claiming to be support, hang up and contact them through a number or app you already trust. Where an important account offers a passkey or security key, turn it on.'));
  panel.append(home);

  const again = el('button', 'next', 'Start over');
  again.addEventListener('click', () => { step = 0; picks.length = 0; render(true); });
  panel.append(again);
}

function render(focus) {
  renderRoute();
  if (step < STEPS.length) renderStep(); else renderDebrief();
  if (focus) {
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    panel.querySelector('h2').focus({ preventScroll: true });
  }
}

render(false);
