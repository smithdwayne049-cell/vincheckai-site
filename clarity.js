// Microsoft Clarity (visit replays and click maps), no first-party cookies, only on the live site.
(() => {
  if (!/(^|\.)vincheckai\.com$/.test(location.hostname)) return;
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
