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
        actionHint: "What the team should do first this morning:",
        actions: [
          { urgent: true, text: "Inspect <strong>CR-M118 compressor M-118</strong> in Nakuru." },
          { urgent: false, text: "Review <strong>40 avocado crates</strong> (human manager approval needed)." },
          { urgent: false, text: "Coordinate <strong>Kiambu Farms</strong> morning delivery." },
        ],
      },
      nakuru: {
        branchId: "NAKURU",
        branchName: "Nakuru",
        badgeText: "Nakuru ONLY",
        spoilageRate: "18.6%",
        spoilageDelta: "+8.8 pp vs baseline (Nakuru only)",
        actionHint: "Nakuru branch priority actions this morning:",
        actions: [
          { urgent: true, text: "Inspect <strong>CR-M118 compressor M-118</strong> in Nakuru." },
          { urgent: false, text: "Review <strong>40 avocado crates</strong> (human manager approval needed)." },
          { urgent: false, text: "Coordinate <strong>Kiambu Farms</strong> morning delivery." },
        ],
      },
      thika: {
        branchId: "THIKA",
        branchName: "Thika",
        badgeText: "Thika ONLY",
        spoilageRate: "11.4%",
        spoilageDelta: "+1.6 pp vs baseline (Thika only)",
        actionHint: "Thika branch priority actions this morning:",
        actions: [
          { urgent: false, text: "Verify <strong>CR-T204 compressor T-204</strong> morning reading in Thika." },
          { urgent: false, text: "Review <strong>32 tomato crates</strong> in dispatch bay (human manager approval needed)." },
          { urgent: false, text: "Keep backup bays ready for HQ farm-delivery reroutes if needed." },
        ],
      },
      nairobi: {
        branchId: "NAIROBI",
        branchName: "Nairobi",
        badgeText: "Nairobi ONLY",
        spoilageRate: "9.2%",
        spoilageDelta: "-0.6 pp vs baseline (Nairobi only)",
        actionHint: "Nairobi branch priority actions this morning:",
        actions: [
          { urgent: false, text: "Verify <strong>CR-N102 compressor N-102</strong> morning reading in Nairobi." },
          { urgent: false, text: "Review <strong>25 mixed produce crates</strong> for morning dispatch (human manager approval needed)." },
          { urgent: false, text: "Keep backup bays ready for HQ farm-delivery reroutes if needed." },
        ],
      },
    },

    // Exact crate totals: All = 1,000 (Tomatoes 500 + Avocados 500)
    // Every branch share % matches crates / total to the exact decimal.
    products: {
      all: {
        label: "All Produce",
        sqlFilter: null,
        branches: [
          { id: "NAKURU", name: "Nakuru", share: 62, crates: 620, isBreach: true },
          { id: "THIKA", name: "Thika", share: 25, crates: 250, isBreach: false },
          { id: "NAIROBI", name: "Nairobi", share: 13, crates: 130, isBreach: false },
        ],
      },
      tomatoes: {
        label: "Tomatoes",
        sqlFilter: "TOMATOES",
        branches: [
          { id: "NAKURU", name: "Nakuru", share: 66, crates: 330, isBreach: true },
          { id: "THIKA", name: "Thika", share: 22, crates: 110, isBreach: false },
          { id: "NAIROBI", name: "Nairobi", share: 12, crates: 60, isBreach: false },
        ],
      },
      avocados: {
        label: "Avocados",
        sqlFilter: "AVOCADOS",
        branches: [
          { id: "NAKURU", name: "Nakuru", share: 58, crates: 290, isBreach: true },
          { id: "THIKA", name: "Thika", share: 28, crates: 140, isBreach: false },
          { id: "NAIROBI", name: "Nairobi", share: 14, crates: 70, isBreach: false },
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
          dlqEvents: [
            { eventTime: "06:41:12 EAT", delay: "+142 s", temp: "4.4°C", reason: "Window closed (> 120s)" },
            { eventTime: "06:47:05 EAT", delay: "+168 s", temp: "5.2°C", reason: "Window closed (> 120s)" },
            { eventTime: "06:53:40 EAT", delay: "+210 s", temp: "6.4°C", reason: "Window closed (> 120s)" },
          ],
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
          dlqEvents: [
            { eventTime: "06:38:19 EAT", delay: "+135 s", temp: "4.1°C", reason: "Window closed (> 120s)" },
            { eventTime: "06:44:50 EAT", delay: "+161 s", temp: "4.3°C", reason: "Window closed (> 120s)" },
            { eventTime: "06:51:11 EAT", delay: "+194 s", temp: "4.2°C", reason: "Window closed (> 120s)" },
          ],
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
          dlqEvents: [
            { eventTime: "06:36:44 EAT", delay: "+129 s", temp: "3.9°C", reason: "Window closed (> 120s)" },
            { eventTime: "06:46:22 EAT", delay: "+154 s", temp: "4.0°C", reason: "Window closed (> 120s)" },
            { eventTime: "06:54:08 EAT", delay: "+187 s", temp: "3.9°C", reason: "Window closed (> 120s)" },
          ],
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
  // Application State (Synced across Screens A, B, and C)
  // --------------------------------------------------------------------------
  const state = {
    activeScreen: "home",
    persona: "executive",
    viewMode: "mobile",
    selectedProduct: "all",
    selectedSite: "nakuru",
    sqlVisible: false,
    dlqVisible: false,
    demoGuideVisible: false,
    // Per-site live stream & governance state
    // Nakuru starts with morningHomeBreach=true so Screen A shows the 7 AM alert on load,
    // while Screen C starts ready for the live "Trigger Live Breach" click.
    // Clicking "Reset Normal" on Screen C clears Screen A's banner in sync.
    siteState: {
      nakuru: {
        streamBreach: false,
        homeBreachActive: true,
        breachTimestamp: null,
        cooldownSuppressed: 0,
        approval: null,
      },
      thika: {
        streamBreach: false,
        homeBreachActive: false,
        breachTimestamp: null,
        cooldownSuppressed: 0,
        approval: null,
      },
      nairobi: {
        streamBreach: false,
        homeBreachActive: false,
        breachTimestamp: null,
        cooldownSuppressed: 0,
        approval: null,
      },
    },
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
    homeAlertBanner: document.getElementById("homeAlertBanner"),
    homeAlertText: document.getElementById("homeAlertText"),
    homeAlertHelp: document.getElementById("homeAlertHelp"),
    actBannerBtn: document.getElementById("actBannerBtn"),
    spoilageKpiCard: document.getElementById("spoilageKpiCard"),
    spoilageKpiValue: document.getElementById("spoilageKpiValue"),
    spoilageKpiDelta: document.getElementById("spoilageKpiDelta"),
    homeActionHint: document.getElementById("homeActionHint"),
    homeActionList: document.getElementById("homeActionList"),

    // Screen B
    productChips: document.querySelectorAll(".chip[data-product]"),
    chartCardTitle: document.getElementById("chartCardTitle"),
    chartCaption: document.getElementById("chartCaption"),
    branchScopeBadge: document.getElementById("branchScopeBadge"),
    branchBarChart: document.getElementById("branchBarChart"),
    rlsChartNotice: document.getElementById("rlsChartNotice"),
    whyCardTitle: document.getElementById("whyCardTitle"),
    whyNarrativeText: document.getElementById("whyNarrativeText"),
    sqlToggleBtn: document.getElementById("sqlToggleBtn"),
    sqlPanel: document.getElementById("sqlPanel"),
    sqlRlsTag: document.getElementById("sqlRlsTag"),
    sqlCodeBlock: document.getElementById("sqlCodeBlock"),

    // Screen C
    siteChips: document.querySelectorAll(".site-chip"),
    rlsStreamNotice: document.getElementById("rlsStreamNotice"),
    streamUnitTitle: document.getElementById("streamUnitTitle"),
    streamAlertBadge: document.getElementById("streamAlertBadge"),
    telemetryReadoutBox: document.getElementById("telemetryReadoutBox"),
    tempReadout: document.getElementById("tempReadout"),
    tempStateLabel: document.getElementById("tempStateLabel"),
    tempBars: document.getElementById("tempBars"),
    dlqToggleBtn: document.getElementById("dlqToggleBtn"),
    dlqPanel: document.getElementById("dlqPanel"),
    dlqList: document.getElementById("dlqList"),
    triggerBreachBtn: document.getElementById("triggerBreachBtn"),
    resetNormalBtn: document.getElementById("resetNormalBtn"),
    smsLogBox: document.getElementById("smsLogBox"),
    counterActionCard: document.getElementById("counterActionCard"),
    counterActionTitle: document.getElementById("counterActionTitle"),
    counterActionList: document.getElementById("counterActionList"),
    approveActionBtn: document.getElementById("approveActionBtn"),
    auditLogBox: document.getElementById("auditLogBox"),

    // Defense Demo Guide
    demoGuideToggleBtn: document.getElementById("demoGuideToggleBtn"),
    demoGuidePanel: document.getElementById("demoGuidePanel"),
    demoJumpBtns: document.querySelectorAll(".demo-jump-btn"),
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
  // Screen A Rendering (RLS-Aware & Synced with Screen C Live Breach State)
  // --------------------------------------------------------------------------
  function getActiveHomeBreachSite() {
    if (state.persona !== "executive") {
      const s = state.siteState[state.persona];
      if (s && s.homeBreachActive) {
        return DATA.stream.sites[state.persona];
      }
      return null;
    }
    // Executive view: prioritize currently selected site if breaching, else first breaching site
    const order = [state.selectedSite, "nakuru", "thika", "nairobi"];
    for (const key of order) {
      if (state.siteState[key] && state.siteState[key].homeBreachActive) {
        return DATA.stream.sites[key];
      }
    }
    return null;
  }

  function renderHeaderAndHome() {
    const personaInfo = DATA.personas[state.persona] || DATA.personas.executive;
    const isRestricted = Boolean(personaInfo.branchId);

    dom.globalRlsBadge.textContent = personaInfo.badgeText;
    dom.globalRlsBadge.classList.toggle("rls-restricted", isRestricted);

    const activeBreachSite = getActiveHomeBreachSite();
    const hasBreach = Boolean(activeBreachSite);

    if (hasBreach) {
      const breachKey = activeBreachSite.branchId.toLowerCase();
      const approval = state.siteState[breachKey].approval;
      dom.homeAlertBanner.classList.remove("alert-banner-normal");
      dom.homeAlertText.innerHTML = `<strong>COLD-CHAIN BREACH: ${activeBreachSite.unit} (${activeBreachSite.branchName})</strong> — Averaged ${activeBreachSite.breach.currentAvg.toFixed(2)}°C (&gt; 8.0°C for 5 min)`;
      dom.homeAlertHelp.textContent = approval
        ? `Human action approved by ${approval.managerAlias} at ${approval.timestamp} (${approval.auditId}).`
        : "Cold room is too warm. Press ACT to see what is affected.";
      dom.actBannerBtn.textContent = "ACT";
      dom.actBannerBtn.classList.remove("btn-act-neutral");
    } else {
      const ownSite = isRestricted
        ? DATA.stream.sites[state.persona]
        : DATA.stream.sites[state.selectedSite] || DATA.stream.sites.nakuru;
      dom.homeAlertBanner.classList.add("alert-banner-normal");
      dom.homeAlertText.innerHTML = isRestricted
        ? `<strong>COLD-ROOM NORMAL: ${ownSite.unit} (${ownSite.branchName})</strong> — Averaged ${ownSite.normal.currentAvg.toFixed(1)}°C (within 8.0°C safe limit)`
        : "<strong>ALL COLD ROOMS NORMAL</strong> — Nakuru, Thika, and Nairobi all within 8.0°C safe limit";
      dom.homeAlertHelp.textContent = "No active breach. Press VIEW to inspect branch spoilage or open Live Stream.";
      dom.actBannerBtn.textContent = "VIEW";
      dom.actBannerBtn.classList.add("btn-act-neutral");
    }

    dom.spoilageKpiValue.textContent = personaInfo.spoilageRate;
    dom.spoilageKpiDelta.textContent = personaInfo.spoilageDelta;

    dom.homeActionHint.textContent = personaInfo.actionHint;

    // If a live breach is active on Thika or Nairobi, reflect it in priority actions
    let actions = personaInfo.actions;
    if (hasBreach && activeBreachSite.branchId !== "NAKURU") {
      actions = [
        {
          urgent: true,
          text: `Inspect <strong>${activeBreachSite.unit} compressor ${activeBreachSite.compressor}</strong> in ${activeBreachSite.branchName}.`,
        },
        {
          urgent: false,
          text: `Review <strong>${activeBreachSite.exposedItem}</strong> (human manager approval needed).`,
        },
        {
          urgent: false,
          text: `Reroute incoming deliveries to <strong>${activeBreachSite.rerouteTargets}</strong> until cooling is restored.`,
        },
      ];
    }

    dom.homeActionList.innerHTML = actions
      .map(
        (item, i) => `
        <li class="action-item${item.urgent && hasBreach ? " action-item-urgent" : ""}">
          <span class="step-num${item.urgent && hasBreach ? " step-num-alert" : ""}" aria-hidden="true">${i + 1}</span>
          <span>${item.text}</span>
        </li>`
      )
      .join("");
  }

  // --------------------------------------------------------------------------
  // Screen B Rendering (Executive Branch Share vs. RLS Produce Breakdown + SQL)
  // --------------------------------------------------------------------------
  function getBranchProduceRows(branchId) {
    const tomBranch = DATA.products.tomatoes.branches.find((b) => b.id === branchId);
    const avoBranch = DATA.products.avocados.branches.find((b) => b.id === branchId);

    let items = [
      { id: "tomatoes", name: "Tomatoes", crates: tomBranch ? tomBranch.crates : 0 },
      { id: "avocados", name: "Avocados", crates: avoBranch ? avoBranch.crates : 0 },
    ];

    if (state.selectedProduct !== "all") {
      items = items.filter((item) => item.id === state.selectedProduct);
    }

    items.sort((a, b) => b.crates - a.crates);
    const total = items.reduce((sum, item) => sum + item.crates, 0);

    return {
      total,
      rows: items.map((item) => ({
        ...item,
        share: total > 0 ? Number(((item.crates / total) * 100).toFixed(1)) : 0,
      })),
    };
  }

  function renderInvestigate() {
    const personaInfo = DATA.personas[state.persona] || DATA.personas.executive;
    const isRestricted = Boolean(personaInfo.branchId);
    const productData = DATA.products[state.selectedProduct];

    dom.productChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.product === state.selectedProduct);
    });

    dom.branchScopeBadge.textContent = isRestricted ? "1 Branch (RLS Active)" : "All 3 Branches";
    dom.branchScopeBadge.classList.toggle("rls-active-pill", isRestricted);

    if (!isRestricted) {
      // Executive Mode: Compare all 3 branches (GROUP BY b.branch_name)
      dom.chartCardTitle.textContent = "Branch Spoilage Share";
      dom.chartCaption.textContent = `Showing ${productData.label}`;
      dom.rlsChartNotice.hidden = true;

      dom.branchBarChart.innerHTML = productData.branches
        .map((branch, idx) => {
          const siteKey = branch.id.toLowerCase();
          const hasLiveBreach =
            state.siteState[siteKey] && state.siteState[siteKey].homeBreachActive;
          const fillClass =
            branch.isBreach || hasLiveBreach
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

      // Executive "Why?" card synced with Screen C live state
      dom.whyCardTitle.textContent = "Why is spoilage high?";

      const nakuruEntry = productData.branches[0];
      const totalScopeCrates = state.selectedProduct === "all" ? "1,000" : "500";
      const produceNote =
        state.selectedProduct === "all"
          ? `Across all produce, Nakuru accounts for <strong>${nakuruEntry.share}% (${nakuruEntry.crates} of ${totalScopeCrates} crates)</strong>.`
          : `For <strong>${productData.label}</strong>, Nakuru accounts for <strong>${nakuruEntry.share}% (${nakuruEntry.crates} of ${totalScopeCrates} crates)</strong>.`;

      const nakuruActive = state.siteState.nakuru.homeBreachActive;
      const otherBreaches = ["thika", "nairobi"]
        .filter((k) => state.siteState[k].homeBreachActive)
        .map((k) => {
          const s = DATA.stream.sites[k];
          return `<strong>${s.branchName} (${s.unit})</strong> is also in live breach at <strong>${s.breach.currentAvg.toFixed(2)}°C</strong>`;
        });

      const nakuruStatusNote = nakuruActive
        ? `<strong>Nakuru drives 62% of the total</strong> because cold-room unit <strong>CR-M118</strong> (compressor <strong>M-118</strong>) lost cooling.`
        : `<strong>Nakuru drove 62% of today's total</strong> following the earlier <strong>M-118</strong> outage; <strong>CR-M118</strong> has since been restored to <strong>4.2°C</strong>.`;

      const extraBreachNote =
        otherBreaches.length > 0 ? ` Live alert: ${otherBreaches.join(" and ")}.` : "";

      dom.whyNarrativeText.innerHTML = `
        Overall spoilage climbed to <strong>14.2% (+4.4 pp vs baseline)</strong>.
        ${nakuruStatusNote}
        ${produceNote}${extraBreachNote}
      `;
    } else {
      // Branch Manager (RLS) Mode: Show ONLY this branch's Tomatoes vs. Avocados breakdown (GROUP BY f.product_category)
      const hiddenNames = productData.branches
        .filter((b) => b.id !== personaInfo.branchId)
        .map((b) => b.name)
        .join(" and ");
      dom.rlsChartNotice.innerHTML = `<strong>Private Branch View:</strong> ${hiddenNames} are hidden because you are viewing as the ${personaInfo.branchName} Branch Manager.`;
      dom.rlsChartNotice.hidden = false;

      const { total, rows } = getBranchProduceRows(personaInfo.branchId);
      const siteKey = state.persona;
      const siteInfo = DATA.stream.sites[siteKey];
      const siteState = state.siteState[siteKey];
      const isBranchBreaching = siteState.homeBreachActive;
      const isElevated = siteKey === "nakuru" || isBranchBreaching;

      dom.chartCardTitle.textContent = `${personaInfo.branchName} Spoilage by Produce`;
      dom.chartCaption.textContent =
        state.selectedProduct === "all"
          ? `Showing ${personaInfo.branchName} breakdown (${total} spoiled crates)`
          : `Showing ${personaInfo.branchName} — ${productData.label} only (${total} spoiled crates)`;

      dom.branchBarChart.innerHTML = rows
        .map((row, idx) => {
          const fillClass =
            isElevated && idx === 0
              ? "bar-fill-breach"
              : idx === 0
              ? "bar-fill-neutral"
              : "bar-fill-muted";

          return `
            <div class="bar-row" data-produce="${row.id}">
              <div class="bar-row-head">
                <span class="bar-branch-name">${row.name}</span>
                <span class="bar-stats">${row.share.toFixed(1)}% <span class="bar-crates">(${row.crates} crates)</span></span>
              </div>
              <div class="bar-track" role="progressbar" aria-valuenow="${row.share}" aria-valuemin="0" aria-valuemax="100" aria-label="${personaInfo.branchName} ${row.name} spoilage share">
                <div class="bar-fill ${fillClass}" style="width: ${row.share}%;"></div>
              </div>
            </div>
          `;
        })
        .join("");

      const breakdownText =
        state.selectedProduct === "all"
          ? `${personaInfo.branchName} logged <strong>${total} spoiled crates</strong> today (${rows
              .map((r) => `<strong>${r.name} ${r.share.toFixed(1)}%</strong> (${r.crates})`)
              .join(", ")}).`
          : `For <strong>${productData.label}</strong>, ${personaInfo.branchName} logged <strong>${total} spoiled crates</strong> (100.0% of the filtered selection).`;

      // Dynamic heading & RLS-strict narrative synced with Screen C live state
      if (siteKey === "nakuru") {
        dom.whyCardTitle.textContent = "Why is spoilage high?";
        if (isBranchBreaching) {
          dom.whyNarrativeText.innerHTML = `
            <strong>Nakuru's spoilage rate climbed to 18.6% (+8.8 pp vs baseline)</strong> because cold-room unit <strong>CR-M118</strong> (compressor <strong>M-118</strong>) averaged <strong>9.48°C</strong> (&gt; 8.0°C).
            ${breakdownText}
          `;
        } else {
          dom.whyNarrativeText.innerHTML = `
            <strong>Nakuru's spoilage rate reached 18.6% (+8.8 pp vs baseline)</strong> from the earlier <strong>M-118</strong> cooling fault, and <strong>CR-M118</strong> has now been restored to <strong>4.2°C</strong> (within the 8.0°C safe limit).
            ${breakdownText}
          `;
        }
      } else if (isBranchBreaching) {
        dom.whyCardTitle.textContent = "Why is spoilage high?";
        dom.whyNarrativeText.innerHTML = `
          <strong>Live cold-room breach in ${personaInfo.branchName}:</strong> unit <strong>${siteInfo.unit}</strong> (compressor <strong>${siteInfo.compressor}</strong>) averaged <strong>${siteInfo.breach.currentAvg.toFixed(2)}°C</strong> (&gt; 8.0°C), putting <strong>${siteInfo.exposedItem}</strong> at risk.
          Daily baseline rate was <strong>${personaInfo.spoilageRate}</strong> (${personaInfo.spoilageDelta}). ${breakdownText}
        `;
      } else if (siteKey === "thika") {
        dom.whyCardTitle.textContent = "Branch Spoilage Summary";
        dom.whyNarrativeText.innerHTML = `
          <strong>Thika's spoilage rate is 11.4% (+1.6 pp vs baseline)</strong>.
          Cold-room unit <strong>CR-T204</strong> is operating normally at <strong>4.1°C</strong> (within the 8.0°C safe limit).
          ${breakdownText}
        `;
      } else {
        dom.whyCardTitle.textContent = "Branch Spoilage Summary (On Target)";
        dom.whyNarrativeText.innerHTML = `
          <strong>Nairobi's spoilage rate is 9.2% (-0.6 pp vs baseline)</strong> — on target.
          Cold-room unit <strong>CR-N102</strong> is operating normally at <strong>3.9°C</strong> (within the 8.0°C safe limit).
          ${breakdownText}
        `;
      }
    }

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

    const groupCol = isRestricted ? "f.product_category" : "b.branch_name";

    dom.sqlCodeBlock.innerHTML = `<span class="sql-kw">SELECT</span>
  ${groupCol},
  <span class="sql-kw">SUM</span>(f.spoiled_crates) <span class="sql-kw">AS</span> spoiled_crates,
  <span class="sql-kw">ROUND</span>(100.0 * <span class="sql-kw">SUM</span>(f.spoiled_crates)
    / <span class="sql-kw">NULLIF</span>(<span class="sql-kw">SUM</span>(<span class="sql-kw">SUM</span>(f.spoiled_crates)) <span class="sql-kw">OVER</span> (), 0), 1) <span class="sql-kw">AS</span> share_pct
<span class="sql-kw">FROM</span> analytics.fact_daily_inventory f
<span class="sql-kw">INNER JOIN</span> analytics.dim_branch b
  <span class="sql-kw">ON</span> f.branch_id = b.branch_id
<span class="sql-kw">WHERE</span> f.snapshot_date = <span class="sql-kw">CURRENT_DATE</span>
  <span class="sql-kw">AND</span> <span class="sql-highlight">${rlsPredicate}</span>${productClause}
<span class="sql-kw">GROUP BY</span> ${groupCol}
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

  function toggleDlqPanel() {
    state.dlqVisible = !state.dlqVisible;
    dom.dlqPanel.hidden = !state.dlqVisible;
    dom.dlqToggleBtn.setAttribute("aria-expanded", String(state.dlqVisible));
    dom.dlqToggleBtn.textContent = state.dlqVisible
      ? "DLQ: 3 dropped (Hide)"
      : "DLQ: 3 dropped (Inspect)";
  }

  function toggleDemoGuide() {
    state.demoGuideVisible = !state.demoGuideVisible;
    dom.demoGuidePanel.hidden = !state.demoGuideVisible;
    dom.demoGuideToggleBtn.setAttribute("aria-expanded", String(state.demoGuideVisible));
    dom.demoGuideToggleBtn.textContent = state.demoGuideVisible
      ? "Hide Defense Demo Guide"
      : "Defense Demo Guide (4 Steps)";
  }

  // --------------------------------------------------------------------------
  // Screen C Rendering (RLS-Aware Stream, DLQ Drawer, 15-Min Cooldown & Audit)
  // --------------------------------------------------------------------------
  function renderStream() {
    const personaInfo = DATA.personas[state.persona] || DATA.personas.executive;
    const isRestricted = Boolean(personaInfo.branchId);

    // Enforce RLS on Screen C site chips: hide other depots when a branch manager is selected
    if (isRestricted && state.selectedSite !== state.persona) {
      state.selectedSite = state.persona;
    }

    dom.siteChips.forEach((chip) => {
      const chipSite = chip.dataset.site;
      chip.hidden = isRestricted && chipSite !== state.persona;
      chip.classList.toggle("active", chipSite === state.selectedSite);
    });

    if (dom.rlsStreamNotice) {
      if (isRestricted) {
        const hiddenSites = Object.values(DATA.stream.sites)
          .filter((s) => s.branchId !== personaInfo.branchId)
          .map((s) => s.branchName)
          .join(" and ");
        dom.rlsStreamNotice.innerHTML = `<strong>Private Branch View:</strong> ${hiddenSites} sensors are hidden because you are viewing as the ${personaInfo.branchName} Branch Manager.`;
        dom.rlsStreamNotice.hidden = false;
      } else {
        dom.rlsStreamNotice.hidden = true;
      }
    }

    const siteKey = state.selectedSite;
    const site = DATA.stream.sites[siteKey] || DATA.stream.sites.nakuru;
    const currentSiteState = state.siteState[siteKey];
    const isBreach = currentSiteState.streamBreach;
    const mode = isBreach ? site.breach : site.normal;

    dom.streamUnitTitle.textContent = `Cold Room ${site.unit} (${site.branchName})`;

    dom.telemetryReadoutBox.classList.toggle("is-breach", isBreach);
    dom.tempReadout.textContent = `${mode.currentAvg.toFixed(isBreach ? 2 : 1)}°C`;
    dom.tempReadout.classList.toggle("temp-breach", isBreach);

    dom.streamAlertBadge.textContent = isBreach
      ? currentSiteState.cooldownSuppressed > 0
        ? "COOLDOWN 15M"
        : "SMS SENT"
      : "STANDBY";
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

    // Render DLQ quarantined events for the selected cold room
    dom.dlqList.innerHTML = site.dlqEvents
      .map(
        (ev) => `
        <div class="dlq-row">
          <span><strong>${site.unit}</strong> &middot; ${ev.eventTime}</span>
          <span>${ev.temp} (${ev.delay}) &rarr; ${ev.reason}</span>
        </div>`
      )
      .join("");

    if (isBreach) {
      const ts = currentSiteState.breachTimestamp || `${getEatTimeString()} EAT`;
      const cooldownHtml =
        currentSiteState.cooldownSuppressed > 0
          ? `<div class="sms-cooldown-note">15-min cooldown active &mdash; ${currentSiteState.cooldownSuppressed} duplicate SMS alert${currentSiteState.cooldownSuppressed > 1 ? "s" : ""} suppressed to prevent alert fatigue.</div>`
          : "";

      dom.smsLogBox.innerHTML = `
        <div class="sms-header-line">
          <span>Africa's Talking SMS</span>
          <span class="sms-status-pill">${currentSiteState.cooldownSuppressed > 0 ? "COOLDOWN ACTIVE" : "SMS SENT"}</span>
        </div>
        <div class="sms-line"><span class="sms-key">Time:</span> ${ts}</div>
        <div class="sms-line"><span class="sms-key">To:</span> ${site.branchName} Branch Manager (Zero-PII ID: ${site.managerAlias})</div>
        <div class="sms-body-box">
          ALERT: ${site.branchName} Cold Room ${site.unit} reached ${mode.currentAvg.toFixed(2)}°C (above 8.0°C safe limit). Check compressor ${site.compressor} &amp; review ${site.exposedItem}.<br />
          Open report: <button type="button" class="sms-deeplink" id="smsDeepLinkBtn">https://bi.savannafresh.co.ke/investigate?unit=${site.unit}&amp;branch=${site.branchId}</button>
        </div>
        ${cooldownHtml}
      `;

      const deepLinkBtn = document.getElementById("smsDeepLinkBtn");
      if (deepLinkBtn) {
        deepLinkBtn.addEventListener("click", () => switchScreen("investigate"));
      }

      // Show tailored 3-step counter-action plan + DPA s.35 Human Approval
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

      const approval = currentSiteState.approval;
      if (approval) {
        dom.approveActionBtn.textContent = "Approved & Logged (DPA s.35)";
        dom.approveActionBtn.classList.add("is-approved");
        dom.approveActionBtn.disabled = true;
        dom.auditLogBox.innerHTML = `
          <div class="audit-title">Kenya DPA s.35 Human Approval Recorded</div>
          <div class="audit-line"><strong>Audit ID:</strong> ${approval.auditId} &bull; <strong>Time:</strong> ${approval.timestamp}</div>
          <div class="audit-line"><strong>Approver:</strong> ${site.branchName} Manager (Zero-PII ID: ${approval.managerAlias})</div>
          <div class="audit-line"><strong>Action:</strong> Approved inspection &amp; markdown for ${site.exposedItem} (${site.unit})</div>
        `;
        dom.auditLogBox.hidden = false;
      } else {
        dom.approveActionBtn.textContent = "Approve Action & Log Audit (DPA s.35)";
        dom.approveActionBtn.classList.remove("is-approved");
        dom.approveActionBtn.disabled = false;
        dom.auditLogBox.hidden = true;
      }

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
      const personaInfo = DATA.personas[state.persona] || DATA.personas.executive;
      if (personaInfo.branchId && state.selectedSite !== state.persona) {
        state.selectedSite = state.persona;
      }
      renderHeaderAndHome();
      renderInvestigate();
      renderStream();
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
    dom.dlqToggleBtn.addEventListener("click", toggleDlqPanel);
    dom.demoGuideToggleBtn.addEventListener("click", toggleDemoGuide);

    dom.demoJumpBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const step = btn.dataset.demoStep;
        if (step === "1" || step === "4") {
          switchScreen("home");
        } else if (step === "2") {
          switchScreen("investigate");
        } else if (step === "3") {
          switchScreen("stream");
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Screen C cold-room site selector
    dom.siteChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const personaInfo = DATA.personas[state.persona] || DATA.personas.executive;
        if (personaInfo.branchId && chip.dataset.site !== state.persona) return;
        state.selectedSite = chip.dataset.site;
        renderHeaderAndHome();
        renderStream();
      });
    });

    dom.triggerBreachBtn.addEventListener("click", () => {
      const s = state.siteState[state.selectedSite];
      if (s.streamBreach) {
        // Already in active breach window -> enforce 15-min SMS cooldown
        s.cooldownSuppressed += 1;
      } else {
        s.streamBreach = true;
        s.homeBreachActive = true;
        s.breachTimestamp = `${getEatTimeString()} EAT`;
        s.cooldownSuppressed = 0;
      }
      renderHeaderAndHome();
      renderInvestigate();
      renderStream();
    });

    dom.resetNormalBtn.addEventListener("click", () => {
      const s = state.siteState[state.selectedSite];
      s.streamBreach = false;
      s.homeBreachActive = false;
      s.breachTimestamp = null;
      s.cooldownSuppressed = 0;
      s.approval = null;
      renderHeaderAndHome();
      renderInvestigate();
      renderStream();
    });

    dom.approveActionBtn.addEventListener("click", () => {
      const siteKey = state.selectedSite;
      const site = DATA.stream.sites[siteKey];
      const s = state.siteState[siteKey];
      if (!s.streamBreach || s.approval) return;

      const eat = getEatTimeString();
      const compactTime = eat.replace(/:/g, "").slice(0, 4);
      s.approval = {
        auditId: `AUD-${site.compressor}-${compactTime}`,
        timestamp: `${eat} EAT`,
        managerAlias: site.managerAlias,
      };
      renderHeaderAndHome();
      renderInvestigate();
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
