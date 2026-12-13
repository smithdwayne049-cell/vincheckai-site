// Microsoft Clarity (visit replays and click maps), no first-party cookies, only on the live site.
(() => {
  if (!/(^|\.)vincheckai\.com$/.test(location.hostname)) return;
  // Not loaded in the EU/EEA, UK and Switzerland: Microsoft's cookies would need consent there.
  // The country is judged by the browser's time zone; an unknown zone counts as excluded.
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const excluded = /^(Europe\/(Amsterdam|Athens|Belfast|Berlin|Bratislava|Brussels|Bucharest|Budapest|Busingen|Copenhagen|Dublin|Guernsey|Helsinki|Isle_of_Man|Jersey|Lisbon|Ljubljana|London|Luxembourg|Madrid|Malta|Mariehamn|Oslo|Paris|Prague|Riga|Rome|Sofia|Stockholm|Tallinn|Vaduz|Vienna|Vilnius|Warsaw|Zagreb|Zurich)|Atlantic\/(Azores|Canary|Madeira|Reykjavik)|Asia\/(Famagusta|Nicosia)|Africa\/Ceuta|Arctic\/Longyearbyen|America\/(Cayenne|Guadeloupe|Martinique|Marigot)|Indian\/(Mayotte|Reunion))$/;
  if (!zone || excluded.test(zone)) return;
  // The typed VIN and the decoded result must never reach the recording.
  const hide = () => document.querySelectorAll('.vin-decoder').forEach(el => el.setAttribute('data-clarity-mask', 'true'));
  const start = () => {
    hide();
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.clarity.ms/tag/zs0b6m9vro';
    document.head.append(tag);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
