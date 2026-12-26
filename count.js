// Counts visitors with Google Analytics, but only after a visitor has said yes. Until then nothing is loaded from Google.
(() => {
  const ID = 'G-CL3EFDV7SH', KEY = 'fairpaw-count', MONTHS = 180 * 864e5;
  const saved = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && Date.now() - x.t < MONTHS ? x.a : null; } catch { return null; } };
  const save = a => { try { localStorage.setItem(KEY, JSON.stringify({ a, t: Date.now() })); } catch { } };
  const gone = () => navigator.globalPrivacyControl === true;   // the browser already says no
  let on = false, bar = null;

  const start = () => {
    window['ga-disable-' + ID] = false;
    if (on) return; on = true;
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 180 * 86400, cookie_flags: 'SameSite=Lax;Secure' });
    document.head.append(Object.assign(document.createElement('script'), { async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + ID }));
  };
  const stop = () => {
    window['ga-disable-' + ID] = true;
    for (const c of document.cookie.split('; ')) { const n = c.split('=')[0]; if (/^_ga/.test(n)) for (const d of ['', ';domain=' + location.hostname, ';domain=.' + location.hostname]) document.cookie = n + '=;path=/;max-age=0' + d; }
  };
  const answer = a => { save(a); a === 'yes' ? start() : stop(); bar.remove(); bar = null; };

  const ask = again => {
    if (bar) return;
    bar = document.createElement('section'); bar.className = 'count'; bar.setAttribute('aria-label', 'Visitor count');
    const now = saved();
    bar.innerHTML = '<p><b>May we count your visit?</b> If you say yes, Google Analytics sets two cookies and shows us which pages people open. No ads. <a href="chess-privacy.html#website">How it works</a></p>'
      + (again && now ? '<p class="now">Your answer now: ' + (now === 'yes' ? 'yes.' : 'no.') + '</p>' : '') + '<div><button type="button">No, thanks</button><button type="button">Yes, count me</button></div>';
    const [no, yes] = bar.querySelectorAll('button'); no.onclick = () => answer('no'); yes.onclick = () => answer('yes');
    document.querySelector('.skip').after(bar); if (again) no.focus();
  };

  const link = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Visitor count', onclick: () => ask(true) });
  document.querySelector('footer a:last-of-type').before(link);
  const s = saved(); s === 'yes' ? start() : s || gone() || ask(false);

  // The two things we want to know: does the demo help, and does the site bring players?
  addEventListener('click', e => {
    if (!on || window['ga-disable-' + ID]) return;
    const shop = e.target.closest('a[data-play],a[data-ios]');
    if (shop) gtag('event', 'get_app', { store: 'ios' in shop.dataset ? 'app_store' : 'google_play' });
    else if (e.target.closest('.demo .goal, .demo .pick button')) gtag('event', 'try_move');
  }, true);
})();
