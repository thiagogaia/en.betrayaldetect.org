(function () {
  'use strict';

  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1' ||
      location.hostname === '[::1]') return;

  var page = new URL(location.href);
  var referrer = document.referrer ? new URL(document.referrer) : null;
  var appParams = new Map([
    ['source', /^upsmtz$/],
    ['lang', /^(en|es|fr)$/],
    ['id', /^c_[a-z0-9]+_[a-z0-9]+$/],
    ['case', /^c_[a-z0-9]+_[a-z0-9]+$/],
    ['access', /^denied$/],
    ['help', /^1$/],
    ['demo', /^(fast|now|reset)$/]
  ]);

  // Legacy access links can contain email addresses, phone numbers and tokens.
  function isSafeForTracking(url) {
    if (!url) return true;
    if (url.hash) return false;
    return Array.from(url.searchParams).every(function (entry) {
      var pattern = appParams.get(entry[0]);
      return pattern && pattern.test(entry[1]);
    });
  }

  if (!isSafeForTracking(page) || !isSafeForTracking(referrer)) return;

  function loadTag(src) {
    var tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'strict-origin';
    tag.src = src;
    document.head.appendChild(tag);
  }

  var gaId = 'G-XLQQWM3D3N';
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', gaId, {
    page_location: page.origin + page.pathname,
    page_referrer: referrer ? referrer.origin + referrer.pathname : ''
  });
  loadTag('https://www.googletagmanager.com/gtag/js?id=' + gaId);

  window.clarity = window.clarity || function () {
    (window.clarity.q = window.clarity.q || []).push(arguments);
  };
  loadTag('https://www.clarity.ms/tag/xq3x58b2lj');
})();
