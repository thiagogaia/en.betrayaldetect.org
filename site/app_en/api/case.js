/**
 * Durable case registry keyed by purchase email (and IP).
 * GET  ?email=  — resume by purchase email (works without cookies)
 * GET  ?ip=     — lookup existing case for IP
 * POST { case, ip } — save first scan; if email exists, return that case (no overwrite)
 *
 * Postgres (DATABASE_URL / POSTGRES_URL) when set; in-memory fallback otherwise.
 */

const globalStore = globalThis.__zapspyCases || (globalThis.__zapspyCases = {
  byIp: Object.create(null),
  byId: Object.create(null),
  byEmail: Object.create(null),
});

let sql = null;
let tableReady = false;
let unlockReady = false;
const PRODUCT = "safelink";

function dbUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ""
  ).trim();
}

function getSql() {
  const url = dbUrl();
  if (!url) return null;
  if (!sql) {
    try {
      const postgres = require("postgres");
      sql = postgres(url, {
        ssl: "require",
        max: 1,
        prepare: false,
        idle_timeout: 5,
        connect_timeout: 8,
      });
    } catch (e) {
      console.error("postgres init failed", e);
      return null;
    }
  }
  return sql;
}

function eventDomainFilter(q) {
  // Paid LoveScope products count even when the webhook host is SafeLink.
  // Card refusals stay on the host. Upsell names are the PerfectPay product names.
  const love = q`(
    lower(coalesce(domain, '')) LIKE '%getlovescope.com%'
    OR (
      lower(coalesce(domain, '')) LIKE '%.vercel.app'
      AND lower(coalesce(domain, '')) LIKE '%lovescope%'
    )
    OR (
      type IN ('sale', 'sale_refund', 'sale_chargeback')
      AND (
        upper(coalesce(meta->>'productCode', meta->>'code', '')) LIKE 'PPPBFKB%'
        OR lower(coalesce(meta->>'productName', '')) LIKE 'lovescope%'
        OR lower(coalesce(meta->>'planName', '')) LIKE 'lovescope%'
        OR lower(coalesce(meta->>'productName', '')) IN (
          'messagesafe', 'totalview 360', 'quickconnect', 'privacyshield', 'liveview', 'syncplus', 'insightai'
        )
        OR lower(coalesce(meta->>'planName', '')) IN (
          'messagesafe', 'totalview 360', 'quickconnect', 'privacyshield', 'liveview', 'syncplus', 'insightai'
        )
      )
    )
  )`;
  return PRODUCT === "lovescope" ? q`AND ${love}` : q`AND NOT ${love}`;
}

async function productKeyReady(q, table) {
  const rows = await q`
    SELECT
      EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = ${table}
          AND column_name = 'product'
      ) AS has_col,
      (
        SELECT pg_get_constraintdef(c.oid)
        FROM pg_constraint c
        WHERE c.conrelid = ${table}::regclass
          AND c.contype = 'p'
        LIMIT 1
      ) AS pk
  `;
  const pk = String((rows[0] && rows[0].pk) || "");
  return !!(rows[0] && rows[0].has_col && /\(email,\s*product\)/i.test(pk));
}

