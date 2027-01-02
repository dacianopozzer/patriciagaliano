const toggle = document.querySelector('header button');
const nav = document.querySelector('#nav');
const approach = nav.querySelector('.approach');
function setMenu(open) {
  if (!open) approach.open = false;
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
toggle.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!approach.contains(event.target)) approach.open = false;
  if (!toggle.contains(event.target) && !nav.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!approach.contains(event.target)) approach.open = false;
  if (!nav.contains(event.target) && event.target !== toggle) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (approach.open) {
    approach.open = false;
    approach.querySelector('summary').focus();
  } else if (nav.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

// Analytics is optional. Keep the container off error pages and local previews.
if (location.hostname === 'patigaliano.com.br' && !document.querySelector('meta[name="robots"][content*="noindex"]')) {
  const key = 'pg-analytics-v1';
  const measurement = 'G-0L03S5QD4L';
  const panel = document.createElement('aside');
  panel.className = 'consent';
  panel.setAttribute('aria-label', 'Preferências de cookies');
  panel.innerHTML = `
    <p>Posso usar cookies do Google Analytics para medir visitas e cliques? Você pode mudar sua escolha no rodapé. <a href="/privacidade/">Privacidade</a></p>
    <div><button type="button" value="no">Recusar</button><button type="button" value="yes">Aceitar</button></div>`;
  document.body.append(panel);
  const manage = document.createElement('button');
  manage.className = 'preferences';
  manage.textContent = 'Preferências de cookies';
  document.querySelector('footer a[href*="privacidade"]').after(manage);
  manage.onclick = () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  };

  let enabled = false;
  function gtag() { window.dataLayer.push(arguments); }

  function startAnalytics() {
    if (enabled) return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('set', {page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      allow_google_signals: false, allow_ad_personalization_signals: false});
    gtag('js', new Date());
    window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WZVTC2G9';
    document.head.append(script);
  }

  function applyChoice(choice) {
    panel.hidden = true;
    if (choice === 'yes') return startAnalytics();
    if (!enabled) return;
    enabled = false;
    window['ga-disable-' + measurement] = true;
    gtag('consent', 'update', {analytics_storage:'denied'});
    for (const cookie of document.cookie.split('; ')) {
      const name = cookie.split('=')[0];
      if (/^_ga($|_)/.test(name)) {
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=patigaliano.com.br';
        document.cookie = name + '=; Max-Age=0; Path=/';
      }
    }
    location.reload();
  }

  panel.addEventListener('click', event => {
    if (event.target.tagName !== 'BUTTON') return;
    const choice = event.target.value;
    try { localStorage.setItem(key, choice); } catch { /* session only */ }
    applyChoice(choice);
  });
  window.addEventListener('storage', event => {
    if (event.key === key) applyChoice(event.newValue);
  });
  let saved;
  try { saved = localStorage.getItem(key); } catch { /* ask on each visit */ }
  if (saved) applyChoice(saved);

  // Only send predefined labels, never question text or contact details.
  document.addEventListener('click', event => {
    if (!enabled) return;
    const a = event.target.closest('a');
    if (!a) return;
    let name;
    const fields = {send_to: measurement};
    if (a.hostname === 'wa.me') {
      name = 'whatsapp_click';
      if (location.pathname.includes('microfisioterapia-erechim')) fields.city_interest = 'erechim';
      if (location.pathname.includes('microfisioterapia-getulio-vargas')) fields.city_interest = 'getulio_vargas';
    } else if (a.hostname === 'www.google.com' && a.pathname.startsWith('/maps/')) {
      name = 'maps_click';
      const place = a.closest('.locations > div')?.querySelector('h3')?.textContent;
      fields.office = {'Clínica Harmonia':'harmonia','Bruna Enfermeira Esteta':'bruna','Espaço Alecrim':'alecrim'}[place] || 'other';
    } else if (a.hostname === 'www.instagram.com') name = 'instagram_click';
    else if (a.protocol === 'tel:') name = 'phone_click';
    else if (a.protocol === 'mailto:') name = 'email_click';
    if (name) gtag('event', name, fields);
  }, true);
  document.addEventListener('toggle', event => {
    if (enabled && event.target.matches('main details[open]')) gtag('event', 'faq_open', {send_to:measurement});
  }, true);
}
