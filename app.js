/* ==========================================================================
   Savanna Fresh Foods — Live Cold-Chain BI
   Zero-Backend Vanilla JS Application
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // Embedded Synthetic Demo Data (Zero-PII)
  // --------------------------------------------------------------------------
  const DATA = {
    personas: {
      executive: {
        branchId: null,
        branchName: "All 3 Branches",
        badgeText: "All 3 Branches",
        spoilageRate: "14.2%",
        spoilageDelta: "+4.4 pp vs baseline (All branches)",
      },
      nakuru: {
        branchId: "NAKURU",
        branchName: "Nakuru",
        badgeText: "Nakuru ONLY",
        spoilageRate: "18.6%",
        spoilageDelta: "+8.8 pp vs baseline (Nakuru only)",
      },
      thika: {
        branchId: "THIKA",
        branchName: "Thika",
        badgeText: "Thika ONLY",
        spoilageRate: "11.4%",
        spoilageDelta: "+1.6 pp vs baseline (Thika only)",
      },
      nairobi: {
        branchId: "NAIROBI",
        branchName: "Nairobi",
        badgeText: "Nairobi ONLY",
        spoilageRate: "9.2%",
        spoilageDelta: "-0.6 pp vs baseline (Nairobi only)",
      },
    },

    products: {
      all: {
        label: "All Produce",
        sqlFilter: null,
        branches: [
          { id: "NAKURU", name: "Nakuru", share: 62, crates: 612, isBreach: true },
          { id: "THIKA", name: "Thika", share: 25, crates: 287, isBreach: false },
          { id: "NAIROBI", name: "Nairobi", share: 13, crates: 148, isBreach: false },
        ],
      },
      tomatoes: {
        label: "Tomatoes",
        sqlFilter: "TOMATOES",
        branches: [
          { id: "NAKURU", name: "Nakuru", share: 66, crates: 390, isBreach: true },
          { id: "THIKA", name: "Thika", share: 22, crates: 145, isBreach: false },
          { id: "NAIROBI", name: "Nairobi", share: 12, crates: 78, isBreach: false },
        ],
      },
      avocados: {
        label: "Avocados",
        sqlFilter: "AVOCADOS",
        branches: [
          { id: "NAKURU", name: "Nakuru", share: 56, crates: 222, isBreach: true },
          { id: "THIKA", name: "Thika", share: 29, crates: 142, isBreach: false },
          { id: "NAIROBI", name: "Nairobi", share: 15, crates: 70, isBreach: false },
        ],
      },
    },

    stream: {
      threshold: 8.0,
      maxScale: 12.0,
      sites: {
        nakuru: {
          branchId: "NAKURU",
          branchName: "Nakuru",
          unit: "CR-M118",
          compressor: "M-118",
          managerAlias: "MGR-NKR-01",
          exposedItem: "40 avocado crates",
          rerouteTargets: "Thika & Nairobi",
          normal: {
            currentAvg: 4.2,
            windows: [
              { time: "06:35", temp: 4.1 },
              { time: "06:40", temp: 4.3 },
              { time: "06:45", temp: 4.2 },
              { time: "06:50", temp: 4.0 },
              { time: "06:55", temp: 4.3 },
              { time: "07:00", temp: 4.2 },
            ],
          },
          breach: {
            currentAvg: 9.48,
            windows: [
              { time: "06:35", temp: 4.2 },
              { time: "06:40", temp: 4.4 },
              { time: "06:45", temp: 5.1 },
              { time: "06:50", temp: 6.2 },
              { time: "06:55", temp: 8.72 },
              { time: "07:00", temp: 9.48 },
            ],
          },
        },
        thika: {
          branchId: "THIKA",
          branchName: "Thika",
          unit: "CR-T204",
          compressor: "T-204",
          managerAlias: "MGR-THK-01",
          exposedItem: "32 tomato crates",
          rerouteTargets: "Nairobi & Nakuru",
          normal: {
            currentAvg: 4.1,
            windows: [
              { time: "06:35", temp: 4.0 },
              { time: "06:40", temp: 4.2 },
              { time: "06:45", temp: 4.1 },
              { time: "06:50", temp: 4.0 },
              { time: "06:55", temp: 4.2 },
              { time: "07:00", temp: 4.1 },
            ],
          },
          breach: {
            currentAvg: 8.92,
            windows: [
              { time: "06:35", temp: 4.1 },
              { time: "06:40", temp: 4.5 },
              { time: "06:45", temp: 5.4 },
              { time: "06:50", temp: 6.5 },
              { time: "06:55", temp: 8.35 },
              { time: "07:00", temp: 8.92 },
            ],
          },
        },
        nairobi: {
          branchId: "NAIROBI",
          branchName: "Nairobi",
          unit: "CR-N102",
          compressor: "N-102",
          managerAlias: "MGR-NRB-01",
          exposedItem: "25 mixed produce crates",
          rerouteTargets: "Thika & Nakuru",
          normal: {
            currentAvg: 3.9,
            windows: [
              { time: "06:35", temp: 3.8 },
              { time: "06:40", temp: 4.0 },
              { time: "06:45", temp: 3.9 },
              { time: "06:50", temp: 3.8 },
              { time: "06:55", temp: 4.0 },
              { time: "07:00", temp: 3.9 },
            ],
          },
          breach: {
            currentAvg: 9.15,
            windows: [
              { time: "06:35", temp: 3.9 },
              { time: "06:40", temp: 4.3 },
              { time: "06:45", temp: 5.2 },
              { time: "06:50", temp: 6.4 },
              { time: "06:55", temp: 8.54 },
              { time: "07:00", temp: 9.15 },
            ],
          },
        },
      },
    },
  };

  // --------------------------------------------------------------------------
  // Application State
  // --------------------------------------------------------------------------
  const state = {
    activeScreen: "home",
    persona: "executive",
    viewMode: "mobile",
    selectedProduct: "all",
    selectedSite: "nakuru",
    sqlVisible: false,
    streamBreach: false,
    breachTimestamp: null,
  };

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const dom = {
    body: document.body,
    viewToggleBtn: document.getElementById("viewToggleBtn"),
    viewToggleLabel: document.getElementById("viewToggleLabel"),
    rlsPersonaSelect: document.getElementById("rlsPersonaSelect"),
    liveClock: document.getElementById("liveClock"),
    globalRlsBadge: document.getElementById("globalRlsBadge"),

    tabs: document.querySelectorAll(".tab-btn"),
    screens: {
      home: document.getElementById("screen-home"),
      investigate: document.getElementById("screen-investigate"),
      stream: document.getElementById("screen-stream"),
    },

    // Screen A
    actBannerBtn: document.getElementById("actBannerBtn"),
    spoilageKpiCard: document.getElementById("spoilageKpiCard"),
    spoilageKpiValue: document.getElementById("spoilageKpiValue"),
    spoilageKpiDelta: document.getElementById("spoilageKpiDelta"),

    // Screen B
    productChips: document.querySelectorAll(".chip[data-product]"),
    chartCaption: document.getElementById("chartCaption"),
    branchScopeBadge: document.getElementById("branchScopeBadge"),
    branchBarChart: document.getElementById("branchBarChart"),
    rlsChartNotice: document.getElementById("rlsChartNotice"),
    whyNarrativeText: document.getElementById("whyNarrativeText"),
    sqlToggleBtn: document.getElementById("sqlToggleBtn"),
    sqlPanel: document.getElementById("sqlPanel"),
    sqlRlsTag: document.getElementById("sqlRlsTag"),
    sqlCodeBlock: document.getElementById("sqlCodeBlock"),

    // Screen C
    siteChips: document.querySelectorAll(".site-chip"),
    streamUnitTitle: document.getElementById("streamUnitTitle"),
    streamAlertBadge: document.getElementById("streamAlertBadge"),
    telemetryReadoutBox: document.getElementById("telemetryReadoutBox"),
    tempReadout: document.getElementById("tempReadout"),
    tempStateLabel: document.getElementById("tempStateLabel"),
    tempBars: document.getElementById("tempBars"),
    triggerBreachBtn: document.getElementById("triggerBreachBtn"),
    resetNormalBtn: document.getElementById("resetNormalBtn"),
    smsLogBox: document.getElementById("smsLogBox"),
    counterActionCard: document.getElementById("counterActionCard"),
    counterActionTitle: document.getElementById("counterActionTitle"),
    counterActionList: document.getElementById("counterActionList"),
  };

  // --------------------------------------------------------------------------
  // Live EAT Clock (Africa/Nairobi UTC+3)
  // --------------------------------------------------------------------------
  function getEatTimeString() {
    const now = new Date();
    try {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Nairobi",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now);
    } catch (_err) {
      const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
      const eat = new Date(utcMs + 3 * 3600000);
      const pad = (n) => String(n).padStart(2, "0");
      return `${pad(eat.getHours())}:${pad(eat.getMinutes())}:${pad(eat.getSeconds())}`;
    }
  }

  function updateClock() {
    dom.liveClock.textContent = `Data as of: ${getEatTimeString()} EAT`;
  }

  // --------------------------------------------------------------------------
  // Navigation & View Mode
  // --------------------------------------------------------------------------
  function switchScreen(screenId) {
    if (!dom.screens[screenId]) return;
    state.activeScreen = screenId;

    dom.tabs.forEach((tab) => {
      const isActive = tab.dataset.screen === screenId;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    Object.entries(dom.screens).forEach(([key, el]) => {
      const isActive = key === screenId;
      el.classList.toggle("active", isActive);
      el.hidden = !isActive;
    });
  }

  function toggleViewMode() {
    state.viewMode = state.viewMode === "mobile" ? "desktop" : "mobile";
    const isDesktop = state.viewMode === "desktop";

    dom.body.classList.toggle("view-desktop", isDesktop);
    dom.body.classList.toggle("view-mobile", !isDesktop);
    dom.viewToggleLabel.textContent = isDesktop ? "Mobile View" : "Desktop View";
  }

  // --------------------------------------------------------------------------
  // Screen A Rendering (RLS-Aware Spoilage Card)
  // --------------------------------------------------------------------------
  function renderHeaderAndHome() {
    const personaInfo = DATA.personas[state.persona] || DATA.personas.executive;
    const isRestricted = Boolean(personaInfo.branchId);

    dom.globalRlsBadge.textContent = personaInfo.badgeText;
    dom.globalRlsBadge.classList.toggle("rls-restricted", isRestricted);

    dom.spoilageKpiValue.textContent = personaInfo.spoilageRate;
    dom.spoilageKpiDelta.textContent = personaInfo.spoilageDelta;
  }

  // --------------------------------------------------------------------------
  // Screen B Rendering (Bar Chart, Narrative, Dynamic SQL)
  // --------------------------------------------------------------------------
  function renderInvestigate() {
    const personaInfo = DATA.personas[state.persona] || DATA.personas.executive;
    const isRestricted = Boolean(personaInfo.branchId);
    const productData = DATA.products[state.selectedProduct];

    dom.productChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.product === state.selectedProduct);
    });

    dom.chartCaption.textContent = `Showing ${productData.label}`;
    dom.branchScopeBadge.textContent = isRestricted ? "1 Branch (RLS Active)" : "All 3 Branches";
    dom.branchScopeBadge.classList.toggle("rls-active-pill", isRestricted);

    if (isRestricted) {
      const hiddenNames = productData.branches
        .filter((b) => b.id !== personaInfo.branchId)
        .map((b) => b.name)
        .join(" and ");
      dom.rlsChartNotice.innerHTML = `<strong>Private Branch View:</strong> ${hiddenNames} are hidden because you are viewing as the ${personaInfo.branchName} Branch Manager.`;
      dom.rlsChartNotice.hidden = false;
    } else {
      dom.rlsChartNotice.hidden = true;
    }

    const visibleBranches = isRestricted
      ? productData.branches.filter((b) => b.id === personaInfo.branchId)
      : productData.branches;

    dom.branchBarChart.innerHTML = visibleBranches
      .map((branch, idx) => {
        const fillClass = branch.isBreach
          ? "bar-fill-breach"
          : idx === 1
          ? "bar-fill-neutral"
          : "bar-fill-muted";

        return `
          <div class="bar-row" data-branch="${branch.id}">
            <div class="bar-row-head">
              <span class="bar-branch-name">${branch.name}</span>
              <span class="bar-stats">${branch.share}% <span class="bar-crates">(${branch.crates} crates)</span></span>
            </div>
            <div class="bar-track" role="progressbar" aria-valuenow="${branch.share}" aria-valuemin="0" aria-valuemax="100" aria-label="${branch.name} spoilage share">
              <div class="bar-fill ${fillClass}" style="width: ${branch.share}%;"></div>
            </div>
          </div>
        `;
      })
      .join("");

    const nakuruEntry = productData.branches[0];
    const produceNote =
      state.selectedProduct === "all"
        ? `Across all produce, Nakuru accounts for <strong>${nakuruEntry.share}% (${nakuruEntry.crates} crates)</strong>.`
        : `For <strong>${productData.label}</strong>, Nakuru accounts for <strong>${nakuruEntry.share}% (${nakuruEntry.crates} crates)</strong>.`;

    const rlsNote = isRestricted
      ? ` Under ${personaInfo.branchName} Manager view, ${personaInfo.branchName}'s own spoilage rate is <strong>${personaInfo.spoilageRate}</strong>.`
      : "";

    dom.whyNarrativeText.innerHTML = `
      Overall spoilage climbed to <strong>14.2% (+4.4 pp vs baseline)</strong>.
      <strong>Nakuru drives 62% of the increase</strong> because cold-room unit <strong>M-118</strong> lost cooling.
      ${produceNote}${rlsNote}
    `;

    renderSqlBlock();
  }

  function renderSqlBlock() {
    const personaInfo = DATA.personas[state.persona] || DATA.personas.executive;
    const isRestricted = Boolean(personaInfo.branchId);
    const productData = DATA.products[state.selectedProduct];

    dom.sqlRlsTag.textContent = isRestricted
      ? `RLS: ${personaInfo.branchName} Only`
      : "Executive View";

    const rlsPredicate = isRestricted
      ? `b.branch_id = '${personaInfo.branchId}' /* RLS Enforced */`
      : "1 = 1 /* Executive: All Branches */";

    const productClause = productData.sqlFilter
      ? `\n  AND f.product_category = '${productData.sqlFilter}'`
      : "";

    dom.sqlCodeBlock.innerHTML = `<span class="sql-kw">SELECT</span>
  b.branch_name,
  <span class="sql-kw">SUM</span>(f.spoiled_crates) <span class="sql-kw">AS</span> spoiled_crates,
  <span class="sql-kw">ROUND</span>(100.0 * <span class="sql-kw">SUM</span>(f.spoiled_crates)
    / <span class="sql-kw">NULLIF</span>(<span class="sql-kw">SUM</span>(<span class="sql-kw">SUM</span>(f.spoiled_crates)) <span class="sql-kw">OVER</span> (), 0), 1) <span class="sql-kw">AS</span> share_pct
