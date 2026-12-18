(() => {
  'use strict';
  // Analytics (consent, GA4 loading, data-cta events) lives in analytics.js.
  const track = (eventName, params) => window.btcKitTrack?.(eventName, params);
  const recipient = 'info@jeopublishing.com';
  const placement = document.getElementById('campaign-package');
  const goal = document.getElementById('campaign-goal');
  const timing = document.getElementById('campaign-timing');
  const email = document.getElementById('email-brief');
  const status = document.getElementById('brief-status');
  const fallback = document.getElementById('brief-fallback');
  const subject = 'Between the Covers advertising proposal';
  const brief = () => [
    'Hello BTC team,', '', 'I’d like a proposal for my business.', '',
    `Interest: ${placement.value}`, `Goal: ${goal.value}`, `Timing: ${timing.value}`, '',
    'Business name / website:', 'Location / target market:', 'Budget and currency:', '',
    'Please send placements, dates, pricing and current audience figures for my market.', '',
    'Name and contact details:'
  ].join('\n');
  const update = () => {
    email.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(brief())}`;
    fallback.value = `To: ${recipient}\nSubject: ${subject}\n\n${brief()}`;
    status.textContent = '';
    fallback.hidden = true;
  };
  document.getElementById('campaign-brief').addEventListener('submit', event => event.preventDefault());
  [placement, goal, timing].forEach(field => field.addEventListener('change', update));
  document.querySelectorAll('[data-package]').forEach(link => {
    link.addEventListener('click', () => {
      const choice = link.dataset.package;
      if (Array.from(placement.options).some(option => option.value === choice)) placement.value = choice;
      update();
      track('media_kit_select_package', { placement: choice });
    });
  });
  document.getElementById('copy-brief').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(fallback.value);
      status.textContent = 'Brief copied. Paste it into an email to info@jeopublishing.com, add your details and send.';
    } catch (_) {
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      status.textContent = 'Select and copy the brief below, then email it to info@jeopublishing.com.';
    }
    track('media_kit_copy_brief');
  });

  // Domain Rating slot: set score (e.g. '42') and it appears in the partnership section.
  const AUTHORITY = { score: '', label: 'Ahrefs Domain Rating for betweenthecoversmag.com' };
  const authority = document.getElementById('authority-score');
  if (authority && AUTHORITY.score) {
    authority.querySelector('.n').textContent = AUTHORITY.score;
    authority.querySelector('.l').textContent = AUTHORITY.label;
    authority.hidden = false;
  }
  update();
})();

// Cover fan in the hero: tap a back cover, swipe, or use the arrows.
(() => {
  const st = document.getElementById('fan');
  if (!st) return;
  const cards = [...st.querySelectorAll('.fan-card')];
  const cap = document.getElementById('fan-cap');
  let cur = 0, x0 = null, swiped = false;
  const show = i => {
    cur = (i + cards.length) % cards.length;
    cards.forEach((c, k) => {
      const pos = (k - cur + cards.length) % cards.length;
      c.dataset.pos = pos;
      c.tabIndex = pos === 1 || pos === cards.length - 1 ? 0 : -1;
      c.setAttribute('aria-label', pos === 0 ? '' : 'Show ' + c.querySelector('img').alt);
    });
    cap.textContent = cards[cur].dataset.cap;
  };
  cards.forEach((c, k) => c.addEventListener('click', () => { if (swiped) { swiped = false; return; } if (+c.dataset.pos) show(k); }));
  document.querySelectorAll('.fan-arrow').forEach(b => b.addEventListener('click', () => show(cur + +b.dataset.dir)));
  st.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
  st.addEventListener('pointerdown', e => { x0 = e.clientX; });
  st.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { swiped = true; setTimeout(() => { swiped = false; }, 50); show(cur + (dx < 0 ? 1 : -1)); }
  });
  show(0);
})();