async function migrateProductColumn(q, table) {
  if (!/^[a-z_]+$/.test(table)) throw new Error("bad table");
  if (await productKeyReady(q, table)) return;
  await q`SELECT pg_advisory_lock(84271001)`;
  try {
    if (await productKeyReady(q, table)) return;
    await q.unsafe(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS product TEXT`);
    await q.unsafe(
      `UPDATE ${table} SET product = 'safelink' WHERE product IS NULL OR btrim(product) = ''`
    );
    await q.unsafe(`ALTER TABLE ${table} ALTER COLUMN product SET DEFAULT 'safelink'`);
    await q.unsafe(`ALTER TABLE ${table} ALTER COLUMN product SET NOT NULL`);
    const pk = await q`
      SELECT c.conname AS name, pg_get_constraintdef(c.oid) AS def
      FROM pg_constraint c
      WHERE c.conrelid = ${table}::regclass
        AND c.contype = 'p'
    `;
    const def = String((pk[0] && pk[0].def) || "");
    if (/\(email,\s*product\)/i.test(def)) return;
    const name = String((pk[0] && pk[0].name) || "");
    if (name) {
      if (!/^[A-Za-z0-9_]+$/.test(name)) throw new Error("bad constraint");
      await q.unsafe(`ALTER TABLE ${table} DROP CONSTRAINT ${name}`);
    }
    await q.unsafe(`ALTER TABLE ${table} ADD PRIMARY KEY (email, product)`);
  } finally {
    await q`SELECT pg_advisory_unlock(84271001)`;
  }
}

async function ensureTable() {
  const q = getSql();
  if (!q || tableReady) return q;
  await q`
    CREATE TABLE IF NOT EXISTS member_cases (
      email TEXT PRIMARY KEY,
      id TEXT NOT NULL,
      case_id TEXT NOT NULL,
      token TEXT NOT NULL,
      phone TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      ip TEXT,
      created_at BIGINT NOT NULL,
      ready_at BIGINT NOT NULL,
      status TEXT,
      payload JSONB
    )
  `;
  await migrateProductColumn(q, "member_cases");
  tableReady = true;
  return q;
}

function clientIp(req) {
  const xf = req.headers["x-forwarded-for"];
  if (typeof xf === "string" && xf.length) {
    return xf.split(",")[0].trim();
  }
  const real = req.headers["x-real-ip"];
  if (typeof real === "string" && real.length) return real.trim();
  return "";
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function normalizeEmail(v) {
  return String(v || "")
    .trim()
    .toLowerCase()
    .slice(0, 200);
}

function normalizePhone(v) {
  const d = String(v || "").replace(/\D/g, "");
  if (d.length < 8 || d.length > 16) return "";
  return "+" + d;
}

/** Funnel Step 5 lead_capture: buyer email + the target number typed at the start. */
async function lookupFunnelLead(email) {
  email = normalizeEmail(email);
  const q = getSql();
  if (!q || !email) return null;
  const since = Date.now() - 180 * 24 * 60 * 60 * 1000;
  try {
    const rows = await q`
      SELECT meta->>'phone' AS phone
      FROM zs_events
      WHERE type = 'lead_capture'
        AND ts >= ${since}
        AND lower(coalesce(meta->>'email', '')) = ${email}
        AND coalesce(meta->>'phone', '') <> ''
        ${eventDomainFilter(q)}
      ORDER BY ts DESC
      LIMIT 1
    `;
    const phone = normalizePhone(rows[0] && rows[0].phone);
    if (!phone) return null;
    return { phone, source: "funnel" };
  } catch (e) {
    console.error("funnel lead lookup failed", e);
    return null;
  }
}

const ACCESS_WINDOW_MS = 548 * 24 * 60 * 60 * 1000; // 18 months

/**
 * Portal access: must have an approved sale. Latest money event wins —
 * a later refund or chargeback revokes; a later new sale restores.
 * Site /refund requests do not revoke (R1–R3 still deliver the report).
 */
const QA_EMAILS = new Set(["teste@safelinkspy.com"]);

async function lookupEntitlement(email) {
  email = normalizeEmail(email);
  if (!email) return { ok: false, status: "no_purchase" };
  if (PRODUCT === "safelink" && QA_EMAILS.has(email)) return { ok: true, status: "ok" };
  const q = getSql();
  if (!q) return { ok: false, status: "error" };
  const since = Date.now() - ACCESS_WINDOW_MS;
  try {
    const rows = await q`
      SELECT type
      FROM zs_events
      WHERE type IN ('sale', 'sale_refund', 'sale_chargeback')
        AND ts >= ${since}
        AND lower(coalesce(meta->>'customerEmail', '')) = ${email}
        ${eventDomainFilter(q)}
      ORDER BY ts DESC
      LIMIT 80
    `;
    if (!rows.length) return { ok: false, status: "no_purchase" };
    const latest = String(rows[0].type || "");
    if (latest === "sale_refund" || latest === "sale_chargeback") {
      return { ok: false, status: "revoked" };
    }
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i].type || "") === "sale") return { ok: true, status: "ok" };
    }
    return { ok: false, status: "no_purchase" };
  } catch (e) {
    console.error("entitlement lookup failed", e);
    return { ok: false, status: "error" };
  }
}

async function emailFromPhone(phone) {
  const d = String(phone || "").replace(/\D/g, "");
  if (d.length < 8 || d.length > 16) return "";
  const q = await ensureTable();
  if (!q) return "";
  try {
    const cases = await q`
      SELECT email FROM member_cases
      WHERE regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g') = ${d}
        AND product = ${PRODUCT}
      ORDER BY created_at DESC
      LIMIT 1
    `;
    if (cases[0] && cases[0].email) return normalizeEmail(cases[0].email);
    const since = Date.now() - ACCESS_WINDOW_MS;
    const leads = await q`
      SELECT meta->>'email' AS email
      FROM zs_events
      WHERE type = 'lead_capture'
        AND ts >= ${since}
        AND regexp_replace(coalesce(meta->>'phone', ''), '[^0-9]', '', 'g') = ${d}
        AND coalesce(meta->>'email', '') <> ''
        ${eventDomainFilter(q)}
      ORDER BY ts DESC
      LIMIT 1
    `;
    return normalizeEmail(leads[0] && leads[0].email);
  } catch (e) {
    console.error("phone email lookup failed", e);
    return "";
  }
}

function accessPayload(email, access, extra) {
  return {
    case: null,
    email: email || null,
    unlocked: false,
    lead: null,
    access,
    durable: !!getSql(),
    ...(extra || {}),
  };
}

function toCase(row) {
  if (!row) return null;
  if (row.payload && typeof row.payload === "object") {
    const p = row.payload;
    return {
      ...p,
      email: p.email || row.email,
      phone: p.phone || row.phone,
      name: p.name || row.name || "",
      createdAt: Number(p.createdAt || row.created_at),
      readyAt: Number(p.readyAt || row.ready_at),
    };
  }
  return {
    id: row.id,
    caseId: row.case_id,
    token: row.token,
    email: row.email,
    phone: row.phone,
    name: row.name || "",
    ip: row.ip || "",
    createdAt: Number(row.created_at),
    readyAt: Number(row.ready_at),
    status: row.status || "processing",
  };
}

function memGetByEmail(email) {
  const id = globalStore.byEmail[email];
  return id ? globalStore.byId[id] || null : null;
}

function memGetByIp(ip) {
  const id = globalStore.byIp[ip];
  return id ? globalStore.byId[id] || null : null;
}

function memSave(c, ip) {
  globalStore.byId[c.id] = c;
  if (c.email) globalStore.byEmail[c.email] = c.id;
  if (ip) globalStore.byIp[ip] = c.id;
}

async function dbGetByEmail(email) {
  const q = await ensureTable();
  if (!q) return memGetByEmail(email);
  const rows = await q`SELECT * FROM member_cases WHERE email = ${email} AND product = ${PRODUCT} LIMIT 1`;
  return toCase(rows[0]);
}

async function dbGetByIp(ip) {
  const q = await ensureTable();
  if (!q) return memGetByIp(ip);
  const rows = await q`
    SELECT * FROM member_cases WHERE ip = ${ip} AND product = ${PRODUCT} ORDER BY created_at ASC LIMIT 1
  `;
  return toCase(rows[0]);
}

async function ensureUnlockTable() {
  const q = await ensureTable();
  if (!q) return q;
  if (unlockReady) return q;
  await q`
    CREATE TABLE IF NOT EXISTS member_unlocks (
      email TEXT PRIMARY KEY,
      unlocked_at BIGINT NOT NULL
    )
  `;
  await migrateProductColumn(q, "member_unlocks");
  unlockReady = true;
  return q;
}

const memUnlocks = globalThis.__zapspyUnlocks || (globalThis.__zapspyUnlocks = Object.create(null));

async function hasUnlock(email) {
  if (!email) return false;
  // QA can sign in, but it is not a delivered report. The wait screen stays up
  // so the scan and final-verification stages can be reviewed.
  if (QA_EMAILS.has(normalizeEmail(email))) return false;
  if (memUnlocks[email]) return true;
  const q = await ensureUnlockTable();
  if (!q) return !!memUnlocks[email];
  const rows = await q`SELECT email FROM member_unlocks WHERE email = ${email} AND product = ${PRODUCT} LIMIT 1`;
  if (rows[0]) {
    memUnlocks[email] = true;
    return true;
  }
  return false;
}

async function recordUnlock(email) {
  if (!email) return;
  memUnlocks[email] = true;
  const q = await ensureUnlockTable();
  if (!q) return;
  const now = Date.now();
  await q`
    INSERT INTO member_unlocks (email, product, unlocked_at)
    VALUES (${email}, ${PRODUCT}, ${now})
    ON CONFLICT (email, product) DO UPDATE SET unlocked_at = ${now}
  `;
}

function markCaseReady(c) {
  if (!c) return null;
  const now = Date.now();
  return {
    ...c,
    readyAt: Math.min(Number(c.readyAt) || now, now),
    status: "ready",
  };
}

async function dbForceReady(email, patch) {
  email = normalizeEmail(email);
  if (!email) return { case: null, unlocked: true };
  await recordUnlock(email);
  const existing = await dbGetByEmail(email);
  if (!existing) return { case: null, unlocked: true };
  const ready = markCaseReady({ ...existing, ...(patch && typeof patch === "object" ? patch : {}) });
  ready.email = email;
  const q = getSql();
  if (!q) {
    memSave(ready, ready.ip);
    return { case: ready, unlocked: true };
  }
  await q`
    UPDATE member_cases
    SET
      ready_at = ${Number(ready.readyAt)},
      status = 'ready',
      payload = ${q.json(ready)}
    WHERE email = ${email} AND product = ${PRODUCT}
  `;
  memSave(ready, ready.ip);
  return { case: ready, unlocked: true };
}

async function dbInsertFirst(c, ip) {
  const q = await ensureTable();
  if (c && c.email && (await hasUnlock(c.email))) {
    c = markCaseReady(c);
  }
  if (!q) {
    const existing = c.email ? memGetByEmail(c.email) : null;
    if (existing) {
      if (await hasUnlock(c.email)) {
        const ready = markCaseReady(existing);
        memSave(ready, ip);
        return { case: ready, existing: true };
      }
      return { case: existing, existing: true };
    }
    memSave(c, ip);
    return { case: c, existing: false };
  }
  const rows = await q`
    INSERT INTO member_cases (
      email, product, id, case_id, token, phone, name, ip, created_at, ready_at, status, payload
    ) VALUES (
      ${c.email},
      ${PRODUCT},
      ${c.id},
      ${c.caseId || ""},
      ${c.token || ""},
      ${c.phone || ""},
      ${c.name || ""},
      ${ip || c.ip || ""},
      ${Number(c.createdAt) || Date.now()},
      ${Number(c.readyAt) || Date.now()},
      ${c.status || "processing"},
      ${q.json(c)}
    )
    ON CONFLICT (email, product) DO NOTHING
    RETURNING *
  `;
  if (rows[0]) {
    const saved = toCase(rows[0]);
    memSave(saved, ip);
    return { case: saved, existing: false };
  }
  const existing = await dbGetByEmail(c.email);
  if (existing) memSave(existing, ip);
  return { case: existing, existing: true };
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1e6) req.destroy();
    });
    req.on("end", () => resolve(body));
  });
}

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  const headerIp = clientIp(req);

  try {
    if (req.method === "GET") {
      const url = new URL(req.url, "http://localhost");
      const email = normalizeEmail(url.searchParams.get("email"));
      const phoneDigits = String(url.searchParams.get("phone") || "").replace(/\D/g, "");
      const ip = (url.searchParams.get("ip") || headerIp || "").trim();
      if (email) {
        const access = await lookupEntitlement(email);
        if (!access.ok) return send(res, 200, accessPayload(email, access));
        const unlocked = await hasUnlock(email);
        let c = await dbGetByEmail(email);
        if (c && unlocked && Number(c.readyAt) > Date.now()) {
          const forced = await dbForceReady(email, c);
          c = forced.case;
        }
        const lead = c ? null : await lookupFunnelLead(email);
        return send(res, 200, {
          case: c || null,
          email,
          unlocked,
          lead: lead || null,
          access,
          durable: !!getSql(),
        });
      }
      if (phoneDigits.length >= 8) {
        const em = await emailFromPhone(phoneDigits);
        const access = em
          ? await lookupEntitlement(em)
          : { ok: false, status: "no_purchase" };
        if (!access.ok) return send(res, 200, accessPayload(em, access));
        const unlocked = await hasUnlock(em);
        let c = await dbGetByEmail(em);
        if (c && unlocked && Number(c.readyAt) > Date.now()) {
          const forced = await dbForceReady(em, c);
          c = forced.case;
        }
        return send(res, 200, {
          case: c || null,
          email: em,
          unlocked,
          lead: null,
          access,
          durable: !!getSql(),
        });
      }
      if (!ip) return send(res, 200, { case: null, access: { ok: false, status: "no_purchase" } });
      const c = await dbGetByIp(ip);
      if (!c) return send(res, 200, { case: null, ip, durable: !!getSql() });
      const access = c.email
        ? await lookupEntitlement(c.email)
        : { ok: false, status: "no_purchase" };
      if (!access.ok) {
        return send(res, 200, accessPayload(c.email, access, { ip }));
      }
      return send(res, 200, { case: c, ip, access, durable: !!getSql() });
    }

    if (req.method === "POST") {
      const raw = await readBody(req);
      let data = {};
      try {
        data = JSON.parse(raw || "{}");
      } catch (e) {
        return send(res, 400, { error: "invalid json" });
      }
      if (data.action === "unlock") {
        const email = normalizeEmail(data.email || (data.case && data.case.email));
        if (!email) return send(res, 400, { error: "email required" });
        const access = await lookupEntitlement(email);
        if (!access.ok) return send(res, 403, { error: "no_access", access });
        if (QA_EMAILS.has(email)) {
          const existing = await dbGetByEmail(email);
          return send(res, 200, {
            ok: true,
            unlocked: false,
            case: existing,
            access,
            durable: !!getSql(),
          });
        }
        const out = await dbForceReady(email, data.case);
        return send(res, 200, {
          ok: true,
          unlocked: true,
          case: out.case,
          access,
          durable: !!getSql(),
        });
      }
      const c = data.case;
      if (!c || !c.id) return send(res, 400, { error: "case required" });
      c.email = normalizeEmail(c.email);
      if (!c.email) return send(res, 400, { error: "email required" });
      const access = await lookupEntitlement(c.email);
      if (!access.ok) return send(res, 403, { error: "no_access", access });
      const ip = String(data.ip || headerIp || c.ip || "").trim();
      c.ip = ip || c.ip || "";
      const saved = await dbInsertFirst(c, ip);
      return send(res, 200, {
        ok: true,
        case: saved.case,
        existing: !!saved.existing,
        limited: !!saved.existing,
        access,
        durable: !!getSql(),
      });
    }

    return send(res, 405, { error: "method not allowed" });
  } catch (e) {
    console.error("case api error", e);
    return send(res, 500, { error: "server error" });
  }
};