<span class="sql-kw">FROM</span> analytics.fact_daily_inventory f
<span class="sql-kw">INNER JOIN</span> analytics.dim_branch b
  <span class="sql-kw">ON</span> f.branch_id = b.branch_id
<span class="sql-kw">WHERE</span> f.snapshot_date = <span class="sql-kw">CURRENT_DATE</span>
  <span class="sql-kw">AND</span> <span class="sql-highlight">${rlsPredicate}</span>${productClause}
<span class="sql-kw">GROUP BY</span> b.branch_name
<span class="sql-kw">ORDER BY</span> spoiled_crates <span class="sql-kw">DESC</span>;`;
  }

  function toggleSqlPanel() {
    state.sqlVisible = !state.sqlVisible;
    dom.sqlPanel.hidden = !state.sqlVisible;
    dom.sqlToggleBtn.setAttribute("aria-expanded", String(state.sqlVisible));
    dom.sqlToggleBtn.textContent = state.sqlVisible
      ? "Hide SQL / Lineage"
      : "Show SQL / Lineage";
  }

  // --------------------------------------------------------------------------
  // Screen C Rendering (Live Stream Telemetry & Africa's Talking SMS Log)
  // --------------------------------------------------------------------------
  function renderStream() {
    const site = DATA.stream.sites[state.selectedSite] || DATA.stream.sites.nakuru;
    const mode = state.streamBreach ? site.breach : site.normal;
    const isBreach = state.streamBreach;

    dom.siteChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.site === state.selectedSite);
    });

    dom.streamUnitTitle.textContent = `Cold Room ${site.unit} (${site.branchName})`;

    dom.telemetryReadoutBox.classList.toggle("is-breach", isBreach);
    dom.tempReadout.textContent = `${mode.currentAvg.toFixed(isBreach ? 2 : 1)}°C`;
    dom.tempReadout.classList.toggle("temp-breach", isBreach);

    dom.streamAlertBadge.textContent = isBreach ? "SMS SENT" : "STANDBY";
    dom.streamAlertBadge.classList.toggle("status-breach", isBreach);
    dom.streamAlertBadge.classList.toggle("status-standby", !isBreach);

    dom.tempStateLabel.textContent = isBreach
      ? `Too warm! Above 8.0°C — ${site.branchName} manager alerted`
      : "Safe & cold (limit is 8.0°C)";
    dom.tempStateLabel.classList.toggle("is-breach", isBreach);

    // 6-bar temperature chart (exact 120px plot height = 10px per °C)
    const plotHeightPx = 120;
    dom.tempBars.innerHTML = mode.windows
      .map((pt) => {
        const barIsBreach = pt.temp > DATA.stream.threshold;
        const heightPx = Math.min(
          plotHeightPx,
          Math.max(12, Math.round((pt.temp / DATA.stream.maxScale) * plotHeightPx))
        );
        const formatted = barIsBreach ? pt.temp.toFixed(2) : pt.temp.toFixed(1);

        return `
          <div class="temp-bar-col">
            <span class="temp-bar-val ${barIsBreach ? "is-breach" : ""}">${formatted}°</span>
            <div class="temp-bar-rect ${barIsBreach ? "is-breach" : ""}" style="height: ${heightPx}px;"></div>
            <span class="temp-bar-time">${pt.time}</span>
          </div>
        `;
      })
      .join("");

    if (isBreach) {
      const ts = state.breachTimestamp || `${getEatTimeString()} EAT`;
      dom.smsLogBox.innerHTML = `
        <div class="sms-header-line">
          <span>Africa's Talking SMS</span>
          <span class="sms-status-pill">SMS SENT</span>
        </div>
        <div class="sms-line"><span class="sms-key">Time:</span> ${ts}</div>
        <div class="sms-line"><span class="sms-key">To:</span> ${site.branchName} Branch Manager (Zero-PII ID: ${site.managerAlias})</div>
        <div class="sms-body-box">
          ALERT: ${site.branchName} Cold Room ${site.unit} reached ${mode.currentAvg.toFixed(2)}°C (above 8.0°C safe limit). Check compressor ${site.compressor} &amp; review ${site.exposedItem}.<br />
          Open report: <button type="button" class="sms-deeplink" id="smsDeepLinkBtn">https://bi.savannafresh.co.ke/investigate?unit=${site.unit}&amp;branch=${site.branchId}</button>
        </div>
      `;

      const deepLinkBtn = document.getElementById("smsDeepLinkBtn");
      if (deepLinkBtn) {
        deepLinkBtn.addEventListener("click", () => switchScreen("investigate"));
      }

      // Show tailored 3-step counter-action plan for this site
      dom.counterActionTitle.textContent = `How to Counter ${site.branchName} Breach`;
      dom.counterActionList.innerHTML = `
        <li class="action-item action-item-urgent">
          <span class="step-num step-num-alert" aria-hidden="true">1</span>
          <span>Inspect <strong>${site.unit} compressor ${site.compressor}</strong> and shift stock to backup cooling.</span>
        </li>
        <li class="action-item">
          <span class="step-num" aria-hidden="true">2</span>
          <span>${site.branchName} manager inspects <strong>${site.exposedItem}</strong> and approves fast markdowns.</span>
        </li>
        <li class="action-item">
          <span class="step-num" aria-hidden="true">3</span>
          <span>HQ reroutes incoming farm trucks to healthy sites (<strong>${site.rerouteTargets}</strong>) until fixed.</span>
        </li>
      `;
      dom.counterActionCard.hidden = false;
    } else {
      dom.smsLogBox.innerHTML = `
        <div class="sms-standby-text">
          No alert sent yet — ${site.branchName} (${site.unit}) is safe and cold.<br />
          Press <strong>"Trigger Live Breach (&gt; 8°C)"</strong> above to test what happens when this cold room overheats.
        </div>
      `;
      dom.counterActionCard.hidden = true;
    }
  }

  // --------------------------------------------------------------------------
  // Event Listeners
  // --------------------------------------------------------------------------
  function bindEvents() {
    dom.tabs.forEach((tab) => {
      tab.addEventListener("click", () => switchScreen(tab.dataset.screen));
    });

    dom.viewToggleBtn.addEventListener("click", toggleViewMode);

    dom.rlsPersonaSelect.addEventListener("change", (e) => {
      state.persona = e.target.value;
      renderHeaderAndHome();
      renderInvestigate();
    });

    dom.actBannerBtn.addEventListener("click", () => switchScreen("investigate"));
    dom.spoilageKpiCard.addEventListener("click", () => switchScreen("investigate"));

    dom.productChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.selectedProduct = chip.dataset.product;
        renderInvestigate();
      });
    });

    dom.sqlToggleBtn.addEventListener("click", toggleSqlPanel);

    // Screen C cold-room site selector
    dom.siteChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.selectedSite = chip.dataset.site;
        state.streamBreach = false;
        state.breachTimestamp = null;
        renderStream();
      });
    });

    dom.triggerBreachBtn.addEventListener("click", () => {
      state.streamBreach = true;
      state.breachTimestamp = `${getEatTimeString()} EAT`;
      renderStream();
    });

    dom.resetNormalBtn.addEventListener("click", () => {
      state.streamBreach = false;
      state.breachTimestamp = null;
      renderStream();
    });
  }

  // --------------------------------------------------------------------------
  // Initialization
  // --------------------------------------------------------------------------
  function init() {
    bindEvents();
    updateClock();
    setInterval(updateClock, 1000);
    renderHeaderAndHome();
    renderInvestigate();
    renderStream();
  }

  init();
})();
