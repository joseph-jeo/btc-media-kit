// Shared, consent-gated analytics for every media kit page (main, country kits, Pakistan).
// Moved out of sales.js unchanged in behaviour so pages without the brief form can use it.
(() => {
  'use strict';
  // Existing BTC web property, verified in www.betweenthecoversmag.com HTML.
  // Optional analytics only loads after a visitor explicitly chooses Allow.
  // No free-text contact details, email contents or full URL queries are sent.
  const measurementId = 'G-SQG30Y89B6';
  const consentKey = 'btc_media_kit_analytics';
  const banner = document.getElementById('analytics-choice');
  let enabled = false;
  let loaded = false;
  let consent = null;
  const production = ['mediakit.betweenthecoversmag.com', 'joseph-jeo.github.io'].includes(location.hostname);
  try { consent = localStorage.getItem(consentKey); } catch (_) { /* Navigation works without storage. */ }
  function track(eventName, params = {}) {
    if (!enabled || typeof window.gtag !== 'function') return;
    window.gtag('event', eventName, { ...params, send_to: measurementId, page_location: location.origin + location.pathname });
  }
  window.btcKitTrack = track;
  function enableAnalytics() {
    if (!production) return;
    enabled = true;
    window[`ga-disable-${measurementId}`] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('set', 'ads_data_redaction', true);
    window.gtag('set', 'allow_google_signals', false);
    window.gtag('set', 'allow_ad_personalization_signals', false);
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      groups: 'btc_media_kit',
      page_location: location.origin + location.pathname,
      page_referrer: '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      send_page_view: true
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
  }
  function choose(value) {
    consent = value;
    try { localStorage.setItem(consentKey, value); } catch (_) { /* Session choice still applies. */ }
    if (banner) banner.hidden = true;
    if (value === 'granted') enableAnalytics();
    else {
      enabled = false;
      window[`ga-disable-${measurementId}`] = true;
    }
  }
  if (consent === 'granted') enableAnalytics();
  // Show the optional choice when a visitor reaches the section named by the banner's
  // data-show-after (default: the audience section). Delaying its appearance keeps the
  // initial advertising offer readable.
  const anchor = banner && document.querySelector(banner.dataset.showAfter || '#audience');
  if (!consent && production && anchor && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        if (!consent) banner.hidden = false;
        observer.disconnect();
      }
    });
    observer.observe(anchor);
  }
  document.getElementById('allow-analytics')?.addEventListener('click', () => choose('granted'));
  document.getElementById('decline-analytics')?.addEventListener('click', () => choose('denied'));
  document.getElementById('analytics-settings')?.addEventListener('click', () => { if (banner) banner.hidden = false; });
  // An email click is an intent signal, never a submitted lead or confirmed sale.
  document.querySelectorAll('[data-cta]').forEach(link => {
    link.addEventListener('click', () => {
      const action = link.dataset.cta;
      const event = action === 'phone' ? 'media_kit_phone_intent' : action.includes('email') ? 'media_kit_email_intent' : 'media_kit_proposal_click';
      track(event, { cta_location: action });
    });
  });
})();
