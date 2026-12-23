/* Analytics consent for tendingdaily.org and app.tendingdaily.org.
   Google Analytics is OFF until a visitor chooses "Allow". Nothing is loaded
   from Google Analytics, and no analytics cookie is set, before that.
   One choice covers both sites (cookie on .tendingdaily.org, 6 months).
   Browsers sending Global Privacy Control or Do Not Track are treated as "no".
   KEEP landing/consent.js AND frontend/consent.js IDENTICAL. */
(function () {
  var GA_ID = 'G-HCT4HWGS5W', NAME = 'td_analytics';
  var root = /(^|\.)tendingdaily\.org$/.test(location.hostname) ? '; domain=.tendingdaily.org' : '';
  var secure = location.protocol === 'https:' ? '; Secure' : '';
  var on = false, bar = null, opener = null;

  function read() { var m = document.cookie.match(/(?:^|; )td_analytics=(yes|no)/); return m ? m[1] : ''; }
  function write(v) { document.cookie = NAME + '=' + v + '; path=/; max-age=15552000; SameSite=Lax' + secure + root; }
  function signalsNo() { return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1'; }

  // Always defined, so onclick="gtag(...)" never breaks. Drops everything unless allowed.
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { if (on) window.dataLayer.push(arguments); };

  function start() {
    if (on) return;
    on = true;
    window['ga-disable-' + GA_ID] = false;
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    if (!document.getElementById('td-ga')) {
      var s = document.createElement('script');
      s.id = 'td-ga'; s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(s);
    }
  }
  function stop() {
    on = false;
    window['ga-disable-' + GA_ID] = true;
    document.cookie.split('; ').forEach(function (c) {
      var n = c.split('=')[0];
      if (n.indexOf('_ga') === 0) {
        document.cookie = n + '=; path=/; max-age=0';
        document.cookie = n + '=; path=/; max-age=0; domain=.tendingdaily.org';
      }
    });
  }
  function choose(v) {
    write(v);
    if (v === 'yes') start(); else stop();
    if (bar) { bar.remove(); bar = null; }
    if (opener) { opener.focus(); opener = null; }
  }
  function button(text, v) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = text;
    b.addEventListener('click', function () { choose(v); });
    return b;
  }
  function show() {
    if (bar) return;
    bar = document.createElement('section');
    bar.id = 'td-consent';
    bar.setAttribute('aria-label', 'Analytics choice');
    var p = document.createElement('p');
    p.textContent = 'May we use Google Analytics to count visits and see which pages help? It sets cookies. Everything works the same if you say no. ';
    var a = document.createElement('a');
    a.href = 'https://tendingdaily.org/privacy.html#analytics'; a.textContent = 'Privacy details';
    p.appendChild(a);
    var row = document.createElement('div');
    row.appendChild(button('No thanks', 'no'));
    row.appendChild(button('Allow', 'yes'));
    bar.appendChild(p); bar.appendChild(row);
    document.body.insertBefore(bar, document.body.firstChild);
  }
  var css = document.createElement('style');
  css.textContent =
    '#td-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:640px;margin:0 auto;padding:16px 20px;background:#fffaf3;color:#1d1b19;border:2px solid #56423f;border-radius:10px;font:400 16px/1.5 system-ui,-apple-system,sans-serif}' +
    '#td-consent p{margin:0 0 12px;color:#1d1b19;max-width:none;font-size:16px}#td-consent a{color:#7a2e1d;text-decoration:underline}' +
    '#td-consent div{display:flex;flex-wrap:wrap;gap:10px}#td-consent button{flex:1 1 140px;min-height:44px;padding:10px 16px;font:600 16px system-ui,-apple-system,sans-serif;color:#1d1b19;background:#fff;border:2px solid #56423f;border-radius:8px;cursor:pointer}' +
    '#td-consent button:hover{background:#f3e7d8}#td-consent button:focus-visible,#td-consent a:focus-visible{outline:3px solid #1b4fd1;outline-offset:2px}' +
    '.td-cookie-settings{background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}.td-cookie-settings:focus-visible{outline:2px solid currentColor;outline-offset:3px}' +
    '@media print{#td-consent{display:none}}';
  document.head.appendChild(css);

  var choice = read();
  if (choice === 'yes') start();
  function ready() {
    Array.prototype.forEach.call(document.querySelectorAll('.td-cookie-settings'), function (b) {
      b.addEventListener('click', function () { opener = b; show(); bar.querySelector('button').focus(); });
    });
    if (!choice && !signalsNo()) show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
