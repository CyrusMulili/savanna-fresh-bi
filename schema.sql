-- ============================================================================
-- Savanna Fresh Foods — Live Cold-Chain BI
-- Production PostgreSQL Star Schema, Telemetry Tables, RLS Policies & Seed Data
-- BIT2401 Capstone | Kenya Data Protection Act (2019) Zero-PII & Section 35
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS analytics;
CREATE SCHEMA IF NOT EXISTS telemetry;
CREATE SCHEMA IF NOT EXISTS governance;

-- ----------------------------------------------------------------------------
-- 1. Master Branch Dimension (Zero-PII: Role Aliases Only)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS analytics.dim_branch (
  branch_id          TEXT PRIMARY KEY,
  branch_name        TEXT NOT NULL,
  cold_room_unit     TEXT NOT NULL UNIQUE,
  compressor_id      TEXT NOT NULL UNIQUE,
  manager_role_alias TEXT NOT NULL UNIQUE  -- Zero-PII alias (no personal phone/name)
);

-- ----------------------------------------------------------------------------
-- 2. Daily Inventory & Spoilage Fact Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS analytics.fact_daily_inventory (
  inventory_id          BIGSERIAL PRIMARY KEY,
  snapshot_date         DATE NOT NULL DEFAULT CURRENT_DATE,
  branch_id             TEXT NOT NULL REFERENCES analytics.dim_branch(branch_id),
  product_category      TEXT NOT NULL CHECK (product_category IN ('TOMATOES', 'AVOCADOS')),
  total_crates          INTEGER NOT NULL CHECK (total_crates > 0),
  spoiled_crates        INTEGER NOT NULL CHECK (spoiled_crates >= 0 AND spoiled_crates <= total_crates),
  forecast_accuracy_pct NUMERIC(5,2) NOT NULL,
  on_time_dispatch_pct  NUMERIC(5,2) NOT NULL,
  UNIQUE (snapshot_date, branch_id, product_category)
);

