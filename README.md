# Savanna Fresh Foods — Live Cold-Chain BI

Lightweight, zero-backend cold-chain Business Intelligence prototype for the **BIT2401 Capstone** defense.

- **Live Demo (GitHub Pages):** https://cyrusmulili.github.io/savanna-fresh-bi/
- **Stack:** Plain HTML, CSS, and vanilla JavaScript (`index.html`, `styles.css`, `app.js`) — ~80 KB total, zero dependencies, synthetic Zero-PII demo data.
- **Design System:** High-contrast executive palette — Deep Slate (`#0F172A`), White (`#FFFFFF`), Soft Gray (`#F1F5F9`), with Crimson Red (`#C0392B`) reserved strictly for alerts and temperature breaches.

## Screens & Governance Features
1. **A. 7:00 AM Home** — RLS-aware cold-room status/breach banner synced live with Screen C (neutral Deep Slate for healthy depots, Crimson Red for active breaches), Spoilage Rate / Forecast Accuracy / On-Time Dispatch KPIs, and branch-scoped numbered `1-2-3` Priority Actions with zero cross-branch data leaks.
2. **B. Investigate** — Product filter chips (`All Produce`, `Tomatoes`, `Avocados`) backed by exact `1,000 = 500 + 500` crate arithmetic. In **Executive** mode, compares **Branch Spoilage Share** (`GROUP BY b.branch_name`). Under **Branch Manager (RLS)** mode (`Nakuru`, `Thika`, `Nairobi`), switches cleanly to **`<Branch> Spoilage by Produce`** (Tomatoes vs. Avocados summing to 100% of that branch's spoiled crates) with 1-to-1 matching certified SQL (`GROUP BY f.product_category` + `b.branch_id = '<BRANCH>' /* RLS Enforced */`), plus dynamic RLS-scoped narrative headings (including `"Branch Spoilage Summary (On Target)"` for Nairobi).
3. **C. Live Stream** — Full 3-screen RLS enforcement locking cold-room sensor chips to the active branch manager (`CR-M118`, `CR-T204`, `CR-N102`), 5-minute tumbling-window temperature chart (`8.0°C Safe Limit`), clickable **DLQ Inspector** (`telemetry.late_events_dlq` for `> 120s` late events), **15-minute SMS cooldown** deduplication on repeated breaches, Africa's Talking Zero-PII SMS dispatch log, tailored 3-step counter-action playbook, and clickable **Kenya DPA Section 35 Human Approval & Audit Log** synced back to Screen A and Screen B.
