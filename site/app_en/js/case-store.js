/**
 * Case store: 1 scan per purchase email + 1 scan per IP.
 * Revisit (same email or IP) → existing case / waiting screen.
 * Server API /api/case persists email + name + phone so a later login
 * with the same purchase email resumes the original scan (no cookie needed).
 */
(function (w) {
  'use strict';

  var KEY = 'zapspy_member_v2';
  var THANK_YOU_ACCESS_KEY = 'safelink_upsmtz_access';
  var COOKIE_CASE = 'zs_case_id';
  var COOKIE_EMAIL = 'zs_email';
  var COOKIE_DAYS = 30;

  /**
   * false = production wait before the dossier opens.
   * true  = testing only: skip wait and go straight to the dossier.
   * The purchase-test login is not instant: it stays on the waiting screen.
   */
  var INSTANT_UNLOCK = false;
  var TEST_EMAIL = 'teste@safelinkspy.com';
  var DAY_MS = 24 * 60 * 60 * 1000;
  /** Main scan window. After this, a short final verification still runs. */
  var SCAN_MS = 2 * DAY_MS;
  /** Closing pass. Total delivery is 2 days + 10 hours from scan start. */
  var VERIFY_MS = 10 * 60 * 60 * 1000;
  var TOTAL_MS = SCAN_MS + VERIFY_MS;

  function isLocalHost() {
    try {
      var h = String(w.location.hostname || '');
      return h === '127.0.0.1' || h === 'localhost' || h === '::1';
    } catch (e) {
      return false;
    }
  }

  function isTestEmail(email) {
    return (
      String(email || '')
        .trim()
        .toLowerCase() === TEST_EMAIL
    );
  }

  function useLocalTestAccess(email) {
    return isLocalHost() && isTestEmail(email);
  }

  function thankYouAccess() {
    try {
      var entry = JSON.parse(localStorage.getItem(THANK_YOU_ACCESS_KEY));
      return entry && typeof entry.email === 'string' ? entry : null;
    } catch (e) {
      return null;
    }
  }

  function hasThankYouAccess() {
    return thankYouAccess() !== null;
  }

  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function write(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function digits(phone) {
    return String(phone || '').replace(/\D/g, '');
  }

  function uid() {
    return (
      'c_' +
      Date.now().toString(36) +
      '_' +
      Math.random().toString(36).slice(2, 8)
    );
  }

  function setCookie(name, value, days) {
    try {
      var max = (days || COOKIE_DAYS) * 86400;
      document.cookie =
        name +
        '=' +
        encodeURIComponent(value || '') +
        '; path=/; max-age=' +
        max +
        '; SameSite=Lax';
    } catch (e) {}
  }

  function getCookie(name) {
    try {
      var parts = String(document.cookie || '').split(';');
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i].trim();
        if (p.indexOf(name + '=') === 0) {
          return decodeURIComponent(p.slice(name.length + 1));
        }
      }
    } catch (e) {}
    return '';
  }

  function clearCookie(name) {
    try {
      document.cookie = name + '=; path=/; max-age=0; SameSite=Lax';
    } catch (e) {}
  }

  function readyAtFrom(phone, createdMs) {
    if (INSTANT_UNLOCK) return createdMs;
    // Fixed from the first scan. The date is not moved later.
    return createdMs + TOTAL_MS;
  }

  function testPhase() {
    try {
      return sessionStorage.getItem('sl_test_stage') === 'verify' ? 'verify' : 'scan';
    } catch (e) {
      return 'scan';
    }
  }

  function setTestPhase(phase) {
    try {
      sessionStorage.setItem('sl_test_stage', phase === 'verify' ? 'verify' : 'scan');
    } catch (e) {}
  }

  /**
   * What the waiting room should show.
   * New cases: scan for 48h, then final verification until +10h.
   * Older 48h cases stay on the scan copy until their original readyAt.
   * The test login never becomes ready; phase is a local preview.
   */
  function waitView(c, now) {
    now = now || Date.now();
    if (c && isTestEmail(c.email)) {
      var previewVerify = testPhase() === 'verify';
      var age = previewVerify ? SCAN_MS + 30 * 60 * 1000 : 6 * 60 * 60 * 1000;
      var remaining = previewVerify ? VERIFY_MS : TOTAL_MS;
      return {
        phase: previewVerify ? 'verify' : 'scan',
        ready: false,
        remaining: remaining,
        eta: now + remaining,
        progress: Math.min(0.92, age / TOTAL_MS),
        createdAt: now - age,
        ageSec: Math.floor(age / 1000)
      };
    }
    if (!c) {
      return {
        phase: 'scan',
        ready: false,
        remaining: TOTAL_MS,
        eta: now + TOTAL_MS,
        progress: 0.04,
        createdAt: now,
        ageSec: 0
      };
    }
    var readyAt = Number(c.readyAt) || now;
    var createdAt = Number(c.createdAt) || now;
    var total = Math.max(1, readyAt - createdAt);
    var ageMs = Math.max(0, now - createdAt);
    var ready = now >= readyAt;
    var phase = 'scan';
    if (ready) phase = 'ready';
    else if (ageMs >= SCAN_MS && total > SCAN_MS) phase = 'verify';
    return {
      phase: phase,
      ready: ready,
      remaining: Math.max(0, readyAt - now),
      eta: readyAt,
      progress: ready ? 1 : Math.min(0.92, ageMs / total),
      createdAt: createdAt,
      ageSec: Math.floor(ageMs / 1000)
    };
  }

  function isRefundDeliveryLink() {
    try {
      var sp0 = new URLSearchParams(w.location.search || '');
      if (isTestEmail(sp0.get('email')) || isTestEmail(getSessionEmail())) return false;
    } catch (eTest) {}
    try {
      if (sessionStorage.getItem('sl_refund_unlock') === '1') return true;
    } catch (e0) {}
    try {
      var sp = new URLSearchParams(w.location.search || '');
      var camp = String(sp.get('utm_campaign') || '').toLowerCase();
      var sck = String(sp.get('sck') || '').toLowerCase();
      var src = String(sp.get('src') || '').toLowerCase();
      if (sp.get('delivered') === '1') return true;
      if (camp === 'r3' || sck === 'r3') return true;
      if (src === 'email_refund' && (camp === 'r3' || sck === 'r3')) return true;
    } catch (e) {}
    return false;
  }

  function markRefundUnlock() {
    try {
      sessionStorage.setItem('sl_refund_unlock', '1');
    } catch (e) {}
  }

  function serverUnlockByEmail(email) {
    email = String(email || '')
      .trim()
      .toLowerCase();
    if (!email) return Promise.resolve(null);
    if (hasThankYouAccess()) return Promise.resolve(getPrimaryCase(email));
    return fetch('/api/case', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ action: 'unlock', email: email })
    })
      .then(function (r) {
        if (!r.ok) return null;
        return r.json();
      })
      .then(function (data) {
        if (data && data.case) return adoptServerCase(data.case);
        return null;
      })
      .catch(function () {
        return null;
      });
  }

  function accessToken(caseId, phone) {
    var raw = caseId + '|' + digits(phone) + '|zapspy-delivery';
    var h = 0;
    for (var i = 0; i < raw.length; i++) {
      h = (Math.imul(31, h) + raw.charCodeAt(i)) | 0;
    }
    return Math.abs(h).toString(16) + digits(phone).slice(-4);
  }

  function reportUrl(c, origin) {
    if (hasThankYouAccess()) {
      return new URL('report.html?case=' + encodeURIComponent(c.id), w.location.href).toString();
    }
    var u = origin ? new URL('/report.html', origin) : new URL('report.html', w.location.href);
    u.searchParams.set('case', c.caseId);
    u.searchParams.set('phone', c.phone);
    if (c.name) u.searchParams.set('name', c.name);
    u.searchParams.set('token', c.token);
    u.searchParams.set('delivered', '1');
    return u.toString();
  }

  function getSessionEmail() {
    var s = read();
    return s.sessionEmail || getCookie(COOKIE_EMAIL) || '';
  }

  function setSessionEmail(email) {
    var s = read();
    s.sessionEmail = String(email || '')
      .trim()
      .toLowerCase();
    write(s);
    setCookie(COOKIE_EMAIL, s.sessionEmail, COOKIE_DAYS);
    return s.sessionEmail;
  }

  function clearSession() {
    var s = read();
    delete s.sessionEmail;
    write(s);
    // Do NOT clear IP/case bind or case cookies — revisit must still hit waiting screen
  }

  function allCases() {
    return read().cases || [];
  }

  function listCases(email) {
    var em = String(email || getSessionEmail() || '')
      .trim()
      .toLowerCase();
    return allCases()
      .filter(function (c) {
        return c.email === em;
      })
      .sort(function (a, b) {
        return b.createdAt - a.createdAt;
      });
  }

  function getPrimaryCase(email) {
    var list = listCases(email);
    // listCases is newest-first
    return list.length ? list[0] : null;
  }

  function hasCase(email) {
    return listCases(email).length > 0;
  }

  function getCase(id) {
    var all = allCases();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id || all[i].caseId === id) return all[i];
    }
    var cookieId = getCookie(COOKIE_CASE);
    if (cookieId) {
      for (var j = 0; j < all.length; j++) {
        if (all[j].id === cookieId || all[j].caseId === cookieId) return all[j];
      }
    }
    return null;
  }

  function getCaseByIp(ip) {
    if (!ip) return null;
    var s = read();
    var map = s.ipIndex || {};
    var caseId = map[ip];
    if (caseId) {
      var c = getCase(caseId);
      if (c) return c;
    }
    var all = allCases();
    for (var i = 0; i < all.length; i++) {
      if (all[i].ip === ip) return all[i];
    }
    return null;
  }

  function bindIp(ip, caseRec) {
    if (!ip || !caseRec) return;
    var s = read();
    s.ipIndex = s.ipIndex || {};
    s.ipIndex[ip] = caseRec.id;
    write(s);
  }

  function persistCaseCookies(c) {
    if (!c) return;
    setCookie(COOKIE_CASE, c.id, COOKIE_DAYS);
    if (c.email) setCookie(COOKIE_EMAIL, c.email, COOKIE_DAYS);
  }

  /**
   * Resolve visitor IP (public). Used for anti-multi-scan.
   */
  function resolveIp() {
    if (hasThankYouAccess()) return Promise.resolve('');
    if (resolveIp._cached) return Promise.resolve(resolveIp._cached);
    if (resolveIp._pending) return resolveIp._pending;

    resolveIp._pending = fetch('https://api.ipify.org?format=json', {
      cache: 'no-store'
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (d) {
        var ip = (d && d.ip) || '';
        if (!ip) throw new Error('no ip');
        resolveIp._cached = ip;
        try {
          localStorage.setItem('zapspy_visitor_ip', ip);
        } catch (e) {}
        return ip;
      })
      .catch(function () {
        try {
          var cached = localStorage.getItem('zapspy_visitor_ip') || '';
          if (cached) {
            resolveIp._cached = cached;
            return cached;
          }
        } catch (e) {}
        // Last resort stable browser key (not real IP, still limits same browser)
        var fallback = 'dev-' + (navigator.userAgent || 'ua').slice(0, 24);
        resolveIp._cached = fallback;
        return fallback;
      })
      .finally(function () {
        resolveIp._pending = null;
      });

    return resolveIp._pending;
  }

  function adoptServerCase(c, ip) {
    if (!c) return null;
    upsertLocalCase(c);
    if (ip) bindIp(ip, c);
    persistCaseCookies(c);
    if (c.email) setSessionEmail(c.email);
    return c;
  }

  /** Server lookup (same IP, other browser) when API is available */
  function serverLookup(ip) {
    if (hasThankYouAccess()) return Promise.resolve(null);
    return fetch('/api/case?ip=' + encodeURIComponent(ip || ''), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (r) {
        if (!r.ok) return null;
        return r.json();
      })
      .then(function (data) {
        if (!data || !data.case) return null;
        return adoptServerCase(data.case, ip);
      })
      .catch(function () {
        return null;
      });
  }

  function applyUnlockFlag(data) {
    if (data && data.unlocked) {
      try {
        sessionStorage.setItem('sl_refund_unlock', '1');
      } catch (eU) {}
    }
  }

  function adoptPeekCase(data) {
    if (!data || !data.case) return null;
    var rec = adoptServerCase(data.case);
    if (data.unlocked && rec && !isReady(rec)) {
      rec = forceReadyNow(rec.id) || rec;
    }
    return rec;
  }

  function emptyPeek(status) {
    return {
      case: null,
      lead: null,
      access: { ok: false, status: status || 'error' },
      email: ''
    };
  }

  function parsePeek(data) {
    var access =
      data && data.access && typeof data.access.ok === 'boolean'
        ? data.access
        : { ok: false, status: 'error' };
    if (!access.ok) {
      return {
        case: null,
        lead: null,
        access: access,
        email: (data && data.email) || ''
      };
    }
    applyUnlockFlag(data);
    var lead = null;
    if (data && data.lead && data.lead.phone) {
      var d = String(data.lead.phone).replace(/\D/g, '');
      if (d.length >= 8) lead = { phone: '+' + d, source: data.lead.source || 'funnel' };
    }
    return {
      case: adoptPeekCase(data),
      lead: lead,
      access: access,
      email: (data && data.email) || ''
    };
  }

  function accessOk(peek) {
    return !!(peek && peek.access && peek.access.ok);
  }

  function accessDeniedUrl() {
    return 'index.html?access=denied';
  }

  function accessDeniedMessage(status) {
    if (status === 'error') {
      return 'Could not verify your order. Please try again in a moment.';
    }
    return 'We couldn’t find an active order for this email. Use the same address from your checkout receipt.';
  }

  /** Resume by purchase email — works without cookies / new device */
  function serverLookupByEmail(email) {
    return serverPeekByEmail(email).then(function (peek) {
      return peek && peek.case ? peek.case : null;
    });
  }

  /** Case + funnel target phone (the number typed at the start of the funnel). */
  function serverPeekByEmail(email) {
    email = String(email || '')
      .trim()
      .toLowerCase();
    if (!email) return Promise.resolve(emptyPeek('no_purchase'));
    if (hasThankYouAccess() || useLocalTestAccess(email)) {
      var localCase = getPrimaryCase(email);
      return Promise.resolve({
        case: localCase || null,
        lead: null,
        access: { ok: true, status: 'ok' },
        email: email
      });
    }
    return fetch('/api/case?email=' + encodeURIComponent(email), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (r) {
        if (!r.ok) return emptyPeek('error');
        return r.json();
      })
      .then(parsePeek)
      .catch(function () {
        return emptyPeek('error');
      });
  }

  function serverPeekByPhone(phone) {
    if (hasThankYouAccess()) return Promise.resolve(emptyPeek('no_purchase'));
    var d = digits(phone);
    if (d.length < 8) return Promise.resolve(emptyPeek('no_purchase'));
    return fetch('/api/case?phone=' + encodeURIComponent(d), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (r) {
        if (!r.ok) return emptyPeek('error');
        return r.json();
      })
      .then(parsePeek)
      .catch(function () {
        return emptyPeek('error');
      });
  }

  function serverRegister(c, ip) {
    if (c && (hasThankYouAccess() || useLocalTestAccess(c.email))) {
      return Promise.resolve({ ok: true, case: c, existing: false });
    }
    return fetch('/api/case', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ case: c, ip: ip || c.ip || '' })
    })
      .then(function (r) {
        return r.text().then(function (text) {
          var data = null;
          try {
            data = JSON.parse(text || '{}');
          } catch (eParse) {
            data = null;
          }
          if (r.status === 403) {
            var err = new Error('NO_ACCESS');
            err.code = 'NO_ACCESS';
            err.access = data && data.access;
            throw err;
          }
          if (!r.ok) return null;
          return data;
        });
      });
  }

  function removeLocalCase(id) {
    if (!id) return;
    var s = read();
    s.cases = (s.cases || []).filter(function (x) {
      return x.id !== id && x.caseId !== id;
    });
    write(s);
  }

  function upsertLocalCase(c) {
    if (!c || !c.id) return;
    var s = read();
    s.cases = s.cases || [];
    var found = false;
    for (var i = 0; i < s.cases.length; i++) {
      if (s.cases[i].id === c.id || (s.cases[i].caseId === c.caseId && s.cases[i].email === c.email)) {
        s.cases[i] = Object.assign({}, s.cases[i], c);
        found = true;
        break;
      }
    }
    if (!found) s.cases.push(c);
    write(s);
  }

  function gateLocalCase(rec) {
    if (!rec) return Promise.resolve(null);
    var em = String(rec.email || '')
      .trim()
      .toLowerCase();
    if (!em) return Promise.resolve(null);
    return serverPeekByEmail(em).then(function (peek) {
      if (!accessOk(peek)) return null;
      return peek.case || rec;
    });
  }

  /**
   * Find any existing case for this visitor (email session, cookie, IP local, IP server).
   * Revoked / no-purchase emails never resume.
   */
  function findExistingForVisitor(opts) {
    opts = opts || {};
    var email = String(opts.email || getSessionEmail() || '')
      .trim()
      .toLowerCase();
    var ip = opts.ip || resolveIp._cached || '';

    if (email) {
      return serverPeekByEmail(email).then(function (peek) {
        if (!accessOk(peek)) return null;
        if (peek.case) return peek.case;
        return getPrimaryCase(email) || null;
      });
    }

    var byCookie = getCase(getCookie(COOKIE_CASE));
    if (byCookie) return gateLocalCase(byCookie);

    var p = ip ? Promise.resolve(ip) : resolveIp();
    return p.then(function (resolvedIp) {
      var local = getCaseByIp(resolvedIp);
      if (local) return gateLocalCase(local);
      return serverLookup(resolvedIp).then(gateLocalCase);
    });
  }

  function createCase(opts) {
    return Promise.resolve().then(function () {
    opts = opts || {};
    var email = String(opts.email || getSessionEmail())
      .trim()
      .toLowerCase();
    var phone = String(opts.phone || '').trim();
    var name = String(opts.name || '').trim();
    var ip = opts.ip || resolveIp._cached || '';
    if (!email || !phone) throw new Error('Email and phone required');

    // TEMP: while testing with INSTANT_UNLOCK, skip one-scan locks
    if (!INSTANT_UNLOCK && !isTestEmail(email)) {
      var existingEmail = getPrimaryCase(email);
      if (existingEmail) {
        var errE = new Error('LIMIT_ONE_SCAN');
        errE.code = 'LIMIT_ONE_SCAN';
        errE.reason = 'email';
        errE.existing = existingEmail;
        throw errE;
      }

      if (ip) {
        var existingIp = getCaseByIp(ip);
        if (existingIp) {
          var errI = new Error('LIMIT_ONE_SCAN_IP');
          errI.code = 'LIMIT_ONE_SCAN_IP';
          errI.reason = 'ip';
          errI.existing = existingIp;
          throw errI;
        }
      }
    }

    var createdAt = Date.now();
    var caseId =
      typeof w.ReportEngine !== 'undefined'
        ? w.ReportEngine.caseIdFrom(phone)
        : 'SLS-' + digits(phone).slice(-6);
    var token = accessToken(caseId, phone);
    var readyAt = readyAtFrom(phone, createdAt);
    // R3 refund email already told them the report was delivered —
    // never start a fresh wait on the first portal visit from that link.
    // The test login keeps the normal wait so both stages can be reviewed.
    if (isRefundDeliveryLink() && !isTestEmail(email)) readyAt = createdAt;

    var c = {
      id: uid(),
      caseId: caseId,
      token: token,
      email: email,
      phone: phone,
      name: name,
      ip: ip || '',
      createdAt: createdAt,
      readyAt: readyAt,
      status: 'processing'
    };

    var s = read();
    s.cases = s.cases || [];
    s.cases.push(c);
    write(s);
    return serverRegister(c, ip)
      .then(function (data) {
        if (!data || !data.case) {
          var errN = new Error('Could not start scan');
          errN.code = 'REGISTER_FAILED';
          throw errN;
        }
        var rec = data.case;
        upsertLocalCase(rec);
        if (ip) bindIp(ip, rec);
        persistCaseCookies(rec);
        setSessionEmail(rec.email || email);
        if (data.existing) {
          var errS = new Error('LIMIT_ONE_SCAN');
          errS.code = 'LIMIT_ONE_SCAN';
          errS.reason = 'email';
          errS.existing = rec;
          throw errS;
        }
        return rec;
      })
      .catch(function (e) {
        if (e && e.code === 'LIMIT_ONE_SCAN') throw e;
        removeLocalCase(c.id);
        throw e;
      });
    });
  }

  function isReady(c, now) {
    now = now || Date.now();
    if (!c) return false;
    if (isTestEmail(c.email)) return false;
    if (INSTANT_UNLOCK) return true;
    return now >= c.readyAt;
  }

  function statusOf(c, now) {
    now = now || Date.now();
    if (!c) return 'unknown';
    if (isTestEmail(c.email)) return 'processing';
    if (INSTANT_UNLOCK || now >= c.readyAt) return 'ready';
    if (now - c.createdAt < 8 * 60 * 1000) return 'scanning';
    return 'processing';
  }

  function msRemaining(c, now) {
    now = now || Date.now();
    return Math.max(0, c.readyAt - now);
  }

  function formatCountdown(ms) {
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400);
    s -= d * 86400;
    var h = Math.floor(s / 3600);
    s -= h * 3600;
    var m = Math.floor(s / 60);
    if (d > 0) return d + 'd ' + h + 'h ' + m + 'm';
    if (h > 0) return h + 'h ' + m + 'm';
    return m + 'm';
  }

  function formatDate(ms) {
    try {
      return new Date(ms).toLocaleString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return String(ms);
    }
  }

  function forceReadySoon(caseId, seconds) {
    var s = read();
    var all = s.cases || [];
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === caseId || all[i].caseId === caseId) {
        all[i].readyAt = Date.now() + Math.max(0, seconds || 15) * 1000;
        write(s);
        if (all[i].ip) serverRegister(all[i], all[i].ip);
        return all[i];
      }
    }
    return null;
  }

  /** Make case ready immediately */
  function forceReadyNow(caseId) {
    var current = getCase(caseId);
    if (current && isTestEmail(current.email)) return current;
    var rec = forceReadySoon(caseId, 0);
    if (rec && isTestEmail(rec.email)) return rec;
    if (rec && rec.email && !hasThankYouAccess()) {
      fetch('/api/case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'unlock', email: rec.email, case: rec })
      }).catch(function () {});
    }
    return rec;
  }

  /** Clear all local cases/IP binds/cookies (demo / retest) */
  function resetAllDemo() {
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem('zapspy_visitor_ip');
    } catch (e) {}
    clearCookie(COOKIE_CASE);
    clearCookie(COOKIE_EMAIL);
    resolveIp._cached = null;
  }

  function isDemoFast() {
    try {
      return new URLSearchParams(w.location.search || '').get('demo') === 'fast';
    } catch (e) {
      return false;
    }
  }

  function isDemoNow() {
    try {
      return new URLSearchParams(w.location.search || '').get('demo') === 'now';
    } catch (e) {
      return false;
    }
  }

  /** Resume path: status URL for a case */
  function statusUrl(c, extraQuery) {
    var q = 'status.html?id=' + encodeURIComponent(c.id);
    if (extraQuery) q += '&' + extraQuery.replace(/^\?/, '').replace(/^&/, '');
    // preserve demo flags
    try {
      var sp = new URLSearchParams(w.location.search || '');
      if (sp.get('demo')) q += (q.indexOf('?') >= 0 ? '&' : '?') + 'demo=' + encodeURIComponent(sp.get('demo'));
    } catch (e) {}
    return q;
  }

  /**
   * Best entry for a returning visitor:
   * - ready → full report (same result as the delivery email link)
   * - otherwise → waiting room on this portal
   */
  function resumeUrl(c, extraQuery) {
    if (!c) return 'index.html';
    if (isReady(c)) return reportUrl(c);
    return statusUrl(c, extraQuery);
  }

  w.CaseStore = {
    INSTANT_UNLOCK: INSTANT_UNLOCK,
    TEST_EMAIL: TEST_EMAIL,
    thankYouAccess: thankYouAccess,
    hasThankYouAccess: hasThankYouAccess,
    getSessionEmail: getSessionEmail,
    setSessionEmail: setSessionEmail,
    clearSession: clearSession,
    listCases: listCases,
    getPrimaryCase: getPrimaryCase,
    hasCase: hasCase,
    getCase: getCase,
    getCaseByIp: getCaseByIp,
    createCase: createCase,
    isReady: isReady,
    isTestEmail: isTestEmail,
    waitView: waitView,
    setTestPhase: setTestPhase,
    testPhase: testPhase,
    statusOf: statusOf,
    msRemaining: msRemaining,
    formatCountdown: formatCountdown,
    formatDate: formatDate,
    reportUrl: reportUrl,
    statusUrl: statusUrl,
    resumeUrl: resumeUrl,
    accessToken: accessToken,
    forceReadySoon: forceReadySoon,
    forceReadyNow: forceReadyNow,
    resetAllDemo: resetAllDemo,
    isDemoFast: isDemoFast,
    isDemoNow: isDemoNow,
    readyAtFrom: readyAtFrom,
    resolveIp: resolveIp,
    findExistingForVisitor: findExistingForVisitor,
    persistCaseCookies: persistCaseCookies,
    serverLookup: serverLookup,
    serverLookupByEmail: serverLookupByEmail,
    serverPeekByEmail: serverPeekByEmail,
    serverPeekByPhone: serverPeekByPhone,
    accessOk: accessOk,
    accessDeniedUrl: accessDeniedUrl,
    accessDeniedMessage: accessDeniedMessage,
    isRefundDeliveryLink: isRefundDeliveryLink,
    markRefundUnlock: markRefundUnlock,
    serverUnlockByEmail: serverUnlockByEmail
  };
})(window);
