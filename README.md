# Savanna Fresh Foods — Live Cold-Chain BI

Lightweight, zero-backend cold-chain Business Intelligence prototype for the **BIT2401 Capstone** defense.

- **Live Demo (GitHub Pages):** https://cyrusmulili.github.io/savanna-fresh-bi/
- **Stack:** Plain HTML, CSS, and vanilla JavaScript (`index.html`, `styles.css`, `app.js`) — ~55 KB total, zero dependencies, synthetic Zero-PII demo data.

## Screens
1. **A. 7:00 AM Home** — Cold-chain breach alert banner (`CR-M118`), Spoilage Rate / Forecast Accuracy / On-Time Dispatch KPIs, and numbered morning actions.
2. **B. Investigate** — Product filter chips (`All Produce`, `Tomatoes`, `Avocados`), Branch Spoilage Share chart, plain-English narrative, dynamic Row-Level Security (RLS) filtering, and certified SQL lineage (`analytics.fact_daily_inventory` × `analytics.dim_branch`).
3. **C. Live Stream** — 5-minute tumbling-window temperature monitor for Nakuru (`CR-M118`), Thika (`CR-T204`), and Nairobi (`CR-N102`), live `> 8.0°C` breach simulation, Africa's Talking Zero-PII SMS dispatch log, and tailored 3-step counter-action playbook.
