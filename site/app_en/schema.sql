-- Acesso ao portal. Rode uma vez no Postgres novo.
-- member_cases e member_unlocks são criadas pela API na primeira gravação.

CREATE TABLE IF NOT EXISTS zs_events (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  page TEXT,
  stage TEXT,
  layer TEXT,
  source TEXT,
  landing TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  country TEXT,
  domain TEXT,
  ip TEXT,
  device TEXT,
  reason TEXT,
  reason_label TEXT,
  is_bot BOOLEAN,
  has_param BOOLEAN,
  meta JSONB,
  ts BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS zs_events_ts_idx ON zs_events (ts DESC);
CREATE INDEX IF NOT EXISTS zs_events_type_idx ON zs_events (type);
CREATE INDEX IF NOT EXISTS zs_events_visitor_idx ON zs_events (visitor_id);

-- Libera um comprador. Troque o e-mail antes de executar.
-- INSERT INTO zs_events (id, type, visitor_id, domain, meta, ts)
-- VALUES (
--   'sale-example-1',
--   'sale',
--   'buyer',
--   'localhost',
--   '{"customerEmail":"buyer@example.com"}'::jsonb,
--   (EXTRACT(EPOCH FROM NOW()) * 1000)::bigint
-- );
