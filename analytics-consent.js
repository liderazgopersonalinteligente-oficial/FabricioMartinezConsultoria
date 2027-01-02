(() => {
  'use strict';
  const ID = 'G-MSW9RCW3YB';
  const KEY = 'fm_analytics_choice_v1';
  const MAX_AGE = 180 * 86400000;
  const PAGE = 'https://www.fabriciomartinez.com.ar/';
  const title = 'Fabricio Martínez | Consultoría Empresarial';
  const panel = document.getElementById('analytics-preferences');
  const change = document.getElementById('analytics-change');
  const notice = document.getElementById('aviso-privacidad');
  if (!panel || !change || !notice) return;
  let started = false;
  function readChoice() {
    try {
      const stored = JSON.parse(localStorage.getItem(KEY));
      return stored && Date.now() - stored.at < MAX_AGE && ['granted', 'denied'].includes(stored.value) ? stored.value : null;
    } catch (_) { return null; }
  }
  let choice = readChoice();
  function writeChoice(value) {
    try { localStorage.setItem(KEY, JSON.stringify({value, at: Date.now()})); } catch (_) {}
  }
  function cleanCookies() {
    const domains = ['', location.hostname, '.' + location.hostname, 'fabriciomartinez.com.ar', '.fabriciomartinez.com.ar'];
    const paths = ['/'];
    for (const part of location.pathname.split('/').filter(Boolean)) {
      paths.push(paths[paths.length - 1] + part + '/');
    }
    for (const name of document.cookie.split(';').map(s => s.trim().split('=')[0])) {
      if (!/^(_ga(?:_|$)|_gid$|_gat(?:_|$))/.test(name)) continue;
      for (const domain of domains) {
        for (const path of paths) document.cookie = name + '=; Max-Age=0; Path=' + path + (domain ? '; Domain=' + domain : '') + '; SameSite=Lax';
      }
    }
  }
  // Never forward arbitrary URL query strings, hash fragments, or referring paths.
  function safeReferrer() {
    try {
      const host = new URL(document.referrer).hostname.toLowerCase();
      const domains = ['google.com','google.com.ar','bing.com','linkedin.com','instagram.com','facebook.com','youtube.com','youtu.be'];
      const match = domains.find(d => host === d || host.endsWith('.' + d));
      return match ? 'https://' + match + '/' : PAGE;
    } catch (_) { return PAGE; }
  }
  function safeCampaign() {
    const source = new URLSearchParams(location.search).get('utm_source');
    const allowed = {linkedin:'linkedin',instagram:'instagram',facebook:'facebook',youtube:'youtube',google:'google',email:'email',referidos:'referidos'};
    const key = (source || '').toLowerCase();
    const safeSource = Object.prototype.hasOwnProperty.call(allowed, key) ? allowed[key] : null;
    // No arbitrary UTM values, ad IDs, terms or free text.
    return safeSource ? {campaign_source:safeSource,campaign_medium:'referral'} : {};
  }
  const privacy = {page_location: PAGE, page_title: title, page_referrer: safeReferrer(), allow_google_signals:false, allow_ad_personalization_signals:false,...safeCampaign()};
  function emit(name, params) {
    if (choice !== 'granted' || !started || window['ga-disable-' + ID]) return;
    window.gtag('event', name, {...privacy, ...params, send_to: ID});
  }
  function start() {
    if (started || choice !== 'granted') return;
    started = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('set', privacy);
    window.gtag('set','url_passthrough',false);
    window.gtag('set','ads_data_redaction',true);
    window.gtag('js', new Date());
    window.gtag('config',ID,{...privacy,send_page_view:false});
    emit('page_view',{});
    const tag = document.createElement('script');
    tag.id = 'fm-google-analytics';
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
  }
  function revoke() {
    window['ga-disable-' + ID] = true;
    cleanCookies();
    if (started) {
      // Basic consent: stop all measurement by loading a fresh page without Google code.
      // Do not send a consent-mode update ping.
      location.reload();
    }
  }
  function select(value) {
    choice = value;
    writeChoice(value);
    panel.hidden = true;
    if (value === 'granted') start(); else revoke();
  }
  panel.addEventListener('click', event => {
    const btn = event.target.closest('[data-analytics-choice]');
    if (btn) select(btn.dataset.analyticsChoice);
    if (event.target.closest('a[href="#aviso-privacidad"]')) notice.open = true;
  });
  change.addEventListener('click', () => {
    panel.hidden = false;
    panel.scrollIntoView({block:'center'});
    panel.querySelector('button').focus();
  });
  document.addEventListener('click', event => {
    if (choice !== 'granted' || !started || event.defaultPrevented) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    let channel = null;
    if (href.startsWith('https://wa.me/')) channel = 'whatsapp';
    else if (href.startsWith('mailto:')) channel = 'email';
    else if (href === '#conversar') channel = 'cta';
    if (channel) emit('contact_click',{contact_channel: channel});
  });
  window.addEventListener('storage', event => {
    if (event.key !== KEY) return;
    choice = readChoice();
    if (choice === 'granted') start(); else revoke();
    panel.hidden = choice !== null;
  });
  if (choice === 'granted') start();
  else { window['ga-disable-' + ID] = true; cleanCookies(); }
  panel.hidden = choice !== null;
})();
