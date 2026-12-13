// Microsoft Clarity (visit replays and click maps), only on the live site.
// Europe (EEA, UK, Switzerland): loaded only after the visitor accepts. Elsewhere: loaded at once.
(() => {
  if (!/(^|\.)vincheckai\.com$/.test(location.hostname)) return;

  // The region is judged by the browser's time zone; an unknown zone counts as Europe.
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const europe = !zone || /^(Europe\/(Amsterdam|Athens|Belfast|Berlin|Bratislava|Brussels|Bucharest|Budapest|Busingen|Copenhagen|Dublin|Guernsey|Helsinki|Isle_of_Man|Jersey|Lisbon|Ljubljana|London|Luxembourg|Madrid|Malta|Mariehamn|Oslo|Paris|Prague|Riga|Rome|Sofia|Stockholm|Tallinn|Vaduz|Vienna|Vilnius|Warsaw|Zagreb|Zurich)|Atlantic\/(Azores|Canary|Madeira|Reykjavik)|Asia\/(Famagusta|Nicosia)|Africa\/Ceuta|Arctic\/Longyearbyen|America\/(Cayenne|Guadeloupe|Martinique|Marigot)|Indian\/(Mayotte|Reunion))$/.test(zone);

  const KEY = 'vinai:cookies';
  const TEXT = {
    en: ['We use Microsoft Clarity cookies to see how this site is used.', 'Accept', 'Decline', 'Privacy policy'],
    ru: ['Мы используем cookie Microsoft Clarity, чтобы видеть, как пользуются сайтом.', 'Принять', 'Отклонить', 'Конфиденциальность'],
    de: ['Wir verwenden Cookies von Microsoft Clarity, um zu sehen, wie die Website genutzt wird.', 'Akzeptieren', 'Ablehnen', 'Datenschutz'],
    es: ['Usamos cookies de Microsoft Clarity para ver cómo se usa este sitio.', 'Aceptar', 'Rechazar', 'Privacidad'],
    fr: ['Nous utilisons des cookies Microsoft Clarity pour voir comment le site est utilisé.', 'Accepter', 'Refuser', 'Confidentialité'],
    it: ['Usiamo i cookie di Microsoft Clarity per capire come viene usato il sito.', 'Accetta', 'Rifiuta', 'Privacy'],
    pt: ['Usamos cookies do Microsoft Clarity para ver como o site é usado.', 'Aceitar', 'Recusar', 'Privacidade'],
    tr: ['Sitenin nasıl kullanıldığını görmek için Microsoft Clarity çerezleri kullanıyoruz.', 'Kabul et', 'Reddet', 'Gizlilik'],
    ko: ['사이트 이용 현황을 파악하기 위해 Microsoft Clarity 쿠키를 사용합니다.', '동의', '거부', '개인정보 처리방침'],
    zh: ['我们使用 Microsoft Clarity Cookie 来了解本网站的使用情况。', '接受', '拒绝', '隐私政策'],
  };

  // Storage can be disabled; then the question is simply asked again on the next page.
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = value => { try { localStorage.setItem(KEY, value); } catch { /* optional */ } };

  const load = () => {
    // The typed VIN and the decoded result must never reach the recording.
    document.querySelectorAll('.vin-decoder').forEach(el => el.setAttribute('data-clarity-mask', 'true'));
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.clarity.ms/tag/zs0b6m9vro';
    document.head.append(tag);
  };

  const ask = () => {
    const [message, yes, no, policy] = TEXT[document.documentElement.lang.slice(0, 2)] || TEXT.en;
    const el = (name, text) => { const node = document.createElement(name); if (text) node.textContent = text; return node; };
    const style = el('style', '.cookie-bar{position:fixed;z-index:1000;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto;padding:16px;border:1px solid #ffffff33;border-radius:16px;background:#141414;color:#fff;font-size:14px;line-height:1.5;box-shadow:0 12px 40px #000c}.cookie-bar p{margin:0 0 12px}.cookie-bar a{color:#c9c9c9;text-decoration:underline}.cookie-bar div{display:flex;gap:10px}.cookie-bar button{flex:1;min-height:44px;border:1px solid #ffffff66;border-radius:12px;background:#262626;color:#fff;font:inherit;font-weight:600;cursor:pointer}');
    const bar = el('section');
    bar.className = 'cookie-bar';
    bar.setAttribute('aria-label', policy);
    const text = el('p', message + ' ');
    const link = el('a', policy);
    link.href = '/privacy.html';
    text.append(link);
    const buttons = el('div');
    for (const [label, value] of [[yes, 'yes'], [no, 'no']]) {
      const button = el('button', label);
      button.type = 'button';
      button.addEventListener('click', () => { save(value); bar.remove(); if (value === 'yes') load(); });
      buttons.append(button);
    }
    bar.append(text, buttons);
    document.head.append(style);
    document.body.append(bar);
  };

  const start = () => {
    if (!europe) { load(); return; }
    // The privacy page has a button to change an earlier choice.
    document.querySelectorAll('[data-cookie-settings]').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        save('');
        for (const name of ['_clck', '_clsk']) {
          document.cookie = `${name}=; Max-Age=0; path=/`;
          document.cookie = `${name}=; Max-Age=0; path=/; domain=.vincheckai.com`;
        }
        location.reload();
      });
    });
    const choice = read();
    if (choice === 'yes') load();
    else if (choice !== 'no') ask();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
