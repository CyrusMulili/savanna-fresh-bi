# Savanna Fresh Foods — Live Cold-Chain BI

Lightweight, zero-backend cold-chain Business Intelligence prototype for the **BIT2401 Capstone** defense.

- **Live Demo (GitHub Pages):** https://cyrusmulili.github.io/savanna-fresh-bi/
- **PostgreSQL Schema & RLS DDL:** [`schema.sql`](./schema.sql)
- **Stack:** Plain HTML, CSS, and vanilla JavaScript (`index.html`, `styles.css`, `app.js`) — ~86 KB total, zero dependencies, synthetic Zero-PII demo data.
- **Design System:** High-contrast executive palette — Deep Slate (`#0F172A`), White (`#FFFFFF`), Soft Gray (`#F1F5F9`), with Crimson Red (`#C0392B`) reserved strictly for alerts and temperature breaches.

## Screens & Governance Features
1. **A. 7:00 AM Home** — RLS-aware cold-room status/breach banner synced live with Screen C (neutral Deep Slate for healthy depots, Crimson Red for active breaches), Spoilage Rate / Forecast Accuracy / On-Time Dispatch KPIs, and branch-scoped numbered `1-2-3` Priority Actions with zero cross-branch data leaks.
2. **B. Investigate** — Product filter chips (`All Produce`, `Tomatoes`, `Avocados`) backed by exact `1,000 = 500 + 500` crate arithmetic. In **Executive** mode, compares **Branch Spoilage Share** (`GROUP BY b.branch_name`). Under **Branch Manager (RLS)** mode (`Nakuru`, `Thika`, `Nairobi`), switches cleanly to **`<Branch> Spoilage by Produce`** (Tomatoes vs. Avocados summing to 100% of that branch's spoiled crates) with 1-to-1 matching certified SQL (`GROUP BY f.product_category` + `b.branch_id = '<BRANCH>' /* RLS Enforced */`), plus dynamic RLS-scoped narrative headings (including `"Branch Spoilage Summary (On Target)"` for Nairobi).
3. **C. Live Stream** — Full 3-screen RLS enforcement locking cold-room sensor chips to the active branch manager (`CR-M118`, `CR-T204`, `CR-N102`), 5-minute tumbling-window temperature chart (`8.0°C Safe Limit`), clickable **DLQ Inspector** (`telemetry.late_events_dlq` for `> 120s` late events), **15-minute SMS cooldown** deduplication on repeated breaches, Africa's Talking Zero-PII SMS dispatch log, tailored 3-step counter-action playbook, and clickable **Kenya DPA Section 35 Human Approval & Audit Log** synced back to Screen A and Screen B.

## Database Architecture (`schema.sql`)
[`schema.sql`](./schema.sql) defines the production PostgreSQL schema mirrored by this prototype:
- `analytics.dim_branch` — Branch master table using Zero-PII manager role aliases (`MGR-NKR-01`, `MGR-THK-01`, `MGR-NRB-01`).
- `analytics.fact_daily_inventory` — Daily branch × produce spoilage and SLA metrics with seed data matching the exact `1,000 = 500 + 500` crate totals.
- `telemetry.coldroom_5min_avg` & `telemetry.late_events_dlq` — 5-minute tumbling window averages, `> 8.0°C` breach detection, 15-minute cooldown tracking, and `> 120s` watermark DLQ quarantine.
- `governance.dpa_s35_approvals` — Kenya DPA (2019) Section 35 human-in-the-loop approval audit log.
- **Native Row-Level Security (`CREATE POLICY`)** enabled across all four operational tables.

## 90-Second Capstone Defense Walkthrough
*(Also accessible inside the app via **Defense Demo Guide (4 Steps)** in the footer.)*
1. **Screen A (`7:00 AM Home`):** Point out the red `CR-M118` breach + `14.2%` Spoilage Rate → click **ACT**.
2. **Screen B (`Investigate`):** Open **Show SQL / Lineage**, switch *Viewing as:* to **Nakuru Branch Mgr (RLS)** (chart flips to *Nakuru Spoilage by Produce* and SQL flips to `b.branch_id = 'NAKURU'`), then briefly show **Nairobi Branch Mgr (RLS)** (*On Target*, neutral Screen A banner, zero Nakuru leak).
3. **Screen C (`Live Stream`):** Click **DLQ: 3 dropped (Inspect)**, click **Trigger Live Breach (> 8°C)** twice (`SMS SENT` → `COOLDOWN 15M`), then click **Approve Action & Log Audit (DPA s.35)**.
4. **Back to Screen A:** Show the logged DPA s.35 approval synced onto the banner — then click **Reset Normal** on Screen C to prove full recovery.
