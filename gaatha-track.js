/* Visitor numbers: Google Analytics 4, for the public site only.
   Nothing typed into a form is sent. Advertising features are off everywhere, and in
   the UK, EEA and Switzerland no analytics cookies are set. */
(function () {
    'use strict';
    var ID = 'G-75RTC8CXEE';
    if (!/^(www\.)?gaa-tha\.com$/.test(location.hostname) && !window.GAATHA_TRACK_TEST) return;
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    var off = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
    gtag('consent', 'default', Object.assign({ analytics_storage: 'granted' }, off));
    gtag('consent', 'default', Object.assign({ analytics_storage: 'denied', region: ['GB', 'CH', 'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO'] }, off));
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });

    /* Which AI assistant sent this visitor, if one did. */
    var AI = [['ChatGPT', /chatgpt\.com|openai\.com/], ['Claude', /claude\.ai|claude\.com/], ['Gemini', /gemini\.google\.com|bard\.google\.com/], ['Perplexity', /perplexity\.ai/], ['Copilot', /copilot\.microsoft\.com/], ['Grok', /grok\.com|x\.ai/], ['DeepSeek', /deepseek\.com/], ['Meta AI', /meta\.ai/]];
    var from = '';
    try { from = (document.referrer ? new URL(document.referrer).hostname : '') + ' ' + (new URLSearchParams(location.search).get('utm_source') || ''); } catch (e) { /* no-op */ }
    AI.some(function (a) { if (!a[1].test(from)) return false; gtag('event', 'ai_visit', { ai_assistant: a[0] }); return true; });

    /* Enquiries: the form, then taps on phone, email and WhatsApp. */
    document.addEventListener('gaatha:lead', function (e) { gtag('event', 'generate_lead', { method: 'form', service: (e.detail && e.detail.service) || 'not chosen' }); });
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a) return;
        var h = a.getAttribute('href'), how = /^tel:/.test(h) ? 'phone' : /^mailto:/.test(h) ? 'email' : /wa\.me|api\.whatsapp\.com/.test(h) ? 'whatsapp' : '';
        if (how) gtag('event', 'contact', { method: how });
    });

    /* The page comes first: load on the first sign of life, or shortly after everything else. */
    var started = false, signs = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'];
    function start() {
        if (started) return;
        started = true;
        signs.forEach(function (n) { window.removeEventListener(n, start); });
        var s = document.createElement('script');
        s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
        document.head.appendChild(s);
    }
    signs.forEach(function (n) { window.addEventListener(n, start, { passive: true }); });
    function soon() { setTimeout(start, 3000); }
    if (document.readyState === 'complete') soon(); else window.addEventListener('load', soon);
})();