-- ----------------------------------------------------------------------------
-- 3. Real-Time 5-Minute Tumbling Window Telemetry
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS telemetry.coldroom_5min_avg (
  window_id      BIGSERIAL PRIMARY KEY,
  branch_id      TEXT NOT NULL REFERENCES analytics.dim_branch(branch_id),
  cold_room_unit TEXT NOT NULL,
  window_start   TIMESTAMPTZ NOT NULL,
  window_end     TIMESTAMPTZ NOT NULL,
  avg_temp_c     NUMERIC(5,2) NOT NULL,
  is_breach      BOOLEAN GENERATED ALWAYS AS (avg_temp_c > 8.00) STORED,
  sms_dispatched BOOLEAN NOT NULL DEFAULT FALSE,
  cooldown_until TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- 4. Dead Letter Queue (Quarantined Late Events > 120s Watermark)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS telemetry.late_events_dlq (
  dlq_id            BIGSERIAL PRIMARY KEY,
  branch_id         TEXT NOT NULL REFERENCES analytics.dim_branch(branch_id),
  cold_room_unit    TEXT NOT NULL,
  event_time        TIMESTAMPTZ NOT NULL,
  arrival_delay_sec INTEGER NOT NULL CHECK (arrival_delay_sec > 120),
  temp_c            NUMERIC(5,2) NOT NULL,
  drop_reason       TEXT NOT NULL DEFAULT 'Window closed (> 120s)'
);

-- ----------------------------------------------------------------------------
-- 5. Kenya DPA (2019) Section 35 Human-in-the-Loop Audit Log
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS governance.dpa_s35_approvals (
  audit_id            TEXT PRIMARY KEY,
  branch_id           TEXT NOT NULL REFERENCES analytics.dim_branch(branch_id),
  cold_room_unit      TEXT NOT NULL,
  approver_role_alias TEXT NOT NULL,
  action_summary      TEXT NOT NULL,
  approved_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 6. Native PostgreSQL Row-Level Security (RLS) Across All Operational Tables
--    Session variables set by auth gateway:
--      SET LOCAL app.current_role = 'EXECUTIVE' | 'BRANCH_MANAGER';
--      SET LOCAL app.branch_id    = 'NAKURU' | 'THIKA' | 'NAIROBI';
-- ----------------------------------------------------------------------------
ALTER TABLE analytics.fact_daily_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetry.coldroom_5min_avg    ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetry.late_events_dlq      ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.dpa_s35_approvals   ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rls_inventory_branch ON analytics.fact_daily_inventory;
CREATE POLICY rls_inventory_branch ON analytics.fact_daily_inventory
  USING (
    current_setting('app.current_role', true) = 'EXECUTIVE'
    OR branch_id = current_setting('app.branch_id', true)
  );

DROP POLICY IF EXISTS rls_telemetry_branch ON telemetry.coldroom_5min_avg;
CREATE POLICY rls_telemetry_branch ON telemetry.coldroom_5min_avg
  USING (
    current_setting('app.current_role', true) = 'EXECUTIVE'
    OR branch_id = current_setting('app.branch_id', true)
  );

DROP POLICY IF EXISTS rls_dlq_branch ON telemetry.late_events_dlq;
CREATE POLICY rls_dlq_branch ON telemetry.late_events_dlq
  USING (
    current_setting('app.current_role', true) = 'EXECUTIVE'
    OR branch_id = current_setting('app.branch_id', true)
  );

DROP POLICY IF EXISTS rls_approvals_branch ON governance.dpa_s35_approvals;
CREATE POLICY rls_approvals_branch ON governance.dpa_s35_approvals
  USING (
    current_setting('app.current_role', true) = 'EXECUTIVE'
    OR branch_id = current_setting('app.branch_id', true)
  );

-- ----------------------------------------------------------------------------
-- 7. Synthetic Demo Seed Data (Exact 1,000 = 500 Tomatoes + 500 Avocados)
-- ----------------------------------------------------------------------------
INSERT INTO analytics.dim_branch (branch_id, branch_name, cold_room_unit, compressor_id, manager_role_alias)
VALUES
  ('NAKURU',  'Nakuru',  'CR-M118', 'M-118', 'MGR-NKR-01'),
  ('THIKA',   'Thika',   'CR-T204', 'T-204', 'MGR-THK-01'),
  ('NAIROBI', 'Nairobi', 'CR-N102', 'N-102', 'MGR-NRB-01')
ON CONFLICT (branch_id) DO NOTHING;

INSERT INTO analytics.fact_daily_inventory
  (snapshot_date, branch_id, product_category, total_crates, spoiled_crates, forecast_accuracy_pct, on_time_dispatch_pct)
VALUES
  (CURRENT_DATE, 'NAKURU',  'TOMATOES', 1774, 330, 91.00, 96.00),
  (CURRENT_DATE, 'NAKURU',  'AVOCADOS', 1559, 290, 91.00, 96.00), -- Nakuru:  620 / 3,333 = 18.6%
  (CURRENT_DATE, 'THIKA',   'TOMATOES',  965, 110, 91.00, 96.00),
  (CURRENT_DATE, 'THIKA',   'AVOCADOS', 1228, 140, 91.00, 96.00), -- Thika:   250 / 2,193 = 11.4%
  (CURRENT_DATE, 'NAIROBI', 'TOMATOES',  652,  60, 91.00, 96.00),
  (CURRENT_DATE, 'NAIROBI', 'AVOCADOS',  761,  70, 91.00, 96.00)  -- Nairobi: 130 / 1,413 =  9.2%
ON CONFLICT (snapshot_date, branch_id, product_category) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 8. Certified Queries Matching Screen B ("Show SQL / Lineage")
-- ----------------------------------------------------------------------------

-- A) Executive Mode: Branch Spoilage Share (All 3 Branches = 62% / 25% / 13%)
SELECT
  b.branch_name,
  SUM(f.spoiled_crates) AS spoiled_crates,
  ROUND(100.0 * SUM(f.spoiled_crates)
    / NULLIF(SUM(SUM(f.spoiled_crates)) OVER (), 0), 1) AS share_pct
FROM analytics.fact_daily_inventory f
INNER JOIN analytics.dim_branch b
  ON f.branch_id = b.branch_id
WHERE f.snapshot_date = CURRENT_DATE
  AND 1 = 1 /* Executive: All Branches */
GROUP BY b.branch_name
ORDER BY spoiled_crates DESC;

-- B) Branch Manager RLS Mode: Per-Branch Produce Breakdown (e.g., Nakuru = 53.2% / 46.8%)
SELECT
  f.product_category,
  SUM(f.spoiled_crates) AS spoiled_crates,
  ROUND(100.0 * SUM(f.spoiled_crates)
    / NULLIF(SUM(SUM(f.spoiled_crates)) OVER (), 0), 1) AS share_pct
FROM analytics.fact_daily_inventory f
INNER JOIN analytics.dim_branch b
  ON f.branch_id = b.branch_id
WHERE f.snapshot_date = CURRENT_DATE
  AND b.branch_id = 'NAKURU' /* RLS Enforced */
GROUP BY f.product_category
ORDER BY spoiled_crates DESC;
