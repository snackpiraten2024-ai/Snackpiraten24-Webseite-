/* Snack-Piraten: freiwillige Web-Statistik (Cloudflare Web Analytics). */
(() => {
  'use strict';
  const key = 'sp_analytics_consent_v1', maxAge = 180 * 86400000;
  let loaded = false;
  function readChoice() {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      if (v && ['yes','no'].includes(v.choice) && Number.isFinite(v.time) && Date.now() >= v.time && Date.now() - v.time < maxAge) return v.choice;
      if (v !== null) localStorage.removeItem(key);
      return null;
    } catch { return null; }
  }
  let choice = readChoice();
  function loadAnalytics() {
    if (loaded || choice !== 'yes' || !/^(?:www\.)?snackpiraten24\.de$/i.test(location.hostname)) return;
    loaded = true;
    const script = document.createElement('script');
    script.id = 'sp-cloudflare-beacon';
    script.type = 'module';
    // Use the original Cloudflare Web Analytics snippet, inserted only after consent.
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({token: '6300efab33174025b26d6b076b0e918f'}));
    document.head.appendChild(script);
  }
  const style = document.createElement('style');
  style.textContent =
    '.sp-analytics-panel[hidden]{display:none!important}' +
    '.sp-analytics-panel{box-sizing:border-box;position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:10000;width:min(470px,calc(100% - 32px));max-height:70vh;overflow:auto;background:#fff;color:#102a46;border:1px solid #cdd5de;border-radius:16px;padding:18px 20px;box-shadow:0 10px 32px #0003;font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;text-align:left}' +
    '.sp-analytics-panel *{box-sizing:border-box}' +
    '.sp-analytics-panel h2{color:#102a46;font:700 19px/1.3 system-ui,-apple-system,Segoe UI,sans-serif;margin:0 0 8px}' +
    '.sp-analytics-panel p{color:#102a46;font-size:14px;margin:0 0 12px}' +
    '.sp-analytics-panel a{color:#234f77;text-decoration:underline}' +
    '.sp-analytics-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
    '.sp-analytics-actions button{background:#f0f3f6;color:#102a46;border:1px solid #607b93;border-radius:8px;min-height:44px;padding:9px 5px;font:600 14px/1.3 system-ui,-apple-system,Segoe UI,sans-serif;cursor:pointer}' +
    '.sp-analytics-actions button:hover,.sp-analytics-actions button:focus-visible{background:#dce7f1;outline:2px solid #102a46;outline-offset:2px}' +
    '@media(max-width:480px){.sp-analytics-panel{left:10px;width:calc(100% - 20px);bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:14px}}';
  document.head.appendChild(style);
  const panel = document.createElement('section');
  panel.className = 'sp-analytics-panel';
  panel.id = 'sp-analytics-panel';
  panel.setAttribute('role','region');
  panel.setAttribute('aria-labelledby','sp-analytics-title');
  panel.hidden = true;
  panel.innerHTML = '<h2 id="sp-analytics-title">Optionale Besucherstatistik</h2><p>Mit deiner Erlaubnis messen wir mit Cloudflare Web Analytics (USA) Seitenaufrufe und Ladezeiten. Die Website funktioniert auch ohne Statistik. Die Auswahl gilt 180 Tage auf diesem Gerät. <a href="datenschutz.html#webanalyse">Datenschutz &amp; weitere Informationen</a></p><div class="sp-analytics-actions"><button type="button" data-choice="no">Ablehnen</button><button type="button" data-choice="yes">Erlauben</button></div>';
  document.body.appendChild(panel);
  const reject = panel.querySelector('[data-choice="no"]'), accept = panel.querySelector('[data-choice="yes"]');
  function openSettings(focus = false) { panel.hidden = false; if (focus) reject.focus(); }
  function choose(value) {
    choice = value;
    try { localStorage.setItem(key,JSON.stringify({choice:value,time:Date.now()})); } catch {}
    panel.hidden = true;
    if (value === 'yes') loadAnalytics();
    else if (loaded) location.reload();
  }
  reject.addEventListener('click',() => choose('no'));
  accept.addEventListener('click',() => choose('yes'));
  document.querySelectorAll('[data-sp-analytics-settings]').forEach(link => {
    link.addEventListener('click',event => {event.preventDefault();openSettings(true);});
  });
  window.addEventListener('storage',event => {
    if (event.key !== key && event.key !== null) return;
    choice = readChoice();
    if (choice === 'yes') {panel.hidden = true;loadAnalytics();}
    else if (loaded) location.reload();
    else if (choice === 'no') panel.hidden = true;
    else openSettings();
  });
  if (choice === 'yes') loadAnalytics();
  else if (choice === null) openSettings();
})();
