// Cyber Response: sends one anonymous row per finished run to Jacob's Google Sheet.
// Nothing is sent until the result screen. The optional first name is the only free-text field.
(function () {
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxXegzuk56rts-0Bt_4782G7MrSlGf9lPp0-TG2YQrFFscz54VWkJhh0Uz26aD2gD5V/exec';
  let pending = null, sent = false;

  const device = () => (window.matchMedia('(pointer: coarse)').matches ? 'phone/tablet' : 'desktop');
  const runId = () => Math.random().toString(36).slice(2, 10);

  function send(name, beacon) {
    if (!pending || sent || ENDPOINT.indexOf('https://') !== 0) return;
    sent = true;
    const body = JSON.stringify(Object.assign({}, pending, { name: String(name || '').trim().slice(0, 40), device: device() }));
    try {
      if (beacon && navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return;
      fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }).catch(() => {});
    } catch (e) { /* a failed save never breaks the activity */ }
  }

  function card() {
    const box = document.createElement('div');
    box.className = 'panel save';
    box.innerHTML = '<h3>Let Jacob know you tried it?</h3>' +
      '<p class="small">Your answers are saved anonymously so Jacob can see how people did. Add a first name if you want.</p>' +
      '<form class="save-row"><input type="text" maxlength="40" autocomplete="given-name" placeholder="First name (optional)" aria-label="First name (optional)">' +
      '<button type="submit" class="save-btn">Send</button></form>' +
      '<p class="small save-done" hidden>Thanks! Your answers were sent.</p>';
    const form = box.querySelector('form');
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      send(form.querySelector('input').value);
      form.hidden = true;
      box.querySelector('.save-done').hidden = false;
    });
    return box;
  }

  window.CRTrack = {
    // payload: { activity, score, total, role, answers: [] }
    attach(payload) {
      pending = Object.assign({ id: runId() }, payload);
      sent = false;
      return card();
    },
    flush() { send('', false); },
  };

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send('', true); });
  window.addEventListener('pagehide', () => send('', true));
})();
